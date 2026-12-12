import { APP_NAME, MEDICAL_DISCLAIMER, PROTOTYPE_NOTICE } from "../config/brand.js";
import { SAMPLES } from "../lib/rules.js";
import { LogoMark } from "./LogoMark.jsx";

function scrollToSection(e, id) {
  e.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function HomeView({
  profiles,
  onStartNewCheck,
  onOpenProfile,
  onLoadSample,
}) {
  const latestProfile = profiles[0] || null;
  const duplicateSample = SAMPLES[2] || SAMPLES[0];

  return (
    <div className="lp-scroll">
      <div className="lp-band-linen">
        <header className="lp-container lp-header">
          <div className="brand-btn" style={{ cursor: "default" }}>
            <LogoMark size={30} />
            <span className="brand-name">{APP_NAME}</span>
          </div>

          <nav className="lp-nav" aria-label="Homepage sections">
            <div className="lp-nav-links">
              <a
                href="#how"
                className="lp-nav-link"
                onClick={(e) => scrollToSection(e, "how")}
              >
                How it works
              </a>
              <a
                href="#report"
                className="lp-nav-link"
                onClick={(e) => scrollToSection(e, "report")}
              >
                Your report
              </a>
              <a
                href="#privacy"
                className="lp-nav-link"
                onClick={(e) => scrollToSection(e, "privacy")}
              >
                Privacy
              </a>
            </div>

            {latestProfile ? (
              <>
                <button
                  type="button"
                  className="lp-nav-cabinet"
                  onClick={() => onOpenProfile(latestProfile)}
                >
                  {latestProfile.name} ({latestProfile.medCount})
                </button>
                <button
                  type="button"
                  className="lp-nav-cta lp-hide-sm"
                  onClick={onStartNewCheck}
                >
                  Get started
                </button>
              </>
            ) : (
              <button
                type="button"
                className="lp-nav-cta"
                onClick={onStartNewCheck}
              >
                Get started
              </button>
            )}
          </nav>
        </header>

        <section className="lp-container lp-hero">
          <div className="lp-hero-copy">
            <div className="lp-eyebrow">A calm second look at your medicines</div>
            <h1 className="lp-h1">Three specialists. Who cross-checked?</h1>
            <p className="lp-lead">
              {APP_NAME} brings every prescription you have into one place and prepares a clear report your doctor can read in a minute, so your next visit starts with the whole picture.
            </p>

            <div className="lp-cta-block">
              <div className="lp-cta-actions">
                {latestProfile ? (
                  <>
                    <button
                      type="button"
                      className="lp-btn-primary"
                      onClick={() => onOpenProfile(latestProfile)}
                    >
                      Open {latestProfile.name}&apos;s cabinet
                    </button>
                    <button
                      type="button"
                      className="lp-btn-soft"
                      onClick={onStartNewCheck}
                    >
                      Start a new check
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="lp-btn-primary"
                      onClick={onStartNewCheck}
                    >
                      Get your {APP_NAME} report
                    </button>
                    <button
                      type="button"
                      className="lp-btn-soft"
                      onClick={() => onLoadSample(SAMPLES[0])}
                    >
                      Try a sample
                    </button>
                  </>
                )}
              </div>

              <div className="lp-link-row">
                <a
                  href="#how"
                  className="lp-link"
                  onClick={(e) => scrollToSection(e, "how")}
                >
                  See how it works
                </a>
                {latestProfile && (
                  <button
                    type="button"
                    className="lp-link-btn"
                    onClick={() => onLoadSample(SAMPLES[0])}
                  >
                    Try a sample ({SAMPLES[0].patient.label})
                  </button>
                )}
              </div>
            </div>

            <p className="lp-hero-note">
              {APP_NAME} does not give medical advice. It helps you start a better conversation with your doctor.
            </p>
          </div>

          <div
            className="lp-hero-visual"
            aria-label="Illustration of three specialist prescriptions brought together into one lumi report"
          >
            <div className="lp-hero-glow" aria-hidden="true" />
            <div className="lp-stack">
              <div className="lp-spec-card offset-r">
                <div className="lp-spec-kicker">Heart specialist</div>
                <div className="lp-skel w-70" />
                <div className="lp-skel w-45 lp-hide-sm" />
              </div>

              <div className="lp-spec-card offset-l">
                <div className="lp-spec-kicker">Diabetes specialist</div>
                <div className="lp-skel w-60" />
                <div className="lp-skel w-50 lp-hide-sm" />
              </div>

              <div className="lp-spec-card offset-m">
                <div className="lp-spec-kicker">Bone specialist</div>
                <div className="lp-skel w-65" />
                <div className="lp-skel w-35 lp-hide-sm" />
              </div>

              <div className="lp-q" aria-hidden="true">?</div>

              <div className="lp-dark-card">
                <div className="lp-dark-card-head">
                  <LogoMark size={20} />
                  <span>Your {APP_NAME} report</span>
                </div>
                <div className="lp-dark-card-sub">
                  All medicines in one list · possible overlaps · worth discussing
                </div>
              </div>

              <div className="lp-caption">Illustration only</div>
            </div>
          </div>
        </section>
      </div>

      <section className="lp-band-white">
        <div className="lp-container lp-sec">
          <h2 className="lp-h2" style={{ maxWidth: 660 }}>
            This pile-up is common, and researchers have measured it.
          </h2>
          <p className="lp-sub" style={{ maxWidth: 700, marginBottom: 32 }}>
            Medicines build up one prescription at a time, over years, at different clinics. Studies of Indian patients show how large the pile can get, and why WHO treats it as a safety priority.
          </p>

          <div className="lp-stats-grid">
            <div className="lp-stat-card">
              <div className="lp-stat-num">About half</div>
              <p className="lp-stat-desc">
                A pooled analysis of Indian studies estimated that about half of older adults take multiple medicines. Results vary widely.
              </p>
            </div>

            <div className="lp-stat-card">
              <div className="lp-stat-num">1 in 5 to 1 in 2+</div>
              <p className="lp-stat-desc">
                In Indian hospital studies, potential interactions were found in this share of prescriptions. Most deserve a second look, not alarm.
              </p>
            </div>

            <div className="lp-stat-card">
              <div className="lp-stat-num">1 list</div>
              <p className="lp-stat-desc">
                Health services aligned with WHO advise keeping an up-to-date medicines list and bringing it to every appointment.
              </p>
            </div>
          </div>

          <p className="lp-footnote">
            Research findings on hospital patients and older adults. Not a prediction for you.
          </p>
        </div>
      </section>

      <section id="how" className="lp-band-linen">
        <div className="lp-container lp-sec">
          <h2 className="lp-h2" style={{ marginBottom: 32 }}>
            From scattered parchis to one clear picture.
          </h2>

          <div className="lp-steps-grid">
            <div className="lp-step">
              <div className="lp-step-num" aria-hidden="true">1</div>
              <div>
                <h3 className="lp-step-title">Add your medicines</h3>
                <p className="lp-step-desc">
                  Search Indian brand names or salts, note when you take them, and add your health conditions too — so the picture is complete.
                </p>
              </div>
            </div>

            <div className="lp-step">
              <div className="lp-step-num" aria-hidden="true">2</div>
              <div>
                <h3 className="lp-step-title">{APP_NAME} reviews them together</h3>
                <p className="lp-step-desc">
                  It looks across all your medicines for things worth a second look — hidden duplicates, clashes, food timing, and age or condition notes.
                </p>
              </div>
            </div>

            <div className="lp-step">
              <div className="lp-step-num" aria-hidden="true">3</div>
              <div>
                <h3 className="lp-step-title">Take your report to your doctor</h3>
                <p className="lp-step-desc">
                  Copy a clean WhatsApp summary or print one tidy page. Your doctor takes it from there.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="report" className="lp-band-white">
        <div className="lp-container lp-sec lp-report-grid">
          <div className="lp-report-copy">
            <h2 className="lp-h2">One page your doctor can read in a minute.</h2>
            <p className="lp-sub" style={{ marginBottom: 22 }}>
              All your medicines in one list, possible overlaps, combinations worth discussing, and your conditions alongside, in a format made for a short consultation.
            </p>
            <button
              type="button"
              className="lp-btn-soft"
              onClick={() => onLoadSample(duplicateSample)}
            >
              Try a live sample report
            </button>
          </div>

          <div className="lp-sample-card">
            <div className="lp-sample-title">Sample report</div>

            <div className="flag-row sev-moderate" style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>
                Possible overlap
              </div>
              <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>
                Two of your medicines contain paracetamol. Worth confirming with your doctor or pharmacist.
              </div>
            </div>

            <div className="flag-row sev-minor" style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>
                Worth discussing
              </div>
              <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>
                Medicine A and Medicine B from different specialists are known to interact in some people.
              </div>
            </div>

            <div className="lp-sample-note">Example only. Not medical advice.</div>
          </div>
        </div>
      </section>

      <section className="lp-band-linen">
        <div className="lp-container lp-sec lp-center">
          <h2 className="lp-h2">{APP_NAME} shows. Your doctor decides.</h2>
          <p className="lp-sub" style={{ margin: "0 auto", maxWidth: 700 }}>
            {APP_NAME} does not diagnose, prescribe, or tell you to start, stop or change any medicine. A flag means worth asking about, not stop taking this. Never change your medicines on your own.
          </p>
        </div>
      </section>

      <section id="privacy" className="lp-band-ink">
        <div className="lp-container lp-privacy">
          <div className="lp-privacy-copy">
            <h2 className="lp-h2" style={{ color: "#FFFFFF" }}>
              Your medicine list is personal.
            </h2>
            <p className="lp-privacy-text">
              {PROTOTYPE_NOTICE} Only medicine salts and age or condition tags are sent to check interactions — never your name, and you can delete your saved data anytime.
            </p>
          </div>

          <button
            type="button"
            className="lp-btn-coral-on-dark"
            onClick={onStartNewCheck}
          >
            Start your {APP_NAME} report
          </button>
        </div>
      </section>

      <footer className="lp-band-linen">
        <div className="lp-container lp-footer">
          <p style={{ margin: "0 0 8px", maxWidth: 760 }}>
            {APP_NAME} is an information tool and is not a substitute for professional medical advice, diagnosis or treatment. {MEDICAL_DISCLAIMER}
          </p>
          <p className="lp-footer-meta">
            {APP_NAME} · Built by Dr. Shubham Kumar (MBBS) · Prototype — use anonymized names during testing
          </p>
        </div>
      </footer>
    </div>
  );
}
