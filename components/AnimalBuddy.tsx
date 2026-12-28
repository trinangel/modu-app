"use client";

import { useCallback, useEffect, useState } from "react";
import {
  animalFromNickname,
  loadGuestBuddy,
  nextBuddy,
  saveGuestBuddy,
  type BuddyAnimal,
} from "@/lib/animalBuddy";

export type BuddyMood = "idle" | "happy" | "retry" | "listening" | "celebrate";

const LOOKS: Record<
  BuddyAnimal,
  {
    fur: string;
    inner: string;
    ears: "round" | "pointy" | "long" | "floppy";
    muzzle?: string;
    patch?: string;
  }
> = {
  bear: { fur: "#b9835a", inner: "#e8c4a0", ears: "round", muzzle: "#f1dcc4" },
  fox: { fur: "#f08a3c", inner: "#fff1e0", ears: "pointy", muzzle: "#fff1e0" },
  rabbit: { fur: "#f4efe9", inner: "#f9b8c8", ears: "long", muzzle: "#ffffff" },
  cat: { fur: "#9aa3b2", inner: "#f9b8c8", ears: "pointy", muzzle: "#e5e9ef" },
  puppy: { fur: "#d9a066", inner: "#8a5a34", ears: "floppy", muzzle: "#f6e3c9" },
  panda: { fur: "#ffffff", inner: "#2d3748", ears: "round", patch: "#2d3748", muzzle: "#ffffff" },
};

interface Props {
  animal: BuddyAnimal;
  mood?: BuddyMood;
  size?: number;
  /** Short speech text shown for 1.2s whenever `bubbleKey` changes */
  bubble?: string | null;
  bubbleKey?: number;
  /** Optional honey pot held in front (Star Catcher) */
  holdHoney?: boolean;
  className?: string;
}

export default function AnimalBuddy({
  animal,
  mood = "idle",
  size = 96,
  bubble = null,
  bubbleKey = 0,
  holdHoney = false,
  className = "",
}: Props) {
  const look = LOOKS[animal];
  const [showBubble, setShowBubble] = useState(false);

  useEffect(() => {
    if (!bubble || !bubbleKey) return;
    setShowBubble(true);
    const t = setTimeout(() => setShowBubble(false), 1200);
    return () => clearTimeout(t);
  }, [bubble, bubbleKey]);

  const happyEyes = mood === "happy" || mood === "celebrate";
  const ears = (
    <g className="buddy-ears">
      {look.ears === "round" && (
        <>
          <circle cx="24" cy="24" r="13" fill={look.patch ?? look.fur} />
          <circle cx="76" cy="24" r="13" fill={look.patch ?? look.fur} />
          {!look.patch && (
            <>
              <circle cx="24" cy="24" r="7" fill={look.inner} />
              <circle cx="76" cy="24" r="7" fill={look.inner} />
            </>
          )}
        </>
      )}
      {look.ears === "pointy" && (
        <>
          <path d="M14 38 L20 8 L44 26 Z" fill={look.fur} />
          <path d="M86 38 L80 8 L56 26 Z" fill={look.fur} />
          <path d="M22 30 L22 17 L35 26 Z" fill={look.inner} />
          <path d="M78 30 L78 17 L65 26 Z" fill={look.inner} />
        </>
      )}
      {look.ears === "long" && (
        <>
          <ellipse cx="34" cy="14" rx="9" ry="22" fill={look.fur} stroke="#e2d8cf" strokeWidth="1.5" />
          <ellipse cx="66" cy="14" rx="9" ry="22" fill={look.fur} stroke="#e2d8cf" strokeWidth="1.5" />
          <ellipse cx="34" cy="16" rx="4.5" ry="15" fill={look.inner} />
          <ellipse cx="66" cy="16" rx="4.5" ry="15" fill={look.inner} />
        </>
      )}
      {look.ears === "floppy" && (
        <>
          <ellipse cx="17" cy="42" rx="11" ry="21" fill={look.inner} transform="rotate(12 17 42)" />
          <ellipse cx="83" cy="42" rx="11" ry="21" fill={look.inner} transform="rotate(-12 83 42)" />
        </>
      )}
    </g>
  );

  return (
    <div
      className={`buddy-root relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {showBubble && bubble && (
        <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-white border-2 border-amber-300 px-2.5 py-0.5 text-xs font-bold text-amber-900 shadow-sm z-10">
          {bubble}
        </span>
      )}
      {mood === "happy" && (
        <span className="pointer-events-none buddy-sparkle absolute -top-1 -right-1 text-lg z-10">✨</span>
      )}
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className={`buddy-svg buddy-${mood} motion-reduce:animate-none`}
      >
        {ears}
        <g className="buddy-head">
          <circle cx="50" cy="56" r="34" fill={look.fur} />
          {look.patch && (
            <>
              <ellipse cx="35" cy="52" rx="9" ry="11" fill={look.patch} transform="rotate(20 35 52)" />
              <ellipse cx="65" cy="52" rx="9" ry="11" fill={look.patch} transform="rotate(-20 65 52)" />
            </>
          )}
          <ellipse cx="50" cy="68" rx="17" ry="13" fill={look.muzzle ?? look.fur} />
          {mood === "retry" && (
            <g className="buddy-brows" stroke="#4a5568" strokeWidth="2.2" fill="none" strokeLinecap="round">
              <path d="M29 44 Q35 40 41 43" />
              <path d="M59 43 Q65 40 71 44" />
            </g>
          )}
          <g className="buddy-eyes">
            {happyEyes ? (
              <>
                <path d="M31 52 Q36 45 41 52" stroke="#2d3748" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                <path d="M59 52 Q64 45 69 52" stroke="#2d3748" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="36" cy="52" r="4.2" fill="#2d3748" />
                <circle cx="64" cy="52" r="4.2" fill="#2d3748" />
                <circle cx="37.5" cy="50.5" r="1.4" fill="#fff" />
                <circle cx="65.5" cy="50.5" r="1.4" fill="#fff" />
              </>
            )}
          </g>
          <g className="buddy-cheeks" opacity={mood === "happy" || mood === "celebrate" ? 0.85 : 0.35}>
            <ellipse cx="27" cy="64" rx="6" ry="4" fill="#ff9aa8" />
            <ellipse cx="73" cy="64" rx="6" ry="4" fill="#ff9aa8" />
          </g>
          <ellipse cx="50" cy="62" rx="4.5" ry="3.2" fill="#2d3748" />
          <g className="buddy-mouth">
            {mood === "happy" || mood === "celebrate" ? (
              <path d="M42 69 Q50 79 58 69 Z" fill="#c2485a" stroke="#2d3748" strokeWidth="1.5" strokeLinejoin="round" />
            ) : mood === "retry" ? (
              <path d="M44 71 Q50 74 56 71" stroke="#2d3748" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            ) : (
              <path d="M44 69 Q50 75 56 69" stroke="#2d3748" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            )}
          </g>
        </g>
        {mood === "celebrate" && !holdHoney && (
          <g className="buddy-paws">
            <circle cx="17" cy="46" r="8" fill={look.fur} stroke="#00000015" />
            <circle cx="83" cy="46" r="8" fill={look.fur} stroke="#00000015" />
          </g>
        )}
        {holdHoney && (
          <g className="buddy-paws">
            <circle cx="26" cy="83" r="8" fill={look.fur} stroke="#00000015" />
            <circle cx="74" cy="83" r="8" fill={look.fur} stroke="#00000015" />
          </g>
        )}
        {holdHoney && (
          <g>
            <path d="M38 80 h24 l-3 16 h-18 z" fill="#f5b52e" stroke="#b9770e" strokeWidth="1.5" />
            <rect x="36" y="76" width="28" height="6" rx="3" fill="#fcd46b" stroke="#b9770e" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
}

/** Resolves the buddy: signed-in nickname animal, else persisted guest animal with 1-tap swap. */
export function useAnimalBuddy(nickname?: string | null) {
  const [guest, setGuest] = useState<BuddyAnimal>("bear");
  useEffect(() => {
    setGuest(loadGuestBuddy());
  }, []);
  const animal = nickname ? animalFromNickname(nickname) : guest;
  const canSwap = !nickname;
  const swap = useCallback(() => {
    if (nickname) return;
    setGuest((cur) => {
      const n = nextBuddy(cur);
      saveGuestBuddy(n);
      return n;
    });
  }, [nickname]);
  return { animal, swap, canSwap };
}
