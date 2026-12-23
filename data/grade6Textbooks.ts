/**
 * MODU — Grade 6 textbook curriculum (2022 revised, 9 active publishers, 108 lessons).
 *
 * Includes all 9 publishers (incl. Visang / Woo). Single source of truth for lesson titles,
 * grammar points, expressions, official Key Words, phonics targets (DongA/Mirae),
 * and lean contextual Support Words ("추가 핵심 단어", strictly excluding each lesson's Key Words).
 *
 * Fixes applied from source:
 * - Mirae L6: `Lessom 6` -> `Lesson 6` (`lesson: 6`, title: `"I Know About It"`)
 * - Mirae L12: `write letter` -> `"write a letter"`
 *
 * Intentionally dependency-free at runtime (type imports only).
 */
import type { PublisherId } from "@/lib/types";

export type Grade6GrammarCategory =
  | "grade-ordinals"
  | "dates-months"
  | "comparatives"
  | "future-going-to"
  | "frequency-habits"
  | "reasons-because"
  | "seasons"
  | "environment-suggestions"
  | "past-who-did"
  | "transit-directions"
  | "culture-knowledge"
  | "opinions"
  | "jobs-dreams"
  | "health"
  | "food-appearance-more";

export const GRADE6_GRAMMAR_CATEGORIES: {
  id: Grade6GrammarCategory;
  labelKo: string;
  labelEn: string;
  emoji: string;
}[] = [
  { id: "grade-ordinals", labelKo: "학년 · 층수 · 서수 (the first~sixth)", labelEn: "Grades, Floors & Ordinals", emoji: "🏫" },
  { id: "dates-months", labelKo: "날짜 · 달 · on (When is / It's on)", labelEn: "Dates & Months", emoji: "📅" },
  { id: "comparatives", labelKo: "비교급 (-er than / Which is)", labelEn: "Comparatives", emoji: "⚖️" },
  { id: "future-going-to", labelKo: "미래 계획 (be going to + 동사원형)", labelEn: "Future Plans (be going to)", emoji: "🗓️" },
  { id: "frequency-habits", labelKo: "빈도 · 습관 (How often / once·twice)", labelEn: "Frequency & Habits", emoji: "💪" },
  { id: "reasons-because", labelKo: "이유 · 감정 (Why / Because + 과거형)", labelEn: "Reasons & Feelings", emoji: "💭" },
  { id: "seasons", labelKo: "계절과 이유 (What season / because)", labelEn: "Seasons & Reasons", emoji: "🌸" },
  { id: "environment-suggestions", labelKo: "환경 · 제안 (should / How about -ing / Don't forget to)", labelEn: "Environment & Suggestions", emoji: "🌍" },
  { id: "past-who-did", labelKo: "과거 인물 · 경험 (Who + 과거동사 / Did you)", labelEn: "Past Events & Figures", emoji: "🏛️" },
  { id: "transit-directions", labelKo: "교통수단 · 길 안내 (How can I get to / by / 위치)", labelEn: "Transit & Directions", emoji: "🚇" },
  { id: "culture-knowledge", labelKo: "문화 · 지식 (Do you know anything about)", labelEn: "Culture & Knowledge", emoji: "🏮" },
  { id: "opinions", labelKo: "의견 말하기 (What do you think / I think)", labelEn: "Opinions", emoji: "💡" },
  { id: "jobs-dreams", labelKo: "장래희망 · 특기 (want to be / good at -ing)", labelEn: "Jobs & Dreams", emoji: "🚀" },
  { id: "health", labelKo: "건강 · 증상 · 조언 (What's wrong / I have a)", labelEn: "Health & Advice", emoji: "🩺" },
  { id: "food-appearance-more", labelKo: "음식 주문 · 외모 · 초대 · 가격", labelEn: "Food, Appearance & More", emoji: "🍽️" },
];

export interface Grade6TextbookLesson {
  publisherId: PublisherId;
  lesson: number;
  title: string;
  grammarCategory: Grade6GrammarCategory;
  grammar: string;
  grammarKo: string;
  expressions: string[];
  keyWords: string[];
  supportWords: string[];
  phonics?: string;
}

const UPPER_PRESERVED = new Set([
  "I",
  "ABC",
  "April",
  "August",
  "Chinese",
  "December",
  "Earth",
  "February",
  "Hanok",
  "Internet",
  "January",
  "Jige",
  "July",
  "June",
  "Jupiter",
  "Korean",
  "March",
  "Mars",
  "May",
  "Mercury",
  "November",
  "October",
  "Saturn",
  "September",
  "Songpyeon",
  "Sun",
  "T-shirt",
  "TV",
  "Tuho",
  "Venus",
  "Vietnam",
  "Vietnamese",
  "Yakgwa",
]);

function normalizeWord(raw: string): string {
  const t = raw.trim().replace(/\s+/g, " ");
  if (!t) return "";
  if (UPPER_PRESERVED.has(t)) return t;
  return t
    .split(" ")
    .map((tok) => (UPPER_PRESERVED.has(tok) ? tok : tok.toLowerCase()))
    .join(" ");
}

function parseWordList(raw: string): string[] {
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const norm = normalizeWord(part);
    if (norm && !out.some((x) => x.toLowerCase() === norm.toLowerCase())) {
      out.push(norm);
    }
  }
  return out;
}

// ── Lean Contextual Support Pools (Part B) ──────────────────────────────────
const SUPPORT_POOLS: Record<string, string[]> = {
  "grade-ordinals": [
    "first", "second", "third", "fourth", "fifth", "sixth",
    "floor", "grade", "classroom", "spell",
  ],
  "dates-months": [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
    "tenth", "eleventh", "twelfth", "twentieth",
    "twenty-first", "twenty-second", "twenty-third",
    "thirtieth", "thirty-first", "birthday", "field trip", "festival",
  ],
  health: [
    "cold", "fever", "headache", "runny nose", "stomachache",
    "toothache", "medicine", "rest", "take", "water", "warm",
  ],
  "transit-directions": [
    "go straight", "turn left", "turn right", "block", "get off",
    "subway", "bus", "line", "taxi", "train", "on foot",
    "in front of", "behind", "between", "next to", "near",
    "bank", "library", "hospital", "museum", "police station", "market",
  ],
  comparatives: [
    "bigger", "smaller", "faster", "slower", "taller", "shorter",
    "stronger", "heavier", "longer", "older", "cheaper",
    "than", "which", "who", "mine", "yours",
  ],
  "frequency-habits": [
    "once", "twice", "three times", "four times",
    "a day", "a week", "a month", "a year", "how often",
    "brush your teeth", "wash your hands", "exercise", "work out",
    "eat vegetables", "eat fast food",
  ],
  "future-going-to": [
    "today", "this afternoon", "tomorrow", "this weekend", "after school",
    "stay home", "visit", "go swimming", "go camping", "go shopping", "bake cookies",
  ],
  "past-who-did": [
    "painted", "drew", "made", "built", "wrote", "invented",
    "won", "lost", "got", "broke", "went", "did", "was", "were",
    "yesterday", "last weekend",
  ],
  "reasons-because": [
    "won", "lost", "got", "broke", "went", "did", "was", "were",
    "yesterday", "last weekend",
  ],
  "environment-suggestions": [
    "recycle", "reuse", "save", "energy", "water", "plastic",
    "can", "bottle", "cup", "stairs", "light", "turn off",
    "pick up trash", "plant trees", "should", "forget",
  ],
  opinions: [
    "think", "fun", "boring", "easy", "difficult",
    "cheap", "expensive", "bright", "dark", "safe", "dangerous", "great", "looks",
  ],
  "jobs-dreams": [
    "want to be", "good at", "cook", "scientist", "designer",
    "writer", "pilot", "gardener", "doctor", "astronaut", "firefighter",
  ],
  seasons: [
    "spring", "summer", "fall", "autumn", "winter",
    "warm", "hot", "cool", "cold", "leaf", "leaves", "colorful",
  ],
  food: [
    "would like", "sweet", "salty", "sour", "spicy", "delicious",
  ],
  appearance: [
    "long", "short", "curly", "straight", "hair",
    "eye", "eyes", "wearing", "shirt", "pants", "dress", "jacket",
  ],
  "culture-knowledge": [
    "traditional", "know", "Korean", "Chinese", "Vietnamese",
    "cookie", "game", "house", "hat",
  ],
  invitations: [
    "today", "this afternoon", "tomorrow", "this weekend",
    "festival", "birthday", "stay home", "visit",
  ],
  prices: [
    "thousand", "hundred", "shoes", "socks", "gloves", "pants",
    "cheap", "expensive",
  ],
};

function dedupeSupportWords(pool: string[], keyWords: string[]): string[] {
  const kwLower = new Set(keyWords.map((w) => w.toLowerCase()));
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of pool) {
    const lw = raw.toLowerCase();
    if (kwLower.has(lw) || seen.has(lw)) continue;
    seen.add(lw);
    out.push(raw);
  }
  return out;
}

function g6(
  publisherId: PublisherId,
  lesson: number,
  title: string,
  grammarCategory: Grade6GrammarCategory,
  grammar: string,
  grammarKo: string,
  expressions: string[],
  keyWordsRaw: string,
  opts?: {
    phonics?: string;
    supportPoolKey?: string;
    extraSupport?: string[];
  }
): Grade6TextbookLesson {
  const keyWords = parseWordList(keyWordsRaw);
  const poolKey = opts?.supportPoolKey ?? grammarCategory;
  const rawPool = [
    ...(SUPPORT_POOLS[poolKey] ?? []),
    ...(opts?.extraSupport ?? []),
  ];
  return {
    publisherId,
    lesson,
    title,
    grammarCategory,
    grammar,
    grammarKo,
    expressions,
    keyWords,
    supportWords: dedupeSupportWords(rawPool, keyWords),
    ...(opts?.phonics ? { phonics: opts.phonics } : {}),
  };
}

export const GRADE6_TEXTBOOK_LESSONS: Grade6TextbookLesson[] = [
  // ── 1. Cheonjae (Ham, 2022) ───────────────────────────────────────────────
  g6(
    "cheonjae-ham", 1, "What Grade Are You In?", "grade-ordinals",
    "Ordinals + the (in the sixth grade) & spelling names",
    "서수 + the로 학년 말하기 & 이름 철자 묻고 답하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "How do you spell your name? - L-I-N-H P-H-A-N.",
    ],
    "club, drum, first, grade, guitar, hard, luck, second, show, ski, song, spell, third, wear"
  ),
  g6(
    "cheonjae-ham", 2, "What Season Do You Like?", "seasons",
    "Favorite season & simple reason (I like spring. I can...)",
    "좋아하는 계절 묻고 답하기 & 이유 말하기",
    [
      "What season do you like? - I like spring. I can see beautiful flowers.",
      "Good job!",
    ],
    "also, bright, card, clear, cold, fall, field, little, river, season, sky, spring, trip, warm, winter"
  ),
  g6(
    "cheonjae-ham", 3, "When Is Your Birthday?", "dates-months",
    "When is...? + on + month + ordinal date (on May 7th)",
    "날짜 묻고 답하기 (on + 달 + 서수 날짜)",
    [
      "When is your birthday? - It's on May 7th.",
      "I can't wait!",
    ],
    "campaign, earth, off, paper, poster, save, shirt, turn, twenty-one, twenty-two, twenty-three, when, world"
  ),
  g6(
    "cheonjae-ham", 4, "Why Are You Happy?", "reasons-because",
    "Why are you...? - Because + subject + past verb",
    "Why로 이유 묻고 Because + 주어 + 동사(과거형)로 답하기",
    [
      "Why are you happy? - Because I got a black belt.",
      "Don't worry.",
    ],
    "because, belt, birdhouse, break, congratulation, test, why, worry, wrong"
  ),
  g6(
    "cheonjae-ham", 5, "Where Is ABC Library?", "transit-directions",
    "Directions (Go straight / turn right at) & location prepositions (next to)",
    "길 안내하기 (Go straight / turn right)와 위치 전치사 (next to)",
    [
      "Where is ABC Library? - Go straight one block and turn right at Nuri Bank.",
      "It's next to the bank.",
    ],
    "bank, block, hospital, hungry, left, restaurant, restroom, stop, store, straight, town"
  ),
  g6(
    "cheonjae-ham", 6, "He Has Blue Eyes", "food-appearance-more",
    "Describing appearance (has + eyes/hair) & clothing (is wearing)",
    "외모 묘사하기(has)와 옷차림 말하기(is wearing)",
    [
      "What does he/she look like? - He/She has blue eyes.",
      "He/She is wearing a yellow shirt and blue pants.",
    ],
    "aunt, daughter, dress, eye, hair, long, of, same, sand, short",
    { supportPoolKey: "appearance" }
  ),
  g6(
    "cheonjae-ham", 7, "Can You Come to the Movie Festival?", "food-appearance-more",
    "Invitations (Can you come to...?) & accepting/declining politely",
    "초대하기(Can you come to...?)와 수락/거절 표현",
    [
      "Can you come to the movie festival? - Of course. / Sorry, but I can't.",
      "Come to the sports park at 10.",
    ],
    "after, biscuit, course, laser, light, number, soft, tell",
    { supportPoolKey: "invitations" }
  ),
  g6(
    "cheonjae-ham", 8, "It's Taller Than the Tree", "comparatives",
    "Comparative adjectives + than (taller than)",
    "비교급 + than으로 크기·높이·힘 비교하기",
    [
      "It's taller than the tree.",
      "That's not right.",
    ],
    "always, baby, catch, clock, dribble, fast, giraffe, give, goal, heavy, race, side, strong, than, tower, win"
  ),
  g6(
    "cheonjae-ham", 9, "What Are You Going to Do?", "future-going-to",
    "Future plans with be going to + base verb",
    "be going to + 동사원형으로 미래 계획 묻고 답하기",
    [
      "What are you going to do this weekend? - I'm going to stay home.",
      "That's a good idea.",
    ],
    "any, child, forest, hamburger, plan, program, room, stay, tent, village, zoo"
  ),
  g6(
    "cheonjae-ham", 10, "How Often Do You Eat Vegetables?", "frequency-habits",
    "Frequency adverbs & phrases (How often / once a day)",
    "How often으로 빈도 묻고 once/twice/~ times a ~로 답하기",
    [
      "How often do you eat vegetables? - Once a day.",
      "Good for you.",
    ],
    "almost, die, enough, exercise, habit, healthy, life, lot, member, nothing, often, once, should, tooth, twice"
  ),
  g6(
    "cheonjae-ham", 11, "Do You Know Anything About Tuho?", "culture-knowledge",
    "Asking about cultural knowledge (Do you know anything about...?)",
    "Do you know anything about...?로 알고 있는지 묻고 답하기",
    [
      "Do you know anything about Tuho? - Yes, I do. It's a Korean game. / No, I don't.",
      "I have no idea.",
    ],
    "air, boomerang, clever, hit, into, sari"
  ),
  g6(
    "cheonjae-ham", 12, "We Made a Class Album", "past-who-did",
    "Past simple yes/no questions (Did you + base verb?)",
    "Did you + 동사원형?으로 과거 행동 묻고 답하기",
    [
      "Did you paint the wall? - Yes, I did. / No, I didn't.",
      "Hana won the quiz.",
    ],
    "boy, forget, quiz, street, wall, wish"
  ),

  // ── 2. Cheonjae (Kim, 2022) ───────────────────────────────────────────────
  g6(
    "cheonjae-kim", 1, "What Grade Are You In?", "grade-ordinals",
    "Ordinals + the for grades and building floors",
    "서수 + the로 학년과 교실 층수 말하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "Where is your classroom? - It's on the first floor.",
    ],
    "arm, court, floor, grade, grow, place, second, third, wish"
  ),
  g6(
    "cheonjae-kim", 2, "I Have a Cold", "health",
    "Health symptoms (What's wrong? - I have a cold.) & advice",
    "건강 증상 묻고 답하기(I have a ~)와 조언하기",
    [
      "What's wrong? - I have a cold.",
      "Get some rest.",
    ],
    "dentist, fast, feel, medicine, rest, runny nose, stomachache, worry, wrong"
  ),
  g6(
    "cheonjae-kim", 3, "When Is Your Birthday?", "dates-months",
    "When is...? + on + month + ordinal date",
    "When is...?로 생일/날짜 묻고 on + 달 + 날짜로 답하기",
    [
      "When is your birthday? - It's on March 14th.",
      "I can't wait!",
    ],
    "buy, field trip, market, or, party, present, sell, when"
  ),
  g6(
    "cheonjae-kim", 4, "She Has Short Curly Hair", "food-appearance-more",
    "Appearance order (length -> texture -> hair) & be wearing",
    "머리 길이·모양 순서대로 묘사하기 & 옷차림(wearing)",
    [
      "What does he/she look like? - He/She has short curly hair.",
      "What is he/she wearing? - He/She is wearing a blue shirt.",
    ],
    "curly, daughter, eye, long, pants, short, uncle",
    { supportPoolKey: "appearance" }
  ),
  g6(
    "cheonjae-kim", 5, "I'm Going to Meet My Friends", "future-going-to",
    "Future plans with be going to + base verb",
    "be going to + 동사원형으로 주말 계획 말하기",
    [
      "What are you going to do this weekend? - I'm going to meet my friends.",
      "That's a nice plan.",
    ],
    "plan, project, test, website"
  ),
  g6(
    "cheonjae-kim", 6, "Which Is Bigger?", "comparatives",
    "Which/Who + comparative & -er than sentences",
    "Which/Who로 비교하며 묻고 -er than으로 답하기",
    [
      "Which/Who is faster? - The red car is faster than the blue car.",
      "That's right. / That's not right.",
    ],
    "bat, building, heavy, inside, prince, than, which"
  ),
  g6(
    "cheonjae-kim", 7, "I Think It's Fun", "opinions",
    "Expressing & responding to opinions (I think... / I don't think so.)",
    "의견 묻고 답하기(I think so, too / I don't think so)",
    [
      "I think it's fun. What do you think? - I think it's boring.",
      "I think so, too. / I don't think so.",
    ],
    "become, brave, break, dangerous, difficult, easy, life, safe, think, twice, week"
  ),
  g6(
    "cheonjae-kim", 8, "How Often Do You Exercise?", "frequency-habits",
    "Frequency expressions (How often / three times a week)",
    "How often으로 빈도 묻고 ~ times a week로 답하기",
    [
      "How often do you exercise? - I exercise three times a week.",
      "That's good. / That's not good.",
    ],
    "any, brush, habit, month, mouth, often, once, parent, thing, vegetable"
  ),
  g6(
    "cheonjae-kim", 9, "How Can I Get to the Market?", "transit-directions",
    "Public transit directions (Take Bus Number... and get off at...)",
    "대중교통 길 안내하기(Take Bus... and get off at...)",
    [
      "How can I get to the market? - Take Bus Number 8 and get off at the hospital.",
      "It's near the hospital.",
    ],
    "center, get off, hospital, miss, near, number, restaurant, start, subway, train"
  ),
  g6(
    "cheonjae-kim", 10, "Who Painted the Picture?", "past-who-did",
    "Subject question with Who + past simple verb (no did)",
    "Who + 과거동사로 행위자 묻고 ~ did로 답하기",
    [
      "Who painted the picture? - Sin Saimdang did.",
      "Did you say Sin Saimdang?",
    ],
    "choose, goal, hard, over, poor, score, win"
  ),
  g6(
    "cheonjae-kim", 11, "Why Are You So Happy?", "reasons-because",
    "Why are you...? - Because + subject + past verb",
    "Why로 감정 이유 묻고 Because + 과거동사로 답하기",
    [
      "Why are you so happy? - Because I won the game.",
      "That's great! / That's too bad. / Don't worry.",
    ],
    "because, glad, lose, why"
  ),
  g6(
    "cheonjae-kim", 12, "We Should Save the Earth", "environment-suggestions",
    "Obligation (should + base verb) & suggestion (How about -ing?)",
    "should + 동사원형으로 의무 말하기 & How about -ing? 제안",
    [
      "We should save energy.",
      "How about using the stairs? - That's a good idea.",
    ],
    "campaign, climbing, earth, energy, face, light, plastic, recycle, save, should, stairs, stop, turn off"
  ),

  // ── 3. Cheonjae (Lee, 2022) ───────────────────────────────────────────────
  g6(
    "cheonjae-lee", 1, "I'm in the Sixth Grade", "grade-ordinals",
    "Ordinals + the & spelling names",
    "서수 + the로 학년 말하기 & 이름 철자 묻고 답하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "How do you spell your name? - L-U-C-A-S.",
    ],
    "floor, grade, room, second, spell, spoon, third"
  ),
  g6(
    "cheonjae-lee", 2, "When Is the Dance Festival?", "dates-months",
    "When is...? + on + month + ordinal date",
    "날짜 묻고 on + 달 + 서수 날짜로 답하기",
    [
      "When is Earth Day? - It's on April 22nd.",
      "I can't wait.",
    ],
    "also, child, guitar, hero, mountain, near, party, present, tomorrow, try, twenty-first, twenty-second, twenty-third, wait, week, when"
  ),
  g6(
    "cheonjae-lee", 3, "How Can I Get to the Museum?", "transit-directions",
    "Subway transit directions (Take Subway Line... and get off at...)",
    "지하철 길 안내하기 & 옆(next to) 위치 설명",
    [
      "How can I get to Fun Museum? - Take Subway Line 4 and get off at Fun Museum.",
      "It's next to the toy shop.",
    ],
    "ask, behind, between, bus, by, culture, garden, get off, idea, line, over, restaurant, street, subway, worry"
  ),
  g6(
    "cheonjae-lee", 4, "I Have a Headache", "health",
    "Health symptoms (I have a...) & advice",
    "건강 증상 묻고 답하기(I have a ~)와 약/휴식 조언",
    [
      "What's wrong? - I have a stomachache.",
      "Take some medicine and get some rest.",
    ],
    "drum, fast, fever, fox, headache, medicine, mouth, nurse, office, rest, runny nose, stomachache, warm, wrong"
  ),
  g6(
    "cheonjae-lee", 5, "I'm Going to Bake Cookies", "future-going-to",
    "Future plans with be going to + base verb",
    "be going to + 동사원형으로 오후 계획 말하기",
    [
      "What are you going to do this afternoon? - I'm going to bake cookies.",
      "Have a good time!",
    ],
    "bake, brave, build, cookie, dish, listen, member, parent, stay, wash"
  ),
  g6(
    "cheonjae-lee", 6, "How Often Do You Wash Your Hands?", "frequency-habits",
    "Frequency expressions (How often / Three times a day)",
    "How often으로 생활 습관 빈도 묻고 답하기",
    [
      "How often do you wash your hands? - Three times a day.",
      "Good for you.",
    ],
    "badminton, comic book, habit, hand, hour, often, once, only, sleep, speak, twice, vegetable"
  ),
  g6(
    "cheonjae-lee", 7, "Jua Is Faster Than Sora", "comparatives",
    "Who is comparative, A or B? - A is -er than B",
    "Who is 비교급, A or B?로 묻고 -er than으로 답하기",
    [
      "Who is faster, Jua or Sora? - Jua is faster than Sora.",
      "How fast!",
    ],
    "basket, butter, collect, heavy, horse, or, quiz, than, which"
  ),
  g6(
    "cheonjae-lee", 8, "Who Drew This Painting", "past-who-did",
    "Subject question with Who + past simple irregular verb",
    "Who + 불규칙 과거동사로 인물 묻고 ~ did로 답하기",
    [
      "Who drew this painting? - Van Gogh did.",
      "I think it's great.",
    ],
    "around, bright, invent, king, letter, moon, place, rose, wife"
  ),
  g6(
    "cheonjae-lee", 9, "What Season Do You Like?", "seasons",
    "Favorite season with because clause",
    "좋아하는 계절과 이유(because) 함께 말하기",
    [
      "What season do you like? - I like fall because the leaves are colorful.",
      "Same here.",
    ],
    "again, because, fall, leaf, sea cow, sea grass, season, skate, slow, spring, train, winter"
  ),
  g6(
    "cheonjae-lee", 10, "Do You Know Anything About Hanok?", "culture-knowledge",
    "Asking about cultural knowledge (Do you know anything about...?)",
    "한국 전통 문화(한옥 등)에 대해 아는지 묻고 답하기",
    [
      "Do you know anything about hanok? - Yes, I do. It's a traditional Korean house.",
      "I have no idea.",
    ],
    "anything, rock, traditional, window"
  ),
  g6(
    "cheonjae-lee", 11, "We Should Save the Earth", "environment-suggestions",
    "should + base verb & What about + verb-ing?",
    "should + 동사원형과 What about + 동사-ing? 제안",
    [
      "We should recycle things.",
      "What about recycling cans and plastic bottles?",
    ],
    "clothes, cycle, energy, kitchen, light, plastic, save, should, tail"
  ),
  g6(
    "cheonjae-lee", 12, "Will You Come to My Graduation?", "food-appearance-more",
    "Future invitation (Will you come to...?) & polite reply",
    "Will you come to...?로 초대하고 정중히 답하기",
    [
      "Will you come to my graduation? - Sure, I will. / Sorry, I'd love to, but I can't.",
      "Congratulations!",
    ],
    "actor, congratulation, graduation, ticket",
    { supportPoolKey: "invitations" }
  ),

  // ── 4. DongA (Jeong, 2022) — includes Phonics ─────────────────────────────
  g6(
    "donga", 1, "I'm in the Sixth Grade", "grade-ordinals",
    "Ordinals + the for grades and clubs",
    "서수 + the로 학년 말하기 & 동아리 묻고 답하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "What club are you in? - I'm in the book club.",
    ],
    "activity, child, club, cousin, first, food, grade, history, second, third",
    { phonics: "th /θ/" }
  ),
  g6(
    "donga", 2, "What Would You Like to Have?", "food-appearance-more",
    "Polite ordering (What would you like to have? - I'd like to have...)",
    "would like to have로 음식 주문하고 맛 표현하기",
    [
      "What would you like to have? - I'd like to have a potato pizza, please.",
      "It's sweet.",
    ],
    "after, ahead, arrive, beef, cream, fruit, ice, restaurant, salty, sour, spaghetti, sweet, would",
    { phonics: "ch /tʃ/", supportPoolKey: "food" }
  ),
  g6(
    "donga", 3, "I Have a Runny Nose", "health",
    "Health symptoms (I have a...) & advice",
    "증상 묻고 답하기(I have a ~)와 따뜻한 물 조언",
    [
      "What's wrong? - I have a runny nose.",
      "Take this with warm water.",
    ],
    "become, feel, fever, hard, headache, man, nose, nurse, of, rest, sick, stomachache, toothache, war, warm, wrong",
    { phonics: "st /st/" }
  ),
  g6(
    "donga", 4, "When Is the Field Trip?", "dates-months",
    "When is...? + on + month + ordinal date",
    "현장체험학습 날짜 묻고 on + 달 + 서수 날짜로 답하기",
    [
      "When is the field trip? - It's on May 22nd.",
      "I'm sorry?",
    ],
    "butter, center, clothes, cover, fall, field, hit, inside, sell, sugar, thirteenth, twenty-first, twenty-second, twenty-third, when",
    { phonics: "ay /eɪ/" }
  ),
  g6(
    "donga", 5, "How About Turning Off the Water?", "environment-suggestions",
    "How about + verb-ing? & We should + base verb",
    "How about + 동사-ing? 제안과 We should 의무 표현",
    [
      "How about turning off the water?",
      "We should save energy.",
    ],
    "around, recycle, earth, energy, light, off, plastic, save, should, stairs, walk",
    { phonics: "sh /ʃ/" }
  ),
  g6(
    "donga", 6, "Do You Know Anything About Yakgwa?", "culture-knowledge",
    "Cultural knowledge question & good at + verb-ing",
    "전통 음식에 대해 아는지 묻고 답하기 & good at -ing",
    [
      "Do you know anything about yakgwa? - Yes, I do. It's a traditional Korean cookie. / No, I don't.",
      "You're good at dancing.",
    ],
    "anything, before, course, ear, fast, finger, foot, only, paint, smell, traditional",
    { phonics: "ow /oʊ/" }
  ),
  g6(
    "donga", 7, "How Often Do You Exercise?", "frequency-habits",
    "Frequency expressions (How often / Four times a week)",
    "How often으로 운동 빈도 묻고 답하기",
    [
      "How often do you exercise? - Four times a week.",
      "Good for you.",
    ],
    "already, condition, exercise, habit, hamburger, month, mouth, often, once, or, twice, week",
    { phonics: "ee /iː/" }
  ),
  g6(
    "donga", 8, "Why Are You Happy?", "reasons-because",
    "Why are you...? - Because + past simple clause",
    "Why로 이유 묻고 Because + 과거동사로 답하기",
    [
      "Why are you happy? - Because I won the soccer game.",
      "Don't worry.",
    ],
    "because, break, congratulate, fix, miss, score, tomorrow, upset, why, win, worry",
    { phonics: "br /br/" }
  ),
  g6(
    "donga", 9, "I'm Going to Walk the Dog", "future-going-to",
    "Future plans with be going to + base verb",
    "be going to + 동사원형으로 내일 계획 말하기",
    [
      "What are you going to do tomorrow? - I'm going to go to the library.",
      "Have a good time!",
    ],
    "by, letter, little, plan, project, tell, textbook, ticket, train",
    { phonics: "ea /iː/" }
  ),
  g6(
    "donga", 10, "I'm Taller Than You", "comparatives",
    "Comparative adjectives + than (taller than)",
    "비교급 + than으로 키·무게 비교하기",
    [
      "I'm taller than you.",
      "Are you sure?",
    ],
    "dream, heavy, horse, into, point, question, rabbit, ready, strong, than, wake, which",
    { phonics: "er /ər/" }
  ),
  g6(
    "donga", 11, "How Can I Get to the Library", "transit-directions",
    "Bus directions (Take Bus Number...) & in front of",
    "버스 길 안내하기 & 앞(in front of) 위치 표현",
    [
      "How can I get to the library? - Take Bus Number 5 and get off at the market.",
      "It's in front of the bank.",
    ],
    "bank, behind, between, front, member, staff, subway",
    { phonics: "nk /ɪŋk/" }
  ),
  g6(
    "donga", 12, "What Do You Think?", "opinions",
    "Opinions (I think it's... / I think so, too / I don't think so)",
    "생각 묻고 동의/반대 의견 말하기",
    [
      "I think it's difficult. What do you think? - I think so, too. / I don't think so.",
      "That's a good idea.",
    ],
    "add, boring, cheap, cry, difficult, easy, expensive, forest, hike, lie, remember, smile, think, woman",
    { phonics: "ing /ɪŋ/" }
  ),

  // ── 5. I-ScreaM (Park, 2022) ──────────────────────────────────────────────
  g6(
    "iscream", 1, "What Grade Are You In?", "grade-ordinals",
    "Ordinals + the for grades and floors",
    "서수 + the로 학년과 교실 층수 말하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "Where's the English classroom? - It's on the third floor.",
    ],
    "first, second, third, fourth, fifth, sixth, floor, grade, all, classroom, holder, place, Vietnam"
  ),
  g6(
    "iscream", 2, "What Do You Want to Be?", "jobs-dreams",
    "want to be a + job & good at + verb-ing",
    "장래희망(want to be)과 특기(good at -ing) 말하기",
    [
      "What do you want to be? - I want to be a scientist.",
      "You're/I'm good at drawing pictures.",
    ],
    "actor, baker, designer, painter, writer, care, catch, dream, future, new, office, rabbit, soccer, throw, work"
  ),
  g6(
    "iscream", 3, "When Is the Field Trip?", "dates-months",
    "Months (Jan–Dec) & on + month + ordinal date",
    "12개월 달 이름과 on + 날짜 표현하기",
    [
      "When is the field trip? - It's on March 21st.",
      "I can't wait.",
    ],
    "January, February, March, April, May, June, July, August, September, October, November, December, daughter, farmer, news, pig, sell, win"
  ),
  g6(
    "iscream", 4, "He Has Short Curly Hair", "food-appearance-more",
    "Appearance (has + hair) & clothing (is wearing)",
    "외모(has)와 옷차림(is wearing) 묻고 답하기",
    [
      "What does he/she look like? - He/She has long straight hair.",
      "What's he/she wearing? - He's/She's wearing a blue jacket.",
    ],
    "small, curly, straight, short, dress, painting, party, people, piano, ribbon",
    { supportPoolKey: "appearance" }
  ),
  g6(
    "iscream", 5, "How Often Do You Exercise?", "frequency-habits",
    "Frequency expressions (How often / Three times a week)",
    "How often으로 식습관/운동 빈도 묻고 답하기",
    [
      "How often do you eat fast food? - Three times a week.",
      "Good for you!",
    ],
    "often, brush, teeth, exercise, eat, vegetable, habit, month, once, time, twice, week"
  ),
  g6(
    "iscream", 6, "I'm Going to Go on a Trip", "future-going-to",
    "be going to + go ~ing & phone greeting (This is Hana.)",
    "be going to + go ~ing 미래 계획 & 전화 인사",
    [
      "What are you going to do this weekend? - I'm going to go swimming.",
      "Hello? - Hi, Kaya. This is Hana.",
    ],
    "fishing, hiking, trip, shopping, swimming, buy, film"
  ),
  g6(
    "iscream", 7, "What Season Do You Like?", "seasons",
    "Favorite season with because clause",
    "좋아하는 계절 묻고 because로 이유 말하기",
    [
      "What season do you like? - I like spring.",
      "I like spring because it's nice and warm.",
    ],
    "season, spring, summer, fall, winter, beautiful, because, bright, build, candy, colorful, delicious, inside, leaf, race, snowman, store"
  ),
  g6(
    "iscream", 8, "I'm Faster Than You", "comparatives",
    "Comparative adjectives (-er / doubling / -ier) + than",
    "Who's 비교급?으로 묻고 -er than으로 답하기",
    [
      "Who's faster? - I'm faster than you.",
      "I don't think so.",
    ],
    "bigger, faster, heavier, longer, stronger, taller, again, but, doughnut, kilogram, older, river, than, think, tower, who, which"
  ),
  g6(
    "iscream", 9, "How Can I Get to the Museum?", "transit-directions",
    "Subway transit directions (Take Subway Line... and get off at...)",
    "지하철 노선과 내릴 역 안내하기",
    [
      "How can I get to the zoo? - Take Subway Line 4 and get off at the Zoo.",
      "Sorry?",
    ],
    "subway, taxi, train, behind, between, front, land, line, number, off, top"
  ),
  g6(
    "iscream", 10, "I'd Like to Have the Fruit Salad", "food-appearance-more",
    "Polite food ordering (I'd like to have...) & taste adjectives",
    "I'd like to have로 주문하고 음식 맛 설명하기",
    [
      "What would you like to have? - I'd like to have the fruit salad.",
      "It's sweet.",
    ],
    "fruit, salad, spaghetti, steak, hot, salty, sour, sweet",
    { supportPoolKey: "food" }
  ),
  g6(
    "iscream", 11, "Do You Know About Songpyeon?", "culture-knowledge",
    "Do you know about...? & How about + verb-ing?",
    "송편 등 전통문화 아는지 묻고 만들기 제안하기",
    [
      "Do you know about songpyeon? - Yes, I do. / No, I don't.",
      "How about making songpyeon?",
    ],
    "catch, clothing, delicious, game, Korean, paper, stay, stone, throw, traditional"
  ),
  g6(
    "iscream", 12, "We Should Save the World", "environment-suggestions",
    "We should + base verb & Don't forget to + base verb",
    "We should와 Don't forget to로 환경 보호 제안하기",
    [
      "We should save the world.",
      "Don't forget to recycle cans and bottles.",
    ],
    "recycle, can, bottle, reuse, paper, light, water, use, stairs, Earth, energy, forest, hour, plastic, quickly, save, voice"
  ),

  // ── 6. Mirae (Kang, 2022) — includes Phonics & L6/L12 fixes ───────────────
  g6(
    "mirae", 1, "I'm in the Sixth Grade", "grade-ordinals",
    "Ordinals first–sixth + the for grades and floors",
    "서수(first~sixth) + the로 학년과 층수 말하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "It's on the second floor.",
    ],
    "first, second, third, fourth, fifth, sixth",
    { phonics: "fl /fl/ (floor, flower, fly)" }
  ),
  g6(
    "mirae", 2, "I Want to Be a Cook", "jobs-dreams",
    "want to be a + job & want to + base verb",
    "want to be a + 직업으로 장래희망과 이유 말하기",
    [
      "What do you want to be? - I want to be a cook.",
      "I want to cook delicious food.",
    ],
    "car designer, cook, doctor, pilot, scientist, writer",
    { phonics: "pl /pl/ (plan, plant, play, please)" }
  ),
  g6(
    "mirae", 3, "I Have a Headache", "health",
    "Health symptoms (I have a...) & advice",
    "증상 묻고 답하기(I have a ~)와 휴식 조언하기",
    [
      "What's wrong? - I have a headache.",
      "Take some medicine and get some rest.",
    ],
    "fever, headache, runny nose, stomachache, toothache",
    { phonics: "ong /ɔːŋ/ (long, song, wrong)" }
  ),
  g6(
    "mirae", 4, "When Is Your Birthday?", "dates-months",
    "Months (Jan–Dec) & on + month + ordinal date",
    "12개월 달 이름과 on + 생일 날짜 말하기",
    [
      "When is your birthday? - It's on May 18th.",
      "I can't wait.",
    ],
    "January, February, March, April, May, June, July, August, September, October, November, December",
    { phonics: "wh /w/ (what, when, where, white)" }
  ),
  g6(
    "mirae", 5, "How Much Are These Socks?", "food-appearance-more",
    "Plural shopping prices (How much are these...? - They are ... won)",
    "복수 물건 가격 묻고 답하기(How much are / They are)",
    [
      "How much are these shoes? - They are ten thousand won.",
      "May I help you? - Yes, please.",
    ],
    "gloves, shoes, socks, sunglasses, hundred, thousand",
    { phonics: "oo /ʊ/ (book, cookie, good, look)", supportPoolKey: "prices" }
  ),
  g6(
    "mirae", 6, "I Know About It", "culture-knowledge",
    "Asking about cultural knowledge (Do you know anything about...?)",
    "다른 나라 문화에 대해 아는지 묻고 답하기",
    [
      "Do you know anything about non la? - Yes, I know about it. / No, I have no idea.",
      "It's a Vietnamese hat.",
    ],
    "Chinese toy, Korean cookie, Korean dance, Korean drink, Korean game, Korean house, Vietnamese hat",
    { phonics: "ou /aʊ/ (about, cloud, house, mountain)" }
  ),
  g6(
    "mirae", 7, "How Can I Get to the Museum?", "transit-directions",
    "Subway transit directions & near location preposition",
    "지하철 길 안내하기 & 근처(near) 위치 말하기",
    [
      "How can I get to the museum? - Take subway line 2 and get off at the city hall.",
      "It's near the city hall.",
    ],
    "bookstore, city hall, museum, music hall, police station, bus, subway",
    { phonics: "ee /iː/ (green, meet, see, sleep, tree)" }
  ),
  g6(
    "mirae", 8, "I'm Stronger Than You", "comparatives",
    "Comparative adjectives (-er / doubling / -ier) + than",
    "Who is 비교급?으로 묻고 -er than으로 답하기",
    [
      "Who is stronger? - Kobby is stronger than Pablo.",
      "That's not right.",
    ],
    "bigger, faster, heavier, longer, stronger, taller",
    { phonics: "er /ər/ (brother, faster, stronger)" }
  ),
  g6(
    "mirae", 9, "What Do You Think?", "opinions",
    "Opinions (What do you think? - I think it's... / I don't think so)",
    "의견 묻고 동의/반대 표현 말하기",
    [
      "What do you think? - I think so, too. / I don't think so.",
      "I think it's boring.",
    ],
    "boring, fun, difficult, easy, cheap, expensive",
    { phonics: "sk /sk/ (skate, skater, ski, skier, sky)" }
  ),
  g6(
    "mirae", 10, "How Often Do You Work Out?", "frequency-habits",
    "Frequency expressions & should advice",
    "How often으로 빈도 묻고 should로 조언하기",
    [
      "How often do you work out? - Twice a week.",
      "You should work out more often.",
    ],
    "brush your teeth, eat vegetables, get up early, wash your hands, work out",
    { phonics: "sh /ʃ/ (brush, should, show, wash)" }
  ),
  g6(
    "mirae", 11, "How About Planting Trees?", "environment-suggestions",
    "Suggestions with How about + verb-ing?",
    "How about + 동사-ing?로 환경 보호 제안하기",
    [
      "How about picking up trash? - That's a good idea.",
      "Let me see.",
    ],
    "pick up trash, plant trees, recycle cans and bottles, turn off the lights, turn off the water, use a cup",
    { phonics: "tr /tr/ (train, trip, true)" }
  ),
  g6(
    "mirae", 12, "What Are You Going to Do This Afternoon?", "future-going-to",
    "Future plans with be going to + base verb",
    "be going to + 동사원형으로 오늘 오후 계획 말하기",
    [
      "What are you going to do this afternoon? - I'm going to visit a new middle school.",
      "Congratulations!",
    ],
    "join a soccer club, make a video, play the violin, stay home, visit a new middle school, write a letter",
    { phonics: "ay /eɪ/ (day, may, play, say, stay, today)" }
  ),

  // ── 7. Visang (Woo, 2022) ─────────────────────────────────────────────────
  g6(
    "visang", 1, "My Classroom Is on the Third Floor", "grade-ordinals",
    "Ordinals + the for floors & There are + plural",
    "서수 + the로 층수 말하기 & There are 복수 표현",
    [
      "Where is the art room? - It's on the sixth floor.",
      "There are two brushes.",
    ],
    "climb, fifth, first, floor, fourth, place, second, sixth, third, whale"
  ),
  g6(
    "visang", 2, "Why Are You Sad?", "reasons-because",
    "Why are you...? - Because + clause (can't / past verb)",
    "Why로 감정 이유 묻고 Because로 답하기",
    [
      "Why are you sad? - Because I can't find my dog.",
      "Don't worry.",
    ],
    "bike, break, bring, excited, funny, happy, late, move, pet, present, sad, test, upset, worried"
  ),
  g6(
    "visang", 3, "When Is the Book Festival?", "dates-months",
    "Months (Jan–Dec) & on + month + ordinal date",
    "12개월 달 이름과 on + 행사 날짜 말하기",
    [
      "When is the book festival? - It's on October 30th.",
      "I can't wait.",
    ],
    "April, August, December, drop, February, forget, January, July, June, March, May, November, October, September"
  ),
  g6(
    "visang", 4, "I Have a Headache", "health",
    "Health symptoms (I have a...) & advice",
    "증상 묻고 답하기(I have a ~)와 약/휴식 조언",
    [
      "What's wrong? - I have a headache.",
      "Take this medicine and get some rest.",
    ],
    "carrot, cold, cool, fever, headache, runny nose, skin, stomachache, sugar, toothache, warm"
  ),
  g6(
    "visang", 5, "A Basketball Is Bigger Than a Baseball", "comparatives",
    "Comparative adjectives + than (bigger than)",
    "비교급 + than으로 크기·무게·속도 비교하기",
    [
      "A basketball is bigger than a baseball.",
      "That's right. / That's not right.",
    ],
    "bigger, cheaper, clear, faster, heavier, high, longer, nature, taller"
  ),
  g6(
    "visang", 6, "I'm Going to Go Camping", "future-going-to",
    "be going to + go ~ing future plans",
    "be going to + go ~ing로 주말 계획 말하기",
    [
      "What are you going to do this weekend? - I'm going to go camping.",
      "That's a good plan.",
    ],
    "baseball, camping, drawing, farm, join, memory, rock, sunset, visit, watch, weekend"
  ),
  g6(
    "visang", 7, "How Was Your Trip?", "past-who-did",
    "Past impressions (How was...?) & be famous for",
    "과거 여행 소감 묻고 답하기 & 유명한 것 말하기",
    [
      "How was your trip? - It was great. I went to a museum.",
      "It is famous for Vincent van Gogh.",
    ],
    "boat, cooking, famous, festival, fly, kite, meet, museum, picture, ride, sea, talk, travel, trip, write"
  ),
  g6(
    "visang", 8, "How Often Do You Brush Your Teeth?", "frequency-habits",
    "Frequency expressions & How about + verb-ing?",
    "How often으로 빈도 묻고 How about -ing?로 제안하기",
    [
      "How often do you brush your teeth? - Three times a day.",
      "How about brushing your teeth more often?",
    ],
    "breakfast, brush, clean, dinner, early, exercise, habit, hands, plan, soap, teeth, toy, twice, wash"
  ),
  g6(
    "visang", 9, "Do You Know Anything About Jupiter?", "culture-knowledge",
    "Knowledge questions (Do you know anything about...?) & planets/ordinals",
    "행성·지식에 대해 아는지 묻고 서수로 설명하기",
    [
      "Do you know anything about Jupiter? - Yes, I do. It's the fifth planet from the Sun. / No, I don't.",
      "I have no idea.",
    ],
    "bright, colorful, Earth, find, Jupiter, Mars, Mercury, planet, ring, sand, Saturn, space, story, Sun, Venus"
  ),
  g6(
    "visang", 10, "Don't Forget to Use a Cup", "environment-suggestions",
    "Reminders (Don't forget to + base verb) & should",
    "Don't forget to + 동사원형 & We should 환경 보호 표현",
    [
      "Don't forget to use a cup.",
      "We should save water.",
    ],
    "beach, bottle, can, cup, family, light, paper, plastic, plastic bag, recycle, save, sick, stair, turn off"
  ),
  g6(
    "visang", 11, "What Do You Think?", "opinions",
    "Opinions (What do you think? - I think it's...)",
    "의견 묻고 동의/반대 및 생각 말하기",
    [
      "What do you think? - I think so, too. / I don't think so.",
      "I think it's easy.",
    ],
    "boring, difficult, easy, exciting, face, fun, hamburger, scary, small, worry"
  ),
  g6(
    "visang", 12, "I Want to Be a Gardener", "jobs-dreams",
    "want to be a + job & encouragement",
    "want to be a + 직업으로 장래희망 묻고 답하기",
    [
      "What do you want to be? - I want to be a gardener.",
      "You can do it.",
    ],
    "comic book, designer, dream, fan, firefighter, gardener, hero, learn, scientist, soccer player, writer"
  ),

  // ── 8. YBM (Choi, 2022) ───────────────────────────────────────────────────
  g6(
    "ybm-choi", 1, "I'm in the Sixth Grade", "grade-ordinals",
    "Ordinals first–sixth + the for grades and school floors",
    "서수 + the로 학년과 교실 층수 말하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "It's on the fourth floor.",
    ],
    "first, second, third, fourth, fifth, sixth, floor, grade, classroom, art room, computer room, eco room, science room"
  ),
  g6(
    "ybm-choi", 2, "What Do You Want to Be?", "jobs-dreams",
    "want to be a + job & good at + verb-ing",
    "장래희망(want to be)과 특기(good at -ing) 말하기",
    [
      "What do you want to be? - I want to be a story writer.",
      "You're good at writing stories.",
    ],
    "astronaut, car designer, cook, musical actor, nurse, painter, pianist, pilot, scientist, soccer player, story writer, zookeeper, dream, job, listen"
  ),
  g6(
    "ybm-choi", 3, "When Is Your Birthday?", "dates-months",
    "Months (Jan–Dec), on + date & party invitation",
    "12개월 달 이름, on + 날짜 & 생일 파티 초대",
    [
      "When is your birthday? - It's on May 12th.",
      "Can you come to my birthday party? - Sure, I can. / Sorry. I can't.",
    ],
    "January, February, March, April, May, June, July, August, September, October, November, December, win"
  ),
  g6(
    "ybm-choi", 4, "What's Wrong?", "health",
    "Health symptoms (I have a...) & You should advice",
    "증상 묻고 답하기(I have a ~)와 should 조언하기",
    [
      "What's wrong? - I have a fever.",
      "You should take some medicine.",
      "That's too bad.",
    ],
    "cold, fever, headache, runny nose, toothache, brush your teeth, medicine, rest, doctor, drink, warm"
  ),
  g6(
    "ybm-choi", 5, "Who Painted This Picture?", "past-who-did",
    "Subject question with Who + irregular past verb",
    "Who + 불규칙 과거동사로 인물 묻고 ~ did로 답하기",
    [
      "Who made this ship? - Yi Sunsin did.",
      "Excuse me?",
    ],
    "broke, built, drew, made, painted, wrote, airplane, hero, letter, sand, save"
  ),
  g6(
    "ybm-choi", 6, "I'm Going to Play Soccer", "future-going-to",
    "Future plans with be going to + base verb",
    "be going to + 동사원형으로 주말 계획 말하기",
    [
      "What are you going to do this weekend? - I'm going to play soccer.",
      "Have a good time.",
    ],
    "do a science project, do face painting, do taekwondo, make an eco-bag, play soccer, see a soccer game, sing a song, stay home, visit my grandmother, watch a movie, farm camp"
  ),
  g6(
    "ybm-choi", 7, "I'd Like to Have Watermelon Juice", "food-appearance-more",
    "Polite ordering (I'd like to have...) & taste (How's your...?)",
    "I'd like to have로 주문하고 맛 묻고 답하기",
    [
      "What would you like to have? - I'd like to have cheese spaghetti.",
      "How's your cheese spaghetti? - It's salty.",
    ],
    "beefsteak, carrot, cheese, chocolate, egg, fruit, sandwich, vegetable, watermelon, delicious, hot, salty, sweet, restaurant",
    { supportPoolKey: "food" }
  ),
  g6(
    "ybm-choi", 8, "Who Is Faster?", "comparatives",
    "Who/Which is comparative + -er than sentences",
    "Who/Which로 비교하며 묻고 -er than으로 답하기",
    [
      "Who is faster? - Mina is faster than Minjun.",
      "Which is faster, the blue car or the red car? - The blue car is faster than the red car.",
    ],
    "bigger, faster, heavier, longer, smaller, stronger, taller, than, choose, gray, line"
  ),
  g6(
    "ybm-choi", 9, "How Can I Get to the Library?", "transit-directions",
    "Transit (by subway / on foot) & location prepositions",
    "교통수단(by/on foot)과 위치(in front of) 안내하기",
    [
      "How can I get to the library? - You can get there by subway.",
      "It's in front of the bank.",
    ],
    "bank, hospital, library, market, station, zoo, by bus, by subway, by taxi, by train, on foot, between, in front of, next to"
  ),
  g6(
    "ybm-choi", 10, "How Often Do You Eat Breakfast?", "frequency-habits",
    "Frequency expressions (How often / Three times a day)",
    "How often으로 습관 빈도 묻고 답하기",
    [
      "How often do you brush your teeth? - Three times a day.",
      "Good for you.",
    ],
    "once, twice, often, brush your teeth, eat breakfast, eat fast food, exercise, wash your hands"
  ),
  g6(
    "ybm-choi", 11, "Do You Know about the Space Station?", "culture-knowledge",
    "Knowledge questions (Do you know about...?)",
    "우주 정거장 등 대상에 대해 아는지 묻고 답하기",
    [
      "Do you know about the space station? - Yes, I know about it. / No, I have no idea.",
      "It's a home for astronauts.",
    ],
    "astronaut, sleeping bag, space food, space station, know, city, drink, place, traditional"
  ),
  g6(
    "ybm-choi", 12, "Why Are You Happy?", "reasons-because",
    "Why are you...? - Because + past simple verb",
    "Why로 감정 이유 묻고 Because + 과거동사로 답하기",
    [
      "Why are you happy? - Because I won the basketball game.",
      "I feel the same.",
    ],
    "angry, happy, sad, tired, worried, because, feel, same, why, congratulation, middle school, present, miss"
  ),

  // ── 9. YBM (Kim, 2022) ────────────────────────────────────────────────────
  g6(
    "ybm-kim", 1, "What Grade Are You In?", "grade-ordinals",
    "Ordinals first–sixth + the & school clubs",
    "서수 + the로 학년 말하기 & 동아리 묻고 답하기",
    [
      "What grade are you in? - I'm in the sixth grade.",
      "What club are you in? - I'm in the soccer club.",
    ],
    "club, floor, grade, group, member, mountain, race, team, win, first, second, third, fourth, fifth, sixth"
  ),
  g6(
    "ybm-kim", 2, "I'm Going to Bake Cookies", "future-going-to",
    "Future plans (be going to) & be interested in",
    "be going to + 동사원형으로 방과 후 계획 말하기",
    [
      "What are you going to do after school? - I'm going to bake cookies.",
      "I'm interested in music.",
    ],
    "center, drum, early, future, guitar, interest, moon, travel, weekend"
  ),
  g6(
    "ybm-kim", 3, "How About Planting Trees?", "environment-suggestions",
    "How about + verb-ing? & We should + base verb",
    "How about -ing? 제안과 We should 의무 표현",
    [
      "How about planting trees? - Sounds good.",
      "We should save the Earth.",
    ],
    "campaign, energy, guess, hour, light, off, point, save, should, use, world"
  ),
  g6(
    "ybm-kim", 4, "When Is the School Festival?", "dates-months",
    "Months (Jan–Dec), on + date & party invitation",
    "12개월 달 이름과 on + 날짜, 초대 표현하기",
    [
      "When is the school festival? - It's on November 12th.",
      "Can you come to my birthday party?",
    ],
    "again, before, clothes, festival, number, party, puppy, tail, twenty-first, when, January, February, March, April, May, June, July, August, September, October, November, December"
  ),
  g6(
    "ybm-kim", 5, "How Often Do You Exercise?", "frequency-habits",
    "Frequency expressions (How often / four times a week)",
    "How often으로 운동 빈도 묻고 답하기",
    [
      "How often do you exercise? - I exercise four times a week.",
      "Good for you!",
    ],
    "brush, children, enough, habit, hand, life, meat, month, often, present, stay, twice, wash"
  ),
  g6(
    "ybm-kim", 6, "Your Ice Cream Is Bigger Than Mine", "comparatives",
    "Comparatives + than & possessive pronouns (mine / yours)",
    "비교급 + than과 소유대명사(mine / yours) 쓰기",
    [
      "Which is bigger, my ice cream or yours? - Your ice cream is bigger than mine.",
      "I don't think so.",
    ],
    "above, bridge, cool, gate, golden, heavy, people, strong, than, think, which"
  ),
  g6(
    "ybm-kim", 7, "How Can I Get to the Police Station?", "transit-directions",
    "Transit (by subway) & location preposition (behind)",
    "교통수단(by subway)과 위치(behind) 안내하기",
    [
      "How can I get to the police station? - You can get there by subway.",
      "It's behind the bank.",
    ],
    "airplane, ask, behind, building, bus, by, front, gallery, hospital, line, miss, police, station, stop, subway"
  ),
  g6(
    "ybm-kim", 8, "I Want to Be a Drone Pilot", "jobs-dreams",
    "want to be a + job & good at + verb-ing",
    "장래희망(want to be)과 특기(good at -ing) 말하기",
    [
      "What do you want to be? - I want to be a drone pilot.",
      "I'm good at flying drones.",
    ],
    "area, dinosaur, director, end, newspaper, printer, programmer, safe, story"
  ),
  g6(
    "ybm-kim", 9, "Who Painted the Picture", "past-who-did",
    "Subject question with Who + past simple verb",
    "Who + 과거동사로 행위자 묻고 과거형으로 답하기",
    [
      "Who painted the picture? - Van Gogh painted it.",
      "Did you say Yi Sunsin?",
    ],
    "back, brave, finish, hero, invent, king, letter, map, nature, rabbit, say, ship, unbelievable, war"
  ),
  g6(
    "ybm-kim", 10, "What Season Do You Like?", "seasons",
    "Favorite season with because clause",
    "좋아하는 계절 묻고 because로 이유 말하기",
    [
      "What season do you like? - I like autumn because the leaves are colorful.",
      "Thanks for helping me.",
    ],
    "answer, arrive, autumn, away, because, clear, coat, full, land, leaf, memory, queen, season, smile, spring"
  ),
  g6(
    "ybm-kim", 11, "I Think It Looks Bright", "opinions",
    "Opinions with look + adj & I think...",
    "looks + 형용사로 인상 말하기 & 의견 동의하기",
    [
      "The sky looks dark. What do you think? - I think so, too.",
      "I think it looks bright.",
    ],
    "board, boring, bright, cheap, clever, condition, course, dangerous, dark, quiet, skirt, soft"
  ),
  g6(
    "ybm-kim", 12, "Do You Know Anything About Jige?", "culture-knowledge",
    "Cultural knowledge question (Do you know anything about...?)",
    "전통 문화(지게 등)에 대해 아는지 묻고 답하기",
    [
      "Do you know anything about jige? - Yes, I do. It's a traditional Korean carrier.",
      "I have no idea.",
    ],
    "afraid, bean, call, carry, culture, holiday, Internet, public, soup, street, traditional"
  ),
];

// ── Lookup & Expansion Helpers ──────────────────────────────────────────────
export function getGrade6PublisherLessons(
  publisherId: PublisherId
): Grade6TextbookLesson[] {
  return GRADE6_TEXTBOOK_LESSONS.filter(
    (l) => l.publisherId === publisherId
  ).sort((a, b) => a.lesson - b.lesson);
}

export function findGrade6Lesson(
  publisherId: PublisherId,
  lessonNo: number
): Grade6TextbookLesson | null {
  return (
    GRADE6_TEXTBOOK_LESSONS.find(
      (l) => l.publisherId === publisherId && l.lesson === lessonNo
    ) ?? null
  );
}

function expandGrade6Alternatives(raw: string): string[] {
  const v = raw.trim().replace(/\s+/g, " ");
  if (!v) return [];

  const norm = v
    .replace(/\bHe\/She's\b/g, "He's/She's")
    .replace(/\bYou're\/I'm\b/g, "You're/I'm");

  const slashTokens = norm.match(/\S+\/\S+/g);
  if (slashTokens) {
    const groups = slashTokens.map((tok) => {
      const punct = (tok.match(/[.?!,]+$/) ?? [""])[0];
      const core = punct ? tok.slice(0, -punct.length) : tok;
      return { tok, parts: core.split("/"), punct };
    });
    const arity = Math.max(...groups.map((g) => g.parts.length));
    const variants: string[] = [];
    for (let i = 0; i < arity; i++) {
      let s = norm;
      for (const g of groups) {
        const part = g.parts[Math.min(i, g.parts.length - 1)];
        s = s.replace(g.tok, part + (/[.?!]$/.test(part) ? "" : g.punct));
      }
      variants.push(s);
    }
    return variants;
  }

  return [norm];
}

export function expandGrade6Expression(raw: string): string[] {
  const out: string[] = [];
  const normalizedRaw = raw.replace(/\s+\/\s+/g, " - ");
  const segments = normalizedRaw.split(/\s+-\s+/);
  for (const seg of segments) {
    for (const variant of expandGrade6Alternatives(seg.trim())) {
      for (const sentence of variant.split(/(?<=[.!?])\s+/)) {
        let s = sentence.trim().replace(/\s+/g, " ");
        if (!s) continue;
        s = s.replace(/\s+([.?!,])/g, "$1");
        if (!/[.!?]$/.test(s)) s += ".";
        if (!out.includes(s)) out.push(s);
      }
    }
  }
  return out;
}

export function getGrade6LessonSentences(l: Grade6TextbookLesson): string[] {
  const out: string[] = [];
  for (const raw of l.expressions) {
    for (const s of expandGrade6Expression(raw)) {
      if (!out.includes(s)) out.push(s);
    }
  }
  return out;
}

export function getGrade6SpeakableWords(l: Grade6TextbookLesson): string[] {
  return l.keyWords.filter((w) => w.length > 1);
}

export function getGrade6LessonSupportWords(l: Grade6TextbookLesson): string[] {
  return l.supportWords.filter((w) => w.length > 1);
}

// ── Grade 6 Slot-word selection (pulls options from each lesson's Key Words / Support) ──
export type Grade6SlotKind =
  | "ordinal"
  | "month-date"
  | "comparative"
  | "future-plan"
  | "frequency"
  | "reason-clause"
  | "season"
  | "eco-action"
  | "eco-ing"
  | "past-who"
  | "place"
  | "transit"
  | "culture-item"
  | "opinion-adj"
  | "job"
  | "symptom"
  | "food-item"
  | "taste-adj"
  | "appearance-hair"
  | "clothing-item"
  | "plural-shop-item";

export function grade6SlotKindFor(
  patternId: string,
  templateEn: string
): Grade6SlotKind | null {
  const t = templateEn.toLowerCase();
  switch (patternId) {
    case "g6-p1":
      return "ordinal";
    case "g6-p2":
      return "month-date";
    case "g6-p3":
      return "comparative";
    case "g6-p4":
      return "future-plan";
    case "g6-p5":
      return "frequency";
    case "g6-p6":
      return "reason-clause";
    case "g6-p7":
      return "season";
    case "g6-p8":
      return t.includes("about") ? "eco-ing" : "eco-action";
    case "g6-p9":
      return "past-who";
    case "g6-p10":
      return t.startsWith("you can get there") ? "transit" : "place";
    case "g6-p11":
      return "culture-item";
    case "g6-p12":
      return "opinion-adj";
    case "g6-p13":
      return "job";
    case "g6-p14":
      return "symptom";
    case "g6-p15":
      return t.startsWith("it's") ? "taste-adj" : "food-item";
    case "g6-p16":
      return t.includes("wearing") ? "clothing-item" : "appearance-hair";
    case "g6-p18":
      return "plural-shop-item";
    default:
      return null;
  }
}

export function getGrade6LessonSlotWords(
  kind: Grade6SlotKind,
  lesson: Grade6TextbookLesson,
  max = 6
): { id: string; english: string }[] {
  const allWords = [...lesson.keyWords, ...lesson.supportWords];
  const lowerSet = new Set(allWords.map((w) => w.toLowerCase()));
  const out: { id: string; english: string }[] = [];
  const add = (id: string, english: string) => {
    const cleanId = id
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!cleanId || out.some((o) => o.id === cleanId || o.english === english)) return;
    out.push({ id: cleanId, english });
  };

  switch (kind) {
    case "ordinal":
      for (const o of ["first", "second", "third", "fourth", "fifth", "sixth"]) {
        if (lowerSet.has(o)) add(o, o);
      }
      break;
    case "month-date":
      for (const d of ["March 14th", "April 22nd", "May 7th", "May 22nd", "October 30th", "November 12th"]) {
        add(d, d);
      }
      break;
    case "comparative":
      for (const c of ["bigger", "faster", "heavier", "longer", "smaller", "stronger", "taller"]) {
        if (lowerSet.has(c)) add(c, c);
      }
      break;
    case "future-plan":
      for (const p of [
        "stay home",
        "bake cookies",
        "play soccer",
        "go swimming",
        "go camping",
        "meet my friends",
        "visit my grandmother",
        "write a letter",
        "join a soccer club",
        "make a video",
      ]) {
        if (lowerSet.has(p) || p === "stay home") add(p, p);
      }
      break;
    case "frequency":
      for (const f of ["once a day", "twice a week", "three times a week", "four times a week"]) {
        add(f, f);
      }
      break;
    case "reason-clause":
      for (const r of ["I won the game", "I got a black belt", "I can't find my dog", "I won the soccer game"]) {
        add(r, r);
      }
      break;
    case "season":
      for (const s of ["spring", "summer", "fall", "autumn", "winter"]) {
        if (lowerSet.has(s)) add(s, s);
      }
      break;
    case "eco-action":
      for (const a of ["save energy", "save water", "recycle cans and bottles", "use a cup", "turn off the lights"]) {
        add(a, a);
      }
      break;
    case "eco-ing":
      for (const a of ["planting trees", "picking up trash", "recycling cans and bottles", "turning off the water", "using the stairs"]) {
        add(a, a);
      }
      break;
    case "past-who":
      for (const p of ["Van Gogh", "Yi Sunsin", "Sin Saimdang", "Hana"]) {
        add(p, p);
      }
      break;
    case "place":
      for (const p of ["library", "bank", "hospital", "museum", "market", "police station", "zoo", "restaurant"]) {
        if (lowerSet.has(p)) add(p, p);
      }
      break;
    case "transit":
      for (const t of ["by subway", "by bus", "by taxi", "by train", "on foot"]) {
        add(t, t);
      }
      break;
    case "culture-item":
      for (const c of ["Tuho", "hanok", "yakgwa", "songpyeon", "non la", "Jupiter", "the space station", "jige"]) {
        add(c, c);
      }
      break;
    case "opinion-adj":
      for (const a of ["fun", "boring", "easy", "difficult", "cheap", "expensive", "safe", "dangerous", "bright", "dark"]) {
        if (lowerSet.has(a)) add(a, a);
      }
      break;
    case "job":
      for (const j of ["cook", "scientist", "designer", "writer", "pilot", "gardener", "doctor", "astronaut", "firefighter", "painter"]) {
        if (lowerSet.has(j)) add(j, j);
      }
      break;
    case "symptom":
      for (const s of ["a cold", "a fever", "a headache", "a runny nose", "a stomachache", "a toothache"]) {
        const bare = s.replace(/^a /, "");
        if (lowerSet.has(bare)) add(bare, s);
      }
      break;
    case "food-item":
      for (const f of ["fruit salad", "cheese spaghetti", "potato pizza", "spaghetti", "steak", "salad", "sandwich"]) {
        add(f, f);
      }
      break;
    case "taste-adj":
      for (const t of ["sweet", "salty", "sour", "spicy", "delicious", "hot"]) {
        if (lowerSet.has(t)) add(t, t);
      }
      break;
    case "appearance-hair":
      for (const h of ["short curly hair", "long straight hair", "long curly hair", "blue eyes"]) {
        add(h, h);
      }
      break;
    case "clothing-item":
      for (const c of ["a yellow shirt", "a blue jacket", "a blue shirt", "blue pants", "a red dress"]) {
        add(c, c);
      }
      break;
    case "plural-shop-item":
      for (const p of ["shoes", "socks", "gloves", "sunglasses"]) {
        if (lowerSet.has(p)) add(p, p);
      }
      break;
  }

  return out.slice(0, max);
}
