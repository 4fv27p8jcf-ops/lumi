import { APP_NAME, MEDICAL_DISCLAIMER, PROTOTYPE_NOTICE } from "../config/brand.js";
import { SAMPLES } from "../lib/rules.js";
import { LogoMark } from "./LogoMark.jsx";
import { PillIcon, ReportIcon, SearchIcon } from "./Icons.jsx";

export function HomeView({
  profiles,
  onStartNewCheck,
  onOpenProfile,
  onLoadSample,
}) {
  const latestProfile = profiles[0] || null;

  return (
    <div className="home-scroll">
      <header className="hd" style={{ paddingLeft: 0, paddingRight: 0, paddingTop: 6 }}>
        <div className="brand-btn" style={{ cursor: "default" }}>
          <LogoMark size={34} />
          <span className="brand-name">{APP_NAME}</span>
        </div>

        {profiles.length > 0 && (
          <button
            type="button"
            className="chip"
            style={{ minHeight: 36, padding: "4px 12px", fontSize: 13 }}
            onClick={() => onOpenProfile(latestProfile)}
          >
            {latestProfile.name} ({latestProfile.medCount})
          </button>
        )}
      </header>

      <section className="home-hero">
        <span className="soon-tag" style={{ marginLeft: 0, alignSelf: "flex-start" }}>
          Indian medicine checklist · Prototype
        </span>
        <h1 className="home-title">
          Shed light on your medicine list before your doctor visit.
        </h1>
        <p className="home-lead">
          Enter Indian brand names or salts to spot hidden duplicates, clashes, and timing issues — then carry a clear checklist to your doctor.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
          {latestProfile ? (
            <>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenProfile(latestProfile)}
              >
                Open {latestProfile.name}&apos;s cabinet
              </button>
              <button
                type="button"
                className="btn-soft"
                onClick={onStartNewCheck}
              >
                Start a new check
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-primary"
              onClick={onStartNewCheck}
            >
              Start medicine check
            </button>
          )}

          <button
            type="button"
            className="btn-soft"
            style={{ background: "var(--bg)" }}
            onClick={() => onLoadSample(SAMPLES[0])}
          >
            Try a sample ({SAMPLES[0].label})
          </button>
        </div>
      </section>

      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="sm" style={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
          What lumi checks
        </div>

        <div className="home-feature">
          <span className="mode-icon">
            <PillIcon size={19} />
          </span>
          <div>
            <strong style={{ display: "block", fontSize: 15 }}>Hidden duplicates &amp; salts</strong>
            <span className="sm">Spots the same active ingredient across different Indian brands and combinations.</span>
          </div>
        </div>

        <div className="home-feature">
          <span className="mode-icon">
            <SearchIcon size={18} />
          </span>
          <div>
            <strong style={{ display: "block", fontSize: 15 }}>Clashes, timing &amp; meals</strong>
            <span className="sm">Checks drug–drug interactions, empty-stomach rules, and food or meal-skipping risks.</span>
          </div>
        </div>

        <div className="home-feature">
          <span className="mode-icon">
            <ReportIcon size={19} />
          </span>
          <div>
            <strong style={{ display: "block", fontSize: 15 }}>Age, conditions &amp; pregnancy</strong>
            <span className="sm">Flags age 65+ cautions, chronic condition risks, and pregnancy or lactation notes.</span>
          </div>
        </div>
      </section>

      <section className="home-boundary">
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
          What lumi does not do
        </div>
        <p className="sm" style={{ margin: "0 0 8px", color: "var(--ink-soft)" }}>
          It does not diagnose symptoms, tell you to stop any medicine, or replace your doctor. Use anonymized test names during this prototype.
        </p>
        <p className="sm" style={{ margin: 0, color: "var(--sky-ink)", fontWeight: 600 }}>
          {PROTOTYPE_NOTICE}
        </p>
      </section>

      <footer style={{ paddingBottom: 12 }}>
        <p className="dis" style={{ marginBottom: 4 }}>
          {APP_NAME} · Built by Dr. Shubham Kumar (MBBS)
        </p>
        <p className="dis">{MEDICAL_DISCLAIMER}</p>
      </footer>
    </div>
  );
}
