/**
 * MODU — Grade 4 textbook curriculum (2022 revised, 8 active publishers, 90 lessons).
 *
 * Single source of truth for lesson titles, grammar points, expressions, Key Words,
 * and textbook phonics targets. Intentionally dependency-free at runtime (type imports only)
 * so both Next.js and `scripts/generate-audio.mjs` can import it directly.
 */
import type { PublisherId } from "@/lib/types";

export type Grade4GrammarCategory =
  | "greetings-intro"
  | "imperatives"
  | "feelings-be"
  | "suggestions"
  | "wants-offers"
  | "locations"
  | "possessives"
  | "time-days"
  | "present-continuous"
  | "prices"
  | "third-person-jobs"
  | "routines";

export const GRADE4_GRAMMAR_CATEGORIES: {
  id: Grade4GrammarCategory;
  labelKo: string;
  labelEn: string;
  emoji: string;
}[] = [
  { id: "greetings-intro", labelKo: "인사 · 안부 · 소개", labelEn: "Greetings & Introductions", emoji: "👋" },
  { id: "imperatives", labelKo: "명령문 · 금지 (Don't)", labelEn: "Imperatives & Warnings", emoji: "🚧" },
  { id: "feelings-be", labelKo: "Be동사 의문문 · 감정", labelEn: "Are you...? & Feelings", emoji: "😊" },
  { id: "suggestions", labelKo: "제안 (Let's)", labelEn: "Suggestions (Let's)", emoji: "⚽" },
  { id: "wants-offers", labelKo: "원하기 · 권하기 (want/some)", labelEn: "Offers & Wants", emoji: "🍕" },
  { id: "locations", labelKo: "위치 · 장소 전치사 (in/on/under)", labelEn: "Prepositions of Place", emoji: "📍" },
  { id: "possessives", labelKo: "지시사 · 소유격 (Is this your...?)", labelEn: "Demonstratives & Possessives", emoji: "🎒" },
  { id: "time-days", labelKo: "시각 · 요일 (What time/day)", labelEn: "Time & Days of the Week", emoji: "⏰" },
  { id: "present-continuous", labelKo: "현재진행형 (be + -ing)", labelEn: "Present Continuous", emoji: "🎨" },
  { id: "prices", labelKo: "가격 · 큰 수 (How much)", labelEn: "Prices & Numbers", emoji: "💰" },
  { id: "third-person-jobs", labelKo: "3인칭 단수 (do/does) · 직업 · 나이", labelEn: "3rd-Person & Occupations", emoji: "👩‍⚕️" },
  { id: "routines", labelKo: "주말 일과 (Simple Present)", labelEn: "Habitual Routines", emoji: "🚲" },
];

export interface Grade4SoundWorld {
  id: string;
  unit: string;
  phonics: string;
  sampleWords: string[];
  noteKo: string;
}

export const GRADE4_SOUND_WORLDS: Grade4SoundWorld[] = [
  { id: "sw1", unit: "Sound World 1", phonics: "ng / sh / ch", sampleWords: ["sing", "king", "ship", "fish", "chair", "catch"], noteKo: "받침처럼 울리는 ng와 입술을 내미는 sh·ch 소리" },
  { id: "sw2", unit: "Sound World 2", phonics: "ph / nk / th", sampleWords: ["phone", "photo", "bank", "think", "thirty", "thank"], noteKo: "f처럼 나는 ph, 콧소리 nk, 혀끝을 물고 내는 th" },
  { id: "sw3", unit: "Sound World 3", phonics: "nt / nd / fr", sampleWords: ["tent", "want", "and", "friend", "friend", "frog"], noteKo: "끝소리 겹자음 nt·nd와 첫소리 자음군 fr" },
  { id: "sw4", unit: "Sound World 4", phonics: "tw / sw / cl / pl", sampleWords: ["twelve", "twenty", "swim", "sweet", "clean", "clock", "play", "please"], noteKo: "두 자음이 이어지는 첫소리 자음군 tw·sw·cl·pl" },
];

export interface Grade4TextbookLesson {
  publisherId: PublisherId;
  lesson: number;
  title: string;
  grammar: string;
  grammarKo: string;
  grammarCategory: Grade4GrammarCategory;
  expressions: string[];
  keyWords: string[];
  phonics?: string;
}

const UPPER_PRESERVED = new Set([
  "I",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
  "T-shirt",
  "TV",
]);

function normalizeKeyWord(raw: string): string {
  const t = raw.trim().replace(/\s+/g, " ");
  if (!t) return "";
  if (UPPER_PRESERVED.has(t)) return t;
  // Preserve "T-shirt", "TV", or capitalized weekday inside multi-word phrase if present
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

function g4(
  publisherId: PublisherId,
  no: number,
  title: string,
  grammarCategory: Grade4GrammarCategory,
  grammar: string,
  grammarKo: string,
  expressions: string[],
  keyWords: string,
  phonics?: string
): Grade4TextbookLesson {
  return {
    publisherId,
    lesson: no,
    title,
    grammarCategory,
    grammar,
    grammarKo,
    expressions,
    keyWords: parseKeyWords(keyWords),
    phonics,
  };
}

export const GRADE4_TEXTBOOK_LESSONS: Grade4TextbookLesson[] = [
  // ── 1. Cheonjae (Lee, 2022)
  g4("cheonjae-lee", 1, "What's Your Name?", "greetings-intro", "Possessive determiners (your, my) & introducing someone (This is my...)", "소유격 your/my로 이름 묻고 답하기 & This is my~ 소개하기", ["Good morning (afternoon / evening).", "What's your name? - My name is Bruno.", "This is my friend, Siwu."], "afternoon, ball, catch, evening, friend, in, morning, name, together"),
  g4("cheonjae-lee", 2, "Don't Push, Please!", "imperatives", "Negative imperatives (Don't + base verb) & Be + adjective commands", "금지 명령문 (Don't + 동사원형) & Be + 형용사 주의 말하기", ["Don't push, please! - Okay. / I'm sorry.", "Be careful!"], "at, butterfly, careful, chair, eat, enter, fish, lion, push, ship, talk, touch"),
  g4("cheonjae-lee", 3, "Do You Want Some Pizza?", "wants-offers", "Do you want / What do you want + some with food nouns", "음식 권하기·묻기 (Do you want some~? / What do you want?)", ["Do you want some pizza? - Yes, please. / No, thanks.", "What do you want? - I want some bread."], "and, bread, cake, chicken, hot, juice, milk, night, noodles, pizza, rice, some, spaghetti, want"),
  g4("cheonjae-lee", 4, "It's on the Desk", "locations", "Where is... + prepositions of place (on, under, in)", "위치 묻고 답하기 (Where is~?) & 장소 전치사 on/under/in", ["Where is my phone? - It's under the desk.", "Sorry?"], "bat, bed, desk, find, fun, on, phone, photo, robot, scarf, table, under, where"),
  g4("cheonjae-lee", 5, "Is This Your Watch?", "possessives", "Yes/no questions with demonstratives (Is this your...) & my + is + color", "물건 주인 묻기 (Is this your~?) & My + 물건 + is + 색깔", ["Is this your umbrella? - Yes, it is. / No, it isn't.", "My watch is brown."], "bank, brown, cap, glove, shoe, think, umbrella, watch"),
  g4("cheonjae-lee", 6, "What Time Is It?", "time-days", "Telling time (What time is it? It's...) & It's time for + noun", "시각 묻고 답하기 (What time is it?) & It's time for + 명사", ["What time is it? - It's eight twenty.", "It's time for school."], "breakfast, clean, clock, dinner, eleven, for, help, late, lunch, school, so, thirty, time, twelve, twenty, wake"),
  g4("cheonjae-lee", 7, "I'm a Doctor", "third-person-jobs", "3rd-person singular auxiliary (do vs. does) & article a with jobs", "직업 묻기 (do vs. does) & 직업명 앞 부정관사 a 쓰기", ["What do you do? - I'm a doctor.", "What does he/she do? - He's/She's a pilot."], "cook, doctor, drone, farmer, fire, firefighter, pilot, tent"),
  g4("cheonjae-lee", 8, "How Much Is It?", "prices", "Asking prices (How much is it?) & large numbers (hundred, thousand)", "가격 묻기 (How much is it?) & 큰 숫자(hundred, thousand)", ["How much is it? - It's nine hundred won.", "Can I help you? - Yes, please."], "brush, car, case, cheap, hundred, much, old, pretty, rope, thousand"),
  g4("cheonjae-lee", 9, "What Day Is It Today?", "time-days", "Days of the week (What day is it today? It's...) & Are you + adj yes/no questions", "요일 묻고 답하기 (What day is it today?) & Are you + 형용사?", ["What day is it today? - It's Wednesday.", "Are you sure? - Yes, I am. / No, I'm not."], "art, class, day, home, sure, today"),
  g4("cheonjae-lee", 10, "How Old Is He?", "third-person-jobs", "Asking & stating age for 3rd-person singular (How old is he/she/it?) & Excuse me.", "3인칭 단수 나이 묻고 답하기 (How old is he/she/it?) & 실례합니다", ["How old is he (she / it)? - He's (She's / It's) six years old.", "Excuse me."], "beautiful, cute, excuse, house, sweet, year"),
  g4("cheonjae-lee", 11, "What Are You Doing?", "present-continuous", "Present continuous (be + verb-ing) for you vs. he/she", "현재진행형 (be + 동사-ing)으로 지금 하는 행동 묻고 답하기", ["What are you doing? - I'm playing the violin.", "What is he/she doing? - He's/She's dancing."], "dance, draw, drink, homework, make, music, picture, quiet, water"),

  // ── 2. Mirae (Kang, 2022)
  g4("mirae", 1, "How Are You?", "greetings-intro", "How are you? + I'm + adj & time-of-day greetings", "안부 묻고 답하기 (How are you? - I'm~) & 아침 인사", ["How are you? - I'm good.", "Good morning."], "good, great, morning, afternoon, evening", "a /æ/"),
  g4("mirae", 2, "This Is My Dad", "greetings-intro", "This is my... family introductions & name inquiry/response", "가족 소개하기 (This is my~) & 이름 묻고 답하기", ["This is my dad.", "What's your name? - My name is Camila."], "mom, dad, sister, brother, name", "i /ɪ/"),
  g4("mirae", 3, "Who Is She?", "greetings-intro", "Who is he/she? + He's/She's my... & describing traits (He's/She's + adj)", "인물 묻고 소개하기 (Who is he/she?) & 외모·특징 묘사", ["Who is she? - She's my grandma.", "He's tall."], "grandma, grandpa, friend, teacher, cool, cute, tall", "u /ʌ/"),
  g4("mirae", 4, "Don't Run, Please", "imperatives", "Negative imperatives (Don't + base verb) vs. affirmative commands with please", "금지 (Don't + 동사원형)와 공손한 지시 표현 (please)", ["Don't run, please.", "Line up, please.", "Put on this helmet, please."], "eat, enter, push, run, talk", "e /ɛ/"),
  g4("mirae", 5, "Let's Play Soccer", "suggestions", "Suggestions (Let's + base verb) & I can't + reason (I'm + adj)", "함께 하자고 제안하기 (Let's + 동사원형) & 거절 이유 말하기", ["Let's play soccer. - Sure. / Sorry, I can't.", "Sorry, I can't. I'm busy."], "badminton, baseball, basketball, soccer, busy, sick", "o /ɑː/"),
  g4("mirae", 6, "I'm Cooking", "present-continuous", "Present continuous (be + verb-ing) for I'm vs. She's/He's", "현재진행형 (be + 동사-ing)으로 나와 다른 사람 행동 말하기", ["What are you doing? - I'm cooking.", "What is she doing? - She's reading a book."], "clean, cook, draw, listen, make, read", "a /eɪ/"),
  g4("mirae", 7, "What Time Is It?", "time-days", "Telling clock time (What time is it? It's ... o'clock) & It's time for + noun", "정각 시각 말하기 (It's ... o'clock) & It's time for + 명사", ["What time is it? - It's 10 o'clock.", "It's time for lunch."], "time, breakfast, school, lunch, dinner, bed", "i /aɪ/"),
  g4("mirae", 8, "How Much Is It?", "prices", "Asking price (How much is it? It's ... won) & want + this + noun", "물건 가격 묻기 (How much is it?) & want this + 물건", ["How much is it? - It's 500 won.", "I want this watch."], "boat, car, doll, glove, umbrella, watch", "ch /tʃ/"),
  g4("mirae", 9, "It's Under the Desk", "locations", "Where is my...? + prepositions (under, on, in) & I don't know.", "위치 묻고 답하기 (Where is my~?) & 전치사 under/on/in", ["Where is my bag? - It's under the desk.", "I don't know."], "in, basket, on, desk, under, table", "br /br/"),
  g4("mirae", 10, "Is This Your Shoe?", "possessives", "Yes/no questions with demonstratives & possessives (Is this your...?) & My + noun + is + adj", "물건 주인 확인 (Is this your~?) & My + 명사 + is + 형용사", ["Is this your shoe? - Yes, it is. / No, it isn't.", "My scarf is long."], "cap, coat, dress, scarf, shirt, shoe, skirt, long, short", "sh /ʃ/"),
  g4("mirae", 11, "It's Friday", "time-days", "Asking & stating days of the week (What day is it today? It's...) & I have + noun/activity", "요일 묻고 답하기 & 요일별 수업·일정 말하기 (I have~)", ["What day is it today? - It's Friday.", "I have cooking class."], "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday", "cl /kl/"),
  g4("mirae", 12, "I Ride My Bike", "routines", "Simple present habitual routines (What do you do on weekends? I + verb phrase) & How about you?", "주말 일과 현재시제 (What do you do on weekends?) & 되묻기", ["What do you do on weekends? - I ride my bike.", "How about you?"], "play the piano, ride my bike, walk my dog, watch movies", "th /θ/"),

  // ── 3. DongA (Yoon, 2022)
  g4("donga", 1, "My Name Is Sally", "greetings-intro", "Possessive determiners (your, my) & What's your name? / My name is...", "소유격 your/my로 이름 묻고 답하기 & 인사하기", ["What's your name? - My name is Sally.", "Good morning."], "afternoon, bike, evening, jam, morning, name, ride, skateboard, together", "a /æ/"),
  g4("donga", 2, "This Is My Friend", "greetings-intro", "Introducing others (This is my...) & How are you? + I'm + adj", "친구·가족 소개하기 (This is my~) & 안부 묻고 답하기", ["This is my friend. - Nice to meet you.", "How are you? - I'm fine."], "bag, father, fine, fly, friend, meet, mother, stop, teacher, to", "o /ɑ/"),
  g4("donga", 3, "Are You Happy?", "feelings-be", "Are you + adj yes/no questions & short answers (Yes, I am. / No, I'm not.) & Me, too.", "Be동사 의문문으로 기분·상태 묻기 (Are you + 형용사?)", ["Are you happy? - Yes, I am. / No, I'm not. I'm sad.", "Me, too."], "angry, bird, bus, cup, happy, help, hungry, lunch, out, sad, thirsty, tired, watch", "u /ʌ/"),
  g4("donga", 4, "Let's Play Soccer", "suggestions", "Suggestions (Let's + base verb) & Sounds good. / Sorry, I can't.", "함께 활동 제안하기 (Let's + 동사원형) & 수락/거절", ["Let's play soccer. - Sounds good. / Sorry, I can't.", "That's too bad."], "bad, badminton, baseball, basketball, cold, lesson, pink, play, soccer, sound, sure, well", "i /ɪ/"),
  g4("donga", 5, "Don't Run!", "imperatives", "Negative imperatives (Don't + base verb) vs. affirmative commands (Put the... here)", "금지 명령문 (Don't~) & 긍정 명령문 (Put the... here)", ["Don't run. - Okay. / Sorry.", "Put the can here. - Okay."], "bottle, eat, enter, everyone, grass, line, paper, phone, pick, push, put, run, tent, touch, trash, use", "e /e/"),
  g4("donga", 6, "What Time Is It?", "time-days", "Telling time (What time is it? It's...) & It's time for + noun", "시각 묻고 답하기 (What time is it?) & It's time for + 명사", ["What time is it? - It's eleven twenty.", "It's time for school."], "bed, breakfast, dinner, eleven, fifty, forty, hurry, late, new, night, o'clock, school, show, thirty, time, twelve, twenty", "Review a /æ/, o /ɑ/, u /ʌ/, i /ɪ/, e /e/"),
  g4("donga", 7, "Where Is My Shoe?", "locations", "Where is my...? + prepositions (under, on, in, over) & I don't know.", "위치 묻고 답하기 & 장소 전치사 (under, on, in, over)", ["Where is my shoe? - It's under the table.", "I don't know."], "basket, chair, cheese, desk, in, jacket, know, on, over, scarf, shoe, sofa, table, toy, under, we, where", "ch /tʃ/"),
  g4("donga", 8, "It's Sunday!", "time-days", "Days of the week (What day is it today? It's...) & I have a + noun", "요일 묻고 답하기 & 수업·활동 말하기 (I have a~)", ["What day is it today? - It's Sunday.", "I have a cooking class."], "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, birthday, class, cook, cookie, day, ground, house, make, read, really, today, water", "th /θ/"),
  g4("donga", 9, "Is This Your Cap?", "possessives", "Yes/no questions with demonstratives & possessives (Is this your...?) & My + noun + is + adj", "소유 확인 의문문 (Is this your~?) & 색깔·특징 묘사", ["Is this your cap? - Yes, it is. / No, it isn't.", "My cap is yellow."], "bat, brush, cap, car, case, doll, find, robot, shirt, shop", "sh /ʃ/"),
  g4("donga", 10, "I'm Cooking", "present-continuous", "Present continuous (be + verb-ing) for you vs. he/she", "현재진행형 (be + 동사-ing)으로 행동 묻고 답하기", ["What are you doing? - I'm cooking.", "What is he/she doing? - He's/She's cooking."], "cake, card, clean, draw, drum, picture, room, sleep, tree", "a-e /eɪ/"),
  g4("donga", 11, "How Much Is It?", "prices", "Asking price (How much is it? It's ... won), large numbers (hundred, thousand), & I want this + noun", "가격 묻고 답하기 (How much is it?), 큰 수, I want this~", ["How much is it? - It's 700 won.", "I want this coat."], "belt, chocolate, coat, hot, hundred, kite, much, party, ribbon, skirt, sweater, thousand, want", "i-e /aɪ/"),

  // ── 4. Cheonjae (Ham, 2022)
  g4("cheonjae-ham", 1, "My Name Is Amy", "greetings-intro", "Possessive determiners (your, my) & What's your name? / My name is...", "이름 묻고 답하기 (What's your name? - My name is~) & 인사", ["What's your name? - My name is Amy.", "Nice to meet you. - Nice to meet you, too.", "Good morning."], "afternoon, bag, evening, everyone, friend, meet, morning, name, new, night, to, we", "t /t/"),
  g4("cheonjae-ham", 2, "I'm Happy", "feelings-be", "Are you + adj yes/no questions & short answers (Yes, I am. / No, I'm not.) & I'm + adj", "기분·상태 묻기 (Are you~?) & I'm + 형용사 대답하기", ["Are you happy? - Yes, I am. / No, I'm not.", "I'm thirsty."], "again, angry, happy, sad, sleepy, some, thirsty, tired, try, water", "y /i/"),
  g4("cheonjae-ham", 3, "Don't Sit Here", "imperatives", "Negative imperatives (Don't + base verb) & Be + adjective warnings (Be careful.)", "금지 (Don't + 동사원형) & 주의 표현 (Be careful.)", ["Don't sit here. - Okay.", "Be careful."], "careful, drink, eat, enter, house, kick, line, love, over, push, talk, welcome", "k /k/"),
  g4("cheonjae-ham", 4, "Let's Play Basketball", "suggestions", "Suggestions (Let's + base verb) & Sounds good. / Sorry, I can't.", "함께 하자고 제안하기 (Let's + 동사원형) & 거절 표현", ["Let's play baseball. - Sounds good. / Sorry, I can't.", "That's too bad."], "bad, badminton, baseball, basketball, busy, let, pass, play, sick, soccer, sound, tennis", "r /r/"),
  g4("cheonjae-ham", 5, "I Want Chicken", "wants-offers", "What do you want? + I want + noun", "원하는 음식 묻고 말하기 (What do you want? - I want~)", ["What do you want? - I want chicken.", "Help yourself."], "bread, cream, help, hot, ice, milk, much, noodles, salad, soup, want", "d /d/"),
  g4("cheonjae-ham", 6, "Where's My Cap?", "locations", "Where's my...? + prepositions (on, under) & I don't know.", "줄임형 Where's my~? 로 위치 묻기 & 전치사 on/under", ["Where's my cap? - It's on the table.", "I don't know."], "bed, box, bus, chair, desk, fan, know, table, under, where", "p /p/"),
  g4("cheonjae-ham", 7, "It's Wednesday", "time-days", "Days of the week (What day is it today? It's...) & I have a + noun", "요일 묻고 답하기 & I have a + 수업명 말하기", ["What day is it today? - It's Wednesday.", "I have a computer class."], "art, birthday, class, computer, cook, day, hike, lunch, party, today, wait", "ch /tʃ/"),
  g4("cheonjae-ham", 8, "How Much Is It?", "prices", "Asking price (How much is it? It's ... won), large numbers (hundred, thousand), & I'll take it.", "가격 묻기, 큰 숫자 (hundred/thousand), 구매 결정 (I'll take it.)", ["How much is it? - It's seven hundred won.", "I'll take it."], "car, case, comic, hundred, idea, skirt, take, thousand, toy, will", "u /ʌ/"),
  g4("cheonjae-ham", 9, "Is This Your Bag?", "possessives", "Yes/no questions with demonstratives & possessives (Is this your...?) & My + noun + is + adj", "물건 주인 묻기 (Is this your~?) & My + 명사 + is + 색깔", ["Is this your bag? - Yes, it is. / No, it isn't.", "My cap is gray."], "bottle, brown, clean, find, gray, notebook, park, shoe, so, umbrella, watch", "a /æ/"),
  g4("cheonjae-ham", 10, "What Time Is It?", "time-days", "Telling time (What time is it? It's...) & It's time for + noun", "시각 묻고 답하기 (What time is it?) & It's time for + 명사", ["What time is it? - It's ten thirty.", "It's time for breakfast."], "breakfast, dinner, eleven, fun, movie, music, school, thirty, time, twelve, twenty", "i /ɪ/"),
  g4("cheonjae-ham", 11, "I'm Drawing a Picture", "present-continuous", "Present continuous (What are you doing? I'm ...-ing) & Can I help you?", "현재진행형 (be + -ing) 대답하기 & 도움 제안 (Can I help you?)", ["What are you doing? - I'm doing homework.", "Can I help you? - Sure."], "cookie, draw, homework, make, picture, read, smell, sure", "e /e/"),
  g4("cheonjae-ham", 12, "What Do You Do?", "third-person-jobs", "3rd-person singular auxiliary (do vs. does) & article a with occupations", "직업 묻고 답하기 (What do/does ~ do?) & 관사 a", ["What do you do? - I'm a doctor.", "What does he/she do? - He's/She's a model."], "cool, doctor, model, nurse, painter, pilot, teacher, uncle, writer", "o /ɑː/"),

  // ── 5. Cheonjae (Kim, 2022)
  g4("cheonjae-kim", 1, "How Are You?", "greetings-intro", "How are you? + I'm + adj / short replies & time-of-day greetings", "안부 묻고 다양하게 답하기 (Not bad / Not so good) & 아침 인사", ["How are you? - I'm great [good]. / Not bad. / Not so good.", "Good morning."], "afternoon, bad, evening, great, morning, pretty, so, spaghetti"),
  g4("cheonjae-kim", 2, "This Is My Friend", "greetings-intro", "Introducing people (This is my...) & What's your name? / My name is...", "사람 소개하기 (This is my~) & 이름 묻고 답하기", ["This is my friend. - Nice to meet you(, too).", "What's your name? - My name is Hani."], "family, father, friend, grandfather, grandmother, love, meet, mother, name, nice, teacher, to"),
  g4("cheonjae-kim", 3, "Don't Push", "imperatives", "Negative imperatives (Don't + base verb) vs. affirmative commands (Line up.)", "금지 (Don't~)와 질서 지시 (Line up.)", ["Don't push.", "Line up."], "eat, enter, line, push, quiet, touch, watch"),
  g4("cheonjae-kim", 4, "I'm Happy", "feelings-be", "Are you + adj yes/no questions & short answers (Yes, I am. / No, I'm not.) & I'm + adj", "기분·상태 묻고 답하기 (Are you hungry? / I'm happy.)", ["Are you hungry? - Yes, I am. / No, I'm not.", "I'm happy."], "angry, birthday, happy, help, hungry, surprise, thirsty, tired"),
  g4("cheonjae-kim", 5, "What Time Is It?", "time-days", "Telling time (What time is it? It's...) & It's time for + noun", "시각 묻고 답하기 & It's time for + 명사", ["What time is it? - It's seven thirty.", "It's time for breakfast."], "beautiful, breakfast, dinner, eleven, everyone, for, lunch, night, o'clock, school, thirty, time, twelve, twenty, very"),
  g4("cheonjae-kim", 6, "Is This Your Cap?", "possessives", "Yes/no questions with demonstratives & possessives (Is this your...?) & My + noun + is + adj", "소유 확인 의문문 (Is this your~?) & My + 물건 + is + 색깔", ["Is this your cap? - Yes, it is. / No, it isn't.", "My cap is blue."], "bike, find, helmet, jacket, pink"),
  g4("cheonjae-kim", 7, "What Day Is It Today?", "time-days", "Asking & stating days of the week (What day is it today? It's...) & I have a + noun", "요일 묻고 답하기 & 오늘 있는 수업 말하기", ["What day is it today? - It's Monday.", "I have a dance class."], "art, class, computer, cook, cookie, day, magic, make, parade, show, soccer, today, well"),
  g4("cheonjae-kim", 8, "Let's Play Badminton", "suggestions", "Suggestions (Let's + base verb), Sounds good. / Sorry, I can't., & See you.", "활동 제안 (Let's + 동사원형), 수락·거절, 작별 인사", ["Let's play soccer. - Sounds good. [Okay.]", "Sorry, I can't.", "See you."], "badminton, ball, baseball, basketball, busy, catch, dodgeball, lesson, piano, play, see, sound, tennis, we"),
  g4("cheonjae-kim", 9, "How Much Is It?", "prices", "Asking price (How much is this/it? It's ... won), large numbers (hundred, thousand), & I want this + noun", "지시사 this + 물건 가격 묻기 & I want this + 물건", ["How much is this scarf [it]? - It's seven hundred won.", "I want this scarf."], "hundred, jump rope, much, pencil case, scarf, sweater, thousand, toy car, T-shirt, want"),
  g4("cheonjae-kim", 10, "It's in the Box", "locations", "Where is my...? + prepositions (in, on, under) & I don't know.", "위치 묻기 (Where is my~?) & 전치사 in/on/under", ["Where is my hat? - It's in the box.", "I don't know."], "chair, desk, home, in, know, on, sock, sofa, table, under, where"),
  g4("cheonjae-kim", 11, "What Are You Doing?", "present-continuous", "Present continuous (What are you doing? I'm ...-ing) & Can you help me?", "현재진행형 묻고 답하기 & 도움 요청 (Can you help me?)", ["What are you doing? - I'm cooking.", "Can you help me? - Sure, I can. / Sorry, I can't."], "clean, draw, picture, read, room, sure"),

  // ── 6. I-ScreaM (Park, 2022)
  g4("iscream", 1, "How Are You?", "greetings-intro", "How are you? + I'm + adj / short replies & time-of-day greetings", "안부 묻기 & 아침/점심/저녁/밤 인사", ["How are you? - I'm fine, thanks. / Not bad.", "Good morning[afternoon, evening, night]."], "how, fine, good, great, afternoon, evening, night, bad, morning"),
  g4("iscream", 2, "This Is Kaya", "greetings-intro", "Introducing people (This is my...) & Nice to meet you.", "친구 소개하기 (This is my friend.) & 첫인사", ["This is my friend.", "Nice to meet you."], "friend, grandma, grandpa, nice, meet, teacher, uncle, cool, feel, kind"),
  g4("iscream", 3, "Are You Okay?", "feelings-be", "Are you + adj yes/no questions & short answers (Yes, I am. / No, I'm not.) & I'm + adj", "상태 묻기 (Are you okay?) & 감정 대답하기", ["Are you okay? - Yes, I am. / No, I'm not.", "I'm happy."], "tired, hungry, angry, sad, thirsty, help, work, now, worry, okay"),
  g4("iscream", 4, "Is This Your Bag?", "possessives", "Yes/no questions with demonstratives & possessives (Is this your...?) & My + noun + is + color", "물건 주인 묻기 & My + 명사 + is + 색깔", ["Is this your bag? - Yes, it is. / No, it isn't.", "My bag is yellow."], "cap, shoe, jacket, bag, green, yellow, red, blue"),
  g4("iscream", 5, "Where Is My Watch?", "locations", "Where is my...? + prepositions (in, on, under) & I don't know.", "위치 묻기 & 전치사 in/on/under", ["Where is my watch? - It's on the bed.", "I don't know."], "where, under, in, on, desk, chair, bed, long, ball, book, watch, pencil"),
  g4("iscream", 6, "Let's Play Soccer", "suggestions", "Suggestions (Let's + base verb), Sounds good. / Sorry, I can't., & I'm busy.", "활동 제안 (Let's~) & 바빠서 거절하기 (I'm busy.)", ["Let's play soccer. - Sounds good. / Sorry, I can't.", "I'm busy."], "basketball, sound, sure, badminton, soccer, play, baseball, ride, bike, busy, play soccer, play baseball, play basketball, play badminton, ride a bike"),
  g4("iscream", 7, "It's Friday", "time-days", "Asking & stating days of the week (What day is it today? It's...) & I have + noun/activity", "요일 묻고 답하기 & 과목·수업 말하기 (I have~)", ["What day is it today? - It's Friday.", "I have music class."], "class, late, music, pizza, cook, today, day, Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday"),
  g4("iscream", 8, "What Time Is It?", "time-days", "Telling time (What time is it? It's...) & It's time for + noun", "정각·분 시각 말하기 & It's time for + 명사", ["What time is it? - It's one o'clock. / It's twelve thirty.", "It's time for school."], "time, for, school, lunch, dinner, sleepy, breakfast, eleven, twelve, twenty, thirty, hurry, time for breakfast, time for lunch, time for dinner, time for school"),
  g4("iscream", 9, "What Are You Doing?", "present-continuous", "Present continuous (be + verb-ing) for you vs. he/she", "나와 3인칭의 현재진행형 (be + -ing) 묻고 답하기", ["What are you doing? - I'm drawing a picture.", "What is he[she] doing? - He's[She's] playing a game."], "game, picture, draw, make, clock, cloud, dance, cooking, drawing a picture, playing soccer, reading a book, watching TV"),
  g4("iscream", 10, "Do You Want Some Pizza?", "wants-offers", "Do you want some + noun? offers with polite replies & Help yourself.", "음식 권하기 (Do you want some~?) & 거절·권유 표현", ["Do you want some pizza? - Yes, please. / No, thanks. I'm full.", "Help yourself."], "some, yourself, noodle, noodles, full, want, turkey, pie, pizza, ice cream, chicken, juice, shirt"),
  g4("iscream", 11, "How Much Is It?", "prices", "Asking price (How much is it? It's ... won), large numbers (hundred, thousand), & I want this + noun", "가격 묻기, 백·천 단위 수, I want this + 명사", ["How much is it? - It's three hundred[thousand] won.", "I want this hat."], "much, sweater, hairpin, hat, fan, candy, hundred, thousand, want"),
  g4("iscream", 12, "I'm a Pilot", "third-person-jobs", "3rd-person singular auxiliary (do vs. does) & article a with occupations", "직업 묻고 답하기 (do vs. does) & 관사 a", ["What do you do? - I'm a pilot.", "What does he[she] do? - He's[She's] a doctor."], "cook, singer, doctor, farmer, pilot, scientist, together, fun, sing, skirt, sky"),

  // ── 7. YBM (Kim, 2022)
  g4("ybm-kim", 1, "How Are You?", "greetings-intro", "How are you? + I'm + adj / short replies & This is my...", "안부 묻기 & 친구 소개하기 (This is my friend, ~.)", ["How are you? - I'm great (fine). / Not bad. / Not so good.", "This is my friend, Andy."], "about, aunt, bad, delicious, fine, friend, idea, sandwich, sky, so, teacher, uncle", "Aa and Ii"),
  g4("ybm-kim", 2, "Let's Play Baseball", "suggestions", "Suggestions (Let's + base verb), Sounds good. / Sorry, I can't., & I'm busy.", "운동 제안 (Let's~) & 수락·거절하기", ["Let's play soccer. - Sounds good. / Sorry, I can't.", "I'm busy."], "badminton, baseball, basketball, busy, but, fix, lesson, pass, piano, soccer, sorry, sound, tennis, with", "Ee and Uu"),
  g4("ybm-kim", 3, "Where Is My Bag?", "locations", "Where is my...? + prepositions (in, on, under) & Don't worry.", "위치 묻고 답하기 (in/on/under) & 안심시키기 (Don't worry.)", ["Where is my bag? - It's in the box. / It's on (under) the desk.", "Don't worry."], "bed, box, chair, clean, desk, find, hurry, on, paper, phone, some, start, table, under, where, worry", "Oo and Yy"),
  g4("ybm-kim", 4, "Are You Happy?", "feelings-be", "Are you + adj yes/no questions & short answers (Yes, I am. / No, I'm not.) & Watch out!", "감정 묻고 답하기 (Are you happy?) & 주의 표현 (Watch out!)", ["Are you happy? - Yes, I am. / No, I'm not.", "Watch out!"], "angry, beach, cup, garden, hungry, inside, plastic, sad, thirsty, tired, tree, try, very, watch", "th /θ/ and th /ð/"),
  g4("ybm-kim", 5, "Don't Touch, Please", "imperatives", "Negative imperatives with please (Don't + base verb, please.) & I'm sorry. / That's okay.", "공손한 금지 (Don't~ please.) & 사과·응답", ["Don't touch, please. - Okay.", "I'm sorry. - That's okay."], "bread, buy, cake, chocolate, enter, fruit, grape, jam, just, make, push, rice, sure, talk, together, touch", "sh and ch"),
  g4("ybm-kim", 6, "Is This Your Watch?", "possessives", "Yes/no questions with demonstratives & possessives (Is this your...?) & My + noun + is + adj", "물건 주인 묻기 (Is this your~?) & My + 물건 + is + 형용사", ["Is this your watch? - Yes, it is. / No, it isn't.", "My umbrella is short."], "bat, bike, black, bottle, cap, fan, forget, glove, home, homework, mine, short, tomato, umbrella", "gl and cl"),
  g4("ybm-kim", 7, "What Time Is It?", "time-days", "Telling time (What time is it? It's...) & It's time for + noun", "시각 묻고 답하기 & It's time for + 명사", ["What time is it? - It's ten thirty.", "It's time for lunch."], "breakfast, dinner, drone, for, late, lunch, o'clock, ride, school, time, wait, wake, eleven, twelve, twenty, thirty", "-ed and -en"),
  g4("ybm-kim", 8, "What Are You Doing?", "present-continuous", "Present continuous (be + verb-ing) for you vs. he/she", "현재진행형 (be + -ing) 묻고 답하기", ["What are you doing? - I'm watering the flowers.", "What is he/she doing? - He/She's reading a book."], "bake, computer, draw, house, job, listen, music, picture, read, robot, take, water", "-ook and -old"),
  g4("ybm-kim", 9, "What Day Is It?", "time-days", "Asking & stating days of the week (What day is it? It's...) & Have a good day!", "요일 묻고 답하기 (What day is it?) & 좋은 하루 인사", ["What day is it? - It's Monday.", "Have a good day!"], "art, class, day, field, mask, ready, ticket, today, tomorrow, trip, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday", "-day and -ad"),
  g4("ybm-kim", 10, "I'm a Farmer", "third-person-jobs", "3rd-person singular auxiliary (do vs. does) & article a with occupations", "직업 묻고 답하기 (do vs. does) & 관사 a", ["What do you do? - I'm a farmer.", "What does he/she do? - He/She's a doctor."], "cook, doctor, farmer, firefighter, pilot, scientist, singer, song, warm", "-ist and -ike"),
  g4("ybm-kim", 11, "How Much Is It?", "prices", "Asking price (How much is this + noun? It's ... won), large numbers (thirteen, hundred, thousand), & Can I help you?", "물건 이름 넣어 가격 묻기 & 도와드릴까요?", ["How much is this comic book? - It's six thousand won.", "Can I help you?"], "case, comic, dress, jacket, key, much, ring, shirt, want, thirteen, hundred, thousand", "-ing and -ig"),

  // ── 8. YBM (Choi, 2022)
  g4("ybm-choi", 1, "How Are You?", "greetings-intro", "How are you? + I'm + adj & time-of-day greetings", "안부 묻고 답하기 & 아침 인사", ["How are you? - I'm good.", "Good morning."], "good, great, not bad, fine, sleepy, morning, afternoon, evening, night", "-ad /æd/, -at /æt/"),
  g4("ybm-choi", 2, "Who Is She?", "greetings-intro", "Who is he/she? + He's/She's my... & describing traits (He's/She's + adj)", "인물 묻기 (Who is he/she?) & 가족 소개·키 묘사", ["Who is he? - He's my dad.", "She's tall."], "mom, dad, grandmother, grandfather, sister, brother, aunt, uncle, family, friend, cute, tall, he, she, who", "-ig /ɪɡ/"),
  g4("ybm-choi", 3, "What Time Is It?", "time-days", "Telling time (What time is it? It's ... o'clock) & It's time for + noun", "정각 시각 말하기 & It's time for + 명사", ["What time is it? - It's 8 o'clock.", "It's time for lunch."], "time, breakfast, school, class, lunch, dinner, bed, o'clock, eleven, twelve, thirty, sound, today", "-en /en/, -ed /ed/"),
  g4("ybm-choi", 4, "Let's Play Soccer", "suggestions", "Suggestions (Let's + base verb), Sounds good. / Sorry. I can't., & Are you okay?", "활동 제안 (Let's~), 거절 & 괜찮니?", ["Let's play badminton. - Sounds good. / Sorry. I can't.", "Are you okay?"], "bike, soccer, baseball, badminton, basketball, drone, tennis, play, ride, fun", "-un /ʌn/"),
  g4("ybm-choi", 5, "Where Is My Bag?", "locations", "Where is my...? + prepositions (in, on, under)", "위치 묻고 답하기 (Where is my~? - It's on/in/under~)", ["Where is my bag? - It's on the table.", "Sorry?"], "in, on, under, cap, desk, lunchbox, phone, pocket, table, watch, fox, where", "-ox /ɑːks/, -ot /ɑːt/"),
  g4("ybm-choi", 6, "What Are You Doing?", "present-continuous", "Present continuous (What are you doing? I'm ...-ing) & Can you help me?", "현재진행형 (What are you doing?) & 도움 요청하기", ["What are you doing? - I'm drawing a picture.", "Can you help me? - Sure."], "clean the park, do my homework, draw a picture, fly a drone, pick up trash, read a book, watch TV, help, cookie, sure", "-ake /eɪk/, -ame /eɪm/"),
  g4("ybm-choi", 7, "Is This Your Jacket?", "possessives", "Yes/no questions with demonstratives & possessives (Is this your...?) & Mine is + adj", "소유 확인 의문문 (Is this your~?) & 소유대명사 Mine is + 색깔", ["Is this your jacket? - Yes, it is. / No, it isn't.", "Mine is red."], "belt, coat, dress, jacket, skirt, T-shirt, black, mine", "-ine /aɪn/, -ike /aɪk/"),
  g4("ybm-choi", 8, "Do You Want Some Chicken?", "wants-offers", "Do you want some + noun? offers with polite replies & I want some + noun", "음식 권하기 (Do you want some~?) & I want some + 음식", ["Do you want some chicken? - Yes, please. / No thanks.", "I want some curry"], "beef, chicken, curry, hamburger, spaghetti, snack, juice, milk, water, or, some, want", "ee, ea /iː/"),
  g4("ybm-choi", 9, "What Day Is It Today?", "time-days", "Asking & stating days of the week (What day is it today? It's...) & I have + noun/activity + today", "요일 묻고 답하기 & 오늘 있는 수업·활동 말하기", ["What day is it today? - It's Monday.", "I have dance class today."], "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, week, computer, cook, piano, sport, violin, day", "-ook /ʊk/"),
  g4("ybm-choi", 10, "How Much Is It?", "prices", "Asking price (How much is it? It's ... won), large numbers (hundred, thousand), & Can I help you?", "가격 묻고 답하기 & 점원 표현 (Can I help you?)", ["How much is it? - It's two hundred won.", "Can I help you?"], "bat, hairpin, jump rope, soccer ball, toy car, hundred, thousand, much, take, will", "-ue, -oo /uː/"),
];

export function findGrade4Lesson(
  publisherId: PublisherId,
  lessonNo: number
): Grade4TextbookLesson | null {
  return (
    GRADE4_TEXTBOOK_LESSONS.find(
      (l) => l.publisherId === publisherId && l.lesson === lessonNo
    ) ?? null
  );
}

export function getGrade4PublisherLessons(
  publisherId: PublisherId
): Grade4TextbookLesson[] {
  return GRADE4_TEXTBOOK_LESSONS.filter(
    (l) => l.publisherId === publisherId
  ).sort((a, b) => a.lesson - b.lesson);
}

// ── Expression expansion (raw printed expression -> clean spoken sentences) ──
function expandGrade4Alternatives(v: string): string[] {
  // Normalize special Grade 4 patterns first:
  // 1) "How much is this scarf [it]?" -> replace "this scarf [it]" cleanly
  const multiReplace = v.match(/this \S+ \[it\]/);
  if (multiReplace) {
    return [
      ...expandGrade4Alternatives(v.replace(multiReplace[0], multiReplace[0].replace(/ \[it\]$/, ""))),
      ...expandGrade4Alternatives(v.replace(multiReplace[0], "it")),
    ];
  }

  // 2) "word[alt1, alt2, ...]" or "word (alt1 / alt2)" (space-separated bracket/paren list after word)
  let m = v.match(/(\S+)\[([^\]/]+,\s*[^\]]+)\]/);
  if (m) {
    const alts = [m[1], ...m[2].split(",").map((x) => x.trim()).filter(Boolean)];
    return alts.flatMap((a) => expandGrade4Alternatives(v.replace(m![0], a)));
  }
  m = v.match(/(\S+) \(([^)]+\s*\/\s*[^)]+)\)/);
  if (m) {
    const alts = [m[1], ...m[2].split("/").map((x) => x.trim()).filter(Boolean)];
    return alts.flatMap((a) => expandGrade4Alternatives(v.replace(m![0], a)));
  }

  // 3) "(She's / It's)" after leading "He's " -> replace leading token
  m = v.match(/(^|\s)(\S+) \(([^)]+\s*\/\s*[^)]+)\)/);
  if (m) {
    const alts = [m[2], ...m[3].split("/").map((x) => x.trim()).filter(Boolean)];
    return alts.flatMap((a) =>
      expandGrade4Alternatives(v.replace(m![0], `${m![1]}${a}`))
    );
  }

  // 4) "Sounds good. [Okay.]" (trailing alternative sentence in brackets)
  m = v.match(/^(.+?)\s*\[([^[\]]+\.)\]$/);
  if (m) {
    return [...expandGrade4Alternatives(m[1]), ...expandGrade4Alternatives(m[2])];
  }

  // 5) "word [alt]" (space before single alternative)
  m = v.match(/(\S+) \[([^\]/]+)\]/);
  if (m) {
    return [
      ...expandGrade4Alternatives(v.replace(m[0], m[1])),
      ...expandGrade4Alternatives(v.replace(m[0], m[2])),
    ];
  }

  // 6) "I'm great (fine)." -> space before single paren alternative
  m = v.match(/(\S+) \(([^)/]+)\)/);
  if (m && !m[2].startsWith(",")) {
    return [
      ...expandGrade4Alternatives(v.replace(m[0], m[1])),
      ...expandGrade4Alternatives(v.replace(m[0], m[2])),
    ];
  }

  // 7) glued "X[Y]" (e.g. "hundred[thousand]", "he[she]", "He's[She's]")
  m = v.match(/(\S+?)\[([^\]]+)\]/);
  if (m) {
    return [
      ...expandGrade4Alternatives(v.replace(m[0], m[1])),
      ...expandGrade4Alternatives(v.replace(m[0], m[2])),
    ];
  }

  // 8) glued "X(Y)" (e.g. "this(that)", "you(, too)")
  m = v.match(/(\S+?)\(([^)]+)\)/);
  if (m) {
    if (/^\W/.test(m[2])) {
      return [
        ...expandGrade4Alternatives(v.replace(m[0], m[1])),
        ...expandGrade4Alternatives(v.replace(m[0], m[1] + m[2])),
      ];
    }
    return [
      ...expandGrade4Alternatives(v.replace(m[0], m[1])),
      ...expandGrade4Alternatives(v.replace(m[0], m[2])),
    ];
  }

  // 9) Normalize "He/She's" before token-level slash expansion
  const normSlash = v.replace(/\bHe\/She's\b/g, "He's/She's").replace(/\bShe\/He's\b/g, "She's/He's");
  const slashTokens = normSlash.match(/\S+\/\S+/g);
  if (slashTokens) {
    const groups = slashTokens.map((tok) => {
      const punct = (tok.match(/[.?!,]+$/) ?? [""])[0];
      const core = punct ? tok.slice(0, -punct.length) : tok;
      return { tok, parts: core.split("/"), punct };
    });
    const arity = Math.max(...groups.map((g) => g.parts.length));
    const variants: string[] = [];
    for (let i = 0; i < arity; i++) {
      let s = normSlash;
      for (const g of groups) {
        const part = g.parts[Math.min(i, g.parts.length - 1)];
        s = s.replace(g.tok, part + (/[.?!]$/.test(part) ? "" : g.punct));
      }
      variants.push(s);
    }
    return variants;
  }
  return [normSlash];
}

export function expandGrade4Expression(raw: string): string[] {
  const out: string[] = [];
  const normalizedRaw = raw
    .replace(/\([^)]+\)/g, (grp) => grp.replace(/\s*\/\s*/g, "/"))
    .replace(/ \/ (?=[a-z])/g, "/");
  const segments = normalizedRaw.split(/\s+-\s+|\s+\/\s+/);
  for (const seg of segments) {
    for (const variant of expandGrade4Alternatives(seg.trim())) {
      // Split multiple sentences like "No, I'm not. I'm sad." or "Sorry. I can't."
      for (const sentence of variant.split(/(?<=[.!?])\s+/)) {
        let s = sentence.trim().replace(/\s+/g, " ");
        if (!s) continue;
        // Strip unmatched trailing/stray punctuation artifacts
        s = s.replace(/\s+([.?!,])/g, "$1");
        if (!/[.!?]$/.test(s)) s += ".";
        if (!out.includes(s)) out.push(s);
      }
    }
  }
  return out;
}

export function getGrade4LessonSentences(l: Grade4TextbookLesson): string[] {
  const out: string[] = [];
  for (const raw of l.expressions) {
    for (const s of expandGrade4Expression(raw)) if (!out.includes(s)) out.push(s);
  }
  return out;
}

// ── Grade 4 Slot-word selection (pulls options from each textbook lesson's Key Words) ──
export type Grade4SlotKind =
  | "greeting-adj"
  | "time-of-day"
  | "name"
  | "intro-person"
  | "who-person"
  | "dont-cmd"
  | "feeling"
  | "sport"
  | "food-want"
  | "where-item"
  | "place-prep"
  | "owner-item"
  | "time-for"
  | "day"
  | "activity-ing"
  | "shop-item"
  | "job"
  | "age-3rd"
  | "weekend-routine";

const G4_SLOT_KIND_BY_TEMPLATE: Record<string, Grade4SlotKind> = {
  "g4-p1|I'm {slot}.": "greeting-adj",
  "g4-p1|Good {slot}.": "time-of-day",
  "g4-p2|My name is {slot}.": "name",
  "g4-p2|This is my {slot}.": "intro-person",
  "g4-p2|Who is {slot}?": "who-person",
  "g4-p2|She's my {slot}.": "intro-person",
  "g4-p3|Don't {slot}, please.": "dont-cmd",
  "g4-p3|Don't {slot}.": "dont-cmd",
  "g4-p4|Are you {slot}?": "feeling",
  "g4-p4|I'm {slot}.": "feeling",
  "g4-p5|Let's play {slot}.": "sport",
  "g4-p6|Do you want some {slot}?": "food-want",
  "g4-p6|I want some {slot}.": "food-want",
  "g4-p6|I want {slot}.": "food-want",
  "g4-p7|Where is my {slot}?": "where-item",
  "g4-p7|Where's my {slot}?": "where-item",
  "g4-p7|It's {slot} the desk.": "place-prep",
  "g4-p7|It's {slot} the table.": "place-prep",
  "g4-p7|It's {slot} the box.": "place-prep",
  "g4-p7|It's {slot} the bed.": "place-prep",
  "g4-p8|Is this your {slot}?": "owner-item",
  "g4-p9|It's time for {slot}.": "time-for",
  "g4-p10|What day is it today? — It's {slot}.": "day",
  "g4-p10|It's {slot}.": "day",
  "g4-p11|I'm {slot}.": "activity-ing",
  "g4-p12|I want this {slot}.": "shop-item",
  "g4-p12|How much is this {slot}?": "shop-item",
  "g4-p13|I'm a {slot}.": "job",
  "g4-p13|He's a {slot}.": "job",
  "g4-p14|He's {slot} years old.": "age-3rd",
  "g4-p15|On weekends, I {slot}.": "weekend-routine",
};

export function grade4SlotKindFor(
  patternId: string,
  templateEn: string
): Grade4SlotKind | null {
  return G4_SLOT_KIND_BY_TEMPLATE[`${patternId}|${templateEn}`] ?? null;
}

const g4Set = (s: string) => new Set(s.split(",").map((x) => x.trim()));
const G4_GREETING_ADJ = ["good", "great", "fine", "not bad"];
const G4_TIME_OF_DAY = ["morning", "afternoon", "evening", "night"];
const G4_INTRO_PEOPLE = g4Set("mom, dad, sister, brother, grandma, grandpa, grandmother, grandfather, friend, teacher, aunt, uncle");
const G4_WHO_PERSONS = g4Set("he, she, this, that");
const G4_DONT_VERBS = g4Set("push, run, sit, talk, touch, eat, enter, kick");
const G4_FEELINGS = g4Set("happy, sad, angry, hungry, thirsty, tired, sleepy, full, busy, okay");
const G4_SPORTS = g4Set("soccer, baseball, basketball, badminton, tennis, dodgeball");
const G4_FOOD_UNCOUNT = g4Set("pizza, bread, chicken, milk, juice, spaghetti, rice, cake, salad, soup, noodles, curry, water, beef");
const G4_FOOD_COUNT = g4Set("hamburger, sandwich, cookie, apple");
const G4_PLURAL_FOOD: Record<string, string> = {
  hamburger: "hamburgers",
  sandwich: "sandwiches",
  cookie: "cookies",
  apple: "apples",
};
const G4_WHERE_ITEMS = g4Set("phone, bag, shoe, cap, watch, hat, book, ball, pencil, robot, scarf, toy, chair, key, umbrella, glasses");
const G4_PLACE_PREPS = g4Set("in, on, under, over");
const G4_OWNER_ITEMS = g4Set("watch, umbrella, shoe, cap, coat, dress, scarf, shirt, skirt, bag, jacket, belt, T-shirt, glove, bottle, notebook, bat, bike, helmet");
const G4_TIME_FOR = g4Set("school, breakfast, lunch, dinner, bed, art, class");
const G4_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const G4_ING_MAP: Record<string, string> = {
  cook: "cooking",
  cooking: "cooking",
  clean: "cleaning",
  "clean the park": "cleaning the park",
  draw: "drawing a picture",
  "draw a picture": "drawing a picture",
  "drawing a picture": "drawing a picture",
  read: "reading a book",
  "read a book": "reading a book",
  "reading a book": "reading a book",
  dance: "dancing",
  drink: "drinking water",
  make: "making a card",
  listen: "listening to music",
  sleep: "sleeping",
  bake: "baking",
  water: "watering the flowers",
  "do my homework": "doing my homework",
  "fly a drone": "flying a drone",
  "pick up trash": "picking up trash",
  "watch TV": "watching TV",
  "playing soccer": "playing soccer",
};
const G4_SHOP_ITEMS = g4Set("watch, boat, car, doll, glove, umbrella, coat, skirt, belt, sweater, ribbon, comic book, comic, scarf, pencil case, T-shirt, toy car, jump rope, hairpin, hat, fan, dress, jacket, ring, bat, soccer ball, brush, bag, case");
const G4_JOBS = g4Set("doctor, pilot, cook, farmer, firefighter, model, nurse, painter, teacher, writer, singer, scientist");
const G4_ROUTINES = g4Set("play the piano, ride my bike, walk my dog, watch movies");

export interface Grade4LessonSlotWord {
  word: string;
  english: string;
}

export function getGrade4LessonNames(l: Grade4TextbookLesson): string[] {
  const names: string[] = [];
  for (const e of l.expressions) {
    for (const m of e.matchAll(/(?:name is|I'm|friend,)\s+([A-Z][a-z]+)/g)) {
      if (!names.includes(m[1])) names.push(m[1]);
    }
  }
  return names;
}

export function getGrade4LessonSlotWords(
  kind: Grade4SlotKind,
  l: Grade4TextbookLesson,
  max = 6
): Grade4LessonSlotWord[] {
  const kws = l.keyWords;
  const out: Grade4LessonSlotWord[] = [];
  const add = (word: string, english: string) => {
    if (!out.some((o) => o.english === english)) out.push({ word, english });
  };

  switch (kind) {
    case "greeting-adj":
      for (const a of G4_GREETING_ADJ) if (kws.includes(a)) add(a, a);
      break;
    case "time-of-day":
      for (const t of G4_TIME_OF_DAY) if (kws.includes(t)) add(t, t);
      for (const t of ["morning", "afternoon", "evening"]) add(t, t);
      break;
    case "name":
      for (const n of getGrade4LessonNames(l)) add(n, n);
      break;
    case "intro-person":
      for (const w of kws) if (G4_INTRO_PEOPLE.has(w)) add(w, w);
      break;
    case "who-person":
      for (const w of kws) if (G4_WHO_PERSONS.has(w)) add(w, w);
      break;
    case "dont-cmd":
      for (const w of kws) if (G4_DONT_VERBS.has(w)) add(w, w);
      break;
    case "feeling":
      for (const w of kws) if (G4_FEELINGS.has(w)) add(w, w);
      for (const w of ["happy", "sad", "angry", "hungry", "tired"]) add(w, w);
      break;
    case "sport":
      for (const w of kws) if (G4_SPORTS.has(w)) add(w, w);
      break;
    case "food-want":
      for (const w of kws) {
        if (G4_FOOD_UNCOUNT.has(w)) add(w, w);
        else if (G4_FOOD_COUNT.has(w)) add(w, G4_PLURAL_FOOD[w] ?? `${w}s`);
      }
      break;
    case "where-item":
      for (const w of kws) if (G4_WHERE_ITEMS.has(w)) add(w, w);
      break;
    case "place-prep":
      for (const p of ["in", "on", "under"]) add(p, p);
      if (kws.includes("over")) add("over", "over");
      break;
    case "owner-item":
      for (const w of kws) if (G4_OWNER_ITEMS.has(w)) add(w, w);
      break;
    case "time-for":
      for (const w of kws) if (G4_TIME_FOR.has(w)) add(w, w);
      break;
    case "day":
      for (const d of G4_DAYS) add(d, d);
      return out;
    case "activity-ing":
      for (const w of kws) {
        const ing = G4_ING_MAP[w];
        if (ing) add(w, ing);
      }
      break;
    case "shop-item":
      for (const w of kws) if (G4_SHOP_ITEMS.has(w)) add(w, w);
      break;
    case "job":
      for (const w of kws) if (G4_JOBS.has(w)) add(w, w);
      break;
    case "age-3rd":
      for (const n of ["six", "seven", "eight", "nine", "ten", "eleven"]) {
        if (kws.includes(n)) add(n, n);
      }
      break;
    case "weekend-routine":
      for (const w of kws) if (G4_ROUTINES.has(w)) add(w, w);
      break;
  }

  return out.slice(0, max);
}

/** All distinct, individually speakable key words for a Grade 4 lesson (single letters excluded). */
export function getGrade4SpeakableWords(l: Grade4TextbookLesson): string[] {
  return l.keyWords.filter((w) => w.length > 1);
}
