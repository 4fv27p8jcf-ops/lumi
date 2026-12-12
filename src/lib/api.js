import { API_BASE } from "../config/brand.js";

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 55000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function searchDrugs(query, limit = 10) {
  const q = String(query || "").trim();
  if (q.length < 2) return Promise.resolve({ results: [] });
  return fetchJsonWithTimeout(
    `${API_BASE}/search-drugs?q=${encodeURIComponent(q)}&limit=${limit}`
  );
}

export function checkInteractions(payload) {
  return fetchJsonWithTimeout(`${API_BASE}/check-interactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function checkHealth() {
  return fetchJsonWithTimeout(`${API_BASE}/health`, {}, 15000);
}
