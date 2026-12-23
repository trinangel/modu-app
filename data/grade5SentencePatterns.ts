import type { PublisherId, SentencePattern, TextbookLessonMatch } from "@/lib/types";
import { findGrade5Lesson, getGrade5LessonSentences } from "./grade5Textbooks";

function g5Match(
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
  const lesson = findGrade5Lesson(publisherId, lessonOrder);
  if (!lesson) {
    throw new Error(`Missing Grade 5 lesson ${publisherId} L${lessonOrder}`);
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
    ...(lesson.specialNote ? { specialNote: lesson.specialNote } : {}),
  };
}

export const GRADE5_SENTENCE_PATTERNS: SentencePattern[] = [
  // ── 01. Origin, Spelling & Greetings (9 lessons — all 9 publishers L1) ──
  {
    id: "g5-p1",
    pattern: "Where are you from? — I'm from ___.",
    korean: "어느 나라에서 왔나요? — 저는 ~에서 왔어요.",
    grade: 5,
    curriculumCategory: "출신 나라 및 철자 묻기",
    topicTitleEn: "Origin, Spelling & Greetings",
    grammarFocus: "be from + country & How do you spell your name?",
    grammarFocusKo: "출신 나라 말하기(I'm from~)와 이름 철자 묻고 답하기(How do you spell~?)",
    canonicalSentences: [
      "Where are you from?",
      "I'm from Korea.",
      "How do you spell your name?",
    ],
    textbookMatches: [
      g5Match("donga", 1, "I'm from Australia.", "저는 호주에서 왔어요.", { defaultSlotId: "australia" }),
      g5Match("mirae", 1, "I'm from Korea.", "저는 한국에서 왔어요.", { defaultSlotId: "korea" }),
      g5Match("cheonjae-ham", 1, "I'm from Canada.", "저는 캐나다에서 왔어요.", { defaultSlotId: "canada" }),
      g5Match("cheonjae-lee", 1, "I'm from Kenya.", "저는 케냐에서 왔어요.", { defaultSlotId: "kenya" }),
      g5Match("cheonjae-kim", 1, "I'm from Korea.", "저는 한국에서 왔어요.", { defaultSlotId: "korea" }),
      g5Match("iscream", 1, "I'm from France.", "저는 프랑스에서 왔어요.", { defaultSlotId: "france" }),
      g5Match("visang", 1, "I'm from Egypt.", "저는 이집트에서 왔어요.", { defaultSlotId: "egypt" }),
      g5Match("ybm-kim", 1, "I'm from Brazil.", "저는 브라질에서 왔어요.", { defaultSlotId: "brazil" }),
      g5Match("ybm-choi", 1, "I'm from Korea.", "저는 한국에서 왔어요.", { defaultSlotId: "korea" }),
    ],
    examples: [
      { english: "Where are you from? — I'm from Korea.", korean: "어느 나라에서 왔나요? — 한국에서 왔어요.", emoji: "🇰🇷" },
      { english: "How do you spell your name?", korean: "이름 철자가 어떻게 되나요?", emoji: "🔤" },
      { english: "I'm from Australia.", korean: "호주에서 왔어요.", emoji: "🇦🇺" },
    ],
    teacherTip: "출신 나라는 'I'm from + 나라 이름'으로 말해요. 나라 이름은 항상 첫 글자를 대문자로 써요!",
  },

  // ── 02. Permission & Requests (8 lessons) ──
  {
    id: "g5-p2",
    pattern: "Can I ___? — Yes, you can. / Sorry, you can't.",
    korean: "~해도 될까요? — 네, 됩니다. / 미안하지만 안 돼요.",
    grade: 5,
    curriculumCategory: "허락 구하기 및 요청",
    topicTitleEn: "Permission & Requests",
    grammarFocus: "can for permission/requests & No problem / Go ahead",
    grammarFocusKo: "Can I + 동사원형?으로 허락을 구하고, Yes, you can / Sorry, you can't로 답해요.",
    canonicalSentences: [
      "Can I borrow your pen?",
      "Can I take a picture?",
      "Can I sit here?",
    ],
    textbookMatches: [
      g5Match("donga", 4, "Can I borrow your pen?", "펜을 빌려도 될까요?", { defaultSlotId: "borrow" }),
      g5Match("mirae", 2, "Can I borrow your pen?", "펜을 빌려도 될까요?", { defaultSlotId: "borrow" }),
      g5Match("cheonjae-ham", 3, "Can I take pictures?", "사진을 찍어도 될까요?", { defaultSlotId: "take-a-picture", isVariant: true }),
      g5Match("cheonjae-lee", 9, "Can I take a picture?", "사진을 찍어도 될까요?", { defaultSlotId: "take-a-picture" }),
      g5Match("cheonjae-kim", 3, "Can I sit here?", "여기에 앉아도 될까요?", { defaultSlotId: "sit-here" }),
      g5Match("iscream", 2, "Can I use your camera?", "카메라를 써도 될까요?", { defaultSlotId: "use", isVariant: true }),
      g5Match("visang", 5, "Can I drink some water?", "물을 좀 마셔도 될까요?", { defaultSlotId: "drink", isVariant: true }),
      g5Match("ybm-choi", 2, "Can I sit here?", "여기에 앉아도 될까요?", { defaultSlotId: "sit-here" }),
    ],
    examples: [
      { english: "Can I borrow your pen? — Sure, you can.", korean: "펜을 빌려도 될까요? — 물론이죠.", emoji: "✏️" },
      { english: "Can I take a picture? — Go ahead.", korean: "사진을 찍어도 될까요? — 어서 찍으세요.", emoji: "📸" },
      { english: "Can I sit here? — Sorry, you can't.", korean: "여기에 앉아도 될까요? — 미안하지만 안 돼요.", emoji: "🪑" },
    ],
    teacherTip: "Can I 뒤에는 항상 동사원형(borrow, sit, use, drink 등)이 와요. 허락할 때는 'No problem.'이나 'Go ahead.'도 자주 써요!",
  },

  // ── 03. Possession & Demonstratives (10 lessons, including Cheonjae Ham L2 variant) ──
  {
    id: "g5-p3",
    pattern: "Whose ___ is this? — It's ___'s. / It's mine.",
    korean: "이것은 누구의 ~인가요? — ~의 것입니다. / 제 것입니다.",
    grade: 5,
    curriculumCategory: "소유 묻기 및 지시대명사",
    topicTitleEn: "Possession & Demonstratives",
    grammarFocus: "whose, possessive 's, mine & plural demonstratives (these/those)",
    grammarFocusKo: "Whose + 물건 + is this?로 주인을 묻고 'It's 사람's.' 또는 'It's mine.'으로 답해요.",
    canonicalSentences: [
      "Whose bottle is this?",
      "It's mine.",
      "What are these?",
    ],
    textbookMatches: [
      g5Match("donga", 2, "Whose sock is this?", "이 양말은 누구의 것인가요?", { defaultSlotId: "sock" }),
      g5Match("mirae", 3, "Whose bottle is this?", "이 물병은 누구의 것인가요?", { defaultSlotId: "bottle" }),
      g5Match("cheonjae-ham", 2, "What are these?", "이것들은 무엇인가요?", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "What are ___? — They're ___.",
      }),
      g5Match("cheonjae-ham", 4, "Whose pen is this?", "이 펜은 누구의 것인가요?", { defaultSlotId: "pen" }),
      g5Match("cheonjae-lee", 3, "Whose helmet is this?", "이 헬멧은 누구의 것인가요?", { defaultSlotId: "helmet" }),
      g5Match("cheonjae-kim", 4, "Whose bottle is this?", "이 물병은 누구의 것인가요?", { defaultSlotId: "bottle" }),
      g5Match("iscream", 4, "Whose cap is this?", "이 모자는 누구의 것인가요?", { defaultSlotId: "cap" }),
      g5Match("visang", 2, "Whose cap is this?", "이 모자는 누구의 것인가요?", { defaultSlotId: "cap" }),
      g5Match("ybm-kim", 2, "Whose phone is this?", "이 휴대폰은 누구의 것인가요?", { defaultSlotId: "phone" }),
      g5Match("ybm-choi", 5, "Whose bottle is this?", "이 물병은 누구의 것인가요?", { defaultSlotId: "bottle" }),
    ],
    examples: [
      { english: "Whose bottle is this? — It's Lena's.", korean: "이 물병은 누구 것인가요? — 레나의 것입니다.", emoji: "🧴" },
      { english: "No, it's mine.", korean: "아니요, 제 것입니다.", emoji: "🙋" },
      { english: "What are these? — They're buttons.", korean: "이것들은 무엇인가요? — 단추들이에요.", emoji: "🔘" },
    ],
    teacherTip: "이름 뒤에 's를 붙이면 '~의 것'이 돼요(Amy's, Paul's). '나의 것'은 my가 아니라 'mine'이라고 말해요!",
  },

  // ── 04. Daily Routines & Time (9 lessons) ──
  {
    id: "g5-p4",
    pattern: "What time do you ___? — I ___ at ___.",
    korean: "몇 시에 ~하나요? — 저는 ~시에 해요.",
    grade: 5,
    curriculumCategory: "하루 일과와 시각",
    topicTitleEn: "Daily Routines & Time",
    grammarFocus: "Present simple routines & What time do you...? / at + time",
    grammarFocusKo: "현재시제 동사와 'at + 시각'으로 매일 하는 일과 시간을 말해요.",
    canonicalSentences: [
      "What time do you get up?",
      "I get up at 7.",
    ],
    textbookMatches: [
      g5Match("donga", 3, "What time do you get up?", "몇 시에 일어나나요?", { defaultSlotId: "get-up" }),
      g5Match("mirae", 10, "What time do you get up?", "몇 시에 일어나나요?", { defaultSlotId: "get-up" }),
      g5Match("cheonjae-ham", 10, "What time do you get up?", "몇 시에 일어나나요?", { defaultSlotId: "get-up" }),
      g5Match("cheonjae-lee", 4, "What time do you walk your dog?", "몇 시에 강아지를 산책시키나요?", { isVariant: true }),
      g5Match("cheonjae-kim", 6, "What time do you get up?", "몇 시에 일어나나요?", { defaultSlotId: "get-up" }),
      g5Match("iscream", 5, "What time do you get up?", "몇 시에 일어나나요?", { defaultSlotId: "get-up" }),
      g5Match("visang", 8, "What time do you get up?", "몇 시에 일어나나요?", { defaultSlotId: "get-up" }),
      g5Match("ybm-kim", 4, "What time do you go home?", "몇 시에 집에 가나요?", { isVariant: true, defaultSlotId: "go-home" }),
      g5Match("ybm-choi", 4, "What time do you get up?", "몇 시에 일어나나요?", { defaultSlotId: "get-up" }),
    ],
    examples: [
      { english: "What time do you get up? — I get up at 7:30.", korean: "몇 시에 일어나나요? — 7시 30분에 일어나요.", emoji: "⏰" },
      { english: "What time do you go home? — I go home at 2:30.", korean: "몇 시에 집에 가나요? — 2시 30분에 가요.", emoji: "🏠" },
      { english: "How about you?", korean: "너는 어때?", emoji: "🙋" },
    ],
    teacherTip: "시각 앞에는 항상 전치사 'at'을 붙여요 (at 7, at 7:30, at 4:20). 친구에게 되물을 때는 'How about you?'를 써보세요!",
  },

  // ── 05. Favorites: Subjects & Seasons (10 lessons, incl. Mirae L12 variant) ──
  {
    id: "g5-p5",
    pattern: "What's your favorite subject? — My favorite subject is ___.",
    korean: "가장 좋아하는 과목이 무엇인가요? — 제가 가장 좋아하는 과목은 ~이에요.",
    grade: 5,
    curriculumCategory: "좋아하는 과목과 계절",
    topicTitleEn: "Favorites — Subjects & Seasons",
    grammarFocus: "favorite + subject/season & I like + -ing / to-infinitive",
    grammarFocusKo: "favorite으로 가장 좋아하는 과목을 말하고, I like -ing / I like to + 동사원형으로 이유를 덧붙여요.",
    canonicalSentences: [
      "What's your favorite subject?",
      "My favorite subject is art.",
      "What season do you like?",
    ],
    textbookMatches: [
      g5Match("donga", 5, "My favorite subject is art.", "제가 가장 좋아하는 과목은 미술이에요.", { defaultSlotId: "art" }),
      g5Match("mirae", 4, "My favorite subject is P.E.", "제가 가장 좋아하는 과목은 체육이에요.", { defaultSlotId: "pe" }),
      g5Match("mirae", 12, "What season do you like?", "어떤 계절을 좋아하나요?", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "What season do you like? — I like ___.",
      }),
      g5Match("cheonjae-ham", 11, "My favorite subject is math.", "제가 가장 좋아하는 과목은 수학이에요.", { defaultSlotId: "math" }),
      g5Match("cheonjae-lee", 5, "My favorite subject is art.", "제가 가장 좋아하는 과목은 미술이에요.", { defaultSlotId: "art" }),
      g5Match("cheonjae-kim", 8, "My favorite subject is science.", "제가 가장 좋아하는 과목은 과학이에요.", { defaultSlotId: "science" }),
      g5Match("iscream", 8, "My favorite subject is P.E.", "제가 가장 좋아하는 과목은 체육이에요.", { defaultSlotId: "pe" }),
      g5Match("visang", 3, "My favorite subject is P.E.", "제가 가장 좋아하는 과목은 체육이에요.", { defaultSlotId: "pe" }),
      g5Match("ybm-kim", 3, "My favorite subject is math.", "제가 가장 좋아하는 과목은 수학이에요.", { defaultSlotId: "math" }),
      g5Match("ybm-choi", 3, "My favorite subject is music.", "제가 가장 좋아하는 과목은 음악이에요.", { defaultSlotId: "music" }),
    ],
    examples: [
      { english: "My favorite subject is math.", korean: "제가 가장 좋아하는 과목은 수학이에요.", emoji: "➗" },
      { english: "I like drawing pictures.", korean: "저는 그림 그리는 것을 좋아해요.", emoji: "🎨" },
      { english: "I like summer because I can swim in the sea.", korean: "바다에서 수영할 수 있어서 여름을 좋아해요.", emoji: "☀️" },
    ],
    teacherTip: "English, Korean, P.E.는 항상 대문자로 써요. 이유를 말할 때는 'I like + 동사-ing' 또는 'because I can...'을 연결해 보세요!",
  },

  // ── 06. Food Ordering & Offers (6 lessons) ──
  {
    id: "g5-p6",
    pattern: "What would you like? — I'd like ___.",
    korean: "무엇을 드시겠어요? — ~을(를) 먹고 싶어요.",
    grade: 5,
    curriculumCategory: "음식 주문 및 권하기",
    topicTitleEn: "Food Ordering & Offers",
    grammarFocus: "would like / I'd like & Do/Would you like some...?",
    grammarFocusKo: "공손하게 주문할 때 'I'd like ~', 음식을 권할 때 'Would/Do you want some ~?'를 써요.",
    canonicalSentences: [
      "What would you like?",
      "I'd like curry.",
      "Would you like some spaghetti?",
    ],
    textbookMatches: [
      g5Match("mirae", 5, "I'd like curry.", "카레를 먹고 싶어요.", { defaultSlotId: "curry" }),
      g5Match("cheonjae-ham", 8, "I'd like a fruit salad.", "과일 샐러드를 먹고 싶어요.", { isVariant: true }),
      g5Match("cheonjae-lee", 2, "I'd like a chicken sandwich.", "치킨 샌드위치를 먹고 싶어요.", { isVariant: true }),
      g5Match("cheonjae-kim", 2, "Do you want some soup?", "수프 좀 드실래요?", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "Do you want some ___?",
      }),
      g5Match("visang", 10, "Would you like some spaghetti?", "스파게티 좀 드실래요?", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "Would you like some ___?",
      }),
      g5Match("ybm-kim", 5, "I'd like a steak.", "스테이크를 먹고 싶어요.", { defaultSlotId: "steak" }),
    ],
    examples: [
      { english: "What would you like? — I'd like a steak.", korean: "무엇을 드시겠어요? — 스테이크를 먹고 싶어요.", emoji: "🥩" },
      { english: "Would you like some spaghetti? — Yes, please.", korean: "스파게티 좀 드실래요? — 네, 주세요.", emoji: "🍝" },
      { english: "It's spicy.", korean: "매워요.", emoji: "🌶️" },
    ],
    teacherTip: "'I'd like ~'는 'I would like ~'의 줄임말로 'I want ~'보다 훨씬 공손한 주문 표현이에요!",
  },

  // ── 07. Future Plans (9 lessons) ──
  {
    id: "g5-p7",
    pattern: "What will you do this summer? — I'll ___.",
    korean: "이번 여름에 무엇을 할 건가요? — 저는 ~할 거예요.",
    grade: 5,
    curriculumCategory: "미래 계획 (will / 'll)",
    topicTitleEn: "Future Plans (will / 'll)",
    grammarFocus: "Future will / 'll + base verb",
    grammarFocusKo: "will / 'll + 동사원형으로 앞으로 할 방학·겨울 계획을 말해요.",
    canonicalSentences: [
      "What will you do this summer?",
      "I'll go camping.",
      "What will you do this winter?",
    ],
    textbookMatches: [
      g5Match("donga", 6, "I'll go camping.", "캠핑을 갈 거예요.", { defaultSlotId: "go-camping" }),
      g5Match("mirae", 6, "I'll go to the beach.", "해변에 갈 거예요.", { defaultSlotId: "go-to-the-beach" }),
      g5Match("cheonjae-ham", 6, "I'll join a science camp.", "과학 캠프에 참여할 거예요.", { defaultSlotId: "join-a-science-camp" }),
      g5Match("cheonjae-lee", 6, "I'll learn taekwondo.", "태권도를 배울 거예요.", { isVariant: true }),
      g5Match("cheonjae-kim", 12, "I will join a ski camp.", "스키 캠프에 참여할 거예요.", { isVariant: true, defaultSlotId: "join-a-ski-camp" }),
      g5Match("iscream", 6, "I will take a robot class.", "로봇 수업을 들을 거예요.", { isVariant: true }),
      g5Match("visang", 12, "I'll join a ski camp.", "스키 캠프에 참여할 거예요.", { defaultSlotId: "join-a-ski-camp" }),
      g5Match("ybm-kim", 12, "I'll visit my cousins.", "사촌들을 방문할 거예요.", { defaultSlotId: "visit-my-cousins" }),
      g5Match("ybm-choi", 6, "I will go to a science camp.", "과학 캠프에 갈 거예요.", { isVariant: true }),
    ],
    examples: [
      { english: "What will you do this summer? — I'll go camping.", korean: "이번 여름에 뭐 할 거예요? — 캠핑을 갈 거예요.", emoji: "⛺" },
      { english: "What will you do this winter? — I'll join a ski camp.", korean: "이번 겨울에 뭐 할 거예요? — 스키 캠프에 갈 거예요.", emoji: "🎿" },
      { english: "I can't wait.", korean: "정말 기대돼요!", emoji: "🤩" },
    ],
    teacherTip: "'I'll'은 'I will'의 줄임말이에요. will 뒤에는 항상 동사원형(go, join, visit, learn)을 써요!",
  },

  // ── 08. Past Experiences (9 lessons — all 9 publishers L7) ──
  {
    id: "g5-p8",
    pattern: "What did you do last summer? — I ___.",
    korean: "지난 여름에 무엇을 했나요? — 저는 ~했어요.",
    grade: 5,
    curriculumCategory: "과거 경험과 소감",
    topicTitleEn: "Past Experiences",
    grammarFocus: "Past simple irregulars (went, swam, rode, ate, took) & How was...?",
    grammarFocusKo: "과거형 동사(went, swam, visited 등)로 지나간 일을 말하고, 'How was it?'으로 소감을 물어요.",
    canonicalSentences: [
      "What did you do last summer?",
      "I went to the beach.",
      "How was it?",
    ],
    textbookMatches: [
      g5Match("donga", 7, "I went to the beach.", "해변에 갔어요.", { defaultSlotId: "went-to-the-beach" }),
      g5Match("mirae", 7, "I visited my grandpa.", "할아버지 댁을 방문했어요.", { defaultSlotId: "visited-my-grandpa" }),
      g5Match("cheonjae-ham", 7, "I swam in the sea.", "바다에서 수영했어요.", { defaultSlotId: "swam-in-the-sea" }),
      g5Match("cheonjae-lee", 7, "I visited my cousin in Australia.", "호주에 있는 사촌을 방문했어요.", { isVariant: true }),
      g5Match("cheonjae-kim", 7, "I went to the beach.", "해변에 갔어요.", { defaultSlotId: "went-to-the-beach" }),
      g5Match("iscream", 7, "I went to Jeju-do.", "제주도에 갔어요.", { isVariant: true }),
      g5Match("visang", 7, "I swam at the beach.", "해변에서 수영했어요.", { isVariant: true }),
      g5Match("ybm-kim", 7, "I went on a trip.", "여행을 갔어요.", { defaultSlotId: "went-on-a-trip" }),
      g5Match("ybm-choi", 7, "I rode in a boat.", "보트를 탔어요.", { defaultSlotId: "rode-in-a-boat" }),
    ],
    examples: [
      { english: "What did you do last summer? — I went to the beach.", korean: "지난 여름에 뭐 했나요? — 해변에 갔어요.", emoji: "🏖️" },
      { english: "I visited my grandpa.", korean: "할아버지 댁에 다녀왔어요.", emoji: "👴" },
      { english: "How was it? — It was great.", korean: "어땠나요? — 정말 좋았어요.", emoji: "🌟" },
    ],
    teacherTip: "go → went, swim → swam, ride → rode, eat → ate, take → took 처럼 모양이 바뀌는 불규칙 과거형을 소리 내어 외워봐요!",
  },

  // ── 09. Appearance & Clothing (6 lessons) ──
  {
    id: "g5-p9",
    pattern: "What does he/she look like? — He/She has ___.",
    korean: "그는/그녀는 어떻게 생겼나요? — ~을 가지고 있어요.",
    grade: 5,
    curriculumCategory: "외모 묘사와 옷차림",
    topicTitleEn: "Appearance & Clothing",
    grammarFocus: "have/has for appearance & present continuous (be wearing)",
    grammarFocusKo: "have/has로 머리·눈을, 'be wearing'으로 지금 입고 있는 옷차림을 묘사해요.",
    canonicalSentences: [
      "What does he look like?",
      "She has long curly hair.",
      "He's wearing a green T-shirt.",
    ],
    textbookMatches: [
      g5Match("donga", 9, "He has blue eyes and short curly hair.", "그는 파란 눈과 짧은 곱슬머리를 가지고 있어요.", { isVariant: true }),
      g5Match("mirae", 8, "She has long curly hair.", "그녀는 긴 곱슬머리를 가지고 있어요.", { defaultSlotId: "long-curly-hair" }),
      g5Match("cheonjae-lee", 10, "She has short curly hair.", "그녀는 짧은 곱슬머리를 가지고 있어요.", { defaultSlotId: "short-curly-hair" }),
      g5Match("visang", 4, "She has long curly hair.", "그녀는 긴 곱슬머리를 가지고 있어요.", { defaultSlotId: "long-curly-hair" }),
      g5Match("ybm-kim", 8, "He has short curly hair.", "그는 짧은 곱슬머리를 가지고 있어요.", { defaultSlotId: "short-curly-hair" }),
      g5Match("ybm-choi", 8, "He has short straight hair.", "그는 짧은 생머리를 가지고 있어요.", { defaultSlotId: "short-straight-hair" }),
    ],
    examples: [
      { english: "What does she look like? — She has long curly hair.", korean: "그녀는 어떻게 생겼나요? — 긴 곱슬머리예요.", emoji: "💇" },
      { english: "What is she wearing? — She's wearing a yellow skirt.", korean: "무엇을 입고 있나요? — 노란 치마를 입고 있어요.", emoji: "👗" },
    ],
    teacherTip: "주어가 he/she일 때는 have 대신 'has'를 써요. '길이(long/short) + 모양(curly/straight) + hair' 순서로 말하면 자연스러워요!",
  },

  // ── 10. Shopping & Prices (6 lessons) ──
  {
    id: "g5-p10",
    pattern: "How much are these ___? — They're ___ won.",
    korean: "이 ~은(는) 얼마인가요? — ~원이에요.",
    grade: 5,
    curriculumCategory: "가격 묻기와 쇼핑",
    topicTitleEn: "Shopping & Prices",
    grammarFocus: "How much are these...? & They're + amount + won/dollars",
    grammarFocusKo: "바지·양말·장갑처럼 짝을 이루는 복수 물건은 'How much are~?' / 'They're ~'로 말해요.",
    canonicalSentences: [
      "How much are these socks?",
      "They're thirty thousand won.",
      "What size do you want?",
    ],
    textbookMatches: [
      g5Match("donga", 8, "How much are these pants?", "이 바지는 얼마인가요?", { defaultSlotId: "pants" }),
      g5Match("cheonjae-ham", 9, "How much are the pants?", "그 바지는 얼마인가요?", { isVariant: true, defaultSlotId: "pants" }),
      g5Match("cheonjae-lee", 8, "How much are these rain boots?", "이 장화는 얼마인가요?", { isVariant: true }),
      g5Match("iscream", 9, "How much are these shoes?", "이 신발은 얼마인가요?", { defaultSlotId: "shoes" }),
      g5Match("visang", 9, "How much are these socks?", "이 양말은 얼마인가요?", { defaultSlotId: "socks" }),
      g5Match("ybm-choi", 10, "How much are these gloves?", "이 장갑은 얼마인가요?", { defaultSlotId: "gloves" }),
    ],
    examples: [
      { english: "How much are these socks? — They're 2,000 won.", korean: "이 양말은 얼마인가요? — 2,000원이에요.", emoji: "🧦" },
      { english: "What size do you want? — I want a medium.", korean: "어떤 사이즈를 원하세요? — 중간 사이즈를 원해요.", emoji: "👕" },
    ],
    teacherTip: "4학년 때는 단수(How much is it? — It's ~), 5학년 때는 복수(How much are they? — They're ~)를 구별해 보세요!",
  },

  // ── 11. Rooms & House (6 lessons) ──
  {
    id: "g5-p11",
    pattern: "What's in the ___? — There is / There are ___.",
    korean: "~ 안에 무엇이 있나요? — ~이(가) 있어요.",
    grade: 5,
    curriculumCategory: "집 구조와 존재 표현",
    topicTitleEn: "Rooms & House",
    grammarFocus: "There is (singular) / There are (plural) + in + room",
    grammarFocusKo: "하나가 있을 때는 'There is a~', 여러 개가 있을 때는 'There are ~s'를 써요.",
    canonicalSentences: [
      "What's in the kitchen?",
      "There is a bed in the bedroom.",
      "There are flowers in the garden.",
    ],
    textbookMatches: [
      g5Match("donga", 10, "There is a bed in the bedroom.", "침실에 침대가 있어요.", { defaultSlotId: "bed" }),
      g5Match("mirae", 9, "There are flowers in the garden.", "정원에 꽃들이 있어요.", { isVariant: true }),
      g5Match("cheonjae-kim", 9, "There is a bookshelf.", "책장이 있어요.", { isVariant: true }),
      g5Match("iscream", 3, "There is a TV in the living room.", "거실에 TV가 있어요.", { isVariant: true }),
      g5Match("ybm-kim", 6, "There is a stove.", "가스레인지가 있어요.", { defaultSlotId: "stove" }),
      g5Match("ybm-choi", 11, "There is a pot in the kitchen.", "부엌에 냄비가 있어요.", { defaultSlotId: "pot" }),
    ],
    examples: [
      { english: "What's in the kitchen? — There is a stove.", korean: "부엌에 무엇이 있나요? — 가스레인지가 있어요.", emoji: "🍳" },
      { english: "There are two chairs.", korean: "의자가 두 개 있어요.", emoji: "🪑" },
    ],
    teacherTip: "뒤에 오는 물건이 1개면 'There is a', 2개 이상이면 'There are + 복수 명사'를 써요!",
  },

  // ── 12. Places & Directions (8 lessons) ──
  {
    id: "g5-p12",
    pattern: "Where is the ___? — Go straight and turn ___.",
    korean: "~가 어디에 있나요? — 직진해서 ~쪽으로 도세요.",
    grade: 5,
    curriculumCategory: "장소와 길 안내",
    topicTitleEn: "Places & Directions",
    grammarFocus: "Directions (Go straight / turn left/right) & prepositions (next to, on your left/right)",
    grammarFocusKo: "길 안내 표현과 위치 전치사(next to, in front of, behind, on your left/right)를 익혀요.",
    canonicalSentences: [
      "Where is the library?",
      "Go straight two blocks and turn left.",
      "It's next to the bank.",
    ],
    textbookMatches: [
      g5Match("donga", 11, "Where is the park?", "공원이 어디에 있나요?", { defaultSlotId: "park" }),
      g5Match("mirae", 11, "Where is the restaurant?", "식당이 어디에 있나요?", { defaultSlotId: "restaurant" }),
      g5Match("cheonjae-lee", 11, "Where is the ice cream shop?", "아이스크림 가게가 어디에 있나요?", { isVariant: true }),
      g5Match("cheonjae-kim", 10, "Where is the bookstore?", "서점이 어디에 있나요?", { isVariant: true }),
      g5Match("iscream", 10, "Where is the library?", "도서관이 어디에 있나요?", { defaultSlotId: "library" }),
      g5Match("visang", 11, "Where is the Fun Park?", "펀 파크가 어디에 있나요?", { isVariant: true }),
      g5Match("ybm-kim", 11, "Where is the library?", "도서관이 어디에 있나요?", { defaultSlotId: "library" }),
      g5Match("ybm-choi", 9, "Where is the baseball park?", "야구장이 어디에 있나요?", { defaultSlotId: "baseball-park" }),
    ],
    examples: [
      { english: "Where is the library? — Go straight two blocks and turn right.", korean: "도서관이 어디 있나요? — 두 블록 직진해서 오른쪽으로 도세요.", emoji: "🏛️" },
      { english: "It's next to the bank.", korean: "은행 옆에 있어요.", emoji: "🏦" },
    ],
    teacherTip: "방향은 'left(왼쪽) / right(오른쪽)', 옆에 있다는 'next to', 맞은편·앞은 'in front of', 뒤는 'behind'예요!",
  },

  // ── 13. Dreams & Wishes (7 lessons: 4 want-to-be + 3 want-to-do variants) ──
  {
    id: "g5-p13",
    pattern: "What do you want to be? — I want to be ___.",
    korean: "무엇이 되고 싶나요? — 저는 ~이(가) 되고 싶어요.",
    grade: 5,
    curriculumCategory: "장래희망과 하고 싶은 일",
    topicTitleEn: "Dreams & Wishes",
    grammarFocus: "want to be + job & want to + base verb",
    grammarFocusKo: "장래희망은 'want to be a/an + 직업', 하고 싶은 일은 'want to + 동사원형'으로 말해요.",
    canonicalSentences: [
      "What do you want to be?",
      "I want to be a scientist.",
      "What do you want to do?",
    ],
    textbookMatches: [
      g5Match("donga", 12, "I want to be a farmer.", "농부가 되고 싶어요.", { defaultSlotId: "farmer" }),
      g5Match("cheonjae-ham", 12, "I want to be a scientist.", "과학자가 되고 싶어요.", { defaultSlotId: "scientist" }),
      g5Match("cheonjae-lee", 12, "I want to be a robot engineer.", "로봇 엔지니어가 되고 싶어요.", { isVariant: true }),
      g5Match("cheonjae-kim", 11, "I want to be a cook.", "요리사가 되고 싶어요.", { defaultSlotId: "cook" }),
      g5Match("iscream", 12, "I want to fly a drone.", "드론을 날리고 싶어요.", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "What do you want to do? — I want to ___.",
      }),
      g5Match("visang", 6, "I want to water the flowers.", "꽃에 물을 주고 싶어요.", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "What do you want to do? — I want to ___.",
      }),
      g5Match("ybm-choi", 12, "I want to go hiking.", "등산하러 가고 싶어요.", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "What do you want to do? — I want to ___.",
      }),
    ],
    examples: [
      { english: "I want to be a scientist.", korean: "과학자가 되고 싶어요.", emoji: "🔬" },
      { english: "I want to be a cook.", korean: "요리사가 되고 싶어요.", emoji: "👨‍🍳" },
      { english: "I want to go hiking.", korean: "등산하러 가고 싶어요.", emoji: "🥾" },
    ],
    teacherTip: "직업을 말할 때는 be를 넣고 'want to be a + 직업', 행동을 말할 때는 be 없이 'want to + 동사원형'을 써요!",
  },

  // ── 14. Free Time & Invitations (3 lessons) ──
  {
    id: "g5-p14",
    pattern: "Let's go ___. — Sounds good. / How about at ___?",
    korean: "우리 ~하러 가자. — 좋아! / ~시에 어때?",
    grade: 5,
    curriculumCategory: "자유시간과 약속 제안",
    topicTitleEn: "Free Time & Invitations",
    grammarFocus: "Let's go + -ing, How about...?, & What do you do in your free time?",
    grammarFocusKo: "함께 놀자고 제안하거나(Let's go -ing) 자유시간 취미를 말해요.",
    canonicalSentences: [
      "Let's go shopping.",
      "Let's go camping this weekend.",
      "What do you do in your free time?",
    ],
    textbookMatches: [
      g5Match("cheonjae-ham", 5, "Let's go shopping.", "쇼핑하러 가자.", { defaultSlotId: "go-shopping" }),
      g5Match("cheonjae-kim", 5, "Let's go camping this weekend.", "이번 주말에 캠핑 가자.", { isVariant: true }),
      g5Match("ybm-kim", 9, "What do you do in your free time?", "자유 시간에 무엇을 하나요?", {
        isVariant: true,
        isExplicitVariant: true,
        patternFrame: "What do you do in your free time? — I ___.",
      }),
    ],
    examples: [
      { english: "Let's go shopping. — Sounds good.", korean: "쇼핑하러 가자. — 좋은 생각이야.", emoji: "🛍️" },
      { english: "How about at two twenty?", korean: "2시 20분에 어때?", emoji: "🕑" },
      { english: "I ride a bike.", korean: "자전거를 타요.", emoji: "🚲" },
    ],
    teacherTip: "시간을 제안할 때는 'How about at + 시각?', 요일을 제안할 때는 'How about this + 요일?'을 써보세요!",
  },

  // ── 15. Health & Symptoms (2 lessons) ──
  {
    id: "g5-p15",
    pattern: "What's wrong? — I have a ___.",
    korean: "어디가 불편한가요? — 저는 ~이(가) 있어요.",
    grade: 5,
    curriculumCategory: "건강과 증상 말하기",
    topicTitleEn: "Health & Symptoms",
    grammarFocus: "What's wrong? / I have a + symptom & health advice",
    grammarFocusKo: "몸이 아픈 친구에게 'What's wrong?'으로 묻고 증상(a cold, a headache)과 조언을 말해요.",
    canonicalSentences: [
      "What's wrong?",
      "I have a headache.",
      "I have a cold.",
    ],
    textbookMatches: [
      g5Match("iscream", 11, "I have a headache.", "머리가 아파요.", { defaultSlotId: "headache" }),
      g5Match("ybm-kim", 10, "I have a cold.", "감기에 걸렸어요.", { defaultSlotId: "cold" }),
    ],
    examples: [
      { english: "What's wrong? — I have a headache.", korean: "어디가 아픈가요? — 머리가 아파요.", emoji: "🤕" },
      { english: "What's wrong? — I have a cold.", korean: "어디가 아픈가요? — 감기에 걸렸어요.", emoji: "🤧" },
      { english: "Take this medicine and get some rest.", korean: "이 약을 먹고 좀 쉬세요.", emoji: "💊" },
    ],
    teacherTip: "증상 앞에는 관사 a를 붙여요: a cold(감기), a fever(열), a headache(두통), a stomachache(복통), a toothache(치통).",
  },
];

export { getGrade5LessonSentences };
