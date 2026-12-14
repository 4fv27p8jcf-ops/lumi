import { useEffect, useRef, useState } from "react";
import { APP_NAME } from "../config/brand.js";
import { SAMPLES } from "../lib/rules.js";
import { UsersIcon } from "./Icons.jsx";
import { LogoMark } from "./LogoMark.jsx";

const CONDITIONS_DRUM = [
  "Diabetes",
  "High BP",
  "Thyroid",
  "Joint pain",
  "Heart care",
  "Asthma",
];
const DRUM_ROW_H = 46;

const DRIFT_SPECS = [
  { dx: -38, dy: -46, rot: -18 },
  { dx: -16, dy: -56, rot: -12 },
  { dx: 6, dy: -62, rot: 8 },
  { dx: 40, dy: -44, rot: 18 },
  { dx: 26, dy: -34, rot: 14 },
  { dx: -30, dy: -58, rot: -24 },
  { dx: 34, dy: -52, rot: 22 },
];

const SAMPLE_MEDS = [
  { brand: "Dolo 650", salt: "Paracetamol", timing: "As needed" },
  { brand: "Zerodol-P", salt: "Aceclofenac + Paracetamol", timing: "After meals" },
  { brand: "Telma-40", salt: "Telmisartan", timing: "Morning" },
  { brand: "Glycomet-GP1", salt: "Glimepiride + Metformin", timing: "Before breakfast" },
  { brand: "Ecosprin 75", salt: "Aspirin", timing: "After lunch" },
];

const SAMPLE_WA_MARKDOWN = [
  "*Mom's lumi report* (Sample)",
  "Conditions: High BP, Diabetes, Joint pain",
  "",
  "*Medicines (5):*",
  "1. Dolo 650 (Paracetamol) \u2014 As needed",
  "2. Zerodol-P (Aceclofenac + Paracetamol) \u2014 After meals",
  "3. Telma-40 (Telmisartan) \u2014 Morning",
  "4. Glycomet-GP1 (Glimepiride + Metformin) \u2014 Before breakfast",
  "5. Ecosprin 75 (Aspirin) \u2014 After lunch",
  "",
  "*Worth checking with doctor:*",
  "- *Possible overlap \u00b7 Paracetamol:* Dolo 650 and Zerodol-P both contain Paracetamol. Worth checking with your doctor.",
  "- *Worth asking your doctor:* Ecosprin 75 and Zerodol-P can irritate the stomach together \u2014 worth asking your doctor.",
  "- *Timing note:* Take Glycomet-GP1 before breakfast and Zerodol-P after meals.",
  "",
  "_Illustrative sample. Not medical advice._",
].join("\n");

function getDrumDelta(i, active, len) {
  let d = (i - active + len) % len;
  if (d > len / 2) d -= len;
  return d;
}

async function copyTextSafe(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "-9999px";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

export function HomeView({
  profiles = [],
  onStartNewCheck,
  onOpenProfiles,
  onLoadSample,
  desktopFloating = false,
}) {
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [scrollCueHidden, setScrollCueHidden] = useState(false);
  const [slipsVisible, setSlipsVisible] = useState(reducedMotion);

  const [drumIndex, setDrumIndex] = useState(0);
  const prevDeltasRef = useRef([]);

  const [isUnified, setIsUnified] = useState(reducedMotion);
  const userToggledStoryRef = useRef(false);
  const autoPlayedStoryRef = useRef(false);

  const [sampleTab, setSampleTab] = useState("page");
  const [timingOpen, setTimingOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [copiedSample, setCopiedSample] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const heroRef = useRef(null);
  const heroCtaRef = useRef(null);
  const footerCtaRef = useRef(null);
  const closeSectionRef = useRef(null);
  const slipStackRef = useRef(null);
  const storyStageRef = useRef(null);
  const driftRefs = useRef([]);
  const copyTimerRef = useRef(null);

  // Sticky header, Rx slips reveal, and Beat 3 one-time diagram transition
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const observers = [];
    let storyDelayTimer = null;

    if (heroCtaRef.current) {
      const obs = new IntersectionObserver(
        (entries) => {
          const e = entries[0];
          setPastHero(!e.isIntersecting && e.boundingClientRect.bottom <= 68);
        },
        { rootMargin: "-60px 0px 0px 0px", threshold: 0 }
      );
      obs.observe(heroCtaRef.current);
      observers.push(obs);
    }

    if (footerCtaRef.current) {
      const obs = new IntersectionObserver(
        (entries) => {
          setFooterVisible(entries[0].isIntersecting);
        },
        { threshold: 0.05 }
      );
      obs.observe(footerCtaRef.current);
      observers.push(obs);
    }

    if (slipStackRef.current && !reducedMotion) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            setSlipsVisible(true);
            obs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      obs.observe(slipStackRef.current);
      observers.push(obs);
    }

    if (storyStageRef.current && !reducedMotion) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (
            entries[0].isIntersecting &&
            !autoPlayedStoryRef.current &&
            !userToggledStoryRef.current
          ) {
            autoPlayedStoryRef.current = true;
            obs.disconnect();
            storyDelayTimer = window.setTimeout(() => {
              if (!userToggledStoryRef.current) {
                setIsUnified(true);
              }
            }, 520);
          }
        },
        { threshold: 0.45 }
      );
      obs.observe(storyStageRef.current);
      observers.push(obs);
    }

    return () => {
      window.clearTimeout(storyDelayTimer);
      observers.forEach((o) => o.disconnect());
    };
  }, [reducedMotion]);

  // GPU scroll-linked drift + immediate header frost & dark-band header crossfade
  useEffect(() => {
    let rafPending = false;
    const updateHeroScroll = () => {
      rafPending = false;
      const y = window.scrollY || window.pageYOffset || 0;
      setScrolled(y > 12);
      setScrollCueHidden(y > 24);

      if (closeSectionRef.current) {
        const r = closeSectionRef.current.getBoundingClientRect();
        setOnDark(r.top <= 60 && r.bottom > 20);
      }

      if (reducedMotion || !heroRef.current) return;

      const range = Math.max(heroRef.current.offsetHeight * 0.42, 1);
      const t = Math.min(Math.max(y / range, 0), 1);
      const eased = 1 - Math.pow(1 - t, 1.5);

      driftRefs.current.forEach((el, idx) => {
        if (!el) return;
        const spec = DRIFT_SPECS[idx];
        const dx = Math.max(-46, Math.min(46, spec.dx * eased));
        const dy = Math.max(-68, Math.min(0, spec.dy * eased));
        const rot = spec.rot * eased;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateHeroScroll);
      }
    };

    updateHeroScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion]);

  // 3-line kinetic condition drum (2600ms interval)
  useEffect(() => {
    if (reducedMotion) return undefined;
    const id = window.setInterval(() => {
      setDrumIndex((prev) => (prev + 1) % CONDITIONS_DRUM.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    return () => window.clearTimeout(copyTimerRef.current);
  }, []);

  function cycleDrum() {
    setDrumIndex((prev) => (prev + 1) % CONDITIONS_DRUM.length);
  }

  function handleStoryMode(mode) {
    userToggledStoryRef.current = true;
    setIsUnified(mode === "unified");
  }

  function scrollToId(e, id) {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleCopySample() {
    await copyTextSafe(SAMPLE_WA_MARKDOWN);
    setCopiedSample(true);
    window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedSample(false), 1800);
  }

  return (
    <div className="v4-shell">
      <header
        className={`site-header ${scrolled || pastHero ? "is-frosted" : ""} ${
          pastHero ? "is-dense" : ""
        } ${pastHero && !footerVisible ? "show-cta" : ""} ${onDark ? "is-on-dark" : ""}`}
      >
        <a
          href="#hero"
          className="brand-mark"
          aria-label="lumi home"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <LogoMark size={26} />
          <span className="brand-wordmark">{APP_NAME}</span>
        </a>

        <nav className="header-actions" aria-label="Primary actions">
          {profiles.length > 0 ? (
            <button
              type="button"
              className="nav-sample nav-sample-btn nav-profile-btn"
              onClick={onOpenProfiles}
              aria-label={`Open saved profiles (${profiles.length})`}
            >
              <UsersIcon size={15} />
              <span>Profiles</span>
            </button>
          ) : desktopFloating ? (
            <button
              type="button"
              className="nav-sample nav-sample-btn"
              onClick={() => onLoadSample(SAMPLES[0])}
            >
              Sample
            </button>
          ) : (
            <a
              href="#sample-report"
              className="nav-sample"
              onClick={(e) => scrollToId(e, "sample-report")}
            >
              Sample
            </a>
          )}
          <button
            type="button"
            className="header-cta"
            onClick={onStartNewCheck}
          >
            Start report
          </button>
        </nav>
      </header>

      <main>
        {/* BEAT 1 — HERO */}
        <section className="beat-hero" id="hero" ref={heroRef} aria-label="Introduction">
          <div className="hero-center">
            <div className="tray-stage" aria-hidden="true">
              <div className="tray-halo" />

              <svg className="tray-svg" viewBox="0 0 320 190" fill="none">
                {/* 1. Left angled foil silver/slate blister strip */}
                <g className="drift-piece" ref={(el) => { driftRefs.current[0] = el; }}>
                  <g transform="translate(56, 66) rotate(-22)">
                    <rect x="0" y="0" width="54" height="30" rx="5" fill="#E4E7EB" stroke="#9AA5B1" strokeWidth="1.2" />
                    <circle cx="12" cy="10" r="3.6" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="23" cy="10" r="3.6" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="34" cy="10" r="3.6" fill="#CBD2D9" />
                    <circle cx="44" cy="10" r="3.6" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="12" cy="20" r="3.6" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="23" cy="20" r="3.6" fill="#CBD2D9" />
                    <circle cx="34" cy="20" r="3.6" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="44" cy="20" r="3.6" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                  </g>
                </g>

                {/* 2. Tiny muted taupe/slate pill vial */}
                <g className="drift-piece" ref={(el) => { driftRefs.current[1] = el; }}>
                  <g transform="translate(114, 48) rotate(-7)">
                    <rect x="6" y="0" width="22" height="8" rx="2.5" fill="#E4E7EB" stroke="#9AA5B1" strokeWidth="1.2" />
                    <rect x="2" y="8" width="30" height="52" rx="6" fill="#CFCBC2" stroke="#9A958B" strokeWidth="1.2" />
                    <rect x="3" y="21" width="28" height="24" fill="#FFFFFF" />
                    <line x1="8" y1="29" x2="25" y2="29" stroke="#9AA5B1" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="8" y1="35" x2="20" y2="35" stroke="#CBD2D9" strokeWidth="1.4" strokeLinecap="round" />
                  </g>
                </g>

                {/* 3. Upright muted foil silver/slate blister strip */}
                <g className="drift-piece" ref={(el) => { driftRefs.current[2] = el; }}>
                  <g transform="translate(154, 38) rotate(5)">
                    <rect x="0" y="0" width="38" height="66" rx="5" fill="#E4E7EB" stroke="#9AA5B1" strokeWidth="1.2" />
                    <circle cx="12" cy="12" r="4" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="26" cy="12" r="4" fill="#CBD2D9" />
                    <circle cx="12" cy="25" r="4" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="26" cy="25" r="4" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="12" cy="38" r="4" fill="#CBD2D9" />
                    <circle cx="26" cy="38" r="4" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="12" cy="51" r="4" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                    <circle cx="26" cy="51" r="4" fill="#FFFFFF" stroke="#CBD2D9" strokeWidth="1" />
                  </g>
                </g>

                {/* 4. Small cream blister with amber dot tablet */}
                <g className="drift-piece" ref={(el) => { driftRefs.current[3] = el; }}>
                  <g transform="translate(206, 56) rotate(20)">
                    <rect x="0" y="0" width="44" height="28" rx="5" fill="#F9F6EE" stroke="#C9C3B4" strokeWidth="1.2" />
                    <circle cx="11" cy="10" r="3.4" fill="#E9E4D8" />
                    <circle cx="22" cy="10" r="3.4" fill="#D97706" opacity="0.88" />
                    <circle cx="33" cy="10" r="3.4" fill="#FFFFFF" stroke="#D5CFC0" strokeWidth="1" />
                    <circle cx="11" cy="19" r="3.4" fill="#FFFFFF" stroke="#D5CFC0" strokeWidth="1" />
                    <circle cx="22" cy="19" r="3.4" fill="#FFFFFF" stroke="#D5CFC0" strokeWidth="1" />
                    <circle cx="33" cy="19" r="3.4" fill="#E9E4D8" />
                  </g>
                </g>

                {/* 5. Folded white paper parchi corner */}
                <g className="drift-piece" ref={(el) => { driftRefs.current[4] = el; }}>
                  <g transform="translate(186, 74) rotate(11)">
                    <path d="M0 4C0 1.8 1.8 0 4 0H35L45 10V36C45 38.2 43.2 40 41 40H4C1.8 40 0 38.2 0 36V4Z" fill="#FFFFFF" stroke="#CFCBC0" strokeWidth="1.2" strokeLinejoin="round" />
                    <path d="M35 0V7.5C35 8.9 36.1 10 37.5 10H45" stroke="#CFCBC0" strokeWidth="1.1" strokeLinejoin="round" />
                    <text x="7" y="15" fill="#7B8794" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" fontWeight="700" letterSpacing="-0.02em">Rx</text>
                    <line x1="7" y1="22.5" x2="34" y2="22.5" stroke="#CBD2D9" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="7" y1="28.5" x2="26" y2="28.5" stroke="#E4E7EB" strokeWidth="1.5" strokeLinecap="round" />
                  </g>
                </g>

                {/* 6. Tilted coral-and-white capsule */}
                <g className="drift-piece" ref={(el) => { driftRefs.current[5] = el; }}>
                  <g transform="translate(94, 42) rotate(-32)">
                    <rect x="0" y="0" width="20" height="9" rx="4.5" fill="#FFFFFF" stroke="#D1CDC2" strokeWidth="1.1" />
                    <path d="M4.5 0H10V9H4.5C2 9 0 7 0 4.5C0 2 2 0 4.5 0Z" fill="#EC3357" />
                  </g>
                </g>

                {/* 7. Small scored round white tablet */}
                <g className="drift-piece" ref={(el) => { driftRefs.current[6] = el; }}>
                  <g transform="translate(212, 34)">
                    <circle cx="6.5" cy="6.5" r="6" fill="#FFFFFF" stroke="#C5C9D0" strokeWidth="1.2" />
                    <line x1="2.8" y1="6.5" x2="10.2" y2="6.5" stroke="#CBD2D9" strokeWidth="1.1" strokeLinecap="round" />
                  </g>
                </g>

                <ellipse cx="160" cy="175" rx="96" ry="6.5" fill="#141416" opacity="0.065" />
                <path d="M74 106H246L237 167C236.2 172.2 231.8 176 226.5 176H93.5C88.2 176 83.8 172.2 83 167L74 106Z" fill="#FFFFFF" stroke="#DFDBD0" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M84 166C84.7 170.5 88.6 174 93.2 174H226.8C231.4 174 235.3 170.5 236 166L235 162H85L84 166Z" fill="#DFDBD0" opacity="0.45" />
                <rect x="68" y="96" width="184" height="11" rx="5.5" fill="#FCFBF8" stroke="#DFDBD0" strokeWidth="1.5" />
                <rect x="136" y="119" width="48" height="6.5" rx="3.25" fill="#ECE9DF" />
              </svg>
            </div>

            <div className="hero-copy">
              <h1 className="hero-title">
                Different doctors.<br />Same medicine twice?
              </h1>
              <p className="hero-sub">
                When you see more than one doctor, brand names hide duplicate ingredients. Add all your medicines to spot overlaps and carry one clean {APP_NAME} report to your next doctor visit.
              </p>

              <div className="hero-cta-wrap is-dual">
                <button
                  type="button"
                  className="pill-primary"
                  ref={heroCtaRef}
                  onClick={onStartNewCheck}
                >
                  Check your medicines
                </button>

                {desktopFloating ? (
                  <button
                    type="button"
                    className="pill-bordered"
                    onClick={() => onLoadSample(SAMPLES[0])}
                  >
                    See Mom&apos;s example
                  </button>
                ) : (
                  <a
                    href="#sample-report"
                    className="pill-bordered"
                    onClick={(e) => scrollToId(e, "sample-report")}
                  >
                    See Mom&apos;s example
                  </a>
                )}
              </div>

              <p className="hero-micro">~2 mins &middot; No sign-up &middot; Not medical advice</p>
            </div>
          </div>

          <a
            href="#reality"
            className={`scroll-cue ${scrollCueHidden ? "is-hidden" : ""}`}
            aria-label="Scroll to next section"
            onClick={(e) => scrollToId(e, "reality")}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5.5 7.75L10 12.25L14.5 7.75" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </section>

        {/* BEAT 2 — THE REALITY */}
        <section className="beat-reality" id="reality" aria-label="The reality of multiple doctors">
          <div className="beat-container reality-grid">
            <div className="reality-copy-col">
              <p className="reality-copy">When managing</p>

              <div
                className="condition-drum"
                role="group"
                aria-label="Common chronic conditions — tap to cycle"
                onClick={cycleDrum}
              >
                {CONDITIONS_DRUM.map((label, i) => {
                  const delta = getDrumDelta(i, drumIndex, CONDITIONS_DRUM.length);
                  const prevDelta = prevDeltasRef.current[i];
                  const wrapped = typeof prevDelta === "number" && Math.abs(delta - prevDelta) > 1;
                  prevDeltasRef.current[i] = delta;

                  const isActive = delta === 0;
                  const isAdj = Math.abs(delta) === 1;
                  const scale = isActive ? 1 : 0.8065;
                  const opacity = isActive ? 1 : isAdj ? 1 : 0;

                  return (
                    <span
                      key={label}
                      className={`drum-item ${isActive ? "is-active" : "is-inactive"} ${wrapped ? "no-anim" : ""}`}
                      aria-hidden={isActive ? undefined : "true"}
                      style={{
                        "--drum-delta": delta,
                        transform: `translate3d(0, calc(-50% + var(--drum-delta, 0) * var(--drum-row-h, ${DRUM_ROW_H}px)), 0) scale(${scale})`,
                        opacity,
                        fontWeight: isActive ? 800 : 600,
                        visibility: Math.abs(delta) <= 2 ? "visible" : "hidden",
                      }}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
              <p className="drum-static">When managing Diabetes, High BP, Thyroid, Joint pain &amp; more, it&apos;s easy to end up with strips from 2 or 3 different doctors.</p>

              <p className="reality-copy">&amp; more, it&apos;s easy to end up with strips from 2 or 3 different doctors.</p>
            </div>

            <div className="reality-slips-col">
              <div
                className={`slip-stack ${slipsVisible ? "is-revealed" : ""}`}
                ref={slipStackRef}
                aria-label="Three separate doctor prescription slips"
              >
                <div className="rx-slip is-left">
                  <div className="slip-meta">
                    <span className="slip-clinic">Heart Doctor</span>
                    <span className="slip-lines" aria-hidden="true">
                      <span className="slip-line" style={{ width: 92 }} />
                      <span className="slip-line" style={{ width: 60 }} />
                    </span>
                  </div>
                  <div className="slip-dots" aria-label="3 medicines">
                    <span className="rx-dot slate" />
                    <span className="rx-dot slate-lt" />
                    <span className="rx-dot rose" />
                    <span className="slip-count">3</span>
                  </div>
                </div>

                <div className="rx-slip is-right">
                  <div className="slip-meta">
                    <span className="slip-clinic">Diabetes Doctor</span>
                    <span className="slip-lines" aria-hidden="true">
                      <span className="slip-line" style={{ width: 84 }} />
                      <span className="slip-line" style={{ width: 52 }} />
                    </span>
                  </div>
                  <div className="slip-dots" aria-label="2 medicines">
                    <span className="rx-dot slate" />
                    <span className="rx-dot amber" />
                    <span className="slip-count">2</span>
                  </div>
                </div>

                <div className="rx-slip is-left">
                  <div className="slip-meta">
                    <span className="slip-clinic">Joint &amp; Ortho Doctor</span>
                    <span className="slip-lines" aria-hidden="true">
                      <span className="slip-line" style={{ width: 78 }} />
                      <span className="slip-line" style={{ width: 48 }} />
                    </span>
                  </div>
                  <div className="slip-dots" aria-label="2 medicines">
                    <span className="rx-dot slate-lt" />
                    <span className="rx-dot amber" />
                    <span className="slip-count">2</span>
                  </div>
                </div>
              </div>

              <p className="slip-caption">Three doctors. Three separate parchis &mdash; and nobody adds them up.</p>
            </div>
          </div>
        </section>

        {/* BEAT 3 — VISUAL STORYTELLING: THE BLIND SPOT -> ONE PICTURE */}
        <section
          className={`beat-story ${isUnified ? "is-unified" : ""}`}
          id="storySection"
          aria-label="From separate doctors to one picture"
        >
          <div className="beat-container story-grid">
            <div className="story-header">
              <div className="story-eyebrow-wrap" aria-live="polite">
                <span className="story-eyebrow eyebrow-split">The blind spot</span>
                <span className="story-eyebrow eyebrow-one">One picture</span>
              </div>

              <h2 className="story-title">
                Your body works as one.<br />
                <span className="story-title-muted">Separate doctors don&rsquo;t see it all.</span>
              </h2>
            </div>

            <div className="story-visual">
              <div className="story-stage-frame">
                <div className="story-stage" ref={storyStageRef} aria-hidden="true">
                  <div className="story-halo" />

                  <div className="clinic-zone zone-heart"><span className="clinic-zone-label">Heart Doctor</span></div>
                  <div className="clinic-zone zone-diabetes"><span className="clinic-zone-label">Diabetes Doctor</span></div>
                  <div className="clinic-zone zone-ortho"><span className="clinic-zone-label">Joint &amp; Ortho</span></div>

                  <div className="unified-ring"><span className="unified-ring-label">1 body</span></div>

                  <svg className="story-arcs" viewBox="0 0 320 256">
                    <path className="arc-amber" d="M 126 162 Q 160 194 194 162" />
                    <path className="arc-slate" d="M 206 96 Q 186 118 208 140" />
                    <path className="arc-leader leader-amber" d="M 160 178 L 160 226" />
                    <path className="arc-leader leader-slate" d="M 206 26 L 206 88" />
                  </svg>

                  <span className="stage-dot slate" style={{ "--sx": "140px", "--sy": "50px", "--ux": "116px", "--uy": "96px" }} />
                  <span className="stage-dot slate-lt" style={{ "--sx": "160px", "--sy": "43px", "--ux": "160px", "--uy": "90px" }} />
                  <span className="stage-dot rose" style={{ "--sx": "180px", "--sy": "50px", "--ux": "206px", "--uy": "96px" }} />
                  <span className="stage-dot slate" style={{ "--sx": "61px", "--sy": "179px", "--ux": "112px", "--uy": "128px" }} />
                  <span className="stage-dot amber" style={{ "--sx": "89px", "--sy": "179px", "--ux": "126px", "--uy": "162px" }} />
                  <span className="stage-dot slate-lt" style={{ "--sx": "231px", "--sy": "179px", "--ux": "208px", "--uy": "140px" }} />
                  <span className="stage-dot amber" style={{ "--sx": "259px", "--sy": "179px", "--ux": "194px", "--uy": "162px" }} />

                  <span className="dot-brand brand-dolo">Dolo-650</span>
                  <span className="dot-brand brand-zerodol">Zerodol-P</span>
                  <span className="dot-brand brand-ecosprin">Ecosprin 75</span>

                  <span className="arc-tag tag-amber">
                    <span className="cue-icon cue-amber" aria-hidden="true">!</span>
                    <span>Both have Paracetamol</span>
                  </span>
                  <span className="arc-tag tag-slate">
                    <span className="cue-icon cue-slate" aria-hidden="true">!</span>
                    <span>Ask doctor together</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="story-controls">
              <div className="seg-pill story-toggle" role="tablist" aria-label="Diagram view">
                <button
                  type="button"
                  className={`seg-pill-btn ${!isUnified ? "is-active" : ""}`}
                  role="tab"
                  aria-selected={!isUnified}
                  onClick={() => handleStoryMode("split")}
                >
                  3 doctors
                </button>
                <button
                  type="button"
                  className={`seg-pill-btn ${isUnified ? "is-active" : ""}`}
                  role="tab"
                  aria-selected={isUnified}
                  onClick={() => handleStoryMode("unified")}
                >
                  1 body
                </button>
              </div>

              <p className="story-caption">
                Each parchi makes sense alone. Seeing every salt together catches hidden overlaps &amp; clashes.
              </p>
            </div>
          </div>
        </section>

        {/* BEAT 4 — THE PRODUCT REVEAL */}
        <section className="beat-product" id="sample-report" aria-label="Sample lumi report">
          <div className="beat-container product-grid">
            <div className="product-header">
              <h2 className="product-title">
                One calm page<br />for your next doctor visit.
              </h2>

              <p className="steps-row">
                <span><strong>1.</strong> Add your strips</span>
                <span className="step-arrow" aria-hidden="true">&rarr;</span>
                <span><strong>2.</strong> Spot hidden overlaps</span>
                <span className="step-arrow" aria-hidden="true">&rarr;</span>
                <span><strong>3.</strong> Show your doctor</span>
              </p>
            </div>

            <article className="sample-card" aria-label="Illustrative sample lumi report">
            <div className="sample-top">
              <div className="sample-brand">
                <LogoMark size={22} />
                <div>
                  <h3 className="sample-name">Mom&apos;s {APP_NAME} report</h3>
                  <p className="sample-sub">Conditions: High BP, Diabetes, Joint pain</p>
                </div>
              </div>

              <div className="seg-pill" role="tablist" aria-label="Sample report format">
                <button
                  type="button"
                  className={`seg-pill-btn ${sampleTab === "page" ? "is-active" : ""}`}
                  role="tab"
                  aria-selected={sampleTab === "page"}
                  onClick={() => setSampleTab("page")}
                >
                  Page
                </button>
                <button
                  type="button"
                  className={`seg-pill-btn ${sampleTab === "wa" ? "is-active" : ""}`}
                  role="tab"
                  aria-selected={sampleTab === "wa"}
                  onClick={() => setSampleTab("wa")}
                >
                  WhatsApp
                </button>
              </div>
            </div>

            {sampleTab === "page" ? (
              <div role="tabpanel">
                <ol className="ledger-list" aria-label="Sample medicines with salts and timing">
                  {SAMPLE_MEDS.map((m, idx) => (
                    <li key={m.brand} className="ledger-item">
                      <span className="ledger-num">{idx + 1}.</span>
                      <span className="ledger-main">
                        <strong>{m.brand}</strong>{" "}
                        <span className="ledger-salt">&middot; {m.salt}</span>
                      </span>
                      <span className="ledger-time">&mdash; {m.timing}</span>
                    </li>
                  ))}
                </ol>

                <div className="sample-divider" />

                <div className="flag-stack">
                  <div className="flag-box amber">
                    <div className="flag-head">Possible overlap &middot; Paracetamol</div>
                    <p className="flag-text">Dolo 650 and Zerodol-P both contain Paracetamol. Worth checking with your doctor.</p>
                  </div>

                  <div className="flag-box slate">
                    <div className="flag-head">Worth asking your doctor</div>
                    <p className="flag-text">Ecosprin 75 and Zerodol-P can irritate the stomach together &mdash; worth asking your doctor.</p>
                  </div>
                </div>

                <div className={`accordion ${timingOpen ? "is-open" : ""}`} id="timingAccordion">
                  <div className="accordion-inner">
                    <div className="flag-box note">
                      <div className="flag-head">Timing note</div>
                      <p className="flag-text">Take Glycomet-GP1 before breakfast and Zerodol-P after meals.</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="timing-btn"
                  aria-expanded={timingOpen}
                  aria-controls="timingAccordion"
                  onClick={() => setTimingOpen((v) => !v)}
                >
                  {timingOpen ? "\u2212 Hide timing note" : "+ 1 timing note"}
                </button>

                <div style={{ marginTop: 14 }}>
                  <button
                    type="button"
                    className="pill-bordered"
                    onClick={() => onLoadSample(SAMPLES[0])}
                  >
                    See Mom&apos;s example
                  </button>
                </div>

                <p className="sample-footnote">Illustrative sample &middot; Not medical advice</p>
              </div>
            ) : (
              <div role="tabpanel">
                <div className="wa-bubble">
                  <p>
                    <strong>Mom&apos;s {APP_NAME} report</strong> (Sample)
                    <br />
                    Conditions: High BP, Diabetes, Joint pain
                  </p>
                  <p>
                    <strong>Medicines (5)</strong>
                  </p>
                  <ul>
                    <li>1. Dolo 650 (Paracetamol) &mdash; As needed</li>
                    <li>2. Zerodol-P (Aceclofenac + Paracetamol) &mdash; After meals</li>
                    <li>3. Telma-40 (Telmisartan) &mdash; Morning</li>
                    <li>4. Glycomet-GP1 (Glimepiride + Metformin) &mdash; Before breakfast</li>
                    <li>5. Ecosprin 75 (Aspirin) &mdash; After lunch</li>
                  </ul>
                  <p>
                    <strong>Worth checking with doctor</strong>
                  </p>
                  <ul>
                    <li>&bull; <strong>Possible overlap &middot; Paracetamol:</strong> Dolo 650 and Zerodol-P both contain Paracetamol. Worth checking with your doctor.</li>
                    <li>&bull; <strong>Worth asking your doctor:</strong> Ecosprin 75 and Zerodol-P can irritate the stomach together &mdash; worth asking your doctor.</li>
                    <li>&bull; <strong>Timing note:</strong> Take Glycomet-GP1 before breakfast and Zerodol-P after meals.</li>
                  </ul>
                  <p className="wa-muted">Illustrative sample &middot; Not medical advice.</p>
                </div>

                <div className="wa-copy-wrap">
                  <button
                    type="button"
                    className="pill-bordered"
                    onClick={handleCopySample}
                  >
                    {copiedSample ? "Copied \u2713" : "Copy summary"}
                  </button>
                </div>
              </div>
            )}
          </article>
          </div>
        </section>

        {/* BEAT 5 — THE QUIET CLOSE */}
        <section
          className="beat-close"
          id="trust-close"
          ref={closeSectionRef}
          aria-label="Evidence, privacy, and get started"
        >
          <div className="close-inner">
          <p className="close-eyebrow">For patients &amp; families &middot; Built by a doctor</p>
          <h2 className="close-title">
            {APP_NAME} shows.<br />Your doctor decides.
          </h2>

          <div className="stats-row">
            <div>
              <div className="stat-value">~50%</div>
              <p className="stat-label">Older Indian adults on multiple meds</p>
            </div>
            <div>
              <div className="stat-value">1 in 5+</div>
              <p className="stat-label">Doctor scripts with possible clashes</p>
            </div>
          </div>

          <button
            type="button"
            className="sources-btn"
            aria-expanded={sourcesOpen}
            aria-controls="sourcesAccordion"
            onClick={() => setSourcesOpen((v) => !v)}
          >
            View sources
          </button>

          <div className={`accordion ${sourcesOpen ? "is-open" : ""}`} id="sourcesAccordion">
            <div className="accordion-inner">
              <div className="sources-box">
                <ol>
                  <li>Pooled analyses of Indian geriatric polypharmacy studies (prevalence estimates vary widely by setting).</li>
                  <li>Indian hospital-based potential drug&ndash;drug interaction (pDDI) prescription audits; most require monitoring rather than stopping therapy.</li>
                  <li>WHO &ldquo;Medication Without Harm&rdquo; &mdash; 5 Moments for Medication Safety (keeping an updated list).</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="privacy-strip" aria-label="Privacy highlights">
            <div className="privacy-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4.5" y="11" width="15" height="9.5" rx="2.5" />
                <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
              </svg>
              <span>Stays on phone</span>
            </div>
            <div className="privacy-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="9.5" cy="8" r="3.5" />
                <path d="M3.5 19.5a6 6 0 0 1 12 0" />
                <line x1="16" y1="10.5" x2="21" y2="10.5" />
              </svg>
              <span>No sign-up</span>
            </div>
            <div className="privacy-item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4.5 7h15" />
                <path d="M9.5 4h5" />
                <path d="M6.5 7l1 12.2a1.8 1.8 0 0 0 1.8 1.6h5.4a1.8 1.8 0 0 0 1.8-1.6L17.5 7" />
              </svg>
              <span>Delete anytime</span>
            </div>
          </div>

          <button
            type="button"
            className="pill-primary"
            id="footer-cta"
            ref={footerCtaRef}
            onClick={onStartNewCheck}
          >
            Check your medicines
          </button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p className="footer-note">
            Information tool only. Never start, stop, or change a medicine without your doctor.
          </p>
          <p className="footer-credit">
            {APP_NAME}, by{" "}
            <button
              type="button"
              className="footer-link footer-contact-btn"
              aria-expanded={contactOpen}
              onClick={() => setContactOpen((v) => !v)}
            >
              Dr. Shubham Kumar
            </button>
          </p>
          {contactOpen && (
            <p className="footer-credit" style={{ marginTop: 4 }}>
              <a
                href="mailto:shubhamkumarmaurya88@gmail.com"
                className="footer-link"
              >
                shubhamkumarmaurya88@gmail.com
              </a>
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
