/**
 * Visual extras for Grade 3 flashcards (kept out of grade3Vocab.ts so that
 * file stays a clean, easy-to-edit word list).
 *
 *  - `icon`: filename inside /public/icons (illustrated SVG)
 *  - `emoji`: fallback shown when there is no icon
 *
 * Words that already have artwork in lib/vocab-database.ts reuse it
 * automatically; this map only fills the gaps.
 */
export interface Grade3Visual {
  icon?: string;
  emoji: string;
}

export const GRADE3_VISUALS: Record<string, Grade3Visual> = {
  // common words
  everyone: { emoji: "🙌" },
  very: { emoji: "💯" },
  // school
  window: { emoji: "🪟" },
  door: { icon: "046-door.svg", emoji: "🚪" },
  clock: { icon: "005-clock.svg", emoji: "🕒" },
  "pencil case": { icon: "013-pencil case.svg", emoji: "👝" },
  "glue stick": { icon: "023-glue stick.svg", emoji: "🧴" },
  tape: { icon: "036-tape.svg", emoji: "📼" },
  // actions
  sit: { emoji: "🪑" },
  stand: { emoji: "🧍" },
  open: { emoji: "📖" },
  close: { emoji: "📕" },
  come: { emoji: "🫴" },
  look: { emoji: "👀" },
  touch: { emoji: "☝️" },
  eat: { emoji: "🍽️" },
  push: { emoji: "🫸" },
  swim: { emoji: "🏊" },
  dive: { emoji: "🤿" },
  tennis: { icon: "024-tennis-ball.svg", emoji: "🎾" },
  skate: { emoji: "⛸️" },
  ski: { emoji: "⛷️" },
  // food
  salad: { icon: "021-salad.svg", emoji: "🥗" },
  steak: { emoji: "🥩" },
  kiwi: { icon: "028-kiwi.svg", emoji: "🥝" },
  lemon: { emoji: "🍋" },
  potato: { emoji: "🥔" },
  tomato: { icon: "049-tomato.svg", emoji: "🍅" },
  curry: { emoji: "🍛" },
  macaron: { emoji: "🧁" },
  melon: { emoji: "🍈" },
  milk: { emoji: "🥛" },
  "ice cream": { icon: "045-ice-cream.svg", emoji: "🍦" },
  // animals
  monkey: { emoji: "🐵" },
  lion: { emoji: "🦁" },
  pig: { emoji: "🐷" },
  cow: { emoji: "🐮" },
  iguana: { emoji: "🦎" },
  kangaroo: { emoji: "🦘" },
  tiger: { emoji: "🐯" },
  zebra: { icon: "zebra.svg", emoji: "🦓" },
  elephant: { emoji: "🐘" },
  panda: { emoji: "🐼" },
  // colors
  red: { emoji: "🔴" },
  blue: { emoji: "🔵" },
  yellow: { emoji: "🟡" },
  green: { emoji: "🟢" },
  black: { emoji: "⚫" },
  white: { emoji: "⚪" },
  orange: { emoji: "🟠" },
  purple: { emoji: "🟣" },
  pink: { icon: "/icons/new/pink.svg", emoji: "🩷" },
  // numbers
  one: { emoji: "1️⃣" },
  two: { emoji: "2️⃣" },
  three: { emoji: "3️⃣" },
  four: { emoji: "4️⃣" },
  five: { emoji: "5️⃣" },
  six: { emoji: "6️⃣" },
  seven: { emoji: "7️⃣" },
  eight: { emoji: "8️⃣" },
  nine: { emoji: "9️⃣" },
  ten: { emoji: "🔟" },
  // objects
  drone: { emoji: "🚁" },
  hat: { emoji: "🎩" },
  umbrella: { icon: "016-umbrella.svg", emoji: "☂️" },
  boat: { icon: "030-paper boat.svg", emoji: "⛵" },
  robot: { emoji: "🤖" },
  doll: { emoji: "🪆" },
  violin: { emoji: "🎻" },
  // feelings
  hungry: { emoji: "🤤" },
  thirsty: { emoji: "🥤" },
  // family
  mom: { emoji: "👩" },
  dad: { emoji: "👨" },
  grandfather: { emoji: "👴" },
  grandmother: { emoji: "👵" },
};

