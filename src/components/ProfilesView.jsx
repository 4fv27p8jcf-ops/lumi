import { APP_NAME, MEDICAL_DISCLAIMER, PROTOTYPE_NOTICE } from "../config/brand.js";
import { SAMPLES } from "../lib/rules.js";

export function ProfilesView({
  profiles,
  activeLabel,
  onLoadProfile,
  onDeleteProfile,
  onDeleteAllProfiles,
  onNewPersonChat,
  onLoadSample,
}) {
  return (
    <div className="screen-body" style={{ paddingBottom: 28 }}>
      <div>
        <h1 className="screen-title">Profiles</h1>
        <p className="sub">Saved privately on this phone only.</p>
      </div>

      <button type="button" className="btn-primary" onClick={onNewPersonChat}>
        + Add new person
      </button>

      {profiles.length === 0 ? (
        <div
          style={{
            borderRadius: 20,
            background: "var(--surf)",
            padding: 18,
            fontSize: 14,
            color: "var(--mute)",
          }}
        >
          No saved profiles yet. Open the <b>Report</b> tab and tap <b>Save profile</b> to keep a family member&apos;s cabinet on this phone.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {profiles.map((p) => {
            const isActive =
              activeLabel &&
              p.name.toLowerCase() === activeLabel.trim().toLowerCase();
            return (
              <div
                key={p.id}
                style={{
                  borderRadius: 20,
                  border: isActive ? "2px solid var(--ink)" : "1px solid var(--line)",
                  background: "var(--surf)",
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <span className="avatar-btn" style={{ flex: "none" }}>
                  {p.name.charAt(0).toUpperCase()}
                </span>
                <button
                  type="button"
                  style={{
                    flex: 1,
                    background: "none",
                    border: "none",
                    textAlign: "left",
                    cursor: "pointer",
                    padding: 0,
                  }}
                  onClick={() => onLoadProfile(p)}
                >
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div>
                  <div className="sm">
                    {p.medCount} medicine{p.medCount === 1 ? "" : "s"}
                    {isActive ? " · Open now" : ""}
                  </div>
                </button>
                <button
                  type="button"
                  className="chip"
                  style={{ minHeight: 36, padding: "4px 12px", fontSize: 13 }}
                  onClick={() => onDeleteProfile(p.id)}
                >
                  Delete
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="btn-soft"
            onClick={onDeleteAllProfiles}
          >
            Delete all saved profiles
          </button>
        </div>
      )}

      <div>
        <div className="sm" style={{ fontWeight: 700, marginBottom: 8 }}>
          Sample cabinets
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              className="btn-soft"
              style={{ justifyContent: "flex-start" }}
              onClick={() => onLoadSample(s)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          borderRadius: 20,
          background: "var(--surf)",
          padding: 16,
          fontSize: 13,
          color: "var(--mute)",
          marginTop: 4,
        }}
      >
        <div style={{ fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
          About {APP_NAME} &amp; Privacy
        </div>
        <p style={{ margin: "0 0 6px" }}>{PROTOTYPE_NOTICE}</p>
        <p style={{ margin: 0 }}>{MEDICAL_DISCLAIMER}</p>
      </div>
    </div>
  );
}
