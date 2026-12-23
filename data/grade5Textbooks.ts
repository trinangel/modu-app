/**
 * MODU — Grade 5 textbook curriculum (2022 revised, 9 active publishers, 108 lessons).
 *
 * Includes Visang (비상 / Woo). Single source of truth for lesson titles, grammar points,
 * expressions, Key Words, phonics targets (DongA/Mirae), and cultural/history notes (Cheonjae Ham).
 * Intentionally dependency-free at runtime (type imports only).
 */
import type { PublisherId } from "@/lib/types";

export type Grade5GrammarCategory =
  | "origin-spelling"
  | "permission-requests"
  | "possessives"
  | "routines-time"
  | "suggestions"
  | "favorites"
  | "food-ordering"
  | "future-will"
  | "past-simple"
  | "appearance-clothing"
  | "shopping-prices"
  | "house-existence"
  | "directions"
  | "dreams-health";

export const GRADE5_GRAMMAR_CATEGORIES: {
  id: Grade5GrammarCategory;
  labelKo: string;
  labelEn: string;
  emoji: string;
}[] = [
  { id: "origin-spelling", labelKo: "출신 나라 · 철자 (be from / spell)", labelEn: "Origin & Spelling", emoji: "🌍" },
  { id: "permission-requests", labelKo: "허락 · 요청 (Can I / May I)", labelEn: "Permission & Requests", emoji: "🙋" },
  { id: "possessives", labelKo: "소유 · 지시대명사 (Whose / 's / mine)", labelEn: "Possessives & Demonstratives", emoji: "🎒" },
  { id: "routines-time", labelKo: "일과 시각 · 자유시간 (What time do you)", labelEn: "Routines & Time", emoji: "⏰" },
  { id: "suggestions", labelKo: "제안 · 약속 (Let's / How about)", labelEn: "Suggestions & Plans", emoji: "🏕️" },
  { id: "favorites", labelKo: "좋아하는 과목 · 계절 (favorite / like -ing)", labelEn: "Favorites & Reasons", emoji: "📚" },
  { id: "food-ordering", labelKo: "음식 주문 · 권하기 (would like / want some)", labelEn: "Food Ordering & Offers", emoji: "🍽️" },
  { id: "future-will", labelKo: "미래 계획 (will / 'll)", labelEn: "Future Plans (will)", emoji: "☀️" },
  { id: "past-simple", labelKo: "과거 경험 · 불규칙 동사 (did / How was)", labelEn: "Past Simple Experiences", emoji: "🏖️" },
  { id: "appearance-clothing", labelKo: "외모 · 옷차림 (have/has / be wearing)", labelEn: "Appearance & Clothing", emoji: "👕" },
  { id: "shopping-prices", labelKo: "가격 · 쇼핑 (How much are)", labelEn: "Shopping & Prices", emoji: "💰" },
  { id: "house-existence", labelKo: "집 구조 · 존재 (There is / There are)", labelEn: "Rooms & Existence", emoji: "🏡" },
  { id: "directions", labelKo: "길 안내 · 위치 전치사 (Go straight / next to)", labelEn: "Directions & Locations", emoji: "🗺️" },
  { id: "dreams-health", labelKo: "장래희망 · 희망 · 건강 (want to / What's wrong)", labelEn: "Dreams, Wishes & Health", emoji: "🚀" },
];

export interface Grade5TextbookLesson {
  publisherId: PublisherId;
  lesson: number;
  title: string;
  grammarCategory: Grade5GrammarCategory;
  grammar: string;
  grammarKo: string;
  expressions: string[];
  keyWords: string[];
  phonics?: string;
  specialNote?: string;
}

const UPPER_PRESERVED = new Set([
  "I",
  "Australia",
  "Brazil",
  "Canada",
  "China",
  "Chinese",
  "Dokdo",
  "Earth",
  "Egypt",
  "English",
  "France",
  "India",
  "Italy",
  "Jeju-do",
  "Kenya",
  "Korea",
  "Korean",
  "Mexico",
  "New",
  "Zealand",
  "P.E.",
  "Thailand",
  "T-shirt",
  "TV",
  "U.K.",
  "U.S.",
  "Vietnam",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

function normalizeKeyWord(raw: string): string {
  const t = raw.trim().replace(/\s+/g, " ");
  if (!t) return "";
  if (UPPER_PRESERVED.has(t)) return t;
  return t
    .split(" ")
    .map((tok) => (UPPER_PRESERVED.has(tok) ? tok : tok.toLowerCase()))
    .join(" ");
}

function parseKeyWords(raw: string): string[] {
  const out: string[] = [];
  const push = (w: string) => {
    const norm = normalizeKeyWord(w);
    if (norm && !out.includes(norm)) out.push(norm);
  };
  for (const part of raw.split(",")) {
    const m = part.trim().match(/^(.+?)[([](.+?)[)\]]$/);
    if (m) {
      push(m[1]);
      push(m[2]);
    } else {
      push(part);
    }
  }
  return out;
}

function g5(
  publisherId: PublisherId,
  no: number,
  title: string,
  grammarCategory: Grade5GrammarCategory,
  grammar: string,
  grammarKo: string,
  expressions: string[],
  keyWords: string,
  opts?: { phonics?: string; specialNote?: string }
): Grade5TextbookLesson {
  return {
    publisherId,
    lesson: no,
    title,
    grammarCategory,
    grammar,
    grammarKo,
    expressions,
    keyWords: parseKeyWords(keyWords),
    ...(opts?.phonics ? { phonics: opts.phonics } : {}),
    ...(opts?.specialNote ? { specialNote: opts.specialNote } : {}),
  };
}

export const GRADE5_TEXTBOOK_LESSONS: Grade5TextbookLesson[] = [
  // ── 1. Cheonjae (Ham, 2022) — includes Into the World / History notes ─────
  g5(
    "cheonjae-ham", 1, "Where Are You From?", "origin-spelling",
    "be from + country & introducing a friend (This is my friend, ...)",
    "be from + 나라이름으로 출신 묻고 답하기 & 친구 소개하기",
    ["Where are you from? - I'm from Canada.", "This is my friend, Uju. - Nice to meet you."],
    "about, beautiful, country, cousin, from, guy, ride, team, together, well",
    { specialNote: "Into the World: 세계 여러 나라의 인사 문화와 국기 알아보기" }
  ),
  g5(
    "cheonjae-ham", 2, "What Are These?", "possessives",
    "Plural demonstratives (these / those) & plural nouns (They're + noun-s)",
    "복수 지시대명사 these/those & They're + 복수 명사",
    ["What are these/those? - They're buttons.", "How nice!"],
    "album, button, collect, cut, fork, kitchen, late, map, scissors, spoon, they",
    { specialNote: "Into the World: 세계 여러 나라의 생활 소품과 전통 공예품" }
  ),
  g5(
    "cheonjae-ham", 3, "Can I Take Pictures?", "permission-requests",
    "can for permission/requests (Can I + base verb?) & No problem.",
    "허락 구하기 (Can I + 동사원형?) & 응답 (Yes, you can. / No problem.)",
    ["Can I take pictures? - Yes, you can. / No, you can't.", "Thank you. - No problem."],
    "along, animal, borrow, bring, energy, grow, just, lake, piano, problem, see, star, vegetable, walk",
    { specialNote: "Into the World: 세계 박물관·공원 관람 에티켓" }
  ),
  g5(
    "cheonjae-ham", 4, "Whose Pen Is This?", "possessives",
    "Possessive question (whose), possessive 's (Amy's), & possessive pronoun (mine)",
    "소유 묻기 (whose), 소유격 's (Amy's), 소유대명사 (mine)",
    ["Whose pen is this/that? - It's Amy's. / It's mine.", "No, it's Uju's textbook."],
    "airplane, bear, boat, key, old, out, phone, return, space, textbook, tiger, top, with",
    { specialNote: "Into the World: 분실물 센터와 물건 주인 찾기 문화" }
  ),
  g5(
    "cheonjae-ham", 5, "Let's Go Shopping", "suggestions",
    "Suggestions (Let's go + -ing), How about at + time?, & polite refusal",
    "함께 하자고 제안하기 (Let's go -ing) & 시간 제안 (How about at...?)",
    ["Let's go shopping. - Sounds good. / Sorry, but I'm busy.", "How about at two twenty?"],
    "around, board, but, camp, free, library, market, need, next, parent, present, rabbit, shop, start, ticket, tomorrow, week",
    { specialNote: "Into the World: 세계의 유명한 시장과 벼룩시장" }
  ),
  g5(
    "cheonjae-ham", 6, "What Will You Do This Summer?", "future-will",
    "Future will / 'll + base verb for summer plans",
    "미래 조동사 will / 'll + 동사원형으로 방학 계획 말하기",
    ["What will you do this summer? - I'll join a science camp.", "Have a good time."],
    "banh mi, beach, delicious, join, learn, live, project, science, sport, summer, visit",
    { specialNote: "Into the World: 베트남 반미(banh mi) 등 세계 여름 음식과 여행지" }
  ),
  g5(
    "cheonjae-ham", 7, "I Went to a Watermelon Festival", "past-simple",
    "Past simple irregulars (went, swam) & asking impressions (How was...?)",
    "과거시제 불규칙 동사 (went, swam) & 소감 묻기 (How was...?)",
    ["What did you do this summer? - I swam in the sea.", "How was your weekend? - It was good / great."],
    "chocolate, family, festival, grape, last, pick, sea, watermelon, weekend, year, yesterday",
    { specialNote: "Into the History / World: 지역 축제와 세계의 여름 축제" }
  ),
  g5(
    "cheonjae-ham", 8, "What Would You Like?", "food-ordering",
    "Polite ordering (What would you like? / I'd like...) & Do you want some more?",
    "공손한 주문 표현 (would like / I'd like) & 추가 권유하기",
    ["What would you like? - I'd like a fruit salad.", "Do you want some more? - Yes, please. / No, thanks."],
    "all, beef, cake, chip, choose, feel, fish, fruit, meat, or, sandwich, sell, spaghetti, steak, tasty, would",
    { specialNote: "Into the World: 세계 여러 나라의 식사 예절과 대표 음식" }
  ),
  g5(
    "cheonjae-ham", 9, "They Are Twenty Thousand Won", "shopping-prices",
    "Plural price questions (How much are...?) & They're + amount + won",
    "복수 물건 가격 묻고 답하기 (How much are...? / They're ... won)",
    ["How much are the pants? - They're twenty thousand won.", "What color do you want? - I want red, please."],
    "ahead, cheap, glass, glove, only, pants, ribbon, sale, sock",
    { specialNote: "Into the World: 세계 여러 나라의 화폐 단위와 시장 문화" }
  ),
  g5(
    "cheonjae-ham", 10, "What Time Do You Get Up?", "routines-time",
    "Present simple routines & What time do you...? / at + time",
    "현재시제 일과 표현 & What time do you...? / at + 시각",
    ["What time do you get up? - I get up at 8.", "Really?"],
    "bake, early, fresh, get, home, hour, job, practice, really, study, tonight",
    { specialNote: "Into the World: 세계 여러 나라의 시차와 하루 일과" }
  ),
  g5(
    "cheonjae-ham", 11, "My Favorite Subject Is Math", "favorites",
    "favorite + noun & I'm good at + verb-ing",
    "가장 좋아하는 과목 (favorite subject) & 잘하는 것 (be good at -ing)",
    ["What's your favorite subject? - My favorite subject is math.", "I'm good at drawing pictures."],
    "difficult, drone, favorite, food, math, speak, subject, thing",
    { specialNote: "Into the World: 세계 초등학생들이 배우는 다양한 과목" }
  ),
  g5(
    "cheonjae-ham", 12, "What Do You Want to Be?", "dreams-health",
    "want to be + a/an + job & I like + verb-ing",
    "want to be + 직업으로 장래희망 말하기 & I like + 동사-ing",
    ["What do you want to be? - I want to be a scientist.", "I like doing science projects."],
    "act, character, design, dream, future, listen, people, place, story, train, travel, video",
    { specialNote: "Into the History: 역사 속 인물과 미래를 여는 직업 탐색" }
  ),

  // ── 2. Cheonjae (Kim, 2022) ───────────────────────────────────────────────
  g5(
    "cheonjae-kim", 1, "I'm from Spain", "origin-spelling",
    "be from + country & How do you spell your name?",
    "be from + 나라이름 & 이름 철자 묻고 답하기 (spell)",
    ["Where are you from? - I'm from Korea.", "How do you spell your name? - Y-E-J-I."],
    "again, animal, from, new, old, spell, year"
  ),
  g5(
    "cheonjae-kim", 2, "Do You Want Some Soup?", "food-ordering",
    "Offering food (Do you want some...?) & polite invitation (Please try some...)",
    "음식 권하기 (Do you want some...?) & 맛보기 권유 (Please try some...)",
    ["Do you want some soup? - Yes, please. / No, thanks.", "Please try some soup."],
    "beef steak, candy, delicious, full, ice cream, idea, juice, milk, sandwich, some, soup, sugar, try, with"
  ),
  g5(
    "cheonjae-kim", 3, "Can I Sit Here?", "permission-requests",
    "can for permission (Can I sit here?) & Sure / No problem.",
    "허락 요청 (Can I...?) & 긍정·거절 응답 (Sure / No problem.)",
    ["Can I sit here? - Yes [Sure], you can. / Sorry, you can't.", "No problem."],
    "borrow, bring, but, chocolate, drink, excuse, food, fun, headphones, later, problem, restroom, take, use, video"
  ),
  g5(
    "cheonjae-kim", 4, "Whose Bottle Is This?", "possessives",
    "whose, possessive 's, mine, & describing features (It has...)",
    "소유 묻기 (whose), 's/mine, 특징 묘사 (It has...)",
    ["Whose bottle is this? - It's Lena's.", "Is this your bottle? - Yes, it's mine. / No, it's not mine.", "It has a yellow star."],
    "airplane, backpack, bottle, brown, flower, glass, hairpin, heart, mouse, rabbit, scissors, star, textbook, they, toothbrush, wait"
  ),
  g5(
    "cheonjae-kim", 5, "Let's Go Camping", "suggestions",
    "Suggestions (Let's go + -ing) & How about this + day?",
    "제안하기 (Let's go camping) & 요일 제안 (How about this...?)",
    ["Let's go camping this weekend. - Sounds great. / Sorry, I can't.", "How about this Tuesday?"],
    "about, camp, hike, in-line skate, mountain, music, need, park, river, shop, ski, tomorrow, weekend, world"
  ),
  g5(
    "cheonjae-kim", 6, "What Time Do You Get Up?", "routines-time",
    "Present simple routines & What time do you...? / at + time",
    "현재시제 일과 표현 & What time do you...? / at + 시각",
    ["What time do you get up? - I get up at six.", "That's very early."],
    "after, check, early, homework, letter, math, news, people, say, study, tell, then, together, violin, work, write"
  ),
  g5(
    "cheonjae-kim", 7, "I Went to the Beach", "past-simple",
    "Past simple irregular (went) & How was it?",
    "과거시제 불규칙 동사 (went) & 소감 묻기 (How was it?)",
    ["What did you do during the vacation? - I went to the beach.", "How was it? - It was fun."],
    "beach, boring, during, free, house, last, movie, seafood, talk, vacation, visit, yesterday"
  ),
  g5(
    "cheonjae-kim", 8, "My Favorite Subject Is Science", "favorites",
    "favorite + subject & I like + verb-ing",
    "좋아하는 과목 묻고 답하기 & I like + 동사-ing",
    ["What's your favorite subject? - My favorite subject is science.", "I like reading science books."],
    "fall, favorite, fruit, kiwi, listen, science, season, speak, sport, spring, subject, tree, warm"
  ),
  g5(
    "cheonjae-kim", 9, "What's in the Bedroom?", "house-existence",
    "There is + singular / There are + plural & rooms of the house",
    "There is(단수) / There are(복수)로 집 안 물건 설명하기",
    ["What's in the bedroom? - There is a bookshelf. / There are two chairs.", "This is the kitchen."],
    "bathroom, bathtub, garden, guitar, kitchen, living room, same"
  ),
  g5(
    "cheonjae-kim", 10, "Where Is the Bookstore?", "directions",
    "Directions (Go straight... turn right) & prepositions (on your left, next to)",
    "길 안내 표현 (Go straight / turn right) & 위치 전치사 (next to, on your left)",
    ["Where is the bookstore? - Go straight two blocks and turn right at the park. It's on your left.", "It's next to the bank."],
    "bank, block, bridge, by, cross, festival, in front of, left, library, next to, store, straight, ticket office, turn"
  ),
  g5(
    "cheonjae-kim", 11, "I Want to Be a Cook", "dreams-health",
    "want to be + a/an + job & want to + base verb",
    "want to be + 직업 & want to + 동사원형으로 이유 말하기",
    ["What do you want to be? - I want to be a cook.", "I want to make food."],
    "actor, change, design, doctor, dream, exercise, first, fly, hour, pilot, sick, woman"
  ),
  g5(
    "cheonjae-kim", 12, "I Will Join a Ski Camp", "future-will",
    "Future will + base verb for winter plans & That sounds fun.",
    "미래 조동사 will + 동사원형으로 겨울방학 계획 말하기",
    ["What will you do this winter? - I will join a ski camp.", "That sounds fun."],
    "bus, careful, clear, coding, dear, join, learn, little, stay, trip, will, winter"
  ),

  // ── 3. Cheonjae (Lee, 2022) ───────────────────────────────────────────────
  g5(
    "cheonjae-lee", 1, "Where Are You From?", "origin-spelling",
    "be from + country & greeting How's it going?",
    "be from + 나라이름 & 안부 인사 (How's it going?)",
    ["Where are you from? - I'm from Kenya.", "How's it going? - I'm fine. / Very well. / Not bad."],
    "bad, dress, fine, from, people, ready, space, study, well"
  ),
  g5(
    "cheonjae-lee", 2, "I'd Like a Chicken Sandwich", "food-ordering",
    "May I take your order? / I'd like... & describing taste",
    "주문 받기·하기 (May I take your order? / I'd like) & 맛 묘사",
    ["May I take your order? - I'd like a chicken sandwich.", "It's spicy."],
    "cheese, chocolate, cream, delicious, forest, fruit, ice, may, order, salad, salt, sandwich, soup, sour, spicy, take, would"
  ),
  g5(
    "cheonjae-lee", 3, "Whose Jacket Is This?", "possessives",
    "whose + noun is this? & possessive 's (Ella's, Huy's)",
    "소유 묻고 답하기 (Whose ~ is this? / It's ~'s.)",
    ["Whose helmet is this? - It's Ella's.", "No, it's Huy's helmet."],
    "bottle, glass, helmet, jacket, star, toothbrush"
  ),
  g5(
    "cheonjae-lee", 4, "What Time Do You Go to Bed?", "routines-time",
    "Present simple routines (What time do you...?) & How about you?",
    "일과 시각 묻고 답하기 (What time do you...?) & 되묻기 (How about you?)",
    ["What time do you walk your dog? - I walk my dog at 4:20.", "How about you?"],
    "about, early, every, exercise, get, read, see, with"
  ),
  g5(
    "cheonjae-lee", 5, "My Favorite Subject Is Art", "favorites",
    "favorite + subject & I like + verb-ing",
    "가장 좋아하는 과목 & I like + 동사-ing",
    ["What's your favorite subject? - My favorite subject is art.", "I like drawing pictures."],
    "baseball, basketball, bird, favorite, game, math, number, science, soccer, song, sport, story, subject, write"
  ),
  g5(
    "cheonjae-lee", 6, "What Will You Do This Summer?", "future-will",
    "Future will / 'll + base verb for summer plans",
    "미래 표현 will / 'll + 동사원형으로 여름 계획 말하기",
    ["What will you do this summer? - I'll learn taekwondo.", "That sounds fun."],
    "animal, beach, boat, busy, camp, family, food, jam, join, learn, lesson, live, museum, pick, ride, sound, summer, thing, travel, visit, will"
  ),
  g5(
    "cheonjae-lee", 7, "I Visited My Cousin", "past-simple",
    "Past simple regular (visited) & How was your vacation?",
    "과거시제 규칙 동사 (visited) & 방학 소감 묻고 답하기",
    ["What did you do during the vacation? - I visited my cousin in Australia.", "How was your vacation? - It was great."],
    "but, cousin, during, flower, last, love, movie, park, sea, uncle, weekend"
  ),
  g5(
    "cheonjae-lee", 8, "How Much Are These Pants?", "shopping-prices",
    "How much are these...? & They're + amount + dollars",
    "복수 물건 가격 묻기 (How much are these...?) & 달러 단위 가격",
    ["How much are these rain boots? - They're thirty-seven dollars.", "They're cheap."],
    "boot, buy, change, expense, jeans, need, pants, short, sock, thirteen"
  ),
  g5(
    "cheonjae-lee", 9, "Can I Take a Picture?", "permission-requests",
    "can for permission (Can I take a picture?) & Go ahead.",
    "허락 구하기 (Can I...?) & 허용 표현 (Go ahead.)",
    ["Can I take a picture? - Yes, you can. / Sorry, you can't.", "Go ahead."],
    "ahead, borrow, bring, computer, first, piano, restroom, say, use"
  ),
  g5(
    "cheonjae-lee", 10, "She Has Long Straight Hair", "appearance-clothing",
    "have/has for appearance & present continuous (be wearing)",
    "외모 묘사 (have/has) & 옷차림 (be wearing)",
    ["What does he/she look like? - He/She has short curly hair.", "What is he/she wearing? - He's/She's wearing a red T-shirt."],
    "air, curl, hair, long, show, skirt, straight, T-shirt, wear"
  ),
  g5(
    "cheonjae-lee", 11, "Where Is the Market?", "directions",
    "Directions (Go straight... turn left) & It's on your right.",
    "길 안내 (Go straight / turn left) & 방향 표현 (on your right)",
    ["Where is the ice cream shop? - Go straight two blocks and turn left. It's on your right.", "No problem."],
    "birth, block, hurry, left, library, map, market, next, problem, right, shop, turn"
  ),
  g5(
    "cheonjae-lee", 12, "I Want to Be a Robot Engineer", "dreams-health",
    "want to be + job & want to + base verb",
    "장래희망 말하기 (want to be) & 하고 싶은 일 (want to + 동사원형)",
    ["What do you want to be? - I want to be a robot engineer.", "I want to make cool robots."],
    "astronaut, design, engineer, future, job, put, safe, sick"
  ),

  // ── 4. DongA (Jeong, 2022) — with phonics ─────────────────────────────────
  g5(
    "donga", 1, "I'm from Australia", "origin-spelling",
    "be from + country & How do you spell your name?",
    "be from + 나라이름 & 철자 묻고 답하기 (spell)",
    ["Where are you from? - I'm from Australia.", "How do you spell your name? - O-L-I-V-I-A."],
    "art, from, key, love, music, ring, spell, well, write",
    { phonics: "fr /fr/" }
  ),
  g5(
    "donga", 2, "Whose Sock Is This?", "possessives",
    "whose + noun is this? & possessive 's (Rani's)",
    "소유 묻고 답하기 (Whose ~ is this? / It's ~'s.)",
    ["Whose sock is this? - It's Rani's.", "I have no idea."],
    "backpack, button, full, guitar, helmet, idea, notebook, sock, wear, world",
    { phonics: "ck /k/" }
  ),
  g5(
    "donga", 3, "I Get Up at 5", "routines-time",
    "Present simple routines & What time do you get up? / at + time",
    "현재시제 일과 표현 & What time do you...? / Same here.",
    ["What time do you get up? - I get up at 7.", "Same here."],
    "all, but, early, farm, garden, get, home, homework, hour, live, next, park, same, see",
    { phonics: "i-e /aɪ/" }
  ),
  g5(
    "donga", 4, "Can I Borrow Your Cap?", "permission-requests",
    "can for requests/permission (Can I borrow...?) & No problem.",
    "허락·빌리기 요청 (Can I borrow...?) & 응답 (No problem.)",
    ["Can I borrow your pen? - Yes, you can. / Sure. / Sorry, you can't.", "No problem."],
    "beautiful, borrow, candy, drink, fork, problem, restroom, river, sandwich, say, slow, some, take, they",
    { phonics: "ow /oʊ/" }
  ),
  g5(
    "donga", 5, "My Favorite Subject Is Art", "favorites",
    "favorite + subject & I like + verb-ing",
    "좋아하는 과목 묻고 답하기 & I like + 동사-ing",
    ["What's your favorite subject? - My favorite subject is art.", "I like drawing pictures."],
    "answer, catch, favorite, goalkeeper, math, number, right, science, song, sport, student, subject, talk",
    { phonics: "ng /ŋ/" }
  ),
  g5(
    "donga", 6, "I'll Go Camping", "future-will",
    "Future will / 'll + base verb & I can't wait.",
    "미래 표현 will / 'll + 동사원형 & 기대 표현 (I can't wait.)",
    ["What will you do this summer? - I'll go camping.", "I can't wait."],
    "beach, camp, fun, join, learn, market, sea, season, summer, trip, video, visit, wait, weekend, will, winter",
    { phonics: "er /ər/" }
  ),
  g5(
    "donga", 7, "I Went to the Beach", "past-simple",
    "Past simple irregular (went) & How was it?",
    "과거시제 불규칙 동사 (went) & 소감 묻기 (How was it?)",
    ["What did you do last summer? - I went to the beach.", "How was it? - It was great."],
    "again, along, animal, delicious, family, festival, last, movie, space, with, yesterday",
    { phonics: "gr /gr/" }
  ),
  g5(
    "donga", 8, "How Much Are These Pants?", "shopping-prices",
    "How much are these...? & asking size (What size do you want?)",
    "복수 가격 묻기 (How much are these...?) & 사이즈 묻고 답하기",
    ["How much are these pants? - They're 30,000 won.", "What size do you want? - I want a medium."],
    "glasses, gloves, large, medium, pants, sale, shorts, size, so, soft, try",
    { phonics: "th /θ/" }
  ),
  g5(
    "donga", 9, "What Does He Look Like?", "appearance-clothing",
    "have/has for appearance & present continuous (be wearing)",
    "외모 묘사 (have/has) & 옷차림 (be wearing)",
    ["What does he look like? - He has blue eyes and short curly hair.", "He's wearing a yellow jacket and white pants."],
    "brave, brown, curly, dress, eye, gray, hair, kind, listen, long, people, straight",
    { phonics: "bl /bl/" }
  ),
  g5(
    "donga", 10, "There Is a Bed in the Bedroom", "house-existence",
    "There is + singular + in + room",
    "There is + 단수 명사로 방 안 물건 위치 말하기",
    ["There is a bed in the bedroom.", "How nice!"],
    "bath, comic, computer, hand, kitchen, move, sink, stay, wash",
    { phonics: "th /ð/" }
  ),
  g5(
    "donga", 11, "Where Is Happy Park?", "directions",
    "Directions (Go straight two blocks and turn right) & next to",
    "길 안내 (Go straight / turn right) & 위치 전치사 (on your left, next to)",
    ["Where is the park? - Go straight two blocks and turn right. It's on your left.", "It's next to the library."],
    "air, ask, block, buy, city, excuse, hospital, left, library, museum, need, old, start, thing, turn",
    { phonics: "ar /ɑːr/" }
  ),
  g5(
    "donga", 12, "I Want to Be a Pilot", "dreams-health",
    "want to be + a/an + job & want to + base verb",
    "장래희망 말하기 (want to be) & 하고 싶은 일 (want to + 동사원형)",
    ["What do you want to be? - I want to be a farmer.", "I want to grow vegetables."],
    "airplane, build, care, doctor, firefighter, floor, grow, job, pilot, program, story, travel, vegetable",
    { phonics: "st /st/" }
  ),

  // ── 5. I-ScreaM (Park, 2022) ──────────────────────────────────────────────
  g5(
    "iscream", 1, "Where Are You From?", "origin-spelling",
    "be from + country & How do you spell your name?",
    "be from + 나라이름 & 이름 철자 묻고 답하기",
    ["Where are you from? - I'm from France.", "How do you spell your name? - S-U-H-O."],
    "Australia, Brazil, China, France, India, Kenya, Korea, U.S., animal, brown, computer, from, gray, kick, New Zealand, spell"
  ),
  g5(
    "iscream", 2, "Can I Use Your Camera?", "permission-requests",
    "can for permission (Can I use...?) & prohibition (You can't touch this.)",
    "허락 구하기 (Can I use...?) & 금지 안내 (You can't touch this.)",
    ["Can I use your camera? - Yes(Sure), you can. / Sorry, you can't.", "You're welcome.", "You can't touch this."],
    "bring, camera, chocolate, drink, food, museum, painting, palace, restroom, use, wait, water, welcome"
  ),
  g5(
    "iscream", 3, "What's in the Living Room?", "house-existence",
    "What's in the...? & There is + singular + in + room",
    "방 안 물건 묻고 답하기 (What's in the...? / There is...)",
    ["What's in the living room? - There is a TV in the living room.", "What a nice house!"],
    "bathroom, bedroom, garden, kitchen, table, toothbrush, chair, cookie, cup, flower, house, traditional"
  ),
  g5(
    "iscream", 4, "Whose Cap Is This?", "possessives",
    "whose + noun is this? & possessive 's (Paul's)",
    "소유 묻고 답하기 (Whose ~ is this? / It's ~'s.)",
    ["Whose cap is this? - It's Paul's.", "I see."],
    "cap, glasses, scissors, textbook, umbrella, big, long, shirt, shoes, these, warm, whose"
  ),
  g5(
    "iscream", 5, "I Get Up at Seven", "routines-time",
    "Present simple routines (What time do you...?) & at + time",
    "일과 시각 묻고 답하기 (What time do you...?) & Me, too.",
    ["What time do you get up? - I get up at 7:30.", "Me, too."],
    "get, up, breakfast, school, come, home, homework, bed, time"
  ),
  g5(
    "iscream", 6, "What Will You Do This Summer?", "future-will",
    "Future will + base verb for summer plans",
    "미래 표현 will + 동사원형으로 여름방학 계획 말하기",
    ["What will you do this summer? - I will take a robot class.", "Have a good time!"],
    "camping, beach, join, club, robot, class, visit, aunt, summer, uncle, will"
  ),
  g5(
    "iscream", 7, "I Went to Jeju-do", "past-simple",
    "Past simple irregulars (went, ate, saw, swam) & How was it?",
    "과거시제 불규칙 동사 (went) & 여행 소감 묻고 답하기",
    ["What did you do last summer? - I went to Jeju-do.", "How was it? - It was great."],
    "eat, pizza, make, cookie, play, soccer, see, movie, swim, beach, go, Jeju-do, last, people, travel, yesterday"
  ),
  g5(
    "iscream", 8, "What's Your Favorite Subject?", "favorites",
    "favorite + subject & I like to + base verb",
    "좋아하는 과목 묻고 답하기 & I like to + 동사원형",
    ["What's your favorite subject? - My favorite subject is P.E.", "I like to look at the stars."],
    "art, English, Korean, math, music, P.E., science, favorite, look, listen, song, star, subject"
  ),
  g5(
    "iscream", 9, "How Much Are These Shoes?", "shopping-prices",
    "Can I help you? & How much are these...? / They're ... won",
    "가게 응대 (Can I help you?) & 복수 가격 묻고 답하기",
    ["Can I help you? - Yes, please.", "How much are these shoes? - They're forty thousand won."],
    "cheap, fifty, market, pants, shorts, thousand, try, won"
  ),
  g5(
    "iscream", 10, "Where Is the Library?", "directions",
    "Directions (Go straight... turn right) & Excuse me.",
    "길 묻고 안내하기 (Go straight / turn right / on your left)",
    ["Where is the library? - Go straight two blocks and turn right. It's on your left.", "Excuse me."],
    "straight, left, right, block, corner, bank, hospital, library, museum, park, restaurant"
  ),
  g5(
    "iscream", 11, "I Have a Headache", "dreams-health",
    "What's wrong? / I have a + symptom & health advice",
    "건강·증상 묻고 답하기 (What's wrong? / I have a...) & 조언하기",
    ["What's wrong? - I have a headache.", "That's too bad.", "Take this medicine and get some rest."],
    "cold, fever, headache, runny, rest, medicine, more, sleep, thirsty, tired, wrong"
  ),
  g5(
    "iscream", 12, "What Do You Want to Do?", "dreams-health",
    "want to + base verb for wishes & activities",
    "하고 싶은 일 묻고 답하기 (What do you want to do? / I want to...)",
    ["What do you want to do? - I want to fly a drone.", "I have no idea."],
    "bake, clean, fly, invite, learn, travel, beautiful, drone, drum, during, snowman, want, winter, wish"
  ),

  // ── 6. Mirae (Kang, 2022) — with phonics ──────────────────────────────────
  g5(
    "mirae", 1, "I'm from Korea", "origin-spelling",
    "be from + country & How do you spell your name?",
    "be from + 나라이름 & 이름 철자 묻고 답하기",
    ["Where are you from? - I'm from Korea.", "How do you spell your name? - S-O-P-H-I-A."],
    "Korea, Canada, Italy, Mexico, Thailand, U.S.",
    { phonics: "fr /fr/" }
  ),
  g5(
    "mirae", 2, "Can I Take a Picture?", "permission-requests",
    "can for requests/permission (Can I borrow...?) & No problem.",
    "허락·요청하기 (Can I...?) & 응답 (Sure, you can. / No problem.)",
    ["Can I borrow your pen? - Sure, you can. / Sorry, you can't.", "Thanks a lot. - No problem."],
    "borrow, bring, have some juice, touch, take a picture, sit here",
    { phonics: "ch /tʃ/" }
  ),
  g5(
    "mirae", 3, "Whose Bottle Is This?", "possessives",
    "whose + noun is this? & possessive 's (Jay's)",
    "소유 묻고 답하기 (Whose ~ is this? / It's ~'s.)",
    ["Whose bottle is this? - It's Jay's.", "I have no idea."],
    "backpack, bottle, button, jacket, phone, textbook",
    { phonics: "ph /f/" }
  ),
  g5(
    "mirae", 4, "My Favorite Subject Is P.E.", "favorites",
    "favorite + subject & I like + verb-ing",
    "좋아하는 과목 묻고 답하기 & I like + 동사-ing",
    ["What's your favorite subject? - My favorite subject is P.E.", "I like playing sports."],
    "English, Korean, P.E., art, math, music, science",
    { phonics: "ing /ɪŋ/" }
  ),
  g5(
    "mirae", 5, "What Would You Like?", "food-ordering",
    "Polite ordering (What would you like? / I'd like...) & taste adjectives",
    "음식 주문 표현 (would like / I'd like) & 맛 표현하기",
    ["What would you like? - I'd like curry.", "It's spicy."],
    "cheese pizza, curry, ice cream, lemonade, salty, sour, spicy, sweet",
    { phonics: "sp /sp/" }
  ),
  g5(
    "mirae", 6, "What Will You Do This Summer?", "future-will",
    "Future will / 'll + base verb for summer plans",
    "미래 표현 will / 'll + 동사원형으로 여름방학 계획 말하기",
    ["What will you do this summer? - I'll go to the beach.", "That sounds great."],
    "go hiking, go to the beach, learn Chinese, ride a boat, take a piano class, visit my uncle",
    { phonics: "dr /dr/" }
  ),
  g5(
    "mirae", 7, "I Visited My Grandpa", "past-simple",
    "Past simple regular & irregular (visited, ate, made, took, went)",
    "과거시제 규칙·불규칙 동사 & 소감 묻기 (How was it?)",
    ["What did you do last summer? - I visited my grandpa.", "How was it? - It was fun."],
    "ate chicken, made a car, played basketball, took many pictures, visited my grandpa, went camping",
    { phonics: "gr /gr/" }
  ),
  g5(
    "mirae", 8, "He Has Short Curly Hair", "appearance-clothing",
    "have/has for appearance & present continuous (be wearing)",
    "외모 묘사 (have/has) & 옷차림 (be wearing)",
    ["What does she look like? - She has long curly hair.", "What is she wearing? - She's wearing a yellow skirt."],
    "curly hair, straight hair, brown, eyes, glasses, pants",
    { phonics: "ow /oʊ/" }
  ),
  g5(
    "mirae", 9, "There Is a Bed in the Bedroom", "house-existence",
    "There is / There are + noun + in + room",
    "There is / There are로 집 안 공간과 사물 말하기",
    ["There are flowers in the garden.", "How nice!"],
    "bath, spoon, bathroom, bedroom, garden, kitchen, living room",
    { phonics: "st /st/" }
  ),
  g5(
    "mirae", 10, "I Get Up at 7", "routines-time",
    "Present simple routines (What time do you...?) & at + time",
    "일과 시각 묻고 답하기 (What time do you...?) & 시각 표현",
    ["What time do you get up? - I get up at 7.", "That's very early!"],
    "get up, go to school, have lunch, exercise, do my homework, go to bed",
    { phonics: "all /ɔːl/" }
  ),
  g5(
    "mirae", 11, "Where Is the Restaurant", "directions",
    "Directions (Go straight one block and turn left) & next to",
    "길 안내 (Go straight / turn left) & 위치 전치사 (on your right, next to)",
    ["Where is the restaurant? - Go straight one block and turn left. It's on your right.", "It's next to the bank."],
    "bank, flower shop, hospital, library, park, restaurant",
    { phonics: "ght /t/" }
  ),
  g5(
    "mirae", 12, "What Season Do You Like?", "favorites",
    "Favorite season & giving reasons with because",
    "좋아하는 계절 묻고 답하기 & 이유 말하기 (because I can...)",
    ["What season do you like? - I like fall.", "I like summer because I can swim in the sea."],
    "season, spring, summer, fall, winter, snowman, colorful leaves",
    { phonics: "ea /iː/" }
  ),

  // ── 7. Visang (Woo, 2022) ─────────────────────────────────────────────────
  g5(
    "visang", 1, "Where Are You From?", "origin-spelling",
    "be from + country & How do you spell your name?",
    "be from + 나라이름 & 이름 철자 묻고 답하기",
    ["Where are you from? - I'm from Egypt.", "How do you spell your name? - E-B-O-N-E-E."],
    "Brazil, catch, climb, Egypt, France, golden, jungle, Korea, Thailand, U.S."
  ),
  g5(
    "visang", 2, "Whose Umbrella Is This?", "possessives",
    "whose + noun is this?, possessive 's, & mine",
    "소유 묻고 답하기 (whose / 's / mine)",
    ["Whose cap is this? - It's Eric's.", "No, it's mine."],
    "ball, brush, cap, game, notebook, pass, phone, shoe, travel, umbrella"
  ),
  g5(
    "visang", 3, "My Favorite Subject Is Art", "favorites",
    "favorite + subject & I like to + base verb",
    "좋아하는 과목 묻고 답하기 & I like to + 동사원형",
    ["What is your favorite subject? - My favorite subject is P.E.", "I like to play sports."],
    "art, back, badminton, baseball, basketball, bathhouse, English, favorite, Korean, math, music, P.E., problem, science, soccer"
  ),
  g5(
    "visang", 4, "She Has Long Curly Hair", "appearance-clothing",
    "have/has for appearance & present continuous (be wearing)",
    "외모 묘사 (have/has) & 옷차림 (be wearing)",
    ["What does she look like? - She has long curly hair.", "She is wearing a yellow shirt and green pants."],
    "big, brown, cool, curly, eye, glasses, hair, long, pants, play, shirt, short, smile, star, straight"
  ),
  g5(
    "visang", 5, "Can I Take a Picture", "permission-requests",
    "can for permission (Can I drink...?) & Please go ahead.",
    "허락 구하기 (Can I...?) & 허용 표현 (Please go ahead.)",
    ["Can I drink some water? - Yes, you can. / No, you can't.", "Please go ahead."],
    "ahead, apartment, badly, borrow, bring, catch, drink, picture, restroom, touch, water"
  ),
  g5(
    "visang", 6, "I Want to Grow Tomatoes", "dreams-health",
    "want to + base verb for goals & activities",
    "하고 싶은 일 묻고 답하기 (What do you want to do? / I want to...)",
    ["What do you want to do? - I want to water the flowers.", "How nice!"],
    "bird house, build, club, cut, everywhere, farm, flower, grow, hotel, join, start, together, tomato, water, win"
  ),
  g5(
    "visang", 7, "I Visited My Grandparents", "past-simple",
    "Past simple irregular (swam) & How was your summer?",
    "과거시제 불규칙 동사 (swam) & 여름방학 소감 묻기",
    ["What did you do last summer? - I swam at the beach.", "How was your summer? - It was good."],
    "beach, draw, fan, fishing, grandparent, grape, heavy, movie, pick, ride, see, swim, table tennis, watch"
  ),
  g5(
    "visang", 8, "What Time Do You Get Up?", "routines-time",
    "Present simple routines (What time do you...?) & at + time",
    "일과 시각 묻고 답하기 (What time do you...?) & 감탄 표현",
    ["What time do you get up? - I get up at 7.", "What a busy day!"],
    "bed, boat, check, full, homework, land, lunch, school, weather, work"
  ),
  g5(
    "visang", 9, "How Much Are These Socks?", "shopping-prices",
    "How much are these...? & May I help you?",
    "복수 물건 가격 묻고 답하기 & 가게 응대 (May I help you?)",
    ["How much are these socks? - They're 2,000 won.", "May I help you? - Yes, please."],
    "already, buy, hairpin, hat, jacket, need, planner, save, shorts, sock, sunglasses, think, use, want"
  ),
  g5(
    "visang", 10, "Would You Like Some Spaghetti?", "food-ordering",
    "Polite food offer (Would you like some...?) & taste adjectives",
    "공손한 음식 권유 (Would you like some...?) & 맛 표현하기",
    ["Would you like some spaghetti? - Yes, please. / No, thanks.", "It's sweet."],
    "cheese, chicken, colorful, cook, curry, delicious, eat, fry, onion, pizza, rice, salad, smell, soup, spaghetti"
  ),
  g5(
    "visang", 11, "Where Is The Fun Park", "directions",
    "Directions (Go straight... turn right) & next to / behind / in front of",
    "길 안내 (Go straight / turn right) & 위치 전치사 (next to, behind)",
    ["Where is the Fun Park? - Go straight one block and turn right.", "It's next to the restaurant."],
    "airplane, behind, bus stop, front, go, help, home, left, next, right, shopping center, take, ticket office, turn"
  ),
  g5(
    "visang", 12, "What Will You Do This Winter?", "future-will",
    "Future will / 'll + base verb for winter plans",
    "미래 표현 will / 'll + 동사원형으로 겨울 계획 말하기",
    ["What will you do this winter? - I'll join a ski camp.", "Have a good time."],
    "camp, class, history, ice fishing, meet, miss, museum, remember, river, ski, town, train, visit"
  ),

  // ── 8. YBM (Choi, 2022) ───────────────────────────────────────────────────
  g5(
    "ybm-choi", 1, "Where Are You From?", "origin-spelling",
    "be from + country & greeting Nice to meet you.",
    "be from + 나라이름 & 만나서 반가워요 인사하기",
    ["Where are you from? - I'm from Korea.", "Nice to meet you. - Nice to meet you, too."],
    "Australia, Brazil, Canada, France, Kenya, Korea, Vietnam, from, meet, welcome, teacher"
  ),
  g5(
    "ybm-choi", 2, "Can I Sit Here?", "permission-requests",
    "can for permission (Can I sit here?) & You're welcome.",
    "허락 구하기 (Can I...?) & 감사·응답 표현",
    ["Can I sit here? - Yes, you can. / Sorry, you can't.", "Thank you. - You're welcome."],
    "come in, ride a bike, sit here, take a picture, touch, try, use, bird, map, rope, show"
  ),
  g5(
    "ybm-choi", 3, "My Favourite Subject Is Music", "favorites",
    "favorite + subject & I like + verb-ing",
    "좋아하는 과목 묻고 답하기 & I like + 동사-ing",
    ["What's your favorite subject? - My favorite subject is music.", "I like singing songs."],
    "art, English, Korean, math, music, P.E., science, subject, problem, favorite"
  ),
  g5(
    "ybm-choi", 4, "What Time Do You Have Dinner?", "routines-time",
    "Present simple routines (What time do you...?) & How about you?",
    "일과 시각 묻고 답하기 & 되묻기 (How about you?)",
    ["What time do you get up? - I get up at 6:00.", "How about you?"],
    "get up, go to school, have a soccer lesson, get home, exercise, walk the dog, take a bath, have dinner, go to bed, twenty, thirty, forty, fifty"
  ),
  g5(
    "ybm-choi", 5, "Whose Bottle Is This?", "possessives",
    "whose + noun is this?, possessive 's, & describing patterns (It has...)",
    "소유 묻고 답하기 (whose / 's) & 물건 무늬 묘사 (It has...)",
    ["Whose bottle is this? - It's Amber's.", "It has pink hearts."],
    "bottle, glove, phone, shoe, umbrella, watch, circle, heart, star, find"
  ),
  g5(
    "ybm-choi", 6, "What Will You Do This Summer?", "future-will",
    "Future will + base verb for summer & Earth-saving plans",
    "미래 표현 will + 동사원형으로 여름방학 계획 말하기",
    ["What will you do this summer? - I will go to a science camp.", "That sounds good."],
    "pick up trash, save energy, turn off, use less plastic, beach, cousin, Earth, library, plan, science camp, summer, vacation, visit, will, sick"
  ),
  g5(
    "ybm-choi", 7, "I Went to Dokdo", "past-simple",
    "Past simple irregulars & regulars (ate, bought, rode, saw, swam, took, went, visited)",
    "과거시제 불규칙·규칙 동사 (went, rode, ate, bought, swam 등)",
    ["What did you do during the vacation? - I rode in a boat.", "It was fun."],
    "ate, bought, helped, met, picked, rode, saw, swam, took, visited, went, boat, festival, movie, watermelon, during, last, yesterday"
  ),
  g5(
    "ybm-choi", 8, "What Does He Look Like?", "appearance-clothing",
    "have/has for appearance & present continuous (be wearing)",
    "외모 묘사 (have/has) & 옷차림 (be wearing)",
    ["What does he look like? - He has short straight hair.", "He's wearing a green T-shirt."],
    "eye, glasses, pants, baseball park, wear, curly, long, short, straight"
  ),
  g5(
    "ybm-choi", 9, "Where Is the Baseball Park?", "directions",
    "Directions (Go straight and turn right) & on your left",
    "길 안내 (Go straight / turn right) & 방향 표현 (on your left)",
    ["Where is the baseball park? - Go straight and turn right. It's on your left.", "Excuse me."],
    "baseball park, block, bus stop, donut shop, market, place, store, story, excuse, turn, left, right, straight, next to"
  ),
  g5(
    "ybm-choi", 10, "How Much Are These Socks?", "shopping-prices",
    "How much are these...? & asking size (What size do you want?)",
    "복수 물건 가격 묻기 & 사이즈 묻고 답하기",
    ["How much are these gloves? - They're 10,000 won.", "What size do you want? - Small, please."],
    "socks, sale, size, cost, live, cheap, free, large"
  ),
  g5(
    "ybm-choi", 11, "What's in the Kitchen?", "house-existence",
    "What's in the...? & There is + singular + in + room",
    "방 안 물건 묻고 답하기 (What's in the...? / There is...)",
    ["What's in the kitchen? - There is a pot in the kitchen.", "Can you see me?"],
    "bathroom, bedroom, garden, house, kitchen, living room, album, hairdryer, pot, toothbrush, window, traditional"
  ),
  g5(
    "ybm-choi", 12, "What Do You Want to Do?", "dreams-health",
    "want to + base verb & Let's go + -ing",
    "하고 싶은 일 말하기 (want to + 동사원형) & 제안하기 (Let's go -ing)",
    ["What do you want to do? - I want to go hiking.", "Let's go camping."],
    "go camping, go fishing, go hiking, go iceskating, learn the guitar, make a video, take a walk, website, winter"
  ),

  // ── 9. YBM (Kim, 2022) ────────────────────────────────────────────────────
  g5(
    "ybm-kim", 1, "Where Are You From?", "origin-spelling",
    "be from + country & How do you spell your name?",
    "be from + 나라이름 & 이름 철자 묻고 답하기",
    ["Where are you from? - I'm from Brazil.", "How do you spell your name? - S-O-M-I-N."],
    "after, afternoon, from, kind, live, morning, new, spell, student, Australia, Brazil, Canada, France, Kenya, Korea, Thailand, U.K., U.S."
  ),
  g5(
    "ybm-kim", 2, "Whose Phone Is This?", "possessives",
    "whose + noun is this? & possessive 's (Inho's)",
    "소유 묻고 답하기 (Whose ~ is this? / It's ~'s.) & 확인 질문",
    ["Whose phone is this? - It's Inho's.", "Are you sure?"],
    "basket, brown, glasses, helmet, leg, little, put, shoe, sock, they, thing, turn"
  ),
  g5(
    "ybm-kim", 3, "My Favourite Subject Is Math", "favorites",
    "favorite + subject & I like to + base verb",
    "좋아하는 과목 묻고 답하기 & I like to + 동사원형",
    ["What's your favorite subject? - My favorite subject is math.", "I like to do math problems."],
    "design, difficult, favorite, history, join, math, movie, problem, social, subject"
  ),
  g5(
    "ybm-kim", 4, "What Time Do You Go Home?", "routines-time",
    "Present simple routines (What time do you...?) & How about at + time?",
    "일과 시각 묻고 답하기 & 시간 제안 (How about at...?)",
    ["What time do you go home? - I go home at 2:30.", "How about at 4:00?"],
    "animal, check, Earth, exercise, get, health, of, park, project, question, sick, space, tell, work, write"
  ),
  g5(
    "ybm-kim", 5, "I'd Like a Steak", "food-ordering",
    "Polite ordering (What would you like? / I'd like...) & taste adjectives",
    "음식 주문 (would like / I'd like) & 맛 묘사하기",
    ["What would you like? - I'd like a steak.", "It's salty."],
    "cheese, drink, food, fresh, juice, restaurant, salty, spaghetti, steak, sweet, train, watermelon, would"
  ),
  g5(
    "ybm-kim", 6, "What's in the Kitchen?", "house-existence",
    "There is + singular & May I come in? (permission)",
    "방 안 물건 묻고 답하기 (There is...) & 허락 구하기 (May I come in?)",
    ["What's in the kitchen? - There is a stove.", "May I come in? - Sure."],
    "around, bathroom, congratulate, dream, family, kitchen, may, mirror, move, night, room, star, stove, tent, there"
  ),
  g5(
    "ybm-kim", 7, "I Went on a Trip", "past-simple",
    "Past simple irregular (went on a trip) & How was your weekend?",
    "과거시제 불규칙 동사 (went) & 주말 소감 묻고 답하기",
    ["What did you do during the summer? - I went on a trip.", "How was your weekend? - It was great."],
    "boat, cousin, during, fall, forest, last, learn, market, next, river, sea, summer, visit, weekend, yesterday"
  ),
  g5(
    "ybm-kim", 8, "What Does He Look Like?", "appearance-clothing",
    "have/has for appearance & present continuous (be wearing)",
    "외모 묘사 (have/has) & 옷차림 (be wearing)",
    ["What does he look like? - He has short curly hair.", "She's wearing a yellow T-shirt."],
    "boy, careful, curly, eye, girl, hair, nose, over, painting, pants, ribbon, straight, wear"
  ),
  g5(
    "ybm-kim", 9, "I Ride a Bike", "routines-time",
    "Present simple free-time routines & Let's go + -ing",
    "자유시간 활동 묻고 답하기 (in your free time) & 제안 (Let's go -ing)",
    ["What do you do in your free time? - I ride a bike.", "Let's go hiking."],
    "activity, air, camp, fish, free, game, hike, lake, or, same, sport, video"
  ),
  g5(
    "ybm-kim", 10, "What's Wrong?", "dreams-health",
    "What's wrong? / I have a + symptom & health advice",
    "증상 묻고 답하기 (What's wrong? / I have a...) & 조언하기",
    ["What's wrong? - I have a cold.", "Get some sleep."],
    "cry, cut, feel, hard, headache, mouth, nurse, office, sleep, stomachache, toothache, understand, wrong"
  ),
  g5(
    "ybm-kim", 11, "Where Is the Library?", "directions",
    "Directions (Go straight one block and turn left) & next to",
    "길 안내 (Go straight / turn left) & 위치 전치사 (next to)",
    ["Where is the library? - Go straight one block and turn left.", "It's next to the bank."],
    "bank, block, corner, duck, excuse, fast, give, left, library, museum, place, sand, shop, toy"
  ),
  g5(
    "ybm-kim", 12, "What Will You Do This Winter?", "future-will",
    "Future will / 'll + base verb & I can't wait.",
    "미래 표현 will / 'll + 동사원형 & 기대 표현 (I can't wait.)",
    ["What will you do this winter? - I'll visit my cousins.", "I can't wait."],
    "all, as, bring, choose, city, college, dry, grow, need, plan, plant, ski, will, winter"
  ),
];

export function getGrade5PublisherLessons(
  publisherId: PublisherId
): Grade5TextbookLesson[] {
  return GRADE5_TEXTBOOK_LESSONS.filter(
    (l) => l.publisherId === publisherId
  ).sort((a, b) => a.lesson - b.lesson);
}

export function findGrade5Lesson(
  publisherId: PublisherId,
  lessonNo: number
): Grade5TextbookLesson | null {
  return (
    GRADE5_TEXTBOOK_LESSONS.find(
      (l) => l.publisherId === publisherId && l.lesson === lessonNo
    ) ?? null
  );
}

function expandGrade5Alternatives(raw: string): string[] {
  const v = raw.trim().replace(/\s+/g, " ");
  if (!v) return [];

  // 1) "Yes(Sure), you can." or "Yes [Sure], you can."
  let m = v.match(/\b(Yes|No)\s*[\[(]([^\]/)]+)[\])],\s*/i);
  if (m) {
    return [
      ...expandGrade5Alternatives(v.replace(m[0], `${m[1]}, `)),
      ...expandGrade5Alternatives(v.replace(m[0], `${m[2]}, `)),
    ];
  }

  // 2) "He's/She's" or "he/she" or "these/those" or "this/that"
  const norm = v
    .replace(/\bHe\/She's\b/g, "He's/She's")
    .replace(/\bShe\/He's\b/g, "She's/He's");

  // 3) Token-level slash expansion (e.g. "What are these/those?", "It was good / great.")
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

export function expandGrade5Expression(raw: string): string[] {
  const out: string[] = [];
  const normalizedRaw = raw
    .replace(/\bgood \/ great\b/gi, "good/great")
    .replace(/\bthese \/ those\b/gi, "these/those")
    .replace(/\bthis \/ that\b/gi, "this/that");
  const segments = normalizedRaw.split(/\s+-\s+|\s+\/\s+/);
  for (const seg of segments) {
    for (const variant of expandGrade5Alternatives(seg.trim())) {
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

export function getGrade5LessonSentences(l: Grade5TextbookLesson): string[] {
  const out: string[] = [];
  for (const raw of l.expressions) {
    for (const s of expandGrade5Expression(raw)) {
      if (!out.includes(s)) out.push(s);
    }
  }
  return out;
}

export function getGrade5SpeakableWords(l: Grade5TextbookLesson): string[] {
  return l.keyWords.filter((w) => w.length > 1);
}

// ── Grade 5 Slot-word selection (pulls options from each textbook lesson's Key Words) ──
export type Grade5SlotKind =
  | "country"
  | "permission-action"
  | "possessive-item"
  | "plural-item"
  | "routine-action"
  | "clock-time"
  | "subject"
  | "season"
  | "food-item"
  | "taste-adj"
  | "future-plan"
  | "past-action"
  | "past-adj"
  | "appearance-hair"
  | "clothing-item"
  | "plural-shop-item"
  | "room-item"
  | "room-name"
  | "place"
  | "job"
  | "wish-action"
  | "invite-activity"
  | "symptom";

export interface Grade5LessonSlotWord {
  word: string;
  english: string;
}

const g5Set = (s: string) => new Set(s.split(",").map((x) => x.trim()));

const G5_COUNTRIES = [
  "Korea", "Canada", "Australia", "Brazil", "China", "Egypt",
  "France", "India", "Italy", "Kenya", "Mexico", "New Zealand",
  "Thailand", "U.K.", "U.S.", "Vietnam",
];

const G5_PERMISSION_MAP: Record<string, string> = {
  "take a picture": "take a picture",
  "sit here": "sit here",
  "come in": "come in",
  "ride a bike": "ride a bike",
  "have some juice": "have some juice",
  borrow: "borrow your pen",
  bring: "bring my bag",
  use: "use your camera",
  touch: "touch this",
  drink: "drink some water",
  try: "try this",
};

const G5_POSSESSIVE_ITEMS = g5Set(
  "pen, bottle, jacket, sock, cap, umbrella, phone, backpack, textbook, helmet, brush, notebook, shoe, watch, glove, button, key"
);

const G5_PLURAL_ITEMS = g5Set(
  "button, fork, spoon, scissor, scissors, album, map, key"
);

const G5_ROUTINE_PHRASES = [
  "get up", "go to school", "have lunch", "go home", "get home",
  "do my homework", "have dinner", "take a bath", "walk the dog",
  "exercise", "go to bed",
];

const G5_SUBJECTS = ["English", "Korean", "math", "science", "art", "music", "P.E.", "history", "social"];
const G5_SEASONS = ["spring", "summer", "fall", "winter"];
const G5_FOODS = g5Set(
  "steak, spaghetti, sandwich, salad, soup, pizza, cheese pizza, curry, ice cream, lemonade, juice, milk, cake, chicken, beef, beef steak, candy, cookie, watermelon, fruit, seafood, bread, rice, fish"
);
const G5_TASTES = ["spicy", "salty", "sweet", "sour", "delicious", "tasty", "fresh"];
const G5_FUTURE_PHRASES = [
  "go camping", "go to the beach", "go hiking", "join a science camp",
  "join a ski camp", "learn Chinese", "ride a boat", "take a piano class",
  "visit my uncle", "visit my cousins", "pick up trash", "save energy",
];
const G5_PAST_PHRASES = [
  "went camping", "visited my grandpa", "played basketball", "took many pictures",
  "ate chicken", "made a car", "went to the beach", "swam in the sea",
  "rode in a boat", "went on a trip",
];
const G5_HAIR = ["long straight hair", "short straight hair", "long curly hair", "short curly hair"];
const G5_CLOTHES = [
  "a red T-shirt", "a green T-shirt", "a yellow T-shirt", "a yellow skirt",
  "a yellow jacket", "a yellow shirt", "green pants", "white pants", "blue jeans",
];
const G5_PLURAL_SHOP = g5Set("pants, socks, sock, gloves, glove, shoes, shoe, shorts, jeans, boots, boot, glasses, sunglasses");
const G5_ROOM_ITEMS = g5Set("bed, desk, chair, table, sofa, stove, pot, mirror, bathtub, sink, lamp, TV, guitar, toothbrush, flower");
const G5_ROOMS = ["bedroom", "living room", "kitchen", "bathroom", "garden"];
const G5_PLACES = g5Set(
  "library, bank, hospital, museum, park, restaurant, market, store, shop, flower shop, donut shop, bus stop, baseball park, ticket office, shopping center"
);
const G5_JOBS = g5Set(
  "scientist, cook, doctor, pilot, farmer, firefighter, engineer, actor, astronaut, teacher, singer, nurse"
);
const G5_WISH_PHRASES = [
  "go hiking", "go camping", "go fishing", "go iceskating",
  "learn the guitar", "make a video", "take a walk", "fly a drone",
  "water the flowers", "grow vegetables", "bake cookies", "travel",
];
const G5_INVITE_ACTIVITIES = [
  "go shopping", "go camping", "go hiking", "go fishing", "play soccer", "play basketball",
];
const G5_SYMPTOMS = [
  "a cold", "a fever", "a headache", "a stomachache", "a toothache", "a runny nose",
];

export function getGrade5LessonSlotWords(
  kind: Grade5SlotKind,
  l: Grade5TextbookLesson,
  max = 6
): Grade5LessonSlotWord[] {
  const kws = l.keyWords;
  const kwLower = new Set(kws.map((k) => k.toLowerCase()));
  const out: Grade5LessonSlotWord[] = [];
  const add = (word: string, english: string) => {
    if (!out.some((o) => o.english.toLowerCase() === english.toLowerCase())) {
      out.push({ word, english });
    }
  };

  switch (kind) {
    case "country":
      for (const c of G5_COUNTRIES) if (kws.includes(c)) add(c, c);
      break;
    case "permission-action":
      for (const w of kws) {
        const mapped = G5_PERMISSION_MAP[w.toLowerCase()];
        if (mapped) add(w, mapped);
      }
      break;
    case "possessive-item":
      for (const w of kws) if (G5_POSSESSIVE_ITEMS.has(w.toLowerCase())) add(w, w);
      break;
    case "plural-item":
      for (const w of kws) {
        const lw = w.toLowerCase();
        if (G5_PLURAL_ITEMS.has(lw)) {
          add(w, lw.endsWith("s") ? lw : `${lw}s`);
        }
      }
      break;
    case "routine-action":
      for (const r of G5_ROUTINE_PHRASES) if (kwLower.has(r)) add(r, r);
      break;
    case "clock-time":
      for (const t of ["6:00", "7:00", "7:30", "8:00", "4:20", "2:30"]) add(t, t);
      break;
    case "subject":
      for (const s of G5_SUBJECTS) if (kwLower.has(s.toLowerCase())) add(s, s);
      break;
    case "season":
      for (const s of G5_SEASONS) if (kwLower.has(s)) add(s, s);
      break;
    case "food-item":
      for (const w of kws) if (G5_FOODS.has(w.toLowerCase())) add(w, w);
      break;
    case "taste-adj":
      for (const t of G5_TASTES) if (kwLower.has(t)) add(t, t);
      break;
    case "future-plan":
      for (const p of G5_FUTURE_PHRASES) if (kwLower.has(p)) add(p, p);
      break;
    case "past-action":
      for (const p of G5_PAST_PHRASES) if (kwLower.has(p)) add(p, p);
      break;
    case "past-adj":
      for (const a of ["great", "fun", "good", "boring"]) if (kwLower.has(a)) add(a, a);
      break;
    case "appearance-hair":
      for (const h of G5_HAIR) add(h, h);
      break;
    case "clothing-item":
      for (const c of G5_CLOTHES) add(c, c);
      break;
    case "plural-shop-item":
      for (const w of kws) {
        const lw = w.toLowerCase();
        if (G5_PLURAL_SHOP.has(lw)) {
          const disp = lw === "sock" ? "socks" : lw === "glove" ? "gloves" : lw === "shoe" ? "shoes" : lw === "boot" ? "boots" : lw;
          add(disp, disp);
        }
      }
      break;
    case "room-item":
      for (const w of kws) if (G5_ROOM_ITEMS.has(w.toLowerCase())) add(w, w);
      break;
    case "room-name":
      for (const r of G5_ROOMS) if (kwLower.has(r)) add(r, r);
      break;
    case "place":
      for (const w of kws) if (G5_PLACES.has(w.toLowerCase())) add(w, w);
      break;
    case "job":
      for (const w of kws) if (G5_JOBS.has(w.toLowerCase())) add(w, w);
      break;
    case "wish-action":
      for (const p of G5_WISH_PHRASES) if (kwLower.has(p)) add(p, p);
      break;
    case "invite-activity":
      for (const a of G5_INVITE_ACTIVITIES) if (kwLower.has(a)) add(a, a);
      break;
    case "symptom":
      for (const s of ["cold", "fever", "headache", "stomachache", "toothache"]) {
        if (kwLower.has(s)) add(s, `a ${s}`);
      }
      if (kwLower.has("runny")) add("runny nose", "a runny nose");
      break;
  }

  return out.slice(0, max);
}
