/**
 * MODU — Grade-appropriate "문장 이해 필수 단어 (Support Words)" across Grades 3–6.
 *
 * High-frequency glue words, pronouns, question words, helping verbs, prepositions,
 * past-tense verb forms, and conversational phrases that appear inside textbook Expressions
 * even when omitted from official publisher Key Word lists.
 *
 * Deduplication: audio playback reuses `public/audio/voice/words/<slug>.mp3`
 * (single voice r1f5oiDGYrQsMq2gAEdf) whenever a word already exists in any grade.
 */
import type { Grade, VocabWord } from "@/lib/types";

export const SUPPORT_GROUPS_BY_GRADE: Record<Grade, { key: string; emoji: string }[]> = {
  3: [
    { key: "대명사 · 관사", emoji: "👉" },
    { key: "의문사 · 핵심 동사", emoji: "❓" },
    { key: "기본 방향 · 수식 · 묘사", emoji: "✨" },
    { key: "교실 · 인사 필수 표현", emoji: "👋" },
  ],
  4: [
    { key: "대명사 · 지시어 · 수량", emoji: "👥" },
    { key: "의문사 · 일상 동사", emoji: "⚡" },
    { key: "전치사 · 시간 · 위치", emoji: "📍" },
    { key: "일상 대화 필수 표현", emoji: "💬" },
  ],
  5: [
    { key: "소유 · 가격 · 의문사", emoji: "💰" },
    { key: "조동사 · 시제 핵심어", emoji: "⏳" },
    { key: "핵심 동사 · 과거형", emoji: "⏮️" },
    { key: "시간 · 길안내 · 가격 · 묘사", emoji: "🗺️" },
    { key: "실생활 대화 표현", emoji: "🗣️" },
  ],
  6: [
    { key: "의문사 · 접속사 · 연결어", emoji: "🔗" },
    { key: "조동사 · 비교 · 빈도부사", emoji: "📊" },
    { key: "서수 · 학술 연결 단어", emoji: "📚" },
    { key: "의견 · 공감 대화 표현", emoji: "💡" },
  ],
};

type RawSupportEntry = [
  english: string,
  korean: string,
  emoji: string,
  hint?: string,
];

function buildGradeEntries(
  grade: Grade,
  grouped: { group: string; items: RawSupportEntry[] }[]
): VocabWord[] {
  const out: VocabWord[] = [];
  let idx = 1;
  for (const { group, items } of grouped) {
    for (const [english, korean, emoji, hint] of items) {
      out.push({
        id: `sup-g${grade}-${String(idx++).padStart(3, "0")}`,
        word: english,
        english,
        meaning: korean,
        korean,
        phonics: "",
        grade,
        category: group,
        theme: group,
        iconKey: "",
        emoji,
        exampleSentence: "",
        exampleKorean: "",
        sourceType: "support",
        supportGroup: group,
        ...(hint ? { supportHint: hint } : {}),
      });
    }
  }
  return out;
}

const GRADE3_SUPPORT: VocabWord[] = buildGradeEntries(3, [
  {
    group: "대명사 · 관사",
    items: [
      ["I", "나", "🙋"],
      ["you", "너", "🫵"],
      ["it", "그것", "👉"],
      ["this", "이것", "👇"],
      ["that", "저것", "👈"],
      ["my", "나의", "❤️"],
      ["your", "너의", "🤝"],
      ["a", "하나의", "1️⃣"],
      ["an", "하나의", "1️⃣"],
      ["the", "그", "📌"],
    ],
  },
  {
    group: "의문사 · 핵심 동사",
    items: [
      ["what", "무엇", "❓"],
      ["who", "누구", "🧑‍🤝‍🧑"],
      ["how", "어떻게 / 어때", "🤔"],
      ["how many", "몇 개", "🔢"],
      ["how old", "몇 살", "🎂"],
      ["am", "~이다 / ~있다", "✨"],
      ["is", "~이다 / ~있다", "✨"],
      ["are", "~이다 / ~있다", "✨"],
      ["do", "하다", "▶️"],
      ["don't", "안 하다", "🚫"],
      ["can", "~할 수 있다", "💪"],
      ["can't", "~할 수 없다", "🙅"],
      ["like", "좋아하다", "❤️"],
      ["have", "가지고 있다", "🤲"],
    ],
  },
  {
    group: "기본 방향 · 수식 · 묘사",
    items: [
      ["yes", "네", "🙆"],
      ["no", "아니요", "🙅"],
      ["not", "~아니다", "🚫"],
      ["very", "매우", "⭐"],
      ["so", "정말 / 너무", "✨"],
      ["good", "좋은", "👍"],
      ["great", "멋진", "🌟"],
      ["nice", "좋은 / 반가운", "😊"],
      ["happy", "행복한", "😄"],
      ["sorry", "미안한", "🙇"],
      ["please", "제발 / 부탁해", "🙏"],
      ["here", "여기", "📍"],
      ["there", "거기", "👉"],
      ["in", "~안에", "📥"],
      ["on", "~위에", "⬆️"],
      ["under", "~아래에", "⬇️"],
    ],
  },
  {
    group: "교실 · 인사 필수 표현",
    items: [
      ["hello", "안녕", "👋"],
      ["hi", "안녕", "🙋"],
      ["goodbye", "잘 가", "👋"],
      ["bye", "잘 가", "✌️"],
      ["nice to meet you", "만나서 반가워", "🤝"],
      ["thank you", "고마워", "🙏"],
      ["thanks", "고마워", "😊"],
      ["you're welcome", "천만에", "🤗"],
      ["that's okay", "괜찮아", "👌"],
      ["let's", "~하자", "🚀"],
      ["look at", "~을 봐", "👀"],
      ["open", "열어", "📖"],
      ["close", "닫아", "📕"],
      ["sit down", "앉아", "🪑"],
      ["stand up", "일어나", "🧍"],
      ["good job", "잘했어", "👏"],
      ["me too", "나도", "🙋"],
    ],
  },
]);

const GRADE4_SUPPORT: VocabWord[] = buildGradeEntries(4, [
  {
    group: "대명사 · 지시어 · 수량",
    items: [
      ["he", "그", "👦"],
      ["she", "그녀", "👧"],
      ["we", "우리", "👨‍👩‍👧‍👦"],
      ["they", "그들", "👥"],
      ["his", "그의", "🧢"],
      ["her", "그녀의", "🎀"],
      ["these", "이것들", "👇"],
      ["those", "저것들", "👉"],
      ["some", "약간의", "🤏"],
      ["every", "매일 / 모든", "📅"],
    ],
  },
  {
    group: "의문사 · 일상 동사",
    items: [
      ["where", "어디", "🗺️"],
      ["when", "언제", "🕰️"],
      ["what time", "몇 시", "⏰"],
      ["what day", "무슨 요일", "📆"],
      ["why", "왜", "❓"],
      ["does", "~한다", "▶️"],
      ["doesn't", "안 한다", "🚫"],
      ["want", "원하다", "🙏"],
      ["need", "필요하다", "❗"],
      ["play", "놀다 / 하다", "⚽"],
      ["go", "가다", "🚶"],
      ["come", "오다", "🏃"],
      ["watch", "보다", "👀"],
      ["help", "돕다", "🆘"],
      ["busy", "바쁜", "⌛"],
      ["free", "한가한", "🆓"],
    ],
  },
  {
    group: "전치사 · 시간 · 위치",
    items: [
      ["at", "~시에 / ~에", "📍"],
      ["to", "~로", "➡️"],
      ["with", "~와 함께", "🤝"],
      ["now", "지금", "⏱️"],
      ["today", "오늘", "📅"],
      ["after", "~후에", "⏭️"],
      ["before", "~전에", "⏮️"],
      ["up", "위로", "⬆️"],
      ["down", "아래로", "⬇️"],
      ["out", "밖으로", "📤"],
      ["outside", "밖에", "🌳"],
      ["next to", "~옆에", "↔️"],
      ["in front of", "~앞에", "⬆️"],
      ["behind", "~뒤에", "⬅️"],
    ],
  },
  {
    group: "일상 대화 필수 표현",
    items: [
      ["of course", "물론이지", "👍"],
      ["sure", "물론이야", "👌"],
      ["sounds good", "좋아", "😊"],
      ["maybe", "아마도", "🤔"],
      ["wait a minute", "잠깐만", "✋"],
      ["come in", "들어와", "🚪"],
      ["excuse me", "실례합니다", "🙇"],
      ["how about", "~은 어때?", "💡"],
      ["what about", "~은 어때?", "💬"],
      ["I'm sorry, I can't", "미안하지만 안 돼", "😔"],
      ["have fun", "재밌게 놀아", "🎉"],
      ["see you later", "나중에 봐", "👋"],
    ],
  },
]);

const GRADE5_SUPPORT: VocabWord[] = buildGradeEntries(5, [
  {
    group: "소유 · 가격 · 의문사",
    items: [
      ["whose", "누구의", "❓"],
      ["how much", "얼마", "💰"],
      ["mine", "내 것", "🙋"],
      ["yours", "너의 것", "🫵"],
      ["any", "어떤 / 조금이라도", "🔍"],
    ],
  },
  {
    group: "조동사 · 시제 핵심어",
    items: [
      ["was", "~이었다", "⏮️"],
      ["were", "~이었다", "⏮️"],
      ["did", "~했다", "✔️"],
      ["didn't", "안 했다", "🚫"],
      ["will", "~할 것이다", "⏭️"],
      ["won't", "안 할 것이다", "🙅"],
      ["would", "~하시겠어요?", "🙏"],
      ["may", "~해도 될까요?", "🙋"],
      ["be going to", "~할 예정이다", "🗓️"],
      ["want to", "~하고 싶다", "💭"],
      ["have to", "~해야 한다", "❗"],
      ["has", "가지고 있다", "🤲"],
    ],
  },
  {
    group: "핵심 동사 · 과거형",
    items: [
      ["look like", "~처럼 보이다 / 어떻게 생겼니?", "👀"],
      ["wearing", "입고 / 쓰고 있는", "👕"],
      ["went", "갔다", "🚶", "go → went"],
      ["swam", "수영했다", "🏊", "swim → swam"],
      ["rode", "탔다", "🚲", "ride → rode"],
      ["ate", "먹었다", "🍽️", "eat → ate"],
      ["bought", "샀다", "🛍️", "buy → bought"],
      ["saw", "보았다", "👀", "see → saw"],
      ["took", "찍었다 / 가져갔다", "📸", "take → took"],
      ["made", "만들었다", "🛠️", "make → made"],
      ["visited", "방문했다", "🏡", "visit → visited"],
      ["played", "놀았다 / 경기했다", "⚽", "play → played"],
      ["met", "만났다", "🤝", "meet → met"],
      ["helped", "도왔다", "🤝", "help → helped"],
      ["picked", "땄다 / 주웠다", "🤏", "pick → picked"],
    ],
  },
  {
    group: "시간 · 길안내 · 가격 · 묘사",
    items: [
      ["this", "이번", "📅"],
      ["last", "지난", "⏮️"],
      ["next", "다음", "⏭️"],
      ["during", "~동안", "⏳"],
      ["yesterday", "어제", "⏮️"],
      ["tomorrow", "내일", "⏭️"],
      ["tonight", "오늘 밤", "🌃"],
      ["early", "일찍", "🌅"],
      ["late", "늦게", "⌛"],
      ["go straight", "똑바로 가다", "⬆️"],
      ["turn left", "왼쪽으로 돌다", "↩️"],
      ["turn right", "오른쪽으로 돌다", "↪️"],
      ["on your left", "왼쪽에", "⬅️"],
      ["on your right", "오른쪽에", "➡️"],
      ["between", "~사이에", "↔️"],
      ["block", "블록", "🧱"],
      ["thousand", "천", "💰"],
      ["ten thousand", "만", "💵"],
      ["won", "원", "₩"],
      ["dollar", "달러", "💲"],
      ["size", "사이즈", "📐"],
      ["small", "작은 (S)", "📏"],
      ["medium", "중간 (M)", "👕"],
      ["large", "큰 (L)", "📏"],
      ["big", "큰", "🐘"],
      ["long", "긴", "📏"],
      ["short", "짧은", "📏"],
      ["curly", "곱슬곱슬한", "🦱"],
      ["straight", "곧은 / 생머리", "💇"],
      ["tall", "키가 큰", "🦒"],
      ["old", "오래된 / 나이 든", "🕰️"],
      ["new", "새로운", "🆕"],
    ],
  },
  {
    group: "실생활 대화 표현",
    items: [
      ["no problem", "천만에요 / 괜찮아요", "👌"],
      ["go ahead", "그렇게 하세요", "➡️"],
      ["sounds great", "멋지다", "🤩"],
      ["sounds fun", "재밌겠다", "😄"],
      ["have a good time", "즐거운 시간 보내", "🎉"],
      ["I can't wait", "정말 기대돼", "✨"],
      ["I have no idea", "전혀 모르겠어", "🤷"],
      ["same here", "나도 그래", "🙋"],
      ["that's too bad", "안됐다", "😢"],
      ["thanks a lot", "정말 고마워", "🙏"],
      ["what's wrong", "무슨 일이니?", "🩺"],
      ["get some rest", "좀 쉬어", "😌"],
    ],
  },
]);

const GRADE6_SUPPORT: VocabWord[] = buildGradeEntries(6, [
  {
    group: "의문사 · 접속사 · 연결어",
    items: [
      ["which", "어느 것", "🔍"],
      ["how often", "얼마나 자주", "🔁"],
      ["how far", "얼마나 먼", "📏"],
      ["how long", "얼마나 오래", "⏱️"],
      ["because", "왜냐하면 / ~때문에", "💡"],
      ["if", "만약", "🤔"],
      ["when", "~할 때", "🕰️"],
      ["but", "하지만", "🔄"],
      ["and", "그리고", "➕"],
      ["or", "또는", "🔀"],
      ["so", "그래서", "➡️"],
      ["then", "그다음에", "⏭️"],
    ],
  },
  {
    group: "조동사 · 비교 · 빈도부사",
    items: [
      ["should", "~해야 한다", "✅"],
      ["shouldn't", "하면 안 된다", "🚫"],
      ["must", "반드시 ~해야 한다", "❗"],
      ["could", "~해 주실 수 있나요?", "🙏"],
      ["better", "더 좋은", "⬆️"],
      ["more", "더 많은", "➕"],
      ["most", "가장 많은", "🏆"],
      ["than", "~보다", "⚖️"],
      ["always", "항상", "💯"],
      ["usually", "보통", "📅"],
      ["often", "자주", "🔁"],
      ["sometimes", "가끔", "🌤️"],
      ["never", "절대 ~않다", "🚫"],
      ["once", "한 번", "1️⃣"],
      ["twice", "두 번", "2️⃣"],
    ],
  },
  {
    group: "서수 · 학술 연결 단어",
    items: [
      ["first", "첫 번째", "1️⃣"],
      ["second", "두 번째", "2️⃣"],
      ["third", "세 번째", "3️⃣"],
      ["about", "~에 대해", "💬"],
      ["from", "~부터", "🛫"],
      ["until", "~까지", "🏁"],
      ["same", "같은", "🟰"],
      ["different", "다른", "🔀"],
      ["important", "중요한", "⭐"],
      ["favorite", "가장 좋아하는", "❤️"],
      ["reason", "이유", "💭"],
      ["example", "예시", "📌"],
    ],
  },
  {
    group: "의견 · 공감 대화 표현",
    items: [
      ["I think", "내 생각에는", "💭"],
      ["I agree", "동의해", "🤝"],
      ["me neither", "나도 아니야", "🙅"],
      ["not really", "딱히 아니야", "🤔"],
      ["take care", "잘 지내 / 조심해", "💗"],
      ["get well soon", "빨리 나아", "🍀"],
      ["feel better", "기분이 나아지다", "😊"],
      ["make sure", "꼭 ~해라", "✔️"],
      ["it depends", "그때그때 달라", "⚖️"],
      ["that makes sense", "말이 되네", "💡"],
    ],
  },
]);

export const RAW_SUPPORT_WORDS: VocabWord[] = [
  ...GRADE3_SUPPORT,
  ...GRADE4_SUPPORT,
  ...GRADE5_SUPPORT,
  ...GRADE6_SUPPORT,
];

/**
 * Returns Support Words for `grade`.
 * When `includeEarlier` is true, includes grades 3..grade deduplicated by lowercase English,
 * keeping the highest (active) grade's contextual meaning when a word repeats.
 */
export function getSupportWordsForGrade(
  words: VocabWord[],
  grade: Grade,
  includeEarlier = false
): VocabWord[] {
  if (!includeEarlier || grade === 3) {
    return words.filter((w) => w.grade === grade);
  }
  const byKey = new Map<string, VocabWord>();
  for (const w of words) {
    if (w.grade > grade) continue;
    const key = (w.english || w.word).toLowerCase().trim();
    byKey.set(key, w); // Later (higher) grade overwrites earlier grade contextual meaning
  }
  return [...byKey.values()];
}
