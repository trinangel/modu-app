"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "modu-listen-first-v1";
const EVENT = "modu-listen-first-updated";

function read(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(KEY) === "true";
  } catch {
    return false;
  }
}

/** Shared, persisted `글자 가리기` (listen-first) setting. */
export function useListenFirst(): [boolean, (next: boolean) => void] {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(read());
    const sync = () => setHidden(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const update = useCallback((next: boolean) => {
    setHidden(next);
    try {
      window.localStorage.setItem(KEY, next ? "true" : "false");
      window.dispatchEvent(new Event(EVENT));
    } catch {
      // ignore storage errors
    }
  }, []);

  return [hidden, update];
}
