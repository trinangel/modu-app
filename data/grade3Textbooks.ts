/**
 * MODU — Grade 3 textbook curriculum (2022 revised, 8 active publishers).
 *
 * Single source of truth for lesson titles, textbook expressions and Key Words.
 * This file is intentionally dependency-free at runtime (type imports only) so it can be
 * imported by both the Next.js app and `scripts/generate-audio.mjs` (dry-run audio audit).
 *
 * Note: I-ScreaM "Go Go! ABC" is a phonics-only unit (Aa~Zz) and has no vocabulary entries here.
 * Note: Visang has no Grade 3–4 textbook in the 2022 curriculum set.
 */
import type { PublisherId } from "@/lib/types";

export interface TextbookLesson {
  publisherId: PublisherId;
  /** Numeric lesson number (matches `TextbookLessonMatch.lessonOrder`) */
  lesson: number;
  title: string;
  /** Raw textbook expressions exactly as printed (may contain `/`, `(...)`, `[...]` alternatives) */
  expressions: string[];
  /** Normalized, lowercase key words (alternatives like `hello(hi)` already split) */
  keyWords: string[];
}

// ── Key word parsing ─────────────────────────────────────────────────────────
function parseKeyWords(raw: string): string[] {
  const out: string[] = [];
  const push = (w: string) => {
    const t = w.trim();
    if (!t) return;
    const norm = t === "I" || t === "T-shirt" ? t : t.toLowerCase();
    if (!out.includes(norm)) out.push(norm);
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
  // Re-join compound words that the textbook index prints separately
  const merge = (a: string, b: string, joined: string) => {
    if (out.includes(a) && out.includes(b)) {
      out.splice(out.indexOf(a), 1, joined);
      out.splice(out.indexOf(b), 1);
    }
  };
  merge("glue", "stick", "glue stick");
  merge("ice", "cream", "ice cream");
  return out;
}

function lesson(
  publisherId: PublisherId,
  no: number,
  title: string,
  expressions: string[],
  keyWords: string
): TextbookLesson {
  return { publisherId, lesson: no, title, expressions, keyWords: parseKeyWords(keyWords) };
}

export const GRADE3_TEXTBOOK_LESSONS: TextbookLesson[] = [
  // ── 1. Mirae (Kang, 2022)
  lesson("mirae", 0, "Hello ABC World", [], "apple, banana, cat, dog, egg, fish, guitar, hat, in, jam, king, lion, monkey, name, octopus, pen, quiz, robot, sun, tomato, up, violin, water, box, yellow, zoo"),
  lesson("mirae", 1, "Hi, I'm Olly", ["Hello. / Hi. I'm Suho.", "Nice to meet you. - Nice to meet you, too.", "Bye. / Goodbye."], "hello, hi, bye, goodbye, I, you, nice, meet"),
  lesson("mirae", 2, "Sit Down, Please", ["Sit down, please. - Okay.", "Thank you. - You're welcome."], "sit, stand, close, open, come"),
  lesson("mirae", 3, "What's This?", ["What's this(that)? - It's a pencil.", "I'm sorry. - That's okay."], "bag, ball, book, chair, cup, pencil"),
  lesson("mirae", 4, "I Like Pizza", ["Do you like pizza? - Yes, I do. / No, I don't.", "I like salad. / I don't like salad."], "chicken, fish, pizza, salad, steak"),
  lesson("mirae", 5, "Do You Have a Brush?", ["Do you have a brush? - Yes, I do. / No, I don't.", "I have an eraser. / I don't have a glue stick."], "brush, eraser, glue stick, paint, ruler, scissors"),
  lesson("mirae", 6, "How Many Dogs?", ["How many dogs? - Three dogs.", "It's big."], "bear, cat, dog, monkey, rabbit, big, small"),
  lesson("mirae", 7, "How Old Are You?", ["How old are you? - I'm eight years old.", "Happy Birthday!"], "one, two, three, four, five, six, seven, eight, nine, ten"),
  lesson("mirae", 8, "I'm Happy", ["I'm happy.", "Are you hungry? - Yes, I am. / No, I'm not."], "angry, full, happy, hungry, sad, tired"),
  lesson("mirae", 9, "I Can Swim", ["Can you swim? - Yes, I can. / No, I can't.", "I can dance. / I can't sing."], "dance, sing, skate, ski, swim"),
  lesson("mirae", 10, "What Color Is It?", ["What color is it? - It's red.", "That's right."], "red, orange, yellow, green, blue, black"),
  lesson("mirae", 11, "It's Sunny", ["How's the weather? - It's sunny.", "Help me, please."], "cloudy, raining, snowing, sunny, windy"),

  // ── 2. Cheonjae (Kim, 2022)
  lesson("cheonjae-kim", 1, "Hello, ABC!", ["Hi. / Hello.", "Bye.", "I'm Coco."], "be, bye, hello(hi), I"),
  lesson("cheonjae-kim", 2, "What's This?", ["What's this / that? - It's a bag.", "Look!"], "a, bag, book, chant, cup, go, hat, it, let, look, pen, pig, ready, robot, that, this, what"),
  lesson("cheonjae-kim", 3, "Sit Down, Please", ["Sit down, please. - Okay.", "I'm sorry. - That's okay."], "close, come, door, down, game, here, okay, one, open, please, sit, sorry, stand, the, three, two, up"),
  lesson("cheonjae-kim", 4, "How Many Melons?", ["How many apples? - Two apples.", "Good!"], "apple, carrot, dad, dog, eight, five, four, good, how, lemon, many, melon, nine, orange, seven, six, ten, tomato"),
  lesson("cheonjae-kim", 5, "I Like Pizza", ["Do you like pizza? - Yes, I do. / No, I don't.", "I like pizza. / I don't like pizza."], "bread, cake, cheese, chicken, do, fan, fish, like, no, not, pizza, salad, steak, van, vest, yes, you"),
  lesson("cheonjae-kim", 6, "What Color Is It?", ["What color is it? - It's red.", "Thank you. - You're welcome."], "and, at, black, blue, color, cool, green, lion, red, thank, welcome, white, yellow"),
  lesson("cheonjae-kim", 7, "Is It a Dog?", ["Is it a dog? - Yes, it is. / No, it isn't.", "It's big."], "bear, big, bird, cat, cute, fox, small, zebra, zoo"),
  lesson("cheonjae-kim", 8, "Do You Have a Pencil?", ["Do you have a pencil? - Yes, I do. / No, I don't.", "I have a ruler. / I don't have a ruler."], "crayon, eraser, glue, stick, have, mom, notebook, now, pencil, ruler"),
  lesson("cheonjae-kim", 9, "Can You Swim?", ["Can you run? - Yes, I can. / No, I can't.", "I can run. / I can't run."], "can, dance, hot, jam, jump, run, shark, sing, skate, swim, ticket, too"),
  lesson("cheonjae-kim", 10, "She's My Mom", ["Who is he/she? - He's my dad. / She's my mom.", "He's/She's tall."], "brother, grandma, grandpa, he, king, kite, queen, quiz, she, sister, strong, tall, who"),
  lesson("cheonjae-kim", 11, "It's Snowing", ["How's the weather? - It's sunny.", "Let's go outside."], "cap, cloudy, cold, outside, raining, snowing, sunny, there, umbrella, water, weather, windy"),

  // ── 3. I-ScreaM (Park, 2022)  (Go Go! ABC = phonics Aa~Zz only)
  lesson("iscream", 1, "Hello, I'm Mo", ["Hi.[Hello.] / Goodbye.[Bye.]", "I'm Suho.", "What's your name? - My name is Suho."], "hi, hello, goodbye[bye], what, be, you, name, I, apple, ball, cat, dog"),
  lesson("iscream", 2, "What's This?", ["What's this[that]? - It's a pen.", "Look."], "this, that, it, doll, pen, look, book, a, tape, map, egg, fish, go, hat"),
  lesson("iscream", 3, "Stand Up, Please", ["Stand up, please. - Okay.", "Great!"], "sit, down, jump, go, good, please, open, door, stand, up, great, come, here, close, there, the, okay, ink, kite, lemon"),
  lesson("iscream", 4, "Do You Like Pandas?", ["Do you like pandas? - Yes, I do. / No, I don't.", "I (don't) like pandas."], "do, like, yes, not, panda, tiger, bird, pig, duck, horse, lion, monkey, mom, name, orange"),
  lesson("iscream", 5, "How Many Apples?", ["How many apples? - Three apples.", "Thank you."], "many, kiwi, banana, tomato, potato, carrot, one, two, three, four, five, thank, six, how, queen, run, sun, up"),
  lesson("iscream", 6, "What Color Is It?", ["What color is it? - It's red.", "How about you?"], "color, white, red, blue, green, purple, black, orange, yellow, T-shirt, about, violin, wind, box, zoo"),
  lesson("iscream", 7, "I Can Swim", ["Can you swim? - Yes, I can. / No, I can't.", "I can swim. / I can't swim."], "can, swim, dance, skate, ski, sorry, so, climb, fast, well"),
  lesson("iscream", 8, "Do You Have a Pencil?", ["Do you have a pencil? - Yes, I do. / No, I don't.", "I have a pencil. / I don't have a pencil."], "have, notebook, eraser, pencil, ruler, cake, glue"),
  lesson("iscream", 9, "Who Is She?", ["Who is he? - He's my dad.", "He's tall."], "who, she, he, mom, dad, sister, brother, tall, pretty, cute, bee, beef, cool, family, left, prince"),
  lesson("iscream", 10, "Don't Run, Please", ["Don't run, please. - Okay. / Sorry.", "Watch out!"], "do, not, touch, eat, watch, out, push, talk, please, bike, fire, lip, run"),
  lesson("iscream", 11, "How Old Are You?", ["How old are you? - I'm nine years old.", "Happy birthday!"], "how, old, year, happy, birthday, fox, nose, stop, to, one, two, three, four, five, six, seven, eight, nine, ten"),
  lesson("iscream", 12, "How's the Weather?", ["How's the weather? - It's sunny.", "Let's go outside."], "how, weather, sunny, snowing, raining, outside, let, hot, cold, in, there, windy"),

  // ── 4. YBM (Choi, 2022)
  lesson("ybm-choi", 1, "Hello, ABC!", ["Hi. / Hello.", "I'm Leo. / My name is Hana.", "Thank you.", "Goodbye."], "I, am, goodbye, hello, hi, is, name, thank, you"),
  lesson("ybm-choi", 2, "What's This?", ["What's this? - It's a ball.", "It's big."], "bag, ball, car, chair, clock, cup, doll, big, small"),
  lesson("ybm-choi", 3, "Sit Down, Please", ["Sit down, please. - Okay.", "Don't run, please."], "close, come, look, open, run, sit, stand"),
  lesson("ybm-choi", 4, "How Many Cows?", ["How many cows? - Three cows.", "Look!"], "cat, cow, dog, duck, lion, monkey, pig, rabbit, zebra, one, two, three, four, five"),
  lesson("ybm-choi", 5, "Do You Like Apples?", ["Do you like apples? - Yes, I do. / No, I don't.", "I like oranges"], "apple, banana, fig, grapes, orange, tomato, bread, ice cream, pizza, salad, soup"),
  lesson("ybm-choi", 6, "I Can Jump", ["Can you jump? - Yes, I can.", "You can do it."], "catch, climb, dance, fly, jump, kick, ski, slide, swim"),
  lesson("ybm-choi", 7, "I Have a Pencil", ["Do you have a pencil? - Yes, I do. / No, I don't.", "I (don't) have a pencil."], "crayon, eraser, glue stick, notebook, pencil, pencil case, ruler, scissors"),
  lesson("ybm-choi", 8, "I'm Happy", ["I'm happy.", "How old are you? - I'm ten years old."], "angry, happy, hungry, sad, tired, six, seven, eight, nine, ten, birthday"),
  lesson("ybm-choi", 9, "What Color Is It?", ["What color is it? - It's red.", "That's right."], "blue, brown, green, orange, pink, purple, red, yellow, white, color"),
  lesson("ybm-choi", 10, "How's the Weather?", ["How's the weather? - It's raining.", "Let's go outside. - Okay."], "cloudy, cold, hot, raining, snowing, sunny, windy, hat, snowman, weather"),

  // ── 5. DongA (Yoon, 2022)
  lesson("donga", 1, "Hello, ABC!", ["Hello(Hi). / Bye.", "I'm Zico.", "Thank you."], "be, bye, five, four, hello(hi), I, one, six, thank, three, two, you"),
  lesson("donga", 2, "What's This?", ["What's this/that? - It's a ball.", "It's nice!"], "a, apple, ball, book, cat, dog, drone, fan, great, hat, it, look, nice, that, this, too, what"),
  lesson("donga", 3, "Sit Down, Please", ["Sit down(, please). - Okay.", "I'm sorry. - That's okay."], "bee, box, close, come, door, down, here, iguana, okay, open, please, sit, the, sorry, stand, up, window"),
  lesson("donga", 4, "How Many Carrots?", ["How many carrots? - Four carrots.", "Thank you. - You're welcome."], "carrot, eight, good, how, kiwi, lemon, many, nine, no, orange, potato, seven, ten, tomato, welcome"),
  lesson("donga", 5, "I Like Salad", ["Do you like salad? - Yes, I do. / No, I don't.", "I like salad. / I don't like salad."], "about, and, banana, bread, chicken, chip, curry, do, fish, juice, like, milk, not, pizza, quiz, salad, steak, yes"),
  lesson("donga", 6, "What Color Is It?", ["What color is it? - It's green.", "Look at the flower."], "at, black, blue, color, flower, for, green, now, red, umbrella, violin, white, yellow"),
  lesson("donga", 7, "I Have a Pencil", ["Do you have a pencil? - Yes, I do. / No, I don't.", "I have a pencil. / I don't have a pencil."], "boat, crayon, eraser, have, pen, pencil, piano, ruler, tape"),
  lesson("donga", 8, "Can You Swim?", ["Can you swim? - Yes, I can. / No, I can't.", "I can swim. / I can't swim."], "can, climb, dance, dive, go, jump, sing, skate, ski, swim, tennis"),
  lesson("donga", 9, "It's Big!", ["It's big.", "Is it a bear? - Yes, it is. / No, it isn't."], "baby, bear, big, cow, duck, game, kangaroo, lion, panda, pig, small, tiger, very"),
  lesson("donga", 10, "Who Is He?", ["Who is he/she? - He's/She's my dad/mom.", "He's/She's tall."], "brother, dad, grandma, grandpa, he, kick, macaron, mom, pretty, she, sister, tall, who, zebra, zoo"),
  lesson("donga", 11, "How's the Weather?", ["How's the weather? - It's sunny.", "Let's go outside. - Okay."], "cloudy, let, outside, raining, snowing, snowman, sunny, there, weather, windy"),

  // ── 6. YBM (Kim, 2022)
  lesson("ybm-kim", 1, "Hello! I'm Dito", ["Hello!/Hi!", "I'm Siyun. - Nice to meet you.", "What's your name? - My name is Yeji.", "Goodbye."], "be, everyone, goodbye, hello, I, meet, name, nice, to, too, what, you"),
  lesson("ybm-kim", 2, "Sit Down, Please", ["Sit down, please. - Okay.", "Thank you. - You're welcome."], "close, door, down, great, no, okay, open, please, sit, stand, thank, the, up, welcome, window"),
  lesson("ybm-kim", 3, "What's This?", ["What's this/that? - It's a bag.", "Look!"], "a, bag, ball, book, clock, doll, hat, help, it, look, pencil, that, this, violin"),
  lesson("ybm-kim", 4, "I Like Pizza", ["Do you like chicken? - Yes, I do. / No, I don't.", "I like pizza. / I don't like pizza."], "apple, candy, chicken, cookie, cream, do, good, ice, kiwi, like, milk, not, pizza, salad, vegetable, yes"),
  lesson("ybm-kim", 5, "How Many Tigers?", ["How many tigers? - Three tigers.", "It's big. / It's small."], "big, cat, dog, how, kangaroo, many, one, pig, small, tiger, zebra, zoo, two, three, four, five"),
  lesson("ybm-kim", 6, "Can You Swim?", ["Can you swim? - Yes, I can. / No, I can't.", "I can swim. / I can't swim."], "bird, can, come, dance, fly, foot, fun, here, jump, run, skate, swim, walk"),
  lesson("ybm-kim", 7, "What Color Is It?", ["What color is it? - It's green.", "I don't know."], "and, at, blue, car, color, flower, green, know, now, orange, pink, pretty, red, right, yellow"),
  lesson("ybm-kim", 8, "Do You Have a Ruler?", ["Do you have a ruler? - Yes, I do. / No, I don't.", "Here you are."], "any, crayon, doughnut, eraser, glue, have, long, love, notebook, pen, ruler, scissors, stick"),
  lesson("ybm-kim", 9, "How Old Are You?", ["How old are you? - I'm nine years old.", "Happy Birthday!"], "birthday, eat, happy, in, menu, old, play, year, six, seven, eight, nine, ten"),
  lesson("ybm-kim", 10, "He's My Dad", ["Who is he/she? - He's my dad. / She's my mom.", "Well done!"], "beautiful, brother, dad, grandfather, grandmother, he, mom, she, show, sister, tall, well, who"),
  lesson("ybm-kim", 11, "How's the Weather?", ["How's the weather? - It's sunny.", "Let's go outside."], "cloudy, cold, go, hot, let, outside, raining, see, snowing, sunny, we, weather, windy"),

  // ── 7. Cheonjae (Ham, 2022)
  lesson("cheonjae-ham", 1, "Hello, ABC!", [], "apple, ball, cat, dog, egg, five, game, hat, hello, in, jump, king, lion, monkey, nine, orange, pizza, queen, ring, sit, six, ten, up, violin, wind, yellow, zebra"),
  lesson("cheonjae-ham", 2, "Hi, I'm Momo", ["Hi. / Hello.", "Bye.", "I'm Momo.", "How are you? - I'm fine."], "be, bye, fine, how, I, you"),
  lesson("cheonjae-ham", 3, "What's This?", ["What's this/that? - It's a bike.", "Nice!"], "a, bike, cup, doll, it, look, nice, robot, that, this, what, yes"),
  lesson("cheonjae-ham", 4, "Stand Up, Please", ["Stand up, please. - Okay.", "Thank you."], "close, come, door, down, here, okay, open, please, stand, thank, the, touch"),
  lesson("cheonjae-ham", 5, "How Many Cows?", ["How many cows? - Three cows.", "That's right."], "cow, eight, four, many, no, one, pig, right, seven, three, two"),
  lesson("cheonjae-ham", 6, "Do You Have a Pencil?", ["Do you have a pencil? - Yes, I do. / No, I don't.", "I (don't) have a brush."], "at, book, brush, do, eraser, great, have, not, pen, pencil, tape"),
  lesson("cheonjae-ham", 7, "What Color Is It?", ["What color is it? - It's pink.", "I'm sorry. - That's okay."], "black, blue, color, flower, green, hand, now, pink, red, sorry, use, wash, white"),
  lesson("cheonjae-ham", 8, "I Like Apples", ["Do you like apples? - Yes, I do. / No, I don't.", "I like carrots. / I don't like carrots."], "and, banana, carrot, chicken, dad, good, juice, like, potato, tomato"),
  lesson("cheonjae-ham", 9, "Wow, It's Big!", ["It's big.", "Is it a bird? - Yes, it is. / No, it isn't."], "big, bird, cheese, elephant, say, small, tall, too, tree, very"),
  lesson("cheonjae-ham", 10, "Can You Jump?", ["Can you skate? - Yes, I can. / No, I can't.", "I can dance. / I can't dance."], "can, dance, go, helmet, high, ready, run, sing, skate, swim"),
  lesson("cheonjae-ham", 11, "He's My Dad", ["Who's he/she? - He's my dad / She's my sister.", "He's tall."], "brother, for, grandfather, grandmother, he, mom, pretty, she, sister, who"),
  lesson("cheonjae-ham", 12, "How's the Weather?", ["How's the weather? - It's snowing.", "Put on your coat."], "cap, cloudy, coat, jacket, on, put, raining, sunny, snowing, there, wake, weather"),

  // ── 8. Cheonjae (Lee, 2022)
  lesson("cheonjae-lee", 1, "Hello, ABC", [], "alphabet, am, big, goodbye, hello, I, meet, nice, sing, small, to, too, you"),
  lesson("cheonjae-lee", 2, "What's This?", ["What's this/that? - It's a pen.", "Look!"], "a, apple, bag, candy, cup, doll, egg, hat, it, look, pen, that, this, what, yes"),
  lesson("cheonjae-lee", 3, "Sit Down, Please", ["Sit down, please. - Okay.", "Great!"], "close, come, door, down, eye, five, good, grandma, great, here, igloo, jump, okay, open, please, sit, stand, the, up"),
  lesson("cheonjae-lee", 4, "Do You Like Tomatoes?", ["Do you like tomatoes? - Yes, I do. / No, I don't.", "I (don't) like apples."], "banana, bean, box, carrot, do, kiwi, like, monkey, nine, no, not, orange, tomato"),
  lesson("cheonjae-lee", 5, "How Many Pigs?", ["How many pigs? - Five pigs.", "They're big."], "cat, dog, eight, elephant, four, how, many, one, pig, queen, rabbit, seven, six, ten, they, three, two"),
  lesson("cheonjae-lee", 6, "Can You Jump?", ["Can you jump? - Yes, I can. / No, I can't.", "I can jump. / I can't jump.", "You can do it!"], "can, climb, fly, mom, run, swim, violin, walk, yellow, zoo"),
  lesson("cheonjae-lee", 7, "Do You Have a Pencil?", ["Do you have a pencil? - Yes, I do. / No, I don't.", "I (don't) have a pencil.", "Here you are."], "book, camera, coat, eraser, glue, have, lemon, notebook, pencil, scissors, stick, toy"),
  lesson("cheonjae-lee", 8, "Are You Happy?", ["Are you happy? - Yes, I am. / No, I'm not.", "I'm happy.", "I'm sorry. - That's okay."], "go, happy, hungry, now, sad, sorry, thirsty, tired, very"),
  lesson("cheonjae-lee", 9, "What Color Is It?", ["What color is it? - It's red.", "Thank you. - You're welcome."], "bike, black, blue, color, green, new, paint, pink, red, thank, tiger, welcome, white"),
  lesson("cheonjae-lee", 10, "She's My Mom", ["Who's she/he? - She's my mom. / He's my dad.", "She's/He's tall."], "brother, cool, dad, frog, he, she, sister, strong, tall, who"),
  lesson("cheonjae-lee", 11, "How's the Weather?", ["How's the weather? - It's snowing.", "Let's play outside."], "cloudy, cold, let, out, play, raining, snowing, sunny, there, we, weather, windy"),
];

export function findTextbookLesson(
  publisherId: PublisherId,
  lessonNo: number
): TextbookLesson | null {
  return (
    GRADE3_TEXTBOOK_LESSONS.find(
      (l) => l.publisherId === publisherId && l.lesson === lessonNo
    ) ?? null
  );
}

export function getPublisherLessons(publisherId: PublisherId): TextbookLesson[] {
  return GRADE3_TEXTBOOK_LESSONS.filter((l) => l.publisherId === publisherId).sort(
    (a, b) => a.lesson - b.lesson
  );
}

// ── Expression expansion (raw printed expression -> clean spoken sentences) ──
function expandAlternatives(v: string): string[] {
  // X[Y] alternatives, e.g. "this[that]?" or "Hi.[Hello.]"
  let m = v.match(/(\S+?)\[([^\]]+)\]/);
  if (m) {
    return [
      ...expandAlternatives(v.replace(m[0], m[1])),
      ...expandAlternatives(v.replace(m[0], m[2])),
    ];
  }
  // glued parentheses, e.g. "this(that)?", "Hello(Hi).", "down(, please)."
  m = v.match(/(\S+?)\(([^)]+)\)/);
  if (m) {
    if (/^\W/.test(m[2])) {
      return [
        ...expandAlternatives(v.replace(m[0], m[1])),
        ...expandAlternatives(v.replace(m[0], m[1] + m[2])),
      ];
    }
    return [
      ...expandAlternatives(v.replace(m[0], m[1])),
      ...expandAlternatives(v.replace(m[0], m[2])),
    ];
  }
  // spaced optional parentheses, e.g. "I (don't) like"
  m = v.match(/\(([^)]+)\)\s?/);
  if (m) {
    return [
      ...expandAlternatives(v.replace(m[0], "")),
      ...expandAlternatives(v.replace(m[0], m[1] + (m[0].endsWith(" ") ? " " : ""))),
    ];
  }
  // slash alternatives within tokens, e.g. "he/she?" or "He's/She's" (zipped by index)
  const slashTokens = v.match(/\S+\/\S+/g);
  if (slashTokens) {
    const groups = slashTokens.map((tok) => {
      const punct = (tok.match(/[.?!,]+$/) ?? [""])[0];
      const core = punct ? tok.slice(0, -punct.length) : tok;
      return { tok, parts: core.split("/"), punct };
    });
    const arity = Math.max(...groups.map((g) => g.parts.length));
    const variants: string[] = [];
    for (let i = 0; i < arity; i++) {
      let s = v;
      for (const g of groups) {
        const part = g.parts[Math.min(i, g.parts.length - 1)];
        s = s.replace(g.tok, part + (/[.?!]$/.test(part) ? "" : g.punct));
      }
      variants.push(s);
    }
    return variants;
  }
  return [v];
}

/** Expands one raw textbook expression into clean, individually speakable sentences. */
export function expandExpression(raw: string): string[] {
  const out: string[] = [];
  // " / " followed by a lowercase word is an in-sentence alternative ("this / that?")
  const segments = raw.replace(/ \/ (?=[a-z])/g, "/").split(/\s+-\s+|\s+\/\s+/);
  for (const seg of segments) {
    for (const variant of expandAlternatives(seg.trim())) {
      for (const sentence of variant.split(/(?<=[.!?])\s+/)) {
        let s = sentence.trim().replace(/\s+/g, " ");
        if (!s) continue;
        if (!/[.!?]$/.test(s)) s += ".";
        if (!out.includes(s)) out.push(s);
      }
    }
  }
  return out;
}

export function getLessonSentences(l: TextbookLesson): string[] {
  const out: string[] = [];
  for (const raw of l.expressions) {
    for (const s of expandExpression(raw)) if (!out.includes(s)) out.push(s);
  }
  return out;
}

// ── Slot-word selection (fill-in-the-blank options from a lesson's Key Words) ──
export type SlotKind =
  | "name"
  | "greeting"
  | "thing"
  | "item"
  | "plural"
  | "like"
  | "color"
  | "action"
  | "feeling"
  | "size"
  | "age"
  | "family-any"
  | "family-m"
  | "family-f"
  | "weather"
  | "command";

const SLOT_KIND_BY_TEMPLATE: Record<string, SlotKind> = {
  "g3-p1|Hi, I'm {slot}.": "name",
  "g3-p1|Hello, {slot}!": "greeting",
  "g3-p1|Hello, I'm {slot}.": "name",
  "g3-p1|Hello! I'm {slot}.": "name",
  "g3-p2|It's {slot}.": "thing",
  "g3-p2|Is it {slot}?": "thing",
  "g3-p3|{slot}, please.": "command",
  "g3-p4|How many {slot}?": "plural",
  "g3-p5|I like {slot}.": "like",
  "g3-p5|Do you like {slot}?": "like",
  "g3-p6|It's {slot}.": "color",
  "g3-p7|I have {slot}.": "item",
  "g3-p7|Do you have {slot}?": "item",
  "g3-p8|Can you {slot}?": "action",
  "g3-p8|I can {slot}.": "action",
  "g3-p9|I am {slot}.": "feeling",
  "g3-p9|I'm {slot}.": "feeling",
  "g3-p9|Are you {slot}?": "feeling",
  "g3-p9|It's {slot}!": "size",
  "g3-p9|Wow, it's {slot}!": "size",
  "g3-p9|I'm {slot} years old.": "age",
  "g3-p10|This is my {slot}.": "family-any",
  "g3-p10|He's my {slot}.": "family-m",
  "g3-p10|She's my {slot}.": "family-f",
  "g3-p11|It is {slot}.": "weather",
  "g3-p11|It's {slot}.": "weather",
};

export function slotKindFor(patternId: string, templateEn: string): SlotKind | null {
  return SLOT_KIND_BY_TEMPLATE[`${patternId}|${templateEn}`] ?? null;
}

const set = (s: string) => new Set(s.split(",").map((x) => x.trim()));
const ANIMALS = set("bear, cat, dog, monkey, rabbit, bird, cow, duck, pig, lion, tiger, zebra, panda, horse, fox, shark, kangaroo, elephant, frog, iguana, bee");
const FOOD_COUNT = set("apple, banana, kiwi, tomato, potato, carrot, lemon, melon, fig, doughnut, cookie, orange, grapes, bean, chip, macaron, vegetable");
const FOOD_UNCOUNT = set("pizza, salad, chicken, fish, steak, bread, cheese, cake, milk, juice, curry, soup, ice cream, candy");
const ITEMS = set("pencil, pen, eraser, ruler, brush, crayon, notebook, glue stick, pencil case, tape, book, bag, camera, toy, doll, ball, cup, umbrella, hat, scissors");
const THINGS_EXTRA = set("chair, clock, car, bike, robot, door, window, box, fan, map, egg, boat, drone, piano, violin, kite");
const ACTIONS = set("swim, jump, run, dance, sing, skate, ski, climb, dive, fly, catch, kick, slide, walk");
const FEELINGS = set("angry, full, happy, hungry, sad, tired, thirsty");
const SIZES = set("big, small, tall, cute, long, pretty, nice, great, cool, strong");
const COLORS = ["red", "orange", "yellow", "green", "blue", "black", "white", "purple", "pink", "brown"];
const NUMBERS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const WEATHER = set("sunny, cloudy, raining, snowing, windy, cold, hot");
const FAMILY_M = set("dad, brother, grandpa, grandfather");
const FAMILY_F = set("mom, sister, grandma, grandmother");
const POS_COMMANDS: Record<string, string> = {
  sit: "Sit down",
  stand: "Stand up",
  come: "Come here",
  close: "Close the door",
  open: "Open the door",
};
const NEG_COMMANDS: Record<string, string> = {
  run: "Don't run",
  touch: "Don't touch",
  push: "Don't push",
  talk: "Don't talk",
  eat: "Don't eat",
};
const NO_ARTICLE = set("scissors, grapes");
const PLURAL_AS_IS = set("fish, scissors, grapes");

function pluralize(w: string): string {
  if (PLURAL_AS_IS.has(w)) return w;
  if (/(tomato|potato)$/.test(w)) return w + "es";
  if (/(s|x|z|ch|sh)$/.test(w)) return w + "es";
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
  return w + "s";
}

function withArticle(w: string): string {
  if (NO_ARTICLE.has(w)) return w;
  return (/^[aeiou]/.test(w) ? "an " : "a ") + w;
}

export interface LessonSlotWord {
  /** Base key word (used for emoji / Korean lookup) */
  word: string;
  /** English as inserted into `{slot}` */
  english: string;
}

export function getLessonNames(l: TextbookLesson): string[] {
  const names: string[] = [];
  for (const e of l.expressions) {
    for (const m of e.matchAll(/(?:I'm|name is)\s+([A-Z][a-z]+)/g)) {
      if (!names.includes(m[1])) names.push(m[1]);
    }
  }
  return names;
}

/** Picks up to `max` slot words for `kind` from a lesson's key words (and expressions for names). */
export function getLessonSlotWords(
  kind: SlotKind,
  l: TextbookLesson,
  max = 6
): LessonSlotWord[] {
  const kws = l.keyWords;
  const out: LessonSlotWord[] = [];
  const add = (word: string, english: string) => {
    if (!out.some((o) => o.english === english)) out.push({ word, english });
  };
  switch (kind) {
    case "name":
      for (const n of getLessonNames(l)) add(n, n);
      break;
    case "greeting":
      for (const n of getLessonNames(l)) add(n, n);
      if (kws.includes("everyone")) add("everyone", "everyone");
      if (/^Hello, ABC/.test(l.title)) add("ABC", "ABC");
      break;
    case "thing":
      for (const w of kws) {
        if (ITEMS.has(w) || THINGS_EXTRA.has(w) || ANIMALS.has(w)) add(w, withArticle(w));
      }
      break;
    case "item":
      for (const w of kws) if (ITEMS.has(w)) add(w, withArticle(w));
      break;
    case "plural":
      for (const w of kws) {
        if (ANIMALS.has(w) || FOOD_COUNT.has(w)) add(w, pluralize(w));
      }
      break;
    case "like":
      for (const w of kws) {
        if (FOOD_UNCOUNT.has(w)) add(w, w);
        else if (FOOD_COUNT.has(w) || ANIMALS.has(w)) add(w, pluralize(w));
      }
      break;
    case "color":
      for (const w of COLORS) if (kws.includes(w)) add(w, w);
      for (const w of ["red", "orange", "yellow", "green", "blue", "black"]) add(w, w);
      break;
    case "action":
      for (const w of kws) if (ACTIONS.has(w)) add(w, w);
      break;
    case "feeling":
      for (const w of kws) if (FEELINGS.has(w)) add(w, w);
      for (const w of ["happy", "sad", "angry", "hungry", "tired"]) add(w, w);
      break;
    case "size":
      for (const w of kws) if (SIZES.has(w)) add(w, w);
      break;
    case "age":
      for (const w of NUMBERS.slice(5)) if (kws.includes(w)) add(w, w);
      break;
    case "family-any":
      for (const w of kws) if (FAMILY_M.has(w) || FAMILY_F.has(w)) add(w, w);
      break;
    case "family-m":
      for (const w of kws) if (FAMILY_M.has(w)) add(w, w);
      break;
    case "family-f":
      for (const w of kws) if (FAMILY_F.has(w)) add(w, w);
      break;
    case "weather":
      for (const w of kws) if (WEATHER.has(w)) add(w, w);
      for (const w of ["sunny", "cloudy", "raining", "snowing", "windy"]) add(w, w);
      break;
    case "command": {
      const hasDont = l.expressions.some((e) => /Don't/.test(e));
      for (const w of kws) {
        if (POS_COMMANDS[w]) add(w, POS_COMMANDS[w]);
        if (hasDont && NEG_COMMANDS[w]) add(w, NEG_COMMANDS[w]);
      }
      break;
    }
  }
  return out.slice(0, max);
}

/** All distinct, individually speakable key words for a lesson (single letters excluded: letter bank covers them). */
export function getLessonSpeakableWords(l: TextbookLesson): string[] {
  return l.keyWords.filter((w) => w.length > 1);
}
