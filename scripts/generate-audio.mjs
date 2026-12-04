#!/usr/bin/env node
/**
 * Targeted ElevenLabs TTS MP3 generator for MODU vocabulary words & example sentences.
 *
 * Usage:
 *   node scripts/generate-audio.mjs                                # Missing single words (both voices)
 *   node scripts/generate-audio.mjs --words=hi,pen,sit             # Overwrite specific words
 *   node scripts/generate-audio.mjs --sentences --voice=female --grade=3  # Female Grade 3 sentences
 *   node scripts/generate-audio.mjs --sentences --voice=male --grade=3    # Male Grade 3 sentences
 *   node scripts/generate-audio.mjs --phonics-slice                       # A-Z letters, chants, & 10 G3 words
 *   node scripts/generate-audio.mjs --normalize-only               # Normalize loudness without API calls
 *   node scripts/generate-audio.mjs --dry-run                      # Preview file & character counts
 *
 * Reads ELEVENLABS_API_KEY from process.env or .env.local.
 * Words save to:     public/audio/<voice>/<word-slug>.mp3
 * Sentences save to: public/audio/sentences/<voice>/<word-slug>.mp3
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const MODEL_ID = "eleven_multilingual_v2";
const OUTPUT_FORMAT = "mp3_44100_128";

const PREVIOUS_TEXT = "The next word on the list is:";
const NEXT_TEXT = "That is the end of the word.";
const VOICE_SETTINGS = {
  stability: 0.9,
  similarity_boost: 0.75,
  style: 0.0,
  use_speaker_boost: false,
  speed: 0.85,
};

const SENTENCE_PREVIOUS_TEXT = "Listen to the example sentence:";
const SENTENCE_NEXT_TEXT = "Now repeat the sentence.";
const SENTENCE_VOICE_SETTINGS = {
  stability: 0.72,
  similarity_boost: 0.75,
  style: 0.0,
  speed: 0.92,
};

const LETTER_PREVIOUS_TEXT = "The next letter of the alphabet is:";
const LETTER_NEXT_TEXT = "That is the name of the letter.";
const CHANT_PREVIOUS_TEXT = "Listen to the letter sound and example word:";
const CHANT_NEXT_TEXT = "Now repeat the sound and the word.";

const PHONICS_G3_TARGET_WORDS = [
  "bat",
  "hen",
  "bug",
  "hug",
  "mug",
  "big",
  "bed",
  "bus",
  "sun",
  "ship",
];

const TARGET_MEAN_VOLUME_DB = -18.0;
const PEAK_CEILING_DB = -1.5;

const ALL_VOICES = [
  { folder: "female", voiceId: "SwtXASCuhFqoUtkQNKXA" },
  { folder: "male", voiceId: "QoTnHCdUaKqe3SXgjvRC" },
];

const cliArgs = process.argv.slice(2);
const DRY_RUN = cliArgs.includes("--dry-run");
const FORCE = cliArgs.includes("--force");
const NORMALIZE_ONLY = cliArgs.includes("--normalize-only");
const SENTENCES_MODE = cliArgs.includes("--sentences");
const PHONICS_SLICE_MODE = cliArgs.includes("--phonics-slice");

/**
 * Parses `--flag=value` or `--flag value` from CLI arguments.
 */
function parseFlagValue(args, flagName) {
  let rawValue = null;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith(`${flagName}=`)) {
      rawValue = arg.slice(flagName.length + 1);
      break;
    }
    if (arg === flagName && i + 1 < args.length) {
      rawValue = args[i + 1];
      break;
    }
  }
  return rawValue;
}

/**
 * Parses `--words=hi,pen,sit` or `--words hi,pen,sit` from CLI args.
 * Returns null if `--words` was not supplied.
 */
function parseWordsFilter(args) {
  const rawValue = parseFlagValue(args, "--words");
  if (rawValue === null) return null;

  return rawValue
    .split(",")
    .map((s) => ({ raw: s.trim(), slug: toWordAudioSlug(s) }))
    .filter((entry) => entry.raw.length > 0 && entry.slug.length > 0);
}

/**
 * Parses `--voice=female` or `--voice=male` (returns filtered VOICES array).
 */
function parseVoiceFilter(args) {
  const rawValue = parseFlagValue(args, "--voice");
  if (rawValue === null) return ALL_VOICES;

  const requested = rawValue.trim().toLowerCase();
  const matched = ALL_VOICES.filter((v) => v.folder === requested);
  if (matched.length === 0) {
    console.error(
      `Error: Unknown --voice "${rawValue}". Expected "female" or "male".`
    );
    process.exit(1);
  }
  return matched;
}

/**
 * Parses `--grade=3` / `--grade=3,4` / `--grade=all` (returns Set<number> or null).
 */
function parseGradeFilter(args) {
  const rawValue = parseFlagValue(args, "--grade");
  if (rawValue === null) return null;

  const trimmed = rawValue.trim().toLowerCase();
  if (!trimmed || trimmed === "all") return null;

  const grades = new Set();
  for (const part of trimmed.split(",")) {
    const num = Number(part.trim());
    if (Number.isInteger(num) && num >= 3 && num <= 6) {
      grades.add(num);
    } else {
      console.error(
        `Error: Invalid --grade value "${part}". Expected 3, 4, 5, 6, or all.`
      );
      process.exit(1);
    }
  }
  return grades;
}

/**
 * Converts a vocabulary word/phrase into a clean lowercase filename slug.
 * Must match `toWordAudioSlug` in `utils/speech.ts`.
 */
export function toWordAudioSlug(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Loads ELEVENLABS_API_KEY from process.env or `.env.local`.
 */
function loadApiKey() {
  if (process.env.ELEVENLABS_API_KEY?.trim()) {
    return process.env.ELEVENLABS_API_KEY.trim();
  }

  const envPath = path.join(ROOT_DIR, ".env.local");
  if (!fs.existsSync(envPath)) {
    return "";
  }

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const cleaned = line.startsWith("export ") ? line.slice(7).trim() : line;
    const eqIdx = cleaned.indexOf("=");
    if (eqIdx === -1) continue;
    const key = cleaned.slice(0, eqIdx).trim();
    if (key !== "ELEVENLABS_API_KEY") continue;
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

/**
 * Extracts all deduplicated vocabulary entries (word, slug, grade, exampleSentence) in MODU:
 * - Grade 3 core words from `data/grade3Vocab.ts` + `data/grade3Examples.ts`
 * - Grades 4–6 words from `lib/vocab-database.ts` (matching `lib/data.ts` `vocabularyData`)
 */
function collectVocabularyWords() {
  const grade3Path = path.join(ROOT_DIR, "data", "grade3Vocab.ts");
  const grade3ExamplesPath = path.join(ROOT_DIR, "data", "grade3Examples.ts");
  const dbPath = path.join(ROOT_DIR, "lib", "vocab-database.ts");

  const grade3Src = fs.readFileSync(grade3Path, "utf8");
  const grade3ExamplesSrc = fs.readFileSync(grade3ExamplesPath, "utf8");
  const dbSrc = fs.readFileSync(dbPath, "utf8");

  const g3Examples = new Map();
  for (const match of grade3ExamplesSrc.matchAll(
    /"(g3-\d+)":\s*\{\s*en:\s*"((?:[^"\\]|\\.)*)"/g
  )) {
    g3Examples.set(match[1], match[2].replace(/\\"/g, '"').trim());
  }

  const wordsBySlug = new Map();

  const registerWord = ({ rawWord, grade, exampleSentence }) => {
    const text = rawWord.trim();
    if (!text) return;
    const slug = toWordAudioSlug(text);
    if (!slug) return;
    if (!wordsBySlug.has(slug)) {
      wordsBySlug.set(slug, {
        text,
        slug,
        grade,
        exampleSentence: (exampleSentence || "").trim(),
      });
    }
  };

  // 1. Grade 3 core vocabulary (`data/grade3Vocab.ts` + `data/grade3Examples.ts`)
  for (const match of grade3Src.matchAll(
    /\{\s*id:\s*"(g3-\d+)",\s*english:\s*"((?:[^"\\]|\\.)*)"/g
  )) {
    const id = match[1];
    const word = match[2].replace(/\\"/g, '"');
    registerWord({
      rawWord: word,
      grade: 3,
      exampleSentence: g3Examples.get(id) ?? "",
    });
  }

  // 2. Grades 4–6 words from `lib/vocab-database.ts` (matches `lib/data.ts` filter)
  for (const blockMatch of dbSrc.matchAll(/\{([^{}]*)\}/g)) {
    const block = blockMatch[1];
    const wordMatch = block.match(/\bword:\s*"((?:[^"\\]|\\.)*)"/);
    const gradeMatch = block.match(/\bgrade:\s*(\d+)/);
    if (!wordMatch || !gradeMatch) continue;
    const grade = Number(gradeMatch[1]);
    if (grade === 3) continue;

    const exMatch = block.match(/\bexampleSentence:\s*"((?:[^"\\]|\\.)*)"/);
    registerWord({
      rawWord: wordMatch[1].replace(/\\"/g, '"'),
      grade,
      exampleSentence: exMatch ? exMatch[1].replace(/\\"/g, '"') : "",
    });
  }

  return Array.from(wordsBySlug.values());
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Formats the TTS prompt text so tiny words (<= 4 chars, e.g. "hi", "bye")
 * get a brief breath pause before speaking while longer words end cleanly.
 */
export function formatSpokenText(text) {
  const clean = text.trim().replace(/\.+$/, "");
  if (!clean) return "";
  return clean.length <= 4 ? `... ${clean}.` : `${clean}.`;
}

/**
 * Resolves a usable ffmpeg binary from `ffmpeg-static` or system PATH.
 */
async function resolveFfmpegPath() {
  try {
    const mod = await import("ffmpeg-static");
    const binPath = mod?.default;
    if (typeof binPath === "string" && fs.existsSync(binPath)) {
      return binPath;
    }
  } catch {
    // Fall back to system ffmpeg
  }

  try {
    const check = spawnSync("ffmpeg", ["-version"], {
      stdio: "ignore",
      windowsHide: true,
    });
    if (check.status === 0) {
      return "ffmpeg";
    }
  } catch {
    // Ignore
  }

  return null;
}

/**
 * Normalizes an MP3 clip to consistent loudness (-18.0 dB mean RMS, peak-limited to -1.5 dB)
 * using two-step volumedetect + fixed gain + alimiter so tiny ~0.6s clips stay natural.
 */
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
    return {
      normalized: false,
      reason: `volumedetect exited ${detect.status}`,
    };
  }

  const stderr = detect.stderr || "";
  const meanMatch = stderr.match(/mean_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB/);
  const maxMatch = stderr.match(/max_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB/);
  if (!meanMatch || !maxMatch) {
    return { normalized: false, reason: "missing volume metrics" };
  }

  const meanVolume = Number(meanMatch[1]);
  const maxVolume = Number(maxMatch[1]);
  if (!Number.isFinite(meanVolume) || !Number.isFinite(maxVolume)) {
    return { normalized: false, reason: "non-finite volume metrics" };
  }

  let gainDb = TARGET_MEAN_VOLUME_DB - meanVolume;
  gainDb = Math.max(-18, Math.min(18, gainDb));
  const maxAllowedGain = PEAK_CEILING_DB + 3 - maxVolume;
  if (gainDb > maxAllowedGain) {
    gainDb = maxAllowedGain;
  }

  const tmpPath = `${filePath}.norm.mp3`;
  try {
    const filterChain = `volume=${gainDb.toFixed(2)}dB,alimiter=limit=-1.5dB:attack=5:release=50`;
    const render = spawnSync(
      ffmpegPath,
      [
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        filePath,
        "-af",
        filterChain,
        "-ar",
        "44100",
        "-b:a",
        "128k",
        tmpPath,
      ],
      { encoding: "utf8", windowsHide: true }
    );

    if (
      render.status !== 0 ||
      !fs.existsSync(tmpPath) ||
      fs.statSync(tmpPath).size === 0
    ) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      return {
        normalized: false,
        reason: render.stderr?.trim() || `ffmpeg exited ${render.status}`,
      };
    }

    fs.renameSync(tmpPath, filePath);
    return {
      normalized: true,
      gainDb: Number(gainDb.toFixed(2)),
      meanBefore: meanVolume,
      maxBefore: maxVolume,
    };
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      try {
        fs.unlinkSync(tmpPath);
      } catch {}
    }
    return {
      normalized: false,
      reason: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Calls ElevenLabs TTS API for a word or example sentence with gentle retry on 429/5xx.
 */
async function synthesizeSpeech({
  apiKey,
  voiceId,
  spokenText,
  previousText,
  nextText,
  voiceSettings,
  label,
}) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId
  )}?output_format=${OUTPUT_FORMAT}`;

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
        text: spokenText,
        model_id: MODEL_ID,
        previous_text: previousText,
        next_text: nextText,
        voice_settings: voiceSettings,
      }),
    });

    if (res.ok) {
      const arrayBuf = await res.arrayBuffer();
      const buf = Buffer.from(arrayBuf);
      if (buf.length === 0) {
        throw new Error(`Received empty audio buffer for "${label}".`);
      }
      return buf;
    }

    const errText = await res.text().catch(() => "");
    const retryable = res.status === 429 || res.status >= 500;
    if (retryable && attempt < maxAttempts) {
      const waitMs = 1500 * attempt;
      console.warn(
        `  [Retry ${attempt}/${maxAttempts - 1}] HTTP ${res.status} for "${label}" — waiting ${waitMs}ms...`
      );
      await sleep(waitMs);
      continue;
    }

    throw new Error(
      `ElevenLabs API error (HTTP ${res.status}) for "${label}": ${errText.slice(0, 300)}`
    );
  }

  throw new Error(`Failed to synthesize "${label}" after retries.`);
}

function getOutputDir(voiceFolder) {
  return SENTENCES_MODE
    ? path.join(ROOT_DIR, "public", "audio", "sentences", voiceFolder)
    : path.join(ROOT_DIR, "public", "audio", voiceFolder);
}

/**
 * Builds the 62-item vertical-slice phonics list per voice (read-only from app files):
 * - 26 A–Z letter names (`public/audio/phonics/letters/<voice>/<slug>.mp3`)
 * - 26 A–Z phonics chants (`public/audio/phonics/chants/<voice>/<slug>.mp3`)
 * - 10 missing Grade 3 curriculum words (`public/audio/<voice>/<word-slug>.mp3`)
 */
function collectPhonicsVerticalSlice() {
  const phonicsModulePath = path.join(
    ROOT_DIR,
    "components",
    "PhonicsModule.tsx"
  );
  const curriculumPath = path.join(
    ROOT_DIR,
    "data",
    "gradePhonicsCurriculum.ts"
  );

  const phonicsModuleSrc = fs.readFileSync(phonicsModulePath, "utf8");
  const curriculumSrc = fs.readFileSync(curriculumPath, "utf8");

  const tasks = [];
  const chantsByLetter = new Map();

  for (const match of phonicsModuleSrc.matchAll(
    /([A-Z]):\s*\{[^}]*chantTts:\s*"([^"]+)"/g
  )) {
    chantsByLetter.set(match[1], match[2].trim());
  }

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  if (chantsByLetter.size !== 26) {
    throw new Error(
      `Expected 26 alphabet chants in PhonicsModule.tsx, found ${chantsByLetter.size}.`
    );
  }

  for (const letter of letters) {
    const slug = letter.toLowerCase();
    tasks.push({
      kind: "letter",
      slug,
      spokenText: formatSpokenText(letter.toUpperCase()),
      previousText: LETTER_PREVIOUS_TEXT,
      nextText: LETTER_NEXT_TEXT,
      voiceSettings: VOICE_SETTINGS,
      label: `letter ${letter}`,
      getOutDir: (voiceFolder) =>
        path.join(ROOT_DIR, "public", "audio", "phonics", "letters", voiceFolder),
    });
  }

  for (const letter of letters) {
    const slug = letter.toLowerCase();
    const chantTts = chantsByLetter.get(letter);
    tasks.push({
      kind: "chant",
      slug,
      spokenText: formatSpokenText(chantTts),
      previousText: CHANT_PREVIOUS_TEXT,
      nextText: CHANT_NEXT_TEXT,
      voiceSettings: VOICE_SETTINGS,
      label: `chant ${letter} (${chantTts})`,
      getOutDir: (voiceFolder) =>
        path.join(ROOT_DIR, "public", "audio", "phonics", "chants", voiceFolder),
    });
  }

  const g3WordsPresent = new Set();
  for (const m of curriculumSrc.matchAll(/\{\s*word:\s*"([^"]+)"/g)) {
    g3WordsPresent.add(m[1].trim().toLowerCase());
  }

  for (const word of PHONICS_G3_TARGET_WORDS) {
    if (!g3WordsPresent.has(word.toLowerCase())) {
      throw new Error(
        `Target Grade 3 phonics word "${word}" not found in data/gradePhonicsCurriculum.ts.`
      );
    }
    const slug = toWordAudioSlug(word);
    tasks.push({
      kind: "g3-word",
      slug,
      spokenText: formatSpokenText(word),
      previousText: PREVIOUS_TEXT,
      nextText: NEXT_TEXT,
      voiceSettings: VOICE_SETTINGS,
      label: `g3 word "${word}"`,
      getOutDir: (voiceFolder) =>
        path.join(ROOT_DIR, "public", "audio", voiceFolder),
    });
  }

  return tasks;
}

function getSpokenPayload(entry) {
  if (SENTENCES_MODE) {
    return {
      spokenText: entry.exampleSentence.trim(),
      previousText: SENTENCE_PREVIOUS_TEXT,
      nextText: SENTENCE_NEXT_TEXT,
      voiceSettings: SENTENCE_VOICE_SETTINGS,
      label: `${entry.slug} ("${entry.exampleSentence.trim()}")`,
    };
  }
  return {
    spokenText: formatSpokenText(entry.text),
    previousText: PREVIOUS_TEXT,
    nextText: NEXT_TEXT,
    voiceSettings: VOICE_SETTINGS,
    label: entry.text,
  };
}

async function runPhonicsSliceMode(selectedVoices, ffmpegPath) {
  const tasks = collectPhonicsVerticalSlice();
  const shouldOverwrite = FORCE;
  const modeLabel = NORMALIZE_ONLY
    ? "normalize-only"
    : FORCE
      ? "force-overwrite"
      : "skip-existing";

  console.log(
    `Selected phonics vertical slice: ${tasks.length} items per voice (26 A-Z letters + 26 A-Z chants + ${PHONICS_G3_TARGET_WORDS.length} G3 words) | model: ${MODEL_ID} | voices: ${selectedVoices.map((v) => v.folder).join("+")} | mode: ${modeLabel}.`
  );
  console.log(
    `Loudness normalization: ${ffmpegPath ? `enabled (${ffmpegPath})` : "WARNING: ffmpeg not found — skipping normalization"}`
  );

  if (DRY_RUN) {
    let existingSkipCount = 0;
    let toProcessCount = 0;
    let estimatedChars = 0;
    for (const voice of selectedVoices) {
      for (const task of tasks) {
        const outFile = path.join(task.getOutDir(voice.folder), `${task.slug}.mp3`);
        const exists = fs.existsSync(outFile) && fs.statSync(outFile).size > 0;
        if (NORMALIZE_ONLY) {
          if (exists) toProcessCount++;
          else existingSkipCount++;
        } else if (!shouldOverwrite && exists) {
          existingSkipCount++;
        } else {
          toProcessCount++;
          estimatedChars += task.spokenText.length;
        }
      }
    }
    console.log(
      `[Dry Run] Total files: ${tasks.length * selectedVoices.length} | Skipped: ${existingSkipCount} | To process: ${toProcessCount} | Estimated characters: ${estimatedChars}`
    );
    return;
  }

  if (NORMALIZE_ONLY) {
    if (!ffmpegPath) {
      console.error("Error: Cannot run --normalize-only without ffmpeg.");
      process.exit(1);
    }
    let normalized = 0;
    let missing = 0;
    let failed = 0;
    for (const voice of selectedVoices) {
      for (const task of tasks) {
        const outPath = path.join(task.getOutDir(voice.folder), `${task.slug}.mp3`);
        if (!fs.existsSync(outPath) || fs.statSync(outPath).size === 0) {
          missing++;
          continue;
        }
        const norm = normalizeMp3Loudness(ffmpegPath, outPath);
        if (norm.normalized) {
          normalized++;
        } else {
          failed++;
          console.error(
            `FAILED normalizing ${path.relative(ROOT_DIR, outPath)}: ${norm.reason}`
          );
        }
      }
    }
    console.log(
      `\nNormalize-only done! Normalized: ${normalized} | Missing: ${missing} | Failed: ${failed}`
    );
    if (failed > 0) process.exitCode = 1;
    return;
  }

  const apiKey = loadApiKey();
  if (!apiKey) {
    console.error(
      "Error: ELEVENLABS_API_KEY not found in process.env or .env.local."
    );
    process.exit(1);
  }

  let generated = 0;
  let normalized = 0;
  let skipped = 0;
  let failed = 0;
  let charactersSent = 0;
  const totalTasks = tasks.length * selectedVoices.length;
  let completed = 0;

  for (const voice of selectedVoices) {
    console.log(
      `\n=== Generating ${voice.folder} phonics vertical slice (${voice.voiceId}) ===`
    );

    for (const task of tasks) {
      completed++;
      const outDir = task.getOutDir(voice.folder);
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, `${task.slug}.mp3`);

      if (
        !shouldOverwrite &&
        fs.existsSync(outPath) &&
        fs.statSync(outPath).size > 0
      ) {
        skipped++;
        continue;
      }

      try {
        const mp3Buffer = await synthesizeSpeech({
          apiKey,
          voiceId: voice.voiceId,
          spokenText: task.spokenText,
          previousText: task.previousText,
          nextText: task.nextText,
          voiceSettings: task.voiceSettings,
          label: task.label,
        });
        charactersSent += task.spokenText.length;
        fs.writeFileSync(outPath, mp3Buffer);
        generated++;

        let normSuffix = "";
        if (ffmpegPath) {
          const norm = normalizeMp3Loudness(ffmpegPath, outPath);
          if (norm.normalized) {
            normalized++;
            const finalBytes = fs.statSync(outPath).size;
            normSuffix = ` [norm ${norm.meanBefore.toFixed(1)}dB -> ${TARGET_MEAN_VOLUME_DB}dB (${norm.gainDb >= 0 ? "+" : ""}${norm.gainDb}dB), ${finalBytes} bytes]`;
          } else {
            normSuffix = ` [norm skipped: ${norm.reason}]`;
          }
        }

        console.log(
          `[${completed}/${totalTasks}] Saved ${path.relative(ROOT_DIR, outPath)} (${mp3Buffer.length} bytes, ${task.spokenText.length} chars)${normSuffix}`
        );
        await sleep(120);
      } catch (err) {
        failed++;
        console.error(
          `[${completed}/${totalTasks}] FAILED ${path.relative(ROOT_DIR, outPath)}:`,
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  console.log(
    `\nDone! Generated: ${generated} | Normalized: ${normalized} | Skipped (already existed): ${skipped} | Failed: ${failed} | Characters sent: ${charactersSent}`
  );
  if (failed > 0) {
    process.exitCode = 1;
  }
}

async function main() {
  const selectedVoices = parseVoiceFilter(cliArgs);
  const ffmpegPath = await resolveFfmpegPath();

  if (PHONICS_SLICE_MODE) {
    await runPhonicsSliceMode(selectedVoices, ffmpegPath);
    return;
  }

  const allEntries = collectVocabularyWords();
  const wordsFilter = parseWordsFilter(cliArgs);
  const gradeFilter = parseGradeFilter(cliArgs);

  let items = allEntries;

  if (SENTENCES_MODE) {
    items = items.filter((w) => w.exampleSentence.length > 0);
  }

  if (gradeFilter !== null) {
    items = items.filter((w) => gradeFilter.has(w.grade));
  }

  if (wordsFilter !== null) {
    const targetSlugs = new Set(wordsFilter.map((w) => w.slug));
    const availableSlugs = new Set(items.map((w) => w.slug));

    for (const entry of wordsFilter) {
      if (!availableSlugs.has(entry.slug)) {
        console.warn(
          `Warning: "${entry.raw}" (slug "${entry.slug}") was not found in the selected dataset.`
        );
      }
    }

    items = items.filter((w) => targetSlugs.has(w.slug));
  }

  if (items.length === 0) {
    console.error("Error: No matching vocabulary entries found to process.");
    process.exit(1);
  }

  // Explicit --words targets or --force will overwrite existing MP3 files
  const shouldOverwrite = FORCE || wordsFilter !== null;
  const modeLabel = NORMALIZE_ONLY
    ? "normalize-only"
    : FORCE
      ? "force-overwrite"
      : wordsFilter !== null
        ? "targeted-overwrite"
        : "skip-existing";

  console.log(
    `Selected ${items.length} ${SENTENCES_MODE ? "example sentence(s)" : "vocabulary word(s)"} out of ${allEntries.length} total (model: ${MODEL_ID}, voices: ${selectedVoices.map((v) => v.folder).join("+")}, mode: ${modeLabel}).`
  );
  console.log(
    `Output target: ${SENTENCES_MODE ? "public/audio/sentences/<voice>/<word-slug>.mp3" : "public/audio/<voice>/<word-slug>.mp3"}`
  );
  console.log(
    `Loudness normalization: ${ffmpegPath ? `enabled (${ffmpegPath})` : "WARNING: ffmpeg not found — skipping normalization"}`
  );

  if (SENTENCES_MODE) {
    const sampleSentences = items
      .slice(0, 4)
      .map((w) => `${w.slug}.mp3 -> "${w.exampleSentence}"`);
    console.log(`Sample sentence prompts: ${sampleSentences.join(" | ")}`);
  } else {
    const shortSamples = items
      .filter((w) => w.text.trim().length <= 4)
      .slice(0, 6)
      .map((w) => `"${w.text}" -> "${formatSpokenText(w.text)}"`);
    if (shortSamples.length > 0) {
      console.log(`Sample short-word prompts: ${shortSamples.join(", ")}`);
    }
  }

  if (DRY_RUN) {
    let existingSkipCount = 0;
    let toProcessCount = 0;
    let estimatedChars = 0;
    for (const voice of selectedVoices) {
      const outDir = getOutputDir(voice.folder);
      for (const entry of items) {
        const outFile = path.join(outDir, `${entry.slug}.mp3`);
        const exists = fs.existsSync(outFile) && fs.statSync(outFile).size > 0;
        if (NORMALIZE_ONLY) {
          if (exists) toProcessCount++;
          else existingSkipCount++;
        } else if (!shouldOverwrite && exists) {
          existingSkipCount++;
        } else {
          toProcessCount++;
          estimatedChars += getSpokenPayload(entry).spokenText.length;
        }
      }
    }
    console.log(
      `[Dry Run] Total files: ${items.length * selectedVoices.length} | Skipped: ${existingSkipCount} | To process: ${toProcessCount} | Estimated characters: ${estimatedChars}`
    );
    return;
  }

  if (NORMALIZE_ONLY) {
    if (!ffmpegPath) {
      console.error("Error: Cannot run --normalize-only without ffmpeg.");
      process.exit(1);
    }
    let normalized = 0;
    let missing = 0;
    let failed = 0;
    for (const voice of selectedVoices) {
      const outDir = getOutputDir(voice.folder);
      for (const entry of items) {
        const outPath = path.join(outDir, `${entry.slug}.mp3`);
        if (!fs.existsSync(outPath) || fs.statSync(outPath).size === 0) {
          missing++;
          continue;
        }
        const norm = normalizeMp3Loudness(ffmpegPath, outPath);
        if (norm.normalized) {
          normalized++;
        } else {
          failed++;
          console.error(
            `FAILED normalizing ${voice.folder}/${entry.slug}.mp3: ${norm.reason}`
          );
        }
      }
    }
    console.log(
      `\nNormalize-only done! Normalized: ${normalized} | Missing: ${missing} | Failed: ${failed}`
    );
    if (failed > 0) process.exitCode = 1;
    return;
  }

  const apiKey = loadApiKey();
  if (!apiKey) {
    console.error(
      "Error: ELEVENLABS_API_KEY not found in process.env or .env.local."
    );
    process.exit(1);
  }

  let generated = 0;
  let normalized = 0;
  let skipped = 0;
  let failed = 0;
  let charactersSent = 0;
  const totalTasks = items.length * selectedVoices.length;
  let completed = 0;

  for (const voice of selectedVoices) {
    const outDir = getOutputDir(voice.folder);
    fs.mkdirSync(outDir, { recursive: true });
    console.log(
      `\n=== Generating ${voice.folder} ${SENTENCES_MODE ? "sentences" : "words"} (${voice.voiceId}) -> ${path.relative(ROOT_DIR, outDir)}/ ===`
    );

    for (const entry of items) {
      completed++;
      const outPath = path.join(outDir, `${entry.slug}.mp3`);

      // Skip already-generated non-empty files unless --force or --words is active
      if (
        !shouldOverwrite &&
        fs.existsSync(outPath) &&
        fs.statSync(outPath).size > 0
      ) {
        skipped++;
        continue;
      }

      const payload = getSpokenPayload(entry);

      try {
        const mp3Buffer = await synthesizeSpeech({
          apiKey,
          voiceId: voice.voiceId,
          ...payload,
        });
        charactersSent += payload.spokenText.length;
        fs.writeFileSync(outPath, mp3Buffer);
        generated++;

        let normSuffix = "";
        if (ffmpegPath) {
          const norm = normalizeMp3Loudness(ffmpegPath, outPath);
          if (norm.normalized) {
            normalized++;
            const finalBytes = fs.statSync(outPath).size;
            normSuffix = ` [norm ${norm.meanBefore.toFixed(1)}dB -> ${TARGET_MEAN_VOLUME_DB}dB (${norm.gainDb >= 0 ? "+" : ""}${norm.gainDb}dB), ${finalBytes} bytes]`;
          } else {
            normSuffix = ` [norm skipped: ${norm.reason}]`;
          }
        }

        console.log(
          `[${completed}/${totalTasks}] Saved ${voice.folder}/${entry.slug}.mp3 (${mp3Buffer.length} bytes, ${payload.spokenText.length} chars)${normSuffix}`
        );
        await sleep(120);
      } catch (err) {
        failed++;
        console.error(
          `[${completed}/${totalTasks}] FAILED ${voice.folder}/${entry.slug}.mp3:`,
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  console.log(
    `\nDone! Generated: ${generated} | Normalized: ${normalized} | Skipped (already existed): ${skipped} | Failed: ${failed} | Characters sent: ${charactersSent}`
  );
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
