import type { Grade, PublisherId } from "@/lib/types";

export type QuickTipKind =
  | "simple"
  | "yes-no-table"
  | "present-continuous-table"
  | "mini-table";

export interface YesNoMirrorRow {
  questionType: string;
  example: string;
  yesAnswer: string;
  yesPron: string;
  yesMeaning: string;
  noAnswer: string;
  noPron: string;
  noMeaning: string;
}

export interface ContractionPair {
  full: string;
  short: string;
}

export interface QaFlipRow {
  question: string;
  answer: string;
  meaningKo: string;
}

export interface MiniTableRow {
  col1: string;
  col2: string;
  col3?: string;
}

export interface LessonQuickTip {
  id: string;
  grade: 3 | 4 | 5 | 6;
  titleKo: string;
  badgeEn?: string;
  kind: QuickTipKind;
  lines: string[];
  example?: string;
  yesNoRows?: YesNoMirrorRow[];
  contractions?: ContractionPair[];
  qaRows?: QaFlipRow[];
  tableHeaders?: string[];
  tableRows?: MiniTableRow[];
  extraNotesByLesson?: {
    publisherId: PublisherId;
    lesson: number;
    note: string;
  }[];
  resolvedExtraNote?: string;
  matches: Partial<Record<PublisherId, number[]>>;
}

export const LESSON_QUICK_TIPS: LessonQuickTip[] = [
  // ── Grade 3 (5 tips) ─────────────────────────────────────────────────────
  {
    id: "g3-contractions",
    grade: 3,
    titleKo: "줄임말 (What's / It's)",
    kind: "simple",
    lines: ["What's는 What is, It's는 It is를 줄여 쓴 말이에요."],
    example: "What's = What is · It's = It is",
    matches: {
      mirae: [3],
      "cheonjae-kim": [2, 7],
      iscream: [2],
      "ybm-choi": [2],
      donga: [2],
      "ybm-kim": [3],
      "cheonjae-ham": [3],
      "cheonjae-lee": [2],
    },
  },
  {
    id: "g3-articles",
    grade: 3,
    titleKo: "a / an / the 구분하기",
    kind: "simple",
    lines: [
      "a는 자음 소리 앞, an은 모음 소리 앞, the는 이미 아는 정해진 그것 앞에 써요.",
    ],
    example: "a ruler · an apple · the pencil",
    matches: {
      "cheonjae-kim": [8],
      iscream: [8],
      "ybm-choi": [7],
      donga: [7],
      "ybm-kim": [8],
      "cheonjae-ham": [6],
      "cheonjae-lee": [7],
    },
  },
  {
    id: "g3-yes-no-mirror",
    grade: 3,
    titleKo: "Yes / No 질문·대답 짝꿍 표",
    kind: "yes-no-table",
    lines: [
      "질문 맨 앞 단어(Do / Can / Is / Are)를 거울처럼 그대로 대답에 써요!",
    ],
    yesNoRows: [
      {
        questionType: "Do you ~?",
        example: "Do you like apples?",
        yesAnswer: "Yes, I do.",
        yesPron: "예스, 아이 두.",
        yesMeaning: "응, 좋아해.",
        noAnswer: "No, I don't.",
        noPron: "노, 아이 돈트.",
        noMeaning: "아니, 안 좋아해.",
      },
      {
        questionType: "Can you ~?",
        example: "Can you swim?",
        yesAnswer: "Yes, I can.",
        yesPron: "예스, 아이 캔.",
        yesMeaning: "응, 할 수 있어.",
        noAnswer: "No, I can't.",
        noPron: "노, 아이 캔트.",
        noMeaning: "아니, 못 해.",
      },
      {
        questionType: "Is it ~?",
        example: "Is it a cat?",
        yesAnswer: "Yes, it is.",
        yesPron: "예스, 잇 이즈.",
        yesMeaning: "응, 맞아.",
        noAnswer: "No, it isn't.",
        noPron: "노, 잇 이즌트.",
        noMeaning: "아니, 아니야.",
      },
      {
        questionType: "Are you ~?",
        example: "Are you happy?",
        yesAnswer: "Yes, I am.",
        yesPron: "예스, 아이 앰.",
        yesMeaning: "응, 맞아.",
        noAnswer: "No, I'm not.",
        noPron: "노, 아임 낫.",
        noMeaning: "아니, 아니야.",
      },
    ],
    matches: {
      mirae: [5, 7, 8],
      "cheonjae-kim": [7, 8, 9],
      iscream: [4, 7, 8, 11],
      "ybm-choi": [5, 6],
      donga: [7, 8],
      "ybm-kim": [6, 8, 9],
      "cheonjae-ham": [6, 10],
      "cheonjae-lee": [4, 6, 7, 8],
    },
  },
  {
    id: "g3-plurals",
    grade: 3,
    titleKo: "여러 개 말하기 (-s)",
    kind: "simple",
    lines: ["2개 이상이면 단어 끝에 -s를 붙여요."],
    example: "one dog → three dogs",
    matches: {
      mirae: [6],
      "cheonjae-kim": [4],
      iscream: [5],
      "ybm-choi": [4],
      donga: [4],
      "ybm-kim": [5],
      "cheonjae-ham": [5],
      "cheonjae-lee": [5],
    },
  },
  {
    id: "g3-he-she",
    grade: 3,
    titleKo: "He's vs. She's",
    kind: "simple",
    lines: ["남자는 He's, 여자는 She's로 구분해서 말해요."],
    example: "He's my dad. / She's my mom.",
    matches: {
      "cheonjae-kim": [10],
      iscream: [9],
      donga: [10],
      "ybm-kim": [10],
      "cheonjae-ham": [11],
      "cheonjae-lee": [10],
    },
  },

  // ── Grade 4 (8 tips) ─────────────────────────────────────────────────────
  {
    id: "g4-telling-time",
    grade: 4,
    titleKo: "시각 읽기",
    kind: "simple",
    lines: [
      "콜론(:) 기준 왼쪽·오른쪽 숫자를 순서대로 읽고, 정각(:00)만 o'clock을 붙여요.",
      "분이 01~09일 때는 0을 'oh(오)'라고 읽어요! (oh one ~ oh nine)",
    ],
    example: "8:00 → eight o'clock · 8:05 → eight oh five · 3:09 → three oh nine",
    matches: {
      "ybm-kim": [7],
      donga: [6],
      iscream: [8],
      "ybm-choi": [3],
      "cheonjae-kim": [5],
      mirae: [7],
      "cheonjae-lee": [6],
      "cheonjae-ham": [10],
    },
  },
  {
    id: "g4-prices",
    grade: 4,
    titleKo: "가격 & 큰 숫자 읽기",
    kind: "simple",
    lines: [
      "쉼표(,)를 thousand처럼 읽고, 단수(It's) / 복수(They're)를 맞춰요.",
    ],
    example: "2,000 → two thousand · It's / They're",
    matches: {
      "ybm-kim": [10],
      donga: [11],
      iscream: [11],
      "ybm-choi": [9],
      "cheonjae-kim": [8],
      mirae: [8],
      "cheonjae-lee": [11],
      "cheonjae-ham": [8],
    },
  },
  {
    id: "g4-present-continuous",
    grade: 4,
    titleKo: "현재진행형 & 줄임말 (am / is / are)",
    kind: "present-continuous-table",
    lines: [
      "지금 하고 있는 일은 am / is / are + ~ing! 주어에 맞춰 줄임말과 대답을 바꿔요.",
    ],
    contractions: [
      { full: "I am", short: "I'm" },
      { full: "he is", short: "he's" },
      { full: "she is", short: "she's" },
      { full: "they are", short: "they're" },
    ],
    qaRows: [
      {
        question: "What are you ~ing?",
        answer: "I'm ~ing",
        meaningKo: "너는 ~하고 있니? → 나는 ~하고 있어",
      },
      {
        question: "What is he ~ing?",
        answer: "He's ~ing",
        meaningKo: "그는 ~하고 있니? → 그는 ~하고 있어",
      },
      {
        question: "What is she ~ing?",
        answer: "She's ~ing",
        meaningKo: "그녀는 ~하고 있니? → 그녀는 ~하고 있어",
      },
      {
        question: "What are they ~ing?",
        answer: "They're ~ing",
        meaningKo: "그들은 ~하고 있니? → 그들은 ~하고 있어",
      },
    ],
    matches: {
      "ybm-kim": [6],
      donga: [8],
      iscream: [9],
      "ybm-choi": [11],
      "cheonjae-kim": [11],
      mirae: [6],
      "cheonjae-lee": [10],
      "cheonjae-ham": [11],
    },
  },
  {
    id: "g4-location-prepositions",
    grade: 4,
    titleKo: "위치 표현 (in / on / under / next to)",
    kind: "simple",
    lines: ["in(안), on(위), under(아래), next to(옆)를 위치 그림으로 기억해요."],
    example: "📦 in(안) · ⬆️ on(위) · ⬇️ under(아래) · ➡️ next to(옆)",
    matches: {
      "ybm-kim": [5],
      donga: [3],
      iscream: [5],
      "ybm-choi": [10],
      "cheonjae-kim": [4],
      mirae: [9],
      "cheonjae-lee": [7],
      "cheonjae-ham": [6],
    },
  },
  {
    id: "g4-days-of-week",
    grade: 4,
    titleKo: "요일 쓰기 (대문자)",
    kind: "simple",
    lines: ["요일은 항상 대문자로 시작해요."],
    example: "Friday · Sunday",
    matches: {
      "ybm-kim": [9],
      donga: [9],
      iscream: [7],
      "ybm-choi": [7],
      "cheonjae-kim": [9],
      mirae: [11],
      "cheonjae-lee": [8],
      "cheonjae-ham": [7],
    },
  },
  {
    id: "g4-he-she-intro",
    grade: 4,
    titleKo: "He / She & This is...",
    kind: "simple",
    lines: ["소개할 때는 This is...를 쓰고, 성별에 맞춰 He / She를 선택해요."],
    example: "This is my friend. He's / She's tall.",
    matches: {
      "ybm-kim": [2],
      iscream: [2],
      "ybm-choi": [2],
      mirae: [2, 3],
      "cheonjae-lee": [2],
    },
  },
  {
    id: "g4-jobs-articles",
    grade: 4,
    titleKo: "직업과 관사 (a / an)",
    kind: "simple",
    lines: ["직업 단수 앞에는 a / an을 빠뜨리지 않아요."],
    example: "a doctor · an actor",
    matches: {
      donga: [10],
      iscream: [12],
      "cheonjae-kim": [7],
    },
  },
  {
    id: "g4-is-this-answer",
    grade: 4,
    titleKo: "Is this...? → Yes, it is.",
    kind: "simple",
    lines: ["this로 물어도 대답은 it으로 받아요."],
    example: "Is this your watch? → Yes, it is. / No, it isn't.",
    matches: {
      "ybm-kim": [7],
      donga: [6],
      iscream: [4],
      "ybm-choi": [6],
      "cheonjae-kim": [5],
      mirae: [10],
      "cheonjae-lee": [9],
      "cheonjae-ham": [9],
    },
  },

  // ── Grade 5 (7 tips) ─────────────────────────────────────────────────────
  {
    id: "g5-prices-comma",
    grade: 5,
    titleKo: "가격 읽기 & 쉼표 = thousand",
    kind: "simple",
    lines: [
      "쉼표 앞 숫자 + thousand로 읽고, 복수 의류(바지·신발 등)는 They're로 말해요.",
    ],
    example: "30,000 → thirty thousand · They're 30,000 won.",
    matches: {
      "cheonjae-ham": [9],
      "cheonjae-lee": [8],
      donga: [8],
      iscream: [9],
      visang: [9],
      "ybm-choi": [10],
    },
  },
  {
    id: "g5-time-at",
    grade: 5,
    titleKo: "시각 말하기 + at",
    kind: "simple",
    lines: [
      "시각 앞에는 at을 붙이고, 숫자는 콜론(:) 기준 순서대로 읽어요.",
      "분이 01~09일 때는 0을 'oh(오)'라고 읽어요! (oh one ~ oh nine)",
    ],
    example: "at 7:30 · 8:05 → eight oh five · 3:09 → three oh nine",
    matches: {
      "cheonjae-ham": [10],
      "cheonjae-kim": [6],
      "cheonjae-lee": [4],
      donga: [3],
      iscream: [5],
      mirae: [10],
      visang: [8],
      "ybm-choi": [4],
      "ybm-kim": [4],
    },
  },
  {
    id: "g5-directions",
    grade: 5,
    titleKo: "길 안내 표현",
    kind: "simple",
    lines: [
      "turn left/right(돌기) vs. on your left/right(위치), 바로 옆은 next to를 써요.",
    ],
    example: "turn left(돌기) · on your left(위치) · next to(옆)",
    matches: {
      "cheonjae-kim": [10],
      "cheonjae-lee": [11],
      donga: [11],
      iscream: [10],
      mirae: [11],
      visang: [11],
      "ybm-choi": [9],
      "ybm-kim": [11],
    },
  },
  {
    id: "g5-past-irregulars",
    grade: 5,
    titleKo: "과거형 불규칙 변화 & did",
    kind: "simple",
    lines: [
      "불규칙 과거형을 짝으로 익히고, 질문에 did가 있으면 동사는 원형을 써요.",
    ],
    example:
      "go→went · swim→swam · ride→rode · eat→ate · buy→bought · see→saw",
    matches: {
      "cheonjae-ham": [7],
      "cheonjae-kim": [7],
      "cheonjae-lee": [7],
      donga: [7],
      iscream: [7],
      mirae: [7],
      visang: [7],
      "ybm-choi": [7],
      "ybm-kim": [7],
    },
  },
  {
    id: "g5-describing-people",
    grade: 5,
    titleKo: "사람 외모 & 옷차림 묘사",
    kind: "simple",
    lines: [
      "머리 묘사는 [길이 → 모양 → hair] 순서, 옷차림은 wearing으로 말해요.",
    ],
    example: "short curly hair · wearing a yellow jacket",
    matches: {
      "cheonjae-lee": [10],
      donga: [9],
      mirae: [8],
      visang: [4],
      "ybm-choi": [8],
      "ybm-kim": [8],
    },
  },
  {
    id: "g5-ownership",
    grade: 5,
    titleKo: "소유 표현 (Whose & mine)",
    kind: "simple",
    lines: [
      "Whose(누구의) vs. Who's(Who is)를 구분하고, mine 뒤에는 명사를 붙이지 않아요.",
    ],
    example: "Whose pen is this? → It's mine.",
    matches: {
      "cheonjae-ham": [4],
      "cheonjae-kim": [4],
      "cheonjae-lee": [3],
      donga: [2],
      iscream: [4],
      mirae: [3],
      visang: [2],
      "ybm-choi": [5],
      "ybm-kim": [2],
    },
  },
  {
    id: "g5-countries-spelling",
    grade: 5,
    titleKo: "나라·이름 대문자 & 철자 읽기",
    kind: "simple",
    lines: [
      "나라·이름은 첫 글자를 대문자로 쓰고, 철자는 한 글자씩 또박또박 읽어요.",
    ],
    example: "Korea · Canada · S-U-H-O",
    matches: {
      "cheonjae-ham": [1],
      "cheonjae-kim": [1],
      "cheonjae-lee": [1],
      donga: [1],
      iscream: [1],
      mirae: [1],
      visang: [1],
      "ybm-choi": [1],
      "ybm-kim": [1],
    },
  },

  // ── Grade 6 (15 tips) ────────────────────────────────────────────────────
  {
    id: "g6-ordinals-the",
    grade: 6,
    titleKo: "서수 & the (학년 · 층수)",
    kind: "simple",
    lines: [
      "1st(first) · 2nd(second) · 3rd(third)는 -th가 아니에요!",
      "학년·층 앞에는 꼭 the를 붙여요.",
    ],
    example: "in the sixth grade · on the third floor",
    matches: {
      "cheonjae-ham": [1],
      "cheonjae-kim": [1],
      "cheonjae-lee": [1],
      donga: [1],
      iscream: [1],
      mirae: [1],
      visang: [1],
      "ybm-choi": [1],
      "ybm-kim": [1],
    },
  },
  {
    id: "g6-dates-months-on",
    grade: 6,
    titleKo: "날짜 · 달 이름 & on",
    kind: "simple",
    lines: [
      "달 이름은 첫 글자를 대문자로 쓰고(May, October), 날짜 앞엔 on을 붙여요.",
      "끝자리를 보고 -st / -nd / -rd / -th를 결정해요.",
    ],
    example: "It's on May 7th. · 21st · 22nd · 23rd",
    matches: {
      "cheonjae-ham": [3],
      "cheonjae-kim": [3],
      "cheonjae-lee": [2],
      donga: [4],
      iscream: [3],
      mirae: [4],
      visang: [3],
      "ybm-choi": [3],
      "ybm-kim": [4],
    },
  },
  {
    id: "g6-comparatives",
    grade: 6,
    titleKo: "비교급 (-er than)",
    kind: "mini-table",
    lines: ["비교급 뒤에는 꼭 than을 붙여요 (A is faster than B)."],
    tableHeaders: ["규칙", "예시"],
    tableRows: [
      { col1: "+ er", col2: "tall → taller" },
      { col1: "단모음+단자음 → 2번+er", col2: "big → bigger" },
      { col1: "자음+y → ier", col2: "heavy → heavier" },
    ],
    example: "A is faster than B.",
    extraNotesByLesson: [
      {
        publisherId: "ybm-kim",
        lesson: 6,
        note: "mine / yours 뒤에는 명사를 붙이지 않아요! (Your ice cream is bigger than mine.)",
      },
    ],
    matches: {
      "cheonjae-ham": [8],
      "cheonjae-kim": [6],
      "cheonjae-lee": [7],
      donga: [10],
      iscream: [8],
      mirae: [8],
      visang: [5],
      "ybm-choi": [8],
      "ybm-kim": [6],
    },
  },
  {
    id: "g6-going-to",
    grade: 6,
    titleKo: "be going to + 동사원형",
    kind: "simple",
    lines: [
      "be동사(I'm / He's / She's / We're) + going to + 동사원형으로 미래 계획을 말해요.",
      "going to go swimming에서 앞 going to는 '~할 예정이다', 뒤 go는 '가다'예요.",
    ],
    example: "I'm going to bake cookies. · I'm going to go swimming.",
    matches: {
      "cheonjae-ham": [9],
      "cheonjae-kim": [5],
      "cheonjae-lee": [5],
      donga: [9],
      iscream: [6],
      mirae: [12],
      visang: [6],
      "ybm-choi": [6],
      "ybm-kim": [2],
    },
  },
  {
    id: "g6-frequency",
    grade: 6,
    titleKo: "빈도 표현 (once / twice / ~ times a ~)",
    kind: "mini-table",
    lines: ["기간 앞에는 꼭 a를 붙여요 (three times a week)."],
    tableHeaders: ["횟수", "표현", "예시"],
    tableRows: [
      { col1: "1회", col2: "once", col3: "once a day" },
      { col1: "2회", col2: "twice", col3: "twice a week" },
      { col1: "3회~", col2: "3/4 times", col3: "three times a week" },
    ],
    matches: {
      "cheonjae-ham": [10],
      "cheonjae-kim": [8],
      "cheonjae-lee": [6],
      donga: [7],
      iscream: [5],
      mirae: [10],
      visang: [8],
      "ybm-choi": [10],
      "ybm-kim": [5],
    },
  },
  {
    id: "g6-why-because",
    grade: 6,
    titleKo: "Why → Because + 과거형",
    kind: "simple",
    lines: [
      "Because + 주어 + 동사로 답해요.",
      "이미 일어난 일이면 동사를 과거형(won, got, lost, broke)으로 써요!",
    ],
    example: "Because I won the game. · Because I got a black belt.",
    matches: {
      "cheonjae-ham": [4],
      "cheonjae-kim": [11],
      "cheonjae-lee": [9],
      donga: [8],
      iscream: [7],
      visang: [2],
      "ybm-choi": [12],
      "ybm-kim": [10],
    },
  },
  {
    id: "g6-suggestions-table",
    grade: 6,
    titleKo: "제안 · 의무 표현 비교 표",
    kind: "mini-table",
    lines: ["표현 뒤에 동사원형이 오는지, 동사-ing가 오는지 짝지어 기억해요!"],
    tableHeaders: ["표현", "예시"],
    tableRows: [
      { col1: "We should + 동사원형", col2: "save energy" },
      { col1: "How/What about + 동사-ing?", col2: "planting trees" },
      { col1: "Don't forget to + 동사원형", col2: "use a cup" },
    ],
    matches: {
      "cheonjae-kim": [12],
      "cheonjae-lee": [11],
      donga: [5],
      iscream: [12],
      mirae: [11],
      visang: [10],
      "ybm-kim": [3],
    },
  },
  {
    id: "g6-who-past-did",
    grade: 6,
    titleKo: "Who + 과거형 vs. Did you...?",
    kind: "simple",
    lines: [
      "Who가 주어일 땐 did 없이 바로 과거동사를 써요. Did you...? 질문에선 동사원형으로!",
      "주요 불규칙: draw→drew · make→made · build→built · write→wrote · win→won · say→said",
    ],
    example: "Who painted...? → Van Gogh did / painted it.",
    matches: {
      "cheonjae-ham": [12],
      "cheonjae-kim": [10],
      "cheonjae-lee": [8],
      visang: [7],
      "ybm-choi": [5],
      "ybm-kim": [9],
    },
  },
  {
    id: "g6-transit-location",
    grade: 6,
    titleKo: "교통수단 & 위치 전치사",
    kind: "simple",
    lines: [
      "교통수단은 by(by subway/bus/taxi/train), 도보는 on foot! 내릴 때는 get off at.",
      "위치: in front of(앞), behind(뒤), between(사이), next to(옆), near(근처).",
    ],
    example: "by subway · on foot · get off at",
    matches: {
      "cheonjae-ham": [5],
      "cheonjae-kim": [9],
      "cheonjae-lee": [3],
      donga: [11],
      iscream: [9],
      mirae: [7],
      "ybm-choi": [9],
      "ybm-kim": [7],
    },
  },
  {
    id: "g6-opinions",
    grade: 6,
    titleKo: "의견 말하기 (I think...)",
    kind: "simple",
    lines: [
      "반대할 땐 I don't think so. (so 빠뜨리지 않기!).",
      "I think 뒤에 주어+동사를 꼭 포함해요.",
    ],
    example: "I think it's fun. · I think it looks bright.",
    matches: {
      "cheonjae-kim": [7],
      donga: [12],
      mirae: [9],
      visang: [11],
      "ybm-kim": [11],
    },
  },
  {
    id: "g6-jobs-good-at",
    grade: 6,
    titleKo: "직업 & good at ~ing",
    kind: "simple",
    lines: [
      "직업 단수 앞엔 a / an, good at 뒤엔 동사-ing를 써요.",
    ],
    example: "a cook · an astronaut · good at drawing",
    matches: {
      iscream: [2],
      mirae: [2],
      visang: [12],
      "ybm-choi": [2],
      "ybm-kim": [8],
    },
  },
  {
    id: "g6-health-a",
    grade: 6,
    titleKo: "건강 증상 (I have a ...)",
    kind: "simple",
    lines: ["증상 앞에는 꼭 a를 붙여요."],
    example: "a cold · a fever · a headache · a runny nose · a stomachache · a toothache",
    matches: {
      "cheonjae-kim": [2],
      "cheonjae-lee": [4],
      donga: [3],
      mirae: [3],
      visang: [4],
      "ybm-choi": [4],
    },
  },
  {
    id: "g6-food-id-like",
    grade: 6,
    titleKo: "음식 주문 (I'd like)",
    kind: "simple",
    lines: [
      "I'd = I would (I'd like to have... = ~을 먹고/마시고 싶어요).",
      "맛 표현은 It's ~로 말해요.",
    ],
    example: "I'd like to have fruit salad. · It's sweet.",
    matches: {
      donga: [2],
      iscream: [10],
      "ybm-choi": [7],
    },
  },
  {
    id: "g6-describing-people",
    grade: 6,
    titleKo: "외모 & 옷차림 묘사",
    kind: "simple",
    lines: [
      "머리는 길이 → 모양 → hair 순서로 말해요. eyes는 복수라 a가 없어요.",
      "wearing 앞에는 be동사(is)를 꼭 써요.",
    ],
    example: "short curly hair · blue eyes · is wearing",
    matches: {
      "cheonjae-ham": [6],
      "cheonjae-kim": [4],
      iscream: [4],
    },
  },
  {
    id: "g6-prices-comma",
    grade: 6,
    titleKo: "가격 읽기 & 쉼표 = thousand",
    kind: "simple",
    lines: [
      "쉼표 앞 숫자 + thousand로 읽고, 복수(shoes / socks)는 are / They're로 말해요.",
    ],
    example: "10,000 → ten thousand · They're ten thousand won.",
    matches: {
      mirae: [5],
    },
  },
];

export function getQuickTipsForLesson(
  grade: Grade,
  publisherId: PublisherId,
  lessonNo: number
): LessonQuickTip[] {
  if (grade !== 3 && grade !== 4 && grade !== 5 && grade !== 6) return [];
  return LESSON_QUICK_TIPS.filter(
    (tip) =>
      tip.grade === grade &&
      Boolean(tip.matches[publisherId]?.includes(lessonNo))
  ).map((tip) => {
    const extra = tip.extraNotesByLesson?.find(
      (n) => n.publisherId === publisherId && n.lesson === lessonNo
    );
    return extra ? { ...tip, resolvedExtraNote: extra.note } : tip;
  });
}
