import { useState } from "react";
import { APP_NAME, MEDICAL_DISCLAIMER } from "../config/brand.js";
import { LogoMark } from "./LogoMark.jsx";
import {
  CONDITIONS,
  SEV_HINT,
  SEV_LABEL,
  buildSummaryText,
  cap,
  formatMatchedSalts,
  joinNames,
  searchConditions,
  timelineEvents,
} from "../lib/rules.js";

export function ReportView({
  patient,
  meds,
  diet,
  symptomsOn,
  symptoms,
  results,
  loading,
  waking,
  backendFailed,
  onSaveCurrentProfile,
  onGoToCabinet,
}) {
  const [copyMsg, setCopyMsg] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [fallbackText, setFallbackText] = useState("");
  const [saveOpen, setSaveOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftAge, setDraftAge] = useState("");
  const [draftSex, setDraftSex] = useState("");
  const [draftPregnant, setDraftPregnant] = useState(false);
  const [draftConds, setDraftConds] = useState({});
  const [draftCustomConds, setDraftCustomConds] = useState([]);
  const [condQuery, setCondQuery] = useState("");

  const usable = meds.filter((m) => m.matched);
  const unchecked = meds.filter((m) => (m.query || "").trim() && !m.matched);

  async function handleCopy() {
    if (!results) return;
    const text = buildSummaryText({
      patient,
      meds,
      diet,
      symptomsOn,
      symptoms,
      results,
      backendFailed,
    });
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setCopyMsg("Copied! Paste into WhatsApp or a message to your doctor.");
        setFallbackText("");
        return;
      }
    } catch {
      // fallback below
    }
    setFallbackText(text);
    setCopyMsg("Select and copy the text below.");
  }

  function handleOpenSaveSheet() {
    setDraftName(patient.label || "");
    setDraftAge(patient.age ? String(patient.age) : "");
    setDraftSex(patient.sex || "");
    setDraftPregnant(!!patient.pregnant);
    setDraftConds({ ...(patient.conds || {}) });
    setDraftCustomConds([...(patient.customConds || [])]);
    setCondQuery("");
    setSaveOpen(true);
  }

  const draftAgeStr = String(draftAge || "").trim();
  const draftAgeNum = Number(draftAgeStr);
  const draftAgeInvalid =
    draftAgeStr !== "" && (Number.isNaN(draftAgeNum) || draftAgeNum < 0 || draftAgeNum > 120);

  function toggleDraftCond(key) {
    setDraftConds((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function addDraftCustomCond(label) {
    const clean = label.trim();
    if (!clean) return;
    setDraftCustomConds((prev) =>
      prev.some((x) => x.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, clean]
    );
    setCondQuery("");
  }

  function handleConfirmSave(e) {
    if (e) e.preventDefault();
    if (draftAgeInvalid) return;
    onSaveCurrentProfile({
      label: draftName.trim(),
      age: draftAgeStr,
      sex: draftSex,
      pregnant: draftSex === "F" ? draftPregnant : false,
      conds: draftConds,
      customConds: draftCustomConds,
    });
    setSaveOpen(false);
    setSaveMsg("Saved to this phone.");
    setTimeout(() => setSaveMsg(""), 2500);
  }

  const tl = timelineEvents(meds, symptoms, symptomsOn);
  const flagCount = results ? results.flags.length : 0;

  return (
    <>
      <div className="screen-body" style={{ paddingBottom: 28 }}>
      <div className="print-only-brand">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <LogoMark size={20} />
          <strong>{APP_NAME} report</strong>
        </span>
        <span>
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      </div>
      <div>
        <h1 className="screen-title">
          {meds.length === 0
            ? "Report"
            : usable.length === 0
              ? "Not checked yet"
              : loading
                ? "Checking medicines..."
                : flagCount > 0
                  ? `${flagCount} thing${flagCount === 1 ? "" : "s"} to ask your doctor`
                  : unchecked.length > 0
                    ? `Checked ${usable.length} of ${meds.length} medicines`
                    : "Report ready"}
        </h1>
        {patient.label && (
          <p className="sub">Prepared for {patient.label}</p>
        )}
      </div>

      {meds.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="warn-box">
            Add at least one medicine in the Cabinet to generate a report.
          </div>
          <button type="button" className="btn-primary" onClick={onGoToCabinet}>
            Go to Cabinet
          </button>
        </div>
      ) : usable.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="warn-box">
            <b>None of these medicines were matched in our database ({unchecked.length} not checked).</b>{" "}
            lumi could not run interaction checks on unlisted entries — ask your doctor or pharmacist directly.
          </div>
          <div className="report-med-card">
            {unchecked.map((m) => (
              <div key={m.id} className="report-med-row">
                <strong className="report-med-name">{m.query}</strong>
                <span className="unverified-tag">Not checked · not in database</span>
              </div>
            ))}
          </div>
          <button type="button" className="btn-primary" onClick={onGoToCabinet}>
            Go to Cabinet
          </button>
        </div>
      ) : loading ? (
        <div className="spinner-box">
          <div className="spinner" />
          <div>
            {waking
              ? "Waking up the medicine database (takes ~30–50s on first load)..."
              : "Checking interactions, timing, dose limits, and precautions..."}
          </div>
        </div>
      ) : results ? (
        <>
          {backendFailed && (
            <div className="warn-box">
              Could not reach the shared medicine database. Showing built-in local checks only.
            </div>
          )}

          {unchecked.length > 0 && (
            <div className="warn-box">
              <b>Not checked (outside our database):</b>{" "}
              {joinNames(unchecked.map((m) => m.query))}. Excluded from the checked count — ask your doctor or pharmacist directly.
            </div>
          )}

          <div className="report-med-card">
            <div className="sm" style={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Medicines in this report ({usable.length} checked{unchecked.length > 0 ? ` · ${unchecked.length} not checked` : ""})
            </div>
            {meds.map((m) => {
              const saltsText = m.matched
                ? formatMatchedSalts(m.matched) || (m.matched.salts || []).join(" + ")
                : "";
              return (
                <div key={m.id} className="report-med-row">
                  <strong className="report-med-name">
                    {m.matched ? m.matched.name : m.query}
                  </strong>
                  {saltsText ? (
                    <span className="sm">{saltsText}</span>
                  ) : (
                    <span className="unverified-tag">Not checked · not in database</span>
                  )}
                </div>
              );
            })}
          </div>

          {results.notices.map((n, i) => (
            <div key={i} className="warn-box">
              {n}
            </div>
          ))}

          {flagCount > 0 && (
            <div className="sev-scale" aria-label="Severity scale">
              {[
                { key: "major", label: "Major", hint: "Discuss soon" },
                { key: "moderate", label: "Moderate", hint: "Worth asking" },
                { key: "minor", label: "Minor", hint: "Good to know" },
              ].map((tier) => {
                const cnt = results.flags.filter((f) => f.sev === tier.key).length;
                return (
                  <div key={tier.key} className={`sev-scale-item ${tier.key}`}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong className="sev-scale-label">{tier.label}</strong>
                      <span className="sev-scale-count">{cnt}</span>
                    </div>
                    <span className="sm sev-scale-hint">{tier.hint}</span>
                  </div>
                );
              })}
            </div>
          )}

          {flagCount === 0 && (
            unchecked.length > 0 ? (
              <div className="warn-box">
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  Nothing flagged across the {usable.length} checked medicine{usable.length === 1 ? "" : "s"}.
                </div>
                <div>
                  {unchecked.length} unlisted medicine{unchecked.length === 1 ? " was" : "s were"} excluded and could not be checked — this does not mean the list is safe.
                </div>
              </div>
            ) : (
              <div className="ok-box">
                <span className="sev ok" style={{ marginBottom: 8 }}>Nothing flagged</span>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  Nothing was flagged in our database.
                </div>
                <div>
                  This does not mean the list is safe — a missing flag can simply mean a medicine or rule is not covered yet.
                </div>
              </div>
            )
          )}

          <div>
            {results.flags.map((f, i) => (
              <article key={i} className={`flag-row sev-${f.sev}`}>
                <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                  <span className={`sev ${f.sev}`}>{SEV_LABEL[f.sev]} · {SEV_HINT[f.sev]}</span>
                  <span className="sm">{f.kind}</span>
                </div>
                <b className="flag-row-title">
                  {f.title}
                </b>
                <p className="flag-row-body muted">
                  {f.what}
                </p>
                <p className="flag-row-body">
                  <b>Ask your doctor:</b> {f.do}
                </p>
                <div className="sm flag-row-meta">
                  {f.involves && f.involves.length > 0 ? `Involves: ${joinNames(f.involves)} · ` : ""}
                  {f.source === "shared" ? "Shared database" : "Built-in draft rule"}
                </div>
              </article>
            ))}
          </div>

          {results.oks.length > 0 && (
            <div className="ok-box">
              <b>Spacing looks fine</b>
              {results.oks.map((ok, i) => (
                <div key={i} style={{ marginTop: 4 }}>{ok}</div>
              ))}
            </div>
          )}

          {tl.length > 0 && (
            <div>
              <div className="sm" style={{ fontWeight: 700, marginBottom: 6 }}>
                Timeline (oldest first, approximate)
              </div>
              <ul className="report-tl-list">
                {tl.map((e, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>
                    <b>{cap(e.when)}:</b> {e.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="no-print" style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 6 }}>
            <button type="button" className="btn-primary" onClick={handleCopy}>
              Copy for doctor (WhatsApp)
            </button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <button type="button" className="btn-soft" onClick={() => window.print()}>
                Print / PDF
              </button>
              <button type="button" className="btn-soft" onClick={handleOpenSaveSheet}>
                Save profile
              </button>
            </div>
            {copyMsg && (
              <div className="sm" style={{ color: "var(--ok)", fontWeight: 700, textAlign: "center" }}>
                {copyMsg}
              </div>
            )}
            {saveMsg && (
              <div className="sm" style={{ color: "var(--ok)", fontWeight: 700, textAlign: "center" }}>
                {saveMsg}
              </div>
            )}
            {fallbackText && (
              <textarea
                rows={6}
                readOnly
                value={fallbackText}
                style={{ width: "100%", borderRadius: 12, padding: 10, border: "1px solid var(--line-strong)", fontSize: 13 }}
              />
            )}
          </div>

          <p className="dis">{MEDICAL_DISCLAIMER}</p>
        </>
      ) : null}
      </div>

      {saveOpen && (
        <div
          className="sheet-backdrop no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saveProfileTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSaveOpen(false);
          }}
        >
          <form className="sheet" onSubmit={handleConfirmSave}>
            <div className="sheet-handle" />
            <div>
              <div id="saveProfileTitle" className="sheet-med-title">
                Save profile
              </div>
              <div className="sm" style={{ marginTop: 2 }}>
                Saved on this phone only. Adding age &amp; health conditions updates your report checks too.
              </div>
            </div>

            <div className="chat-block">
              <label className="sm" htmlFor="saveProfileName" style={{ fontWeight: 700, color: "var(--ink)" }}>
                Name
              </label>
              <input
                id="saveProfileName"
                className="input-pill"
                type="text"
                autoFocus
                placeholder="e.g. Mom, Papa, or your name"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
              />
            </div>

            <div className="chat-block">
              <label className="sm" htmlFor="saveProfileAge" style={{ fontWeight: 700, color: "var(--ink)" }}>
                Age &amp; sex (optional)
              </label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input
                  id="saveProfileAge"
                  className="input-pill"
                  type="number"
                  min={0}
                  max={120}
                  inputMode="numeric"
                  placeholder="Age (e.g. 64)"
                  value={draftAge}
                  onChange={(e) => setDraftAge(e.target.value)}
                />
                <div className="chip-row">
                  {[
                    { key: "F", label: "Female" },
                    { key: "M", label: "Male" },
                    { key: "O", label: "Other" },
                  ].map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      className={`chip ${draftSex === s.key ? "on" : ""}`}
                      style={{ minHeight: 34, padding: "4px 12px", fontSize: 12.5 }}
                      onClick={() => {
                        const next = draftSex === s.key ? "" : s.key;
                        setDraftSex(next);
                        if (next !== "F") setDraftPregnant(false);
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              {draftAgeInvalid && (
                <div className="sm" style={{ color: "var(--mod)" }}>
                  Enter an age between 0 and 120.
                </div>
              )}
              {draftSex === "F" && (
                <div className="chip-row" style={{ alignItems: "center", marginTop: 2 }}>
                  <span className="sm" style={{ fontWeight: 600 }}>Pregnant or breastfeeding?</span>
                  <button
                    type="button"
                    className={`chip ${draftPregnant ? "on" : ""}`}
                    style={{ minHeight: 32, padding: "3px 10px", fontSize: 12 }}
                    onClick={() => setDraftPregnant((v) => !v)}
                  >
                    {draftPregnant ? "✓ Yes" : "No"}
                  </button>
                </div>
              )}
            </div>

            <div className="chat-block">
              <label className="sm" htmlFor="saveProfileCond" style={{ fontWeight: 700, color: "var(--ink)" }}>
                Health conditions (optional)
              </label>
              <input
                id="saveProfileCond"
                className="input-pill"
                type="text"
                placeholder="Search condition (e.g. Diabetes, BP)"
                value={condQuery}
                onChange={(e) => setCondQuery(e.target.value)}
              />
              <div className="chip-row">
                {searchConditions(condQuery, 6).map((c) => {
                  const active = !!draftConds[c.key];
                  return (
                    <button
                      key={c.key}
                      type="button"
                      className={`chip ${active ? "on" : ""}`}
                      style={{ minHeight: 34, padding: "4px 11px", fontSize: 12.5 }}
                      onClick={() => toggleDraftCond(c.key)}
                    >
                      {active ? `✓ ${c.label}` : c.label}
                    </button>
                  );
                })}
                {draftCustomConds.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className="chip on"
                    style={{ minHeight: 34, padding: "4px 11px", fontSize: 12.5 }}
                    onClick={() =>
                      setDraftCustomConds((prev) => prev.filter((x) => x !== label))
                    }
                  >
                    ✓ {label} &times;
                  </button>
                ))}
                {condQuery.trim() &&
                  !CONDITIONS.some(
                    (c) => c.label.toLowerCase() === condQuery.trim().toLowerCase()
                  ) &&
                  !draftCustomConds.some(
                    (x) => x.toLowerCase() === condQuery.trim().toLowerCase()
                  ) && (
                    <button
                      type="button"
                      className="chip"
                      style={{ minHeight: 34, padding: "4px 11px", fontSize: 12.5 }}
                      onClick={() => addDraftCustomCond(condQuery)}
                    >
                      + Add &ldquo;{condQuery.trim()}&rdquo;
                    </button>
                  )}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <button
                type="button"
                className="btn-soft"
                onClick={() => setSaveOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={draftAgeInvalid}
              >
                Save profile
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
