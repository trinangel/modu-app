import type { PublisherId, SentencePattern, TextbookLessonMatch } from "@/lib/types";
import { findGrade6Lesson } from "./grade6Textbooks";

function g6Match(
  publisherId: PublisherId,
  lessonOrder: number,
  spokenSentence: string,
  korean: string,
  opts?: {
    isVariant?: boolean;
    isExplicitVariant?: boolean;
    patternFrame?: string;
    defaultSlotId?: string;
  }
): TextbookLessonMatch {
  const lesson = findGrade6Lesson(publisherId, lessonOrder);
  if (!lesson) {
    throw new Error(`Missing Grade 6 lesson ${publisherId} L${lessonOrder}`);
  }
  return {
    publisherId,
    lesson: `L${lessonOrder}`,
    lessonOrder,
    title: lesson.title,
    spokenSentence,
    korean,
    ...(opts?.isVariant ? { isVariant: true } : {}),
    ...(opts?.isExplicitVariant ? { isExplicitVariant: true } : {}),
    ...(opts?.patternFrame ? { patternFrame: opts.patternFrame } : {}),
    ...(opts?.defaultSlotId ? { defaultSlotId: opts.defaultSlotId } : {}),
    grammarFocus: lesson.grammar,
    grammarFocusKo: lesson.grammarKo,
    ...(lesson.phonics ? { phonicsFocus: lesson.phonics } : {}),
  };
}

export const GRADE6_SENTENCE_PATTERNS: SentencePattern[] = [
  // ── 01. Grade, Floors & Ordinals (9 lessons — all 9 publishers L1) ───────
  {
    id: "g6-p1",
    pattern: "What grade are you in? — I'm in the ___ grade.",
    korean: "몇 학년인가요? — 저는 ~학년이에요.",
    grade: 6,
    curriculumCategory: "학년 · 층수 · 서수 표현",
    topicTitleEn: "Grades, Floors & Ordinals",
    grammarFocus: "Ordinals + the (in the sixth grade / on the third floor)",
    grammarFocusKo: "서수(first~sixth) 앞에 the를 붙여 학년과 층수를 말해요.",
    canonicalSentences: [
      "What grade are you in?",
      "I'm in the sixth grade.",
      "It's on the third floor.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
      g6Match("cheonjae-kim", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
      g6Match("cheonjae-lee", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
      g6Match("donga", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
      g6Match("iscream", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
      g6Match("mirae", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
      g6Match("visang", 1, "It's on the sixth floor.", "6층에 있어요.", { defaultSlotId: "sixth", isVariant: true }),
      g6Match("ybm-choi", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
      g6Match("ybm-kim", 1, "I'm in the sixth grade.", "저는 6학년이에요.", { defaultSlotId: "sixth" }),
    ],
    examples: [
      { english: "What grade are you in? — I'm in the sixth grade.", korean: "몇 학년인가요? — 6학년이에요.", emoji: "🎓" },
      { english: "It's on the third floor.", korean: "3층에 있어요.", emoji: "🏫" },
      { english: "How do you spell your name?", korean: "이름 철자가 어떻게 되나요?", emoji: "🔤" },
    ],
    teacherTip: "1st(first), 2nd(second), 3rd(third)는 -th를 붙이지 않아요! 학년·층 앞에는 꼭 the를 붙여요.",
  },

  // ── 02. Dates & Months (9 lessons) ───────────────────────────────────────
  {
    id: "g6-p2",
    pattern: "When is ___? — It's on ___.",
    korean: "~가 언제인가요? — ~월 ~일이에요.",
    grade: 6,
    curriculumCategory: "날짜와 달 묻고 답하기",
    topicTitleEn: "Dates & Months",
    grammarFocus: "When is...? + on + month + ordinal date",
    grammarFocusKo: "날짜 앞에는 전치사 on을 쓰고 달 이름은 첫 글자를 대문자로 써요.",
    canonicalSentences: [
      "When is your birthday?",
      "It's on May 7th.",
      "When is the field trip?",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 3, "It's on May 7th.", "5월 7일이에요.", { defaultSlotId: "may-7th" }),
      g6Match("cheonjae-kim", 3, "It's on March 14th.", "3월 14일이에요.", { defaultSlotId: "march-14th" }),
      g6Match("cheonjae-lee", 2, "It's on April 22nd.", "4월 22일이에요.", { defaultSlotId: "april-22nd" }),
      g6Match("donga", 4, "It's on May 22nd.", "5월 22일이에요.", { defaultSlotId: "may-22nd" }),
      g6Match("iscream", 3, "It's on March 21st.", "3월 21일이에요.", { defaultSlotId: "march-14th" }),
      g6Match("mirae", 4, "It's on May 18th.", "5월 18일이에요.", { defaultSlotId: "may-7th" }),
      g6Match("visang", 3, "It's on October 30th.", "10월 30일이에요.", { defaultSlotId: "october-30th" }),
      g6Match("ybm-choi", 3, "It's on May 12th.", "5월 12일이에요.", { defaultSlotId: "may-7th" }),
      g6Match("ybm-kim", 4, "It's on November 12th.", "11월 12일이에요.", { defaultSlotId: "november-12th" }),
    ],
    examples: [
      { english: "When is your birthday? — It's on May 7th.", korean: "생일이 언제인가요? — 5월 7일이에요.", emoji: "🎂" },
      { english: "When is the field trip? — It's on March 21st.", korean: "현장체험학습이 언제인가요? — 3월 21일이에요.", emoji: "🚌" },
      { english: "I can't wait!", korean: "정말 기대돼요!", emoji: "🤩" },
    ],
    teacherTip: "날짜 앞에는 on! 끝자리에 따라 21st, 22nd, 23rd, 그 외 -th로 읽어요.",
  },

  // ── 03. Comparatives (9 lessons) ─────────────────────────────────────────
  {
    id: "g6-p3",
    pattern: "Which/Who is ___? — It's ___ than ___.",
    korean: "어느 것/누가 더 ~한가요? — ~보다 더 ~해요.",
    grade: 6,
    curriculumCategory: "비교급 표현 (-er than)",
    topicTitleEn: "Comparatives",
    grammarFocus: "Comparative adjectives (-er / doubling / -ier) + than",
    grammarFocusKo: "형용사 비교급 뒤에 than을 붙여 두 대상을 비교해요.",
    canonicalSentences: [
      "Which is faster?",
      "It's taller than the tree.",
      "I'm faster than you.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 8, "It's taller than the tree.", "그것은 나무보다 더 커요.", { defaultSlotId: "taller" }),
      g6Match("cheonjae-kim", 6, "The red car is faster than the blue car.", "빨간 차가 파란 차보다 더 빨라요.", { defaultSlotId: "faster" }),
      g6Match("cheonjae-lee", 7, "Jua is faster than Sora.", "주아가 소라보다 더 빨라요.", { defaultSlotId: "faster" }),
      g6Match("donga", 10, "I'm taller than you.", "내가 너보다 키가 더 커요.", { defaultSlotId: "taller" }),
      g6Match("iscream", 8, "I'm faster than you.", "내가 너보다 더 빨라요.", { defaultSlotId: "faster" }),
      g6Match("mirae", 8, "Kobby is stronger than Pablo.", "코비가 파블로보다 더 힘세.", { defaultSlotId: "stronger" }),
      g6Match("visang", 5, "A basketball is bigger than a baseball.", "농구공은 야구공보다 더 커요.", { defaultSlotId: "bigger" }),
      g6Match("ybm-choi", 8, "Mina is faster than Minjun.", "미나가 민준이보다 더 빨라요.", { defaultSlotId: "faster" }),
      g6Match("ybm-kim", 6, "Your ice cream is bigger than mine.", "네 아이스크림이 내 것보다 더 커.", { defaultSlotId: "bigger", isVariant: true }),
    ],
    examples: [
      { english: "It's taller than the tree.", korean: "나무보다 더 커요.", emoji: "🦒" },
      { english: "A basketball is bigger than a baseball.", korean: "농구공이 야구공보다 더 커요.", emoji: "🏀" },
      { english: "Your ice cream is bigger than mine.", korean: "네 아이스크림이 내 것보다 더 커.", emoji: "🍦" },
    ],
    teacherTip: "tall→taller, big→bigger(자음 2번), heavy→heavier(y→ier)! 뒤에는 꼭 than을 붙여요.",
  },

  // ── 04. Future Plans (be going to) (9 lessons) ───────────────────────────
  {
    id: "g6-p4",
    pattern: "What are you going to do? — I'm going to ___.",
    korean: "무엇을 할 예정인가요? — 저는 ~할 거예요.",
    grade: 6,
    curriculumCategory: "미래 계획 (be going to)",
    topicTitleEn: "Future Plans (be going to)",
    grammarFocus: "be going to + base verb",
    grammarFocusKo: "I'm/He's/She's going to + 동사원형으로 미래 계획을 말해요.",
    canonicalSentences: [
      "What are you going to do this weekend?",
      "I'm going to stay home.",
      "I'm going to bake cookies.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 9, "I'm going to stay home.", "저는 집에 머무를 거예요.", { defaultSlotId: "stay-home" }),
      g6Match("cheonjae-kim", 5, "I'm going to meet my friends.", "친구들을 만날 거예요.", { defaultSlotId: "meet-my-friends" }),
      g6Match("cheonjae-lee", 5, "I'm going to bake cookies.", "쿠키를 구울 거예요.", { defaultSlotId: "bake-cookies" }),
      g6Match("donga", 9, "I'm going to go to the library.", "도서관에 갈 거예요.", { defaultSlotId: "stay-home" }),
      g6Match("iscream", 6, "I'm going to go swimming.", "수영하러 갈 거예요.", { defaultSlotId: "go-swimming" }),
      g6Match("mirae", 12, "I'm going to visit a new middle school.", "새 중학교를 방문할 거예요.", { defaultSlotId: "visit-my-grandmother" }),
      g6Match("visang", 6, "I'm going to go camping.", "캠핑 갈 거예요.", { defaultSlotId: "go-camping" }),
      g6Match("ybm-choi", 6, "I'm going to play soccer.", "축구를 할 거예요.", { defaultSlotId: "play-soccer" }),
      g6Match("ybm-kim", 2, "I'm going to bake cookies.", "쿠키를 구울 거예요.", { defaultSlotId: "bake-cookies" }),
    ],
    examples: [
      { english: "What are you going to do this weekend?", korean: "이번 주말에 무엇을 할 건가요?", emoji: "🗓️" },
      { english: "I'm going to go swimming.", korean: "수영하러 갈 거예요.", emoji: "🏊" },
      { english: "I'm going to bake cookies.", korean: "쿠키를 구울 거예요.", emoji: "🍪" },
    ],
    teacherTip: "going to 뒤에는 항상 동사원형이 와요. 'going to go swimming'에서 앞 going to는 예정, 뒤 go는 '가다'예요!",
  },

  // ── 05. Frequency & Healthy Habits (9 lessons) ───────────────────────────
  {
    id: "g6-p5",
    pattern: "How often do you ___? — ___.",
    korean: "얼마나 자주 ~하나요? — 일주일에/하루에 ~번 해요.",
    grade: 6,
    curriculumCategory: "빈도와 건강 습관",
    topicTitleEn: "Frequency & Healthy Habits",
    grammarFocus: "How often + once / twice / __ times a __",
    grammarFocusKo: "once(1회), twice(2회), three times(3회) 뒤에 a day/week/month를 붙여요.",
    canonicalSentences: [
      "How often do you exercise?",
      "Once a day.",
      "Three times a week.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 10, "Once a day.", "하루에 한 번요.", { defaultSlotId: "once-a-day" }),
      g6Match("cheonjae-kim", 8, "I exercise three times a week.", "일주일에 세 번 운동해요.", { defaultSlotId: "three-times-a-week" }),
      g6Match("cheonjae-lee", 6, "Three times a day.", "하루에 세 번요.", { defaultSlotId: "three-times-a-week" }),
      g6Match("donga", 7, "Four times a week.", "일주일에 네 번요.", { defaultSlotId: "four-times-a-week" }),
      g6Match("iscream", 5, "Three times a week.", "일주일에 세 번요.", { defaultSlotId: "three-times-a-week" }),
      g6Match("mirae", 10, "Twice a week.", "일주일에 두 번요.", { defaultSlotId: "twice-a-week" }),
      g6Match("visang", 8, "Three times a day.", "하루에 세 번요.", { defaultSlotId: "three-times-a-week" }),
      g6Match("ybm-choi", 10, "Three times a day.", "하루에 세 번요.", { defaultSlotId: "three-times-a-week" }),
      g6Match("ybm-kim", 5, "I exercise four times a week.", "일주일에 네 번 운동해요.", { defaultSlotId: "four-times-a-week" }),
    ],
    examples: [
      { english: "How often do you exercise? — Three times a week.", korean: "얼마나 자주 운동하나요? — 일주일에 세 번이요.", emoji: "🏃" },
      { english: "How often do you eat vegetables? — Once a day.", korean: "얼마나 자주 채소를 먹나요? — 하루에 한 번이요.", emoji: "🥦" },
      { english: "Good for you!", korean: "잘하고 있어요!", emoji: "👍" },
    ],
    teacherTip: "1회=once, 2회=twice, 3회부터=three/four times! 기간 앞에는 꼭 a를 붙여요.",
  },

  // ── 06. Reasons & Feelings (Why / Because) (5 lessons) ───────────────────
  {
    id: "g6-p6",
    pattern: "Why are you ___? — Because ___.",
    korean: "왜 ~한가요? — ~이기 때문이에요.",
    grade: 6,
    curriculumCategory: "감정의 이유 (Why / Because)",
    topicTitleEn: "Reasons & Feelings",
    grammarFocus: "Why + Because + subject + verb (past simple)",
    grammarFocusKo: "Why 질문에는 Because + 주어 + 동사로 이유를 답해요.",
    canonicalSentences: [
      "Why are you happy?",
      "Because I won the game.",
      "Why are you sad?",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 4, "Because I got a black belt.", "검은 띠를 땄기 때문이에요.", { defaultSlotId: "i-got-a-black-belt" }),
      g6Match("cheonjae-kim", 11, "Because I won the game.", "게임에서 이겼기 때문이에요.", { defaultSlotId: "i-won-the-game" }),
      g6Match("donga", 8, "Because I won the soccer game.", "축구 경기에서 이겼기 때문이에요.", { defaultSlotId: "i-won-the-soccer-game" }),
      g6Match("visang", 2, "Because I can't find my dog.", "강아지를 찾을 수 없기 때문이에요.", { defaultSlotId: "i-cant-find-my-dog" }),
      g6Match("ybm-choi", 12, "Because I won the basketball game.", "농구 경기에서 이겼기 때문이에요.", { defaultSlotId: "i-won-the-game" }),
    ],
    examples: [
      { english: "Why are you happy? — Because I won the game.", korean: "왜 기쁜가요? — 게임에서 이겼기 때문이에요.", emoji: "🏆" },
      { english: "Why are you sad? — Because I can't find my dog.", korean: "왜 슬픈가요? — 강아지를 찾을 수 없기 때문이에요.", emoji: "🐶" },
      { english: "Don't worry.", korean: "걱정하지 마세요.", emoji: "🤗" },
    ],
    teacherTip: "이미 일어난 일이면 Because 뒤 동사를 과거형(won, got, lost, broke)으로 바꿔요!",
  },

  // ── 07. Seasons & Reasons (4 lessons) ────────────────────────────────────
  {
    id: "g6-p7",
    pattern: "What season do you like? — I like ___.",
    korean: "어떤 계절을 좋아하나요? — 저는 ~을 좋아해요.",
    grade: 6,
    curriculumCategory: "좋아하는 계절과 이유",
    topicTitleEn: "Seasons & Reasons",
    grammarFocus: "Favorite season + because clause",
    grammarFocusKo: "좋아하는 계절을 말하고 because로 이유를 덧붙여요.",
    canonicalSentences: [
      "What season do you like?",
      "I like spring.",
      "I like fall because the leaves are colorful.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 2, "I like spring. I can see beautiful flowers.", "봄을 좋아해요. 아름다운 꽃을 볼 수 있거든요.", { defaultSlotId: "spring" }),
      g6Match("cheonjae-lee", 9, "I like fall because the leaves are colorful.", "나뭇잎이 알록달록해서 가을을 좋아해요.", { defaultSlotId: "fall" }),
      g6Match("iscream", 7, "I like spring because it's nice and warm.", "따뜻하고 좋아서 봄을 좋아해요.", { defaultSlotId: "spring" }),
      g6Match("ybm-kim", 10, "I like autumn because the leaves are colorful.", "나뭇잎이 알록달록해서 가을을 좋아해요.", { defaultSlotId: "autumn" }),
    ],
    examples: [
      { english: "What season do you like? — I like spring.", korean: "어떤 계절을 좋아하나요? — 봄을 좋아해요.", emoji: "🌸" },
      { english: "I like fall because the leaves are colorful.", korean: "단풍이 예뻐서 가을을 좋아해요.", emoji: "🍁" },
      { english: "Same here.", korean: "나도 같아요.", emoji: "🙌" },
    ],
    teacherTip: "fall과 autumn은 모두 '가을'이에요. 계절 이름은 소문자로 써요!",
  },

  // ── 08. Environment & Suggestions (7 lessons) ────────────────────────────
  {
    id: "g6-p8",
    pattern: "We should ___. / How about ___?",
    korean: "우리는 ~해야 해요. / ~하는 게 어때요?",
    grade: 6,
    curriculumCategory: "환경 보호와 제안 표현",
    topicTitleEn: "Environment & Suggestions",
    grammarFocus: "should + base verb / How about + -ing / Don't forget to + base verb",
    grammarFocusKo: "should와 Don't forget to 뒤엔 동사원형, How/What about 뒤엔 동사-ing를 써요.",
    canonicalSentences: [
      "We should save energy.",
      "How about planting trees?",
      "Don't forget to use a cup.",
    ],
    textbookMatches: [
      g6Match("cheonjae-kim", 12, "We should save energy.", "우리는 에너지를 아껴야 해요.", { defaultSlotId: "save-energy" }),
      g6Match("cheonjae-lee", 11, "What about recycling cans and plastic bottles?", "캔과 플라스틱병을 재활용하는 게 어때요?", { defaultSlotId: "recycle-cans-and-bottles" }),
      g6Match("donga", 5, "How about turning off the water?", "물을 잠그는 게 어때요?", { defaultSlotId: "save-water" }),
      g6Match("iscream", 12, "Don't forget to recycle cans and bottles.", "캔과 병을 재활용하는 걸 잊지 마세요.", { defaultSlotId: "recycle-cans-and-bottles" }),
      g6Match("mirae", 11, "How about picking up trash?", "쓰레기를 줍는 게 어때요?", { defaultSlotId: "picking-up-trash" }),
      g6Match("visang", 10, "Don't forget to use a cup.", "컵을 사용하는 걸 잊지 마세요.", { defaultSlotId: "use-a-cup" }),
      g6Match("ybm-kim", 3, "How about planting trees?", "나무를 심는 게 어때요?", { defaultSlotId: "planting-trees" }),
    ],
    examples: [
      { english: "We should save energy.", korean: "우리는 에너지를 아껴야 해요.", emoji: "⚡" },
      { english: "How about planting trees?", korean: "나무를 심는 게 어때요?", emoji: "🌳" },
      { english: "Don't forget to use a cup.", korean: "컵을 쓰는 걸 잊지 마세요.", emoji: "🥤" },
    ],
    teacherTip: "We should + 동사원형 | How about + 동사-ing | Don't forget to + 동사원형 3가지를 구분해요!",
  },

  // ── 09. Past Events & Historical Figures (6 lessons) ─────────────────────
  {
    id: "g6-p9",
    pattern: "Who painted the picture? — ___ did.",
    korean: "누가 그림을 그렸나요? — ~가 그렸어요.",
    grade: 6,
    curriculumCategory: "과거 인물과 경험",
    topicTitleEn: "Past Events & Historical Figures",
    grammarFocus: "Who + past simple verb (no did) / Did you + base verb?",
    grammarFocusKo: "Who가 주어일 땐 did 없이 과거동사를 바로 쓰고, Did you? 질문엔 동사원형을 써요.",
    canonicalSentences: [
      "Who painted the picture?",
      "Van Gogh painted it.",
      "Did you paint the wall?",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 12, "Did you paint the wall?", "벽에 색칠을 했니?", { isVariant: true }),
      g6Match("cheonjae-kim", 10, "Who painted the picture?", "누가 이 그림을 그렸나요?", { defaultSlotId: "sin-saimdang" }),
      g6Match("cheonjae-lee", 8, "Who drew this painting?", "누가 이 그림을 그렸나요?", { defaultSlotId: "van-gogh" }),
      g6Match("visang", 7, "How was your trip?", "여행은 어땠나요?", { isVariant: true, isExplicitVariant: true, patternFrame: "How was your trip? — It was ___." }),
      g6Match("ybm-choi", 5, "Who made this ship?", "누가 이 배를 만들었나요?", { defaultSlotId: "yi-sunsin" }),
      g6Match("ybm-kim", 9, "Who painted the picture?", "누가 이 그림을 그렸나요?", { defaultSlotId: "van-gogh" }),
    ],
    examples: [
      { english: "Who painted the picture? — Van Gogh did.", korean: "누가 이 그림을 그렸나요? — 반 고흐가 그렸어요.", emoji: "🖼️" },
      { english: "Who made this ship? — Yi Sunsin did.", korean: "누가 이 배를 만들었나요? — 이순신 장군님이 만드셨어요.", emoji: "🚢" },
      { english: "Did you paint the wall? — Yes, I did.", korean: "벽을 칠했니? — 응, 했어.", emoji: "🖌️" },
    ],
    teacherTip: "draw→drew, make→made, build→built, write→wrote, win→won, say→said!",
  },

  // ── 10. Transit & Directions (8 lessons) ─────────────────────────────────
  {
    id: "g6-p10",
    pattern: "How can I get to ___?",
    korean: "~에 어떻게 가나요?",
    grade: 6,
    curriculumCategory: "교통수단과 길 안내",
    topicTitleEn: "Transit & Directions",
    grammarFocus: "by + transit / on foot / get off at / location prepositions",
    grammarFocusKo: "교통수단 앞엔 by, 걸어서는 on foot, 내릴 곳엔 get off at을 써요.",
    canonicalSentences: [
      "How can I get to the library?",
      "You can get there by subway.",
      "It's in front of the bank.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 5, "Where is ABC Library?", "ABC 도서관이 어디에 있나요?", { defaultSlotId: "library", isVariant: true }),
      g6Match("cheonjae-kim", 9, "How can I get to the market?", "시장에 어떻게 가나요?", { defaultSlotId: "market" }),
      g6Match("cheonjae-lee", 3, "How can I get to Fun Museum?", "펀 박물관에 어떻게 가나요?", { defaultSlotId: "museum" }),
      g6Match("donga", 11, "How can I get to the library?", "도서관에 어떻게 가나요?", { defaultSlotId: "library" }),
      g6Match("iscream", 9, "How can I get to the zoo?", "동물원에 어떻게 가나요?", { defaultSlotId: "zoo" }),
      g6Match("mirae", 7, "How can I get to the museum?", "박물관에 어떻게 가나요?", { defaultSlotId: "museum" }),
      g6Match("ybm-choi", 9, "How can I get to the library?", "도서관에 어떻게 가나요?", { defaultSlotId: "library" }),
      g6Match("ybm-kim", 7, "How can I get to the police station?", "경찰서에 어떻게 가나요?", { defaultSlotId: "police-station" }),
    ],
    examples: [
      { english: "How can I get to the library? — You can get there by subway.", korean: "도서관에 어떻게 가나요? — 지하철로 갈 수 있어요.", emoji: "🚇" },
      { english: "Take Subway Line 4 and get off at the Zoo.", korean: "4호선을 타고 동물원역에서 내리세요.", emoji: "🚏" },
      { english: "It's in front of the bank.", korean: "은행 앞에 있어요.", emoji: "🏦" },
    ],
    teacherTip: "by subway/bus/taxi/train vs. on foot! 위치: in front of(앞), behind(뒤), between(사이), next to(옆), near(근처).",
  },

  // ── 11. Culture & Knowledge (8 lessons) ──────────────────────────────────
  {
    id: "g6-p11",
    pattern: "Do you know anything about ___?",
    korean: "~에 대해 알고 있나요?",
    grade: 6,
    curriculumCategory: "문화와 지식 묻고 답하기",
    topicTitleEn: "Culture & Knowledge",
    grammarFocus: "Do you know (anything) about...?",
    grammarFocusKo: "문화나 대상에 대해 아는지 묻고 Yes, I do / No, I have no idea로 답해요.",
    canonicalSentences: [
      "Do you know anything about hanok?",
      "Yes, I do. It's a traditional Korean house.",
      "I have no idea.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 11, "Do you know anything about Tuho?", "투호에 대해 알고 있나요?", { defaultSlotId: "tuho" }),
      g6Match("cheonjae-lee", 10, "Do you know anything about hanok?", "한옥에 대해 알고 있나요?", { defaultSlotId: "hanok" }),
      g6Match("donga", 6, "Do you know anything about yakgwa?", "약과에 대해 알고 있나요?", { defaultSlotId: "yakgwa" }),
      g6Match("iscream", 11, "Do you know about songpyeon?", "송편에 대해 알고 있나요?", { defaultSlotId: "songpyeon" }),
      g6Match("mirae", 6, "Do you know anything about non la?", "논라에 대해 알고 있나요?", { defaultSlotId: "non-la" }),
      g6Match("visang", 9, "Do you know anything about Jupiter?", "목성에 대해 알고 있나요?", { defaultSlotId: "jupiter" }),
      g6Match("ybm-choi", 11, "Do you know about the space station?", "우주 정거장에 대해 알고 있나요?", { defaultSlotId: "the-space-station" }),
      g6Match("ybm-kim", 12, "Do you know anything about jige?", "지게에 대해 알고 있나요?", { defaultSlotId: "jige" }),
    ],
    examples: [
      { english: "Do you know anything about hanok?", korean: "한옥에 대해 아나요?", emoji: "🏯" },
      { english: "Yes, I do. It's a traditional Korean house.", korean: "네, 알아요. 한국 전통 가옥이에요.", emoji: "🇰🇷" },
      { english: "No, I have no idea.", korean: "아니요, 전혀 모르겠어요.", emoji: "🤷" },
    ],
    teacherTip: "전혀 모를 때는 'I have no idea.'라고 자연스럽게 말해요!",
  },

  // ── 12. Opinions (5 lessons) ─────────────────────────────────────────────
  {
    id: "g6-p12",
    pattern: "What do you think? — I think it's ___.",
    korean: "어떻게 생각하나요? — ~한 것 같아요.",
    grade: 6,
    curriculumCategory: "의견 말하기와 동의/반대",
    topicTitleEn: "Opinions",
    grammarFocus: "I think + clause / I think so, too / I don't think so",
    grammarFocusKo: "I think 뒤에는 주어+동사가 와요. 동의하면 so, too / 반대하면 don't think so!",
    canonicalSentences: [
      "What do you think?",
      "I think it's fun.",
      "I don't think so.",
    ],
    textbookMatches: [
      g6Match("cheonjae-kim", 7, "I think it's boring.", "지루한 것 같아요.", { defaultSlotId: "boring" }),
      g6Match("donga", 12, "I think it's difficult.", "어려운 것 같아요.", { defaultSlotId: "difficult" }),
      g6Match("mirae", 9, "I think it's boring.", "지루한 것 같아요.", { defaultSlotId: "boring" }),
      g6Match("visang", 11, "I think it's easy.", "쉬운 것 같아요.", { defaultSlotId: "easy" }),
      g6Match("ybm-kim", 11, "I think it looks bright.", "밝아 보이는 것 같아요.", { defaultSlotId: "bright" }),
    ],
    examples: [
      { english: "What do you think? — I think it's easy.", korean: "어떻게 생각해요? — 쉬운 것 같아요.", emoji: "💡" },
      { english: "I think so, too.", korean: "저도 그렇게 생각해요.", emoji: "👍" },
      { english: "I don't think so.", korean: "저는 그렇게 생각하지 않아요.", emoji: "🙅" },
    ],
    teacherTip: "반대할 때 'I don't think so.'에서 so를 빠뜨리지 마세요!",
  },

  // ── 13. Jobs & Dreams (5 lessons) ────────────────────────────────────────
  {
    id: "g6-p13",
    pattern: "What do you want to be? — I want to be a ___.",
    korean: "무엇이 되고 싶나요? — 저는 ~이 되고 싶어요.",
    grade: 6,
    curriculumCategory: "장래희망과 특기",
    topicTitleEn: "Jobs & Dreams",
    grammarFocus: "want to be a/an + job / good at + verb-ing",
    grammarFocusKo: "직업 단수 앞엔 a/an, good at 뒤엔 동사-ing를 써요.",
    canonicalSentences: [
      "What do you want to be?",
      "I want to be a cook.",
      "I'm good at drawing pictures.",
    ],
    textbookMatches: [
      g6Match("iscream", 2, "I want to be a scientist.", "과학자가 되고 싶어요.", { defaultSlotId: "scientist" }),
      g6Match("mirae", 2, "I want to be a cook.", "요리사가 되고 싶어요.", { defaultSlotId: "cook" }),
      g6Match("visang", 12, "I want to be a gardener.", "정원사가 되고 싶어요.", { defaultSlotId: "gardener" }),
      g6Match("ybm-choi", 2, "I want to be a story writer.", "이야기 작가가 되고 싶어요.", { defaultSlotId: "writer" }),
      g6Match("ybm-kim", 8, "I want to be a drone pilot.", "드론 조종사가 되고 싶어요.", { defaultSlotId: "pilot" }),
    ],
    examples: [
      { english: "What do you want to be? — I want to be a scientist.", korean: "무엇이 되고 싶나요? — 과학자가 되고 싶어요.", emoji: "🔬" },
      { english: "You're good at drawing pictures.", korean: "그림을 잘 그리네요.", emoji: "🎨" },
      { english: "You can do it.", korean: "넌 할 수 있어.", emoji: "💪" },
    ],
    teacherTip: "직업 앞엔 a/an (a cook, an astronaut), good at 뒤엔 동사-ing (good at drawing)!",
  },

  // ── 14. Health & Advice (6 lessons) ──────────────────────────────────────
  {
    id: "g6-p14",
    pattern: "What's wrong? — I have ___.",
    korean: "어디가 아픈가요? — 저는 ~에 걸렸어요.",
    grade: 6,
    curriculumCategory: "건강 증상과 조언",
    topicTitleEn: "Health & Advice",
    grammarFocus: "I have a + symptom & giving advice",
    grammarFocusKo: "증상 이름 앞에 a를 붙여 말하고 약이나 휴식을 권해요.",
    canonicalSentences: [
      "What's wrong?",
      "I have a headache.",
      "Take some medicine and get some rest.",
    ],
    textbookMatches: [
      g6Match("cheonjae-kim", 2, "I have a cold.", "감기에 걸렸어요.", { defaultSlotId: "cold" }),
      g6Match("cheonjae-lee", 4, "I have a stomachache.", "배가 아파요.", { defaultSlotId: "stomachache" }),
      g6Match("donga", 3, "I have a runny nose.", "콧물이 나요.", { defaultSlotId: "runny-nose" }),
      g6Match("mirae", 3, "I have a headache.", "머리가 아파요.", { defaultSlotId: "headache" }),
      g6Match("visang", 4, "I have a headache.", "머리가 아파요.", { defaultSlotId: "headache" }),
      g6Match("ybm-choi", 4, "I have a fever.", "열이 나요.", { defaultSlotId: "fever" }),
    ],
    examples: [
      { english: "What's wrong? — I have a headache.", korean: "어디가 아파요? — 머리가 아파요.", emoji: "🤕" },
      { english: "Take some medicine and get some rest.", korean: "약을 먹고 좀 쉬세요.", emoji: "💊" },
      { english: "You should take some medicine.", korean: "약을 좀 먹어야 해요.", emoji: "🩺" },
    ],
    teacherTip: "증상 앞엔 a를 붙여요: a cold, a fever, a headache, a runny nose, a stomachache, a toothache!",
  },

  // ── 15. Ordering Food & Tastes (3 lessons) ───────────────────────────────
  {
    id: "g6-p15",
    pattern: "What would you like to have? — I'd like to have ___.",
    korean: "무엇을 드시겠어요? — ~을 먹고 싶어요.",
    grade: 6,
    curriculumCategory: "음식 주문과 맛 표현",
    topicTitleEn: "Ordering Food & Tastes",
    grammarFocus: "I'd like to have (= I would like to have) & taste adjectives",
    grammarFocusKo: "I'd like to have로 정중하게 주문하고 It's sweet/salty로 맛을 말해요.",
    canonicalSentences: [
      "What would you like to have?",
      "I'd like to have the fruit salad.",
      "It's sweet.",
    ],
    textbookMatches: [
      g6Match("donga", 2, "I'd like to have a potato pizza, please.", "감자 피자를 주세요.", { defaultSlotId: "potato-pizza" }),
      g6Match("iscream", 10, "I'd like to have the fruit salad.", "과일 샐러드를 먹고 싶어요.", { defaultSlotId: "fruit-salad" }),
      g6Match("ybm-choi", 7, "I'd like to have cheese spaghetti.", "치즈 스파게티를 먹고 싶어요.", { defaultSlotId: "cheese-spaghetti" }),
    ],
    examples: [
      { english: "What would you like to have?", korean: "무엇을 드시겠어요?", emoji: "🍽️" },
      { english: "I'd like to have the fruit salad.", korean: "과일 샐러드를 먹고 싶어요.", emoji: "🥗" },
      { english: "It's salty.", korean: "짜요.", emoji: "🧂" },
    ],
    teacherTip: "I'd는 I would의 줄임말이에요. 맛을 말할 땐 It's + sweet/salty/sour/spicy!",
  },

  // ── 16. Appearance & Clothing (3 lessons) ────────────────────────────────
  {
    id: "g6-p16",
    pattern: "What does he/she look like? — He/She has ___.",
    korean: "그/그녀는 어떻게 생겼나요? — ~을 가지고 있어요.",
    grade: 6,
    curriculumCategory: "외모와 옷차림 묘사",
    topicTitleEn: "Appearance & Clothing",
    grammarFocus: "has + hair/eyes & be wearing + clothes",
    grammarFocusKo: "머리는 [길이→모양→hair] 순서, eyes는 복수라 a 없이 써요.",
    canonicalSentences: [
      "What does he look like?",
      "She has short curly hair.",
      "He is wearing a blue shirt.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 6, "He has blue eyes.", "그는 파란 눈을 가지고 있어요.", { defaultSlotId: "blue-eyes" }),
      g6Match("cheonjae-kim", 4, "She has short curly hair.", "그녀는 짧은 곱슬머리를 가지고 있어요.", { defaultSlotId: "short-curly-hair" }),
      g6Match("iscream", 4, "He has long straight hair.", "그는 긴 생머리를 가지고 있어요.", { defaultSlotId: "long-straight-hair" }),
    ],
    examples: [
      { english: "She has short curly hair.", korean: "그녀는 짧은 곱슬머리예요.", emoji: "👩" },
      { english: "He has blue eyes.", korean: "그는 파란 눈이에요.", emoji: "👀" },
      { english: "She is wearing a blue shirt.", korean: "그녀는 파란 셔츠를 입고 있어요.", emoji: "👕" },
    ],
    teacherTip: "머리는 길이→모양→hair 순서! wearing 앞에는 is/am/are를 꼭 써요.",
  },

  // ── 17. Invitations (2 lessons) ──────────────────────────────────────────
  {
    id: "g6-p17",
    pattern: "Can/Will you come to ___?",
    korean: "~에 올 수 있나요?",
    grade: 6,
    curriculumCategory: "초대하고 답하기",
    topicTitleEn: "Invitations",
    grammarFocus: "Can/Will you come to...? & polite acceptance/refusal",
    grammarFocusKo: "행사에 초대하고 Sure / Of course / Sorry, but I can't로 정중하게 답해요.",
    canonicalSentences: [
      "Can you come to the movie festival?",
      "Will you come to my graduation?",
      "Sure, I will.",
    ],
    textbookMatches: [
      g6Match("cheonjae-ham", 7, "Can you come to the movie festival?", "영화 축제에 올 수 있나요?"),
      g6Match("cheonjae-lee", 12, "Will you come to my graduation?", "내 졸업식에 올래?"),
    ],
    examples: [
      { english: "Can you come to the movie festival?", korean: "영화 축제에 올 수 있나요?", emoji: "🎬" },
      { english: "Will you come to my graduation?", korean: "내 졸업식에 올 수 있나요?", emoji: "🎓" },
      { english: "Sorry, I'd love to, but I can't.", korean: "미안하지만 가고 싶은데 못 가요.", emoji: "🙏" },
    ],
    teacherTip: "거절할 때는 'Sorry, but I can't.'처럼 부드럽게 말해요!",
  },

  // ── 18. Shopping & Prices (1 lesson — Mirae L5) ──────────────────────────
  {
    id: "g6-p18",
    pattern: "How much are these ___? — They are ten thousand won.",
    korean: "이 ~은 얼마인가요? — 만 원이에요.",
    grade: 6,
    curriculumCategory: "쇼핑과 가격 (복수)",
    topicTitleEn: "Shopping & Prices",
    grammarFocus: "How much are these...? / They are __ thousand won",
    grammarFocusKo: "신발·양말처럼 복수인 물건은 are와 They are로 가격을 묻고 답해요.",
    canonicalSentences: [
      "How much are these shoes?",
      "They are ten thousand won.",
      "May I help you?",
    ],
    textbookMatches: [
      g6Match("mirae", 5, "How much are these shoes?", "이 신발은 얼마인가요?", { defaultSlotId: "shoes" }),
    ],
    examples: [
      { english: "How much are these shoes?", korean: "이 신발은 얼마인가요?", emoji: "👟" },
      { english: "They are ten thousand won.", korean: "만 원이에요.", emoji: "💵" },
      { english: "May I help you?", korean: "도와드릴까요?", emoji: "🛍️" },
    ],
    teacherTip: "쉼표(,) 앞 숫자 + thousand로 읽어요 (10,000 → ten thousand)! 복수(shoes/socks)는 are / They're.",
  },
];
