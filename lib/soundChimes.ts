import { loadSoundEnabled } from "@/lib/soundSettings";

/**
 * Zero-dependency Web Audio synth for tiny UI feedback sounds (~0.2s each).
 * Respects the shared `modu-sound-enabled-v1` mute setting and browser autoplay policy
 * (the AudioContext is created/resumed lazily from a user gesture).
 */

export type ChimeKind = "pop" | "ding" | "boop";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx || ctx.state === "closed") ctx = new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  ac: AudioContext,
  freq: number,
  start: number,
  dur: number,
  peak: number,
  type: OscillatorType = "sine",
  endFreq?: number
) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export function playChime(kind: ChimeKind): void {
  if (!loadSoundEnabled()) return;
  const ac = getCtx();
  if (!ac) return;
  const t = ac.currentTime + 0.005;
  try {
    if (kind === "pop") {
      tone(ac, 520, t, 0.1, 0.12, "sine", 760);
    } else if (kind === "ding") {
      tone(ac, 659.25, t, 0.2, 0.13, "triangle"); // E5
      tone(ac, 880, t + 0.09, 0.22, 0.12, "triangle"); // A5 (upward)
    } else {
      tone(ac, 220, t, 0.2, 0.1, "sine", 180); // soft low boop
    }
  } catch {
    // ignore audio errors
  }
}

/** Resume the AudioContext on the first user gesture (autoplay policy). */
export function installChimeUnlock(): () => void {
  if (typeof window === "undefined") return () => {};
  const unlock = () => {
    getCtx();
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
}
