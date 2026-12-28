"use client";

import React from "react";

const FLAG_SVG_MAP: Record<string, (className: string) => React.ReactNode> = {
  KR: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="South Korea flag">
      <rect width="24" height="16" fill="#fff" />
      <circle cx="12" cy="8" r="3.8" fill="#cd2e3a" />
      <path d="M8.2 8a3.8 3.8 0 0 0 7.6 0a1.9 1.9 0 0 0-3.8 0a1.9 1.9 0 0 1-3.8 0z" fill="#0047a0" />
      <g stroke="#111" strokeWidth="0.9" strokeLinecap="butt">
        <path d="M4.2 3.8l2-2M5.2 4.8l2-2M6.2 5.8l2-2" />
        <path d="M19.8 3.8l-2-2M18.8 4.8l-2-2M17.8 5.8l-2-2" />
        <path d="M4.2 12.2l2 2M5.2 11.2l2 2M6.2 10.2l2 2" />
        <path d="M19.8 12.2l-2 2M18.8 11.2l-2 2M17.8 10.2l-2 2" />
      </g>
    </svg>
  ),
  US: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="United States flag">
      <rect width="24" height="16" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={i * 1.23} width="24" height="1.23" fill="#b22234" />
      ))}
      <rect width="10.5" height="8.6" fill="#3c3b6e" />
      {[1.6, 3.6, 5.6, 7.6].map((x) =>
        [1.7, 3.7, 5.7, 7.2].map((y) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="0.45" fill="#fff" />
        ))
      )}
    </svg>
  ),
  CA: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Canada flag">
      <rect width="24" height="16" fill="#fff" />
      <rect width="6" height="16" fill="#d80621" />
      <rect x="18" width="6" height="16" fill="#d80621" />
      <path d="M12 3.2l.9 2.2 1.8-.5-.7 2.1 1.7.7-.9.8.4 1.6-1.9-.3L12.6 12h-.4v1.6h-.4V12h-.4l-.7-2.2-1.9.3.4-1.6-.9-.8 1.7-.7-.7-2.1 1.8.5z" fill="#d80621" />
    </svg>
  ),
  AU: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Australia flag">
      <rect width="24" height="16" fill="#00247d" />
      <path d="M0 0l12 8M12 0L0 8" stroke="#fff" strokeWidth="1.6" />
      <path d="M0 0l12 8M12 0L0 8" stroke="#cf142b" strokeWidth="0.8" />
      <path d="M6 0v8M0 4h12" stroke="#fff" strokeWidth="2.4" />
      <path d="M6 0v8M0 4h12" stroke="#cf142b" strokeWidth="1.3" />
      <circle cx="6" cy="12" r="1.4" fill="#fff" />
      <circle cx="18" cy="4.2" r="0.8" fill="#fff" />
      <circle cx="20.5" cy="7.2" r="0.8" fill="#fff" />
      <circle cx="15.5" cy="8" r="0.8" fill="#fff" />
      <circle cx="18.2" cy="12" r="0.9" fill="#fff" />
    </svg>
  ),
  NZ: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="New Zealand flag">
      <rect width="24" height="16" fill="#00247d" />
      <path d="M0 0l12 8M12 0L0 8" stroke="#fff" strokeWidth="1.6" />
      <path d="M0 0l12 8M12 0L0 8" stroke="#cf142b" strokeWidth="0.8" />
      <path d="M6 0v8M0 4h12" stroke="#fff" strokeWidth="2.4" />
      <path d="M6 0v8M0 4h12" stroke="#cf142b" strokeWidth="1.3" />
      <circle cx="18" cy="3.8" r="1" fill="#cf142b" stroke="#fff" strokeWidth="0.45" />
      <circle cx="20.5" cy="6.9" r="0.9" fill="#cf142b" stroke="#fff" strokeWidth="0.45" />
      <circle cx="15.6" cy="7.7" r="0.9" fill="#cf142b" stroke="#fff" strokeWidth="0.45" />
      <circle cx="18.2" cy="12.2" r="1.1" fill="#cf142b" stroke="#fff" strokeWidth="0.45" />
    </svg>
  ),
  GB: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="United Kingdom flag">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="4.6" />
      <path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth="2.6" />
    </svg>
  ),
  FR: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="France flag">
      <rect width="8" height="16" fill="#0055a4" />
      <rect x="8" width="8" height="16" fill="#fff" />
      <rect x="16" width="8" height="16" fill="#ef4135" />
    </svg>
  ),
  IT: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Italy flag">
      <rect width="8" height="16" fill="#009246" />
      <rect x="8" width="8" height="16" fill="#fff" />
      <rect x="16" width="8" height="16" fill="#ce2b37" />
    </svg>
  ),
  ES: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Spain flag">
      <rect width="24" height="16" fill="#aa151b" />
      <rect y="4" width="24" height="8" fill="#f1bf00" />
      <rect x="5" y="6" width="2.5" height="4" rx="0.6" fill="#aa151b" />
    </svg>
  ),
  DE: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Germany flag">
      <rect width="24" height="5.34" fill="#111" />
      <rect y="5.34" width="24" height="5.34" fill="#dd0000" />
      <rect y="10.67" width="24" height="5.34" fill="#ffce00" />
    </svg>
  ),
  JP: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Japan flag">
      <rect width="24" height="16" fill="#fff" />
      <circle cx="12" cy="8" r="4.2" fill="#bc002d" />
    </svg>
  ),
  CN: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="China flag">
      <rect width="24" height="16" fill="#de2910" />
      <circle cx="5.2" cy="4.6" r="2" fill="#ffde00" />
      <circle cx="9.2" cy="2.6" r="0.65" fill="#ffde00" />
      <circle cx="10.4" cy="4.4" r="0.65" fill="#ffde00" />
      <circle cx="10.1" cy="6.6" r="0.65" fill="#ffde00" />
      <circle cx="8.6" cy="8" r="0.65" fill="#ffde00" />
    </svg>
  ),
  VN: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Vietnam flag">
      <rect width="24" height="16" fill="#da251d" />
      <polygon
        points="12,3.4 13.3,7 17.1,7 14,9.2 15.2,12.8 12,10.6 8.8,12.8 10,9.2 6.9,7 10.7,7"
        fill="#ffde00"
      />
    </svg>
  ),
  TH: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Thailand flag">
      <rect width="24" height="16" fill="#a51931" />
      <rect y="2.67" width="24" height="10.66" fill="#f4f5f8" />
      <rect y="5.33" width="24" height="5.34" fill="#2d2a4a" />
    </svg>
  ),
  IN: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="India flag">
      <rect width="24" height="5.34" fill="#ff9933" />
      <rect y="5.34" width="24" height="5.34" fill="#fff" />
      <rect y="10.67" width="24" height="5.34" fill="#138808" />
      <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.7" />
    </svg>
  ),
  BR: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Brazil flag">
      <rect width="24" height="16" fill="#009c3b" />
      <polygon points="12,2 21.5,8 12,14 2.5,8" fill="#ffdf00" />
      <circle cx="12" cy="8" r="3.4" fill="#002776" />
      <path d="M8.8 7.5c2-.8 4.6-.5 6.4.6" stroke="#fff" strokeWidth="0.7" fill="none" />
    </svg>
  ),
  MX: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Mexico flag">
      <rect width="8" height="16" fill="#006847" />
      <rect x="8" width="8" height="16" fill="#fff" />
      <rect x="16" width="8" height="16" fill="#ce1126" />
      <circle cx="12" cy="8" r="1.8" fill="#8b5a2b" />
    </svg>
  ),
  EG: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Egypt flag">
      <rect width="24" height="5.34" fill="#ce1126" />
      <rect y="5.34" width="24" height="5.34" fill="#fff" />
      <rect y="10.67" width="24" height="5.34" fill="#111" />
      <path d="M11 6.7h2l-.3 2.5h-1.4z" fill="#c09300" />
    </svg>
  ),
  KE: (cls) => (
    <svg viewBox="0 0 24 16" className={cls} aria-label="Kenya flag">
      <rect width="24" height="4.8" fill="#111" />
      <rect y="4.8" width="24" height="0.8" fill="#fff" />
      <rect y="5.6" width="24" height="4.8" fill="#bb0000" />
      <rect y="10.4" width="24" height="0.8" fill="#fff" />
      <rect y="11.2" width="24" height="4.8" fill="#006600" />
      <ellipse cx="12" cy="8" rx="1.6" ry="3.4" fill="#bb0000" stroke="#fff" strokeWidth="0.6" />
    </svg>
  ),
};

const FLAG_PAIR_RE = /^[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]$/;

function flagEmojiToCode(emoji: string): string | null {
  const trimmed = emoji.trim();
  if (!FLAG_PAIR_RE.test(trimmed)) return null;
  const codePoints = Array.from(trimmed).map((c) => c.codePointAt(0) ?? 0);
  if (codePoints.length !== 2) return null;
  return (
    String.fromCharCode(codePoints[0] - 0x1f1e6 + 65) +
    String.fromCharCode(codePoints[1] - 0x1f1e6 + 65)
  );
}

/**
 * Renders a crisp inline SVG flag for regional-indicator flag emojis (avoiding
 * Windows "KR" / "CA" / "IT" fallback acronyms), or renders regular emojis as-is.
 */
export function EmojiOrFlag({
  value,
  flagClassName = "w-5 h-3.5 rounded-[3px] shadow-2xs ring-1 ring-black/10 inline-block shrink-0 align-middle",
  className = "",
}: {
  value?: string;
  flagClassName?: string;
  className?: string;
}) {
  if (!value) return null;
  const code = flagEmojiToCode(value);
  if (code && FLAG_SVG_MAP[code]) {
    return (
      <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        {FLAG_SVG_MAP[code](flagClassName)}
      </span>
    );
  }
  return <span className={className}>{value}</span>;
}
