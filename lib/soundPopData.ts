import { vocabularyData, SUPPORT_WORDS } from "@/lib/data";
import type { Grade, PublisherId } from "@/lib/types";
import { normalizePublisherForGrade } from "@/lib/textbookSelection";
import { getGrade4PublisherLessons, GRADE4_SOUND_WORLDS } from "@/data/grade4Textbooks";
import { getGrade5PublisherLessons } from "@/data/grade5Textbooks";
import { getGrade6PublisherLessons } from "@/data/grade6Textbooks";
import { GRADE_PHONICS_RULES } from "@/data/gradePhonicsCurriculum";
import { getPhonicsLessonWords } from "@/lib/textbookPhonicsFilter";

export type SoundPopWordSegment =
  | { type: "fixed"; text: string }
  | { type: "blank"; text: string };

export type DistractorGroup =
  | "single-consonant"
  | "short-vowel"
  | "rime"
  | "digraph"
  | "blend"
  | "magic-e"
  | "vowel-team"
  | "r-vowel"
  | "ending"
  | "silent"
  | "affix";

export interface SoundPopItem {
  id: string;
  word: string;
  meaningKo: string;
  emoji?: string;
  iconKey?: string;
  targetTile: string;
  distractorGroup: DistractorGroup;
  segments: SoundPopWordSegment[];
  focusId: string;
  focusLabel: string;
}

export interface SoundPopFocusOption {
  id: string;
  badge: string;
  soundLabel: string;
  titleKo: string;
  lessonNo?: number;
  sourceKind: "textbook" | "curriculum";
  items: SoundPopItem[];
}

// ── Lookup map for Korean meanings, emojis, and icon keys ───────────────────
interface WordMeta {
  meaningKo: string;
  emoji?: string;
  iconKey?: string;
}

const SUPPLEMENT_MEANINGS_KO: Record<string, { meaningKo: string; emoji: string }> = {
  airport: { meaningKo: "공항", emoji: "✈️" },
  all: { meaningKo: "모두", emoji: "🌍" },
  alphabet: { meaningKo: "알파벳", emoji: "🔤" },
  ant: { meaningKo: "개미", emoji: "🐜" },
  art: { meaningKo: "미술", emoji: "🎨" },
  artist: { meaningKo: "예술가", emoji: "👩‍🎨" },
  backpack: { meaningKo: "배낭, 책가방", emoji: "🎒" },
  bad: { meaningKo: "나쁜", emoji: "👎" },
  bag: { meaningKo: "가방", emoji: "🎒" },
  bake: { meaningKo: "굽다", emoji: "🧁" },
  baker: { meaningKo: "제빵사", emoji: "👩‍🍳" },
  ball: { meaningKo: "공", emoji: "⚽" },
  band: { meaningKo: "밴드, 악단", emoji: "🎸" },
  bank: { meaningKo: "은행", emoji: "🏦" },
  bat: { meaningKo: "야구 방망이", emoji: "🏏" },
  bath: { meaningKo: "목욕", emoji: "🛁" },
  beach: { meaningKo: "해변", emoji: "🏖️" },
  bean: { meaningKo: "콩", emoji: "🫘" },
  bear: { meaningKo: "곰", emoji: "🐻" },
  bed: { meaningKo: "침대", emoji: "🛏️" },
  bee: { meaningKo: "꿀벌", emoji: "🐝" },
  big: { meaningKo: "큰", emoji: "🐘" },
  bike: { meaningKo: "자전거", emoji: "🚲" },
  black: { meaningKo: "검정색", emoji: "⬛" },
  block: { meaningKo: "블록, 구역", emoji: "🧱" },
  blow: { meaningKo: "불다", emoji: "💨" },
  blue: { meaningKo: "파란색", emoji: "💙" },
  boat: { meaningKo: "보트, 배", emoji: "⛵" },
  book: { meaningKo: "책", emoji: "📖" },
  boot: { meaningKo: "부츠, 장화", emoji: "🥾" },
  bowl: { meaningKo: "그릇", emoji: "🥣" },
  box: { meaningKo: "상자", emoji: "📦" },
  bread: { meaningKo: "빵", emoji: "🍞" },
  bright: { meaningKo: "밝은", emoji: "✨" },
  brother: { meaningKo: "형, 오빠, 남동생", emoji: "👦" },
  brown: { meaningKo: "갈색", emoji: "🟫" },
  brush: { meaningKo: "붓, 빗", emoji: "🖌️" },
  bug: { meaningKo: "벌레", emoji: "🐞" },
  bun: { meaningKo: "둥근 빵", emoji: "🍔" },
  bus: { meaningKo: "버스", emoji: "🚌" },
  butter: { meaningKo: "버터", emoji: "🧈" },
  cake: { meaningKo: "케이크", emoji: "🍰" },
  call: { meaningKo: "부르다, 전화하다", emoji: "📞" },
  cap: { meaningKo: "모자(캡)", emoji: "🧢" },
  car: { meaningKo: "자동차", emoji: "🚗" },
  card: { meaningKo: "카드", emoji: "💳" },
  careful: { meaningKo: "조심하는", emoji: "🛡️" },
  careless: { meaningKo: "조심성 없는", emoji: "⚠️" },
  cat: { meaningKo: "고양이", emoji: "🐱" },
  catch: { meaningKo: "잡다", emoji: "🧤" },
  chair: { meaningKo: "의자", emoji: "🪑" },
  cheap: { meaningKo: "값이 싼", emoji: "🏷️" },
  cheese: { meaningKo: "치즈", emoji: "🧀" },
  chicken: { meaningKo: "치킨, 닭", emoji: "🍗" },
  class: { meaningKo: "수업, 반", emoji: "🏫" },
  clean: { meaningKo: "깨끗한, 청소하다", emoji: "🧹" },
  clock: { meaningKo: "시계", emoji: "🕒" },
  close: { meaningKo: "닫다", emoji: "🚪" },
  cloud: { meaningKo: "구름", emoji: "☁️" },
  cloudy: { meaningKo: "흐린", emoji: "⛅" },
  coat: { meaningKo: "코트", emoji: "🧥" },
  cold: { meaningKo: "추운", emoji: "🥶" },
  colorful: { meaningKo: "알록달록한", emoji: "🎨" },
  cook: { meaningKo: "요리하다", emoji: "🍳" },
  cookie: { meaningKo: "쿠키", emoji: "🍪" },
  cool: { meaningKo: "시원한, 멋진", emoji: "😎" },
  culture: { meaningKo: "문화", emoji: "🏛️" },
  cup: { meaningKo: "컵", emoji: "🥤" },
  cute: { meaningKo: "귀여운", emoji: "🐣" },
  dad: { meaningKo: "아빠", emoji: "👨" },
  dance: { meaningKo: "춤추다", emoji: "💃" },
  day: { meaningKo: "날, 하루", emoji: "☀️" },
  desk: { meaningKo: "책상", emoji: "🪑" },
  dig: { meaningKo: "파다", emoji: "⛏️" },
  disagree: { meaningKo: "동의하지 않다", emoji: "🗣️" },
  disappear: { meaningKo: "사라지다", emoji: "💨" },
  dislike: { meaningKo: "싫어하다", emoji: "🙅" },
  doctor: { meaningKo: "의사", emoji: "👨‍⚕️" },
  dog: { meaningKo: "강아지", emoji: "🐶" },
  dot: { meaningKo: "점", emoji: "⚫" },
  draw: { meaningKo: "그리다", emoji: "✏️" },
  dress: { meaningKo: "드레스", emoji: "👗" },
  drink: { meaningKo: "마시다", emoji: "🥤" },
  drone: { meaningKo: "드론", emoji: "🛸" },
  drum: { meaningKo: "드럼, 북", emoji: "🥁" },
  duck: { meaningKo: "오리", emoji: "🦆" },
  earth: { meaningKo: "지구", emoji: "🌍" },
  eat: { meaningKo: "먹다", emoji: "🍽️" },
  eight: { meaningKo: "여덟 (8)", emoji: "8️⃣" },
  elephant: { meaningKo: "코끼리", emoji: "🐘" },
  endless: { meaningKo: "끝없는", emoji: "♾️" },
  fall: { meaningKo: "가을, 떨어지다", emoji: "🍂" },
  farmer: { meaningKo: "농부", emoji: "👩‍🌾" },
  fast: { meaningKo: "빠른", emoji: "⚡" },
  father: { meaningKo: "아버지", emoji: "👨" },
  fed: { meaningKo: "먹이를 준", emoji: "🥣" },
  fig: { meaningKo: "무화과", emoji: "🫐" },
  fine: { meaningKo: "좋은, 괜찮은", emoji: "🙂" },
  fish: { meaningKo: "물고기", emoji: "🐟" },
  five: { meaningKo: "다섯 (5)", emoji: "5️⃣" },
  flag: { meaningKo: "깃발", emoji: "🚩" },
  floor: { meaningKo: "바닥, 층", emoji: "🏠" },
  flower: { meaningKo: "꽃", emoji: "🌸" },
  fly: { meaningKo: "날다", emoji: "🦋" },
  fox: { meaningKo: "여우", emoji: "🦊" },
  friday: { meaningKo: "금요일", emoji: "📅" },
  friend: { meaningKo: "친구", emoji: "🤝" },
  frog: { meaningKo: "개구리", emoji: "🐸" },
  from: { meaningKo: "~출신인, ~로부터", emoji: "🌍" },
  fruit: { meaningKo: "과일", emoji: "🍓" },
  fun: { meaningKo: "재미있는", emoji: "🎉" },
  future: { meaningKo: "미래", emoji: "🚀" },
  game: { meaningKo: "게임", emoji: "🎮" },
  glad: { meaningKo: "기쁜", emoji: "😊" },
  glasses: { meaningKo: "안경", emoji: "👓" },
  glove: { meaningKo: "장갑", emoji: "🧤" },
  glue: { meaningKo: "풀", emoji: "🧴" },
  goal: { meaningKo: "골, 목표", emoji: "🥅" },
  gold: { meaningKo: "금", emoji: "🥇" },
  good: { meaningKo: "좋은", emoji: "👍" },
  grandma: { meaningKo: "할머니", emoji: "👵" },
  grape: { meaningKo: "포도", emoji: "🍇" },
  grass: { meaningKo: "풀, 잔디", emoji: "🌱" },
  grateful: { meaningKo: "감사하는", emoji: "🙏" },
  gray: { meaningKo: "회색", emoji: "🩶" },
  great: { meaningKo: "훌륭한", emoji: "🌟" },
  green: { meaningKo: "초록색", emoji: "🌿" },
  grow: { meaningKo: "자라다, 기르다", emoji: "🌱" },
  hand: { meaningKo: "손", emoji: "✋" },
  happy: { meaningKo: "행복한", emoji: "😄" },
  hat: { meaningKo: "모자", emoji: "👒" },
  helpful: { meaningKo: "도움이 되는", emoji: "🤝" },
  hen: { meaningKo: "암탉", emoji: "🐔" },
  hike: { meaningKo: "하이킹하다", emoji: "🥾" },
  hold: { meaningKo: "잡다, 들다", emoji: "🤲" },
  home: { meaningKo: "집", emoji: "🏡" },
  hopeless: { meaningKo: "희망이 없는", emoji: "😔" },
  hot: { meaningKo: "뜨거운, 더운", emoji: "🔥" },
  house: { meaningKo: "집", emoji: "🏠" },
  hug: { meaningKo: "꼭 안다", emoji: "🤗" },
  hungry: { meaningKo: "배고픈", emoji: "😋" },
  june: { meaningKo: "6월", emoji: "📅" },
  key: { meaningKo: "열쇠", emoji: "🔑" },
  kick: { meaningKo: "차다", emoji: "⚽" },
  king: { meaningKo: "왕", emoji: "👑" },
  kite: { meaningKo: "연", emoji: "🪁" },
  knee: { meaningKo: "무릎", emoji: "🦵" },
  knife: { meaningKo: "칼, 나이프", emoji: "🔪" },
  knight: { meaningKo: "기사(나이트)", emoji: "🛡️" },
  know: { meaningKo: "알다", emoji: "🧠" },
  lake: { meaningKo: "호수", emoji: "🏞️" },
  late: { meaningKo: "늦은", emoji: "⏰" },
  light: { meaningKo: "빛, 가벼운", emoji: "🔦" },
  like: { meaningKo: "좋아하다", emoji: "❤️" },
  line: { meaningKo: "줄, 선", emoji: "〰️" },
  long: { meaningKo: "긴", emoji: "📏" },
  look: { meaningKo: "보다", emoji: "👀" },
  lunch: { meaningKo: "점심", emoji: "🍱" },
  lunchbox: { meaningKo: "도시락", emoji: "🍱" },
  make: { meaningKo: "만들다", emoji: "🛠️" },
  map: { meaningKo: "지도", emoji: "🗺️" },
  mat: { meaningKo: "매트", emoji: "🧘" },
  math: { meaningKo: "수학", emoji: "🔢" },
  meet: { meaningKo: "만나다", emoji: "🤝" },
  men: { meaningKo: "남자들", emoji: "👥" },
  milk: { meaningKo: "우유", emoji: "🥛" },
  mine: { meaningKo: "나의 것", emoji: "🙋" },
  mom: { meaningKo: "엄마", emoji: "👩" },
  monday: { meaningKo: "월요일", emoji: "📅" },
  monkey: { meaningKo: "원숭이", emoji: "🐒" },
  moon: { meaningKo: "달", emoji: "🌙" },
  morning: { meaningKo: "아침", emoji: "🌅" },
  mother: { meaningKo: "어머니", emoji: "👩" },
  mouse: { meaningKo: "쥐, 마우스", emoji: "🐭" },
  mouth: { meaningKo: "입", emoji: "👄" },
  mug: { meaningKo: "머그컵", emoji: "☕" },
  music: { meaningKo: "음악", emoji: "🎵" },
  name: { meaningKo: "이름", emoji: "🏷️" },
  nature: { meaningKo: "자연", emoji: "🌿" },
  nice: { meaningKo: "좋은, 멋진", emoji: "😊" },
  night: { meaningKo: "밤", emoji: "🌃" },
  nine: { meaningKo: "아홉 (9)", emoji: "9️⃣" },
  nose: { meaningKo: "코", emoji: "👃" },
  not: { meaningKo: "~아니다", emoji: "🚫" },
  old: { meaningKo: "오래된, 나이 든", emoji: "🕰️" },
  out: { meaningKo: "밖으로", emoji: "🚪" },
  paint: { meaningKo: "물감, 칠하다", emoji: "🎨" },
  painter: { meaningKo: "화가", emoji: "👩‍🎨" },
  panda: { meaningKo: "판다", emoji: "🐼" },
  park: { meaningKo: "공원", emoji: "🏞️" },
  peach: { meaningKo: "복숭아", emoji: "🍑" },
  pen: { meaningKo: "펜", emoji: "🖊️" },
  phone: { meaningKo: "전화기", emoji: "📱" },
  photo: { meaningKo: "사진", emoji: "📷" },
  pianist: { meaningKo: "피아니스트", emoji: "🎹" },
  picture: { meaningKo: "사진, 그림", emoji: "🖼️" },
  pig: { meaningKo: "돼지", emoji: "🐷" },
  pink: { meaningKo: "분홍색", emoji: "🩷" },
  pizza: { meaningKo: "피자", emoji: "🍕" },
  plan: { meaningKo: "계획", emoji: "📝" },
  plant: { meaningKo: "식물", emoji: "🌱" },
  play: { meaningKo: "놀다, 연주하다", emoji: "🎮" },
  player: { meaningKo: "선수, 연주자", emoji: "⚽" },
  please: { meaningKo: "제발, 부탁해요", emoji: "🙏" },
  pot: { meaningKo: "냄비, 화분", emoji: "🍲" },
  question: { meaningKo: "질문", emoji: "❓" },
  rabbit: { meaningKo: "토끼", emoji: "🐰" },
  rain: { meaningKo: "비", emoji: "🌧️" },
  read: { meaningKo: "읽다", emoji: "📖" },
  reading: { meaningKo: "독서", emoji: "📚" },
  recycle: { meaningKo: "재활용하다", emoji: "♻️" },
  red: { meaningKo: "빨간색", emoji: "🔴" },
  replay: { meaningKo: "다시 재생하다", emoji: "🔄" },
  reuse: { meaningKo: "다시 쓰다", emoji: "♻️" },
  rewrite: { meaningKo: "다시 쓰다", emoji: "✍️" },
  right: { meaningKo: "오른쪽, 맞는", emoji: "➡️" },
  ring: { meaningKo: "반지, 울리다", emoji: "💍" },
  river: { meaningKo: "강", emoji: "🌊" },
  rug: { meaningKo: "러그, 깔개", emoji: "🧶" },
  run: { meaningKo: "달리다", emoji: "🏃" },
  sad: { meaningKo: "슬픈", emoji: "😢" },
  salad: { meaningKo: "샐러드", emoji: "🥗" },
  same: { meaningKo: "같은", emoji: "🟰" },
  sand: { meaningKo: "모래", emoji: "🏖️" },
  say: { meaningKo: "말하다", emoji: "🗣️" },
  school: { meaningKo: "학교", emoji: "🏫" },
  scientist: { meaningKo: "과학자", emoji: "🔬" },
  see: { meaningKo: "보다", emoji: "👀" },
  seven: { meaningKo: "일곱 (7)", emoji: "7️⃣" },
  shark: { meaningKo: "상어", emoji: "🦈" },
  ship: { meaningKo: "배", emoji: "🚢" },
  shirt: { meaningKo: "셔츠", emoji: "👕" },
  shoe: { meaningKo: "신발", emoji: "👟" },
  short: { meaningKo: "짧은, 키가 작은", emoji: "📏" },
  show: { meaningKo: "보여주다, 쇼", emoji: "🎭" },
  sing: { meaningKo: "노래하다", emoji: "🎵" },
  singer: { meaningKo: "가수", emoji: "🎤" },
  sister: { meaningKo: "자매, 여동생", emoji: "👧" },
  sit: { meaningKo: "앉다", emoji: "🪑" },
  six: { meaningKo: "여섯 (6)", emoji: "6️⃣" },
  skate: { meaningKo: "스케이트", emoji: "⛸️" },
  ski: { meaningKo: "스키", emoji: "🎿" },
  skirt: { meaningKo: "치마", emoji: "👗" },
  sky: { meaningKo: "하늘", emoji: "☁️" },
  sleep: { meaningKo: "자다", emoji: "😴" },
  slow: { meaningKo: "느린", emoji: "🐢" },
  small: { meaningKo: "작은", emoji: "🐜" },
  snow: { meaningKo: "눈", emoji: "❄️" },
  soap: { meaningKo: "비누", emoji: "🧼" },
  sock: { meaningKo: "양말", emoji: "🧦" },
  song: { meaningKo: "노래", emoji: "🎶" },
  space: { meaningKo: "우주, 공간", emoji: "🚀" },
  spell: { meaningKo: "철자를 말하다", emoji: "🔤" },
  spoon: { meaningKo: "숟가락", emoji: "🥄" },
  sport: { meaningKo: "스포츠", emoji: "⚽" },
  spring: { meaningKo: "봄", emoji: "🌸" },
  stand: { meaningKo: "서다", emoji: "🧍" },
  star: { meaningKo: "별", emoji: "⭐" },
  station: { meaningKo: "역, 정류장", emoji: "🚉" },
  stay: { meaningKo: "머무르다", emoji: "🏠" },
  stop: { meaningKo: "멈추다", emoji: "🛑" },
  story: { meaningKo: "이야기", emoji: "📚" },
  strong: { meaningKo: "힘센, 강한", emoji: "💪" },
  study: { meaningKo: "공부하다", emoji: "✏️" },
  sun: { meaningKo: "태양, 해", emoji: "☀️" },
  sunny: { meaningKo: "맑은", emoji: "☀️" },
  sweater: { meaningKo: "스웨터", emoji: "🧶" },
  sweet: { meaningKo: "달콤한", emoji: "🍬" },
  swim: { meaningKo: "수영하다", emoji: "🏊" },
  table: { meaningKo: "탁자", emoji: "🪑" },
  tail: { meaningKo: "꼬리", emoji: "🦊" },
  tall: { meaningKo: "키가 큰", emoji: "🦒" },
  teacher: { meaningKo: "선생님", emoji: "👩‍🏫" },
  telephone: { meaningKo: "전화기", emoji: "☎️" },
  ten: { meaningKo: "열 (10)", emoji: "🔟" },
  tent: { meaningKo: "텐트", emoji: "⛺" },
  thank: { meaningKo: "감사하다", emoji: "🙏" },
  that: { meaningKo: "저것", emoji: "👉" },
  they: { meaningKo: "그들", emoji: "👥" },
  think: { meaningKo: "생각하다", emoji: "🤔" },
  thirty: { meaningKo: "서른 (30)", emoji: "3️⃣" },
  this: { meaningKo: "이것", emoji: "👇" },
  three: { meaningKo: "셋 (3)", emoji: "3️⃣" },
  throw: { meaningKo: "던지다", emoji: "🤾" },
  tiger: { meaningKo: "호랑이", emoji: "🐯" },
  time: { meaningKo: "시간", emoji: "⏰" },
  today: { meaningKo: "오늘", emoji: "📅" },
  tomato: { meaningKo: "토마토", emoji: "🍅" },
  tradition: { meaningKo: "전통", emoji: "🏮" },
  train: { meaningKo: "기차", emoji: "🚂" },
  tree: { meaningKo: "나무", emoji: "🌳" },
  trip: { meaningKo: "여행", emoji: "🧳" },
  true: { meaningKo: "사실인", emoji: "✔️" },
  try: { meaningKo: "시도하다", emoji: "🎯" },
  twelve: { meaningKo: "열둘 (12)", emoji: "🕛" },
  twenty: { meaningKo: "스물 (20)", emoji: "2️⃣" },
  twice: { meaningKo: "두 번", emoji: "✌️" },
  unbelievable: { meaningKo: "믿기 힘든, 놀라운", emoji: "🤩" },
  unhappy: { meaningKo: "행복하지 않은", emoji: "😕" },
  unkind: { meaningKo: "불친절한", emoji: "😠" },
  unlock: { meaningKo: "열다, 잠금 풀기", emoji: "🔓" },
  use: { meaningKo: "사용하다", emoji: "🛠️" },
  vacation: { meaningKo: "방학, 휴가", emoji: "🏖️" },
  want: { meaningKo: "원하다", emoji: "🙋" },
  wash: { meaningKo: "씻다", emoji: "🧼" },
  watch: { meaningKo: "손목시계, 보다", emoji: "⌚" },
  water: { meaningKo: "물", emoji: "💧" },
  whale: { meaningKo: "고래", emoji: "🐳" },
  what: { meaningKo: "무엇", emoji: "❓" },
  when: { meaningKo: "언제", emoji: "🗓️" },
  where: { meaningKo: "어디", emoji: "📍" },
  white: { meaningKo: "하얀색", emoji: "⬜" },
  who: { meaningKo: "누구", emoji: "🙋" },
  wig: { meaningKo: "가발", emoji: "🎭" },
  wind: { meaningKo: "바람", emoji: "💨" },
  window: { meaningKo: "창문", emoji: "🪟" },
  winter: { meaningKo: "겨울", emoji: "❄️" },
  write: { meaningKo: "쓰다", emoji: "✍️" },
  writer: { meaningKo: "작가", emoji: "✍️" },
  wrong: { meaningKo: "틀린, 잘못된", emoji: "❌" },
  wrote: { meaningKo: "썼다", emoji: "📝" },
  yellow: { meaningKo: "노란색", emoji: "💛" },
  zoo: { meaningKo: "동물원", emoji: "🦁" },
};

let cachedWordMetaMap: Map<string, WordMeta> | null = null;

function isPlaceholderEmoji(emoji: string | undefined, key: string): boolean {
  const e = emoji?.trim();
  if (!e) return true;
  if (e === "⭐" && key !== "star") return true;
  if (e === "🔤") return true;
  return false;
}

function getWordMetaMap(): Map<string, WordMeta> {
  if (cachedWordMetaMap) return cachedWordMetaMap;
  const map = new Map<string, WordMeta>();

  for (const w of [...vocabularyData, ...SUPPORT_WORDS]) {
    const key = (w.word || w.english).trim().toLowerCase();
    if (!key) continue;
    const validEmoji = isPlaceholderEmoji(w.emoji, key) ? undefined : w.emoji;
    const prev = map.get(key);
    if (!prev) {
      map.set(key, {
        meaningKo: w.meaning || w.korean,
        emoji: validEmoji,
        iconKey: w.iconKey || undefined,
      });
    } else {
      if (!prev.emoji && validEmoji) prev.emoji = validEmoji;
      if (!prev.iconKey && w.iconKey) prev.iconKey = w.iconKey;
    }
  }

  for (const rule of GRADE_PHONICS_RULES) {
    for (const ex of rule.examples) {
      const key = ex.word.trim().toLowerCase();
      const validEmoji = isPlaceholderEmoji(ex.emoji, key) ? undefined : ex.emoji;
      const prev = map.get(key);
      if (!prev) {
        map.set(key, { meaningKo: ex.meaningKo, emoji: validEmoji });
      } else if (!prev.emoji && validEmoji) {
        prev.emoji = validEmoji;
      }
    }
  }

  for (const [k, v] of Object.entries(SUPPLEMENT_MEANINGS_KO)) {
    const prev = map.get(k);
    if (!prev) {
      map.set(k, v);
    } else if (!prev.emoji) {
      prev.emoji = v.emoji;
    }
  }

  cachedWordMetaMap = map;
  return map;
}

function resolveWordMeta(word: string): WordMeta {
  const key = word.trim().toLowerCase();
  const map = getWordMetaMap();
  const found = map.get(key);
  const sup = SUPPLEMENT_MEANINGS_KO[key];
  if (found) {
    return {
      meaningKo: found.meaningKo,
      emoji: found.emoji ?? sup?.emoji ?? "📘",
      iconKey: found.iconKey,
    };
  }
  return sup ?? { meaningKo: word, emoji: "📘" };
}

// ── Distractor pools by pattern group ───────────────────────────────────────
const DISTRACTOR_POOLS: Record<DistractorGroup, string[]> = {
  "single-consonant": ["b", "c", "d", "f", "g", "h", "k", "l", "m", "n", "p", "r", "s", "t"],
  "short-vowel": ["a", "e", "i", "o", "u"],
  rime: ["at", "en", "ig", "og", "ug", "an", "op", "ed", "un", "in"],
  digraph: ["sh", "ch", "th", "wh", "ph", "ck", "ng", "nk"],
  blend: ["bl", "br", "cl", "dr", "fl", "fr", "gl", "gr", "pl", "sk", "sp", "st", "tr"],
  "magic-e": ["a_e", "i_e", "o_e", "u_e", "e_e"],
  "vowel-team": ["ai", "ay", "ee", "ea", "oa", "oo", "ou", "ow"],
  "r-vowel": ["ar", "er", "ir", "or", "ur"],
  ending: ["ck", "ng", "nk", "all", "tion", "ture", "er", "le"],
  silent: ["kn", "wr", "ght", "ph", "wh", "mb"],
  affix: ["un", "re", "dis", "er", "ful", "less"],
};

function classifyDistractorGroup(tile: string, isMagicE = false): DistractorGroup {
  const t = tile.toLowerCase();
  if (isMagicE || /^[aeiou]_e$/.test(t)) return "magic-e";
  if (["un", "re", "dis", "ful", "less"].includes(t)) return "affix";
  if (["kn", "wr", "ght"].includes(t)) return "silent";
  if (["tion", "ture", "all"].includes(t)) return "ending";
  if (["ar", "er", "ir", "or", "ur"].includes(t)) return "r-vowel";
  if (["ai", "ay", "ee", "ea", "oa", "oo", "ou", "ow", "ue"].includes(t)) return "vowel-team";
  if (["sh", "ch", "th", "wh", "ph", "ck", "ng", "nk"].includes(t)) return "digraph";
  if (["bl", "br", "cl", "cr", "dr", "fl", "fr", "gl", "gr", "pl", "pr", "sk", "sl", "sm", "sn", "sp", "st", "tr"].includes(t)) {
    return "blend";
  }
  if (["at", "an", "en", "ed", "ig", "in", "og", "op", "ug", "un", "ad", "ot", "ox"].includes(t)) {
    return "rime";
  }
  if (t.length === 1 && /[aeiou]/.test(t)) return "short-vowel";
  return "single-consonant";
}

function buildContiguousSegments(
  word: string,
  start: number,
  end: number
): SoundPopWordSegment[] {
  const segs: SoundPopWordSegment[] = [];
  if (start > 0) segs.push({ type: "fixed", text: word.slice(0, start) });
  segs.push({ type: "blank", text: word.slice(start, end) });
  if (end < word.length) segs.push({ type: "fixed", text: word.slice(end) });
  return segs;
}

function buildItemFromRange(
  id: string,
  word: string,
  highlights: [number, number][],
  focusId: string,
  focusLabel: string,
  overrideGroup?: DistractorGroup
): SoundPopItem | null {
  if (!word || word.includes(" ") || highlights.length === 0) return null;

  const meta = resolveWordMeta(word);

  // Magic-E split pattern: e.g. bike -> [[1,2],[3,4]]
  if (
    highlights.length === 2 &&
    highlights[0][1] - highlights[0][0] === 1 &&
    highlights[1][1] - highlights[1][0] === 1 &&
    highlights[1][0] - highlights[0][1] === 1 &&
    word[highlights[1][0]].toLowerCase() === "e"
  ) {
    const [vStart, vEnd] = highlights[0];
    const [eStart, eEnd] = highlights[1];
    const vowel = word.slice(vStart, vEnd).toLowerCase();
    const segs: SoundPopWordSegment[] = [];
    if (vStart > 0) segs.push({ type: "fixed", text: word.slice(0, vStart) });
    segs.push({ type: "blank", text: word.slice(vStart, vEnd) });
    segs.push({ type: "fixed", text: word.slice(vEnd, eStart) });
    segs.push({ type: "blank", text: word.slice(eStart, eEnd) });
    if (eEnd < word.length) segs.push({ type: "fixed", text: word.slice(eEnd) });

    return {
      id,
      word,
      meaningKo: meta.meaningKo,
      emoji: meta.emoji,
      iconKey: meta.iconKey,
      targetTile: `${vowel}_e`,
      distractorGroup: "magic-e",
      segments: segs,
      focusId,
      focusLabel,
    };
  }

  const [s, e] = highlights[0];
  if (s < 0 || e > word.length || e <= s || e - s >= word.length) return null;
  const tile = word.slice(s, e).toLowerCase();

  return {
    id,
    word,
    meaningKo: meta.meaningKo,
    emoji: meta.emoji,
    iconKey: meta.iconKey,
    targetTile: tile,
    distractorGroup: overrideGroup ?? classifyDistractorGroup(tile),
    segments: buildContiguousSegments(word, s, e),
    focusId,
    focusLabel,
  };
}

// ── Curated grade-calibrated focus packs (Grades 3–6) ───────────────────────
interface CuratedSeed {
  id: string;
  badge: string;
  soundLabel: string;
  titleKo: string;
  group: DistractorGroup;
  words: [string, string][]; // [word, targetTile]
}

const CURATED_PACKS_BY_GRADE: Record<Grade, CuratedSeed[]> = {
  3: [
    {
      id: "g3-init-1",
      badge: "기초 1",
      soundLabel: "b · p · m · s",
      titleKo: "첫소리 자음 1",
      group: "single-consonant",
      words: [
        ["bag", "b"],
        ["bus", "b"],
        ["bed", "b"],
        ["book", "b"],
        ["pig", "p"],
        ["pen", "p"],
        ["pizza", "p"],
        ["panda", "p"],
        ["milk", "m"],
        ["monkey", "m"],
        ["mom", "m"],
        ["map", "m"],
        ["sun", "s"],
        ["sit", "s"],
        ["salad", "s"],
        ["six", "s"],
      ],
    },
    {
      id: "g3-init-2",
      badge: "기초 2",
      soundLabel: "c · d · h · t",
      titleKo: "첫소리 자음 2",
      group: "single-consonant",
      words: [
        ["cat", "c"],
        ["cup", "c"],
        ["cake", "c"],
        ["car", "c"],
        ["dog", "d"],
        ["desk", "d"],
        ["duck", "d"],
        ["dad", "d"],
        ["hat", "h"],
        ["happy", "h"],
        ["hand", "h"],
        ["house", "h"],
        ["ten", "t"],
        ["tiger", "t"],
        ["table", "t"],
        ["tomato", "t"],
      ],
    },
    {
      id: "g3-short-v",
      badge: "모음",
      soundLabel: "a · e · i · o · u",
      titleKo: "짧은 모음 소리",
      group: "short-vowel",
      words: [
        ["cat", "a"],
        ["bag", "a"],
        ["hat", "a"],
        ["cap", "a"],
        ["bed", "e"],
        ["red", "e"],
        ["pen", "e"],
        ["ten", "e"],
        ["big", "i"],
        ["pig", "i"],
        ["six", "i"],
        ["sit", "i"],
        ["box", "o"],
        ["hot", "o"],
        ["dog", "o"],
        ["fox", "o"],
        ["bus", "u"],
        ["cup", "u"],
        ["sun", "u"],
        ["bug", "u"],
      ],
    },
    {
      id: "g3-rime",
      badge: "가족",
      soundLabel: "-at · -en · -ug · -ig",
      titleKo: "단어 가족 끝소리",
      group: "rime",
      words: [
        ["cat", "at"],
        ["hat", "at"],
        ["bat", "at"],
        ["mat", "at"],
        ["pen", "en"],
        ["hen", "en"],
        ["ten", "en"],
        ["men", "en"],
        ["bug", "ug"],
        ["hug", "ug"],
        ["mug", "ug"],
        ["rug", "ug"],
        ["pig", "ig"],
        ["big", "ig"],
        ["fig", "ig"],
        ["dig", "ig"],
      ],
    },
    {
      id: "g3-digraph",
      badge: "짝꿍",
      soundLabel: "sh · ch",
      titleKo: "두 글자 자음",
      group: "digraph",
      words: [
        ["ship", "sh"],
        ["fish", "sh"],
        ["brush", "sh"],
        ["shoe", "sh"],
        ["chair", "ch"],
        ["chicken", "ch"],
        ["cheese", "ch"],
        ["catch", "ch"],
      ],
    },
  ],
  4: [
    {
      id: "g4-magic-e",
      badge: "필수 1",
      soundLabel: "a_e · i_e · o_e",
      titleKo: "마법의 e",
      group: "magic-e",
      words: [
        ["cake", "a_e"],
        ["make", "a_e"],
        ["name", "a_e"],
        ["game", "a_e"],
        ["bike", "i_e"],
        ["kite", "i_e"],
        ["five", "i_e"],
        ["hike", "i_e"],
        ["home", "o_e"],
        ["nose", "o_e"],
        ["close", "o_e"],
        ["drone", "o_e"],
      ],
    },
    {
      id: "g4-blends",
      badge: "필수 2",
      soundLabel: "bl · cl · st · br",
      titleKo: "자음 이어 읽기",
      group: "blend",
      words: [
        ["blue", "bl"],
        ["black", "bl"],
        ["block", "bl"],
        ["blow", "bl"],
        ["clock", "cl"],
        ["clean", "cl"],
        ["class", "cl"],
        ["cloud", "cl"],
        ["star", "st"],
        ["stand", "st"],
        ["stop", "st"],
        ["story", "st"],
        ["bread", "br"],
        ["brown", "br"],
        ["brush", "br"],
        ["brother", "br"],
      ],
    },
    {
      id: "g4-digraphs",
      badge: "필수 3",
      soundLabel: "sh · ch · th · wh",
      titleKo: "두 글자 자음",
      group: "digraph",
      words: [
        ["ship", "sh"],
        ["wash", "sh"],
        ["shoe", "sh"],
        ["shark", "sh"],
        ["chair", "ch"],
        ["lunch", "ch"],
        ["cheese", "ch"],
        ["chicken", "ch"],
        ["three", "th"],
        ["thank", "th"],
        ["think", "th"],
        ["bath", "th"],
        ["what", "wh"],
        ["white", "wh"],
        ["where", "wh"],
        ["whale", "wh"],
      ],
    },
    {
      id: "g4-vowel-teams",
      badge: "필수 4",
      soundLabel: "ai · ee · oa · oo",
      titleKo: "모음 짝꿍",
      group: "vowel-team",
      words: [
        ["rain", "ai"],
        ["train", "ai"],
        ["paint", "ai"],
        ["tail", "ai"],
        ["tree", "ee"],
        ["green", "ee"],
        ["sleep", "ee"],
        ["bee", "ee"],
        ["boat", "oa"],
        ["coat", "oa"],
        ["soap", "oa"],
        ["goal", "oa"],
        ["moon", "oo"],
        ["zoo", "oo"],
        ["school", "oo"],
        ["boot", "oo"],
      ],
    },
    {
      id: "g4-r-vowels",
      badge: "필수 5",
      soundLabel: "ar · er · or",
      titleKo: "r과 만난 모음",
      group: "r-vowel",
      words: [
        ["star", "ar"],
        ["park", "ar"],
        ["car", "ar"],
        ["card", "ar"],
        ["sister", "er"],
        ["teacher", "er"],
        ["water", "er"],
        ["butter", "er"],
        ["short", "or"],
        ["sport", "or"],
        ["morning", "or"],
        ["airport", "or"],
      ],
    },
  ],
  5: [
    {
      id: "g5-blends",
      badge: "필수 1",
      soundLabel: "fr · gr · dr · sp · st",
      titleKo: "자음 블렌드",
      group: "blend",
      words: [
        ["from", "fr"],
        ["friend", "fr"],
        ["frog", "fr"],
        ["fruit", "fr"],
        ["green", "gr"],
        ["grape", "gr"],
        ["great", "gr"],
        ["grass", "gr"],
        ["drink", "dr"],
        ["drum", "dr"],
        ["dress", "dr"],
        ["draw", "dr"],
        ["spoon", "sp"],
        ["sport", "sp"],
        ["spring", "sp"],
        ["space", "sp"],
        ["story", "st"],
        ["star", "st"],
        ["study", "st"],
        ["station", "st"],
      ],
    },
    {
      id: "g5-end-digraphs",
      badge: "필수 2",
      soundLabel: "ck · ng · nk · ph",
      titleKo: "끝소리 & 자음 짝꿍",
      group: "digraph",
      words: [
        ["backpack", "ck"],
        ["sock", "ck"],
        ["clock", "ck"],
        ["duck", "ck"],
        ["song", "ng"],
        ["long", "ng"],
        ["king", "ng"],
        ["sing", "ng"],
        ["pink", "nk"],
        ["think", "nk"],
        ["drink", "nk"],
        ["bank", "nk"],
        ["phone", "ph"],
        ["photo", "ph"],
        ["elephant", "ph"],
        ["alphabet", "ph"],
      ],
    },
    {
      id: "g5-vowels",
      badge: "필수 3",
      soundLabel: "i_e · ow · ea · all",
      titleKo: "장모음 & 이중모음",
      group: "vowel-team",
      words: [
        ["time", "i_e"],
        ["nice", "i_e"],
        ["bike", "i_e"],
        ["five", "i_e"],
        ["yellow", "ow"],
        ["window", "ow"],
        ["slow", "ow"],
        ["grow", "ow"],
        ["beach", "ea"],
        ["read", "ea"],
        ["eat", "ea"],
        ["bean", "ea"],
        ["small", "all"],
        ["tall", "all"],
        ["ball", "all"],
        ["fall", "all"],
      ],
    },
    {
      id: "g5-silent",
      badge: "필수 4",
      soundLabel: "kn · wr · ght",
      titleKo: "숨은 글자 묵음",
      group: "silent",
      words: [
        ["knee", "kn"],
        ["know", "kn"],
        ["knife", "kn"],
        ["knight", "kn"],
        ["write", "wr"],
        ["wrong", "wr"],
        ["writer", "wr"],
        ["wrote", "wr"],
        ["light", "ght"],
        ["night", "ght"],
        ["right", "ght"],
        ["eight", "ght"],
      ],
    },
    {
      id: "g5-endings",
      badge: "필수 5",
      soundLabel: "-tion · -ture · -er",
      titleKo: "단어 끝 조각",
      group: "ending",
      words: [
        ["station", "tion"],
        ["vacation", "tion"],
        ["question", "tion"],
        ["tradition", "tion"],
        ["picture", "ture"],
        ["future", "ture"],
        ["nature", "ture"],
        ["culture", "ture"],
        ["farmer", "er"],
        ["winter", "er"],
        ["river", "er"],
        ["baker", "er"],
      ],
    },
  ],
  6: [
    {
      id: "g6-silent",
      badge: "필수 1",
      soundLabel: "kn · wr · ght · ph",
      titleKo: "묵음 & 특수 철자",
      group: "silent",
      words: [
        ["know", "kn"],
        ["knee", "kn"],
        ["knife", "kn"],
        ["knight", "kn"],
        ["write", "wr"],
        ["wrong", "wr"],
        ["wrote", "wr"],
        ["writer", "wr"],
        ["bright", "ght"],
        ["night", "ght"],
        ["light", "ght"],
        ["right", "ght"],
        ["elephant", "ph"],
        ["phone", "ph"],
        ["photo", "ph"],
        ["telephone", "ph"],
      ],
    },
    {
      id: "g6-vowel-teams",
      badge: "필수 2",
      soundLabel: "ee · ea · oa · ou · ow",
      titleKo: "모음 짝꿍",
      group: "vowel-team",
      words: [
        ["sleep", "ee"],
        ["green", "ee"],
        ["tree", "ee"],
        ["meet", "ee"],
        ["clean", "ea"],
        ["beach", "ea"],
        ["read", "ea"],
        ["cheap", "ea"],
        ["coat", "oa"],
        ["boat", "oa"],
        ["soap", "oa"],
        ["goal", "oa"],
        ["house", "ou"],
        ["cloud", "ou"],
        ["mouse", "ou"],
        ["mouth", "ou"],
        ["window", "ow"],
        ["yellow", "ow"],
        ["show", "ow"],
        ["throw", "ow"],
      ],
    },
    {
      id: "g6-prefixes",
      badge: "앞 조각",
      soundLabel: "un- · re- · dis-",
      titleKo: "접두사 만들기",
      group: "affix",
      words: [
        ["unhappy", "un"],
        ["unkind", "un"],
        ["unlock", "un"],
        ["unbelievable", "un"],
        ["replay", "re"],
        ["reuse", "re"],
        ["rewrite", "re"],
        ["recycle", "re"],
        ["dislike", "dis"],
        ["disagree", "dis"],
        ["disappear", "dis"],
      ],
    },
    {
      id: "g6-suffixes",
      badge: "뒤 조각",
      soundLabel: "-er · -ful · -less",
      titleKo: "접미사 만들기",
      group: "affix",
      words: [
        ["teacher", "er"],
        ["singer", "er"],
        ["player", "er"],
        ["painter", "er"],
        ["helpful", "ful"],
        ["careful", "ful"],
        ["colorful", "ful"],
        ["grateful", "ful"],
        ["careless", "less"],
        ["endless", "less"],
        ["hopeless", "less"],
      ],
    },
    {
      id: "g6-digraphs",
      badge: "자음 짝꿍",
      soundLabel: "sh · ch · th · wh · ng",
      titleKo: "자음 짝꿍 & 받침",
      group: "digraph",
      words: [
        ["shirt", "sh"],
        ["show", "sh"],
        ["ship", "sh"],
        ["shark", "sh"],
        ["watch", "ch"],
        ["chair", "ch"],
        ["catch", "ch"],
        ["cheese", "ch"],
        ["think", "th"],
        ["earth", "th"],
        ["three", "th"],
        ["thank", "th"],
        ["when", "wh"],
        ["what", "wh"],
        ["where", "wh"],
        ["whale", "wh"],
        ["spring", "ng"],
        ["strong", "ng"],
        ["song", "ng"],
        ["king", "ng"],
      ],
    },
  ],
};

/** Guaranteed 3+ practice words per phonics tile so textbook lessons also always offer 3+ distinct words per sound. */
const SOUND_WORD_SUPPLEMENTS: Record<string, string[]> = {
  a: ["cat", "bag", "hat", "happy"],
  b: ["bag", "bus", "bed", "book", "ball"],
  c: ["cat", "cup", "cake", "car"],
  d: ["dog", "desk", "duck", "dad"],
  e: ["bed", "red", "pen", "ten"],
  h: ["hat", "happy", "hand", "house"],
  i: ["big", "pig", "six", "sit"],
  k: ["key", "king", "kite", "kick"],
  m: ["milk", "monkey", "mom", "map"],
  o: ["box", "hot", "dog", "fox"],
  p: ["pig", "pen", "pizza", "panda"],
  r: ["rabbit", "red", "read", "river"],
  s: ["sun", "sit", "salad", "six"],
  t: ["ten", "tiger", "table", "tomato"],
  u: ["bus", "cup", "sun", "bug"],
  y: ["happy", "sunny", "cloudy", "hungry"],
  a_e: ["cake", "make", "name", "game"],
  i_e: ["bike", "kite", "five", "hike"],
  o_e: ["home", "nose", "close", "drone"],
  u_e: ["cute", "june", "use"],
  sh: ["ship", "fish", "brush", "shoe", "shark"],
  ch: ["chair", "chicken", "cheese", "catch", "lunch"],
  th: ["three", "thank", "think", "bath", "math"],
  wh: ["what", "when", "where", "white", "whale"],
  ph: ["phone", "photo", "elephant", "alphabet"],
  ck: ["backpack", "sock", "clock", "duck", "kick"],
  ng: ["sing", "song", "long", "king", "spring"],
  nk: ["pink", "think", "drink", "bank"],
  nt: ["tent", "want", "plant", "ant"],
  nd: ["hand", "sand", "wind", "friend", "band"],
  bl: ["blue", "black", "block", "blow"],
  br: ["bread", "brown", "brush", "brother"],
  cl: ["clock", "clean", "class", "cloud"],
  dr: ["drink", "drum", "dress", "draw"],
  fl: ["floor", "flower", "fly", "flag"],
  fr: ["from", "friend", "frog", "fruit"],
  gl: ["glove", "glasses", "glue", "glad"],
  gr: ["green", "grape", "great", "grass"],
  pl: ["play", "please", "plant", "plan"],
  sk: ["skate", "ski", "sky", "skirt"],
  sp: ["spoon", "sport", "spring", "space"],
  st: ["star", "stand", "stop", "story", "study"],
  sw: ["swim", "sweet", "sweater"],
  tr: ["train", "tree", "trip", "true"],
  tw: ["twelve", "twenty", "twice"],
  ai: ["rain", "train", "paint", "tail"],
  ay: ["day", "play", "say", "stay", "today"],
  ee: ["tree", "green", "sleep", "bee", "meet"],
  ea: ["beach", "read", "eat", "clean", "bean"],
  oa: ["boat", "coat", "soap", "goal"],
  oo: ["moon", "zoo", "school", "boot", "book"],
  ou: ["house", "cloud", "mouse", "mouth"],
  ow: ["yellow", "window", "slow", "show", "grow"],
  ue: ["blue", "glue", "true"],
  ar: ["star", "park", "car", "card"],
  er: ["sister", "teacher", "water", "butter", "farmer"],
  or: ["short", "sport", "morning", "airport"],
  all: ["small", "tall", "ball", "fall"],
  ght: ["light", "night", "right", "bright", "eight"],
  ing: ["sing", "king", "ring", "spring"],
  ong: ["long", "song", "strong", "wrong"],
  kn: ["knee", "know", "knife", "knight"],
  wr: ["write", "wrong", "writer", "wrote"],
  tion: ["station", "vacation", "question", "tradition"],
  ture: ["picture", "future", "nature", "culture"],
  ad: ["dad", "sad", "bad", "glad"],
  at: ["cat", "hat", "bat", "mat"],
  ed: ["bed", "red", "fed"],
  en: ["pen", "hen", "ten", "men"],
  ig: ["pig", "big", "fig", "dig"],
  ot: ["hot", "pot", "not", "dot"],
  ox: ["box", "fox", "lunchbox"],
  ug: ["bug", "hug", "mug", "rug"],
  un: ["sun", "run", "fun", "bun"],
  ake: ["cake", "make", "lake", "bake"],
  ame: ["name", "game", "same"],
  ike: ["bike", "like", "hike"],
  ine: ["nine", "fine", "line", "mine"],
  ist: ["artist", "pianist", "scientist"],
  ook: ["book", "cook", "look"],
  old: ["old", "cold", "hold", "gold"],
  day: ["day", "today", "monday", "friday"],
  re: ["replay", "reuse", "rewrite", "recycle"],
  dis: ["dislike", "disagree", "disappear"],
  ful: ["helpful", "careful", "colorful", "grateful"],
  less: ["careless", "endless", "hopeless"],
};

function buildItemForWordTile(
  id: string,
  word: string,
  tile: string,
  focusId: string,
  focusLabel: string,
  overrideGroup?: DistractorGroup
): SoundPopItem | null {
  const lower = word.toLowerCase();
  if (tile.includes("_e")) {
    const vowel = tile[0];
    const re = new RegExp(`(${vowel})([bcdfghjklmnpqrstvwxyz])(e)\\b`, "i");
    const m = lower.match(re);
    if (!m || m.index === undefined) return null;
    return buildItemFromRange(
      id,
      word,
      [
        [m.index, m.index + 1],
        [m.index + 2, m.index + 3],
      ],
      focusId,
      focusLabel,
      "magic-e"
    );
  }
  const group = overrideGroup ?? classifyDistractorGroup(tile, false);
  const preferEnd =
    group === "rime" ||
    group === "ending" ||
    tile === "y" ||
    (["er", "ful", "less", "ng", "nk", "ck", "ght", "sh", "nt", "nd", "ing", "ong"].includes(tile) &&
      lower.endsWith(tile));
  const idx = preferEnd ? lower.lastIndexOf(tile) : lower.indexOf(tile);
  if (idx === -1) return null;
  return buildItemFromRange(
    id,
    word,
    [[idx, idx + tile.length]],
    focusId,
    focusLabel,
    group
  );
}

/** Ensures every individual phonics target tile inside a focus option has at least 3 distinct practice words. */
function ensureMinThreeWordsPerSound(
  items: SoundPopItem[],
  focusId: string,
  focusLabel: string
): SoundPopItem[] {
  const out = [...items];
  const byTile = new Map<string, Set<string>>();

  for (const item of out) {
    const tile = item.targetTile.toLowerCase();
    if (!byTile.has(tile)) byTile.set(tile, new Set());
    byTile.get(tile)!.add(item.word.toLowerCase());
  }

  for (const [tile, existingWords] of byTile.entries()) {
    const bank = SOUND_WORD_SUPPLEMENTS[tile] ?? [];
    const targetCount = Math.min(4, Math.max(3, bank.length));
    if (existingWords.size >= targetCount) continue;
    for (const candidate of bank) {
      if (existingWords.size >= targetCount) break;
      const key = candidate.toLowerCase();
      if (existingWords.has(key)) continue;
      const built = buildItemForWordTile(
        `${focusId}-sup-${tile}-${key}`,
        candidate,
        tile,
        focusId,
        focusLabel
      );
      if (built) {
        existingWords.add(key);
        out.push(built);
      }
    }
  }

  return out;
}

function buildCuratedOptions(grade: Grade): SoundPopFocusOption[] {
  return CURATED_PACKS_BY_GRADE[grade].map((seed) => {
    const items: SoundPopItem[] = [];
    for (const [word, tile] of seed.words) {
      const item = buildItemForWordTile(
        `${seed.id}-${word.toLowerCase()}-${tile}`,
        word,
        tile,
        seed.id,
        seed.soundLabel,
        tile.includes("_e") ? "magic-e" : undefined
      );
      if (item) items.push(item);
    }
    return {
      id: seed.id,
      badge: seed.badge,
      soundLabel: seed.soundLabel,
      titleKo: seed.titleKo,
      sourceKind: "curriculum",
      items: ensureMinThreeWordsPerSound(items, seed.id, seed.soundLabel),
    };
  });
}

function buildTextbookOptions(
  grade: Grade,
  publisherId: PublisherId | "all"
): SoundPopFocusOption[] {
  const normPub = normalizePublisherForGrade(grade, publisherId);
  if (normPub === "all" || grade === 3) return [];

  // Grade 4 Cheonjae (Lee) uses GRADE4_SOUND_WORLDS
  if (grade === 4 && normPub === "cheonjae-lee") {
    return GRADE4_SOUND_WORLDS.map((sw, idx) => {
      const focusId = `tb-g4-lee-${sw.id}`;
      const soundLabel = sw.phonics.split("(")[0].trim();
      const items: SoundPopItem[] = [];
      for (const matched of getPhonicsLessonWords(sw.sampleWords, sw.phonics)) {
        const built = buildItemFromRange(
          `${focusId}-${matched.word.toLowerCase()}`,
          matched.word,
          matched.highlights,
          focusId,
          soundLabel
        );
        if (built) items.push(built);
      }
      return {
        id: focusId,
        badge: `S${idx + 1}`,
        soundLabel,
        titleKo: sw.unit,
        lessonNo: idx + 1,
        sourceKind: "textbook" as const,
        items: ensureMinThreeWordsPerSound(items, focusId, soundLabel),
      };
    }).filter((opt) => opt.items.length > 0);
  }

  const rawLessons =
    grade === 6
      ? getGrade6PublisherLessons(normPub)
      : grade === 5
      ? getGrade5PublisherLessons(normPub)
      : getGrade4PublisherLessons(normPub);

  const out: SoundPopFocusOption[] = [];
  for (const lesson of rawLessons) {
    const phonicsTag = "phonics" in lesson ? lesson.phonics : undefined;
    if (!phonicsTag) continue;
    const focusId = `tb-g${grade}-${normPub}-l${lesson.lesson}`;
    const cleanLabel = phonicsTag
      .replace(/\([^)]*\)/g, "")
      .replace(/^Review\s+/i, "")
      .trim();
    const items: SoundPopItem[] = [];
    for (const matched of getPhonicsLessonWords(lesson.keyWords, phonicsTag)) {
      const built = buildItemFromRange(
        `${focusId}-${matched.word.toLowerCase()}`,
        matched.word,
        matched.highlights,
        focusId,
        cleanLabel
      );
      if (built) items.push(built);
    }
    if (items.length > 0) {
      out.push({
        id: focusId,
        badge: lesson.lesson === 0 ? "Hello" : `L${lesson.lesson}`,
        soundLabel: cleanLabel,
        titleKo: lesson.title,
        lessonNo: lesson.lesson,
        sourceKind: "textbook",
        items: ensureMinThreeWordsPerSound(items, focusId, cleanLabel),
      });
    }
  }
  return out;
}

/** Returns selectable Sound Pop phonics focus options for the active grade & textbook. */
export function getSoundPopFocusOptions(
  grade: Grade,
  selectedPublisher: PublisherId | "all"
): SoundPopFocusOption[] {
  const textbookOpts = buildTextbookOptions(grade, selectedPublisher);
  const curatedOpts = buildCuratedOptions(grade);

  if (textbookOpts.length >= 4) return textbookOpts;
  if (textbookOpts.length > 0) return [...textbookOpts, ...curatedOpts];
  return curatedOpts;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds a balanced Sound Pop round using round-robin sampling across every selected
 * individual sound first (guaranteeing each selected sound appears before any sound repeats),
 * while avoiding back-to-back identical words if a round wraps around a small pool.
 */
export function buildSoundPopRound(
  options: SoundPopFocusOption[],
  selectedFocusIds: string[],
  count = 15
): SoundPopItem[] {
  const activeOpts =
    selectedFocusIds.length === 0
      ? options
      : options.filter((o) => selectedFocusIds.includes(o.id));
  const sourceOpts = activeOpts.length > 0 ? activeOpts : options;

  // Group unique items by individual phonics target sound
  const seen = new Set<string>();
  const bySound = new Map<string, SoundPopItem[]>();
  for (const opt of sourceOpts) {
    for (const item of opt.items) {
      const key = `${item.word.toLowerCase()}::${item.targetTile.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const soundKey = item.targetTile.toLowerCase();
      const list = bySound.get(soundKey);
      if (list) list.push(item);
      else bySound.set(soundKey, [item]);
    }
  }

  if (bySound.size === 0) return [];

  // Initialize shuffled buckets per individual sound
  const buckets = shuffle([...bySound.entries()]).map(([, items]) => ({
    all: items,
    queue: shuffle(items),
    cursor: 0,
  }));

  const out: SoundPopItem[] = [];
  let passIdx = 0;

  while (out.length < count) {
    // Re-shuffle sound bucket order each full pass for organic variety while staying strictly balanced
    const passOrder = passIdx === 0 ? buckets : shuffle(buckets);
    passIdx++;

    for (const bucket of passOrder) {
      if (out.length >= count) break;
      if (bucket.cursor >= bucket.queue.length) {
        bucket.queue = shuffle(bucket.all);
        bucket.cursor = 0;
      }

      const lastWord = out[out.length - 1]?.word.toLowerCase();
      // Avoid immediate back-to-back identical word if this bucket has another choice left
      if (
        lastWord &&
        bucket.queue[bucket.cursor].word.toLowerCase() === lastWord &&
        bucket.queue.length > 1
      ) {
        const altIdx = bucket.queue.findIndex(
          (item, idx) => idx > bucket.cursor && item.word.toLowerCase() !== lastWord
        );
        if (altIdx !== -1) {
          [bucket.queue[bucket.cursor], bucket.queue[altIdx]] = [
            bucket.queue[altIdx],
            bucket.queue[bucket.cursor],
          ];
        }
      }

      const base = bucket.queue[bucket.cursor++];
      out.push({ ...base, id: `${base.id}-q${out.length}` });
    }
  }

  return out;
}

/** Returns 4 distinct tile choices (1 correct + 3 smart distractors from the same group/grade). */
export function buildSoundPopChoices(
  item: SoundPopItem,
  grade: Grade,
  allOptions: SoundPopFocusOption[]
): string[] {
  const target = item.targetTile.toLowerCase();
  const choices = new Set<string>([target]);

  // 1. Same distractor group pool first
  const groupPool = shuffle(
    DISTRACTOR_POOLS[item.distractorGroup].filter((t) => t !== target)
  );
  for (const t of groupPool) {
    if (choices.size >= 4) break;
    choices.add(t);
  }

  // 2. Fallback: other tiles from the active grade's focus options
  if (choices.size < 4) {
    const gradeTiles = new Set<string>();
    for (const opt of allOptions) {
      for (const it of opt.items) {
        const tl = it.targetTile.toLowerCase();
        if (tl !== target) gradeTiles.add(tl);
      }
    }
    for (const t of shuffle([...gradeTiles])) {
      if (choices.size >= 4) break;
      choices.add(t);
    }
  }

  // 3. Ultimate fallback by grade
  const fallbackPool =
    grade === 3
      ? ["a", "e", "i", "o", "u", "b", "p", "m", "s"]
      : ["sh", "ch", "th", "bl", "cl", "st", "ee", "oa", "ar", "er"];
  for (const t of fallbackPool) {
    if (choices.size >= 4) break;
    if (t !== target) choices.add(t);
  }

  return shuffle([...choices]);
}
