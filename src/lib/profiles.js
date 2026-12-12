const STORAGE_KEY = "medcheck_device_profiles_v1";
const MAX_PROFILES = 12;
const MAX_NAME_LEN = 60;

function sanitizeEntry(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  if (typeof item.id !== "string" || typeof item.name !== "string") return null;
  const snap = item.snapshot;
  if (!snap || typeof snap !== "object" || Array.isArray(snap)) return null;
  return {
    id: item.id.slice(0, 64),
    name: item.name.trim().slice(0, MAX_NAME_LEN) || "Saved list",
    updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : "",
    medCount: Number.isFinite(Number(item.medCount)) ? Math.max(0, Number(item.medCount)) : 0,
    snapshot: {
      patient: snap.patient && typeof snap.patient === "object" ? snap.patient : {},
      meds: Array.isArray(snap.meds) ? snap.meds : [],
      diet: snap.diet && typeof snap.diet === "object" ? snap.diet : {},
      symptomsOn: typeof snap.symptomsOn === "boolean" ? snap.symptomsOn : null,
      symptoms: Array.isArray(snap.symptoms) ? snap.symptoms : [],
    },
  };
}

export function loadProfiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeEntry).filter(Boolean).slice(0, MAX_PROFILES);
  } catch {
    return [];
  }
}

function persistProfiles(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota/private-mode storage failures cleanly
  }
}

export function saveProfileSnapshot(profileName, stateSnapshot) {
  const cleanName = String(profileName || "").trim().slice(0, MAX_NAME_LEN) || "Saved list";
  const list = loadProfiles();
  const existingIdx = list.findIndex(
    (p) => p.name.toLowerCase() === cleanName.toLowerCase()
  );
  const entry = {
    id: existingIdx >= 0 ? list[existingIdx].id : `prof_${Date.now()}`,
    name: cleanName,
    updatedAt: new Date().toISOString(),
    medCount: (stateSnapshot.meds || []).filter((m) => m.matched).length,
    snapshot: stateSnapshot,
  };
  if (existingIdx >= 0) {
    list[existingIdx] = entry;
  } else {
    list.unshift(entry);
  }
  persistProfiles(list.slice(0, MAX_PROFILES));
  return loadProfiles();
}

export function deleteProfileById(id) {
  const next = loadProfiles().filter((p) => p.id !== id);
  persistProfiles(next);
  return next;
}
