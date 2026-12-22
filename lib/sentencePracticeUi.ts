import type {
  Grade,
  PublisherId,
  SentencePattern,
  SentenceSlotOption,
  TextbookLessonMatch,
} from "@/lib/types";
import {
  findTextbookLesson,
  getLessonSlotWords,
  type SlotKind,
  type TextbookLesson,
} from "@/data/grade3Textbooks";
import {
  findGrade4Lesson,
  getGrade4LessonSlotWords,
  type Grade4SlotKind,
  type Grade4TextbookLesson,
} from "@/data/grade4Textbooks";

export interface SubPatternPractice {
  id: string;
  shortLabelEn: string;
  shortLabelKo: string;
  templateEn: string;
  emptyKorean: string;
  options: SentenceSlotOption[];
  defaultOptionId?: string | null;
}

export interface SentenceTypeBadge {
  label: string;
  badgeClass: string;
}

const BADGE_STYLE = {
  question: "bg-sky-50 text-sky-700 border-sky-200/90",
  answer: "bg-emerald-50 text-emerald-700 border-emerald-200/90",
  negative: "bg-rose-50 text-rose-700 border-rose-200/90",
  intro: "bg-violet-50 text-violet-700 border-violet-200/90",
  action: "bg-teal-50 text-teal-700 border-teal-200/90",
  warm: "bg-amber-50 text-amber-800 border-amber-200/90",
};

const SENTENCE_TYPE_BADGE_MAP: Record<string, SentenceTypeBadge> = {
  // Greetings & Introductions
  "hello-greet": { label: "인사", badgeClass: BADGE_STYLE.intro },
  "good-tod": { label: "인사", badgeClass: BADGE_STYLE.intro },
  "intro-im": { label: "자기소개", badgeClass: BADGE_STYLE.intro },
  "my-name-is": { label: "자기소개", badgeClass: BADGE_STYLE.intro },
  "this-is-my": { label: "소개", badgeClass: BADGE_STYLE.intro },
  "hes-my": { label: "가족 소개", badgeClass: BADGE_STYLE.intro },
  "shes-my": { label: "가족 소개", badgeClass: BADGE_STYLE.intro },
  "he-she-trait": { label: "특징 묘사", badgeClass: BADGE_STYLE.intro },
  "she-trait": { label: "특징 묘사", badgeClass: BADGE_STYLE.intro },
  "im-job": { label: "직업 소개", badgeClass: BADGE_STYLE.intro },
  "hes-job": { label: "직업 소개", badgeClass: BADGE_STYLE.intro },
  "shes-job": { label: "직업 소개", badgeClass: BADGE_STYLE.intro },

  // Questions
  "whats-this": { label: "질문", badgeClass: BADGE_STYLE.question },
  "is-it-thing": { label: "확인 질문", badgeClass: BADGE_STYLE.question },
  "is-it-animal": { label: "확인 질문", badgeClass: BADGE_STYLE.question },
  "how-many": { label: "개수 질문", badgeClass: BADGE_STYLE.question },
  "do-you-like": { label: "질문", badgeClass: BADGE_STYLE.question },
  "do-you-have": { label: "질문", badgeClass: BADGE_STYLE.question },
  "can-you": { label: "질문", badgeClass: BADGE_STYLE.question },
  "are-you-feeling": { label: "질문", badgeClass: BADGE_STYLE.question },
  "are-you": { label: "질문", badgeClass: BADGE_STYLE.question },
  "who-is": { label: "질문", badgeClass: BADGE_STYLE.question },
  "want-some-q": { label: "권유 질문", badgeClass: BADGE_STYLE.question },
  "where-is-item": { label: "위치 질문", badgeClass: BADGE_STYLE.question },
  "is-this-your": { label: "주인 확인", badgeClass: BADGE_STYLE.question },
  "how-much-this": { label: "가격 질문", badgeClass: BADGE_STYLE.question },
  "how-old-3rd": { label: "나이 질문", badgeClass: BADGE_STYLE.question },

  // Affirmative Answers & Statements
  "its-thing": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "count-answer": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "i-like": { label: "긍정", badgeClass: BADGE_STYLE.answer },
  "its-color": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "i-have": { label: "긍정", badgeClass: BADGE_STYLE.answer },
  "i-can": { label: "긍정", badgeClass: BADGE_STYLE.answer },
  "its-size": { label: "묘사", badgeClass: BADGE_STYLE.warm },
  "im-feeling": { label: "감정", badgeClass: BADGE_STYLE.warm },
  "im-adj": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "im-age": { label: "나이", badgeClass: BADGE_STYLE.warm },
  "hes-age": { label: "나이", badgeClass: BADGE_STYLE.warm },
  "shes-age": { label: "나이", badgeClass: BADGE_STYLE.warm },
  "its-weather": { label: "날씨", badgeClass: BADGE_STYLE.answer },
  "i-want-food": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "prep-location": { label: "위치 대답", badgeClass: BADGE_STYLE.answer },
  "mine-is": { label: "특징", badgeClass: BADGE_STYLE.warm },
  "its-time-for": { label: "일과 시간", badgeClass: BADGE_STYLE.warm },
  "its-clock": { label: "시각", badgeClass: BADGE_STYLE.answer },
  "its-day": { label: "요일", badgeClass: BADGE_STYLE.answer },
  "have-class": { label: "수업", badgeClass: BADGE_STYLE.warm },
  "im-doing": { label: "현재진행", badgeClass: BADGE_STYLE.answer },
  "shes-doing": { label: "현재진행", badgeClass: BADGE_STYLE.warm },
  "want-this": { label: "구매 표현", badgeClass: BADGE_STYLE.warm },
  "its-won": { label: "가격", badgeClass: BADGE_STYLE.answer },
  "on-weekends-i": { label: "주말 일과", badgeClass: BADGE_STYLE.answer },
  "i-routine": { label: "습관", badgeClass: BADGE_STYLE.warm },

  // Negatives & Prohibitions
  "i-dont-like": { label: "부정", badgeClass: BADGE_STYLE.negative },
  "i-dont-have": { label: "부정", badgeClass: BADGE_STYLE.negative },
  "i-cant": { label: "부정", badgeClass: BADGE_STYLE.negative },
  "cmd-neg": { label: "부정 명령", badgeClass: BADGE_STYLE.negative },
  "dont-please": { label: "부정 명령", badgeClass: BADGE_STYLE.negative },
  "dont-plain": { label: "부정 명령", badgeClass: BADGE_STYLE.negative },
  "im-busy-reason": { label: "거절", badgeClass: BADGE_STYLE.negative },

  // Commands & Suggestions
  "cmd-pos": { label: "지시·부탁", badgeClass: BADGE_STYLE.action },
  "lets-play": { label: "제안", badgeClass: BADGE_STYLE.action },
};

/** Returns a short semantic Korean badge label and style for a split sentence card. */
export function getSentenceTypeBadge(sub: SubPatternPractice): SentenceTypeBadge {
  if (SENTENCE_TYPE_BADGE_MAP[sub.id]) {
    return SENTENCE_TYPE_BADGE_MAP[sub.id];
  }
  if (sub.templateEn.trim().endsWith("?")) {
    return { label: "질문", badgeClass: BADGE_STYLE.question };
  }
  if (/\b(don't|can't|not)\b/i.test(sub.templateEn)) {
    return { label: "부정", badgeClass: BADGE_STYLE.negative };
  }
  return { label: "표현 연습", badgeClass: BADGE_STYLE.answer };
}

export type VocabMetaLookup = Map<string, { korean: string; emoji: string }>;

// ── Korean Hangul Batchim & Josa Helpers ──────────────────────────────────────
const DIGIT_HAS_BATCHIM = new Set(["0", "1", "3", "6", "7", "8"]);

/** Returns true if the final spoken syllable of `korean` has a batchim (받침). */
export function hasBatchim(korean: string): boolean {
  const cleaned = korean
    .trim()
    .replace(/\([^)]*\)/g, "")
    .replace(/[~.?!,\s]+$/g, "");
  if (!cleaned) return false;
  const ch = cleaned[cleaned.length - 1];
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 !== 0;
  }
  if (DIGIT_HAS_BATCHIM.has(ch)) return true;
  if (/^[2459]$/.test(ch)) return false;
  return false;
}

function isRieulBatchim(korean: string): boolean {
  const cleaned = korean
    .trim()
    .replace(/\([^)]*\)/g, "")
    .replace(/[~.?!,\s]+$/g, "");
  if (!cleaned) return false;
  const code = cleaned.charCodeAt(cleaned.length - 1);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 === 8;
  }
  return cleaned.endsWith("1") || cleaned.endsWith("7") || cleaned.endsWith("8");
}

export type JosaType =
  | "은/는"
  | "이/가"
  | "을/를"
  | "이에요/예요"
  | "이야/야"
  | "와/과"
  | "으로/로";

export function josa(korean: string, type: JosaType): string {
  const batchim = hasBatchim(korean);
  switch (type) {
    case "은/는":
      return batchim ? "은" : "는";
    case "이/가":
      return batchim ? "이" : "가";
    case "을/를":
      return batchim ? "을" : "를";
    case "이에요/예요":
      return batchim ? "이에요" : "예요";
    case "이야/야":
      return batchim ? "이야" : "야";
    case "와/과":
      return batchim ? "과" : "와";
    case "으로/로":
      if (!batchim || isRieulBatchim(korean)) return "로";
      return "으로";
  }
}

export function withJosa(korean: string, type: JosaType): string {
  return `${korean}${josa(korean, type)}`;
}

/**
 * Cleans raw bracket placeholders and fallback parenthesized particles
 * (used for display clarity on Grade 5–6 or generic fallback Korean lines).
 */
export function cleanKoreanDisplay(text: string): string {
  if (!text) return "";
  return text
    .replace(/\[\s*___\s*\]/g, "___")
    .replace(/을\(를\)/g, "를")
    .replace(/이\(가\)/g, "가")
    .replace(/은\(는\)/g, "는")
    .replace(/와\(과\)/g, "와")
    .replace(/\(이\)에요/g, "예요")
    .replace(/\(이\)야/g, "야")
    .replace(/\s+/g, " ")
    .trim();
}

/** Splits a teacher tip into concise, scannable lines. */
export function formatTeacherTipLines(tip: string): string[] {
  const trimmed = tip.trim();
  if (!trimmed) return [];
  const parts = trimmed
    .split(/(?<=[.!])\s+(?=[가-힣A-Z0-9'"])/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

// ── Complete Korean Word & Phrase Dictionary for Grade 3 & Grade 4 ───────────
const WORD_META_KO: Record<string, { korean: string; emoji: string }> = {
  // Names & greeting targets
  abc: { korean: "알파벳", emoji: "🔤" },
  everyone: { korean: "여러분", emoji: "🙌" },
  olly: { korean: "올리", emoji: "🦉" },
  momo: { korean: "모모", emoji: "🐵" },
  mina: { korean: "미나", emoji: "👧" },
  minho: { korean: "민호", emoji: "👦" },
  suho: { korean: "수호", emoji: "👦" },
  coco: { korean: "코코", emoji: "🐵" },
  mo: { korean: "모", emoji: "🌟" },
  leo: { korean: "레오", emoji: "🦁" },
  hana: { korean: "하나", emoji: "👧" },
  zico: { korean: "지코", emoji: "🧢" },
  siyun: { korean: "시윤", emoji: "👧" },
  yeji: { korean: "예지", emoji: "👧" },
  dito: { korean: "디토", emoji: "🤖" },
  bruno: { korean: "브루노", emoji: "🧑" },
  siwu: { korean: "시우", emoji: "👦" },
  camila: { korean: "카밀라", emoji: "👧" },
  sally: { korean: "샐리", emoji: "👧" },
  amy: { korean: "에이미", emoji: "👩" },
  hani: { korean: "하니", emoji: "🌟" },
  kaya: { korean: "카야", emoji: "👧" },
  andy: { korean: "앤디", emoji: "👦" },

  // Demonstratives & Pronouns
  this: { korean: "이것", emoji: "👉" },
  that: { korean: "저것", emoji: "👈" },
  it: { korean: "그것", emoji: "🐾" },
  he: { korean: "그", emoji: "🙋‍♂️" },
  she: { korean: "그녀", emoji: "🙋‍♀️" },

  // Time of day
  morning: { korean: "아침", emoji: "🌅" },
  afternoon: { korean: "오후", emoji: "☀️" },
  evening: { korean: "저녁", emoji: "🌇" },
  night: { korean: "밤", emoji: "🌙" },

  // Greeting / feeling / trait adjectives
  good: { korean: "좋은", emoji: "😊" },
  great: { korean: "아주 좋은", emoji: "🤩" },
  fine: { korean: "괜찮은", emoji: "👍" },
  "not bad": { korean: "그럭저럭인", emoji: "🙂" },
  sleepy: { korean: "졸린", emoji: "😪" },
  happy: { korean: "행복한", emoji: "😊" },
  sad: { korean: "슬픈", emoji: "😢" },
  angry: { korean: "화난", emoji: "😠" },
  hungry: { korean: "배고픈", emoji: "😋" },
  thirsty: { korean: "목마른", emoji: "🥤" },
  tired: { korean: "피곤한", emoji: "🥱" },
  full: { korean: "배부른", emoji: "😌" },
  busy: { korean: "바쁜", emoji: "🏃" },
  sick: { korean: "아픈", emoji: "🤒" },
  okay: { korean: "괜찮은", emoji: "👌" },
  big: { korean: "큰", emoji: "🐘" },
  small: { korean: "작은", emoji: "🐭" },
  long: { korean: "긴", emoji: "📏" },
  short: { korean: "짧은", emoji: "📐" },
  tall: { korean: "키가 큰", emoji: "🦒" },
  cute: { korean: "귀여운", emoji: "🐱" },
  pretty: { korean: "예쁜", emoji: "🌸" },
  cool: { korean: "멋진", emoji: "😎" },
  strong: { korean: "힘센", emoji: "💪" },
  beautiful: { korean: "아름다운", emoji: "✨" },
  nice: { korean: "멋진", emoji: "✨" },

  // Colors
  red: { korean: "빨간색", emoji: "🔴" },
  orange: { korean: "주황색", emoji: "🟠" },
  yellow: { korean: "노란색", emoji: "🟡" },
  green: { korean: "초록색", emoji: "🟢" },
  blue: { korean: "파란색", emoji: "🔵" },
  black: { korean: "검정색", emoji: "⚫" },
  white: { korean: "하얀색", emoji: "⚪" },
  purple: { korean: "보라색", emoji: "🟣" },
  pink: { korean: "분홍색", emoji: "🩷" },
  brown: { korean: "갈색", emoji: "🤎" },
  gray: { korean: "회색", emoji: "🩶" },

  // Family & people
  mom: { korean: "엄마", emoji: "👩" },
  mother: { korean: "어머니", emoji: "👩" },
  dad: { korean: "아빠", emoji: "👨" },
  father: { korean: "아버지", emoji: "👨" },
  sister: { korean: "여자 형제", emoji: "👧" },
  brother: { korean: "남자 형제", emoji: "👦" },
  grandma: { korean: "할머니", emoji: "👵" },
  grandmother: { korean: "할머니", emoji: "👵" },
  grandpa: { korean: "할아버지", emoji: "👴" },
  grandfather: { korean: "할아버지", emoji: "👴" },
  friend: { korean: "친구", emoji: "🤝" },
  teacher: { korean: "선생님", emoji: "👩‍🏫" },
  aunt: { korean: "이모·고모", emoji: "👩" },
  uncle: { korean: "삼촌", emoji: "👨" },

  // School & classroom items / things
  bag: { korean: "가방", emoji: "🎒" },
  ball: { korean: "공", emoji: "⚽" },
  book: { korean: "책", emoji: "📘" },
  chair: { korean: "의자", emoji: "🪑" },
  cup: { korean: "컵", emoji: "🥤" },
  pencil: { korean: "연필", emoji: "✏️" },
  pen: { korean: "펜", emoji: "🖊️" },
  eraser: { korean: "지우개", emoji: "🧹" },
  brush: { korean: "붓", emoji: "🖌️" },
  "glue stick": { korean: "딱풀", emoji: "🧴" },
  ruler: { korean: "자", emoji: "📏" },
  scissors: { korean: "가위", emoji: "✂️" },
  crayon: { korean: "크레용", emoji: "🖍️" },
  notebook: { korean: "공책", emoji: "📓" },
  "pencil case": { korean: "필통", emoji: "✏️" },
  tape: { korean: "테이프", emoji: "🩹" },
  camera: { korean: "카메라", emoji: "📷" },
  toy: { korean: "장난감", emoji: "🧸" },
  doll: { korean: "인형", emoji: "🪆" },
  umbrella: { korean: "우산", emoji: "☂️" },
  hat: { korean: "모자", emoji: "👒" },
  cap: { korean: "야구모자", emoji: "🧢" },
  clock: { korean: "시계", emoji: "🕒" },
  watch: { korean: "손목시계", emoji: "⌚" },
  car: { korean: "자동차", emoji: "🚗" },
  bike: { korean: "자전거", emoji: "🚲" },
  robot: { korean: "로봇", emoji: "🤖" },
  door: { korean: "문", emoji: "🚪" },
  window: { korean: "창문", emoji: "🪟" },
  box: { korean: "상자", emoji: "📦" },
  fan: { korean: "선풍기", emoji: "🌀" },
  map: { korean: "지도", emoji: "🗺️" },
  egg: { korean: "달걀", emoji: "🥚" },
  boat: { korean: "배", emoji: "⛵" },
  drone: { korean: "드론", emoji: "🛸" },
  piano: { korean: "피아노", emoji: "🎹" },
  violin: { korean: "바이올린", emoji: "🎻" },
  kite: { korean: "연", emoji: "🪁" },
  phone: { korean: "휴대폰", emoji: "📱" },
  scarf: { korean: "목도리", emoji: "🧣" },
  bat: { korean: "야구방망이", emoji: "🏏" },
  bed: { korean: "침대", emoji: "🛏️" },
  shoe: { korean: "신발", emoji: "👟" },
  glove: { korean: "장갑", emoji: "🧤" },
  case: { korean: "필통·케이스", emoji: "💼" },
  coat: { korean: "코트", emoji: "🧥" },
  dress: { korean: "드레스", emoji: "👗" },
  shirt: { korean: "셔츠", emoji: "👕" },
  skirt: { korean: "치마", emoji: "👗" },
  jacket: { korean: "재킷", emoji: "🧥" },
  "t-shirt": { korean: "티셔츠", emoji: "👕" },
  bottle: { korean: "물병", emoji: "🍼" },
  belt: { korean: "벨트", emoji: "🪢" },
  ribbon: { korean: "리본", emoji: "🎀" },
  sweater: { korean: "스웨터", emoji: "🧶" },
  comic: { korean: "만화책", emoji: "📖" },
  "comic book": { korean: "만화책", emoji: "📖" },
  helmet: { korean: "헬멧", emoji: "🪖" },
  "jump rope": { korean: "줄넘기", emoji: "🤸" },
  "toy car": { korean: "장난감 자동차", emoji: "🏎️" },
  "soccer ball": { korean: "축구공", emoji: "⚽" },
  hairpin: { korean: "머리핀", emoji: "🎀" },
  key: { korean: "열쇠", emoji: "🔑" },
  ring: { korean: "반지", emoji: "💍" },
  desk: { korean: "책상", emoji: "🪑" },
  table: { korean: "식탁", emoji: "🪑" },
  glasses: { korean: "안경", emoji: "👓" },

  // Animals
  bear: { korean: "곰", emoji: "🐻" },
  cat: { korean: "고양이", emoji: "🐱" },
  dog: { korean: "강아지", emoji: "🐶" },
  monkey: { korean: "원숭이", emoji: "🐵" },
  rabbit: { korean: "토끼", emoji: "🐰" },
  bird: { korean: "새", emoji: "🐦" },
  cow: { korean: "소", emoji: "🐮" },
  duck: { korean: "오리", emoji: "🦆" },
  pig: { korean: "돼지", emoji: "🐷" },
  lion: { korean: "사자", emoji: "🦁" },
  tiger: { korean: "호랑이", emoji: "🐯" },
  zebra: { korean: "얼룩말", emoji: "🦓" },
  panda: { korean: "판다", emoji: "🐼" },
  horse: { korean: "말", emoji: "🐴" },
  fox: { korean: "여우", emoji: "🦊" },
  shark: { korean: "상어", emoji: "🦈" },
  kangaroo: { korean: "캥거루", emoji: "🦘" },
  elephant: { korean: "코끼리", emoji: "🐘" },
  frog: { korean: "개구리", emoji: "🐸" },
  iguana: { korean: "이구아나", emoji: "🦎" },
  bee: { korean: "꿀벌", emoji: "🐝" },

  // Food & Drinks
  apple: { korean: "사과", emoji: "🍎" },
  banana: { korean: "바나나", emoji: "🍌" },
  kiwi: { korean: "키위", emoji: "🥝" },
  tomato: { korean: "토마토", emoji: "🍅" },
  potato: { korean: "감자", emoji: "🥔" },
  carrot: { korean: "당근", emoji: "🥕" },
  lemon: { korean: "레몬", emoji: "🍋" },
  melon: { korean: "멜론", emoji: "🍈" },
  fig: { korean: "무화과", emoji: "🫐" },
  doughnut: { korean: "도넛", emoji: "🍩" },
  cookie: { korean: "쿠키", emoji: "🍪" },
  grapes: { korean: "포도", emoji: "🍇" },
  bean: { korean: "콩", emoji: "🫘" },
  chip: { korean: "감자칩", emoji: "🍟" },
  macaron: { korean: "마카롱", emoji: "🧁" },
  vegetable: { korean: "채소", emoji: "🥬" },
  hamburger: { korean: "햄버거", emoji: "🍔" },
  sandwich: { korean: "샌드위치", emoji: "🥪" },
  pizza: { korean: "피자", emoji: "🍕" },
  salad: { korean: "샐러드", emoji: "🥗" },
  chicken: { korean: "치킨", emoji: "🍗" },
  fish: { korean: "생선", emoji: "🐟" },
  steak: { korean: "스테이크", emoji: "🥩" },
  bread: { korean: "빵", emoji: "🍞" },
  cheese: { korean: "치즈", emoji: "🧀" },
  cake: { korean: "케이크", emoji: "🍰" },
  milk: { korean: "우유", emoji: "🥛" },
  juice: { korean: "주스", emoji: "🧃" },
  curry: { korean: "카레", emoji: "🍛" },
  soup: { korean: "수프", emoji: "🥣" },
  "ice cream": { korean: "아이스크림", emoji: "🍦" },
  candy: { korean: "사탕", emoji: "🍬" },
  noodles: { korean: "국수", emoji: "🍜" },
  rice: { korean: "밥", emoji: "🍚" },
  spaghetti: { korean: "스파게티", emoji: "🍝" },
  water: { korean: "물", emoji: "💧" },
  beef: { korean: "소고기", emoji: "🥩" },

  // Actions / Commands
  "sit down": { korean: "앉아 주세요", emoji: "🪑" },
  "stand up": { korean: "일어서 주세요", emoji: "🧍" },
  "come here": { korean: "이리 오세요", emoji: "👋" },
  "open the door": { korean: "문을 열어 주세요", emoji: "🚪" },
  "close the door": { korean: "문을 닫아 주세요", emoji: "🚪" },
  "don't run": { korean: "뛰지 마세요", emoji: "🚫" },
  "don't touch": { korean: "만지지 마세요", emoji: "✋" },
  "don't push": { korean: "밀지 마세요", emoji: "🙌" },
  "don't talk": { korean: "떠들지 마세요", emoji: "🤫" },
  "don't eat": { korean: "먹지 마세요", emoji: "🍽️" },
  run: { korean: "뛰다", emoji: "🏃" },
  push: { korean: "밀다", emoji: "🙌" },
  touch: { korean: "만지다", emoji: "✋" },
  talk: { korean: "떠들다", emoji: "🤫" },
  eat: { korean: "먹다", emoji: "🍽️" },
  enter: { korean: "들어가다", emoji: "🚪" },
  kick: { korean: "발로 차다", emoji: "⚽" },
  sit: { korean: "앉다", emoji: "🪑" },
  "sit here": { korean: "여기 앉다", emoji: "🪑" },
  swim: { korean: "수영하다", emoji: "🏊" },
  jump: { korean: "점프하다", emoji: "🦘" },
  dance: { korean: "춤추다", emoji: "💃" },
  sing: { korean: "노래하다", emoji: "🎤" },
  skate: { korean: "스케이트 타다", emoji: "⛸️" },
  ski: { korean: "스키 타다", emoji: "🎿" },
  climb: { korean: "오르다", emoji: "🧗" },
  dive: { korean: "다이빙하다", emoji: "🤿" },
  fly: { korean: "날다", emoji: "🕊️" },
  catch: { korean: "잡다", emoji: "🧤" },
  slide: { korean: "미끄러지다", emoji: "🛝" },
  walk: { korean: "걷다", emoji: "🚶" },

  // Numbers & Prices
  one: { korean: "1", emoji: "1️⃣" },
  two: { korean: "2", emoji: "2️⃣" },
  three: { korean: "3", emoji: "3️⃣" },
  four: { korean: "4", emoji: "4️⃣" },
  five: { korean: "5", emoji: "5️⃣" },
  six: { korean: "6", emoji: "6️⃣" },
  seven: { korean: "7", emoji: "7️⃣" },
  eight: { korean: "8", emoji: "8️⃣" },
  nine: { korean: "9", emoji: "9️⃣" },
  ten: { korean: "10", emoji: "🔟" },
  eleven: { korean: "11", emoji: "🎂" },
  twelve: { korean: "12", emoji: "🕛" },
  "two hundred": { korean: "200", emoji: "🪙" },
  "three hundred": { korean: "300", emoji: "🪙" },
  "500": { korean: "500", emoji: "🪙" },
  "five hundred": { korean: "500", emoji: "🪙" },
  "700": { korean: "700", emoji: "🪙" },
  "seven hundred": { korean: "700", emoji: "🪙" },
  "nine hundred": { korean: "900", emoji: "🪙" },
  "three thousand": { korean: "3,000", emoji: "💵" },
  "six thousand": { korean: "6,000", emoji: "💵" },

  // Weather
  sunny: { korean: "맑음", emoji: "☀️" },
  cloudy: { korean: "흐림", emoji: "☁️" },
  raining: { korean: "비 오는 중", emoji: "🌧️" },
  rainy: { korean: "비", emoji: "🌧️" },
  snowing: { korean: "눈 오는 중", emoji: "❄️" },
  snowy: { korean: "눈", emoji: "❄️" },
  windy: { korean: "바람 부는 날", emoji: "💨" },
  cold: { korean: "추움", emoji: "🥶" },
  hot: { korean: "더움", emoji: "🥵" },

  // Sports
  soccer: { korean: "축구", emoji: "⚽" },
  baseball: { korean: "야구", emoji: "⚾" },
  basketball: { korean: "농구", emoji: "🏀" },
  badminton: { korean: "배드민턴", emoji: "🏸" },
  tennis: { korean: "테니스", emoji: "🎾" },
  dodgeball: { korean: "피구", emoji: "🏐" },

  // Place prepositions
  in: { korean: "안", emoji: "📦" },
  on: { korean: "위", emoji: "⬆️" },
  under: { korean: "아래", emoji: "⬇️" },
  over: { korean: "위쪽", emoji: "〰️" },

  // Clock time & daily activities
  "8 o'clock": { korean: "8시 정각", emoji: "🕗" },
  "10 o'clock": { korean: "10시 정각", emoji: "🕙" },
  "one o'clock": { korean: "1시 정각", emoji: "🕐" },
  "seven thirty": { korean: "7시 30분", emoji: "🕢" },
  "eight twenty": { korean: "8시 20분", emoji: "🕗" },
  "ten thirty": { korean: "10시 30분", emoji: "🕥" },
  "eleven twenty": { korean: "11시 20분", emoji: "🕚" },
  "twelve thirty": { korean: "12시 30분", emoji: "🕧" },
  school: { korean: "학교", emoji: "🏫" },
  breakfast: { korean: "아침 식사", emoji: "🥐" },
  lunch: { korean: "점심 식사", emoji: "🍱" },
  dinner: { korean: "저녁 식사", emoji: "🍽️" },
  class: { korean: "수업", emoji: "📚" },
  art: { korean: "미술", emoji: "🎨" },

  // Days of the week & class subjects
  monday: { korean: "월요일", emoji: "📅" },
  tuesday: { korean: "화요일", emoji: "📅" },
  wednesday: { korean: "수요일", emoji: "📅" },
  thursday: { korean: "목요일", emoji: "📅" },
  friday: { korean: "금요일", emoji: "🎉" },
  saturday: { korean: "토요일", emoji: "🌤️" },
  sunday: { korean: "일요일", emoji: "☀️" },
  cooking: { korean: "요리", emoji: "🍳" },
  computer: { korean: "컴퓨터", emoji: "💻" },
  music: { korean: "음악", emoji: "🎵" },
  sport: { korean: "체육", emoji: "⚽" },

  // Present continuous (-ing)
  cleaning: { korean: "청소", emoji: "🧹" },
  "cleaning the park": { korean: "공원 청소", emoji: "🌳" },
  "drawing a picture": { korean: "그림 그리기", emoji: "🎨" },
  "reading a book": { korean: "책 읽기", emoji: "📖" },
  dancing: { korean: "춤추기", emoji: "💃" },
  "drinking water": { korean: "물 마시기", emoji: "💧" },
  "making a card": { korean: "카드 만들기", emoji: "💌" },
  "listening to music": { korean: "음악 듣기", emoji: "🎧" },
  sleeping: { korean: "잠자기", emoji: "😴" },
  baking: { korean: "빵 굽기", emoji: "🥐" },
  "watering the flowers": { korean: "꽃에 물 주기", emoji: "🌸" },
  "doing my homework": { korean: "숙제하기", emoji: "📝" },
  "doing homework": { korean: "숙제하기", emoji: "📝" },
  "flying a drone": { korean: "드론 날리기", emoji: "🛸" },
  "picking up trash": { korean: "쓰레기 줍기", emoji: "♻️" },
  "watching tv": { korean: "TV 보기", emoji: "📺" },
  "playing soccer": { korean: "축구하기", emoji: "⚽" },
  "playing a game": { korean: "게임하기", emoji: "🎮" },
  "playing the violin": { korean: "바이올린 연주", emoji: "🎻" },

  // Jobs
  doctor: { korean: "의사", emoji: "👩‍⚕️" },
  pilot: { korean: "조종사", emoji: "🧑‍✈️" },
  farmer: { korean: "농부", emoji: "👨‍🌾" },
  cook: { korean: "요리사", emoji: "👩‍🍳" },
  firefighter: { korean: "소방관", emoji: "🧑‍🚒" },
  model: { korean: "모델", emoji: "🕺" },
  nurse: { korean: "간호사", emoji: "🧑‍⚕️" },
  painter: { korean: "화가", emoji: "🎨" },
  writer: { korean: "작가", emoji: "✍️" },
  singer: { korean: "가수", emoji: "🎤" },
  scientist: { korean: "과학자", emoji: "🔬" },

  // Weekend routines
  "play the piano": { korean: "피아노 치기", emoji: "🎹" },
  "ride my bike": { korean: "자전거 타기", emoji: "🚲" },
  "walk my dog": { korean: "강아지 산책", emoji: "🐶" },
  "watch movies": { korean: "영화 보기", emoji: "🎬" },
};

// Plural nouns -> Korean singular noun + appropriate counter for "How many?"
const ANIMAL_NOUNS = new Set([
  "bear", "cat", "dog", "monkey", "rabbit", "bird", "cow", "duck",
  "pig", "lion", "tiger", "zebra", "panda", "horse", "fox", "shark",
  "kangaroo", "elephant", "frog", "iguana", "bee",
]);

function baseFromDisplay(english: string): string {
  const lower = english.trim().toLowerCase();
  if (WORD_META_KO[lower]) return lower;
  const noArticle = lower.replace(/^(an?|the)\s+/i, "");
  if (WORD_META_KO[noArticle]) return noArticle;
  // Naive singularize for plurals like carrots -> carrot, tomatoes -> tomato, boxes -> box
  if (noArticle.endsWith("ies")) {
    const cand = noArticle.slice(0, -3) + "y";
    if (WORD_META_KO[cand]) return cand;
  }
  if (noArticle.endsWith("es")) {
    const cand = noArticle.slice(0, -2);
    if (WORD_META_KO[cand]) return cand;
  }
  if (noArticle.endsWith("s") && !noArticle.endsWith("ss")) {
    const cand = noArticle.slice(0, -1);
    if (WORD_META_KO[cand]) return cand;
  }
  return noArticle;
}

function resolveWordMeta(
  baseWord: string,
  englishDisplay: string,
  vocabLookup: VocabMetaLookup
): { korean: string; emoji: string } {
  const exact = WORD_META_KO[englishDisplay.trim().toLowerCase()];
  if (exact) return exact;
  const byBase = WORD_META_KO[baseWord.trim().toLowerCase()];
  if (byBase) return byBase;
  const inferred = baseFromDisplay(englishDisplay);
  if (WORD_META_KO[inferred]) return WORD_META_KO[inferred];
  const fromVocab =
    vocabLookup.get(baseWord.toLowerCase()) ?? vocabLookup.get(inferred);
  if (fromVocab && !/^[a-z\s]+$/i.test(fromVocab.korean)) {
    return fromVocab;
  }
  return { korean: "단어", emoji: "💬" };
}

// ── Natural Korean Predicates ────────────────────────────────────────────────
const ACTION_VERB_STEM_KO: Record<string, string> = {
  swim: "수영할",
  jump: "점프할",
  run: "달릴",
  dance: "춤출",
  sing: "노래할",
  skate: "스케이트 탈",
  ski: "스키 탈",
  climb: "오를",
  dive: "다이빙할",
  fly: "날",
  catch: "잡을",
  kick: "찰",
  slide: "미끄러질",
  walk: "걸을",
};

const DONT_ACTION_KO: Record<string, string> = {
  run: "뛰지 마세요",
  push: "밀지 마세요",
  touch: "만지지 마세요",
  talk: "떠들지 마세요",
  eat: "먹지 마세요",
  enter: "들어가지 마세요",
  kick: "차지 마세요",
  sit: "앉지 마세요",
  "sit here": "여기에 앉지 마세요",
};

const FEELING_STATEMENT_KO: Record<string, string> = {
  happy: "나는 행복해요.",
  sad: "나는 슬퍼요.",
  angry: "나는 화가 나요.",
  hungry: "나는 배고파요.",
  thirsty: "나는 목말라요.",
  tired: "나는 피곤해요.",
  full: "나는 배불러요.",
  sleepy: "나는 졸려요.",
  busy: "나는 바빠요.",
  sick: "나는 아파요.",
  okay: "나는 괜찮아요.",
  good: "나는 좋아요.",
  great: "나는 아주 좋아요.",
  fine: "나는 잘 지내요.",
};

const FEELING_QUESTION_KO: Record<string, string> = {
  happy: "행복한가요?",
  sad: "슬픈가요?",
  angry: "화났나요?",
  hungry: "배고픈가요?",
  thirsty: "목마른가요?",
  tired: "피곤한가요?",
  full: "배부른가요?",
  sleepy: "졸린가요?",
  busy: "바쁜가요?",
  sick: "아픈가요?",
  okay: "괜찮나요?",
};

const TRAIT_STATEMENT_KO: Record<string, string> = {
  big: "커요",
  small: "작아요",
  tall: "키가 커요",
  cute: "귀여워요",
  pretty: "예뻐요",
  cool: "멋져요",
  strong: "힘이 세요",
  beautiful: "아름다워요",
  nice: "멋져요",
  long: "길어요",
  short: "짧아요",
};

const WEATHER_STATEMENT_KO: Record<string, string> = {
  sunny: "날씨가 맑아요.",
  cloudy: "날씨가 흐려요.",
  raining: "비가 오고 있어요.",
  rainy: "비가 와요.",
  snowing: "눈이 오고 있어요.",
  snowy: "눈이 와요.",
  windy: "바람이 불어요.",
  cold: "날씨가 추워요.",
  hot: "날씨가 더워요.",
};

const TIME_FOR_FULL_KO: Record<string, string> = {
  school: "학교 갈 시간이에요.",
  breakfast: "아침 먹을 시간이에요.",
  lunch: "점심 먹을 시간이에요.",
  dinner: "저녁 먹을 시간이에요.",
  bed: "잠잘 시간이에요.",
  class: "수업할 시간이에요.",
  art: "미술 수업 시간이에요.",
};

const ING_CLAUSE_KO: Record<string, string> = {
  cooking: "요리하고 있어요",
  cleaning: "청소하고 있어요",
  "cleaning the park": "공원을 청소하고 있어요",
  "drawing a picture": "그림을 그리고 있어요",
  "reading a book": "책을 읽고 있어요",
  dancing: "춤추고 있어요",
  "drinking water": "물을 마시고 있어요",
  "making a card": "카드를 만들고 있어요",
  "listening to music": "음악을 듣고 있어요",
  sleeping: "잠자고 있어요",
  baking: "빵을 굽고 있어요",
  "watering the flowers": "꽃에 물 주고 있어요",
  "doing my homework": "숙제하고 있어요",
  "doing homework": "숙제하고 있어요",
  "flying a drone": "드론을 날리고 있어요",
  "picking up trash": "쓰레기를 줍고 있어요",
  "watching tv": "TV를 보고 있어요",
  "playing soccer": "축구 하고 있어요",
  "playing a game": "게임하고 있어요",
  "playing the violin": "바이올린을 연주하고 있어요",
};

const ROUTINE_CLAUSE_KO: Record<string, string> = {
  "play the piano": "피아노를 쳐요",
  "ride my bike": "자전거를 타요",
  "walk my dog": "강아지를 산책시켜요",
  "watch movies": "영화를 봐요",
};

const DRINK_NOUNS = new Set(["milk", "juice", "water", "soup"]);

const NUMBER_NATIVE_COUNT: Record<string, string> = {
  one: "한",
  two: "두",
  three: "세",
  four: "네",
  five: "다섯",
  six: "여섯",
  seven: "일곱",
  eight: "여덟",
  nine: "아홉",
  ten: "열",
};

// ── Option Builder Helper ────────────────────────────────────────────────────
function makeOption(
  baseWord: string,
  english: string,
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string,
  overrideId?: string
): SentenceSlotOption {
  const meta = resolveWordMeta(baseWord, english, vocabLookup);
  return {
    id: (overrideId ?? baseWord).toLowerCase(),
    english,
    korean: meta.korean,
    emoji: meta.emoji,
    fullKorean: buildFullKorean(meta.korean, english, baseWord.toLowerCase()),
  };
}

function dedupeAndCap(options: SentenceSlotOption[], max = 6): SentenceSlotOption[] {
  const seen = new Set<string>();
  const out: SentenceSlotOption[] = [];
  for (const opt of options) {
    const key = opt.english.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(opt);
    if (out.length >= max) break;
  }
  return out;
}

function fromG3Kind(
  lesson: TextbookLesson | null,
  kind: SlotKind,
  fallback: { word: string; english: string }[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string,
  max = 6
): SentenceSlotOption[] {
  const extracted = lesson ? getLessonSlotWords(kind, lesson, max) : [];
  const raw = extracted.length >= 2 ? extracted : fallback;
  return dedupeAndCap(
    raw.map((w) => makeOption(w.word, w.english, vocabLookup, buildFullKorean)),
    max
  );
}

function fromG4Kind(
  lesson: Grade4TextbookLesson | null,
  kind: Grade4SlotKind,
  fallback: { word: string; english: string }[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string,
  max = 6
): SentenceSlotOption[] {
  const extracted = lesson ? getGrade4LessonSlotWords(kind, lesson, max) : [];
  const raw = extracted.length >= 2 ? extracted : fallback;
  return dedupeAndCap(
    raw.map((w) => makeOption(w.word, w.english, vocabLookup, buildFullKorean)),
    max
  );
}

function optionsFromWords(
  words: string[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string
): SentenceSlotOption[] {
  return dedupeAndCap(
    words.map((w) => makeOption(w, w, vocabLookup, buildFullKorean)),
    6
  );
}

function pickFromKeyWords(
  keyWords: string[] | undefined,
  allowed: string[],
  fallback: string[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string
): SentenceSlotOption[] {
  const kws = new Set((keyWords ?? []).map((w) => w.toLowerCase()));
  const matched = allowed.filter((w) => kws.has(w.toLowerCase()));
  const finalList = matched.length >= 2 ? matched : fallback;
  return optionsFromWords(finalList, vocabLookup, buildFullKorean);
}

// ── Grade 3 Sub-Pattern Builder ──────────────────────────────────────────────
function buildGrade3SubPatterns(
  pattern: SentencePattern,
  activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  const lesson: TextbookLesson | null = activeMatch
    ? findTextbookLesson(activeMatch.publisherId, activeMatch.lessonOrder)
    : null;

  const pair = (word: string, english = word) => ({ word, english });

  switch (pattern.id) {
    case "g3-p1": {
      const helloTargets = fromG3Kind(
        lesson,
        "greeting",
        [pair("ABC"), pair("everyone"), pair("Mina"), pair("Minho")],
        vocabLookup,
        (ko) => `안녕, ${ko}!`
      );
      const nameOpts = fromG3Kind(
        lesson,
        "name",
        [pair("Olly"), pair("Momo"), pair("Suho"), pair("Mina")],
        vocabLookup,
        (ko) => `안녕, 나는 ${withJosa(ko, "이야/야")}.`
      );
      const myNameOpts = fromG3Kind(
        lesson,
        "name",
        [pair("Hana"), pair("Suho"), pair("Yeji"), pair("Mina")],
        vocabLookup,
        (ko) => `제 이름은 ${withJosa(ko, "이에요/예요")}.`
      );

      const subHello: SubPatternPractice = {
        id: "hello-greet",
        shortLabelEn: "Hello, ___!",
        shortLabelKo: "인사하기",
        templateEn: "Hello, {slot}!",
        emptyKorean: "안녕, ___!",
        options: helloTargets,
        defaultOptionId: activeMatch?.defaultSlotId === "abc" ? "abc" : null,
      };
      const imTpl =
        activeMatch?.publisherId === "iscream"
          ? "Hello, I'm {slot}."
          : activeMatch?.publisherId === "ybm-kim"
          ? "Hello! I'm {slot}."
          : "Hi, I'm {slot}.";
      const subIm: SubPatternPractice = {
        id: "intro-im",
        shortLabelEn: imTpl.replace("{slot}", "___"),
        shortLabelKo: "내 이름 말하기",
        templateEn: imTpl,
        emptyKorean: "안녕, 나는 ___.",
        options: nameOpts,
        defaultOptionId:
          activeMatch?.defaultSlotId && activeMatch.defaultSlotId !== "abc"
            ? activeMatch.defaultSlotId
            : null,
      };
      const subMyName: SubPatternPractice = {
        id: "my-name-is",
        shortLabelEn: "My name is ___.",
        shortLabelKo: "제 이름은 ~예요",
        templateEn: "My name is {slot}.",
        emptyKorean: "제 이름은 ___예요.",
        options: myNameOpts,
      };

      if (!activeMatch) return [subIm, subHello, subMyName];
      const pub = activeMatch.publisherId;
      if (pub === "iscream" || pub === "ybm-kim" || pub === "ybm-choi") {
        return activeMatch.spokenSentence.startsWith("Hello, ABC")
          ? [subHello, subIm, subMyName]
          : [subIm, subHello, subMyName];
      }
      if (pub === "mirae" || (pub === "cheonjae-ham" && activeMatch.lessonOrder === 2)) {
        return [subIm];
      }
      return [subHello, subIm];
    }

    case "g3-p2": {
      const thingFallback = [
        pair("pencil", "a pencil"),
        pair("eraser", "an eraser"),
        pair("book", "a book"),
        pair("dog", "a dog"),
      ];
      const thingOpts = fromG3Kind(
        lesson,
        "thing",
        thingFallback,
        vocabLookup,
        (ko) => `${withJosa(ko, "이에요/예요")}.`
      );
      const isItOpts = fromG3Kind(
        lesson,
        "thing",
        thingFallback,
        vocabLookup,
        (ko) => `그것은 ${withJosa(ko, "이에요/예요")}?`.replace(/예요\?$/, "인가요?").replace(/이에요\?$/, "인가요?")
      );
      const whatsOpts = optionsFromWords(["this", "that"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 무엇인가요?`
      );

      const subWhats: SubPatternPractice = {
        id: "whats-this",
        shortLabelEn: "What's ___?",
        shortLabelKo: "물어보기",
        templateEn: "What's {slot}?",
        emptyKorean: "___ 무엇인가요?",
        options: whatsOpts,
        defaultOptionId: "this",
      };
      const subIts: SubPatternPractice = {
        id: "its-thing",
        shortLabelEn: "It's ___.",
        shortLabelKo: "대답하기",
        templateEn: "It's {slot}.",
        emptyKorean: "그것은 ___예요.",
        options: thingOpts,
      };
      const subIsIt: SubPatternPractice = {
        id: "is-it-thing",
        shortLabelEn: "Is it ___?",
        shortLabelKo: "맞혀보기",
        templateEn: "Is it {slot}?",
        emptyKorean: "그것은 ___인가요?",
        options: isItOpts,
        defaultOptionId: activeMatch?.defaultSlotId ?? "dog",
      };

      if (activeMatch?.publisherId === "cheonjae-kim" && activeMatch.lessonOrder === 7) {
        return [subIsIt, subIts];
      }
      return [subIts, subWhats, subIsIt];
    }

    case "g3-p3": {
      const posFallback = [
        pair("sit", "Sit down"),
        pair("stand", "Stand up"),
        pair("come", "Come here"),
        pair("open", "Open the door"),
      ];
      const negFallback = [
        pair("run", "run"),
        pair("push", "push"),
        pair("touch", "touch"),
        pair("talk", "talk"),
      ];
      const lessonPos = (lesson ? getLessonSlotWords("command", lesson, 6) : []).filter(
        (w) => !w.english.startsWith("Don't")
      );
      const posOpts = dedupeAndCap(
        (lessonPos.length >= 2 ? lessonPos : posFallback).map((w) =>
          makeOption(w.word, w.english, vocabLookup, (ko) => `${ko}.`)
        ),
        6
      );

      const negVerbsFromKw = (lesson?.keyWords ?? []).filter((w) => Boolean(DONT_ACTION_KO[w]));
      const negOpts = dedupeAndCap(
        (negVerbsFromKw.length >= 2 ? negVerbsFromKw.map((w) => pair(w, w)) : negFallback).map(
          (w) =>
            makeOption(
              w.word,
              w.english,
              vocabLookup,
              (_ko, _en, base) => `${DONT_ACTION_KO[base] ?? "하지 마세요"}.`
            )
        ),
        6
      );

      const subPos: SubPatternPractice = {
        id: "cmd-pos",
        shortLabelEn: "___, please.",
        shortLabelKo: "부탁·지시",
        templateEn: "{slot}, please.",
        emptyKorean: "___ 주세요.",
        options: posOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "cmd-neg",
        shortLabelEn: "Don't ___, please.",
        shortLabelKo: "금지 표현",
        templateEn: "Don't {slot}, please.",
        emptyKorean: "___ 말아 주세요.",
        options: negOpts,
      };

      if (activeMatch?.publisherId === "iscream" && activeMatch.lessonOrder === 10) {
        return [subNeg, subPos];
      }
      const hasNeg =
        !activeMatch ||
        (activeMatch.publisherId === "ybm-choi" && activeMatch.lessonOrder === 3);
      return hasNeg ? [subPos, subNeg] : [subPos];
    }

    case "g3-p4": {
      const pluralOpts = fromG3Kind(
        lesson,
        "plural",
        [
          pair("carrot", "carrots"),
          pair("dog", "dogs"),
          pair("cow", "cows"),
          pair("apple", "apples"),
        ],
        vocabLookup,
        (ko, _en, base) => {
          const counter = ANIMAL_NOUNS.has(base) ? "마리" : "개";
          return `${withJosa(ko, "이/가")} 몇 ${counter} 있나요?`;
        }
      );
      const targetNoun = pluralOpts[0] ?? {
        id: "dog",
        english: "dogs",
        korean: "강아지",
        emoji: "🐶",
        fullKorean: "",
      };
      const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
      const numberWords = ["two", "three", "four", "five"];
      const matchedNums = (lesson?.keyWords ?? []).filter((w) =>
        ["two", "three", "four", "five", "six", "seven", "eight"].includes(w)
      );
      const numList = matchedNums.length >= 2 ? matchedNums.slice(0, 5) : numberWords;
      const countCounter = ANIMAL_NOUNS.has(baseFromDisplay(targetNoun.english)) ? "마리" : "개";
      const countOpts = dedupeAndCap(
        numList.map((n) =>
          makeOption(
            n,
            capFirst(n),
            vocabLookup,
            () => `${targetNoun.korean} ${NUMBER_NATIVE_COUNT[n] ?? n} ${countCounter}.`,
            n
          )
        ),
        5
      );

      return [
        {
          id: "how-many",
          shortLabelEn: "How many ___?",
          shortLabelKo: "개수·마리 묻기",
          templateEn: "How many {slot}?",
          emptyKorean: "___ 몇 개(마리) 있나요?",
          options: pluralOpts,
        },
        {
          id: "count-answer",
          shortLabelEn: `___ ${targetNoun.english}.`,
          shortLabelKo: "개수·마리 답하기",
          templateEn: `{slot} ${targetNoun.english}.`,
          emptyKorean: `${targetNoun.korean} ___ ${countCounter}.`,
          options: countOpts,
        },
      ];
    }

    case "g3-p5": {
      const likeFallback = [
        pair("pizza", "pizza"),
        pair("salad", "salad"),
        pair("apple", "apples"),
        pair("panda", "pandas"),
      ];
      const qOpts = fromG3Kind(
        lesson,
        "like",
        likeFallback,
        vocabLookup,
        (ko) => `${withJosa(ko, "을/를")} 좋아하나요?`
      );
      const posOpts = fromG3Kind(
        lesson,
        "like",
        likeFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "을/를")} 좋아해요.`
      );
      const negOpts = fromG3Kind(
        lesson,
        "like",
        likeFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "을/를")} 좋아하지 않아요.`
      );

      const subQ: SubPatternPractice = {
        id: "do-you-like",
        shortLabelEn: "Do you like ___?",
        shortLabelKo: "선호 묻기",
        templateEn: "Do you like {slot}?",
        emptyKorean: "___ 좋아하나요?",
        options: qOpts,
      };
      const subPos: SubPatternPractice = {
        id: "i-like",
        shortLabelEn: "I like ___.",
        shortLabelKo: "좋아함 말하기",
        templateEn: "I like {slot}.",
        emptyKorean: "나는 ___ 좋아해요.",
        options: posOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "i-dont-like",
        shortLabelEn: "I don't like ___.",
        shortLabelKo: "싫어함 말하기",
        templateEn: "I don't like {slot}.",
        emptyKorean: "나는 ___ 좋아하지 않아요.",
        options: negOpts,
      };

      const prefersQuestion = Boolean(activeMatch?.spokenSentence.startsWith("Do you like"));
      return prefersQuestion ? [subQ, subPos, subNeg] : [subPos, subQ, subNeg];
    }

    case "g3-p6": {
      const colorOpts = fromG3Kind(
        lesson,
        "color",
        [pair("red"), pair("blue"), pair("yellow"), pair("green")],
        vocabLookup,
        (ko) => `${withJosa(ko, "이에요/예요")}.`
      );
      return [
        {
          id: "its-color",
          shortLabelEn: "It's ___.",
          shortLabelKo: "색깔 답하기",
          templateEn: "It's {slot}.",
          emptyKorean: "___이에요.",
          options: colorOpts,
        },
      ];
    }

    case "g3-p7": {
      const itemFallback = [
        pair("pencil", "a pencil"),
        pair("eraser", "an eraser"),
        pair("ruler", "a ruler"),
        pair("book", "a book"),
      ];
      const qOpts = fromG3Kind(
        lesson,
        "item",
        itemFallback,
        vocabLookup,
        (ko) => `${withJosa(ko, "이/가")} 있나요?`
      );
      const posOpts = fromG3Kind(
        lesson,
        "item",
        itemFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "이/가")} 있어요.`
      );
      const negOpts = fromG3Kind(
        lesson,
        "item",
        itemFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "이/가")} 없어요.`
      );

      const subPos: SubPatternPractice = {
        id: "i-have",
        shortLabelEn: "I have ___.",
        shortLabelKo: "가지고 있어요",
        templateEn: "I have {slot}.",
        emptyKorean: "나는 ___ 있어요.",
        options: posOpts,
      };
      const subQ: SubPatternPractice = {
        id: "do-you-have",
        shortLabelEn: "Do you have ___?",
        shortLabelKo: "가지고 있나요?",
        templateEn: "Do you have {slot}?",
        emptyKorean: "___ 있나요?",
        options: qOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "i-dont-have",
        shortLabelEn: "I don't have ___.",
        shortLabelKo: "없어요",
        templateEn: "I don't have {slot}.",
        emptyKorean: "나는 ___ 없어요.",
        options: negOpts,
      };
      return activeMatch?.spokenSentence.startsWith("Do you have")
        ? [subQ, subPos, subNeg]
        : [subPos, subQ, subNeg];
    }

    case "g3-p8": {
      const actFallback = [pair("swim"), pair("jump"), pair("skate"), pair("dance")];
      const qOpts = fromG3Kind(
        lesson,
        "action",
        actFallback,
        vocabLookup,
        (_ko, _en, base) => `${ACTION_VERB_STEM_KO[base] ?? "할"} 수 있나요?`
      );
      const posOpts = fromG3Kind(
        lesson,
        "action",
        actFallback,
        vocabLookup,
        (_ko, _en, base) => `나는 ${ACTION_VERB_STEM_KO[base] ?? "할"} 수 있어요.`
      );
      const negOpts = fromG3Kind(
        lesson,
        "action",
        actFallback,
        vocabLookup,
        (_ko, _en, base) => `나는 ${ACTION_VERB_STEM_KO[base] ?? "할"} 수 없어요.`
      );

      const subQ: SubPatternPractice = {
        id: "can-you",
        shortLabelEn: "Can you ___?",
        shortLabelKo: "가능 여부 묻기",
        templateEn: "Can you {slot}?",
        emptyKorean: "___ 수 있나요?",
        options: qOpts,
      };
      const subPos: SubPatternPractice = {
        id: "i-can",
        shortLabelEn: "I can ___.",
        shortLabelKo: "할 수 있어요",
        templateEn: "I can {slot}.",
        emptyKorean: "나는 ___ 수 있어요.",
        options: posOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "i-cant",
        shortLabelEn: "I can't ___.",
        shortLabelKo: "할 수 없어요",
        templateEn: "I can't {slot}.",
        emptyKorean: "나는 ___ 수 없어요.",
        options: negOpts,
      };
      return activeMatch?.spokenSentence.startsWith("I can")
        ? [subPos, subQ, subNeg]
        : [subQ, subPos, subNeg];
    }

    case "g3-p9": {
      const sizeOpts = fromG3Kind(
        lesson,
        "size",
        [pair("big"), pair("small"), pair("tall"), pair("cute")],
        vocabLookup,
        (_ko, _en, base) => `${TRAIT_STATEMENT_KO[base] ?? "특징이 있어요"}!`
      );
      const wowTpl =
        activeMatch?.publisherId === "cheonjae-ham" ? "Wow, it's {slot}!" : "It's {slot}!";
      const subSize: SubPatternPractice = {
        id: "its-size",
        shortLabelEn: wowTpl.replace("{slot}", "___"),
        shortLabelKo: "크기·모습 말하기",
        templateEn: wowTpl,
        emptyKorean: activeMatch?.publisherId === "cheonjae-ham" ? "와, ___!" : "그것은 ___!",
        options: sizeOpts.map((o) => ({
          ...o,
          fullKorean:
            activeMatch?.publisherId === "cheonjae-ham" ? `와, ${o.fullKorean}` : o.fullKorean,
        })),
      };

      const animalOpts = fromG3Kind(
        lesson,
        "thing",
        [pair("bear", "a bear"), pair("bird", "a bird"), pair("lion", "a lion"), pair("duck", "a duck")],
        vocabLookup,
        (ko) => `그것은 ${ko}인가요?`
      );
      const subIsItAnimal: SubPatternPractice = {
        id: "is-it-animal",
        shortLabelEn: "Is it ___?",
        shortLabelKo: "동물 맞혀보기",
        templateEn: "Is it {slot}?",
        emptyKorean: "그것은 ___인가요?",
        options: animalOpts,
      };

      const feelOpts = fromG3Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("sad"), pair("hungry"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_STATEMENT_KO[base] ?? "나는 기분이 그래요."
      );
      const feelQOpts = fromG3Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("sad"), pair("hungry"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_QUESTION_KO[base] ?? "기분이 어떤가요?"
      );
      const subFeelIm: SubPatternPractice = {
        id: "im-feeling",
        shortLabelEn: "I'm ___.",
        shortLabelKo: "기분·상태 말하기",
        templateEn: "I'm {slot}.",
        emptyKorean: "나는 ___해요.",
        options: feelOpts,
      };
      const subFeelQ: SubPatternPractice = {
        id: "are-you-feeling",
        shortLabelEn: "Are you ___?",
        shortLabelKo: "기분·상태 묻기",
        templateEn: "Are you {slot}?",
        emptyKorean: "___한가요?",
        options: feelQOpts,
      };

      const ageOpts = fromG3Kind(
        lesson,
        "age",
        [pair("eight"), pair("nine"), pair("ten"), pair("six")],
        vocabLookup,
        (ko) => `나는 ${ko}살이에요.`
      );
      const subAge: SubPatternPractice = {
        id: "im-age",
        shortLabelEn: "I'm ___ years old.",
        shortLabelKo: "나이 답하기",
        templateEn: "I'm {slot} years old.",
        emptyKorean: "나는 ___살이에요.",
        options: ageOpts,
      };

      if (!activeMatch) return [subSize, subFeelIm, subFeelQ, subAge];
      const pub = activeMatch.publisherId;
      const lo = activeMatch.lessonOrder;
      if ((pub === "donga" || pub === "cheonjae-ham") && lo === 9) {
        return [subSize, subIsItAnimal];
      }
      if (pub === "mirae" && lo === 7) return [subAge];
      if ((pub === "iscream" && lo === 11) || (pub === "ybm-kim" && lo === 9)) return [subAge];
      if (pub === "ybm-choi" && lo === 8) return [subFeelIm, subAge];
      if (pub === "cheonjae-lee" && lo === 8) return [subFeelQ, subFeelIm];
      return [subFeelIm, subFeelQ];
    }

    case "g3-p10": {
      const whoTpl =
        activeMatch &&
        (activeMatch.publisherId === "cheonjae-ham" ||
          activeMatch.publisherId === "cheonjae-lee")
          ? "Who's {slot}?"
          : "Who is {slot}?";
      const whoOpts = optionsFromWords(["he", "she", "this", "that"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 누구인가요?`
      );
      const maleOpts = fromG3Kind(
        lesson,
        "family-m",
        [pair("dad"), pair("brother"), pair("grandfather")],
        vocabLookup,
        (ko) => `그는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const femaleOpts = fromG3Kind(
        lesson,
        "family-f",
        [pair("mom"), pair("sister"), pair("grandmother")],
        vocabLookup,
        (ko) => `그녀는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const traitWords = pickFromKeyWords(
        lesson?.keyWords,
        ["tall", "cute", "pretty", "strong", "cool", "beautiful"],
        ["tall", "cute", "pretty", "strong"],
        vocabLookup,
        (_ko, _en, base) =>
          `${activeMatch?.spokenSentence.startsWith("She") ? "그녀는" : "그는"} ${
            TRAIT_STATEMENT_KO[base] ?? "멋져요"
          }.`
      );
      const traitSubject =
        activeMatch?.spokenSentence.startsWith("She") ? "She's" : "He's";

      const subWho: SubPatternPractice = {
        id: "who-is",
        shortLabelEn: whoTpl.replace("{slot}", "___"),
        shortLabelKo: "누구인지 묻기",
        templateEn: whoTpl,
        emptyKorean: "___ 누구인가요?",
        options: whoOpts,
        defaultOptionId: activeMatch?.defaultSlotId === "she" ? "she" : "he",
      };
      const subHeMy: SubPatternPractice = {
        id: "hes-my",
        shortLabelEn: "He's my ___.",
        shortLabelKo: "남자 가족 소개",
        templateEn: "He's my {slot}.",
        emptyKorean: "그는 우리 ___예요.",
        options: maleOpts,
        defaultOptionId: activeMatch?.defaultSlotId === "dad" ? "dad" : null,
      };
      const subSheMy: SubPatternPractice = {
        id: "shes-my",
        shortLabelEn: "She's my ___.",
        shortLabelKo: "여자 가족 소개",
        templateEn: "She's my {slot}.",
        emptyKorean: "그녀는 우리 ___예요.",
        options: femaleOpts,
        defaultOptionId: activeMatch?.defaultSlotId === "mom" ? "mom" : null,
      };
      const subTrait: SubPatternPractice = {
        id: "he-she-trait",
        shortLabelEn: `${traitSubject} ___.`,
        shortLabelKo: "특징 말하기",
        templateEn: `${traitSubject} {slot}.`,
        emptyKorean: `${traitSubject === "She's" ? "그녀는" : "그는"} ___해요.`,
        options: traitWords,
      };

      if (activeMatch) {
        if (activeMatch.spokenSentence.startsWith("He's my")) {
          return [subHeMy, subSheMy, subWho, subTrait];
        }
        if (activeMatch.spokenSentence.startsWith("She's my")) {
          return [subSheMy, subHeMy, subWho, subTrait];
        }
        if (activeMatch.spokenSentence.startsWith("Who's she") || activeMatch.spokenSentence.startsWith("Who is she")) {
          return [subWho, subSheMy, subHeMy, subTrait];
        }
      }
      return [subWho, subHeMy, subSheMy, subTrait];
    }

    case "g3-p11": {
      const weatherOpts = fromG3Kind(
        lesson,
        "weather",
        [pair("sunny"), pair("cloudy"), pair("raining"), pair("snowing"), pair("windy")],
        vocabLookup,
        (_ko, _en, base) => WEATHER_STATEMENT_KO[base] ?? "날씨가 좋아요."
      );
      return [
        {
          id: "its-weather",
          shortLabelEn: "It's ___.",
          shortLabelKo: "날씨 답하기",
          templateEn: "It's {slot}.",
          emptyKorean: "날씨가 ___.",
          options: weatherOpts,
        },
      ];
    }

    default:
      return [];
  }
}

// ── Grade 4 Sub-Pattern Builder (shared by Sentence Patterns & Grammar) ──────
function buildGrade4SubPatternsForLesson(
  patternId: string,
  lesson: Grade4TextbookLesson | null,
  activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  const pair = (word: string, english = word) => ({ word, english });
  const kws = lesson?.keyWords;

  switch (patternId) {
    case "g4-p1": {
      const adjOpts = pickFromKeyWords(
        kws,
        ["good", "great", "fine", "sleepy"],
        ["good", "great", "fine", "sleepy"],
        vocabLookup,
        (_ko, _en, base) => FEELING_STATEMENT_KO[base] ?? "저는 잘 지내요."
      );
      const todOpts = fromG4Kind(
        lesson,
        "time-of-day",
        [pair("morning"), pair("afternoon"), pair("evening"), pair("night")],
        vocabLookup,
        (ko, _en, base) =>
          base === "night" ? "안녕히 주무세요." : `좋은 ${ko}이에요.`
      );
      const subIm: SubPatternPractice = {
        id: "im-adj",
        shortLabelEn: "I'm ___.",
        shortLabelKo: "안부 답하기",
        templateEn: "I'm {slot}.",
        emptyKorean: "저는 ___해요.",
        options: adjOpts,
      };
      const subTod: SubPatternPractice = {
        id: "good-tod",
        shortLabelEn: "Good ___.",
        shortLabelKo: "시간대별 인사",
        templateEn: "Good {slot}.",
        emptyKorean: "좋은 ___이에요.",
        options: todOpts,
      };
      if (lesson?.publisherId === "ybm-kim") {
        const friendOpts = fromG4Kind(
          lesson,
          "intro-person",
          [pair("friend"), pair("aunt"), pair("uncle"), pair("teacher")],
          vocabLookup,
          (ko) => `이분은 내 ${withJosa(ko, "이에요/예요")}.`
        );
        return [
          subIm,
          {
            id: "this-is-my",
            shortLabelEn: "This is my ___.",
            shortLabelKo: "친구·가족 소개",
            templateEn: "This is my {slot}.",
            emptyKorean: "이분은 내 ___예요.",
            options: friendOpts,
          },
        ];
      }
      if (lesson?.publisherId === "iscream") return [subTod, subIm];
      return [subIm, subTod];
    }

    case "g4-p2": {
      const nameOpts = fromG4Kind(
        lesson,
        "name",
        [pair("Bruno"), pair("Sally"), pair("Amy"), pair("Hani")],
        vocabLookup,
        (ko) => `제 이름은 ${withJosa(ko, "이에요/예요")}.`
      );
      const introOpts = fromG4Kind(
        lesson,
        "intro-person",
        [pair("friend"), pair("dad"), pair("mom"), pair("teacher")],
        vocabLookup,
        (ko) => `이분은 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const whoOpts = optionsFromWords(["he", "she", "this", "that"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 누구인가요?`
      );
      const maleOpts = pickFromKeyWords(
        kws,
        ["dad", "brother", "grandpa", "grandfather", "uncle"],
        ["dad", "brother", "grandfather"],
        vocabLookup,
        (ko) => `그는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const femaleOpts = pickFromKeyWords(
        kws,
        ["mom", "sister", "grandma", "grandmother", "aunt"],
        ["mom", "sister", "grandmother"],
        vocabLookup,
        (ko) => `그녀는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const traitOpts = pickFromKeyWords(
        kws,
        ["tall", "cute", "cool"],
        ["tall", "cute", "cool"],
        vocabLookup,
        (_ko, _en, base) => `그녀는 ${TRAIT_STATEMENT_KO[base] ?? "멋져요"}.`
      );

      const subMyName: SubPatternPractice = {
        id: "my-name-is",
        shortLabelEn: "My name is ___.",
        shortLabelKo: "이름 말하기",
        templateEn: "My name is {slot}.",
        emptyKorean: "제 이름은 ___예요.",
        options: nameOpts,
      };
      const subThisIs: SubPatternPractice = {
        id: "this-is-my",
        shortLabelEn: "This is my ___.",
        shortLabelKo: "가족·친구 소개",
        templateEn: "This is my {slot}.",
        emptyKorean: "이분은 우리 ___예요.",
        options: introOpts,
      };
      const subWho: SubPatternPractice = {
        id: "who-is",
        shortLabelEn: "Who is ___?",
        shortLabelKo: "누구인지 묻기",
        templateEn: "Who is {slot}?",
        emptyKorean: "___ 누구인가요?",
        options: whoOpts,
      };
      const subHesMy: SubPatternPractice = {
        id: "hes-my",
        shortLabelEn: "He's my ___.",
        shortLabelKo: "남자 가족 소개",
        templateEn: "He's my {slot}.",
        emptyKorean: "그는 우리 ___예요.",
        options: maleOpts,
      };
      const subShesMy: SubPatternPractice = {
        id: "shes-my",
        shortLabelEn: "She's my ___.",
        shortLabelKo: "여자 가족 소개",
        templateEn: "She's my {slot}.",
        emptyKorean: "그녀는 우리 ___예요.",
        options: femaleOpts,
      };
      const subTrait: SubPatternPractice = {
        id: "she-trait",
        shortLabelEn: "She's ___.",
        shortLabelKo: "특징 말하기",
        templateEn: "She's {slot}.",
        emptyKorean: "그녀는 ___해요.",
        options: traitOpts,
      };

      if (!lesson) return [subThisIs, subMyName, subWho, subShesMy, subTrait];
      const p = lesson.publisherId;
      const n = lesson.lesson;
      if ((p === "mirae" && n === 3) || (p === "ybm-choi" && n === 2)) {
        return [subWho, subShesMy, subHesMy, subTrait];
      }
      if ((p === "donga" && n === 1) || (p === "cheonjae-ham" && n === 1)) {
        return [subMyName];
      }
      if (p === "cheonjae-lee" && n === 1) {
        return [subMyName, subThisIs];
      }
      if (p === "mirae" && n === 2) {
        return [subThisIs, subMyName];
      }
      return [subThisIs, subMyName];
    }

    case "g4-p3": {
      const cmdFallback = [pair("push"), pair("run"), pair("touch"), pair("talk")];
      const politeOpts = fromG4Kind(
        lesson,
        "dont-cmd",
        cmdFallback,
        vocabLookup,
        (_ko, _en, base) => `${DONT_ACTION_KO[base] ?? "하지 마세요"}.`
      );
      const plainOpts = fromG4Kind(
        lesson,
        "dont-cmd",
        [pair("run"), pair("push"), pair("sit", "sit here"), pair("touch")],
        vocabLookup,
        (_ko, _en, base) => `${DONT_ACTION_KO[base] ?? "하지 마세요"}.`
      );
      const subPolite: SubPatternPractice = {
        id: "dont-please",
        shortLabelEn: "Don't ___, please.",
        shortLabelKo: "공손한 금지",
        templateEn: "Don't {slot}, please.",
        emptyKorean: "___ 말아 주세요.",
        options: politeOpts,
      };
      const subPlain: SubPatternPractice = {
        id: "dont-plain",
        shortLabelEn: "Don't ___.",
        shortLabelKo: "짧은 금지",
        templateEn: "Don't {slot}.",
        emptyKorean: "___ 마세요.",
        options: plainOpts,
      };
      const usesPlain =
        lesson &&
        (lesson.publisherId === "donga" ||
          lesson.publisherId === "cheonjae-ham" ||
          lesson.publisherId === "cheonjae-kim");
      return usesPlain ? [subPlain, subPolite] : [subPolite, subPlain];
    }

    case "g4-p4": {
      const feelQOpts = fromG4Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("hungry"), pair("thirsty"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_QUESTION_KO[base] ?? "기분이 어떤가요?"
      );
      const feelImOpts = fromG4Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("thirsty"), pair("sad"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_STATEMENT_KO[base] ?? "나는 기분이 그래요."
      );
      const subQ: SubPatternPractice = {
        id: "are-you",
        shortLabelEn: "Are you ___?",
        shortLabelKo: "기분 묻기",
        templateEn: "Are you {slot}?",
        emptyKorean: "___한가요?",
        options: feelQOpts,
      };
      const subIm: SubPatternPractice = {
        id: "im-feeling",
        shortLabelEn: "I'm ___.",
        shortLabelKo: "기분 답하기",
        templateEn: "I'm {slot}.",
        emptyKorean: "나는 ___해요.",
        options: feelImOpts,
      };
      return activeMatch?.spokenSentence.startsWith("I'm")
        ? [subIm, subQ]
        : [subQ, subIm];
    }

    case "g4-p5": {
      const sportOpts = fromG4Kind(
        lesson,
        "sport",
        [pair("soccer"), pair("baseball"), pair("basketball"), pair("badminton")],
        vocabLookup,
        (ko, _en, base) =>
          base === "badminton" || base === "tennis"
            ? `${ko} 치자.`
            : `${ko} 하자.`
      );
      const reasonOpts = pickFromKeyWords(
        kws,
        ["busy", "sick", "tired"],
        ["busy", "sick", "tired"],
        vocabLookup,
        (_ko, _en, base) =>
          `미안해, 나 ${base === "sick" ? "아파" : base === "tired" ? "피곤해" : "바빠"}.`
      );
      return [
        {
          id: "lets-play",
          shortLabelEn: "Let's play ___.",
          shortLabelKo: "운동 제안하기",
          templateEn: "Let's play {slot}.",
          emptyKorean: "우리 함께 ___하자.",
          options: sportOpts,
        },
        {
          id: "im-busy-reason",
          shortLabelEn: "Sorry, I can't. I'm ___.",
          shortLabelKo: "거절 이유 말하기",
          templateEn: "Sorry, I can't. I'm {slot}.",
          emptyKorean: "미안해, 나 ___.",
          options: reasonOpts,
        },
      ];
    }

    case "g4-p6": {
      const foodFallback = [
        pair("pizza"),
        pair("chicken"),
        pair("bread"),
        pair("juice"),
      ];
      const offerOpts = fromG4Kind(
        lesson,
        "food-want",
        foodFallback,
        vocabLookup,
        (ko, _en, base) =>
          DRINK_NOUNS.has(base)
            ? `${ko} 좀 마실래요?`
            : `${ko} 좀 먹을래요?`
      );
      const wantTpl =
        lesson?.publisherId === "cheonjae-ham" ? "I want {slot}." : "I want some {slot}.";
      const wantOpts = fromG4Kind(
        lesson,
        "food-want",
        foodFallback,
        vocabLookup,
        (ko, _en, base) =>
          DRINK_NOUNS.has(base)
            ? `나는 ${withJosa(ko, "을/를")} 마시고 싶어요.`
            : `나는 ${withJosa(ko, "을/를")} 먹고 싶어요.`
      );

      const subOffer: SubPatternPractice = {
        id: "want-some-q",
        shortLabelEn: "Do you want some ___?",
        shortLabelKo: "음식 권하기",
        templateEn: "Do you want some {slot}?",
        emptyKorean: "___ 좀 드실래요?",
        options: offerOpts,
      };
      const subWant: SubPatternPractice = {
        id: "i-want-food",
        shortLabelEn: wantTpl.replace("{slot}", "___"),
        shortLabelKo: "원하는 것 말하기",
        templateEn: wantTpl,
        emptyKorean: "나는 ___ 먹고 싶어요.",
        options: wantOpts,
      };
      return lesson?.publisherId === "cheonjae-ham"
        ? [subWant, subOffer]
        : [subOffer, subWant];
    }

    case "g4-p7": {
      const whereTpl =
        lesson?.publisherId === "cheonjae-ham" ? "Where's my {slot}?" : "Where is my {slot}?";
      const itemOpts = fromG4Kind(
        lesson,
        "where-item",
        [pair("bag"), pair("watch"), pair("cap"), pair("shoe")],
        vocabLookup,
        (ko) => `내 ${withJosa(ko, "이/가")} 어디에 있나요?`
      );
      const prepOpts = fromG4Kind(
        lesson,
        "place-prep",
        [pair("in"), pair("on"), pair("under"), pair("over")],
        vocabLookup,
        (ko) => `책상 ${ko}에 있어요.`
      );
      const subWhere: SubPatternPractice = {
        id: "where-is-item",
        shortLabelEn: whereTpl.replace("{slot}", "___"),
        shortLabelKo: "물건 위치 묻기",
        templateEn: whereTpl,
        emptyKorean: "내 ___ 어디에 있나요?",
        options: itemOpts,
      };
      const subPrep: SubPatternPractice = {
        id: "prep-location",
        shortLabelEn: "It's ___ the desk.",
        shortLabelKo: "장소 전치사로 답하기",
        templateEn: "It's {slot} the desk.",
        emptyKorean: "책상 ___에 있어요.",
        options: prepOpts,
      };
      const prepFirst =
        lesson &&
        ((lesson.publisherId === "cheonjae-lee" && lesson.lesson === 4) ||
          lesson.publisherId === "mirae" ||
          lesson.publisherId === "cheonjae-kim");
      return prepFirst ? [subPrep, subWhere] : [subWhere, subPrep];
    }

    case "g4-p8": {
      const ownerOpts = fromG4Kind(
        lesson,
        "owner-item",
        [pair("bag"), pair("watch"), pair("cap"), pair("jacket")],
        vocabLookup,
        (ko) => `이것은 네 ${withJosa(ko, "이에요/예요")}?`.replace(/예요\?$/, "이니?").replace(/이에요\?$/, "이니?")
      );
      const colorSizeOpts = pickFromKeyWords(
        kws,
        ["brown", "yellow", "gray", "blue", "red", "black", "green", "pink", "long", "short"],
        ["red", "blue", "yellow", "long"],
        vocabLookup,
        (ko, _en, base) =>
          base === "long" || base === "short"
            ? `내 것은 ${TRAIT_STATEMENT_KO[base]}.`
            : `내 것은 ${withJosa(ko, "이에요/예요")}.`
      );
      return [
        {
          id: "is-this-your",
          shortLabelEn: "Is this your ___?",
          shortLabelKo: "주인 확인하기",
          templateEn: "Is this your {slot}?",
          emptyKorean: "이것은 네 ___이니?",
          options: ownerOpts,
        },
        {
          id: "mine-is",
          shortLabelEn: "Mine is ___.",
          shortLabelKo: "내 물건 특징",
          templateEn: "Mine is {slot}.",
          emptyKorean: "내 것은 ___.",
          options: colorSizeOpts,
        },
      ];
    }

    case "g4-p9": {
      const timeForOpts = fromG4Kind(
        lesson,
        "time-for",
        [pair("school"), pair("breakfast"), pair("lunch"), pair("dinner")],
        vocabLookup,
        (_ko, _en, base) => TIME_FOR_FULL_KO[base] ?? "할 시간이에요."
      );
      const clockTimes = [
        "eight twenty",
        "10 o'clock",
        "seven thirty",
        "ten thirty",
      ];
      const clockOpts = optionsFromWords(clockTimes, vocabLookup, (ko) =>
        `${ko}이에요.`
      );
      return [
        {
          id: "its-time-for",
          shortLabelEn: "It's time for ___.",
          shortLabelKo: "일과 시간 말하기",
          templateEn: "It's time for {slot}.",
          emptyKorean: "___할 시간이에요.",
          options: timeForOpts,
        },
        {
          id: "its-clock",
          shortLabelEn: "What time is it? — It's ___.",
          shortLabelKo: "시각 말하기",
          templateEn: "It's {slot}.",
          emptyKorean: "지금은 ___이에요.",
          options: clockOpts,
        },
      ];
    }

    case "g4-p10": {
      const dayOpts = fromG4Kind(
        lesson,
        "day",
        [pair("Monday"), pair("Wednesday"), pair("Friday"), pair("Sunday")],
        vocabLookup,
        (ko) => `오늘은 ${ko}이에요.`
      );
      const classWords = pickFromKeyWords(
        kws,
        ["cooking", "computer", "dance", "music", "art", "piano"],
        ["cooking", "computer", "dance", "music"],
        vocabLookup,
        (ko, _en, base) => `나는 ${base === "dance" ? "댄스" : ko} 수업이 있어요.`
      ).map((opt) =>
        opt.id === "dance" ? { ...opt, korean: "댄스" } : opt
      );
      return [
        {
          id: "its-day",
          shortLabelEn: "It's ___.",
          shortLabelKo: "요일 답하기",
          templateEn: "It's {slot}.",
          emptyKorean: "오늘은 ___이에요.",
          options: dayOpts,
        },
        {
          id: "have-class",
          shortLabelEn: "I have ___ class.",
          shortLabelKo: "수업·일정 말하기",
          templateEn: "I have {slot} class.",
          emptyKorean: "나는 ___ 수업이 있어요.",
          options: classWords,
        },
      ];
    }

    case "g4-p11": {
      const ingFallback = [
        pair("cook", "cooking"),
        pair("draw", "drawing a picture"),
        pair("read", "reading a book"),
        pair("clean", "cleaning"),
      ];
      const imOpts = fromG4Kind(
        lesson,
        "activity-ing",
        ingFallback,
        vocabLookup,
        (_ko, en) => `저는 ${ING_CLAUSE_KO[en.toLowerCase()] ?? "활동하고 있어요"}.`
      );
      const sheOpts = fromG4Kind(
        lesson,
        "activity-ing",
        ingFallback,
        vocabLookup,
        (_ko, en) =>
          `그녀는 ${
            ING_CLAUSE_KO[
              en.toLowerCase() === "doing my homework"
                ? "doing homework"
                : en.toLowerCase()
            ] ?? "활동하고 있어요"
          }.`
      ).map((opt) =>
        opt.english === "doing my homework"
          ? { ...opt, english: "doing homework" }
          : opt
      );
      return [
        {
          id: "im-doing",
          shortLabelEn: "I'm ___.",
          shortLabelKo: "내 행동 말하기",
          templateEn: "I'm {slot}.",
          emptyKorean: "저는 ___하고 있어요.",
          options: imOpts,
        },
        {
          id: "shes-doing",
          shortLabelEn: "She's ___.",
          shortLabelKo: "다른 사람 행동",
          templateEn: "She's {slot}.",
          emptyKorean: "그녀는 ___하고 있어요.",
          options: sheOpts,
        },
      ];
    }

    case "g4-p12": {
      const shopFallback = [
        pair("watch"),
        pair("scarf"),
        pair("coat"),
        pair("hat"),
      ];
      const priceOpts = optionsFromWords(
        ["two hundred", "five hundred", "seven hundred", "nine hundred", "three thousand"],
        vocabLookup,
        (ko) => `${ko}원이에요.`
      );
      const howMuchOpts = fromG4Kind(
        lesson,
        "shop-item",
        shopFallback,
        vocabLookup,
        (ko) => `이 ${withJosa(ko, "은/는")} 얼마인가요?`
      );
      const wantThisOpts = fromG4Kind(
        lesson,
        "shop-item",
        shopFallback,
        vocabLookup,
        (ko) => `이 ${withJosa(ko, "을/를")} 사고 싶어요.`
      );

      const subWantThis: SubPatternPractice = {
        id: "want-this",
        shortLabelEn: "I want this ___.",
        shortLabelKo: "사고 싶은 물건",
        templateEn: "I want this {slot}.",
        emptyKorean: "이 ___ 사고 싶어요.",
        options: wantThisOpts,
      };
      const subHowMuchThis: SubPatternPractice = {
        id: "how-much-this",
        shortLabelEn: "How much is this ___?",
        shortLabelKo: "물건 가격 묻기",
        templateEn: "How much is this {slot}?",
        emptyKorean: "이 ___ 얼마인가요?",
        options: howMuchOpts,
      };
      const subPriceWon: SubPatternPractice = {
        id: "its-won",
        shortLabelEn: "It's ___ won.",
        shortLabelKo: "가격 답하기",
        templateEn: "It's {slot} won.",
        emptyKorean: "___원이에요.",
        options: priceOpts,
      };

      if (
        lesson?.publisherId === "cheonjae-kim" ||
        lesson?.publisherId === "ybm-kim"
      ) {
        return [subHowMuchThis, subPriceWon, subWantThis];
      }
      return [subWantThis, subHowMuchThis, subPriceWon];
    }

    case "g4-p13": {
      const jobFallback = [pair("doctor"), pair("pilot"), pair("farmer"), pair("cook")];
      const imOpts = fromG4Kind(
        lesson,
        "job",
        jobFallback,
        vocabLookup,
        (ko) => `저는 ${withJosa(ko, "이에요/예요")}.`
      );
      const heOpts = fromG4Kind(
        lesson,
        "job",
        jobFallback,
        vocabLookup,
        (ko) => `그는 ${withJosa(ko, "이에요/예요")}.`
      );
      const sheOpts = fromG4Kind(
        lesson,
        "job",
        jobFallback,
        vocabLookup,
        (ko) => `그녀는 ${withJosa(ko, "이에요/예요")}.`
      );
      return [
        {
          id: "im-job",
          shortLabelEn: "I'm a ___.",
          shortLabelKo: "내 직업 말하기",
          templateEn: "I'm a {slot}.",
          emptyKorean: "저는 ___예요.",
          options: imOpts,
        },
        {
          id: "hes-job",
          shortLabelEn: "He's a ___.",
          shortLabelKo: "그의 직업",
          templateEn: "He's a {slot}.",
          emptyKorean: "그는 ___예요.",
          options: heOpts,
        },
        {
          id: "shes-job",
          shortLabelEn: "She's a ___.",
          shortLabelKo: "그녀의 직업",
          templateEn: "She's a {slot}.",
          emptyKorean: "그녀는 ___예요.",
          options: sheOpts,
        },
      ];
    }

    case "g4-p14": {
      const whoOpts = optionsFromWords(["he", "she", "it"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 몇 살인가요?`
      );
      const ageNums = optionsFromWords(["six", "seven", "eight", "ten"], vocabLookup, (ko) =>
        `그는 ${ko}살이에요.`
      );
      const sheAgeNums = optionsFromWords(["six", "seven", "eight", "ten"], vocabLookup, (ko) =>
        `그녀는 ${ko}살이에요.`
      );
      return [
        {
          id: "hes-age",
          shortLabelEn: "He's ___ years old.",
          shortLabelKo: "나이 말하기 (그)",
          templateEn: "He's {slot} years old.",
          emptyKorean: "그는 ___살이에요.",
          options: ageNums,
        },
        {
          id: "shes-age",
          shortLabelEn: "She's ___ years old.",
          shortLabelKo: "나이 말하기 (그녀)",
          templateEn: "She's {slot} years old.",
          emptyKorean: "그녀는 ___살이에요.",
          options: sheAgeNums,
        },
        {
          id: "how-old-3rd",
          shortLabelEn: "How old is ___?",
          shortLabelKo: "3인칭 나이 묻기",
          templateEn: "How old is {slot}?",
          emptyKorean: "___ 몇 살인가요?",
          options: whoOpts,
        },
      ];
    }

    case "g4-p15": {
      const routineFallback = [
        pair("ride my bike"),
        pair("play the piano"),
        pair("walk my dog"),
        pair("watch movies"),
      ];
      const plainOpts = fromG4Kind(
        lesson,
        "weekend-routine",
        routineFallback,
        vocabLookup,
        (_ko, _en, base) => `저는 ${ROUTINE_CLAUSE_KO[base] ?? "활동해요"}.`
      );
      const weekendOpts = fromG4Kind(
        lesson,
        "weekend-routine",
        routineFallback,
        vocabLookup,
        (_ko, _en, base) => `주말에 저는 ${ROUTINE_CLAUSE_KO[base] ?? "활동해요"}.`
      );
      return [
        {
          id: "on-weekends-i",
          shortLabelEn: "On weekends, I ___.",
          shortLabelKo: "주말 일과 말하기",
          templateEn: "On weekends, I {slot}.",
          emptyKorean: "주말에 저는 ___해요.",
          options: weekendOpts,
        },
        {
          id: "i-routine",
          shortLabelEn: "I ___.",
          shortLabelKo: "습관 말하기",
          templateEn: "I {slot}.",
          emptyKorean: "저는 ___해요.",
          options: plainOpts,
        },
      ];
    }

    default:
      return [];
  }
}

/**
 * Returns split, grammatically pure sub-patterns for Sentence Patterns cards
 * (Grades 3 & 4 use structured sub-patterns; Grades 5–6 convert their single slot cleanly).
 */
export function getSubPatternsForCard(
  pattern: SentencePattern,
  activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  if (pattern.grade === 3) {
    return buildGrade3SubPatterns(pattern, activeMatch, vocabLookup);
  }
  if (pattern.grade === 4) {
    const lesson = activeMatch
      ? findGrade4Lesson(activeMatch.publisherId, activeMatch.lessonOrder)
      : null;
    return buildGrade4SubPatternsForLesson(pattern.id, lesson, activeMatch, vocabLookup);
  }
  if (!pattern.slotPractice) return [];
  return [
    {
      id: "default",
      shortLabelEn: pattern.slotPractice.templateEn.replace("{slot}", "___"),
      shortLabelKo: "표현 바꾸기",
      templateEn: pattern.slotPractice.templateEn,
      emptyKorean: cleanKoreanDisplay(pattern.slotPractice.baseKorean),
      options: pattern.slotPractice.options.map((o) => ({
        ...o,
        fullKorean: cleanKoreanDisplay(o.fullKorean),
      })),
    },
  ];
}

/**
 * Returns split, grammatically pure sub-patterns for a Grade 4 Grammar lesson card.
 */
export function getSubPatternsForGrade4GrammarLesson(
  lesson: Grade4TextbookLesson,
  linkedPatternId: string | undefined,
  activeMatch: TextbookLessonMatch | undefined,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  if (linkedPatternId) {
    const list = buildGrade4SubPatternsForLesson(
      linkedPatternId,
      lesson,
      activeMatch ?? null,
      vocabLookup
    );
    if (list.length > 0) return list;
  }
  return [];
}

// ── Complete Korean Translation Map for Textbook Expressions (`교과서 표현`) ──
const EXACT_SENTENCE_KO: Record<string, string> = {
  "hello.": "안녕하세요.",
  "hello!": "안녕하세요!",
  "hi.": "안녕.",
  "hi!": "안녕!",
  "bye.": "잘 가.",
  "goodbye.": "안녕히 가세요.",
  "nice to meet you.": "만나서 반가워요.",
  "nice to meet you, too.": "저도 만나서 반가워요.",
  "thank you.": "고마워요.",
  "you're welcome.": "천만에요.",
  "sit down, please.": "앉아 주세요.",
  "sit down.": "앉으세요.",
  "stand up, please.": "일어서 주세요.",
  "don't run, please.": "뛰지 말아 주세요.",
  "don't run.": "뛰지 마세요.",
  "don't push, please!": "밀지 말아 주세요!",
  "don't push.": "밀지 마세요.",
  "don't sit here.": "여기에 앉지 마세요.",
  "don't touch, please.": "만지지 말아 주세요.",
  "line up, please.": "줄을 서 주세요.",
  "line up.": "줄 서세요.",
  "put on this helmet, please.": "이 헬멧을 써 주세요.",
  "put the can here.": "캔을 여기에 넣으세요.",
  "be careful!": "조심해요!",
  "be careful.": "조심하세요.",
  "watch out!": "조심해요!",
  "don't worry.": "걱정하지 마세요.",
  "excuse me.": "실례합니다.",
  "okay.": "좋아요.",
  "sure.": "물론이에요.",
  "sure, i can.": "물론 할 수 있어요.",
  "i'm sorry.": "미안해요.",
  "sorry.": "미안해요.",
  "sorry, i can't.": "미안하지만 안 돼요.",
  "sorry?": "다시 말씀해 주시겠어요?",
  "that's okay.": "괜찮아요.",
  "what's this?": "이것은 무엇인가요?",
  "what's that?": "저것은 무엇인가요?",
  "look!": "보세요!",
  "look.": "보세요.",
  "look at the flower.": "저 꽃을 보세요.",
  "what's your name?": "이름이 무엇인가요?",
  "yes, i do.": "네, 그래요.",
  "no, i don't.": "아니요, 그렇지 않아요.",
  "yes, it is.": "네, 맞아요.",
  "no, it isn't.": "아니요, 그렇지 않아요.",
  "yes, i am.": "네, 그래요.",
  "no, i'm not.": "아니요, 그렇지 않아요.",
  "yes, i can.": "네, 할 수 있어요.",
  "no, i can't.": "아니요, 할 수 없어요.",
  "i can't.": "나는 할 수 없어요.",
  "yes, please.": "네, 주세요.",
  "no, thanks.": "아니요, 괜찮아요.",
  "no thanks.": "아니요, 괜찮아요.",
  "happy birthday!": "생일 축하해요!",
  "what color is it?": "무슨 색깔인가요?",
  "that's right.": "맞아요.",
  "how's the weather?": "날씨가 어때요?",
  "help me, please.": "도와주세요.",
  "help yourself.": "마음껏 드세요.",
  "good!": "좋아요!",
  "great!": "멋져요!",
  "nice!": "좋네요!",
  "it's nice!": "멋지네요!",
  "well done!": "잘했어요!",
  "you can do it.": "넌 할 수 있어요.",
  "you can do it!": "넌 할 수 있어요!",
  "how about you?": "너는 어때요?",
  "me, too.": "나도 그래요.",
  "sounds good.": "좋은 생각이에요.",
  "that's too bad.": "저런, 안됐네요.",
  "i don't know.": "잘 모르겠어요.",
  "here you are.": "여기 있어요.",
  "let's go outside.": "밖에 나가요.",
  "let's play outside.": "밖에서 놀아요.",
  "put on your coat.": "코트를 입으세요.",
  "how old are you?": "몇 살인가요?",
  "how old is he?": "그는 몇 살인가요?",
  "how old is she?": "그녀는 몇 살인가요?",
  "how old is it?": "그것은 몇 살인가요?",
  "who is he?": "그는 누구인가요?",
  "who's he?": "그는 누구인가요?",
  "who is she?": "그녀는 누구인가요?",
  "who's she?": "그녀는 누구인가요?",
  "how are you?": "어떻게 지내나요?",
  "not bad.": "그럭저럭 지내요.",
  "not so good.": "별로 좋지 않아요.",
  "are you okay?": "괜찮나요?",
  "are you sure?": "확실한가요?",
  "can you help me?": "나를 도와줄 수 있나요?",
  "can i help you?": "도와드릴까요?",
  "what do you want?": "무엇을 원하나요?",
  "what time is it?": "몇 시인가요?",
  "what day is it today?": "오늘 무슨 요일인가요?",
  "what day is it?": "무슨 요일인가요?",
  "what do you do?": "무슨 일을 하시나요?",
  "what does he do?": "그는 무슨 일을 하나요?",
  "what does she do?": "그녀는 무슨 일을 하나요?",
  "what are you doing?": "무엇을 하고 있나요?",
  "what is he doing?": "그는 무엇을 하고 있나요?",
  "what is she doing?": "그녀는 무엇을 하고 있나요?",
  "what do you do on weekends?": "주말에 무엇을 하나요?",
  "how much is it?": "얼마인가요?",
  "i'll take it.": "이것으로 살게요.",
  "have a good day!": "좋은 하루 보내세요!",
  "see you.": "다음에 또 봐요.",
  "good morning.": "좋은 아침이에요.",
  "good afternoon.": "좋은 오후예요.",
  "good evening.": "좋은 저녁이에요.",
  "good night.": "안녕히 주무세요.",
  "they're big.": "그것들은 커요.",
  "mine is red.": "내 것은 빨간색이에요.",
  "i'm good.": "좋아요.",
  "i'm great.": "아주 좋아요.",
  "i'm fine.": "잘 지내요.",
  "i'm fine, thanks.": "고마워요, 잘 지내요.",
  "this is my friend.": "이 사람은 내 친구예요.",
};

function lookupKoTerm(term: string): string {
  const clean = term.trim().toLowerCase().replace(/^(an?|the)\s+/i, "");
  if (WORD_META_KO[clean]) return WORD_META_KO[clean].korean;
  const base = baseFromDisplay(clean);
  if (WORD_META_KO[base]) return WORD_META_KO[base].korean;
  return clean;
}

/**
 * Translates any Grade 3 or Grade 4 textbook expression into natural Korean.
 */
export function translateTextbookExpression(english: string): string {
  const trimmed = english.trim();
  const key = trimmed.toLowerCase();
  if (EXACT_SENTENCE_KO[key]) return EXACT_SENTENCE_KO[key];

  // My name is X. / I'm [Name].
  let m = trimmed.match(/^(?:My name is|I'm)\s+([A-Z][a-z]+)[.!]*$/);
  if (m) {
    const ko = lookupKoTerm(m[1]);
    return trimmed.startsWith("My name")
      ? `제 이름은 ${withJosa(ko, "이에요/예요")}.`
      : `안녕, 나는 ${withJosa(ko, "이야/야")}.`;
  }

  // This is my friend, [Name].
  m = trimmed.match(/^This is my friend,\s+([A-Z][a-z]+)\.$/);
  if (m) {
    const ko = lookupKoTerm(m[1]);
    return `이 사람은 내 친구 ${withJosa(ko, "이야/야")}.`;
  }

  // This is my [person].
  m = trimmed.match(/^This is my ([a-z]+)\.$/i);
  if (m) {
    return `이분은 우리 ${withJosa(lookupKoTerm(m[1]), "이에요/예요")}.`;
  }

  // He's my [family]. / She's my [family].
  m = trimmed.match(/^(He's|She's) my ([a-z]+)\.$/i);
  if (m) {
    const subj = m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
    return `${subj} 우리 ${withJosa(lookupKoTerm(m[2]), "이에요/예요")}.`;
  }

  // Do you like [item]?
  m = trimmed.match(/^Do you like (.+)\?$/i);
  if (m) {
    return `${withJosa(lookupKoTerm(m[1]), "을/를")} 좋아하나요?`;
  }

  // I like [item]. / I don't like [item].
  m = trimmed.match(/^I (don't )?like (.+)\.$/i);
  if (m) {
    const ko = lookupKoTerm(m[2]);
    return m[1]
      ? `나는 ${withJosa(ko, "을/를")} 좋아하지 않아요.`
      : `나는 ${withJosa(ko, "을/를")} 좋아해요.`;
  }

  // Do you have [item]?
  m = trimmed.match(/^Do you have (.+)\?$/i);
  if (m) {
    return `${withJosa(lookupKoTerm(m[1]), "이/가")} 있나요?`;
  }

  // I have [item]. / I don't have [item].
  m = trimmed.match(/^I (don't )?have (.+)\.$/i);
  if (m) {
    const ko = lookupKoTerm(m[2]);
    return m[1]
      ? `나는 ${withJosa(ko, "이/가")} 없어요.`
      : `나는 ${withJosa(ko, "이/가")} 있어요.`;
  }

  // How many [items]?
  m = trimmed.match(/^How many (.+)\?$/i);
  if (m) {
    const base = baseFromDisplay(m[1]);
    const counter = ANIMAL_NOUNS.has(base) ? "마리" : "개";
    return `${withJosa(lookupKoTerm(m[1]), "이/가")} 몇 ${counter} 있나요?`;
  }

  // Two/Three/Four/Five [items].
  m = trimmed.match(/^(Two|Three|Four|Five) ([a-z]+)\.$/i);
  if (m) {
    const numKey = m[1].toLowerCase();
    const base = baseFromDisplay(m[2]);
    const counter = ANIMAL_NOUNS.has(base) ? "마리" : "개";
    return `${lookupKoTerm(m[2])} ${NUMBER_NATIVE_COUNT[numKey] ?? numKey} ${counter}.`;
  }

  // Is it [thing]?
  m = trimmed.match(/^Is it (.+)\?$/i);
  if (m) {
    return `그것은 ${lookupKoTerm(m[1])}인가요?`;
  }

  // It's [weather/color/size/clock/day/thing/price].
  m = trimmed.match(/^It's (.+)[.!]*$/i);
  if (m) {
    const rawRest = m[1].replace(/[.!]$/, "").trim();
    const lowerRest = rawRest.toLowerCase();
    if (WEATHER_STATEMENT_KO[lowerRest]) return WEATHER_STATEMENT_KO[lowerRest];
    if (TRAIT_STATEMENT_KO[lowerRest]) {
      return `${TRAIT_STATEMENT_KO[lowerRest]}${trimmed.endsWith("!") ? "!" : "."}`;
    }
    if (lowerRest.endsWith(" won")) {
      const numPart = lowerRest.replace(/\s+won$/, "");
      return `${lookupKoTerm(numPart)}원이에요.`;
    }
    if (lowerRest.startsWith("time for ")) {
      const act = lowerRest.replace(/^time for /, "");
      return TIME_FOR_FULL_KO[act] ?? `${lookupKoTerm(act)} 시간이에요.`;
    }
    // Prepositional location: It's on/in/under the ...
    const locMatch = lowerRest.match(/^(in|on|under|over) the (.+)$/);
    if (locMatch) {
      return `${lookupKoTerm(locMatch[2])} ${lookupKoTerm(locMatch[1])}에 있어요.`;
    }
    // Days
    if (["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].includes(lowerRest)) {
      return `${lookupKoTerm(lowerRest)}이에요.`;
    }
    return `${withJosa(lookupKoTerm(rawRest), "이에요/예요")}${trimmed.endsWith("!") ? "!" : "."}`;
  }

  // Can you [action]? / I can('t) [action].
  m = trimmed.match(/^Can you ([a-z]+)\?$/i);
  if (m) {
    return `${ACTION_VERB_STEM_KO[m[1].toLowerCase()] ?? "할"} 수 있나요?`;
  }
  m = trimmed.match(/^I (can't|can) ([a-z]+)\.$/i);
  if (m) {
    const stem = ACTION_VERB_STEM_KO[m[2].toLowerCase()] ?? "할";
    return m[1].toLowerCase() === "can" ? `나는 ${stem} 수 있어요.` : `나는 ${stem} 수 없어요.`;
  }

  // Are you [feeling]? / I'm [feeling].
  m = trimmed.match(/^Are you ([a-z]+)\?$/i);
  if (m) {
    return FEELING_QUESTION_KO[m[1].toLowerCase()] ?? "그렇나요?";
  }

  // I'm / He's / She's / It's X years old.
  m = trimmed.match(/^(I'm|He's|She's|It's) ([a-z]+) years old\.$/i);
  if (m) {
    const subjMap: Record<string, string> = {
      "i'm": "나는",
      "he's": "그는",
      "she's": "그녀는",
      "it's": "그것은",
    };
    const subj = subjMap[m[1].toLowerCase()] ?? "나는";
    return `${subj} ${lookupKoTerm(m[2])}살이에요.`;
  }

  // He's / She's [tall/cute].
  m = trimmed.match(/^(He's|She's) ([a-z]+)\.$/i);
  if (m && TRAIT_STATEMENT_KO[m[2].toLowerCase()]) {
    const subj = m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
    return `${subj} ${TRAIT_STATEMENT_KO[m[2].toLowerCase()]}.`;
  }

  // I'm / He's / She's a [job].
  m = trimmed.match(/^(I'm|He's|She's) a ([a-z]+)\.$/i);
  if (m) {
    const subj = m[1].toLowerCase() === "i'm" ? "저는" : m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
    return `${subj} ${withJosa(lookupKoTerm(m[2]), "이에요/예요")}.`;
  }

  // I'm / He's / She's [doing -ing].
  m = trimmed.match(/^(I'm|He's|She's) (.+)\.$/i);
  if (m) {
    const lowerRest = m[2].toLowerCase();
    if (FEELING_STATEMENT_KO[lowerRest]) return FEELING_STATEMENT_KO[lowerRest];
    if (ING_CLAUSE_KO[lowerRest]) {
      const subj = m[1].toLowerCase() === "i'm" ? "저는" : m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
      return `${subj} ${ING_CLAUSE_KO[lowerRest]}.`;
    }
  }

  // Do you want some X? / I want (some) X. / I want this X.
  m = trimmed.match(/^Do you want some ([a-z]+)\?$/i);
  if (m) {
    const k = m[1].toLowerCase();
    return DRINK_NOUNS.has(k)
      ? `${lookupKoTerm(k)} 좀 마실래요?`
      : `${lookupKoTerm(k)} 좀 먹을래요?`;
  }
  m = trimmed.match(/^I want (some |this )?(.+)\.$/i);
  if (m) {
    const ko = lookupKoTerm(m[2]);
    if (m[1]?.trim().toLowerCase() === "this") {
      return `이 ${withJosa(ko, "을/를")} 사고 싶어요.`;
    }
    return `나는 ${withJosa(ko, "을/를")} 먹고 싶어요.`;
  }

  // Where is/Where's my X?
  m = trimmed.match(/^Where(?:'s| is) my ([a-z]+)\?$/i);
  if (m) {
    return `내 ${withJosa(lookupKoTerm(m[1]), "이/가")} 어디에 있나요?`;
  }

  // Is this your X?
  m = trimmed.match(/^Is this your ([a-z]+)\?$/i);
  if (m) {
    return `이것은 네 ${lookupKoTerm(m[1])}이니?`;
  }

  // My [item] is [color/adj].
  m = trimmed.match(/^My ([a-z]+) is ([a-z]+)\.$/i);
  if (m) {
    const itemKo = lookupKoTerm(m[1]);
    const valLower = m[2].toLowerCase();
    if (TRAIT_STATEMENT_KO[valLower]) {
      return `내 ${withJosa(itemKo, "은/는")} ${TRAIT_STATEMENT_KO[valLower]}.`;
    }
    return `내 ${withJosa(itemKo, "은/는")} ${withJosa(lookupKoTerm(valLower), "이에요/예요")}.`;
  }

  // How much is this X?
  m = trimmed.match(/^How much is this (.+)\?$/i);
  if (m) {
    return `이 ${withJosa(lookupKoTerm(m[1]), "은/는")} 얼마인가요?`;
  }

  // Let's play [sport].
  m = trimmed.match(/^Let's play ([a-z]+)\.$/i);
  if (m) {
    const s = m[1].toLowerCase();
    return s === "badminton" || s === "tennis"
      ? `${lookupKoTerm(s)} 치자.`
      : `${lookupKoTerm(s)} 하자.`;
  }

  // I have (a) [sub] class (today).
  m = trimmed.match(/^I have (?:a )?([a-z]+) class( today)?\.$/i);
  if (m) {
    const subjKo =
      m[1].toLowerCase() === "dance" ? "댄스" : lookupKoTerm(m[1]);
    return m[2]
      ? `오늘 ${subjKo} 수업이 있어요.`
      : `${subjKo} 수업이 있어요.`;
  }

  // I [weekend routine].
  m = trimmed.match(/^I (ride my bike|play the piano|walk my dog|watch movies)\.$/i);
  if (m) {
    return `${ROUTINE_CLAUSE_KO[m[1].toLowerCase()]}.`;
  }

  return "";
}
