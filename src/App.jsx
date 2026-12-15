import { useEffect, useRef, useState } from "react";
import { APP_NAME } from "./config/brand.js";
import { checkInteractions, searchDrugs, warmBackend } from "./lib/api.js";
import { deleteProfileById, loadProfiles, saveProfileSnapshot } from "./lib/profiles.js";
import {
  SAMPLES,
  expandDietTagsForBackend,
  medDisplay,
  medSalts,
  mergeResults,
  needsManualMg,
  presetToMatched,
  runLocalRules,
  symDisplay,
} from "./lib/rules.js";
import { LogoMark } from "./components/LogoMark.jsx";
import { HomeView } from "./components/HomeView.jsx";
import { QuickCheckCard } from "./components/QuickCheckCard.jsx";
import { CabinetView } from "./components/CabinetView.jsx";
import { ReportView } from "./components/ReportView.jsx";
import { ProfilesView } from "./components/ProfilesView.jsx";
import { CabinetIcon, ReportIcon, UsersIcon } from "./components/Icons.jsx";

function emptyPatient() {
  return { label: "", age: "", sex: "", pregnant: false, conds: {}, customConds: [] };
}

export function App() {
  const DESKTOP_SPLIT_MQ = "(min-width: 820px) and (orientation: landscape), (min-width: 1024px)";
  const [profiles, setProfiles] = useState(() => loadProfiles());
  const [isDesktopSplit, setIsDesktopSplit] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia(DESKTOP_SPLIT_MQ).matches
  );
  const [mode, setMode] = useState("home"); // "home" | "chat" | "cabinet"
  const [tab, setTab] = useState("cabinet"); // "cabinet" | "report" | "profiles"

  const [patient, setPatient] = useState(() => emptyPatient());
  const [meds, setMeds] = useState([]);
  const [diet, setDiet] = useState({});
  const [symptomsOn, setSymptomsOn] = useState(null);
  const [symptoms, setSymptoms] = useState([]);

  const [results, setResults] = useState(null);
  const [loadingCheck, setLoadingCheck] = useState(false);
  const [resolvingSample, setResolvingSample] = useState(false);
  const [waking, setWaking] = useState(false);
  const [backendFailed, setBackendFailed] = useState(false);
  const [chatResetSignal, setChatResetSignal] = useState(0);
  const [chatFocusSignal, setChatFocusSignal] = useState(0);
  const [dockPulse, setDockPulse] = useState(false);

  const nextIdRef = useRef(100);
  const checkSeqRef = useRef(0);
  const lastBackendRef = useRef({ key: "", res: null, failed: false });
  const pulseTimerRef = useRef(null);

  useEffect(() => {
    warmBackend();
    return () => clearTimeout(pulseTimerRef.current);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia(DESKTOP_SPLIT_MQ);
    const sync = (e) => setIsDesktopSplit(e.matches);
    setIsDesktopSplit(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  function nextId() {
    return nextIdRef.current++;
  }

  // Keep mobile shell pinned to iOS Safari visualViewport in fullscreen app modes; allow natural window scroll on Home / Desktop split
  useEffect(() => {
    const root = document.documentElement;
    if (isDesktopSplit || mode === "home") {
      root.style.removeProperty("--app-vh");
      root.style.removeProperty("--app-top");
      if (!isDesktopSplit) {
        window.scrollTo(0, 0);
      }
      return undefined;
    }
    const syncViewport = () => {
      if (window.innerWidth >= 520) {
        root.style.removeProperty("--app-vh");
        root.style.removeProperty("--app-top");
        return;
      }
      const vv = window.visualViewport;
      if (vv) {
        root.style.setProperty("--app-vh", `${Math.round(vv.height)}px`);
        root.style.setProperty("--app-top", `${Math.round(vv.offsetTop)}px`);
      } else {
        root.style.setProperty("--app-vh", `${window.innerHeight}px`);
        root.style.setProperty("--app-top", "0px");
      }
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
    };
    const onFocusOut = () => {
      setTimeout(() => {
        window.scrollTo(0, 0);
        syncViewport();
      }, 60);
    };

    syncViewport();
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener("resize", syncViewport);
      vv.addEventListener("scroll", syncViewport);
    }
    window.addEventListener("resize", syncViewport);
    window.addEventListener("focusout", onFocusOut);
    return () => {
      if (vv) {
        vv.removeEventListener("resize", syncViewport);
        vv.removeEventListener("scroll", syncViewport);
      }
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("focusout", onFocusOut);
    };
  }, [mode, isDesktopSplit]);

  // Run interaction checks whenever in Cabinet/Report/Profiles with matched medicines
  useEffect(() => {
    if (mode !== "cabinet") return undefined;
    const usable = meds.filter((m) => m.matched);
    if (usable.length === 0) {
      setResults(null);
      setLoadingCheck(false);
      setWaking(false);
      setBackendFailed(false);
      return undefined;
    }

    const mySeq = ++checkSeqRef.current;
    const today = new Date().toISOString().slice(0, 10);
    const localMeds = usable.map((m) => ({
      id: m.id,
      name: medDisplay(m),
      display: medDisplay(m),
      salts: medSalts(m),
      freq: m.freq,
      slots: m.slots,
      since: m.since,
      sinceDate: m.sinceDate,
    }));

    const dietTags = Object.keys(diet).filter((t) => diet[t]);
    const backendUsable = usable.filter((m) => m.matched && m.matched.id != null);
    const frequencies = {};
    const slots = {};
    const strength_overrides = {};
    backendUsable.forEach((m) => {
      if (m.freq) frequencies[m.matched.id] = m.freq;
      if (m.slots && m.slots.length) slots[m.matched.id] = m.slots;
      if (needsManualMg(m) && m.manualMg && Number(m.manualMg) > 0) {
        strength_overrides[m.matched.id] = Number(m.manualMg);
      }
    });

    const ageNum = parseInt(patient.age, 10);
    const validAge = !Number.isNaN(ageNum) && ageNum >= 0 && ageNum <= 120 ? ageNum : null;

    const payload = {
      patient: { age: validAge, sex: patient.sex || null, pregnant: !!patient.pregnant },
      pregnant: !!patient.pregnant,
      conditions: Object.keys(patient.conds || {}).filter((k) => patient.conds[k]),
      ongoing_medications: backendUsable.map((m) => m.matched.id),
      new_prescriptions: [],
      frequencies,
      slots,
      strength_overrides,
      symptoms: symptomsOn ? symptoms.map((s) => symDisplay(s)) : [],
      diet: expandDietTagsForBackend(dietTags),
      lifestyle: dietTags,
    };

    if (backendUsable.length === 0) {
      const localRes = runLocalRules(
        localMeds,
        diet,
        symptoms,
        symptomsOn === true,
        { age: patient.age, conds: patient.conds || {}, pregnant: patient.pregnant },
        today
      );
      setBackendFailed(false);
      setResults(
        mergeResults(
          { duplicates: [], drug_drug_interactions: [], drug_food_interactions: [], unknown_drugs: [] },
          localRes
        )
      );
      setLoadingCheck(false);
      setWaking(false);
      return undefined;
    }

    const payloadKey = JSON.stringify(payload);
    if (lastBackendRef.current.key === payloadKey && lastBackendRef.current.res) {
      const localRes = runLocalRules(
        localMeds,
        diet,
        symptoms,
        symptomsOn === true,
        { age: patient.age, conds: patient.conds || {}, pregnant: patient.pregnant },
        today
      );
      setBackendFailed(lastBackendRef.current.failed);
      setResults(mergeResults(lastBackendRef.current.res, localRes));
      setLoadingCheck(false);
      setWaking(false);
      return undefined;
    }

    const ctrl = new AbortController();
    setLoadingCheck(true);
    setWaking(false);

    const wakeTimer = setTimeout(() => {
      if (checkSeqRef.current === mySeq) setWaking(true);
    }, 2400);

    (async () => {
      let backendRes;
      let failed = false;
      try {
        backendRes = await checkInteractions(payload, { signal: ctrl.signal });
      } catch {
        if (ctrl.signal.aborted || checkSeqRef.current !== mySeq) return;
        backendRes = {
          duplicates: [],
          drug_drug_interactions: [],
          drug_food_interactions: [],
          unknown_drugs: [],
        };
        failed = true;
      } finally {
        clearTimeout(wakeTimer);
      }
      if (checkSeqRef.current !== mySeq || ctrl.signal.aborted) return;

      lastBackendRef.current = { key: payloadKey, res: backendRes, failed };
      const localRes = runLocalRules(
        localMeds,
        diet,
        symptoms,
        symptomsOn === true,
        { age: patient.age, conds: patient.conds || {}, pregnant: patient.pregnant },
        today
      );
      setBackendFailed(failed);
      setResults(mergeResults(backendRes, localRes));
      setLoadingCheck(false);
      setWaking(false);
    })();

    return () => {
      ctrl.abort();
      clearTimeout(wakeTimer);
    };
  }, [mode, patient, meds, diet, symptomsOn, symptoms]);

  function resolvePresetInBackground(medId, preset) {
    searchDrugs(preset.backendQuery || preset.name, 5)
      .then((res) => {
        const hit =
          (res.results || []).find((x) => x.name === preset.backendQuery) ||
          (res.results || [])[0] ||
          null;
        if (!hit) return;
        setMeds((prev) =>
          prev.map((m) =>
            m.id === medId
              ? {
                  ...m,
                  matched: {
                    ...hit,
                    name: preset.name,
                    _presetKey: preset.key,
                  },
                }
              : m
          )
        );
      })
      .catch(() => {
        // Keep instant local preset match when backend is unavailable
      });
  }

  function handleAddPresetMed(preset) {
    const id = nextId();
    setMeds((prev) => [
      ...prev,
      {
        id,
        query: preset.name,
        matched: presetToMatched(preset),
        freq: preset.freq || "",
        slots: preset.slots || [],
        since: "",
        sinceDate: "",
        reason: preset.reason || "",
        manualMg: "",
      },
    ]);
    resolvePresetInBackground(id, preset);
    return id;
  }

  function handleAddMatchedMed(matched, extra = {}) {
    const id = nextId();
    setMeds((prev) => [
      ...prev,
      {
        id,
        query: matched.name,
        matched,
        freq: extra.freq || "",
        slots: extra.slots || [],
        since: "",
        sinceDate: "",
        reason: extra.reason || "",
        manualMg: "",
      },
    ]);
    return id;
  }

  function handleAddUnlistedMed(rawName, extra = {}) {
    const clean = String(rawName || "").trim().slice(0, 80);
    if (!clean) return null;
    const id = nextId();
    setMeds((prev) => [
      ...prev,
      {
        id,
        query: clean,
        matched: null,
        freq: extra.freq || "",
        slots: extra.slots || [],
        since: "",
        sinceDate: "",
        reason: extra.reason || "",
        manualMg: "",
      },
    ]);
    return id;
  }

  function handleAddScannedItems(scannedItems) {
    (scannedItems || []).forEach((item) => {
      if (item.matched) {
        const id = handleAddMatchedMed(item.matched, { freq: item.freqHint || "" });
        if (item.matched._presetKey && item.matched.id == null) {
          resolvePresetInBackground(id, {
            key: item.matched._presetKey,
            name: item.matched.name,
            backendQuery: item.matched._backendQuery || item.matched.name,
          });
        }
      } else if (item.query) {
        handleAddUnlistedMed(item.query, { freq: item.freqHint || "" });
      }
    });
  }

  function handleUpdateMed(id, patch) {
    setMeds((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }

  function handleRemoveMed(id) {
    setMeds((prev) => prev.filter((m) => m.id !== id));
  }

  function handleToggleDiet(tag) {
    setDiet((prev) => ({ ...prev, [tag]: !prev[tag] }));
  }

  function handleSetSymptomsOn(val) {
    setSymptomsOn(val);
    if (val && symptoms.length === 0) {
      setSymptoms([{ id: nextId(), cat: "heartburn", customText: "", since: "", sinceDate: "" }]);
    }
  }

  function handleAddSymptom() {
    setSymptoms((prev) => [
      ...prev,
      { id: nextId(), cat: "heartburn", customText: "", since: "", sinceDate: "" },
    ]);
  }

  function handleAddSymptomText(text) {
    setSymptomsOn(true);
    setSymptoms((prev) => [
      ...prev,
      { id: nextId(), cat: "other", customText: text, since: "lt2w", sinceDate: "" },
    ]);
  }

  function handleUpdateSymptom(id, patch) {
    setSymptoms((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function saveCurrentProfile(explicitName, patientOverride) {
    const basePatient = patientOverride || patient;
    const name = (explicitName || basePatient.label || "").trim() || "Saved cabinet";
    const finalPatient = { ...basePatient, label: name };
    if (patientOverride) {
      setPatient(finalPatient);
    }
    const updated = saveProfileSnapshot(name, {
      patient: finalPatient,
      meds,
      diet,
      symptomsOn,
      symptoms,
    });
    setProfiles(updated);
  }

  function handleBuildReport() {
    setMode("cabinet");
    setTab("report");
    triggerDockPulse();
  }

  function handleClearQuickMeds() {
    setPatient(emptyPatient());
    setMeds([]);
    setDiet({});
    setSymptomsOn(null);
    setSymptoms([]);
    setResults(null);
    setBackendFailed(false);
  }

  function handleLoadMomIntoTool() {
    const sample = SAMPLES[0];
    setPatient({ ...emptyPatient(), ...sample.patient });
    setDiet(sample.diet || {});
    setSymptomsOn(sample.symptomsOn);
    setSymptoms((sample.symptoms || []).map((s) => ({ ...s, id: nextId() })));
    const nextMeds = sample.meds.map((m) => ({
      id: nextId(),
      query: m.query,
      matched: m.preset ? presetToMatched(m.preset) : null,
      freq: m.freq || "",
      slots: m.slots || [],
      since: m.since || "",
      sinceDate: "",
      reason: m.reason || "",
      manualMg: "",
    }));
    setMeds(nextMeds);
    setMode("chat");
    triggerDockPulse();
    nextMeds.forEach((m, idx) => {
      const p = sample.meds[idx]?.preset;
      if (p) resolvePresetInBackground(m.id, p);
    });
  }

  function handleFinishChat() {
    saveCurrentProfile();
    setMode("cabinet");
    setTab("cabinet");
  }

  function triggerDockPulse() {
    if (!isDesktopSplit) return;
    setDockPulse(true);
    clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => setDockPulse(false), 700);
  }

  function handleStartNewChat(options = {}) {
    setPatient(emptyPatient());
    setMeds([]);
    setDiet({});
    setSymptomsOn(null);
    setSymptoms([]);
    setResults(null);
    setBackendFailed(false);
    setChatResetSignal((n) => n + 1);
    setMode("chat");
    if (options.focus) {
      setChatFocusSignal((n) => n + 1);
      triggerDockPulse();
    }
  }

  function handleGoHomeOrReset() {
    if (isDesktopSplit) {
      handleStartNewChat({ focus: false });
    } else {
      setMode("home");
    }
  }

  function handleOpenProfiles() {
    setMode("cabinet");
    setTab("profiles");
    triggerDockPulse();
  }

  function handleLoadProfile(p) {
    const snap = p.snapshot || {};
    setPatient(snap.patient || emptyPatient());
    setMeds((snap.meds || []).map((m) => ({ ...m, id: nextId() })));
    setDiet(snap.diet || {});
    setSymptomsOn(snap.symptomsOn ?? null);
    setSymptoms((snap.symptoms || []).map((s) => ({ ...s, id: nextId() })));
    setMode("cabinet");
    setTab("cabinet");
  }

  function handleDeleteProfile(id) {
    setProfiles(deleteProfileById(id));
  }

  function handleDeleteAllProfiles() {
    profiles.forEach((p) => deleteProfileById(p.id));
    setProfiles([]);
  }

  async function handleLoadSample(sample) {
    setPatient({ ...emptyPatient(), ...sample.patient });
    setDiet(sample.diet || {});
    setSymptomsOn(sample.symptomsOn);
    setSymptoms((sample.symptoms || []).map((s) => ({ ...s, id: nextId() })));
    const initialMeds = sample.meds.map((m) => ({
      id: nextId(),
      query: m.query,
      matched: m.preset ? presetToMatched(m.preset) : null,
      freq: m.freq || "",
      slots: m.slots || [],
      since: m.since || "",
      sinceDate: "",
      reason: m.reason || "",
      manualMg: "",
    }));
    setMeds(initialMeds);
    setResolvingSample(true);
    setMode("cabinet");
    setTab("cabinet");

    try {
      const resolved = await Promise.all(
        initialMeds.map(async (m, idx) => {
          const spec = sample.meds[idx];
          const searchTerm = (spec && spec.backendQuery) || m.query;
          try {
            const res = await searchDrugs(searchTerm, 5);
            const exact =
              (res.results || []).find((x) => x.name === searchTerm) ||
              (res.results || [])[0] ||
              null;
            if (!exact) return m;
            return {
              ...m,
              matched: spec && spec.preset ? { ...exact, name: spec.preset.name, _presetKey: spec.preset.key } : exact,
            };
          } catch {
            return m;
          }
        })
      );
      setMeds(resolved);
    } finally {
      setResolvingSample(false);
    }
  }

  const initialChar = ((patient.label || "").trim() || "M").charAt(0).toUpperCase();
  const flagCount = results ? results.flags.length : 0;
  const isHome = mode === "home";

  const quickCheckEl = (
    <QuickCheckCard
      meds={meds}
      onAddPresetMed={handleAddPresetMed}
      onAddMatchedMed={handleAddMatchedMed}
      onAddUnlistedMed={handleAddUnlistedMed}
      onAddScannedItems={handleAddScannedItems}
      onRemoveMed={handleRemoveMed}
      onClearMeds={handleClearQuickMeds}
      onLoadMomExample={handleLoadMomIntoTool}
      onBuildReport={handleBuildReport}
      onGoHome={handleGoHomeOrReset}
      profiles={profiles}
      onOpenProfiles={handleOpenProfiles}
      embedded={isDesktopSplit}
      focusSignal={chatFocusSignal}
    />
  );

  const cabinetAppEl = (
    <>
      <header className="hd">
        <button
          type="button"
          className="brand-btn"
          onClick={handleGoHomeOrReset}
          aria-label={isDesktopSplit ? "Start a new chat" : "Back to home page"}
        >
          <LogoMark size={32} />
          <span className="brand-name">{APP_NAME}</span>
        </button>

        <div className="avatar-row">
          <button
            type="button"
            className="avatar-btn"
            onClick={() => setTab("profiles")}
            title="Switch profile"
            aria-label="Profiles"
          >
            {initialChar}
          </button>
          <button
            type="button"
            className="avatar-btn ghost"
            onClick={() => handleStartNewChat({ focus: isDesktopSplit })}
            title="Add new person"
            aria-label="Add new person"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M8 3v10M3 8h10" />
            </svg>
          </button>
        </div>
      </header>

      {tab === "cabinet" && (
        <CabinetView
          patient={patient}
          setPatient={setPatient}
          meds={meds}
          onAddMatchedMed={handleAddMatchedMed}
          onAddUnlistedMed={handleAddUnlistedMed}
          onAddScannedItems={handleAddScannedItems}
          onUpdateMed={handleUpdateMed}
          onRemoveMed={handleRemoveMed}
          onAddSymptomText={handleAddSymptomText}
          flagCount={flagCount}
          loadingCheck={loadingCheck || resolvingSample}
        />
      )}

      {tab === "report" && (
        <ReportView
          patient={patient}
          meds={meds}
          diet={diet}
          symptomsOn={symptomsOn}
          symptoms={symptoms}
          results={results}
          loading={loadingCheck || resolvingSample}
          waking={waking}
          backendFailed={backendFailed}
          onSaveCurrentProfile={(draftPatient) => saveCurrentProfile(draftPatient?.label, draftPatient)}
          onGoToCabinet={() => setTab("cabinet")}
        />
      )}

      {tab === "profiles" && (
        <ProfilesView
          profiles={profiles}
          activeLabel={patient.label}
          onLoadProfile={handleLoadProfile}
          onDeleteProfile={handleDeleteProfile}
          onDeleteAllProfiles={handleDeleteAllProfiles}
          onNewPersonChat={() => handleStartNewChat({ focus: isDesktopSplit })}
          onLoadSample={handleLoadSample}
        />
      )}

      <nav className="tabs" aria-label="Main navigation">
        <button
          type="button"
          className={`tab-btn ${tab === "cabinet" ? "on" : ""}`}
          onClick={() => setTab("cabinet")}
        >
          <CabinetIcon size={21} />
          <span>Cabinet</span>
        </button>

        <button
          type="button"
          className={`tab-btn ${tab === "report" ? "on" : ""}`}
          onClick={() => setTab("report")}
        >
          <ReportIcon size={21} />
          <span>Report</span>
          {flagCount > 0 && <span className="tab-badge">{flagCount}</span>}
        </button>

        <button
          type="button"
          className={`tab-btn ${tab === "profiles" ? "on" : ""}`}
          onClick={() => setTab("profiles")}
        >
          <UsersIcon size={21} />
          <span>Profiles</span>
        </button>
      </nav>
    </>
  );

  if (isDesktopSplit) {
    return (
      <div className="app-stage is-home is-desktop-floating">
        <div className="phone-shell is-home">
          <HomeView
            profiles={profiles}
            onStartNewCheck={() => handleStartNewChat({ focus: true })}
            onOpenProfiles={handleOpenProfiles}
            onLoadSample={handleLoadMomIntoTool}
            desktopFloating={true}
          />
        </div>

        <aside className="desktop-floating-chat" aria-label="Interactive lumi check">
          <div className={`phone-shell is-docked ${dockPulse ? "is-pulsed" : ""}`}>
            {mode === "cabinet" ? cabinetAppEl : quickCheckEl}
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div className={`app-stage ${isHome ? "is-home" : ""}`}>
      <div className={`phone-shell ${isHome ? "is-home" : ""}`}>
        {isHome ? (
          <HomeView
            profiles={profiles}
            onStartNewCheck={() => handleStartNewChat()}
            onOpenProfiles={handleOpenProfiles}
            onLoadSample={handleLoadSample}
          />
        ) : mode === "chat" ? (
          quickCheckEl
        ) : (
          cabinetAppEl
        )}
      </div>
    </div>
  );
}

export default App;
