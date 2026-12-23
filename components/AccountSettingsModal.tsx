"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Delete, Loader2, Volume2, VolumeX, X } from "lucide-react";
import type { Grade, PublisherId } from "@/lib/types";
import {
  getPublisherPickerCards,
  normalizePublisherForGrade,
} from "@/lib/textbookSelection";
import {
  PASSCODE_EMOJIS,
  PASSCODE_EMOJI_MAP,
  PASSCODE_LENGTH,
  type PasscodeEmojiId,
  type StudentProfilePublic,
} from "@/lib/studentAuth";

interface Props {
  isOpen: boolean;
  profile: StudentProfilePublic | null;
  soundEnabled: boolean;
  onSoundEnabledChange: (enabled: boolean) => void;
  onClose: () => void;
  onUpdated: (profile: StudentProfilePublic) => void;
}

const GRADES: { value: Grade; label: string }[] = [
  { value: 3, label: "3학년" },
  { value: 4, label: "4학년" },
  { value: 5, label: "5학년" },
  { value: 6, label: "6학년" },
];

export default function AccountSettingsModal({
  isOpen,
  profile,
  soundEnabled,
  onSoundEnabledChange,
  onClose,
  onUpdated,
}: Props) {
  const [grade, setGrade] = useState<Grade>(3);
  const [publisher, setPublisher] = useState<PublisherId | "all">("all");
  const [localSoundEnabled, setLocalSoundEnabled] = useState<boolean>(soundEnabled);
  const [showPasscodeSection, setShowPasscodeSection] = useState(false);
  const [passcodeTarget, setPasscodeTarget] = useState<"current" | "new">(
    "current"
  );
  const [currentPasscode, setCurrentPasscode] = useState<PasscodeEmojiId[]>([]);
  const [newPasscode, setNewPasscode] = useState<PasscodeEmojiId[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen || !profile) return;
    setGrade(profile.grade);
    setPublisher(normalizePublisherForGrade(profile.grade, profile.publisher));
    setLocalSoundEnabled(soundEnabled);
    setShowPasscodeSection(false);
    setPasscodeTarget("current");
    setCurrentPasscode([]);
    setNewPasscode([]);
    setStatusMsg(null);
    setSaving(false);
  }, [isOpen, profile, soundEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const publisherCards = useMemo(() => getPublisherPickerCards(grade), [grade]);

  if (!isOpen || !profile) return null;

  const activeList =
    passcodeTarget === "current" ? currentPasscode : newPasscode;
  const setActiveList =
    passcodeTarget === "current" ? setCurrentPasscode : setNewPasscode;

  const handleEmojiTap = (id: PasscodeEmojiId) => {
    if (activeList.length >= PASSCODE_LENGTH) return;
    const next = [...activeList, id];
    setActiveList(next);
    setStatusMsg(null);
    if (passcodeTarget === "current" && next.length === PASSCODE_LENGTH) {
      setPasscodeTarget("new");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const payload: Record<string, unknown> = {
      grade,
      publisher: normalizePublisherForGrade(grade, publisher),
      progress: { soundEnabled: localSoundEnabled },
    };

    if (showPasscodeSection) {
      if (currentPasscode.length > 0 || newPasscode.length > 0) {
        if (
          currentPasscode.length !== PASSCODE_LENGTH ||
          newPasscode.length !== PASSCODE_LENGTH
        ) {
          setStatusMsg({
            type: "err",
            text: "현재 비밀번호와 새 비밀번호 모두 이모지 4개를 선택해 주세요.",
          });
          return;
        }
        payload.currentPasscode = currentPasscode;
        payload.newPasscode = newPasscode;
      }
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as {
        profile?: StudentProfilePublic;
        error?: string;
      } | null;

      if (!res.ok || !data?.profile) {
        setStatusMsg({
          type: "err",
          text: data?.error || "설정을 저장하지 못했어요.",
        });
        setSaving(false);
        return;
      }

      onSoundEnabledChange(localSoundEnabled);
      onUpdated(data.profile);
      setCurrentPasscode([]);
      setNewPasscode([]);
      setShowPasscodeSection(false);
      setStatusMsg({ type: "ok", text: "저장되었어요!" });
      setSaving(false);
    } catch {
      setStatusMsg({
        type: "err",
        text: "인터넷 연결을 확인하고 다시 시도해 주세요.",
      });
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border-2 border-indigo-200/90 shadow-2xl p-5 space-y-3.5 animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="account-settings-title"
              className="text-2xl font-jua-readable text-slate-900 leading-snug"
            >
              계정 설정
            </h2>
            <p className="text-sm font-jua-readable text-slate-500 mt-0.5 leading-snug">
              내 별명:{" "}
              <strong
                className="text-emerald-700 font-english font-bold"
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                {profile.displayNickname}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5">
          {/* Default Grade */}
          <div className="space-y-1.5">
            <div className="text-sm font-jua-readable text-slate-700">기본 학년</div>
            <div className="grid grid-cols-4 gap-2">
              {GRADES.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => {
                    setGrade(g.value);
                    setPublisher((prev) =>
                      normalizePublisherForGrade(g.value, prev)
                    );
                  }}
                  className={`h-10 rounded-xl border-2 text-sm sm:text-[15px] font-jua-readable cursor-pointer transition-all ${
                    grade === g.value
                      ? "bg-indigo-600 text-white border-indigo-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Default Publisher */}
          <div className="space-y-1.5">
            <div className="text-sm font-jua-readable text-slate-700">기본 교과서</div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPublisher("all")}
                className={`px-3 py-1.5 rounded-xl border text-sm font-jua-readable cursor-pointer ${
                  publisher === "all"
                    ? "bg-slate-800 text-white border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                전체 보기
              </button>
              {publisherCards.map((pub) => (
                <button
                  key={pub.id}
                  type="button"
                  onClick={() => setPublisher(pub.id)}
                  className={`px-3 py-1.5 rounded-xl border text-sm font-jua-readable cursor-pointer ${
                    publisher === pub.id
                      ? pub.cardActive
                      : `bg-white ${pub.cardBorder} ${pub.accentText} hover:bg-slate-50`
                  }`}
                >
                  {pub.labelKo}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Toggle Row */}
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {localSoundEnabled ? (
                <Volume2 size={18} className="text-indigo-600 shrink-0" />
              ) : (
                <VolumeX size={18} className="text-slate-400 shrink-0" />
              )}
              <span className="text-sm sm:text-[15px] font-jua-readable text-slate-700 leading-snug">
                소리 설정 (효과음 · 알림)
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={localSoundEnabled}
              onClick={() => setLocalSoundEnabled((v) => !v)}
              className={`h-9 px-3.5 rounded-xl border-2 text-sm font-jua-readable inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                localSoundEnabled
                  ? "bg-indigo-600 text-white border-indigo-700"
                  : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"
              }`}
            >
              <span>{localSoundEnabled ? "소리 켜기" : "소리 끄기"}</span>
            </button>
          </div>

          {/* Optional Emoji Passcode Change */}
          <div className="pt-2 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setShowPasscodeSection((v) => !v);
                setStatusMsg(null);
              }}
              className="text-sm font-jua-readable text-indigo-700 hover:text-indigo-900 cursor-pointer"
            >
              {showPasscodeSection
                ? "이모지 비밀번호 변경 닫기 ▴"
                : "🔑 이모지 비밀번호 변경하기 ▾"}
            </button>

            {showPasscodeSection && (
              <div className="space-y-2.5 rounded-2xl bg-slate-50/80 border border-slate-200 p-3.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPasscodeTarget("current")}
                    className={`rounded-xl border-2 p-2 text-left cursor-pointer ${
                      passcodeTarget === "current"
                        ? "border-amber-400 bg-amber-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="text-xs font-jua-readable text-slate-600 mb-1">
                      현재 비밀번호 (4개)
                    </div>
                    <div className="flex gap-1 text-xl h-7 items-center">
                      {Array.from({ length: PASSCODE_LENGTH }).map((_, i) => (
                        <span key={i} className="w-6 text-center">
                          {currentPasscode[i]
                            ? PASSCODE_EMOJI_MAP[currentPasscode[i]].emoji
                            : "·"}
                        </span>
                      ))}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPasscodeTarget("new")}
                    className={`rounded-xl border-2 p-2 text-left cursor-pointer ${
                      passcodeTarget === "new"
                        ? "border-emerald-400 bg-emerald-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="text-xs font-jua-readable text-slate-600 mb-1">
                      새 비밀번호 (4개)
                    </div>
                    <div className="flex gap-1 text-xl h-7 items-center">
                      {Array.from({ length: PASSCODE_LENGTH }).map((_, i) => (
                        <span key={i} className="w-6 text-center">
                          {newPasscode[i]
                            ? PASSCODE_EMOJI_MAP[newPasscode[i]].emoji
                            : "·"}
                        </span>
                      ))}
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-jua-readable text-slate-500">
                    {passcodeTarget === "current"
                      ? "현재 비밀번호 이모지를 눌러 주세요"
                      : "새 비밀번호 이모지를 눌러 주세요"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveList((prev) => prev.slice(0, -1))}
                    disabled={activeList.length === 0}
                    className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 text-xs font-jua-readable text-slate-600 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Delete size={12} />
                    <span>지우기</span>
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-1.5">
                  {PASSCODE_EMOJIS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleEmojiTap(item.id)}
                      disabled={activeList.length >= PASSCODE_LENGTH}
                      title={item.labelKo}
                      className="h-11 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 disabled:opacity-50 text-xl flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                    >
                      {item.emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {statusMsg && (
            <div
              role="alert"
              className={`rounded-xl px-3.5 py-2.5 text-sm font-jua-readable flex items-center gap-1.5 ${
                statusMsg.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border border-rose-200 text-rose-700"
              }`}
            >
              {statusMsg.type === "ok" && <Check size={16} />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[15px] font-jua-readable cursor-pointer"
            >
              닫기
            </button>
            <button
              type="submit"
              disabled={saving}
              className="modu-tactile-btn h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[15px] font-jua-readable inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              <span>저장하기</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
