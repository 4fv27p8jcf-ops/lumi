import { API_BASE } from "../config/brand.js";

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_SEARCH_CACHE = 80;
const MAX_CHECK_CACHE = 20;

const searchCache = new Map();
const checkCache = new Map();
let warmPromise = null;
let lastWarmAt = 0;

function getSafeBaseUrl() {
  const base = String(API_BASE || "").trim().replace(/\/+$/, "");
  if (
    !/^https:\/\//i.test(base) &&
    !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(base)
  ) {
    throw new Error("Unsafe API_BASE configuration");
  }
  return base;
}

function readCache(cache, key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.data;
}

function writeCache(cache, key, data, maxEntries) {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, { at: Date.now(), data });
  if (cache.size > maxEntries) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 55000) {
  const { signal: externalSignal, ...fetchOpts } = options;
  if (externalSignal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const onExternalAbort = () => ctrl.abort();
  if (externalSignal) {
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  try {
    const res = await fetch(url, { ...fetchOpts, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export async function searchDrugs(query, limit = 10, { signal } = {}) {
  const q = String(query || "").trim();
  if (q.length < 2) return { results: [] };

  const safeLimit = Math.max(1, Math.min(Number(limit) || 10, 25));
  const cacheKey = `${safeLimit}:${q.toLowerCase()}`;
  const cached = readCache(searchCache, cacheKey);
  if (cached) return cached;

  const base = getSafeBaseUrl();
  const data = await fetchJsonWithTimeout(
    `${base}/search-drugs?q=${encodeURIComponent(q)}&limit=${safeLimit}`,
    { signal }
  );
  writeCache(searchCache, cacheKey, data, MAX_SEARCH_CACHE);
  return data;
}

export async function checkInteractions(payload, { signal } = {}) {
  const bodyStr = JSON.stringify(payload);
  const cached = readCache(checkCache, bodyStr);
  if (cached) return cached;

  const base = getSafeBaseUrl();
  const data = await fetchJsonWithTimeout(
    `${base}/check-interactions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: bodyStr,
      signal,
    }
  );
  writeCache(checkCache, bodyStr, data, MAX_CHECK_CACHE);
  return data;
}

export function checkHealth({ signal } = {}) {
  const base = getSafeBaseUrl();
  return fetchJsonWithTimeout(`${base}/health`, { signal }, 20000);
}

/**
 * Quietly wake the Render backend when the app opens so cold boots happen
 * before the user reaches medicine search. Safe to call repeatedly.
 */
export function warmBackend() {
  const now = Date.now();
  if (warmPromise) return warmPromise;
  if (now - lastWarmAt < 60000) return Promise.resolve(null);
  lastWarmAt = now;
  warmPromise = checkHealth()
    .catch(() => null)
    .finally(() => {
      warmPromise = null;
    });
  return warmPromise;
}
