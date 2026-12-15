import { useEffect, useRef, useState } from "react";
import { APP_NAME } from "../config/brand.js";
import { searchDrugs } from "../lib/api.js";
import {
  STARTER_MED_CHIPS,
  cap,
  detectQuickFlags,
  findQuickPreset,
  formatMatchedSalts,
  presetToMatched,
} from "../lib/rules.js";
import { ScanIcon, SearchIcon } from "./Icons.jsx";
import { LogoMark } from "./LogoMark.jsx";
import { ScanSheet } from "./ScanSheet.jsx";

function formatSaltSubline(med) {
  if (!med.matched) return "";
  const salts = med.matched.salts || [];
  if (salts.length > 0 && (!med.matched.strengths || med.matched.strengths.length === 0)) {
    return salts.map(cap).join(" + ");
  }
  return formatMatchedSalts(med.matched) || salts.map(cap).join(" + ");
}

export function QuickCheckCard({
  meds,
  onAddPresetMed,
  onAddMatchedMed,
  onAddUnlistedMed,
  onAddScannedItems,
  onRemoveMed,
  onClearMeds,
  onLoadMomExample,
  onBuildReport,
  onGoHome,
  profiles = [],
  onOpenProfiles,
  embedded = false,
  focusSignal = 0,
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [waking, setWaking] = useState(false);
  const [searchErr, setSearchErr] = useState("");
  const [scanOpen, setScanOpen] = useState(false);

  const inputRef = useRef(null);
  const seqRef = useRef(0);

  useEffect(() => {
    if (focusSignal > 0 && inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
    }
  }, [focusSignal]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      seqRef.current += 1;
      setResults([]);
      setSearching(false);
      setWaking(false);
      setSearchErr("");
      return undefined;
    }

    const presetMatches = findQuickPreset(q).map((p) => ({
      ...presetToMatched(p),
      id: `preset:${p.key}`,
      _preset: p,
    }));
    setResults(presetMatches);

    const mySeq = ++seqRef.current;
    const ctrl = new AbortController();
    setSearching(true);
    setWaking(false);
    setSearchErr("");

    const wakeTimer = setTimeout(() => {
      if (seqRef.current === mySeq) setWaking(true);
    }, 2400);

    const timer = setTimeout(async () => {
      try {
        const res = await searchDrugs(q, 8, { signal: ctrl.signal });
        if (seqRef.current !== mySeq || ctrl.signal.aborted) return;
        const remote = res.results || [];
        const seenNames = new Set(presetMatches.map((p) => p.name.toLowerCase()));
        const merged = [
          ...presetMatches,
          ...remote.filter((r) => !seenNames.has(String(r.name || "").toLowerCase())),
        ];
        setResults(merged);
      } catch {
        if (ctrl.signal.aborted || seqRef.current !== mySeq) return;
        if (presetMatches.length === 0) {
          setSearchErr("Database is waking up — you can still add this medicine below.");
        }
      } finally {
        clearTimeout(wakeTimer);
        if (seqRef.current === mySeq) {
          setSearching(false);
          setWaking(false);
        }
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      clearTimeout(wakeTimer);
      ctrl.abort();
    };
  }, [query]);

  const trimmed = query.trim();
  const hasExactResult =
    trimmed &&
    results.some((r) => String(r.name || "").toLowerCase() === trimmed.toLowerCase());

  const liveFlags = detectQuickFlags(meds);

  function isPresetAdded(preset) {
    return meds.some(
      (m) =>
        (m.matched && m.matched._presetKey === preset.key) ||
        String(m.query || "").toLowerCase() === preset.name.toLowerCase()
    );
  }

  function handleStarterTap(preset) {
    const existing = meds.find(
      (m) =>
        (m.matched && m.matched._presetKey === preset.key) ||
        String(m.query || "").toLowerCase() === preset.name.toLowerCase()
    );
    if (existing) {
      onRemoveMed(existing.id);
      return;
    }
    onAddPresetMed(preset);
  }

  function handlePickSuggestion(item) {
    if (item._preset) {
      if (!isPresetAdded(item._preset)) {
        onAddPresetMed(item._preset);
      }
    } else {
      onAddMatchedMed(item);
    }
    setQuery("");
    setResults([]);
    setSearchErr("");
  }

  function handleAddUnlisted(raw) {
    if (!raw.trim()) return;
    onAddUnlistedMed(raw.trim());
    setQuery("");
    setResults([]);
    setSearchErr("");
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (!trimmed) return;
    if (results.length > 0) {
      handlePickSuggestion(results[0]);
      return;
    }
    if (trimmed.length >= 2) {
      handleAddUnlisted(trimmed);
    }
  }

  return (
    <>
    <div className="quick-card" id="interactiveToolCard">
      <header className="quick-hd">
        <div className="quick-hd-left">
          {!embedded ? (
            <button
              type="button"
              className="brand-btn"
              onClick={onGoHome}
              aria-label="Back to home page"
            >
              <LogoMark size={28} />
              <span>
                <span className="brand-name">{APP_NAME}</span>
                <span className="brand-sub">Add medicines from all your doctors</span>
              </span>
            </button>
          ) : (
            <div className="quick-brand-row">
              <LogoMark size={24} />
              <div>
                <div className="quick-brand-title">{APP_NAME}</div>
                <div className="quick-brand-sub">Add medicines from all your doctors</div>
              </div>
            </div>
          )}
        </div>

        <div className="quick-hd-right">
          {meds.length > 0 && (
            <button
              type="button"
              className="quick-text-btn"
              onClick={onClearMeds}
            >
              Clear
            </button>
          )}
          {!embedded && profiles.length > 0 && (
            <button
              type="button"
              className="quick-text-btn"
              onClick={onOpenProfiles}
            >
              Profiles
            </button>
          )}
          {!embedded && (
            <button
              type="button"
              className="chip"
              style={{ minHeight: 32, padding: "4px 11px", fontSize: 12.5, borderRadius: 7 }}
              onClick={onGoHome}
            >
              Back
            </button>
          )}
        </div>
      </header>

      <div className="quick-body">
        <form className="quick-search-form" onSubmit={handleSearchSubmit}>
          <div className="quick-search-box">
            <SearchIcon size={17} />
            <input
              ref={inputRef}
              id="medSearchInput"
              type="text"
              placeholder="Search medicine name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
              aria-label="Type a medicine name"
            />
            {query ? (
              <button
                type="button"
                className="quick-clear-input"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setResults([]);
                  setSearchErr("");
                  inputRef.current?.focus();
                }}
              >
                &times;
              </button>
            ) : (
              <button
                type="button"
                className="scan-pill-btn"
                onClick={() => setScanOpen(true)}
                aria-label="Scan medicine strip or prescription photo"
              >
                <ScanIcon size={14} />
                <span>Scan</span>
              </button>
            )}
          </div>
        </form>

        {trimmed.length >= 2 && (
          <div className="quick-suggest-wrap">
            {searching && results.length === 0 && (
              <div className="quick-status">
                {waking
                  ? "Waking up the medicine database..."
                  : "Searching Indian medicines..."}
              </div>
            )}
            {!searching && searchErr && (
              <div className="quick-status is-warn">{searchErr}</div>
            )}
            {(results.length > 0 || !hasExactResult) && (
              <div className="suggest-box" role="listbox" aria-label="Medicine suggestions">
                {results.slice(0, 6).map((r) => {
                  const sub =
                    (r.salts || []).length && (!r.strengths || !r.strengths.length)
                      ? r.salts.map(cap).join(" + ")
                      : formatMatchedSalts(r) || (r.salts || []).map(cap).join(" + ");
                  return (
                    <button
                      key={r.id || r.name}
                      type="button"
                      className="suggest-row"
                      onClick={() => handlePickSuggestion(r)}
                    >
                      <span className="suggest-name">{r.name}</span>
                      {sub && <span className="sm">{sub}</span>}
                    </button>
                  );
                })}
                {!hasExactResult && (
                  <button
                    type="button"
                    className="suggest-row"
                    onClick={() => handleAddUnlisted(trimmed)}
                  >
                    <span className="suggest-name">+ Add &ldquo;{trimmed}&rdquo;</span>
                    <span className="sm">Not in list &middot; marked Not checked</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div className="quick-starters">
          <div className="quick-starter-row">
            {STARTER_MED_CHIPS.map((preset) => {
              const active = isPresetAdded(preset);
              return (
                <button
                  key={preset.key}
                  type="button"
                  className={`starter-rect ${active ? "is-added" : ""}`}
                  onClick={() => handleStarterTap(preset)}
                >
                  {active ? `✓ ${preset.name}` : preset.name}
                </button>
              );
            })}
          </div>
          <div className="quick-sample-row">
            <button
              type="button"
              id="loadMomIntoToolBtn"
              className="quick-mom-link"
              onClick={onLoadMomExample}
            >
              See Mom&apos;s example
            </button>
            <span className="quick-hint-inline">
              {meds.length === 0 ? "5-med sample" : `${meds.length} added`}
            </span>
          </div>
        </div>

        {meds.length > 0 && (
          <div className="quick-med-list" aria-label="Added medicines">
            {meds.map((m) => {
              const sub = formatSaltSubline(m);
              return (
                <div key={m.id} className="quick-med-tag">
                  <div className="quick-med-info">
                    <div className="quick-med-name">{m.matched ? m.matched.name : m.query}</div>
                    {sub ? (
                      <div className="quick-med-salt">{sub}</div>
                    ) : (
                      <span className="quick-not-checked">Not checked</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="quick-med-rm"
                    aria-label={`Remove ${m.matched ? m.matched.name : m.query}`}
                    onClick={() => onRemoveMed(m.id)}
                  >
                    &times;
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {liveFlags.length > 0 && (
          <div className="quick-flags" aria-live="polite">
            {liveFlags.map((f) => (
              <div key={f.key} className={`flag-box ${f.tone}`}>
                <div className="flag-head">{f.title}</div>
                <p className="flag-text">{f.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <footer className="quick-ft">
        <button
          type="button"
          className="pill-primary quick-build-btn"
          disabled={meds.length === 0}
          onClick={onBuildReport}
        >
          Build {APP_NAME} report
        </button>
      </footer>
    </div>

    <ScanSheet
      open={scanOpen}
      onClose={() => setScanOpen(false)}
      onAddScannedItems={(picked) => {
        if (onAddScannedItems) onAddScannedItems(picked);
      }}
    />
    </>
  );
}
