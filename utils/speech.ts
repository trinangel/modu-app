export type VoiceGender = "female" | "male";

export interface SpeakOptions {
  gender?: VoiceGender;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

// ─── Neural & Quality Keywords ────────────────────────────────────────────────
const NEURAL_PRIORITY_KEYWORDS = [
  "natural",
  "google",
  "siri",
  "enhanced",
  "premium",
  "neural",
];

// Neural-first gender voice name hints (prioritizing modern neural voices over legacy desktop SAPI voices)
// Matched with word-boundary regex so "male" never matches "female" and "ana" never matches "Canada".
const FEMALE_VOICE_HINTS = [
  "ava",
  "jenny",
  "aria",
  "emma",
  "michelle",
  "ana",
  "samantha",
  "allison",
  "google us english",
  "google uk english female",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "serena",
  "martha",
  "kate",
  "susan",
  "hazel",
  "libby",
  "sonia",
  "clara",
  "natasha",
  "catherine",
  "female",
  "zira",
  "eva",
  "heera",
];

const MALE_VOICE_HINTS = [
  "andrew",
  "guy",
  "brian",
  "christopher",
  "eric",
  "roger",
  "steffan",
  "ryan",
  "thomas",
  "william",
  "liam",
  "mitchell",
  "google us english male",
  "google uk english male",
  "alex",
  "daniel",
  "aaron",
  "arthur",
  "oliver",
  "gordon",
  "eddy",
  "reed",
  "male",
  "david",
  "mark",
  "james",
  "george",
  "richard",
  "sean",
  "ravi",
  "fred",
];

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerInitialized = false;

// ─── Singleton AudioContext for hardware warmup ──────────────────────────────
let _audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!_audioCtx || _audioCtx.state === "closed") {
      _audioCtx = new AudioContext();
    }
    return _audioCtx;
  } catch {
    return null;
  }
}

/**
 * Plays 50 ms of near-silent audio through the Web Audio API.
 * This wakes the OS audio DAC so the first syllable of the next
 * SpeechSynthesisUtterance is never clipped.
 */
function warmUpAudio(): Promise<void> {
  return new Promise((resolve) => {
    const ctx = getAudioContext();
    if (!ctx) return resolve();

    const resume =
      ctx.state === "suspended" ? ctx.resume() : Promise.resolve();

    resume
      .then(() => {
        try {
          const buf = ctx.createBuffer(
            1,
            Math.ceil(ctx.sampleRate * 0.05),
            ctx.sampleRate
          );
          const data = buf.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = 1e-10;
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.onended = () => resolve();
          src.start();
        } catch {
          resolve();
        }
      })
      .catch(() => resolve());
  });
}

// ─── Async Voice Loading & Caching ───────────────────────────────────────────

function updateCachedVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

function initVoiceListeners(): void {
  if (
    voicesListenerInitialized ||
    typeof window === "undefined" ||
    !window.speechSynthesis
  ) {
    return;
  }
  voicesListenerInitialized = true;

  updateCachedVoices();

  const handleVoicesChanged = () => {
    updateCachedVoices();
  };

  if ("onvoiceschanged" in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }
  try {
    window.speechSynthesis.addEventListener?.(
      "voiceschanged",
      handleVoicesChanged
    );
  } catch {
    // Fallback for browsers where speechSynthesis doesn't implement EventTarget
  }
}

// Initialize immediately on module load in browser environments
if (typeof window !== "undefined") {
  initVoiceListeners();
}

/**
 * Ensures browser voices have finished loading asynchronously before selecting a voice.
 */
export function ensureVoicesLoaded(
  timeoutMs = 450
): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return Promise.resolve([]);
  }

  initVoiceListeners();
  const current = updateCachedVoices();
  if (current.length > 0) {
    return Promise.resolve(current);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve(updateCachedVoices());
    };

    const timer = setTimeout(finish, timeoutMs);

    const onChanged = () => {
      clearTimeout(timer);
      try {
        window.speechSynthesis.removeEventListener?.(
          "voiceschanged",
          onChanged
        );
      } catch {
        // Ignore
      }
      finish();
    };

    const prevHandler = window.speechSynthesis.onvoiceschanged;
    window.speechSynthesis.onvoiceschanged = (ev) => {
      if (typeof prevHandler === "function") {
        prevHandler.call(window.speechSynthesis, ev);
      }
      onChanged();
    };

    try {
      window.speechSynthesis.addEventListener?.("voiceschanged", onChanged);
    } catch {
      // Ignore
    }
  });
}

// ─── Neural Voice Scoring & Selection ────────────────────────────────────────

function normalizeLang(lang: string): string {
  return (lang || "").replace("_", "-").toLowerCase();
}

function hasWordMatch(haystack: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z])${escaped}(?:$|[^a-z])`, "i").test(haystack);
}

function isNeuralOrPremiumVoice(voice: SpeechSynthesisVoice): boolean {
  const haystack = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  return NEURAL_PRIORITY_KEYWORDS.some((kw) => hasWordMatch(haystack, kw));
}

function classifyVoiceGender(
  voice: SpeechSynthesisVoice
): VoiceGender | "unknown" {
  const haystack = `${voice.name} ${voice.voiceURI}`.toLowerCase();

  // Explicit gender markers win immediately (checked with word boundaries so "female" never matches "male")
  if (hasWordMatch(haystack, "female")) return "female";
  if (hasWordMatch(haystack, "male")) return "male";

  const isMaleHint = MALE_VOICE_HINTS.some((kw) => hasWordMatch(haystack, kw));
  const isFemaleHint = FEMALE_VOICE_HINTS.some((kw) =>
    hasWordMatch(haystack, kw)
  );

  if (isMaleHint && !isFemaleHint) return "male";
  if (isFemaleHint && !isMaleHint) return "female";
  return "unknown";
}

/**
 * Automatically detects and selects the highest-quality English voice
 * matching the requested gender (`female` or `male`).
 *
 * Gender matching is always prioritized first so a high-scoring female voice
 * (like Chrome's `Google US English`) can never override a male selection
 * (`Google UK English Male`, `Microsoft Guy/Andrew Online (Natural)`, `Microsoft David/Mark`, etc.).
 */
export function selectVoice(
  gender: VoiceGender = "female"
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;

  const allVoices = updateCachedVoices();
  const englishVoices = allVoices.filter((v) =>
    normalizeLang(v.lang).startsWith("en")
  );
  if (englishVoices.length === 0) return null;

  // 1. Strictly prefer English voices that match the requested gender across ALL English locales
  const matchedGenderVoices = englishVoices.filter(
    (v) => classifyVoiceGender(v) === gender
  );

  // Fallback pool if no voice explicitly matches the requested gender:
  // prefer unclassified voices over opposite-gender voices
  const nonOppositeVoices = englishVoices.filter(
    (v) => classifyVoiceGender(v) !== (gender === "male" ? "female" : "male")
  );

  const candidatePool =
    matchedGenderVoices.length > 0
      ? matchedGenderVoices
      : nonOppositeVoices.length > 0
      ? nonOppositeVoices
      : englishVoices;

  const targetHints =
    gender === "male" ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;

  // 2. Within the gender-matched pool, pick the highest-quality neural/natural voice
  const scoreVoice = (voice: SpeechSynthesisVoice): number => {
    const haystack = `${voice.name} ${voice.voiceURI}`.toLowerCase();
    const langNorm = normalizeLang(voice.lang);
    let score = 0;

    // Locale preference: en-US preferred, then en-GB / en-AU / en-CA
    if (langNorm === "en-us") score += 100;
    else if (
      langNorm === "en-gb" ||
      langNorm === "en-au" ||
      langNorm === "en-ca"
    )
      score += 55;
    else if (langNorm.startsWith("en-")) score += 30;

    // Neural / Premium quality boost
    if (hasWordMatch(haystack, "natural")) score += 300;
    if (hasWordMatch(haystack, "google")) score += 260;
    if (hasWordMatch(haystack, "siri")) score += 250;
    if (hasWordMatch(haystack, "premium")) score += 240;
    if (hasWordMatch(haystack, "enhanced")) score += 230;
    if (hasWordMatch(haystack, "neural")) score += 220;
    if (hasWordMatch(haystack, "online")) score += 120;

    // Tie-breaker favoring our top curated voice names
    const matchedIndex = targetHints.findIndex((kw) =>
      hasWordMatch(haystack, kw)
    );
    if (matchedIndex !== -1) {
      score += Math.max(10, 80 - matchedIndex * 2);
    }

    // Penalize legacy robotic SAPI desktop voices if neural voices exist
    if (hasWordMatch(haystack, "desktop") && !isNeuralOrPremiumVoice(voice)) {
      score -= 80;
    }

    return score;
  };

  const sorted = [...candidatePool].sort(
    (a, b) => scoreVoice(b) - scoreVoice(a)
  );
  return sorted[0] || englishVoices[0] || null;
}

// ─── Main Speak Function ──────────────────────────────────────────────────────

/**
 * Speaks English text using the highest-quality neural voice available
 * for the selected gender, tuned for elementary EFL learners:
 * - Slightly slower cadence (`rate`: 0.88 default, within 0.85–0.9)
 * - Natural pitch (`pitch`: 1.0 when a true gender-matched voice is available)
 * - Async voice loading protection (`onvoiceschanged`)
 * - Hardware DAC warmup to prevent first-syllable clipping
 */
export function playSpeech(text: string, options: SpeakOptions = {}): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;

  const gender = options.gender ?? "female";
  // Default rate 0.88 (within 0.85–0.9) for clear, articulate enunciation
  const rate = options.rate ?? 0.88;
  const { onStart, onEnd, onError } = options;

  const cleanText = text.trim();
  if (!cleanText) return false;

  // Cancel any previous speech immediately
  window.speechSynthesis.cancel();

  // Wait for both audio DAC warmup AND async browser voice list loading
  Promise.all([warmUpAudio(), ensureVoicesLoaded()]).then(() => {
    window.speechSynthesis.cancel();

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    // Prefix with ZERO-WIDTH NO-BREAK SPACE + space so the synth pipeline
    // never clips the initial consonant/vowel
    const primedText = "\uFEFF " + cleanText;

    const utterance = new SpeechSynthesisUtterance(primedText);
    utterance.lang = "en-US";
    utterance.rate = rate;

    const voice = selectVoice(gender);
    const hasExactGenderMatch =
      voice !== null && classifyVoiceGender(voice) === gender;

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "en-US";
    }

    // Use natural pitch (1.0) whenever a real voice of the requested gender is found;
    // only fall back to pitch adjustment if the device has zero voices of that gender.
    utterance.pitch =
      options.pitch ??
      (hasExactGenderMatch ? 1.0 : gender === "male" ? 0.82 : 1.08);

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = (e) => {
      if (e.error !== "canceled" && e.error !== "interrupted") {
        onError?.();
      } else {
        onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  });

  return true;
}

// Aliases for backwards compatibility
export const speakText = playSpeech;
export const getBestVoice = selectVoice;
