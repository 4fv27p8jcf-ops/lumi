const STORAGE_KEY = "medcheck_device_profiles_v1";

export function loadProfiles() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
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
  const cleanName = String(profileName || "").trim() || "Saved list";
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
  persistProfiles(list.slice(0, 12));
  return loadProfiles();
}

export function deleteProfileById(id) {
  const next = loadProfiles().filter((p) => p.id !== id);
  persistProfiles(next);
  return next;
}
