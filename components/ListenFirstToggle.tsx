"use client";

import { Headphones } from "lucide-react";
import { useListenFirst } from "@/lib/listenFirst";

export default function ListenFirstToggle() {
  const [hidden, setHidden] = useListenFirst();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={hidden}
      onClick={() => setHidden(!hidden)}
      title="영어 글자를 가리고 소리부터 들어요"
      className={`modu-tactile-btn h-8 px-3 rounded-xl border-2 text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
        hidden
          ? "bg-indigo-600 text-white border-indigo-700"
          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
      }`}
    >
      <Headphones size={14} />
      <span>글자 가리기 {hidden ? "ON" : "OFF"}</span>
    </button>
  );
}
