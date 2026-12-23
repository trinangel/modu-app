"use client";

import { useEffect, useRef, useState } from "react";
import { Delete, Loader2, RefreshCw, X } from "lucide-react";
import type { Grade, PublisherId, WordCollection } from "@/lib/types";
import type { ScoreRecord } from "@/lib/scoreboard";
import {
  LAST_NICKNAME_STORAGE_KEY,
  NICKNAME_ADJECTIVE_ITEMS,
  NICKNAME_ADJECTIVES,
  NICKNAME_ANIMAL_ITEMS,
  NICKNAME_ANIMALS,
  PASSCODE_EMOJIS,
  PASSCODE_EMOJI_MAP,
  PASSCODE_LENGTH,
  SAFE_NICKNAME_NUMBERS,
  formatNicknameKorean,
  generateSafeNickname,
  parseGeneratedNickname,
  type PasscodeEmojiId,
  type StudentProfilePublic,
} from "@/lib/studentAuth";

interface Props {
  isOpen: boolean;
  initialTab: "login" | "register";
  currentGrade: Grade;
  currentPublisher: PublisherId | "all";
  localCollections: WordCollection[];
  localScoreboard: ScoreRecord[];
  onClose: () => void;
  onAuthenticated: (profile: StudentProfilePublic, mode: "login" | "register") => void;
}

export default function EmojiAuthModal({
  isOpen,
  initialTab,
  currentGrade,
  currentPublisher,
  localCollections,
  localScoreboard,
  onClose,
  onAuthenticated,
}: Props) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [registerNickname, setRegisterNickname] = useState<string>(() =>
    generateSafeNickname()
  );
  const [loginAdj, setLoginAdj] = useState<string>(NICKNAME_ADJECTIVES[0]);
  const [loginAnimal, setLoginAnimal] = useState<string>(NICKNAME_ANIMALS[0]);
  const [loginNum, setLoginNum] = useState<string>(SAFE_NICKNAME_NUMBERS[0]);
  const [loginNickname, setLoginNickname] = useState<string>(
    `${NICKNAME_ADJECTIVES[0]}${NICKNAME_ANIMALS[0]}${SAFE_NICKNAME_NUMBERS[0]}`
  );
  const [passcode, setPasscode] = useState<PasscodeEmojiId[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [registeredInfo, setRegisteredInfo] = useState<{
    nickname: string;
    nicknameKo: string | null;
    passcode: PasscodeEmojiId[];
  } | null>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setPasscode([]);
    setErrorMsg(null);
    setIsSubmitting(false);
    setRegisteredInfo(null);
    setRegisterNickname(generateSafeNickname());

    try {
      const savedLast = window.localStorage.getItem(LAST_NICKNAME_STORAGE_KEY);
      if (savedLast) {
        const parsed = parseGeneratedNickname(savedLast);
        if (parsed) {
          setLoginAdj(parsed.adjective);
          setLoginAnimal(parsed.animal);
          setLoginNum(parsed.number);
          setLoginNickname(parsed.canonical);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    const fallback = `${NICKNAME_ADJECTIVES[0]}${NICKNAME_ANIMALS[0]}${SAFE_NICKNAME_NUMBERS[0]}`;
    setLoginAdj(NICKNAME_ADJECTIVES[0]);
    setLoginAnimal(NICKNAME_ANIMALS[0]);
    setLoginNum(SAFE_NICKNAME_NUMBERS[0]);
    setLoginNickname(fallback);
  }, [isOpen, initialTab]);

  const handleCloseModal = () => {
    setRegisteredInfo(null);
    setPasscode([]);
    setErrorMsg(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setRegisteredInfo(null);
        setPasscode([]);
        setErrorMsg(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Lightweight continuous falling confetti (respects prefers-reduced-motion, non-blocking)
  useEffect(() => {
    if (!isOpen || !registeredInfo) return;
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const colors = [
      "#fbbf24",
      "#34d399",
      "#60a5fa",
      "#f472b6",
      "#a78bfa",
      "#fb923c",
    ];

    const spawnParticle = (initialSpread: boolean) => ({
      x: Math.random() * width,
      y: initialSpread
        ? -height + Math.random() * (height * 1.15)
        : -16 - Math.random() * 48,
      vx: (Math.random() - 0.5) * 0.8,
      vy: 1.6 + Math.random() * 2.0,
      swayAmp: 0.5 + Math.random() * 1.1,
      swaySpeed: 0.015 + Math.random() * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      size: Math.random() * 7 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.08,
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.05 + Math.random() * 0.07,
      shape: Math.random() > 0.35 ? "rect" : "circle",
    });

    const particles = Array.from({ length: 60 }, () => spawnParticle(true));

    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 0.9;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.swayPhase += p.swaySpeed * dt;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;
        p.tilt += p.vTilt * dt;

        if (p.x < -20) {
          p.x = width + 20;
        } else if (p.x > width + 20) {
          p.x = -20;
        }

        if (p.y > height + 24) {
          particles[i] = spawnParticle(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          const flutter = 0.4 + Math.abs(Math.cos(p.tilt)) * 0.6;
          ctx.scale(flutter, 1);
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [isOpen, registeredInfo]);

  if (!isOpen) return null;

  const handleEmojiTap = (id: PasscodeEmojiId) => {
    if (passcode.length >= PASSCODE_LENGTH) return;
    setPasscode((prev) => [...prev, id]);
    setErrorMsg(null);
  };

  const handleBackspace = () => {
    setPasscode((prev) => prev.slice(0, -1));
    setErrorMsg(null);
  };

  const handleClear = () => {
    setPasscode([]);
    setErrorMsg(null);
  };

  const handleTabSwitch = (nextTab: "login" | "register") => {
    setTab(nextTab);
    setPasscode([]);
    setErrorMsg(null);
  };

  const registerNicknameKo = formatNicknameKorean(registerNickname);
  const loginNicknameKo = formatNicknameKorean(loginNickname);
  const isReady =
    passcode.length === PASSCODE_LENGTH &&
    !isSubmitting &&
    (tab === "register" || loginNickname.trim().length > 0);

  const handleLoginDropdownChange = (
    nextAdj: string,
    nextAnimal: string,
    nextNum: string
  ) => {
    setLoginAdj(nextAdj);
    setLoginAnimal(nextAnimal);
    setLoginNum(nextNum);
    setLoginNickname(`${nextAdj}${nextAnimal}${nextNum}`);
    setErrorMsg(null);
  };

  const handleLoginInputChange = (raw: string) => {
    setLoginNickname(raw);
    setErrorMsg(null);
    const parsed = parseGeneratedNickname(raw);
    if (parsed) {
      setLoginAdj(parsed.adjective);
      setLoginAnimal(parsed.animal);
      setLoginNum(parsed.number);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.length !== PASSCODE_LENGTH) {
      setErrorMsg("이모지 4개를 모두 골라 주세요!");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const endpoint =
        tab === "register" ? "/api/auth/register" : "/api/auth/login";
      const nickname =
        tab === "register" ? registerNickname : loginNickname.trim();

      const payload =
        tab === "register"
          ? {
              nickname,
              passcode,
              grade: currentGrade,
              publisher: currentPublisher,
              saved_words: { collections: localCollections },
              progress: { scoreboard: localScoreboard },
            }
          : {
              nickname,
              passcode,
              localState: {
                saved_words: { collections: localCollections },
                progress: { scoreboard: localScoreboard },
              },
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as {
        profile?: StudentProfilePublic;
        error?: string;
      } | null;

      if (!res.ok || !data?.profile) {
        setErrorMsg(
          data?.error ||
            (tab === "register"
              ? "계정을 만드는 중 문제가 발생했어요."
              : "로그인 정보를 다시 확인해 주세요.")
        );
        setIsSubmitting(false);
        return;
      }

      try {
        window.localStorage.setItem(
          LAST_NICKNAME_STORAGE_KEY,
          data.profile.displayNickname
        );
      } catch {
        // Ignore storage errors
      }

      onAuthenticated(data.profile, tab);

      if (tab === "register") {
        // Keep the 4-emoji passcode in transient in-memory state ONLY for this one-time screen
        setRegisteredInfo({
          nickname: data.profile.displayNickname,
          nicknameKo: formatNicknameKorean(data.profile.displayNickname),
          passcode: [...passcode],
        });
        setIsSubmitting(false);
        return;
      }

      handleCloseModal();
    } catch {
      setErrorMsg("인터넷 연결을 확인하고 다시 시도해 주세요.");
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emoji-auth-title"
      onClick={handleCloseModal}
    >
      {registeredInfo && (
        <canvas
          ref={confettiCanvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[101]"
        />
      )}

      <div
        className="w-full max-w-[760px] max-h-[94vh] overflow-y-auto rounded-3xl bg-white border-2 border-amber-200/90 shadow-2xl p-4 sm:p-5 space-y-3 animate-bounce-in relative z-[105]"
        onClick={(e) => e.stopPropagation()}
      >
        {registeredInfo ? (
          <div className="space-y-3.5 text-center">
            <div className="flex justify-end -mb-3">
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="닫기"
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              <h2
                id="emoji-auth-title"
                className="text-2xl sm:text-[28px] font-normal tracking-wide text-slate-900 leading-snug break-keep"
              >
                MODU에 오신 걸 환영해요! 🎉
              </h2>
              <p className="text-sm sm:text-base font-normal tracking-wide text-slate-600 leading-relaxed break-keep">
                새 계정이 안전하게 만들어졌어요. 아래 로그인 정보를 꼭 저장해 주세요!
              </p>
            </div>

            {/* High-Contrast Screenshot-Ready Login Info Card */}
            <div className="rounded-2xl border-2 border-slate-900 bg-amber-50/70 p-5 space-y-4 text-left shadow-sm">
              <div className="text-center pb-3.5 border-b border-amber-200/90">
                <div className="text-sm font-normal tracking-wide text-amber-900 leading-relaxed">
                  내 별명 (Nickname)
                </div>
                <div
                  className="text-3xl sm:text-[34px] font-bold text-slate-950 font-english tracking-wide mt-0.5 leading-tight"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  {registeredInfo.nickname}
                </div>
                {registeredInfo.nicknameKo && (
                  <div className="text-base sm:text-lg font-normal tracking-wide text-emerald-800 mt-1">
                    {registeredInfo.nicknameKo}
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="text-sm font-normal tracking-wide text-amber-900 text-center leading-relaxed break-keep">
                  내 이모지 비밀번호 (4개 · 순서대로 기억해요!)
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {registeredInfo.passcode.map((emojiId, idx) => {
                    const item = PASSCODE_EMOJI_MAP[emojiId];
                    return (
                      <div
                        key={idx}
                        className="rounded-xl border-2 border-amber-300 bg-white py-2.5 px-1 flex flex-col items-center justify-center gap-1 shadow-2xs"
                      >
                        <span className="text-xs font-bold text-amber-600 font-english">
                          {idx + 1}
                        </span>
                        <span className="text-2xl sm:text-3xl leading-none">
                          {item.emoji}
                        </span>
                        <span className="text-xs sm:text-sm font-normal tracking-wide text-slate-700 leading-snug">
                          {item.labelKo}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-white border border-amber-300/90 px-4 py-3 space-y-1.5">
                <div className="text-sm sm:text-[15px] font-normal tracking-wide text-slate-900 leading-relaxed break-keep">
                  📸 이 화면을 스크린샷하거나 공책에 적어 두세요!
                </div>
                <div className="text-sm font-normal tracking-wide text-slate-600 leading-relaxed break-keep">
                  비밀번호는 친구에게 알려주지 말고 안전하게 보관해요.
                </div>
              </div>
            </div>

            {/* Why Remembering It Matters */}
            <div className="rounded-xl bg-indigo-50/80 border border-indigo-200/80 px-4 py-3 text-sm sm:text-[15px] font-normal tracking-wide text-indigo-950 leading-relaxed break-keep">
              별명과 이모지 4개를 기억하면, 다른 기기에서도 내 단어장과 학습 기록을 언제든 다시 불러올 수 있어요!
            </div>

            <button
              type="button"
              onClick={handleCloseModal}
              className="modu-tactile-btn w-full h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-lg font-normal tracking-wide cursor-pointer transition-all"
            >
              확인했어요, 시작하기!
            </button>
          </div>
        ) : (
        <>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="emoji-auth-title"
              className="text-2xl sm:text-3xl font-normal tracking-wide text-slate-900 leading-tight"
            >
              {tab === "register" ? "새 계정 만들기" : "학생 로그인"}
            </h2>
            <p className="text-base font-normal tracking-wide text-slate-500 mt-1 leading-snug break-keep">
              귀여운 별명과 이모지 4개로 간편하게 시작해요.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            aria-label="닫기"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Two Tabs: 로그인 / 새 계정 만들기 */}
        <div
          role="tablist"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-amber-50/90 border border-amber-200/80"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "login"}
            onClick={() => handleTabSwitch("login")}
            className={`h-10 rounded-xl text-base font-normal tracking-wide cursor-pointer transition-all ${
              tab === "login"
                ? "bg-amber-400 text-amber-950 shadow-xs"
                : "text-slate-600 hover:text-amber-950"
            }`}
          >
            로그인
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "register"}
            onClick={() => handleTabSwitch("register")}
            className={`h-10 rounded-xl text-base font-normal tracking-wide cursor-pointer transition-all ${
              tab === "register"
                ? "bg-emerald-500 text-white shadow-xs"
                : "text-slate-600 hover:text-emerald-800"
            }`}
          >
            새 계정 만들기
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === "register" && (
            <div className="space-y-1.5">
              <div className="text-sm font-normal tracking-wide text-sky-900">
                계정이 있으면 좋은 점!
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-white border border-sky-200/80 px-3.5 py-2.5 text-center break-keep">
                  <div className="text-[15px] font-normal tracking-wide text-slate-900">
                    🌐 어디서나 이어서 학습
                  </div>
                  <div className="text-sm font-normal tracking-wide text-slate-500 mt-0.5">
                    다른 기기에서도 기록 연동
                  </div>
                </div>
                <div className="rounded-xl bg-white border border-sky-200/80 px-3.5 py-2.5 text-center break-keep">
                  <div className="text-[15px] font-normal tracking-wide text-slate-900">
                    ⭐ 나만의 단어장 저장
                  </div>
                  <div className="text-sm font-normal tracking-wide text-slate-500 mt-0.5">
                    단어와 복습 기록 안전 보관
                  </div>
                </div>
                <div className="rounded-xl bg-white border border-sky-200/80 px-3.5 py-2.5 text-center break-keep">
                  <div className="text-[15px] font-normal tracking-wide text-slate-900">
                    🛡️ 실명·이메일 없이 안전
                  </div>
                  <div className="text-sm font-normal tracking-wide text-slate-500 mt-0.5">
                    별명 + 이모지 4개로 간편하게
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Nickname Section */}
          {tab === "register" ? (
            <div className="space-y-1.5">
              <div className="text-[15px] font-normal tracking-wide text-slate-700">
                귀여운 별명을 골라 보세요!
              </div>
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-emerald-50/80 border-2 border-emerald-200 px-4 py-2.5">
                <div className="min-w-0">
                  <div
                    className="text-2xl sm:text-[26px] font-bold text-emerald-950 font-english tracking-wide truncate"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {registerNickname}
                  </div>
                  {registerNicknameKo && (
                    <div className="text-base font-normal tracking-wide text-emerald-700 mt-0.5">
                      {registerNicknameKo}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRegisterNickname(generateSafeNickname());
                    setErrorMsg(null);
                  }}
                  className="h-9 px-3.5 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-sm font-normal tracking-wide inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                >
                  <RefreshCw size={13} />
                  <span>🎲 다시 뽑기</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="login-nickname-input"
                  className="text-[15px] font-normal tracking-wide text-slate-700"
                >
                  내 별명 (자동 입력됨 · 다른 기기면 바꿔 주세요)
                </label>
                {loginNickname && (
                  <button
                    type="button"
                    onClick={() => {
                      setLoginNickname("");
                      setErrorMsg(null);
                    }}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    별명 지우기
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  id="login-nickname-input"
                  type="text"
                  autoComplete="off"
                  placeholder="예: HappyCat27"
                  value={loginNickname}
                  onChange={(e) => handleLoginInputChange(e.target.value)}
                  className="w-full h-11 rounded-xl border-2 border-amber-200 bg-amber-50/40 px-3.5 pr-9 text-base font-bold text-slate-900 font-english placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                />
                {loginNickname && (
                  <button
                    type="button"
                    aria-label="별명 지우기"
                    onClick={() => {
                      setLoginNickname("");
                      setErrorMsg(null);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {loginNicknameKo && (
                <div className="text-base font-normal tracking-wide text-amber-800/90 text-center">
                  {loginNicknameKo}
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 pt-0.5">
                <select
                  aria-label="별명 형용사"
                  value={loginAdj}
                  onChange={(e) =>
                    handleLoginDropdownChange(
                      e.target.value,
                      loginAnimal,
                      loginNum
                    )
                  }
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  {NICKNAME_ADJECTIVE_ITEMS.map((adj) => (
                    <option key={adj.en} value={adj.en}>
                      {adj.en} ({adj.ko})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="별명 동물"
                  value={loginAnimal}
                  onChange={(e) =>
                    handleLoginDropdownChange(
                      loginAdj,
                      e.target.value,
                      loginNum
                    )
                  }
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  {NICKNAME_ANIMAL_ITEMS.map((animal) => (
                    <option key={animal.en} value={animal.en}>
                      {animal.en} ({animal.ko})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="별명 숫자"
                  value={loginNum}
                  onChange={(e) =>
                    handleLoginDropdownChange(
                      loginAdj,
                      loginAnimal,
                      e.target.value
                    )
                  }
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-bold text-slate-800 font-english focus:outline-none focus:ring-2 focus:ring-amber-400"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  {SAFE_NICKNAME_NUMBERS.map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Strictly 4-Emoji Passcode Slots */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-normal tracking-wide text-slate-700">
                이모지 비밀번호 (정확히 4개)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleBackspace}
                  disabled={passcode.length === 0}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-sm font-normal tracking-wide text-slate-600 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Delete size={13} />
                  <span>지우기</span>
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={passcode.length === 0}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-sm font-normal tracking-wide text-slate-600 cursor-pointer disabled:cursor-not-allowed"
                >
                  초기화
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: PASSCODE_LENGTH }).map((_, idx) => {
                const emojiId = passcode[idx];
                const item = emojiId ? PASSCODE_EMOJI_MAP[emojiId] : null;
                return (
                  <div
                    key={idx}
                    className={`h-11 sm:h-12 rounded-2xl border-2 flex items-center justify-center text-2xl sm:text-3xl transition-all ${
                      item
                        ? "border-amber-400 bg-amber-50 scale-[1.02]"
                        : "border-dashed border-slate-200 bg-slate-50/70"
                    }`}
                    aria-label={item ? `${idx + 1}번째: ${item.labelKo}` : `${idx + 1}번째 빈칸`}
                  >
                    {item ? (
                      <span>{item.emoji}</span>
                    ) : (
                      <span className="text-sm font-bold text-slate-300">
                        {idx + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Exact 12-Icon Allowlist Grid (6 columns on desktop/tablet = 2 compact rows) */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 pt-0.5">
              {PASSCODE_EMOJIS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleEmojiTap(item.id)}
                  disabled={passcode.length >= PASSCODE_LENGTH}
                  title={item.labelKo}
                  className="h-[54px] sm:h-[58px] rounded-xl border-2 border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 active:scale-95 disabled:opacity-50 flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:cursor-not-allowed transition-all"
                >
                  <span className="text-xl sm:text-2xl leading-none">{item.emoji}</span>
                  <span className="text-[13px] font-normal tracking-wide text-slate-600 leading-tight">
                    {item.labelKo}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-normal tracking-wide text-rose-700"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={!isReady}
            className={`modu-tactile-btn w-full h-12 rounded-2xl text-lg font-normal tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all ${
              tab === "register"
                ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                : "bg-amber-400 hover:bg-amber-500 text-amber-950"
            }`}
          >
            {isSubmitting && <Loader2 size={18} className="animate-spin" />}
            <span>
              {tab === "register"
                ? "이 별명으로 시작하기"
                : "로그인하기"}
            </span>
          </button>
        </form>
        </>
        )}
      </div>
    </div>
  );
}
