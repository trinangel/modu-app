export const SOUND_SETTING_STORAGE_KEY = "modu-sound-enabled-v1";
export const SOUND_SETTING_EVENT = "modu-sound-setting-updated";

export function loadSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SOUND_SETTING_STORAGE_KEY);
    if (raw === null) return true;
    return raw !== "false";
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean, emit = true): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SOUND_SETTING_STORAGE_KEY,
      enabled ? "true" : "false"
    );
    if (emit) {
      window.dispatchEvent(new Event(SOUND_SETTING_EVENT));
    }
  } catch {
    // Ignore storage errors
  }
}
