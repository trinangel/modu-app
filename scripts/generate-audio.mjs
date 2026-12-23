#!/usr/bin/env node
/**
 * MODU single-voice ElevenLabs MP3 generator (cloned voice r1f5oiDGYrQsMq2gAEdf).
 *
 * Usage:
 *   node scripts/generate-audio.mjs --dry-run                # Count items & characters, no API calls
 *   node scripts/generate-audio.mjs                          # Generate every missing MP3 (skips existing)
 *   node scripts/generate-audio.mjs --only=letters,chunks    # Only some categories
 *   node scripts/generate-audio.mjs --words=hi,pen           # Re-generate specific vocabulary words (overwrites)
 *   node scripts/generate-audio.mjs --force                  # Overwrite existing files
 *   node scripts/generate-audio.mjs --normalize-only         # Loudness-normalize existing files, no API calls
 *
 * Categories (--only=...): words, sentences, patterns, letters, alpha-chants, rule-chants, chunks
 *
 * Output (all under public/audio/voice/):
 *   words/<word-slug>.mp3          vocabulary words (G3-6) + curriculum example words
 *   sentences/<word-slug>.mp3      example sentences, keyed by the parent word's slug
 *   patterns/<sentence-slug>.mp3   deduplicated Grade 3 sentence-pattern phrases not already in sentences/
 *   letters/<a-z>.mp3              A-Z letter names
 *   alpha-chants/<a-z>.mp3         A-Z phonics chants ("aah, aah, apple")
 *   rule-chants/<chant-slug>.mp3   curriculum ttsChant ("c, at, cat")
 *   chunks/<chunk-slug>.mp3        isolated blending tiles ("c" is spoken as "cuh")
 *
 * Reads ELEVENLABS_API_KEY from process.env or .env.local (never printed).
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUT_ROOT = path.join(ROOT_DIR, "public", "audio", "voice");

// ── Single cloned voice ─────────────────────────────────────────────────────
const VOICE_ID = "r1f5oiDGYrQsMq2gAEdf";
const MODEL_ID = "eleven_multilingual_v2";
const OUTPUT_FORMAT = "mp3_44100_128";

const VOICE_SETTINGS = {
  stability: 0.9,
  similarity_boost: 0.75,
  style: 0.0,
  use_speaker_boost: false,
  speed: 0.85,
};
const SENTENCE_VOICE_SETTINGS = {
  stability: 0.72,
  similarity_boost: 0.75,
  style: 0.0,
  speed: 0.92,
};

const HINTS = {
  word: ["The next word on the list is:", "That is the end of the word."],
  sentence: ["Listen to the example sentence:", "Now repeat the sentence."],
  letter: ["The next letter of the alphabet is:", "That is the name of the letter."],
  chant: [
    "Listen to the letter sound and example word:",
    "Now repeat the sound and the word.",
  ],
  chunk: ["The next sound is:", "That is the end of the sound."],
};

const TARGET_MEAN_VOLUME_DB = -18.0;
const PEAK_CEILING_DB = -1.5;

const ALL_CATEGORIES = [
  "words",
  "sentences",
  "patterns",
  "letters",
  "alpha-chants",
  "rule-chants",
  "chunks",
];

const cliArgs = process.argv.slice(2);
const DRY_RUN = cliArgs.includes("--dry-run");
const FORCE = cliArgs.includes("--force");
const NORMALIZE_ONLY = cliArgs.includes("--normalize-only");

function parseFlagValue(flagName) {
  for (let i = 0; i < cliArgs.length; i++) {
    const arg = cliArgs[i];
    if (arg.startsWith(`${flagName}=`)) return arg.slice(flagName.length + 1);
    if (arg === flagName && i + 1 < cliArgs.length) return cliArgs[i + 1];
  }
  return null;
}

/** Must match `toWordAudioSlug` in `utils/speech.ts`. */
export function toWordAudioSlug(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** `... hi.` for short items (<= 4 chars), `hello.` for longer ones. */
export function formatSpokenText(text) {
  const clean = text.trim().replace(/\.+$/, "");
  if (!clean) return "";
  return clean.length <= 4 ? `... ${clean}.` : `${clean}.`;
}

// ── Phonetic spellings for isolated blending chunk tiles ────────────────────
// Key: chunk as shown on the tile. Value: what the voice should actually say.
const CHUNK_PHONETIC = {
  // single consonants & digraphs -> sound with a schwa so they are not read as letter names
  b: "buh", c: "cuh", d: "duh", g: "guh", h: "huh", k: "kuh", m: "muh",
  n: "nuh", p: "puh", r: "ruh", s: "sss", t: "tuh",
  sh: "shh", ch: "chuh", kn: "nuh", wr: "ruh",
  tr: "truh", gr: "gruh", st: "stuh", bl: "bluh", cl: "cluh",
  // short vowels
  a: "aah", e: "eh", u: "uh",
  // vowel teams / patterns
  ai: "ay", ee: "ee", oa: "oh", oo: "oo", ue: "oo", ow: "oh",
  ake: "ayk", ike: "ike", ome: "ohm", ite: "ite",
  // syllable / word chunks
  ba: "buh", na: "nuh", ti: "tie", mu: "myoo", ro: "row", re: "ree",
  sta: "stay", vaca: "vay-kay", ger: "gur", ter: "tur", tor: "tur",
  tion: "shun", ture: "chur", sic: "sick", ful: "full",
};

function chunkSpokenForm(chunk) {
  const key = chunk.toLowerCase();
  if (CHUNK_PHONETIC[key]) return CHUNK_PHONETIC[key];
  return /[aeiou]/.test(key) ? key : `${key}uh`;
}

function loadApiKey() {
  if (process.env.ELEVENLABS_API_KEY?.trim()) {
    return process.env.ELEVENLABS_API_KEY.trim();
  }
  const envPath = path.join(ROOT_DIR, ".env.local");
  if (!fs.existsSync(envPath)) return "";
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const cleaned = line.startsWith("export ") ? line.slice(7).trim() : line;
    const eqIdx = cleaned.indexOf("=");
    if (eqIdx === -1) continue;
    if (cleaned.slice(0, eqIdx).trim() !== "ELEVENLABS_API_KEY") continue;
    let value = cleaned.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    return value.trim();
  }
  return "";
}

// ── Data collection (read-only) ─────────────────────────────────────────────
function collectVocabularyWords() {
  const read = (...p) => fs.readFileSync(path.join(ROOT_DIR, ...p), "utf8");
  const grade3Src = read("data", "grade3Vocab.ts");
  const grade3ExamplesSrc = read("data", "grade3Examples.ts");
  const dbSrc = read("lib", "vocab-database.ts");

  const g3Examples = new Map();
  for (const match of grade3ExamplesSrc.matchAll(
    /"(g3-\d+)":\s*\{\s*en:\s*"((?:[^"\\]|\\.)*)"/g
  )) {
    g3Examples.set(match[1], match[2].replace(/\\"/g, '"').trim());
  }

  const bySlug = new Map();
  const register = (rawWord, grade, exampleSentence) => {
    const text = rawWord.trim();
    const slug = toWordAudioSlug(text);
    if (!text || !slug || bySlug.has(slug)) return;
    bySlug.set(slug, {
      text,
      slug,
      grade,
      exampleSentence: (exampleSentence || "").trim(),
    });
  };

  for (const m of grade3Src.matchAll(
    /\{\s*id:\s*"(g3-\d+)",\s*english:\s*"((?:[^"\\]|\\.)*)"/g
  )) {
    register(m[2].replace(/\\"/g, '"'), 3, g3Examples.get(m[1]) ?? "");
  }

  for (const block of dbSrc.matchAll(/\{([^{}]*)\}/g)) {
    const wordMatch = block[1].match(/\bword:\s*"((?:[^"\\]|\\.)*)"/);
    const gradeMatch = block[1].match(/\bgrade:\s*(\d+)/);
    if (!wordMatch || !gradeMatch || Number(gradeMatch[1]) === 3) continue;
    const exMatch = block[1].match(/\bexampleSentence:\s*"((?:[^"\\]|\\.)*)"/);
    register(
      wordMatch[1].replace(/\\"/g, '"'),
      Number(gradeMatch[1]),
      exMatch ? exMatch[1].replace(/\\"/g, '"') : ""
    );
  }
  return [...bySlug.values()];
}

function collectPhonics() {
  const phonicsModuleSrc = fs.readFileSync(
    path.join(ROOT_DIR, "components", "PhonicsModule.tsx"),
    "utf8"
  );
  const curriculumSrc = fs.readFileSync(
    path.join(ROOT_DIR, "data", "gradePhonicsCurriculum.ts"),
    "utf8"
  );

  const chantByLetter = new Map();
  for (const m of phonicsModuleSrc.matchAll(
    /([A-Z]):\s*\{[^}]*chantTts:\s*"([^"]+)"/g
  )) {
    chantByLetter.set(m[1], m[2].trim());
  }
  if (chantByLetter.size !== 26) {
    throw new Error(
      `Expected 26 alphabet chants in PhonicsModule.tsx, found ${chantByLetter.size}.`
    );
  }

  const examples = [];
  for (const blk of curriculumSrc.split(/\r?\n  \{\r?\n    id:\s*"/).slice(1)) {
    for (const em of blk.matchAll(
      /\{\s*word:\s*"([^"]+)",\s*chunks:\s*\[([^\]]+)\][^}]*ttsChant:\s*"([^"]+)"\s*\}/g
    )) {
      examples.push({
        word: em[1],
        chunks: [...em[2].matchAll(/"([^"]+)"/g)].map((x) =>
          x[1].replace(/[_·]/g, "")
        ),
        chant: em[3],
      });
    }
  }
  if (examples.length === 0) {
    throw new Error("No curriculum examples parsed from gradePhonicsCurriculum.ts.");
  }
  return { chantByLetter, examples };
}

function collectSupportWords() {
  const srcPath = path.join(ROOT_DIR, "data", "supportWords.ts");
  if (!fs.existsSync(srcPath)) return [];
  const src = fs.readFileSync(srcPath, "utf8");
  const bySlug = new Map();
  for (const m of src.matchAll(/\["((?:[^"\\]|\\.)+)",\s*"/g)) {
    const text = m[1].replace(/\\"/g, '"').trim();
    const slug = toWordAudioSlug(text);
    if (!text || !slug || bySlug.has(slug)) continue;
    bySlug.set(slug, { text, slug });
  }
  return [...bySlug.values()];
}

function collectAdditionalVocabExamples() {
  const files = [
    "vocabExamplesGrade3.ts",
    "vocabExamplesGrade4.ts",
    "vocabExamplesGrade5.ts",
    "vocabExamplesGrade6.ts",
  ];
  const bySlug = new Map();
  for (const file of files) {
    const srcPath = path.join(ROOT_DIR, "data", file);
    if (!fs.existsSync(srcPath)) continue;
    const src = fs.readFileSync(srcPath, "utf8");
    for (const m of src.matchAll(
      /"((?:[^"\\]|\\.)+)":\s*\{\s*en:\s*"((?:[^"\\]|\\.)*)",\s*ko:\s*"((?:[^"\\]|\\.)*)"\s*,?\s*\}/g
    )) {
      const key = m[1].replace(/\\"/g, '"').trim();
      const en = m[2].replace(/\\"/g, '"').trim();
      const slug = toWordAudioSlug(key);
      if (!slug || !en || bySlug.has(slug)) continue;
      bySlug.set(slug, { slug, text: en });
    }
  }
  return [...bySlug.values()];
}

function collectPatternSentences(existingVocabSentenceKeys, extraSentences = []) {
  const candidates = [];
  const push = (raw) => {
    const clean = raw.replace(/\\"/g, '"').trim().replace(/\s+/g, " ");
    if (clean) candidates.push(clean);
  };

  for (const file of [
    "grade3SentencePatterns.ts",
    "grade4SentencePatterns.ts",
    "grade5SentencePatterns.ts",
    "grade6SentencePatterns.ts",
  ]) {
    const srcPath = path.join(ROOT_DIR, "data", file);
    if (!fs.existsSync(srcPath)) continue;
    const src = fs.readFileSync(srcPath, "utf8");

    for (const m of src.matchAll(/canonicalSentences:\s*\[([^\]]*)\]/g)) {
      for (const s of m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) push(s[1]);
    }
    for (const m of src.matchAll(/spokenSentence:\s*"((?:[^"\\]|\\.)*)"/g)) {
      push(m[1]);
    }
    for (const m of src.matchAll(
      /g[56]Match\(\s*"[^"]+",\s*\d+,\s*"((?:[^"\\]|\\.)*)"/g
    )) {
      push(m[1]);
    }
    for (const m of src.matchAll(/examples:\s*\[([\s\S]*?)\],\s*\r?\n\s*teacherTip:/g)) {
      for (const e of m[1].matchAll(/english:\s*"((?:[^"\\]|\\.)*)"/g)) push(e[1]);
    }
    for (const m of src.matchAll(
      /templateEn:\s*"((?:[^"\\]|\\.)*)"[\s\S]*?options:\s*\[([\s\S]*?)\]/g
    )) {
      const tpl = m[1].replace(/\\"/g, '"');
      for (const opt of m[2].matchAll(/\{\s*id:[^}]*?english:\s*"((?:[^"\\]|\\.)*)"/g)) {
        push(tpl.replace("{slot}", opt[1].replace(/\\"/g, '"')));
      }
    }
  }

  const bySlug = new Map();
  for (const s of extraSentences) push(s);
  const reusedFromVocab = [];
  const reusedSet = new Set();

  for (const sentence of candidates) {
    const key = sentence.toLowerCase();
    if (existingVocabSentenceKeys.has(key)) {
      if (!reusedSet.has(key)) {
        reusedSet.add(key);
        reusedFromVocab.push(sentence);
      }
      continue;
    }
    const slug = toWordAudioSlug(sentence);
    if (!slug || bySlug.has(slug)) continue;
    bySlug.set(slug, { slug, text: sentence });
  }

  return { sentences: [...bySlug.values()], reusedFromVocab };
}

async function collectTextbookAudio() {
  const load = (file) =>
    import(pathToFileURL(path.join(ROOT_DIR, "data", file)).href);
  const tb3 = await load("grade3Textbooks.ts");
  const pat3 = await load("grade3SentencePatterns.ts");
  const tb4 = await load("grade4Textbooks.ts");
  const pat4 = await load("grade4SentencePatterns.ts");
  const tb5 = await load("grade5Textbooks.ts");
  const tb6 = await load("grade6Textbooks.ts");
  const pat6Src = fs.readFileSync(
    path.join(ROOT_DIR, "data", "grade6SentencePatterns.ts"),
    "utf8"
  );
  const words = new Map(); // slug -> text
  const sentences = [];

  for (const l of tb3.GRADE3_TEXTBOOK_LESSONS) {
    for (const w of tb3.getLessonSpeakableWords(l)) {
      const slug = toWordAudioSlug(w);
      if (slug && !words.has(slug)) words.set(slug, w);
    }
    for (const s of tb3.getLessonSentences(l)) sentences.push(s);
  }
  for (const p of pat3.GRADE3_SENTENCE_PATTERNS) {
    for (const m of p.textbookMatches ?? []) {
      const l = tb3.findTextbookLesson(m.publisherId, m.lessonOrder);
      if (!l) continue;
      const sp = m.slotPractice ?? p.slotPractice;
      if (!sp) continue;
      const kind = tb3.slotKindFor(p.id, sp.templateEn);
      if (!kind) continue;
      const opts = tb3.getLessonSlotWords(kind, l);
      if (opts.length < 2) continue;
      for (const o of opts) sentences.push(sp.templateEn.replace("{slot}", o.english));
    }
  }

  for (const l of tb4.GRADE4_TEXTBOOK_LESSONS) {
    for (const w of tb4.getGrade4SpeakableWords(l)) {
      const slug = toWordAudioSlug(w);
      if (slug && !words.has(slug)) words.set(slug, w);
    }
    for (const s of tb4.getGrade4LessonSentences(l)) sentences.push(s);
  }
  for (const sw of tb4.GRADE4_SOUND_WORLDS) {
    for (const w of sw.sampleWords) {
      const slug = toWordAudioSlug(w);
      if (slug && !words.has(slug)) words.set(slug, w);
    }
  }
  for (const p of pat4.GRADE4_SENTENCE_PATTERNS) {
    for (const m of p.textbookMatches ?? []) {
      const l = tb4.findGrade4Lesson(m.publisherId, m.lessonOrder);
      if (!l) continue;
      const sp = m.slotPractice ?? p.slotPractice;
      if (!sp) continue;
      const kind = tb4.grade4SlotKindFor(p.id, sp.templateEn);
      if (!kind) continue;
      const opts = tb4.getGrade4LessonSlotWords(kind, l);
      if (opts.length < 2) continue;
      for (const o of opts) sentences.push(sp.templateEn.replace("{slot}", o.english));
    }
  }

  for (const l of tb5.GRADE5_TEXTBOOK_LESSONS) {
    for (const w of tb5.getGrade5SpeakableWords(l)) {
      const slug = toWordAudioSlug(w);
      if (slug && !words.has(slug)) words.set(slug, w);
    }
    for (const s of tb5.getGrade5LessonSentences(l)) sentences.push(s);
  }

  for (const l of tb6.GRADE6_TEXTBOOK_LESSONS) {
    for (const w of tb6.getGrade6SpeakableWords(l)) {
      const slug = toWordAudioSlug(w);
      if (slug && !words.has(slug)) words.set(slug, w);
    }
    for (const w of tb6.getGrade6LessonSupportWords(l)) {
      const slug = toWordAudioSlug(w);
      if (slug && !words.has(slug)) words.set(slug, w);
    }
    for (const s of tb6.getGrade6LessonSentences(l)) sentences.push(s);
  }
  for (const m of pat6Src.matchAll(/canonicalSentences:\s*\[([^\]]*)\]/g)) {
    for (const s of m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
      sentences.push(s[1].replace(/\\"/g, '"'));
    }
  }

  return {
    words,
    sentences,
    lessonCount:
      tb3.GRADE3_TEXTBOOK_LESSONS.length +
      tb4.GRADE4_TEXTBOOK_LESSONS.length +
      tb5.GRADE5_TEXTBOOK_LESSONS.length +
      tb6.GRADE6_TEXTBOOK_LESSONS.length,
  };
}

let REUSED_FROM_VOCAB = [];

async function buildTasks() {
  const vocab = collectVocabularyWords();
  const extraExamples = collectAdditionalVocabExamples();
  const existingVocabSentenceKeys = new Set(
    [
      ...vocab.map((v) => v.exampleSentence),
      ...extraExamples.map((e) => e.text),
    ]
      .map((s) => s?.trim().replace(/\s+/g, " ").toLowerCase())
      .filter(Boolean)
  );
  const textbook = await collectTextbookAudio();
  const { sentences: patternSentences, reusedFromVocab } =
    collectPatternSentences(existingVocabSentenceKeys, textbook.sentences);
  REUSED_FROM_VOCAB = reusedFromVocab;
  const { chantByLetter, examples } = collectPhonics();
  const tasks = [];
  const seen = new Set();

  const add = (category, slug, spoken, hints, settings, label) => {
    const key = `${category}/${slug}`;
    if (!slug || !spoken || seen.has(key)) return;
    seen.add(key);
    tasks.push({
      category,
      slug,
      spokenText: spoken,
      previousText: hints[0],
      nextText: hints[1],
      voiceSettings: settings,
      label,
      outPath: path.join(OUT_ROOT, category, `${slug}.mp3`),
    });
  };

  // words: vocabulary first, then curriculum example words not already a vocab word
  for (const v of vocab) {
    add("words", v.slug, formatSpokenText(v.text), HINTS.word, VOICE_SETTINGS, v.text);
  }
  for (const e of examples) {
    add("words", toWordAudioSlug(e.word), formatSpokenText(e.word), HINTS.word, VOICE_SETTINGS, e.word);
  }
  // Grade 3 & Grade 4 textbook key words share the same single `words/` bank (deduplicated by slug)
  for (const [slug, text] of textbook.words) {
    add("words", slug, formatSpokenText(text), HINTS.word, VOICE_SETTINGS, text);
  }
  // Grade 3–6 Support Words share the same single `words/` bank (deduplicated by slug)
  for (const sw of collectSupportWords()) {
    add("words", sw.slug, formatSpokenText(sw.text), HINTS.word, VOICE_SETTINGS, sw.text);
  }

  for (const v of vocab) {
    if (!v.exampleSentence) continue;
    add("sentences", v.slug, v.exampleSentence, HINTS.sentence, SENTENCE_VOICE_SETTINGS, `${v.slug}: "${v.exampleSentence}"`);
  }
  for (const ex of extraExamples) {
    add("sentences", ex.slug, ex.text, HINTS.sentence, SENTENCE_VOICE_SETTINGS, `${ex.slug}: "${ex.text}"`);
  }

  for (const p of patternSentences) {
    add("patterns", p.slug, p.text, HINTS.sentence, SENTENCE_VOICE_SETTINGS, p.text);
  }

  for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    add("letters", letter.toLowerCase(), formatSpokenText(letter), HINTS.letter, VOICE_SETTINGS, `letter ${letter}`);
  }
  for (const [letter, chant] of chantByLetter) {
    add("alpha-chants", letter.toLowerCase(), formatSpokenText(chant), HINTS.chant, VOICE_SETTINGS, `chant ${letter}: ${chant}`);
  }

  for (const e of examples) {
    add("rule-chants", toWordAudioSlug(e.chant), formatSpokenText(e.chant), HINTS.chant, VOICE_SETTINGS, `rule chant: ${e.chant}`);
  }

  for (const e of examples) {
    for (const chunk of e.chunks) {
      const spoken = chunkSpokenForm(chunk);
      add("chunks", toWordAudioSlug(chunk), formatSpokenText(spoken), HINTS.chunk, VOICE_SETTINGS, `chunk "${chunk}" -> "${spoken}"`);
    }
  }
  return tasks;
}

// ── ffmpeg loudness normalization ───────────────────────────────────────────
async function resolveFfmpegPath() {
  try {
    const mod = await import("ffmpeg-static");
    const binPath = mod?.default;
    if (typeof binPath === "string" && fs.existsSync(binPath)) return binPath;
  } catch {
    // fall back to system ffmpeg
  }
  try {
    const check = spawnSync("ffmpeg", ["-version"], { stdio: "ignore", windowsHide: true });
    if (check.status === 0) return "ffmpeg";
  } catch {
    // ignore
  }
  return null;
}

function normalizeMp3Loudness(ffmpegPath, filePath) {
  if (!ffmpegPath || !fs.existsSync(filePath)) {
    return { normalized: false, reason: "missing-ffmpeg-or-file" };
  }
  const nullSink = process.platform === "win32" ? "NUL" : "/dev/null";
  const detect = spawnSync(
    ffmpegPath,
    ["-hide_banner", "-i", filePath, "-af", "volumedetect", "-f", "null", nullSink],
    { encoding: "utf8", windowsHide: true }
  );
  if (detect.status !== 0) {
    return { normalized: false, reason: `volumedetect exited ${detect.status}` };
  }
  const stderr = detect.stderr || "";
  const meanMatch = stderr.match(/mean_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB/);
  const maxMatch = stderr.match(/max_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB/);
  if (!meanMatch || !maxMatch) return { normalized: false, reason: "missing volume metrics" };

  const meanVolume = Number(meanMatch[1]);
  const maxVolume = Number(maxMatch[1]);
  let gainDb = TARGET_MEAN_VOLUME_DB - meanVolume;
  gainDb = Math.max(-18, Math.min(18, gainDb));
  const maxAllowedGain = PEAK_CEILING_DB + 3 - maxVolume;
  if (gainDb > maxAllowedGain) gainDb = maxAllowedGain;

  const tmpPath = `${filePath}.norm.mp3`;
  try {
    const filterChain = `volume=${gainDb.toFixed(2)}dB,alimiter=limit=-1.5dB:attack=5:release=50`;
    const render = spawnSync(
      ffmpegPath,
      ["-y", "-hide_banner", "-loglevel", "error", "-i", filePath, "-af", filterChain, "-ar", "44100", "-b:a", "128k", tmpPath],
      { encoding: "utf8", windowsHide: true }
    );
    if (render.status !== 0 || !fs.existsSync(tmpPath) || fs.statSync(tmpPath).size === 0) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      return { normalized: false, reason: render.stderr?.trim() || `ffmpeg exited ${render.status}` };
    }
    fs.renameSync(tmpPath, filePath);
    return { normalized: true, gainDb: Number(gainDb.toFixed(2)), meanBefore: meanVolume };
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      try { fs.unlinkSync(tmpPath); } catch {}
    }
    return { normalized: false, reason: err instanceof Error ? err.message : String(err) };
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthesizeSpeech({ apiKey, task }) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(VOICE_ID)}?output_format=${OUTPUT_FORMAT}`;
  const maxAttempts = 4;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: task.spokenText,
        model_id: MODEL_ID,
        previous_text: task.previousText,
        next_text: task.nextText,
        voice_settings: task.voiceSettings,
      }),
    });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) throw new Error(`Empty audio buffer for "${task.label}".`);
      return buf;
    }
    const errText = await res.text().catch(() => "");
    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < maxAttempts) {
      const waitMs = 1500 * attempt;
      console.warn(`  [Retry ${attempt}/${maxAttempts - 1}] HTTP ${res.status} for "${task.label}" — waiting ${waitMs}ms...`);
      await sleep(waitMs);
      continue;
    }
    throw new Error(`ElevenLabs API error (HTTP ${res.status}) for "${task.label}": ${errText.slice(0, 300)}`);
  }
  throw new Error(`Failed to synthesize "${task.label}" after retries.`);
}

async function main() {
  let tasks = await buildTasks();

  const onlyRaw = parseFlagValue("--only");
  if (onlyRaw) {
    const wanted = new Set(onlyRaw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
    for (const c of wanted) {
      if (!ALL_CATEGORIES.includes(c)) {
        console.error(`Error: unknown category "${c}". Expected: ${ALL_CATEGORIES.join(", ")}`);
        process.exit(1);
      }
    }
    tasks = tasks.filter((t) => wanted.has(t.category));
  }

  const wordsRaw = parseFlagValue("--words");
  let overwriteSlugs = null;
  if (wordsRaw !== null) {
    overwriteSlugs = new Set(wordsRaw.split(",").map((s) => toWordAudioSlug(s)).filter(Boolean));
    tasks = tasks.filter((t) => t.category === "words" && overwriteSlugs.has(t.slug));
  }

  if (tasks.length === 0) {
    console.error("Error: no matching audio items.");
    process.exit(1);
  }

  const ffmpegPath = await resolveFfmpegPath();
  const shouldOverwrite = (t) => FORCE || (overwriteSlugs !== null && overwriteSlugs.has(t.slug));
  const exists = (t) => fs.existsSync(t.outPath) && fs.statSync(t.outPath).size > 0;

  console.log(`Voice: ${VOICE_ID} | model: ${MODEL_ID} | output: public/audio/voice/<category>/<slug>.mp3`);
  console.log(`Loudness normalization: ${ffmpegPath ? "enabled" : "WARNING: ffmpeg not found — skipping"}`);

  // Per-category summary
  const summary = new Map();
  for (const t of tasks) {
    const s = summary.get(t.category) ?? { items: 0, chars: 0, missing: 0, missingChars: 0 };
    s.items++;
    s.chars += t.spokenText.length;
    if (!exists(t) || shouldOverwrite(t)) {
      s.missing++;
      s.missingChars += t.spokenText.length;
    }
    summary.set(t.category, s);
  }
  let totalItems = 0, totalChars = 0, totalMissing = 0, totalMissingChars = 0;
  for (const [cat, s] of summary) {
    console.log(`  ${cat.padEnd(13)} items=${String(s.items).padStart(4)} chars=${String(s.chars).padStart(6)} | to generate=${String(s.missing).padStart(4)} chars=${String(s.missingChars).padStart(6)}`);
    totalItems += s.items; totalChars += s.chars; totalMissing += s.missing; totalMissingChars += s.missingChars;
  }
  console.log(`  TOTAL         items=${totalItems} chars=${totalChars} | to generate=${totalMissing} chars=${totalMissingChars}`);

  if (DRY_RUN) {
    const pending = tasks.filter((t) => !exists(t) || shouldOverwrite(t));
    const pendingWords = pending.filter((t) => t.category === "words");
    const pendingPatterns = pending.filter((t) => t.category === "patterns");
    console.log(
      `\nReused from existing vocabulary sentences/ (${REUSED_FROM_VOCAB.length}): ${REUSED_FROM_VOCAB.join(" | ")}`
    );
    console.log(
      `\nBrand-new unique WORDS needing audio: ${pendingWords.length} (${pendingWords.reduce((n, t) => n + t.spokenText.length, 0)} chars)`
    );
    console.log(pendingWords.map((t) => t.label).join(", "));
    console.log(
      `\nBrand-new unique SENTENCES (patterns/) needing audio: ${pendingPatterns.length} (${pendingPatterns.reduce((n, t) => n + t.spokenText.length, 0)} chars)`
    );
    const listOut = parseFlagValue("--list-out");
    if (listOut) {
      const lines = [
        `# Pending audio (voice ${VOICE_ID}) — ${pending.length} items`,
        ...pending.map(
          (t) => `${t.category}/${t.slug}.mp3\t${t.spokenText.length}\t${t.spokenText}`
        ),
      ];
      fs.writeFileSync(listOut, lines.join("\n"), "utf8");
      console.log(`\nFull pending list written to: ${listOut}`);
    } else {
      pendingPatterns.forEach((t, idx) => {
        console.log(`  ${String(idx + 1).padStart(3, " ")}. "${t.spokenText}" (${t.spokenText.length})`);
      });
    }
    console.log("\n[Dry Run] No API calls made.");
    return;
  }

  if (NORMALIZE_ONLY) {
    if (!ffmpegPath) { console.error("Error: ffmpeg required for --normalize-only."); process.exit(1); }
    let ok = 0, missing = 0, failed = 0;
    for (const t of tasks) {
      if (!exists(t)) { missing++; continue; }
      const n = normalizeMp3Loudness(ffmpegPath, t.outPath);
      if (n.normalized) ok++; else { failed++; console.error(`FAILED normalizing ${t.category}/${t.slug}: ${n.reason}`); }
    }
    console.log(`\nNormalize-only done! Normalized: ${ok} | Missing: ${missing} | Failed: ${failed}`);
    if (failed > 0) process.exitCode = 1;
    return;
  }

  const apiKey = loadApiKey();
  if (!apiKey) {
    console.error("Error: ELEVENLABS_API_KEY not found in process.env or .env.local.");
    process.exit(1);
  }

  let generated = 0, normalized = 0, skipped = 0, failed = 0, charactersSent = 0, i = 0;
  for (const t of tasks) {
    i++;
    if (!shouldOverwrite(t) && exists(t)) { skipped++; continue; }
    fs.mkdirSync(path.dirname(t.outPath), { recursive: true });
    try {
      const mp3 = await synthesizeSpeech({ apiKey, task: t });
      charactersSent += t.spokenText.length;
      fs.writeFileSync(t.outPath, mp3);
      generated++;
      let note = "";
      if (ffmpegPath) {
        const n = normalizeMp3Loudness(ffmpegPath, t.outPath);
        if (n.normalized) { normalized++; note = ` [norm ${n.meanBefore.toFixed(1)}dB, ${n.gainDb >= 0 ? "+" : ""}${n.gainDb}dB]`; }
        else note = ` [norm skipped: ${n.reason}]`;
      }
      console.log(`[${i}/${tasks.length}] ${t.category}/${t.slug}.mp3 (${t.spokenText.length} chars)${note}`);
      await sleep(120);
    } catch (err) {
      failed++;
      console.error(`[${i}/${tasks.length}] FAILED ${t.category}/${t.slug}.mp3:`, err instanceof Error ? err.message : err);
    }
  }

  console.log(`\nDone! Generated: ${generated} | Normalized: ${normalized} | Skipped (already existed): ${skipped} | Failed: ${failed} | Characters sent: ${charactersSent}`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
