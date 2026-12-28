export type BuddyAnimal = "bear" | "fox" | "rabbit" | "cat" | "puppy" | "panda";

export const BUDDY_ANIMALS: BuddyAnimal[] = [
  "bear",
  "fox",
  "rabbit",
  "cat",
  "puppy",
  "panda",
];

export const BUDDY_LABEL_KO: Record<BuddyAnimal, string> = {
  bear: "곰",
  fox: "여우",
  rabbit: "토끼",
  cat: "고양이",
  puppy: "강아지",
  panda: "판다",
};

const GUEST_KEY = "modu-guest-buddy-v1";

const NICK_TO_ANIMAL: [RegExp, BuddyAnimal][] = [
  [/bear/i, "bear"],
  [/fox/i, "fox"],
  [/rabbit/i, "rabbit"],
  [/cat/i, "cat"],
  [/dog|puppy/i, "puppy"],
  [/panda/i, "panda"],
];

/** Maps a nickname like `HappyCat27` to a buddy animal (stable hash for other animals). */
export function animalFromNickname(nickname: string): BuddyAnimal {
  for (const [re, animal] of NICK_TO_ANIMAL) {
    if (re.test(nickname)) return animal;
  }
  let h = 0;
  for (let i = 0; i < nickname.length; i++) h = (h * 31 + nickname.charCodeAt(i)) >>> 0;
  return BUDDY_ANIMALS[h % BUDDY_ANIMALS.length];
}

export function loadGuestBuddy(): BuddyAnimal {
  if (typeof window === "undefined") return "bear";
  try {
    const raw = window.localStorage.getItem(GUEST_KEY) as BuddyAnimal | null;
    if (raw && BUDDY_ANIMALS.includes(raw)) return raw;
    const pick = BUDDY_ANIMALS[Math.floor(Math.random() * BUDDY_ANIMALS.length)];
    window.localStorage.setItem(GUEST_KEY, pick);
    return pick;
  } catch {
    return "bear";
  }
}

export function saveGuestBuddy(animal: BuddyAnimal): void {
  try {
    window.localStorage.setItem(GUEST_KEY, animal);
  } catch {
    // ignore
  }
}

export function nextBuddy(current: BuddyAnimal): BuddyAnimal {
  return BUDDY_ANIMALS[(BUDDY_ANIMALS.indexOf(current) + 1) % BUDDY_ANIMALS.length];
}
