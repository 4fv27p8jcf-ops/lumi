import { searchDrugs } from "./api.js";
import { findQuickPreset, presetToMatched } from "./rules.js";

const MAX_IMAGE_DIM = 1600;
const MAX_CANDIDATES = 12;

const NON_MED_LINE_RE =
  /\b(clinic|hospital|doctor|dr\.|mbbs|md\b|ms\b|bds|reg\.?\s*no|patient|name\s*:|age\s*:|sex\s*:|gender|date\s*:|address|phone|mob|mobile|email|www\.|http|diagnosis|chief\s*complaint|follow\s*up|review\s*after|signature|stamp|mrp|batch|b\.?\s*no|exp\.?\s*date|mfg\.?\s*date|manufactured|marketed|schedule\s*[hgx]|caution|warning|store\s*in|keep\s*out|reach\s*of\s*children|each\s*(un)?coated|excipient|colour|titanium\s*dioxide|for\s*external|physician|sample|not\s*for\s*sale|strip\s*of|blister)\b/i;

const LEADING_FORM_RE =
  /^(?:\d{1,2}[.)]\s*|[-•*]\s*|(?:rx|tab|tabs|tablet|tablets|cap|caps|capsule|capsules|syp|syrup|inj|injection|drop|drops|oint|ointment|gel|cream|susp|suspension|inh|inhaler|resp|respules|rotacap|rotacaps|powder|sachet)\.?\s+)+/i;

const TRAILING_NOISE_RE =
  /\b(?:od|bd|tds|qid|hs|sos|stat|prn|q\d+h|1-0-1|1-0-0|0-0-1|1-1-1|0-1-0|1-1-0|0-1-1|once\s*daily|twice\s*daily|thrice\s*daily|daily|night|bedtime|morning|evening|(?:after|before|with)\s*(?:food|meals?|breakfast|lunch|dinner)|empty\s*stomach|for\s*\d+\s*(?:days?|weeks?|months?)|x\s*\d+\s*(?:days?|d|w)|ip|bp|usp|pr|sr|xr|er|cr|mr)\b.*$/i;

function detectFreqHint(line) {
  const s = line.toLowerCase();
  if (/\b(1-0-1|bd|twice\s*daily)\b/.test(s)) return "bd";
  if (/\b(1-1-1|tds|thrice\s*daily)\b/.test(s)) return "tds";
  if (/\b(hs|bedtime|at\s*night)\b/.test(s)) return "hs";
  if (/\b(sos|prn|as\s*needed)\b/.test(s)) return "sos";
  if (/\b(1-0-0|0-0-1|0-1-0|od|once\s*daily)\b/.test(s)) return "od";
  if (/\bweekly\b/.test(s)) return "weekly";
  return "";
}

function loadHtmlImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = url;
  });
}

/**
 * Downscales, strips EXIF, and lightly enhances contrast for sharper printed strip OCR.
 */
export async function prepareImageForOcr(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || 1) * scale));
    const height = Math.max(1, Math.round((img.height || 1) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      if ("filter" in ctx) {
        ctx.filter = "grayscale(1) contrast(1.3)";
      }
      ctx.drawImage(img, 0, 0, width, height);
    }

    const previewUrl = canvas.toDataURL("image/jpeg", 0.85);
    const blob = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b || file), "image/png")
    );

    return { blob, previewUrl, width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Runs on-device Tesseract OCR (Option A).
 * Lazy-loads tesseract.js only when the user actually triggers a scan.
 */
export async function extractTextFromImage(imageBlob, onProgress) {
  if (onProgress) onProgress({ stage: "loading", progress: 0.1, label: "Loading scanner..." });
  const { createWorker } = await import("tesseract.js");

  const worker = await createWorker("eng", 1, {
    logger: (m) => {
      if (!onProgress) return;
      if (m.status === "recognizing text") {
        const pct = Math.min(0.95, 0.25 + (m.progress || 0) * 0.7);
        onProgress({ stage: "reading", progress: pct, label: "Reading text on your phone..." });
      } else if (m.status === "loading language traineddata") {
        onProgress({ stage: "loading", progress: 0.2, label: "Preparing English text reader..." });
      }
    },
  });

  try {
    const res = await worker.recognize(imageBlob);
    return (res && res.data && res.data.text) || "";
  } finally {
    await worker.terminate();
  }
}

/**
 * Cleans raw OCR lines into candidate Indian medicine queries + optional frequency hints.
 */
export function parseOcrCandidates(rawText) {
  const lines = String(rawText || "")
    .split(/[\r\n]+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const candidates = [];
  const seen = new Set();

  for (const rawLine of lines) {
    if (rawLine.length < 3 || rawLine.length > 90) continue;
    if (NON_MED_LINE_RE.test(rawLine)) continue;

    const freqHint = detectFreqHint(rawLine);

    let cleaned = rawLine
      .replace(/[|~_`"'\\[\]{}()<>]/g, " ")
      .replace(LEADING_FORM_RE, "")
      .replace(TRAILING_NOISE_RE, "")
      .replace(/\s+/g, " ")
      .trim();

    // Strip leading/trailing punctuation
    cleaned = cleaned.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "").trim();

    // Must contain at least 3 letters and not be mostly digits/punctuation
    const letterCount = (cleaned.match(/[a-zA-Z]/g) || []).length;
    if (cleaned.length < 3 || letterCount < 3) continue;

    // Limit overly long OCR lines to first 4 words (likely brand + strength)
    const words = cleaned.split(/\s+/);
    if (words.length > 4) {
      cleaned = words.slice(0, 4).join(" ");
    }

    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    candidates.push({
      rawLine,
      query: cleaned,
      freqHint,
    });

    if (candidates.length >= MAX_CANDIDATES) break;
  }

  return candidates;
}

function tokensOverlap(query, item) {
  const qTokens = String(query || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
  if (qTokens.length === 0) return false;
  const hay = `${item.name || ""} ${(item.salts || []).join(" ")}`.toLowerCase();
  return qTokens.some((t) => hay.includes(t));
}

export async function matchOneQuery(query) {
  const clean = String(query || "").trim();
  if (clean.length < 2) return null;

  const presetHits = findQuickPreset(clean);
  if (presetHits.length > 0) {
    return {
      ...presetToMatched(presetHits[0]),
      _presetKey: presetHits[0].key,
      _backendQuery: presetHits[0].backendQuery,
    };
  }

  try {
    let res = await searchDrugs(clean, 4);
    let hits = (res && res.results) || [];

    // Retry without hyphen/trailing numeric dose if no direct match
    if (hits.length === 0) {
      const simplified = clean
        .replace(/[-–]/g, " ")
        .replace(/\b\d+\s*(?:mg|mcg|g|ml)?\b/gi, "")
        .replace(/\s+/g, " ")
        .trim();
      if (simplified.length >= 3 && simplified.toLowerCase() !== clean.toLowerCase()) {
        res = await searchDrugs(simplified, 4);
        hits = (res && res.results) || [];
      }
    }

    const valid = hits.find((h) => tokensOverlap(clean, h));
    return valid || null;
  } catch {
    return null;
  }
}

/**
 * Matches parsed OCR lines against our 249,991-brand SQLite catalog + quick presets.
 * Deduplicates identical brand matches so each medicine appears once for review.
 */
export async function matchCandidatesToCatalog(candidates, onProgress) {
  if (onProgress) {
    onProgress({ stage: "matching", progress: 0.96, label: "Matching Indian medicine names..." });
  }

  const matchedResults = await Promise.all(
    candidates.map(async (c) => ({
      ...c,
      matched: await matchOneQuery(c.query),
    }))
  );

  const out = [];
  const seenMatched = new Set();

  matchedResults.forEach((item, idx) => {
    if (item.matched) {
      const dedupeKey = item.matched.id != null ? `id:${item.matched.id}` : `name:${item.matched.name.toLowerCase()}`;
      if (seenMatched.has(dedupeKey)) return;
      seenMatched.add(dedupeKey);
    }
    out.push({
      id: `scan_${Date.now()}_${idx}`,
      rawLine: item.rawLine,
      query: item.query,
      matched: item.matched,
      freqHint: item.freqHint || "",
      selected: !!item.matched,
    });
  });

  // Sort matched entries first so confirmed medicines sit at the top
  out.sort((a, b) => Number(!!b.matched) - Number(!!a.matched));
  return out;
}

/**
 * Full Option A pipeline: prepare -> OCR -> parse -> match.
 * Designed so Option B (backend Vision API) can replace steps 2–3 without UI changes.
 */
export async function extractMedsFromImage(file, onProgress) {
  const { blob, previewUrl } = await prepareImageForOcr(file);
  const rawText = await extractTextFromImage(blob, onProgress);
  const candidates = parseOcrCandidates(rawText);
  const items = await matchCandidatesToCatalog(candidates, onProgress);
  return { previewUrl, rawText, items };
}
