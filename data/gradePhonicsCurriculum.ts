import { Grade } from "@/lib/types";

export interface PhonicsWordExample {
  word: string;
  /** Segmented chunks for EFL Onset-Rime / Syllable / Morpheme blending (e.g. ["c", "at"] or ["rab", "bit"]) */
  chunks: string[];
  /** Index of the chunk that highlights the target pattern */
  highlightIndex: number;
  meaningKo: string;
  /** Friendly Korean pronunciation guide for EFL learners (no complex IPA) */
  pronunciationKo: string;
  emoji: string;
  /** Slow, clear audio chant for listening-first scaffolding */
  ttsChant: string;
}

export interface PhonicsRuleCard {
  id: string;
  grade: Grade;
  categoryKey: string;
  /** Grapheme / Word Family / Morpheme pattern displayed on the card (e.g. "-at", "sh", "ai", "un-") */
  pattern: string;
  /** Friendly Korean sound or meaning cue (e.g. "소리가 '-애트'로 끝나요") */
  soundCueKo: string;
  soundCueEn: string;
  titleKo: string;
  titleEn: string;
  ruleKo: string;
  ruleEn: string;
  examples: PhonicsWordExample[];
}

export interface PhonicsCategoryMeta {
  key: string;
  labelKo: string;
  labelBilingual: string;
  labelEn: string;
  emoji: string;
}

export interface GradePhonicsTheme {
  grade: Grade;
  curriculumStandardTag: string;
  badgeTitleKo: string;
  badgeTitleBilingual: string;
  badgeTitleEn: string;
  subtitleKo: string;
  subtitleBilingual: string;
  subtitleEn: string;
  headerBg: string;
  pillActive: string;
  pillInactive: string;
  cardBorder: string;
  cardAccentBg: string;
  cardAccentText: string;
  chunkHighlightBg: string;
  ctaBtnBg: string;
}

export const GRADE_PHONICS_THEMES: Record<Grade, GradePhonicsTheme> = {
  // 3rd Grade: Soft Pastel Red / Coral — 2022 Revised Curriculum [4영03-01], [4영03-02], [4영04-02]
  3: {
    grade: 3,
    curriculumStandardTag: "2022 개정 [4영03-02] 소리와 철자의 관계를 이해하며 쉽고 간단한 단어 읽기·쓰기",
    badgeTitleKo: "3학년 파닉스: 소리 듣고 단어 가족(-at, -en, -ug) 읽기",
    badgeTitleBilingual: "Grade 3 EFL Phonics · 단어 가족 & 첫소리 자음·모음",
    badgeTitleEn: "Grade 3 EFL Phonics: Word Families & Basic Sounds",
    subtitleKo:
      "원어민 소리를 먼저 듣고, 첫소리(c)와 끝소리 가족(-at)을 합쳐 쉽고 재미있게 단어를 읽어봐요!",
    subtitleBilingual:
      "Listen first! Combine onset + rime (-at, -en, -ug) and simple sounds to read easy words.",
    subtitleEn:
      "Listen first and blend high-frequency word families (-at, -en, -ug), short vowels, and simple digraphs.",
    headerBg:
      "bg-gradient-to-r from-rose-100/95 via-red-50/95 to-orange-100/90 border-rose-300/90 text-rose-950",
    pillActive:
      "bg-gradient-to-r from-rose-300 via-red-200 to-orange-200 text-rose-950 border-rose-400 shadow-xs",
    pillInactive:
      "bg-rose-50/80 text-rose-900 border-rose-200 hover:bg-rose-100/80",
    cardBorder: "border-rose-200/90 hover:border-rose-400",
    cardAccentBg: "bg-rose-100/90 border-rose-200",
    cardAccentText: "text-rose-900",
    chunkHighlightBg: "bg-rose-500 text-white",
    ctaBtnBg:
      "bg-gradient-to-r from-rose-400 to-orange-400 hover:from-rose-500 hover:to-orange-500 text-white",
  },
  // 4th Grade: Soft Pastel Yellow — Vowel-Consonant Patterns & Blending Connected to Meaning
  4: {
    grade: 4,
    curriculumStandardTag: "2022 개정 초등 4학년 · 모음 규칙과 소리를 연결해 교과서 핵심 단어 읽기",
    badgeTitleKo: "4학년 파닉스: 마법의 e · 모음 짝꿍(ai, ee, oa) · r모음",
    badgeTitleBilingual: "Grade 4 EFL Phonics · 마법의 e & 모음 짝꿍 블렌딩",
    badgeTitleEn: "Grade 4 EFL Phonics: Magic 'e', Vowel Teams & R-Vowels",
    subtitleKo:
      "원어민 발음을 듣고 마법의 e(cake, bike)와 모음 짝꿍(rain, tree, boat) 소리를 뜻과 함께 연결해요!",
    subtitleBilingual:
      "Connect spoken sounds to print with Magic 'e', vowel teams (ai, ee, oa), and r-controlled vowels!",
    subtitleEn:
      "Listen and connect vowel teams (ai, ee, oa), Magic 'e', and r-vowels (ar, er) directly to word meanings.",
    headerBg:
      "bg-gradient-to-r from-amber-100/95 via-yellow-50/95 to-amber-100/90 border-amber-300/90 text-amber-950",
    pillActive:
      "bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-200 text-amber-950 border-amber-400 shadow-xs",
    pillInactive:
      "bg-amber-50/80 text-amber-900 border-amber-200 hover:bg-amber-100/80",
    cardBorder: "border-amber-200/90 hover:border-amber-400",
    cardAccentBg: "bg-amber-100/90 border-amber-200",
    cardAccentText: "text-amber-900",
    chunkHighlightBg: "bg-amber-500 text-white",
    ctaBtnBg:
      "bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white",
  },
  // 5th Grade: Soft Pastel Green — Multisyllabic Chunking, Silent Letters & Schwa
  5: {
    grade: 5,
    curriculumStandardTag: "2022 개정 초등 5학년 · 긴 교과서 단어를 음절 단위로 끊어 읽고 철자 익히기",
    badgeTitleKo: "5학년 파닉스: 두 박자 음절 쪼개기 · 숨은 글자(묵음) · 약한 모음",
    badgeTitleBilingual: "Grade 5 EFL Phonics · 음절 끊어 읽기 & 묵음 규칙",
    badgeTitleEn: "Grade 5 EFL Phonics: Syllable Chunking, Silent Letters & Schwa",
    subtitleKo:
      "길어진 5학년 교과서 단어도 걱정 없어요! 박자대로 끊어 읽고(rab·bit, ti·ger) 묵음(kn, wr)을 찾아봐요!",
    subtitleBilingual:
      "Break longer textbook words into easy syllable chunks (rab·bit, pic·nic) and spot silent letters!",
    subtitleEn:
      "Decode longer elementary words with VC/CV syllable chunking, silent letter patterns (kn, wr), and schwa.",
    headerBg:
      "bg-gradient-to-r from-emerald-100/95 via-teal-50/95 to-lime-100/90 border-emerald-300/90 text-emerald-950",
    pillActive:
      "bg-gradient-to-r from-emerald-300 via-teal-200 to-lime-200 text-emerald-950 border-emerald-400 shadow-xs",
    pillInactive:
      "bg-emerald-50/80 text-emerald-900 border-emerald-200 hover:bg-emerald-100/80",
    cardBorder: "border-emerald-200/90 hover:border-emerald-400",
    cardAccentBg: "bg-emerald-100/90 border-emerald-200",
    cardAccentText: "text-emerald-900",
    chunkHighlightBg: "bg-emerald-600 text-white",
    ctaBtnBg:
      "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white",
  },
  // 6th Grade: Soft Pastel Blue — Accessible EFL Morphology, Affixes & Everyday Roots
  6: {
    grade: 6,
    curriculumStandardTag: "2022 개정 초등 6학년 · 앞뒤 말(접두사·접미사)과 쉬운 어근으로 어휘력 넓히기",
    badgeTitleKo: "6학년 단어 조각: 뜻을 더하는 앞·뒤 조각(un-, -er, -ful)과 쉬운 어근",
    badgeTitleBilingual: "6th Grade Word Parts · 접두사 · 접미사 · 생활 어근",
    badgeTitleEn: "6th Grade Word Parts: un-, re-, -er, -ful & Word Roots",
    subtitleKo:
      "아는 단어 앞뒤에 작은 조각(un+happy, teach+er, help+ful)을 붙여 중학교 영단어까지 쉽게 넓혀봐요!",
    subtitleBilingual:
      "Build new words by combining familiar words with word parts like un-, re-, -er & -ful!",
    subtitleEn:
      "Build new English words using helpful word parts like un-, re-, -er, -ful, and everyday roots!",
    headerBg:
      "bg-gradient-to-r from-sky-100/95 via-blue-50/95 to-indigo-100/90 border-sky-300/90 text-sky-950",
    pillActive:
      "bg-gradient-to-r from-sky-300 via-blue-200 to-indigo-200 text-sky-950 border-sky-400 shadow-xs",
    pillInactive:
      "bg-sky-50/80 text-sky-900 border-sky-200 hover:bg-sky-100/80",
    cardBorder: "border-sky-200/90 hover:border-sky-400",
    cardAccentBg: "bg-sky-100/90 border-sky-200",
    cardAccentText: "text-sky-900",
    chunkHighlightBg: "bg-sky-600 text-white",
    ctaBtnBg:
      "bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white",
  },
};

export const GRADE_PHONICS_CATEGORIES: Record<Grade, PhonicsCategoryMeta[]> = {
  3: [
    {
      key: "all",
      labelKo: "전체 보기",
      labelBilingual: "All · 전체",
      labelEn: "All Units",
      emoji: "🌈",
    },
    {
      key: "word-families",
      labelKo: "단어 가족 (-at, -en, -ug)",
      labelBilingual: "Word Families · 단어 가족",
      labelEn: "Word Families (-at, -en, -ug)",
      emoji: "🏠",
    },
    {
      key: "short-vowels",
      labelKo: "짧은 모음 (a, e, i, o, u)",
      labelBilingual: "Short Vowels · 짧은 모음",
      labelEn: "Short Vowels",
      emoji: "🍎",
    },
    {
      key: "consonants",
      labelKo: "첫소리 자음 (b/p, m/s)",
      labelBilingual: "Consonants · 첫소리 자음",
      labelEn: "Initial Consonants",
      emoji: "🎈",
    },
    {
      key: "digraphs",
      labelKo: "두 글자 짝꿍 (sh, ch)",
      labelBilingual: "Digraphs · 두 글자 짝꿍 (sh, ch)",
      labelEn: "Simple Digraphs (sh, ch)",
      emoji: "🚢",
    },
  ],
  4: [
    {
      key: "all",
      labelKo: "전체 보기",
      labelBilingual: "All · 전체",
      labelEn: "All Units",
      emoji: "🌈",
    },
    {
      key: "magic-e",
      labelKo: "마법의 e (a_e, i_e, o_e)",
      labelBilingual: "Magic 'e' · 마법의 e",
      labelEn: "Magic 'e' Patterns",
      emoji: "🪄",
    },
    {
      key: "vowel-teams",
      labelKo: "모음 짝꿍 (ai, ee, oa, oo)",
      labelBilingual: "Vowel Teams · 모음 짝꿍",
      labelEn: "Vowel Teams (ai, ee, oa)",
      emoji: "⛵",
    },
    {
      key: "r-vowels",
      labelKo: "r과 만난 모음 (ar, er, or)",
      labelBilingual: "R-Vowels · r모음 (ar, er)",
      labelEn: "R-Controlled Vowels (ar, er)",
      emoji: "🌟",
    },
    {
      key: "blends",
      labelKo: "자음 이어 읽기 (bl, cl, st)",
      labelBilingual: "Blends · 자음 이어 읽기",
      labelEn: "Consonant Blends (bl, st)",
      emoji: "🧩",
    },
  ],
  5: [
    {
      key: "all",
      labelKo: "전체 보기",
      labelBilingual: "All · 전체",
      labelEn: "All Units",
      emoji: "🌈",
    },
    {
      key: "syllables",
      labelKo: "음절 끊어 읽기 (VC/CV)",
      labelBilingual: "Syllables · 음절 끊어 읽기",
      labelEn: "Syllable Chunking (VC/CV)",
      emoji: "✂️",
    },
    {
      key: "silent-letters",
      labelKo: "숨은 글자 묵음 (kn, wr, gh)",
      labelBilingual: "Silent Letters · 숨은 묵음",
      labelEn: "Silent Letter Chunks (kn, wr)",
      emoji: "🤫",
    },
    {
      key: "schwa",
      labelKo: "힘 뺀 '어' 소리 (슈와)",
      labelBilingual: "Schwa · 힘 뺀 '어' 모음",
      labelEn: "Unstressed Schwa Vowel",
      emoji: "🍌",
    },
    {
      key: "endings",
      labelKo: "단어 끝 조각 (-tion, -ture, -le)",
      labelBilingual: "Word Endings · 끝 조각",
      labelEn: "Common Endings (-tion, -le)",
      emoji: "🚉",
    },
  ],
  6: [
    {
      key: "all",
      labelKo: "전체 보기",
      labelBilingual: "All · 전체",
      labelEn: "All Units",
      emoji: "🌈",
    },
    {
      key: "prefixes",
      labelKo: "앞에 붙는 말 (un-, re-, dis-)",
      labelBilingual: "Prefixes · 앞 조각 (un-, re-)",
      labelEn: "Prefixes (un-, re-, dis-)",
      emoji: "🔑",
    },
    {
      key: "suffixes",
      labelKo: "뒤에 붙는 말 (-er, -ful, -less)",
      labelBilingual: "Suffixes · 뒤 조각 (-er, -ful)",
      labelEn: "Suffixes (-er, -ful, -less)",
      emoji: "🎁",
    },
    {
      key: "roots",
      labelKo: "생활 속 쉬운 어근 (port, phone, sub)",
      labelBilingual: "Everyday Roots · 쉬운 어근",
      labelEn: "Everyday Roots (port, phone)",
      emoji: "✈️",
    },
    {
      key: "compound",
      labelKo: "단어 + 단어 합치기 (중학 마중물)",
      labelBilingual: "Compound & Bridge · 합성어",
      labelEn: "Compound & Bridge Words",
      emoji: "🏫",
    },
  ],
};

export const GRADE_PHONICS_RULES: PhonicsRuleCard[] = [
  // ═════════════════════════════════════════════════════════════════
  // GRADE 3: 2022 REVISED CURRICULUM — ONSET-RIME WORD FAMILIES,
  // SHORT VOWELS, INITIAL CONSONANTS & SIMPLE DIGRAPHS
  // ═════════════════════════════════════════════════════════════════
  {
    id: "g3-family-at",
    grade: 3,
    categoryKey: "word-families",
    pattern: "-at 가족",
    soundCueKo: "끝소리가 모두 '-애트(at)'로 같아요!",
    soundCueEn: "Rime family '-at' (애트)",
    titleKo: "-at 단어 가족 (c+at, h+at, b+at)",
    titleEn: "Onset-Rime '-at' Word Family",
    ruleKo: "첫소리 글자(c, h, b)만 바꾸고 뒤에 '-at(애트)'를 붙이면 줄줄이 읽을 수 있어요!",
    ruleEn: "Keep the ending '-at' and swap the first letter (c, h, b) to read three words easily!",
    examples: [
      { word: "cat", chunks: ["c", "at"], highlightIndex: 1, meaningKo: "고양이", pronunciationKo: "크 + 애트 = 캣", emoji: "🐱", ttsChant: "c, at, cat" },
      { word: "hat", chunks: ["h", "at"], highlightIndex: 1, meaningKo: "모자", pronunciationKo: "흐 + 애트 = 햇", emoji: "👒", ttsChant: "h, at, hat" },
      { word: "bat", chunks: ["b", "at"], highlightIndex: 1, meaningKo: "야구 방망이", pronunciationKo: "브 + 애트 = 뱃", emoji: "🏏", ttsChant: "b, at, bat" },
    ],
  },
  {
    id: "g3-family-en",
    grade: 3,
    categoryKey: "word-families",
    pattern: "-en 가족",
    soundCueKo: "끝소리가 모두 '-엔(en)'으로 같아요!",
    soundCueEn: "Rime family '-en' (엔)",
    titleKo: "-en 단어 가족 (p+en, t+en, h+en)",
    titleEn: "Onset-Rime '-en' Word Family",
    ruleKo: "첫소리(p, t, h) 뒤에 '-en(엔)'을 붙여 펜(pen), 숫자 10(ten), 암탉(hen)을 읽어봐요!",
    ruleEn: "Blend the starting sound with '-en' to read pen, ten, and hen!",
    examples: [
      { word: "pen", chunks: ["p", "en"], highlightIndex: 1, meaningKo: "펜(볼펜)", pronunciationKo: "프 + 엔 = 펜", emoji: "🖊️", ttsChant: "p, en, pen" },
      { word: "ten", chunks: ["t", "en"], highlightIndex: 1, meaningKo: "숫자 10(열)", pronunciationKo: "트 + 엔 = 텐", emoji: "🔟", ttsChant: "t, en, ten" },
      { word: "hen", chunks: ["h", "en"], highlightIndex: 1, meaningKo: "암탉", pronunciationKo: "흐 + 엔 = 헨", emoji: "🐔", ttsChant: "h, en, hen" },
    ],
  },
  {
    id: "g3-family-ug",
    grade: 3,
    categoryKey: "word-families",
    pattern: "-ug 가족",
    soundCueKo: "끝소리가 모두 '-어그(ug)'로 같아요!",
    soundCueEn: "Rime family '-ug' (어그)",
    titleKo: "-ug 단어 가족 (b+ug, h+ug, m+ug)",
    titleEn: "Onset-Rime '-ug' Word Family",
    ruleKo: "u는 힘을 빼고 '어' 소리가 나요! 첫소리와 '-ug(어그)'를 합쳐 읽어볼까요?",
    ruleEn: "Combine the first letter with '-ug' (어그) to read bug, hug, and mug!",
    examples: [
      { word: "bug", chunks: ["b", "ug"], highlightIndex: 1, meaningKo: "벌레", pronunciationKo: "브 + 어그 = 버그", emoji: "🐞", ttsChant: "b, ug, bug" },
      { word: "hug", chunks: ["h", "ug"], highlightIndex: 1, meaningKo: "꼭 안아주다", pronunciationKo: "흐 + 어그 = 허그", emoji: "🤗", ttsChant: "h, ug, hug" },
      { word: "mug", chunks: ["m", "ug"], highlightIndex: 1, meaningKo: "손잡이 컵", pronunciationKo: "므 + 어그 = 머그", emoji: "☕", ttsChant: "m, ug, mug" },
    ],
  },
  {
    id: "g3-family-ig-og",
    grade: 3,
    categoryKey: "word-families",
    pattern: "-ig · -og 가족",
    soundCueKo: "'-이그(ig)'와 '-오그(og)' 끝소리 가족!",
    soundCueEn: "Rime families '-ig' & '-og'",
    titleKo: "-ig · -og 단어 가족 (pig, big, dog)",
    titleEn: "Onset-Rime '-ig' & '-og' Families",
    ruleKo: "3학년 교과서에 꼭 나오는 돼지(pig), 큰(big), 강아지(dog)를 조각내어 읽어봐요!",
    ruleEn: "Blend onset + rime to read everyday Grade 3 words: pig, big, and dog!",
    examples: [
      { word: "pig", chunks: ["p", "ig"], highlightIndex: 1, meaningKo: "돼지", pronunciationKo: "프 + 이그 = 피그", emoji: "🐷", ttsChant: "p, ig, pig" },
      { word: "big", chunks: ["b", "ig"], highlightIndex: 1, meaningKo: "큰", pronunciationKo: "브 + 이그 = 비그", emoji: "🐘", ttsChant: "b, ig, big" },
      { word: "dog", chunks: ["d", "og"], highlightIndex: 1, meaningKo: "강아지", pronunciationKo: "드 + 오그 = 도그", emoji: "🐶", ttsChant: "d, og, dog" },
    ],
  },
  {
    id: "g3-short-vowels-basic",
    grade: 3,
    categoryKey: "short-vowels",
    pattern: "a · e · i · o · u",
    soundCueKo: "애(a) · 에(e) · 이(i) · 오(o) · 어(u)",
    soundCueEn: "5 Basic Short Vowel Sounds",
    titleKo: "짧고 경쾌한 모음 5총사",
    titleEn: "5 Short Vowel Everyday Words",
    ruleKo: "단어 한가운데에 들어간 모음 a, e, o, u의 짧은 소리를 귀 기울여 들어보세요!",
    ruleEn: "Listen to the short vowel sound right in the middle of each 3-letter word!",
    examples: [
      { word: "bag", chunks: ["b", "a", "g"], highlightIndex: 1, meaningKo: "가방", pronunciationKo: "브 + 애 + 그 = 백", emoji: "🎒", ttsChant: "b, a, g, bag" },
      { word: "bed", chunks: ["b", "e", "d"], highlightIndex: 1, meaningKo: "침대", pronunciationKo: "브 + 에 + 드 = 베드", emoji: "🛏️", ttsChant: "b, e, d, bed" },
      { word: "bus", chunks: ["b", "u", "s"], highlightIndex: 1, meaningKo: "버스", pronunciationKo: "브 + 어 + 스 = 버스", emoji: "🚌", ttsChant: "b, u, s, bus" },
    ],
  },
  {
    id: "g3-consonants-bp-ms",
    grade: 3,
    categoryKey: "consonants",
    pattern: "b · p · m · s",
    soundCueKo: "입술로 내는 브(b)·프(p)·므(m)와 스(s)",
    soundCueEn: "Starting Consonants b, p, m, s",
    titleKo: "단어 첫머리 자음 소리 찾기",
    titleEn: "Initial Consonant Sounds",
    ruleKo: "단어가 시작할 때 어떤 자음 소리가 나는지 듣고 첫 글자(b, m, s)를 찾아봐요!",
    ruleEn: "Listen to the very first sound of the word and match it to b, m, or s!",
    examples: [
      { word: "book", chunks: ["b", "ook"], highlightIndex: 0, meaningKo: "책", pronunciationKo: "브 + 욱 = 북", emoji: "📖", ttsChant: "b, ook, book" },
      { word: "milk", chunks: ["m", "ilk"], highlightIndex: 0, meaningKo: "우유", pronunciationKo: "므 + 일크 = 밀크", emoji: "🥛", ttsChant: "m, ilk, milk" },
      { word: "sun", chunks: ["s", "un"], highlightIndex: 0, meaningKo: "해(태양)", pronunciationKo: "스 + 언 = 썬", emoji: "☀️", ttsChant: "s, un, sun" },
    ],
  },
  {
    id: "g3-digraph-sh-ch",
    grade: 3,
    categoryKey: "digraphs",
    pattern: "sh · ch",
    soundCueKo: "sh는 '쉬~', ch는 '취!'",
    soundCueEn: "sh (쉬) & ch (취) Partners",
    titleKo: "단짝 친구 두 글자 자음 (sh, ch)",
    titleEn: "Simple Digraphs sh & ch",
    ruleKo: "s와 h가 만나면 조용히 '쉬~', c와 h가 만나면 기차처럼 '취!' 한 가지 소리가 나요.",
    ruleEn: "Two letters team up to make one friendly sound: 'sh' in fish and 'ch' in chair!",
    examples: [
      { word: "fish", chunks: ["fi", "sh"], highlightIndex: 1, meaningKo: "물고기", pronunciationKo: "피 + 쉬 = 피쉬", emoji: "🐟", ttsChant: "fi, sh, fish" },
      { word: "ship", chunks: ["sh", "ip"], highlightIndex: 0, meaningKo: "배(선박)", pronunciationKo: "쉬 + 입 = 쉽", emoji: "🚢", ttsChant: "sh, ip, ship" },
      { word: "chair", chunks: ["ch", "air"], highlightIndex: 0, meaningKo: "의자", pronunciationKo: "취 + 에어 = 체어", emoji: "🪑", ttsChant: "ch, air, chair" },
    ],
  },

  // ═════════════════════════════════════════════════════════════════
  // GRADE 4: MAGIC 'E', VOWEL TEAMS (ai, ee, oa), R-CONTROLLED (ar, er)
  // & CONSONANT BLENDS CONNECTED TO MEANING
  // ═════════════════════════════════════════════════════════════════
  {
    id: "g4-magic-e",
    grade: 4,
    categoryKey: "magic-e",
    pattern: "a_e · i_e · o_e",
    soundCueKo: "끝의 e는 조용히! 앞 모음을 길게!",
    soundCueEn: "Silent 'e' makes long vowels",
    titleKo: "마법의 e 규칙 (cake, bike, home)",
    titleEn: "Magic 'e' Long Vowels",
    ruleKo: "단어 끝에 e가 오면 e는 소리가 안 나고, 앞의 모음이 '에이(a)', '아이(i)', '오우(o)'로 길어져요!",
    ruleEn: "Silent 'e' at the end makes the vowel say its long name in cake, bike, and home!",
    examples: [
      { word: "cake", chunks: ["c", "ake"], highlightIndex: 1, meaningKo: "케이크", pronunciationKo: "크 + 에이크 = 케이크", emoji: "🍰", ttsChant: "c, ake, cake" },
      { word: "bike", chunks: ["b", "ike"], highlightIndex: 1, meaningKo: "자전거", pronunciationKo: "브 + 아이크 = 바이크", emoji: "🚲", ttsChant: "b, ike, bike" },
      { word: "home", chunks: ["h", "ome"], highlightIndex: 1, meaningKo: "집", pronunciationKo: "흐 + 오움 = 홈", emoji: "🏡", ttsChant: "h, ome, home" },
    ],
  },
  {
    id: "g4-vowel-teams-ai-ee",
    grade: 4,
    categoryKey: "vowel-teams",
    pattern: "ai · ee",
    soundCueKo: "ai는 '에이~', ee는 길게 '이~'",
    soundCueEn: "ai (에이) & ee (이~) Vowel Teams",
    titleKo: "모음 짝꿍 ai와 ee (rain, tree, bee)",
    titleEn: "Vowel Teams ai & ee",
    ruleKo: "모음 두 개가 나란히 붙어 있으면ai는 '에이', ee는 웃으며 길게 '이~' 소리를 내요!",
    ruleEn: "Two vowels together team up: 'ai' says 'ay' in rain, and 'ee' says 'ee' in tree!",
    examples: [
      { word: "rain", chunks: ["r", "ai", "n"], highlightIndex: 1, meaningKo: "비", pronunciationKo: "르 + 에이 + 느 = 레인", emoji: "🌧️", ttsChant: "r, ai, n, rain" },
      { word: "tree", chunks: ["tr", "ee"], highlightIndex: 1, meaningKo: "나무", pronunciationKo: "트르 + 이 = 트리", emoji: "🌳", ttsChant: "tr, ee, tree" },
      { word: "green", chunks: ["gr", "ee", "n"], highlightIndex: 1, meaningKo: "초록색", pronunciationKo: "그르 + 이 + 느 = 그린", emoji: "🌿", ttsChant: "gr, ee, n, green" },
    ],
  },
  {
    id: "g4-vowel-teams-oa-oo",
    grade: 4,
    categoryKey: "vowel-teams",
    pattern: "oa · oo",
    soundCueKo: "oa는 '오우~', oo는 '우~'",
    soundCueEn: "oa (오우) & oo (우~) Vowel Teams",
    titleKo: "모음 짝꿍 oa와 oo (boat, coat, zoo)",
    titleEn: "Vowel Teams oa & oo",
    ruleKo: "oa는 입을 동그랗게 모아 '오우', oo는 입술을 내밀어 길게 '우~' 소리를 내요!",
    ruleEn: "'oa' says 'oh' in boat and coat, and 'oo' says 'oo' in moon and zoo!",
    examples: [
      { word: "boat", chunks: ["b", "oa", "t"], highlightIndex: 1, meaningKo: "보트(배)", pronunciationKo: "브 + 오우 + 트 = 보트", emoji: "⛵", ttsChant: "b, oa, t, boat" },
      { word: "coat", chunks: ["c", "oa", "t"], highlightIndex: 1, meaningKo: "코트(외투)", pronunciationKo: "크 + 오우 + 트 = 코트", emoji: "🧥", ttsChant: "c, oa, t, coat" },
      { word: "moon", chunks: ["m", "oo", "n"], highlightIndex: 1, meaningKo: "달", pronunciationKo: "므 + 우 + 느 = 문", emoji: "🌙", ttsChant: "m, oo, n, moon" },
    ],
  },
  {
    id: "g4-r-controlled",
    grade: 4,
    categoryKey: "r-vowels",
    pattern: "ar · er · or",
    soundCueKo: "혀를 살짝 말아 '아르(ar)', '어르(er)'",
    soundCueEn: "R-Controlled ar, er & or",
    titleKo: "r과 만난 모음 (car, star, sister)",
    titleEn: "R-Controlled Vowels (ar, er, or)",
    ruleKo: "모음 뒤에 r이 따라오면 혀끝을 살짝 구부려 부드럽게 '아르(ar)', '어르(er)'로 읽어요.",
    ruleEn: "When a vowel is followed by 'r', curl your tongue slightly as in star and sister!",
    examples: [
      { word: "star", chunks: ["st", "ar"], highlightIndex: 1, meaningKo: "별", pronunciationKo: "스트 + 아르 = 스타", emoji: "⭐", ttsChant: "st, ar, star" },
      { word: "park", chunks: ["p", "ar", "k"], highlightIndex: 1, meaningKo: "공원", pronunciationKo: "프 + 아르 + 크 = 파크", emoji: "🏞️", ttsChant: "p, ar, k, park" },
      { word: "sister", chunks: ["sis", "ter"], highlightIndex: 1, meaningKo: "여동생·언니·누나", pronunciationKo: "시스 + 터르 = 시스터", emoji: "👧", ttsChant: "sis, ter, sister" },
    ],
  },
  {
    id: "g4-blends",
    grade: 4,
    categoryKey: "blends",
    pattern: "bl · cl · st",
    soundCueKo: "자음 두 개를 끊지 않고 부드럽게 이어 읽기!",
    soundCueEn: "Smooth Consonant Blends (bl, cl, st)",
    titleKo: "자음 둘 이어 읽기 (blue, clock, stop)",
    titleEn: "Consonant Blends (bl, cl, st)",
    ruleKo: "첫머리 자음 두 개를 재빠르게 미끄러지듯 이어서 '블(bl)', '클(cl)', '스트(st)'로 소리 내요!",
    ruleEn: "Slide smoothly through both starting consonants in blue, clock, and stop!",
    examples: [
      { word: "blue", chunks: ["bl", "ue"], highlightIndex: 0, meaningKo: "파란색", pronunciationKo: "블 + 우 = 블루", emoji: "💙", ttsChant: "bl, ue, blue" },
      { word: "clock", chunks: ["cl", "ock"], highlightIndex: 0, meaningKo: "시계", pronunciationKo: "클 + 악 = 클락", emoji: "🕒", ttsChant: "cl, ock, clock" },
      { word: "stop", chunks: ["st", "op"], highlightIndex: 0, meaningKo: "멈추다", pronunciationKo: "스트 + 압 = 스탑", emoji: "🛑", ttsChant: "st, op, stop" },
    ],
  },

  // ═════════════════════════════════════════════════════════════════
  // GRADE 5: MULTISYLLABIC CHUNKING (VC/CV), SILENT LETTERS (kn, wr)
  // & SCHWA FOR INDEPENDENT TEXTBOOK READING
  // ═════════════════════════════════════════════════════════════════
  {
    id: "g5-syllables-vccv",
    grade: 5,
    categoryKey: "syllables",
    pattern: "VC / CV 음절",
    soundCueKo: "가운데 자음 둘 사이를 톡! 끊어 읽어요",
    soundCueEn: "Split between two middle consonants",
    titleKo: "두 박자 음절 끊어 읽기 (rab·bit, pic·nic)",
    titleEn: "VC/CV Two-Syllable Chunking",
    ruleKo: "긴 단어도 가운데 자음 두 개 사이를 나누면(rab / bit, pic / nic) 짧은 단어 두 개처럼 읽기 쉬워요!",
    ruleEn: "Divide between two middle consonants (rab·bit, pic·nic) to read longer words with ease!",
    examples: [
      { word: "rabbit", chunks: ["rab", "bit"], highlightIndex: 0, meaningKo: "토끼", pronunciationKo: "래브 + 빗 = 래빗", emoji: "🐰", ttsChant: "rab, bit, rabbit" },
      { word: "picnic", chunks: ["pic", "nic"], highlightIndex: 0, meaningKo: "소풍", pronunciationKo: "픽 + 닉 = 피크닉", emoji: "🧺", ttsChant: "pic, nic, picnic" },
      { word: "basket", chunks: ["bas", "ket"], highlightIndex: 0, meaningKo: "바구니", pronunciationKo: "배스 + 킷 = 배스킷", emoji: "🧺", ttsChant: "bas, ket, basket" },
    ],
  },
  {
    id: "g5-syllables-vcv",
    grade: 5,
    categoryKey: "syllables",
    pattern: "V / CV 음절",
    soundCueKo: "첫 모음을 길게 읽고 뒤에서 끊어요!",
    soundCueEn: "Open first syllable (ti·ger, mu·sic)",
    titleKo: "열린 음절 끊어 읽기 (ti·ger, mu·sic, ro·bot)",
    titleEn: "Open V/CV Syllable Chunking",
    ruleKo: "가운데 자음이 하나뿐이면 모음 뒤에서 끊고(ti / ger, mu / sic) 첫 모음을 길게 읽어줘요!",
    ruleEn: "When one consonant stands between vowels, split before it (ti·ger, mu·sic, ro·bot)!",
    examples: [
      { word: "tiger", chunks: ["ti", "ger"], highlightIndex: 0, meaningKo: "호랑이", pronunciationKo: "타이 + 거 = 타이거", emoji: "🐯", ttsChant: "ti, ger, tiger" },
      { word: "music", chunks: ["mu", "sic"], highlightIndex: 0, meaningKo: "음악", pronunciationKo: "뮤 + 직 = 뮤직", emoji: "🎵", ttsChant: "mu, sic, music" },
      { word: "robot", chunks: ["ro", "bot"], highlightIndex: 0, meaningKo: "로봇", pronunciationKo: "로 + 봇 = 로봇", emoji: "🤖", ttsChant: "ro, bot, robot" },
    ],
  },
  {
    id: "g5-silent-kn-wr",
    grade: 5,
    categoryKey: "silent-letters",
    pattern: "kn · wr",
    soundCueKo: "앞글자 k와 w는 소리가 숨어요(묵음)!",
    soundCueEn: "Silent k in 'kn' & silent w in 'wr'",
    titleKo: "소리가 숨는 묵음 짝꿍 (kn, wr)",
    titleEn: "Silent Letter Chunks (kn, wr)",
    ruleKo: "kn에서는 k가 소리 나지 않아 '느(n)'로 읽고, wr에서는 w가 소리 나지 않아 '르(r)'로 읽어요!",
    ruleEn: "In 'kn' and 'wr', the first letter is silent—read right from the 'n' or 'r' sound!",
    examples: [
      { word: "knee", chunks: ["kn", "ee"], highlightIndex: 0, meaningKo: "무릎", pronunciationKo: "(k묵음) 느 + 이 = 니", emoji: "🦵", ttsChant: "kn, ee, knee" },
      { word: "know", chunks: ["kn", "ow"], highlightIndex: 0, meaningKo: "알다", pronunciationKo: "(k묵음) 느 + 오우 = 노우", emoji: "💡", ttsChant: "kn, ow, know" },
      { word: "write", chunks: ["wr", "ite"], highlightIndex: 0, meaningKo: "글을 쓰다", pronunciationKo: "(w묵음) 르 + 아이트 = 라이트", emoji: "✍️", ttsChant: "wr, ite, write" },
    ],
  },
  {
    id: "g5-schwa",
    grade: 5,
    categoryKey: "schwa",
    pattern: "약한 '어' (슈와)",
    soundCueKo: "힘이 빠진 모음은 가볍게 '어~'로 소리 나요",
    soundCueEn: "Relaxed 'uh' sound in unstressed syllables",
    titleKo: "힘을 빼고 읽는 슈와 모음 (banana, doctor)",
    titleEn: "The Relaxed Schwa Vowel",
    ruleKo: "긴 단어에서 강하게 읽지 않는 모음(a, o, e)은 입에 힘을 빼고 가볍게 '어'로 발음하면 원어민처럼 자연스러워요!",
    ruleEn: "Unstressed vowels in longer words relax into a soft, quick 'uh' sound!",
    examples: [
      { word: "banana", chunks: ["ba", "na", "na"], highlightIndex: 0, meaningKo: "바나나", pronunciationKo: "버(약) + 내(강) + 너(약)", emoji: "🍌", ttsChant: "banana" },
      { word: "doctor", chunks: ["doc", "tor"], highlightIndex: 1, meaningKo: "의사 선생님", pronunciationKo: "닥(강) + 터(약) = 닥터", emoji: "👨‍⚕️", ttsChant: "doc, tor, doctor" },
      { word: "lemon", chunks: ["lem", "on"], highlightIndex: 1, meaningKo: "레몬", pronunciationKo: "레(강) + 먼(약) = 레먼", emoji: "🍋", ttsChant: "lem, on, lemon" },
    ],
  },
  {
    id: "g5-endings-tion-ture",
    grade: 5,
    categoryKey: "endings",
    pattern: "-tion · -ture",
    soundCueKo: "-tion은 '션', -ture는 '처'로 한 번에 읽어요!",
    soundCueEn: "Chunk endings '-tion' (션) & '-ture' (처)",
    titleKo: "자주 나오는 끝 조각 (-tion, -ture)",
    titleEn: "Common Word Endings (-tion, -ture)",
    ruleKo: "단어 끝의 -tion은 한 덩어리로 '션', -ture는 '처'로 읽으면 긴 단어도 한눈에 읽혀요!",
    ruleEn: "Read '-tion' as 'shun' and '-ture' as 'chur' to decode 5th-grade textbook words fast!",
    examples: [
      { word: "station", chunks: ["sta", "tion"], highlightIndex: 1, meaningKo: "기차역·정류장", pronunciationKo: "스테이 + 션 = 스테이션", emoji: "🚉", ttsChant: "sta, tion, station" },
      { word: "vacation", chunks: ["vaca", "tion"], highlightIndex: 1, meaningKo: "방학·휴가", pronunciationKo: "베이케이 + 션 = 베케이션", emoji: "🏖️", ttsChant: "vaca, tion, vacation" },
      { word: "picture", chunks: ["pic", "ture"], highlightIndex: 1, meaningKo: "사진·그림", pronunciationKo: "픽 + 처 = 픽처", emoji: "🖼️", ttsChant: "pic, ture, picture" },
    ],
  },

  // ═════════════════════════════════════════════════════════════════
  // GRADE 6: ACCESSIBLE MORPHOLOGY (PREFIXES, SUFFIXES & EVERYDAY ROOTS)
  // BRIDGING ELEMENTARY TO MIDDLE SCHOOL VOCABULARY
  // ═════════════════════════════════════════════════════════════════
  {
    id: "g6-prefix-un",
    grade: 6,
    categoryKey: "prefixes",
    pattern: "un-",
    soundCueKo: "un- = 아닌 · 반대",
    soundCueEn: "un- = not / opposite",
    titleKo: "반대 뜻을 만드는 앞 조각: un-",
    titleEn: "Prefix: un- (not / opposite)",
    ruleKo: "아는 단어 앞에 un-을 붙이면 '~하지 않은' 또는 반대 뜻이 돼요!",
    ruleEn: "Add 'un-' in front of a word to mean 'not' or the opposite!",
    examples: [
      { word: "unhappy", chunks: ["un", "happy"], highlightIndex: 0, meaningKo: "행복하지 않은(슬픈)", pronunciationKo: "언(아닌) + 해피 = 언해피", emoji: "😕", ttsChant: "un, happy, unhappy" },
      { word: "unkind", chunks: ["un", "kind"], highlightIndex: 0, meaningKo: "불친절한", pronunciationKo: "언(아닌) + 카인드 = 언카인드", emoji: "😠", ttsChant: "un, kind, unkind" },
      { word: "unlock", chunks: ["un", "lock"], highlightIndex: 0, meaningKo: "잠금을 풀다 · 열다", pronunciationKo: "언(반대) + 락(잠그다) = 언락", emoji: "🔓", ttsChant: "un, lock, unlock" },
    ],
  },
  {
    id: "g6-prefix-re",
    grade: 6,
    categoryKey: "prefixes",
    pattern: "re-",
    soundCueKo: "re- = 다시",
    soundCueEn: "re- = again",
    titleKo: "'다시'라는 뜻을 더하는 앞 조각: re-",
    titleEn: "Prefix: re- (again)",
    ruleKo: "동사 앞에 re-를 붙이면 '다시 ~하다'라는 뜻이 돼요!",
    ruleEn: "Add 're-' in front of a word to mean 'do it again'!",
    examples: [
      { word: "replay", chunks: ["re", "play"], highlightIndex: 0, meaningKo: "다시 재생하다 · 경기하다", pronunciationKo: "리(다시) + 플레이 = 리플레이", emoji: "🔄", ttsChant: "re, play, replay" },
      { word: "reuse", chunks: ["re", "use"], highlightIndex: 0, meaningKo: "다시 쓰다 · 재사용하다", pronunciationKo: "리(다시) + 유즈 = 리유즈", emoji: "♻️", ttsChant: "re, use, reuse" },
      { word: "rewrite", chunks: ["re", "write"], highlightIndex: 0, meaningKo: "다시 쓰다", pronunciationKo: "리(다시) + 라이트 = 리라이트", emoji: "✍️", ttsChant: "re, write, rewrite" },
    ],
  },
  {
    id: "g6-prefix-dis",
    grade: 6,
    categoryKey: "prefixes",
    pattern: "dis-",
    soundCueKo: "dis- = 반대 · ~하지 않다",
    soundCueEn: "dis- = not / opposite",
    titleKo: "반대 행동을 나타내는 앞 조각: dis-",
    titleEn: "Prefix: dis- (not / opposite)",
    ruleKo: "단어 앞에 dis-를 붙이면 '~하지 않다' 또는 반대의 뜻이 돼요!",
    ruleEn: "Add 'dis-' in front of a word to show the opposite action or feeling!",
    examples: [
      { word: "dislike", chunks: ["dis", "like"], highlightIndex: 0, meaningKo: "싫어하다", pronunciationKo: "디스(반대) + 라이크 = 디스라이크", emoji: "🙅", ttsChant: "dis, like, dislike" },
      { word: "disagree", chunks: ["dis", "agree"], highlightIndex: 0, meaningKo: "동의하지 않다", pronunciationKo: "디스(반대) + 어그리 = 디스어그리", emoji: "🗣️", ttsChant: "dis, agree, disagree" },
      { word: "disappear", chunks: ["dis", "appear"], highlightIndex: 0, meaningKo: "사라지다", pronunciationKo: "디스(반대) + 어피어 = 디스어피어", emoji: "💨", ttsChant: "dis, appear, disappear" },
    ],
  },
  {
    id: "g6-suffix-er",
    grade: 6,
    categoryKey: "suffixes",
    pattern: "-er",
    soundCueKo: "-er = ~하는 사람",
    soundCueEn: "-er = person who does it",
    titleKo: "'~하는 사람'을 나타내는 뒤 조각: -er",
    titleEn: "Suffix: -er (person who)",
    ruleKo: "동사 뒤에 -er를 붙이면 그 일을 하는 사람이 돼요!",
    ruleEn: "Add '-er' to an action word to name the person who does it!",
    examples: [
      { word: "teacher", chunks: ["teach", "er"], highlightIndex: 1, meaningKo: "선생님 (가르치는 사람)", pronunciationKo: "티치 + 어(사람) = 티처", emoji: "👩‍🏫", ttsChant: "teach, er, teacher" },
      { word: "singer", chunks: ["sing", "er"], highlightIndex: 1, meaningKo: "가수 (노래하는 사람)", pronunciationKo: "싱 + 어(사람) = 싱어", emoji: "🎤", ttsChant: "sing, er, singer" },
      { word: "player", chunks: ["play", "er"], highlightIndex: 1, meaningKo: "선수 · 연주자", pronunciationKo: "플레이 + 어(사람) = 플레이어", emoji: "⚽", ttsChant: "play, er, player" },
    ],
  },
  {
    id: "g6-suffix-ful",
    grade: 6,
    categoryKey: "suffixes",
    pattern: "-ful",
    soundCueKo: "-ful = ~이 가득한",
    soundCueEn: "-ful = full of",
    titleKo: "'~이 가득한' 뜻을 더하는 뒤 조각: -ful",
    titleEn: "Suffix: -ful (full of)",
    ruleKo: "단어 뒤에 -ful을 붙이면 '~이 가득한, ~한' 뜻이 돼요!",
    ruleEn: "Add '-ful' at the end of a word to mean 'full of'!",
    examples: [
      { word: "helpful", chunks: ["help", "ful"], highlightIndex: 1, meaningKo: "도움이 되는", pronunciationKo: "헬프 + 풀(가득한) = 헬프풀", emoji: "🤝", ttsChant: "help, ful, helpful" },
      { word: "careful", chunks: ["care", "ful"], highlightIndex: 1, meaningKo: "조심하는", pronunciationKo: "케어 + 풀(가득한) = 케어풀", emoji: "🛡️", ttsChant: "care, ful, careful" },
      { word: "colorful", chunks: ["color", "ful"], highlightIndex: 1, meaningKo: "알록달록한 · 다채로운", pronunciationKo: "컬러 + 풀(가득한) = 컬러풀", emoji: "🎨", ttsChant: "color, ful, colorful" },
    ],
  },
  {
    id: "g6-suffix-less",
    grade: 6,
    categoryKey: "suffixes",
    pattern: "-less",
    soundCueKo: "-less = ~이 없는",
    soundCueEn: "-less = without",
    titleKo: "'~이 없는' 뜻을 만드는 뒤 조각: -less",
    titleEn: "Suffix: -less (without)",
    ruleKo: "단어 뒤에 -less를 붙이면 '~이 없는' 뜻이 돼요!",
    ruleEn: "Add '-less' at the end of a word to mean 'without'!",
    examples: [
      { word: "careless", chunks: ["care", "less"], highlightIndex: 1, meaningKo: "조심성 없는", pronunciationKo: "케어 + 리스(없는) = 케어리스", emoji: "⚠️", ttsChant: "care, less, careless" },
      { word: "endless", chunks: ["end", "less"], highlightIndex: 1, meaningKo: "끝없는", pronunciationKo: "엔드 + 리스(없는) = 엔드리스", emoji: "♾️", ttsChant: "end, less, endless" },
      { word: "hopeless", chunks: ["hope", "less"], highlightIndex: 1, meaningKo: "희망이 없는", pronunciationKo: "호프 + 리스(없는) = 호프리스", emoji: "😔", ttsChant: "hope, less, hopeless" },
    ],
  },
  {
    id: "g6-root-port",
    grade: 6,
    categoryKey: "roots",
    pattern: "port",
    soundCueKo: "port = 나르다 · 항구",
    soundCueEn: "port = carry / harbor",
    titleKo: "생활 속 어근: port (나르다 · 항구)",
    titleEn: "Word Root: port (carry / harbor)",
    ruleKo: "port가 들어가면 '항구'나 '나르다·들고 다니다'와 관련이 있어요!",
    ruleEn: "The root 'port' means 'carry' or 'harbor' — spot it in travel words!",
    examples: [
      { word: "airport", chunks: ["air", "port"], highlightIndex: 1, meaningKo: "공항 (하늘 항구)", pronunciationKo: "에어(하늘) + 포트(항구)", emoji: "✈️", ttsChant: "air, port, airport" },
      { word: "passport", chunks: ["pass", "port"], highlightIndex: 1, meaningKo: "여권 (항구 통과증)", pronunciationKo: "패스(통과) + 포트(항구)", emoji: "🛂", ttsChant: "pass, port, passport" },
      { word: "portable", chunks: ["port", "able"], highlightIndex: 0, meaningKo: "들고 다닐 수 있는", pronunciationKo: "포트(나르다) + 에이블(가능한)", emoji: "🎒", ttsChant: "port, able, portable" },
    ],
  },
  {
    id: "g6-root-tele",
    grade: 6,
    categoryKey: "roots",
    pattern: "tele",
    soundCueKo: "tele = 멀리",
    soundCueEn: "tele = far away",
    titleKo: "생활 속 어근: tele (멀리)",
    titleEn: "Word Root: tele (far away)",
    ruleKo: "tele가 앞에 붙으면 '멀리 있는 소리나 모습'을 뜻해요!",
    ruleEn: "The root 'tele' means 'far away' — like sending sound or sight far!",
    examples: [
      { word: "telephone", chunks: ["tele", "phone"], highlightIndex: 0, meaningKo: "전화기 (멀리 소리 전달)", pronunciationKo: "텔레(멀리) + 폰(소리)", emoji: "☎️", ttsChant: "tele, phone, telephone" },
      { word: "television", chunks: ["tele", "vision"], highlightIndex: 0, meaningKo: "텔레비전 (멀리서 보기)", pronunciationKo: "텔레(멀리) + 비전(보기)", emoji: "📺", ttsChant: "tele, vision, television" },
      { word: "telescope", chunks: ["tele", "scope"], highlightIndex: 0, meaningKo: "망원경 (멀리 보는 도구)", pronunciationKo: "텔레(멀리) + 스코프(보다)", emoji: "🔭", ttsChant: "tele, scope, telescope" },
    ],
  },
  {
    id: "g6-root-sub",
    grade: 6,
    categoryKey: "roots",
    pattern: "sub",
    soundCueKo: "sub = 아래",
    soundCueEn: "sub = under / below",
    titleKo: "생활 속 어근: sub (아래)",
    titleEn: "Word Root: sub (under / below)",
    ruleKo: "sub가 앞에 붙으면 '땅 아래, 물 아래, 화면 아래'처럼 아래쪽을 뜻해요!",
    ruleEn: "The root 'sub' means 'under' or 'below'!",
    examples: [
      { word: "subway", chunks: ["sub", "way"], highlightIndex: 0, meaningKo: "지하철 (땅 아래 길)", pronunciationKo: "서브(아래) + 웨이(길)", emoji: "🚇", ttsChant: "sub, way, subway" },
      { word: "submarine", chunks: ["sub", "marine"], highlightIndex: 0, meaningKo: "잠수함 (바다 아래 배)", pronunciationKo: "서브(아래) + 머린(바다)", emoji: "🚤", ttsChant: "sub, marine, submarine" },
      { word: "subtitle", chunks: ["sub", "title"], highlightIndex: 0, meaningKo: "자막 · 부제목 (아래 글)", pronunciationKo: "서브(아래) + 타이틀(제목)", emoji: "🎬", ttsChant: "sub, title, subtitle" },
    ],
  },
  {
    id: "g6-compound-school",
    grade: 6,
    categoryKey: "compound",
    pattern: "School + Word",
    soundCueKo: "학교 생활 합성어 (단어 + 단어)",
    soundCueEn: "School compound words",
    titleKo: "학교 생활 합성어 (classroom, homework)",
    titleEn: "School Compound Words",
    ruleKo: "길어 보이는 학교 단어도 아는 단어 두 개로 나누면 뜻이 바로 보여요!",
    ruleEn: "Split school words into two easy words you already know!",
    examples: [
      { word: "classroom", chunks: ["class", "room"], highlightIndex: 0, meaningKo: "교실 (수업 + 방)", pronunciationKo: "클래스 + 룸 = 클래스룸", emoji: "🏫", ttsChant: "class, room, classroom" },
      { word: "homework", chunks: ["home", "work"], highlightIndex: 0, meaningKo: "숙제 (집 + 공부)", pronunciationKo: "홈 + 워크 = 홈워크", emoji: "📓", ttsChant: "home, work, homework" },
      { word: "notebook", chunks: ["note", "book"], highlightIndex: 0, meaningKo: "공책 (메모 + 책)", pronunciationKo: "노트 + 북 = 노트북", emoji: "📒", ttsChant: "note, book, notebook" },
    ],
  },
  {
    id: "g6-compound-daily",
    grade: 6,
    categoryKey: "compound",
    pattern: "Nature + Daily",
    soundCueKo: "자연 · 일상 합성어 (단어 + 단어)",
    soundCueEn: "Nature & everyday compound words",
    titleKo: "자연 · 일상 합성어 (sunflower, rainbow)",
    titleEn: "Nature & Everyday Compound Words",
    ruleKo: "해(sun)+꽃(flower), 비(rain)+활(bow)처럼 두 단어를 합쳐 새 뜻을 만들어요!",
    ruleEn: "Join two everyday words together to make fun new words!",
    examples: [
      { word: "sunflower", chunks: ["sun", "flower"], highlightIndex: 0, meaningKo: "해바라기 (해 + 꽃)", pronunciationKo: "선 + 플라워 = 선플라워", emoji: "🌻", ttsChant: "sun, flower, sunflower" },
      { word: "rainbow", chunks: ["rain", "bow"], highlightIndex: 0, meaningKo: "무지개 (비 + 활)", pronunciationKo: "레인 + 보우 = 레인보우", emoji: "🌈", ttsChant: "rain, bow, rainbow" },
      { word: "weekend", chunks: ["week", "end"], highlightIndex: 1, meaningKo: "주말 (일주일 + 끝)", pronunciationKo: "위크 + 엔드 = 위크엔드", emoji: "🎈", ttsChant: "week, end, weekend" },
    ],
  },
];

export function getPhonicsRulesForGrade(
  grade: Grade,
  categoryKey: string = "all"
): PhonicsRuleCard[] {
  const gradeRules = GRADE_PHONICS_RULES.filter((r) => r.grade === grade);
  if (categoryKey === "all") return gradeRules;
  return gradeRules.filter((r) => r.categoryKey === categoryKey);
}
