import { useEffect, useRef, useState } from "react";
import { searchDrugs } from "../lib/api.js";
import { FREQ_BY_KEY, SLOT_BY_KEY, formatMatchedSalts, searchConditions } from "../lib/rules.js";
import { DayBar } from "./DayBar.jsx";
import { ChatBubbleIcon, PillIcon, ScanIcon, SearchIcon } from "./Icons.jsx";
import { ScanSheet } from "./ScanSheet.jsx";

const DOSE_PILLS = [
  { key: "od", label: "OD" },
  { key: "bd", label: "BD" },
  { key: "tds", label: "TDS" },
  { key: "hs", label: "HS" },
  { key: "sos", label: "SOS" },
  { key: "weekly", label: "Weekly" },
];

export function CabinetView({
  patient,
  setPatient,
  meds,
  onAddMatchedMed,
  onAddUnlistedMed,
  onAddScannedItems,
  onUpdateMed,
  onRemoveMed,
  onAddSymptomText,
  flagCount,
  loadingCheck,
}) {
  const [editingMedId, setEditingMedId] = useState(null);
  const [changeOpen, setChangeOpen] = useState(false);
  const [changeTopic, setChangeTopic] = useState(null); // "add" | "stop" | "dose" | "symptom" | "cond"
  const [scanOpen, setScanOpen] = useState(false);

  const [medQuery, setMedQuery] = useState("");
  const [medResults, setMedResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [symInput, setSymInput] = useState("");
  const [condQuery, setCondQuery] = useState("");
  const seqRef = useRef(0);

  useEffect(() => {
    const q = medQuery.trim();
    if (q.length < 2) {
      seqRef.current += 1;
      setMedResults([]);
      setSearching(false);
      return undefined;
    }
    const mySeq = ++seqRef.current;
    const ctrl = new AbortController();
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await searchDrugs(q, 8, { signal: ctrl.signal });
        if (seqRef.current === mySeq && !ctrl.signal.aborted) {
          setMedResults(res.results || []);
        }
      } catch {
        if (!ctrl.signal.aborted && seqRef.current === mySeq) setMedResults([]);
      } finally {
        if (seqRef.current === mySeq) setSearching(false);
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [medQuery]);

  const editingMed = meds.find((m) => m.id === editingMedId) || null;
  const owner = (patient.label || "").trim();
  const title = owner ? `${owner}'s cabinet` : "Your cabinet";
  const checkedCount = meds.filter((m) => m.matched).length;
  const uncheckedCount = meds.length - checkedCount;

  function medSummary(m) {
    const bits = [];
    const f = FREQ_BY_KEY[m.freq || ""];
    if (f && f.abbr) bits.push(f.abbr);
    if (m.slots && m.slots.length) {
      bits.push(m.slots.map((s) => SLOT_BY_KEY[s]?.short || s).join(" · "));
    }
    return bits.join(" · ") || "Tap to set dose & time";
  }

  function openAddMedSheet() {
    setChangeOpen(true);
    setChangeTopic("add");
    setMedQuery("");
    setMedResults([]);
  }

  function toggleSlot(med, slotKey) {
    const has = med.slots.includes(slotKey);
    const next = has ? med.slots.filter((s) => s !== slotKey) : [...med.slots, slotKey];
    onUpdateMed(med.id, { slots: next });
  }

  return (
    <>
      <div className="screen-body">
        <div>
          <h1 className="screen-title">{title}</h1>
          <p className="sub">
            {uncheckedCount > 0
              ? `${checkedCount} checked · ${uncheckedCount} not in DB`
              : `${meds.length} medicine${meds.length === 1 ? "" : "s"}`}
            {loadingCheck
              ? " · checking..."
              : checkedCount > 0
                ? ` · ${flagCount} thing${flagCount === 1 ? "" : "s"} to ask your doctor`
                : ""}
          </p>
        </div>

        {meds.length === 0 ? (
          <div className="empty-cabinet-card">
            <span className="tile-icon">
              <PillIcon size={22} />
            </span>
            <div>
              <strong className="empty-cabinet-title">Cabinet is empty</strong>
              <span className="sm">Add the medicines you want to review together.</span>
            </div>
            <button type="button" className="btn-primary" onClick={openAddMedSheet}>
              Add first medicine
            </button>
          </div>
        ) : (
          <div className="tile-grid">
            {meds.map((m) => {
              const saltsText = m.matched
                ? formatMatchedSalts(m.matched) || (m.matched.salts || []).join(" + ")
                : "";
              return (
                <button
                  key={m.id}
                  type="button"
                  className="tile"
                  onClick={() => setEditingMedId(m.id)}
                >
                  <span className="tile-icon">
                    <PillIcon size={20} />
                  </span>
                  <div className="tile-name">
                    {m.matched ? m.matched.name : m.query}
                  </div>
                  {saltsText ? (
                    <div className="tile-salts">{saltsText}</div>
                  ) : (
                    <span className="unverified-tag">Not checked</span>
                  )}
                  <div className="sm" style={{ marginTop: "auto" }}>
                    {medSummary(m)}
                  </div>
                </button>
              );
            })}

            <button type="button" className="tile add" onClick={openAddMedSheet}>
              <span className="tile-plus">+</span>
              <span>Add medicine</span>
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        className="fab"
        onClick={() => {
          setChangeTopic(null);
          setChangeOpen(true);
        }}
      >
        <ChatBubbleIcon size={17} /> Add or change
      </button>

      {/* Sheet A: Edit one medicine */}
      {editingMed && (
        <div className="sheet-backdrop" onClick={() => setEditingMedId(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span className="mode-icon">
                <PillIcon size={20} />
              </span>
              <div>
                <div className="sheet-med-title">
                  {editingMed.matched ? editingMed.matched.name : editingMed.query}
                </div>
                {editingMed.matched ? (
                  <div className="sm">{formatMatchedSalts(editingMed.matched)}</div>
                ) : (
                  <span className="unverified-tag" style={{ marginTop: 4 }}>
                    Not checked · not in database
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="sm" style={{ marginBottom: 8 }}>How often</div>
              <div className="dose-row">
                {DOSE_PILLS.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    className={`dose-pill ${editingMed.freq === d.key ? "on" : ""}`}
                    onClick={() =>
                      onUpdateMed(editingMed.id, {
                        freq: editingMed.freq === d.key ? "" : d.key,
                      })
                    }
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="sm" style={{ marginBottom: 8 }}>When in the day</div>
              <DayBar
                selected={editingMed.slots}
                onToggle={(slotKey) => toggleSlot(editingMed, slotKey)}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setEditingMedId(null)}
              >
                Save
              </button>
              <button
                type="button"
                className="btn-soft"
                onClick={() => {
                  onRemoveMed(editingMed.id);
                  setEditingMedId(null);
                }}
              >
                Remove from cabinet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sheet B: Add or change chat */}
      {changeOpen && (
        <div className="sheet-backdrop" onClick={() => setChangeOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="bub bot">What changed at the doctor today?</div>

            <div className="chip-row">
              {[
                { key: "add", label: "Added a medicine" },
                { key: "stop", label: "Stopped one" },
                { key: "dose", label: "Changed a dose" },
                { key: "symptom", label: "New symptom" },
                { key: "cond", label: "New condition" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`chip ${changeTopic === opt.key ? "on" : ""}`}
                  onClick={() => setChangeTopic(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {changeTopic === "add" && (
              <div className="chat-block">
                <div className="search-pill" style={{ boxShadow: "none" }}>
                  <SearchIcon size={18} />
                  <input
                    type="text"
                    placeholder="Search brand or salt"
                    value={medQuery}
                    onChange={(e) => setMedQuery(e.target.value)}
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    className="scan-pill-btn"
                    onClick={() => {
                      setChangeOpen(false);
                      setScanOpen(true);
                    }}
                  >
                    <ScanIcon size={14} /> Scan
                  </button>
                </div>
                {searching && <div className="sm">Searching...</div>}
                {medResults.length > 0 && (
                  <div className="suggest-box">
                    {medResults.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        className="suggest-row"
                        onClick={() => {
                          const newId = onAddMatchedMed(r);
                          setChangeOpen(false);
                          setEditingMedId(newId);
                        }}
                      >
                        <span className="suggest-name">{r.name}</span>
                        <span className="sm">{formatMatchedSalts(r)}</span>
                      </button>
                    ))}
                  </div>
                )}
                {!searching &&
                  medQuery.trim().length >= 2 &&
                  onAddUnlistedMed &&
                  !medResults.some((r) => r.name.toLowerCase() === medQuery.trim().toLowerCase()) && (
                    <button
                      type="button"
                      className="chip"
                      style={{ alignSelf: "flex-start", fontSize: 13 }}
                      onClick={() => {
                        const newId = onAddUnlistedMed(medQuery);
                        setChangeOpen(false);
                        if (newId) setEditingMedId(newId);
                      }}
                    >
                      + Add &ldquo;{medQuery.trim()}&rdquo; as unlisted (not checked)
                    </button>
                  )}
              </div>
            )}

            {changeTopic === "stop" && (
              <div className="chat-block">
                <div className="sm">Tap a medicine to remove it:</div>
                <div className="chip-row">
                  {meds.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="chip"
                      onClick={() => {
                        onRemoveMed(m.id);
                        setChangeOpen(false);
                      }}
                    >
                      Remove {m.matched ? m.matched.name : m.query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {changeTopic === "dose" && (
              <div className="chat-block">
                <div className="sm">Tap a medicine to adjust its dose or timing:</div>
                <div className="chip-row">
                  {meds.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="chip"
                      onClick={() => {
                        setChangeOpen(false);
                        setEditingMedId(m.id);
                      }}
                    >
                      {m.matched ? m.matched.name : m.query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {changeTopic === "symptom" && (
              <div className="chat-block">
                <input
                  className="input-pill"
                  type="text"
                  placeholder="Describe symptom (e.g. Ankle swelling)"
                  value={symInput}
                  onChange={(e) => setSymInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!symInput.trim()}
                  onClick={() => {
                    onAddSymptomText(symInput.trim());
                    setSymInput("");
                    setChangeOpen(false);
                  }}
                >
                  Save symptom
                </button>
              </div>
            )}

            {changeTopic === "cond" && (
              <div className="chat-block">
                <input
                  className="input-pill"
                  type="text"
                  placeholder="Search condition (e.g. liver, BP)"
                  value={condQuery}
                  onChange={(e) => setCondQuery(e.target.value)}
                />
                <div className="chip-row">
                  {searchConditions(condQuery, 6).map((c) => {
                    const active = !!(patient.conds && patient.conds[c.key]);
                    return (
                      <button
                        key={c.key}
                        type="button"
                        className={`chip ${active ? "on" : ""}`}
                        onClick={() =>
                          setPatient((prev) => ({
                            ...prev,
                            conds: { ...prev.conds, [c.key]: !active },
                          }))
                        }
                      >
                        {active ? `✓ ${c.label}` : c.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setChangeOpen(false)}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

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
