/**
 * MODU — Grade 3 textbook-aligned vocabulary supplement & lesson tag map
 * (2022 revised, 8 publishers, including Mirae "Hello ABC World").
 *
 * Keeps `data/grade3Vocab.ts` (131 reviewed core words with stable g3-xxx IDs) untouched.
 * Every unique Key Word across all 8 Grade 3 textbooks is tagged with `{ publisherId, lesson, lessonLabel? }`,
 * and any word not already in `grade3Vocab` is added here once (deduplicated) with an
 * elementary-friendly Korean meaning, Grade 3 topic category, and emoji.
 */
import type { VocabTextbookTag } from "@/lib/types";
import { GRADE3_TEXTBOOK_LESSONS } from "./grade3Textbooks";
import { grade3Vocab } from "./grade3Vocab";

export interface Grade3ExtraVocabEntry {
  id: string;
  english: string;
  korean: string;
  category: string;
  emoji: string;
  textbookTags: VocabTextbookTag[];
}

interface ExtraWordMeta {
  korean: string;
  category: string;
  emoji: string;
}

const GRADE3_EXTRA_VOCAB_META: Record<string, ExtraWordMeta> = {
  i: { korean: "나·저", category: "가족과 사람", emoji: "🙋" },
  a: { korean: "하나의", category: "자주 쓰는 말", emoji: "1️⃣" },
  about: { korean: "~에 대해", category: "자주 쓰는 말", emoji: "💬" },
  alphabet: { korean: "알파벳", category: "학교와 교실", emoji: "🔤" },
  am: { korean: "~이다", category: "자주 쓰는 말", emoji: "✨" },
  and: { korean: "그리고", category: "자주 쓰는 말", emoji: "➕" },
  any: { korean: "어떤·조금의", category: "자주 쓰는 말", emoji: "❔" },
  at: { korean: "~에", category: "자주 쓰는 말", emoji: "📍" },
  ball: { korean: "공", category: "운동과 취미", emoji: "⚽" },
  be: { korean: "~이다·있다", category: "자주 쓰는 말", emoji: "✨" },
  bean: { korean: "콩", category: "음식", emoji: "🫘" },
  beautiful: { korean: "아름다운", category: "기분과 몸 상태", emoji: "✨" },
  bee: { korean: "꿀벌", category: "동물과 자연", emoji: "🐝" },
  beef: { korean: "소고기", category: "음식", emoji: "🥩" },
  big: { korean: "큰", category: "기분과 몸 상태", emoji: "🐘" },
  bike: { korean: "자전거", category: "운동과 취미", emoji: "🚲" },
  birthday: { korean: "생일", category: "자주 쓰는 말", emoji: "🎂" },
  box: { korean: "상자", category: "사물과 악기", emoji: "📦" },
  brown: { korean: "갈색", category: "색깔", emoji: "🤎" },
  brush: { korean: "붓", category: "학용품", emoji: "🖌️" },
  cake: { korean: "케이크", category: "음식", emoji: "🍰" },
  camera: { korean: "카메라", category: "사물과 악기", emoji: "📷" },
  can: { korean: "~할 수 있다", category: "자주 쓰는 말", emoji: "💪" },
  candy: { korean: "사탕", category: "음식", emoji: "🍬" },
  cap: { korean: "야구모자", category: "사물과 악기", emoji: "🧢" },
  car: { korean: "자동차", category: "사물과 악기", emoji: "🚗" },
  catch: { korean: "잡다", category: "동작", emoji: "🧤" },
  chant: { korean: "챈트·리듬 노래", category: "학교와 교실", emoji: "🎵" },
  chip: { korean: "과자·감자칩", category: "음식", emoji: "🍟" },
  climb: { korean: "오르다", category: "동작", emoji: "🧗" },
  coat: { korean: "코트·외투", category: "사물과 악기", emoji: "🧥" },
  cold: { korean: "추운", category: "날씨", emoji: "🥶" },
  color: { korean: "색깔", category: "색깔", emoji: "🎨" },
  cookie: { korean: "쿠키", category: "음식", emoji: "🍪" },
  cool: { korean: "멋진·시원한", category: "기분과 몸 상태", emoji: "😎" },
  cup: { korean: "컵", category: "사물과 악기", emoji: "🥤" },
  cute: { korean: "귀여운", category: "기분과 몸 상태", emoji: "🐱" },
  do: { korean: "하다", category: "동작", emoji: "✅" },
  doughnut: { korean: "도넛", category: "음식", emoji: "🍩" },
  down: { korean: "아래로", category: "동작", emoji: "⬇️" },
  egg: { korean: "달걀", category: "음식", emoji: "🥚" },
  eye: { korean: "눈", category: "가족과 사람", emoji: "👁️" },
  fan: { korean: "선풍기·부채", category: "사물과 악기", emoji: "🌀" },
  fast: { korean: "빠른", category: "동작", emoji: "⚡" },
  fig: { korean: "무화과", category: "음식", emoji: "🫐" },
  fine: { korean: "괜찮은·잘 지내는", category: "인사와 소개", emoji: "👍" },
  fire: { korean: "불", category: "동물과 자연", emoji: "🔥" },
  fly: { korean: "날다", category: "동작", emoji: "🕊️" },
  foot: { korean: "발", category: "가족과 사람", emoji: "🦶" },
  for: { korean: "~을 위해", category: "자주 쓰는 말", emoji: "🎁" },
  fox: { korean: "여우", category: "동물과 자연", emoji: "🦊" },
  frog: { korean: "개구리", category: "동물과 자연", emoji: "🐸" },
  full: { korean: "배부른", category: "기분과 몸 상태", emoji: "😌" },
  fun: { korean: "재미있는", category: "기분과 몸 상태", emoji: "🥳" },
  game: { korean: "게임", category: "운동과 취미", emoji: "🎮" },
  glue: { korean: "풀", category: "학용품", emoji: "🧴" },
  go: { korean: "가다", category: "동작", emoji: "🏃" },
  good: { korean: "좋은", category: "기분과 몸 상태", emoji: "😊" },
  grandma: { korean: "할머니", category: "가족과 사람", emoji: "👵" },
  grandpa: { korean: "할아버지", category: "가족과 사람", emoji: "👴" },
  grapes: { korean: "포도", category: "음식", emoji: "🍇" },
  great: { korean: "아주 좋은", category: "기분과 몸 상태", emoji: "🤩" },
  guitar: { korean: "기타", category: "사물과 악기", emoji: "🎸" },
  hand: { korean: "손", category: "가족과 사람", emoji: "✋" },
  have: { korean: "가지고 있다", category: "자주 쓰는 말", emoji: "🤲" },
  he: { korean: "그(남자)", category: "가족과 사람", emoji: "🙋‍♂️" },
  helmet: { korean: "헬멧", category: "운동과 취미", emoji: "🪖" },
  help: { korean: "돕다", category: "동작", emoji: "🆘" },
  here: { korean: "여기", category: "자주 쓰는 말", emoji: "👇" },
  high: { korean: "높이·높은", category: "동작", emoji: "⬆️" },
  horse: { korean: "말", category: "동물과 자연", emoji: "🐴" },
  hot: { korean: "더운·뜨거운", category: "날씨", emoji: "🥵" },
  how: { korean: "어떻게·얼마나", category: "자주 쓰는 말", emoji: "❓" },
  igloo: { korean: "이글루", category: "동물과 자연", emoji: "🧊" },
  in: { korean: "~안에", category: "자주 쓰는 말", emoji: "📦" },
  ink: { korean: "잉크", category: "학용품", emoji: "🖋️" },
  is: { korean: "~이다", category: "자주 쓰는 말", emoji: "✨" },
  it: { korean: "그것", category: "자주 쓰는 말", emoji: "👉" },
  jacket: { korean: "재킷", category: "사물과 악기", emoji: "🧥" },
  jam: { korean: "잼", category: "음식", emoji: "🍓" },
  kick: { korean: "발로 차다", category: "동작", emoji: "⚽" },
  king: { korean: "왕", category: "가족과 사람", emoji: "👑" },
  kite: { korean: "연", category: "운동과 취미", emoji: "🪁" },
  know: { korean: "알다", category: "동작", emoji: "🧠" },
  left: { korean: "왼쪽", category: "자주 쓰는 말", emoji: "⬅️" },
  let: { korean: "~하자", category: "자주 쓰는 말", emoji: "🤝" },
  like: { korean: "좋아하다", category: "기분과 몸 상태", emoji: "❤️" },
  lip: { korean: "입술", category: "가족과 사람", emoji: "👄" },
  long: { korean: "긴", category: "기분과 몸 상태", emoji: "📏" },
  love: { korean: "사랑하다", category: "기분과 몸 상태", emoji: "💖" },
  many: { korean: "많은", category: "숫자", emoji: "🔢" },
  map: { korean: "지도", category: "학교와 교실", emoji: "🗺️" },
  menu: { korean: "메뉴", category: "음식", emoji: "📋" },
  new: { korean: "새로운", category: "자주 쓰는 말", emoji: "🆕" },
  no: { korean: "아니요", category: "자주 쓰는 말", emoji: "🙅" },
  nose: { korean: "코", category: "가족과 사람", emoji: "👃" },
  not: { korean: "~이 아닌", category: "자주 쓰는 말", emoji: "🚫" },
  now: { korean: "지금", category: "자주 쓰는 말", emoji: "⏰" },
  octopus: { korean: "문어", category: "동물과 자연", emoji: "🐙" },
  okay: { korean: "좋아요·괜찮아요", category: "인사와 소개", emoji: "👌" },
  old: { korean: "나이 든·오래된", category: "가족과 사람", emoji: "🕰️" },
  on: { korean: "~위에", category: "자주 쓰는 말", emoji: "⬆️" },
  out: { korean: "밖으로", category: "자주 쓰는 말", emoji: "🚪" },
  outside: { korean: "바깥에", category: "날씨", emoji: "🌳" },
  paint: { korean: "물감·칠하다", category: "학용품", emoji: "🎨" },
  play: { korean: "놀다", category: "운동과 취미", emoji: "🎮" },
  please: { korean: "제발·부탁해요", category: "인사와 소개", emoji: "🙏" },
  pretty: { korean: "예쁜", category: "기분과 몸 상태", emoji: "🌸" },
  prince: { korean: "왕자", category: "가족과 사람", emoji: "🤴" },
  put: { korean: "놓다·두다", category: "동작", emoji: "📥" },
  queen: { korean: "여왕", category: "가족과 사람", emoji: "👸" },
  quiz: { korean: "퀴즈", category: "학교와 교실", emoji: "❓" },
  raining: { korean: "비가 오는", category: "날씨", emoji: "🌧️" },
  ready: { korean: "준비된", category: "자주 쓰는 말", emoji: "✅" },
  right: { korean: "맞는·오른쪽", category: "자주 쓰는 말", emoji: "➡️" },
  ring: { korean: "반지", category: "사물과 악기", emoji: "💍" },
  say: { korean: "말하다", category: "동작", emoji: "🗣️" },
  see: { korean: "보다", category: "동작", emoji: "👀" },
  shark: { korean: "상어", category: "동물과 자연", emoji: "🦈" },
  she: { korean: "그녀(여자)", category: "가족과 사람", emoji: "🙋‍♀️" },
  show: { korean: "보여 주다·쇼", category: "운동과 취미", emoji: "🎪" },
  slide: { korean: "미끄럼틀·미끄러지다", category: "동작", emoji: "🛝" },
  small: { korean: "작은", category: "기분과 몸 상태", emoji: "🐭" },
  snowing: { korean: "눈이 오는", category: "날씨", emoji: "❄️" },
  snowman: { korean: "눈사람", category: "날씨", emoji: "⛄" },
  so: { korean: "그래서·아주", category: "자주 쓰는 말", emoji: "👉" },
  sorry: { korean: "미안한", category: "인사와 소개", emoji: "🙇" },
  soup: { korean: "수프", category: "음식", emoji: "🥣" },
  stop: { korean: "멈추다", category: "동작", emoji: "🛑" },
  strong: { korean: "힘센·튼튼한", category: "기분과 몸 상태", emoji: "💪" },
  sun: { korean: "태양·해", category: "동물과 자연", emoji: "☀️" },
  "t-shirt": { korean: "티셔츠", category: "사물과 악기", emoji: "👕" },
  talk: { korean: "이야기하다", category: "동작", emoji: "🗣️" },
  tall: { korean: "키가 큰", category: "기분과 몸 상태", emoji: "🦒" },
  thank: { korean: "감사하다", category: "인사와 소개", emoji: "🙏" },
  that: { korean: "저것", category: "자주 쓰는 말", emoji: "👈" },
  the: { korean: "그", category: "자주 쓰는 말", emoji: "📌" },
  there: { korean: "거기", category: "자주 쓰는 말", emoji: "📍" },
  they: { korean: "그들·그것들", category: "가족과 사람", emoji: "👥" },
  this: { korean: "이것", category: "자주 쓰는 말", emoji: "👉" },
  ticket: { korean: "표·티켓", category: "사물과 악기", emoji: "🎫" },
  to: { korean: "~에게·~로", category: "자주 쓰는 말", emoji: "➡️" },
  too: { korean: "또한·너무", category: "자주 쓰는 말", emoji: "➕" },
  toy: { korean: "장난감", category: "사물과 악기", emoji: "🧸" },
  tree: { korean: "나무", category: "동물과 자연", emoji: "🌳" },
  up: { korean: "위로", category: "동작", emoji: "⬆️" },
  use: { korean: "사용하다", category: "동작", emoji: "🛠️" },
  van: { korean: "승합차·밴", category: "사물과 악기", emoji: "🚐" },
  vegetable: { korean: "채소", category: "음식", emoji: "🥬" },
  vest: { korean: "조끼", category: "사물과 악기", emoji: "🦺" },
  wake: { korean: "일어나다·깨다", category: "동작", emoji: "⏰" },
  walk: { korean: "걷다", category: "동작", emoji: "🚶" },
  wash: { korean: "씻다", category: "동작", emoji: "🧼" },
  watch: { korean: "손목시계·보다", category: "사물과 악기", emoji: "⌚" },
  water: { korean: "물", category: "음식", emoji: "💧" },
  we: { korean: "우리", category: "가족과 사람", emoji: "👥" },
  weather: { korean: "날씨", category: "날씨", emoji: "🌤️" },
  well: { korean: "잘", category: "자주 쓰는 말", emoji: "👌" },
  what: { korean: "무엇", category: "자주 쓰는 말", emoji: "❓" },
  who: { korean: "누구", category: "가족과 사람", emoji: "❓" },
  wind: { korean: "바람", category: "날씨", emoji: "💨" },
  year: { korean: "해·나이(살)", category: "숫자", emoji: "📅" },
  yes: { korean: "네", category: "자주 쓰는 말", emoji: "🙆" },
  you: { korean: "너·당신", category: "가족과 사람", emoji: "🫵" },
  zoo: { korean: "동물원", category: "동물과 자연", emoji: "🦁" },
};

function toSlug(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildGrade3TagsAndExtras(): {
  tagsByWord: Map<string, VocabTextbookTag[]>;
  extras: Grade3ExtraVocabEntry[];
} {
  const existingKeys = new Set(grade3Vocab.map((g) => g.english.toLowerCase().trim()));
  const tagsByWord = new Map<string, VocabTextbookTag[]>();
  const extrasByKey = new Map<string, Grade3ExtraVocabEntry>();

  for (const lesson of GRADE3_TEXTBOOK_LESSONS) {
    const tag: VocabTextbookTag =
      lesson.lesson === 0
        ? { publisherId: lesson.publisherId, lesson: 0, lessonLabel: "Hello ABC" }
        : { publisherId: lesson.publisherId, lesson: lesson.lesson };

    for (const raw of lesson.keyWords) {
      const english = raw.trim();
      if (!english) continue;
      const key = english.toLowerCase();

      let tagList = tagsByWord.get(key);
      if (!tagList) {
        tagList = [];
        tagsByWord.set(key, tagList);
      }
      if (!tagList.some((t) => t.publisherId === tag.publisherId && t.lesson === tag.lesson)) {
        tagList.push(tag);
      }

      if (existingKeys.has(key)) continue;

      if (!extrasByKey.has(key)) {
        const meta = GRADE3_EXTRA_VOCAB_META[key] ?? {
          korean: "핵심 단어",
          category: "자주 쓰는 말",
          emoji: "💬",
        };
        extrasByKey.set(key, {
          id: `g3-tb-${toSlug(english)}`,
          english,
          korean: meta.korean,
          category: meta.category,
          emoji: meta.emoji,
          textbookTags: tagList,
        });
      }
    }
  }

  return { tagsByWord, extras: [...extrasByKey.values()] };
}

const built = buildGrade3TagsAndExtras();

/** Map from lowercase English word -> all Grade 3 publisher/lesson tags where it appears. */
export const grade3TextbookTagsByWord: Map<string, VocabTextbookTag[]> = built.tagsByWord;

/** Deduplicated Grade 3 textbook Key Words not already in `data/grade3Vocab.ts`. */
export const grade3ExtraVocab: Grade3ExtraVocabEntry[] = built.extras;
