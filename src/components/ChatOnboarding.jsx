import { useEffect, useRef, useState } from "react";
import { APP_NAME, APP_TAGLINE, PROTOTYPE_NOTICE } from "../config/brand.js";
import { searchDrugs } from "../lib/api.js";
import {
  FOOD_TAG_LABEL,
  SAMPLES,
  SYMPTOM_OPTIONS,
  formatMatchedSalts,
  needsManualMg,
  relevantFoodTags,
  searchConditions,
  whichDrugsForTag,
} from "../lib/rules.js";
import { LogoMark } from "./LogoMark.jsx";
import { DayBar } from "./DayBar.jsx";
import { CameraIcon, PillIcon, ScanIcon, SearchIcon } from "./Icons.jsx";

const STEP_PCT = [0, 20, 42, 65, 86, 100];
const DOSE_PILLS = [
  { key: "od", label: "OD" },
  { key: "bd", label: "BD" },
  { key: "tds", label: "TDS" },
  { key: "hs", label: "HS" },
  { key: "sos", label: "SOS" },
  { key: "weekly", label: "Weekly" },
];

export function ChatOnboarding({
  profiles,
  patient,
  setPatient,
  meds,
  onAddMatchedMed,
  onAddUnlistedMed,
  onUpdateMed,
  onRemoveMed,
  diet,
  onToggleDiet,
  symptomsOn,
  onSetSymptomsOn,
  symptoms,
  onAddSymptom,
  onUpdateSymptom,
  onLoadProfile,
  onLoadSample,
  onFinishToCabinet,
  onGoHome,
  embedded = false,
  resetSignal = 0,
  focusSignal = 0,
}) {
  const [step, setStep] = useState(1); // 0 Welcome, 1 About, 2 Conditions, 3 Medicines, 4 Food/Symptoms, 5 Ready
  const [aboutStage, setAboutStage] = useState(0); // 0 name, 1 age, 2 sex, 3 pregnant (optional)
  const [condQuery, setCondQuery] = useState("");
  const [medEntryMode, setMedEntryMode] = useState(null); // null | "manual" | "photo" | "scan"
  const [medQuery, setMedQuery] = useState("");
  const [medResults, setMedResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [waking, setWaking] = useState(false);
  const [searchErr, setSearchErr] = useState("");
  const [activeMedId, setActiveMedId] = useState(null);
  const [symText, setSymText] = useState("");

  const scrollRef = useRef(null);
  const nameInputRef = useRef(null);
  const seqRef = useRef(0);

  useEffect(() => {
    if (resetSignal > 0) {
      setStep(1);
      setAboutStage(0);
      setCondQuery("");
      setMedEntryMode(null);
      setMedQuery("");
      setMedResults([]);
      setSearchErr("");
      setActiveMedId(null);
      setSymText("");
    }
  }, [resetSignal]);

  useEffect(() => {
    if (focusSignal > 0 && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [focusSignal]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [step, aboutStage, meds.length, activeMedId, medEntryMode, symptomsOn]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const onResize = () => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    };
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const q = medQuery.trim();
    if (q.length < 2) {
      seqRef.current += 1;
      setMedResults([]);
      setSearching(false);
      setWaking(false);
      setSearchErr("");
      return undefined;
    }
    const mySeq = ++seqRef.current;
    const ctrl = new AbortController();
    setSearching(true);
    setWaking(false);
    setSearchErr("");

    const timer = setTimeout(async () => {
      const wakeTimer = setTimeout(() => {
        if (seqRef.current === mySeq) setWaking(true);
      }, 2400);
      try {
        const res = await searchDrugs(q, 8, { signal: ctrl.signal });
        if (seqRef.current !== mySeq || ctrl.signal.aborted) return;
        const list = res.results || [];
        setMedResults(list);
        setSearchErr(list.length === 0 ? "No match found — check spelling or try the salt name." : "");
      } catch {
        if (ctrl.signal.aborted || seqRef.current !== mySeq) return;
        setMedResults([]);
        setSearchErr("Could not reach the database right now. Try again in a moment.");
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
      ctrl.abort();
    };
  }, [medQuery]);

  const activeMed = meds.find((m) => m.id === activeMedId) || meds[meds.length - 1] || null;
  const displayName = (patient.label || "").trim() || "you";
  const condSuggestions = searchConditions(condQuery, 6);
  const selectedCondKeys = Object.keys(patient.conds || {}).filter((k) => patient.conds[k]);
  const customConds = patient.customConds || [];
  const foodTags = relevantFoodTags(meds);

  const ageStr = String(patient.age || "").trim();
  const ageNum = Number(ageStr);
  const ageInvalid = ageStr !== "" && (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120);

  function pickMedicine(item) {
    const id = onAddMatchedMed(item);
    setActiveMedId(id);
    setMedQuery("");
    setMedResults([]);
    setSearchErr("");
  }

  function pickUnlistedMedicine(rawName) {
    if (!onAddUnlistedMed) return;
    const id = onAddUnlistedMed(rawName);
    if (!id) return;
    setActiveMedId(id);
    setMedQuery("");
    setMedResults([]);
    setSearchErr("");
  }

  function toggleMedSlot(med, slotKey) {
    const has = med.slots.includes(slotKey);
    const next = has ? med.slots.filter((s) => s !== slotKey) : [...med.slots, slotKey];
    onUpdateMed(med.id, { slots: next });
  }

  function toggleCondition(key) {
    setPatient((prev) => ({
      ...prev,
      conds: { ...prev.conds, [key]: !prev.conds[key] },
    }));
  }

  function addCustomCondition(label) {
    const clean = label.trim();
    if (!clean) return;
    setPatient((prev) => {
      const existing = prev.customConds || [];
      if (existing.some((x) => x.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, customConds: [...existing, clean] };
    });
    setCondQuery("");
  }

  function removeCustomCondition(label) {
    setPatient((prev) => ({
      ...prev,
      customConds: (prev.customConds || []).filter((x) => x !== label),
    }));
  }

  function handleSexPick(key) {
    setPatient((prev) => ({ ...prev, sex: key, pregnant: key === "F" ? prev.pregnant : false }));
    if (key === "F") {
      setAboutStage(3);
    } else {
      setStep(2);
    }
  }

  const trimmedCond = condQuery.trim();
  const exactCondMatch =
    trimmedCond &&
    condSuggestions.some((c) => c.label.toLowerCase() === trimmedCond.toLowerCase());

  function handleHeaderBack() {
    if (step === 1 && aboutStage > 0) {
      setAboutStage((s) => s - 1);
    } else if (step > 1) {
      setStep((s) => s - 1);
    } else if (!embedded) {
      onGoHome();
    }
  }

  return (
    <>
      <header className="hd">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            if (embedded) {
              setStep(1);
              setAboutStage(0);
              onGoHome();
            } else {
              onGoHome();
            }
          }}
          aria-label={embedded ? "Reset chat" : "Back to home page"}
        >
          <LogoMark size={32} />
          <span>
            <span className="brand-name">{APP_NAME}</span>
            <span className="brand-sub">First-time setup</span>
          </span>
        </button>

        {embedded && step === 1 && aboutStage === 0 ? (
          <button
            type="button"
            className="chip"
            style={{ minHeight: 36, padding: "4px 12px", fontSize: 13 }}
            onClick={() => onLoadSample(SAMPLES[0])}
          >
            Try sample
          </button>
        ) : (
          <button
            type="button"
            className="chip"
            style={{ minHeight: 36, padding: "4px 12px", fontSize: 13 }}
            onClick={handleHeaderBack}
          >
            Back
          </button>
        )}
      </header>

      <div className="pg-track" aria-hidden="true">
        <div className="pg-fill" style={{ width: `${STEP_PCT[step]}%` }} />
      </div>

      <div className="chat-scroll" ref={scrollRef}>
        {step === 0 && (
          <>
            <div style={{ marginTop: "auto" }} />
            <div className="bub bot">
              Hi 👋 I&apos;m <b>{APP_NAME}</b>. {APP_TAGLINE}
            </div>
            <div className="bub bot">
              {PROTOTYPE_NOTICE}
            </div>
            <div className="chat-block">
              <div className="chip-row">
                <button
                  type="button"
                  className="chip confirm"
                  onClick={() => {
                    setStep(1);
                    setAboutStage(0);
                  }}
                >
                  Let&apos;s start
                </button>
                <button
                  type="button"
                  className="chip"
                  onClick={() => onLoadSample(SAMPLES[0])}
                >
                  Try a sample
                </button>
              </div>

              {profiles.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div className="sm" style={{ marginBottom: 6 }}>
                    Saved on this phone:
                  </div>
                  <div className="chip-row">
                    {profiles.slice(0, 4).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="chip"
                        onClick={() => onLoadProfile(p)}
                      >
                        {p.name} ({p.medCount})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            {embedded && (
              <div className="bub bot">
                Hi 👋 I&apos;m <b>{APP_NAME}</b>. {APP_TAGLINE}
              </div>
            )}
            <div className="bub bot">
              What should I call you? (A first name or nickname like <b>Mom</b> — it stays only in this browser.)
            </div>

            {embedded && aboutStage === 0 && profiles.length > 0 && (
              <div className="chat-block">
                <div className="sm" style={{ marginBottom: 2 }}>
                  Saved on this device:
                </div>
                <div className="chip-row">
                  {profiles.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="chip"
                      style={{ minHeight: 36, padding: "5px 12px", fontSize: 13 }}
                      onClick={() => onLoadProfile(p)}
                    >
                      {p.name} ({p.medCount})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {aboutStage > 0 && patient.label.trim() && (
              <div className="bub me">{patient.label.trim()}</div>
            )}

            {aboutStage >= 1 && (
              <div className="bub bot">
                Nice to meet you, <b>{displayName}</b>. How old {patient.label.trim() ? `is ${patient.label.trim()}` : "are you"}?
              </div>
            )}

            {aboutStage > 1 && patient.age && (
              <div className="bub me">{patient.age} years</div>
            )}

            {aboutStage >= 2 && (
              <div className="bub bot">Female or male?</div>
            )}

            {aboutStage === 2 && (
              <div className="chip-row">
                {[
                  { key: "F", label: "Female" },
                  { key: "M", label: "Male" },
                  { key: "O", label: "Other" },
                ].map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`chip ${patient.sex === s.key ? "on" : ""}`}
                    onClick={() => handleSexPick(s.key)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}

            {aboutStage >= 3 && (
              <>
                <div className="bub me">Female</div>
                <div className="bub bot">Could {displayName} be pregnant or breastfeeding?</div>
                <div className="chip-row">
                  <button
                    type="button"
                    className={`chip ${patient.pregnant ? "on" : ""}`}
                    onClick={() => {
                      setPatient((p) => ({ ...p, pregnant: true }));
                      setStep(2);
                    }}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    className={`chip ${patient.pregnant === false ? "on" : ""}`}
                    onClick={() => {
                      setPatient((p) => ({ ...p, pregnant: false }));
                      setStep(2);
                    }}
                  >
                    No
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div className="bub bot">
              Any long-term health conditions for <b>{displayName}</b>? Tap or type to filter.
            </div>

            {(selectedCondKeys.length > 0 || customConds.length > 0) && (
              <div className="chip-row">
                {selectedCondKeys.map((k) => {
                  const found = searchConditions("", 20).find((x) => x.key === k);
                  return (
                    <button
                      key={k}
                      type="button"
                      className="chip on"
                      onClick={() => toggleCondition(k)}
                    >
                      ✓ {found ? found.label : k} ×
                    </button>
                  );
                })}
                {customConds.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="chip on"
                    onClick={() => removeCustomCondition(c)}
                  >
                    ✓ {c} ×
                  </button>
                ))}
              </div>
            )}

            <div className="search-pill" style={{ boxShadow: "none" }}>
              <SearchIcon size={17} />
              <input
                type="text"
                placeholder="Type condition (e.g. liver, ulcer, sugar)"
                value={condQuery}
                onChange={(e) => setCondQuery(e.target.value)}
              />
            </div>

            <div className="chip-row">
              {condSuggestions.map((c) => {
                const active = !!patient.conds[c.key];
                return (
                  <button
                    key={c.key}
                    type="button"
                    className={`chip ${active ? "on" : ""}`}
                    onClick={() => toggleCondition(c.key)}
                  >
                    {active ? `✓ ${c.label}` : c.label}
                  </button>
                );
              })}

              {trimmedCond && !exactCondMatch && (
                <button
                  type="button"
                  className="chip"
                  onClick={() => addCustomCondition(trimmedCond)}
                >
                  + Add &ldquo;{trimmedCond}&rdquo;
                </button>
              )}

              <button
                type="button"
                className="chip"
                onClick={() => {
                  setPatient((p) => ({ ...p, conds: {}, customConds: [] }));
                  setStep(3);
                }}
              >
                None
              </button>
            </div>

            <div className="chip-row" style={{ marginTop: 4 }}>
              <button
                type="button"
                className="chip confirm"
                onClick={() => setStep(3)}
              >
                Done
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="bub bot">
              How would you like to add {patient.label.trim() ? `${patient.label.trim()}'s` : "your"} medicines?
            </div>

            <div className="chat-block">
              <button
                type="button"
                className={`mode-card ${medEntryMode === "manual" ? "active" : ""}`}
                onClick={() => setMedEntryMode("manual")}
              >
                <span className="mode-icon">
                  <SearchIcon size={18} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Add prescription manually</div>
                  <div className="sm">Search Indian brands or generic salts</div>
                </div>
              </button>

              <button
                type="button"
                className={`mode-card ${medEntryMode === "photo" ? "active" : ""}`}
                onClick={() => setMedEntryMode("photo")}
              >
                <span className="mode-icon">
                  <CameraIcon size={18} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Photo of prescription</div>
                  <div className="sm">Click or upload a prescription image</div>
                </div>
                <span className="soon-tag">Soon</span>
              </button>

              <button
                type="button"
                className={`mode-card ${medEntryMode === "scan" ? "active" : ""}`}
                onClick={() => setMedEntryMode("scan")}
              >
                <span className="mode-icon">
                  <ScanIcon size={18} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Scan medicine strip</div>
                  <div className="sm">Point camera at a tablet strip</div>
                </div>
                <span className="soon-tag">Soon</span>
              </button>
            </div>

            {(medEntryMode === "photo" || medEntryMode === "scan") && (
              <div className="bub bot">
                Photo &amp; strip scanning is coming soon! For now, type the brand name printed on the strip in the search bar below.
              </div>
            )}

            {meds.length > 0 && (
              <div className="chat-block">
                <div className="sm">Added ({meds.length}):</div>
                <div className="chip-row">
                  {meds.map((m) => {
                    const saltsText = m.matched
                      ? formatMatchedSalts(m.matched) || (m.matched.salts || []).join(" + ")
                      : "";
                    return (
                      <button
                        key={m.id}
                        type="button"
                        className={`med-chip ${activeMed && activeMed.id === m.id ? "on" : ""}`}
                        onClick={() => setActiveMedId(m.id)}
                      >
                        <span className="med-chip-name">
                          {m.matched ? m.matched.name : m.query}
                        </span>
                        {saltsText ? (
                          <span className="med-chip-salts">{saltsText}</span>
                        ) : (
                          <span className="unverified-tag">Not checked · not in DB</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeMed && (
              <>
                <div className="bub me">{activeMed.matched ? activeMed.matched.name : activeMed.query}</div>
                {activeMed.matched ? (
                  <div className="bub bot">
                    Found <b>{activeMed.matched.name}</b> — {formatMatchedSalts(activeMed.matched)}. How often?
                  </div>
                ) : (
                  <div className="warn-box" style={{ fontSize: 13.5 }}>
                    <b>{activeMed.query}</b> was not matched in our database — <b>not checked</b> for duplicates or interactions. You can still set timing below so it appears on your doctor&apos;s list.
                  </div>
                )}

                {activeMed.matched && needsManualMg(activeMed) && (
                  <input
                    className="input-pill"
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    placeholder="Optional strength in mg (missing in DB)"
                    value={activeMed.manualMg || ""}
                    onChange={(e) => onUpdateMed(activeMed.id, { manualMg: e.target.value })}
                  />
                )}

                <div className="dose-row">
                  {DOSE_PILLS.map((d) => (
                    <button
                      key={d.key}
                      type="button"
                      className={`dose-pill ${activeMed.freq === d.key ? "on" : ""}`}
                      onClick={() =>
                        onUpdateMed(activeMed.id, {
                          freq: activeMed.freq === d.key ? "" : d.key,
                        })
                      }
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                <div className="bub bot">When in the day?</div>
                <DayBar
                  selected={activeMed.slots}
                  onToggle={(slotKey) => toggleMedSlot(activeMed, slotKey)}
                />

                <div className="chip-row" style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      setActiveMedId(null);
                      setMedEntryMode("manual");
                    }}
                  >
                    + Another medicine
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onRemoveMed(activeMed.id)}
                  >
                    Remove this
                  </button>
                  <button
                    type="button"
                    className="chip confirm"
                    onClick={() => setStep(4)}
                  >
                    That&apos;s all
                  </button>
                </div>
              </>
            )}

            {medEntryMode && !activeMed && (
              <div className="chat-block">
                <div className="search-pill">
                  <SearchIcon size={18} />
                  <input
                    type="text"
                    placeholder="Search brand or salt (e.g. Dolo)"
                    value={medQuery}
                    onChange={(e) => setMedQuery(e.target.value)}
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    className="scan-pill-btn"
                    onClick={() => setMedEntryMode("scan")}
                    title="Strip scanning coming soon"
                  >
                    <ScanIcon size={14} /> Scan
                  </button>
                </div>

                {searching && (
                  <div className="sm">
                    {waking
                      ? "Waking up the medicine database (takes ~30–50s on first load)..."
                      : "Searching 2.49 lakh+ Indian medicines..."}
                  </div>
                )}
                {!searching && searchErr && <div className="sm" style={{ color: "var(--mod)" }}>{searchErr}</div>}

                {medResults.length > 0 && (
                  <div className="suggest-box">
                    {medResults.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        className="suggest-row"
                        onClick={() => pickMedicine(r)}
                      >
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</span>
                        <span className="sm">{formatMatchedSalts(r) || (r.salts || []).join(" + ")}</span>
                      </button>
                    ))}
                  </div>
                )}

                {!searching &&
                  medQuery.trim().length >= 2 &&
                  !medResults.some((r) => r.name.toLowerCase() === medQuery.trim().toLowerCase()) && (
                    <button
                      type="button"
                      className="chip"
                      style={{ alignSelf: "flex-start", fontSize: 13 }}
                      onClick={() => pickUnlistedMedicine(medQuery)}
                    >
                      + Add &ldquo;{medQuery.trim()}&rdquo; as unlisted (not checked)
                    </button>
                  )}
              </div>
            )}
          </>
        )}

        {step === 4 && (
          <>
            {foodTags.length > 0 ? (
              <>
                <div className="bub bot">
                  Because of these medicines, a few quick ones. Does {displayName}…
                </div>
                <div className="chip-row">
                  {foodTags.map((tag) => {
                    const active = !!diet[tag];
                    const drugs = whichDrugsForTag(meds, tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        className={`chip ${active ? "on" : ""}`}
                        title={`Relevant to: ${drugs.join(", ")}`}
                        onClick={() => onToggleDiet(tag)}
                      >
                        {active ? "✓ " : ""}
                        {FOOD_TAG_LABEL[tag] || tag}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="bub bot">
                No specific food or drink clashes were triggered by {patient.label.trim() ? `${patient.label.trim()}'s` : "these"} medicines.
              </div>
            )}

            <div className="bub bot">Any new symptoms lately?</div>
            <div className="chip-row">
              <button
                type="button"
                className={`chip ${symptomsOn === true ? "on" : ""}`}
                onClick={() => onSetSymptomsOn(true)}
              >
                Yes
              </button>
              <button
                type="button"
                className={`chip ${symptomsOn === false ? "on" : ""}`}
                onClick={() => {
                  onSetSymptomsOn(false);
                  setStep(5);
                }}
              >
                No
              </button>
            </div>

            {symptomsOn === true && (
              <div className="chat-block">
                <div className="chip-row">
                  {SYMPTOM_OPTIONS.filter((o) => o.key !== "other").map((o) => {
                    const current = symptoms[0] || {};
                    const active = current.cat === o.key;
                    return (
                      <button
                        key={o.key}
                        type="button"
                        className={`chip ${active ? "on" : ""}`}
                        onClick={() => {
                          if (!symptoms.length) onAddSymptom();
                          if (symptoms[0]) onUpdateSymptom(symptoms[0].id, { cat: o.key });
                        }}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  className="input-pill"
                  type="text"
                  placeholder="Or describe it (e.g. Dizziness, 2 weeks)"
                  value={symText}
                  onChange={(e) => {
                    setSymText(e.target.value);
                    if (symptoms[0]) {
                      onUpdateSymptom(symptoms[0].id, {
                        cat: "other",
                        customText: e.target.value,
                      });
                    }
                  }}
                />
                <button
                  type="button"
                  className="chip confirm"
                  style={{ alignSelf: "flex-start" }}
                  onClick={() => setStep(5)}
                >
                  Continue
                </button>
              </div>
            )}
          </>
        )}

        {step === 5 && (
          <>
            <div style={{ marginTop: "auto" }} />
            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="shelf-row">
                {(meds.length > 0 ? meds.slice(0, 4) : [{ id: "empty" }]).map((m) => (
                  <span key={m.id} className="shelf-item">
                    <PillIcon size={24} />
                  </span>
                ))}
              </div>
              <h2 className="screen-title">
                {patient.label.trim() ? `${patient.label.trim()}'s` : "Your"} cabinet is ready
              </h2>
              <p className="sub">
                Saved only on this phone. Next time you open {APP_NAME}, you&apos;ll land straight on the cabinet.
              </p>
            </div>
            <div style={{ marginBottom: "auto" }} />
          </>
        )}
      </div>

      {/* Bottom Dock for Name / Age / Finish */}
      {step === 1 && aboutStage === 0 && (
        <div className="dock">
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={nameInputRef}
              className="input-pill"
              type="text"
              placeholder="First name (e.g. Mom)"
              value={patient.label}
              onChange={(e) => setPatient((p) => ({ ...p, label: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") setAboutStage(1);
              }}
            />
            <button
              type="button"
              className="btn-primary"
              style={{ width: "auto", minWidth: 94 }}
              onClick={() => setAboutStage(1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 1 && aboutStage === 1 && (
        <div className="dock">
          {ageInvalid && (
            <div className="sm" style={{ color: "var(--mod)", marginBottom: 6 }}>
              Enter an age between 0 and 120.
            </div>
          )}
          <div style={{ display: "flex", gap: 8 }}>
            <input
              className="input-pill"
              type="number"
              min={0}
              max={120}
              inputMode="numeric"
              placeholder="Age (e.g. 64)"
              value={patient.age}
              onChange={(e) => setPatient((p) => ({ ...p, age: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !ageInvalid) setAboutStage(2);
              }}
            />
            <button
              type="button"
              className="btn-primary"
              style={{ width: "auto", minWidth: 94 }}
              disabled={ageInvalid}
              onClick={() => setAboutStage(2)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="dock">
          <button
            type="button"
            className="btn-primary"
            onClick={onFinishToCabinet}
          >
            Open cabinet
          </button>
        </div>
      )}
    </>
  );
}
