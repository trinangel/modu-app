"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { LessonQuickTip } from "@/data/lessonQuickTips";

interface Props {
  tips: LessonQuickTip[];
  scopeKey: string;
  /** `inline` renders a compact pill with an anchored popover (no layout push) */
  variant?: "block" | "inline";
}

export default function QuickTipCard({
  tips,
  scopeKey,
  variant = "block",
}: Props) {
  const isInline = variant === "inline";
  const [isOpen, setIsOpen] = useState(false);
  const [showPronMeaning, setShowPronMeaning] = useState(false);

  useEffect(() => {
    setIsOpen(false);
    setShowPronMeaning(false);
  }, [scopeKey]);

  if (tips.length === 0) return null;

  const closedLabel =
    tips.length > 1 ? `🍯 꿀팁 보기 (${tips.length})` : "🍯 꿀팁 보기";

  return (
    <div className={isInline ? "relative inline-block" : "space-y-0"}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/90 bg-amber-50/90 hover:bg-amber-100/80 px-3 py-1.5 text-xs font-bold text-amber-900 cursor-pointer transition-colors"
      >
        <span>{isOpen ? "🍯 꿀팁 접기" : closedLabel}</span>
        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {isOpen && (
        <div
          className={`rounded-2xl border border-amber-200/80 px-3.5 sm:px-4 py-3 space-y-3 ${
            isInline
              ? "absolute left-0 top-full mt-1.5 z-30 w-[min(88vw,28rem)] bg-amber-50 shadow-lg"
              : "mt-2 bg-amber-50/55"
          }`}
        >
          {tips.map((tip, idx) => (
            <div
              key={tip.id}
              className={
                idx > 0
                  ? "border-t border-amber-200/60 pt-3 space-y-2"
                  : "space-y-2"
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-bold text-amber-950">
                  {tip.titleKo}
                </div>
                {tip.kind === "yes-no-table" && (
                  <button
                    type="button"
                    onClick={() => setShowPronMeaning((prev) => !prev)}
                    aria-pressed={showPronMeaning}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                      showPronMeaning
                        ? "border-amber-400 bg-amber-200/70 text-amber-950"
                        : "border-amber-200 bg-white text-amber-800 hover:bg-amber-100/60"
                    }`}
                  >
                    {showPronMeaning ? "발음·뜻 숨기기" : "발음·뜻 보기"}
                  </button>
                )}
              </div>

              {tip.lines.slice(0, 1).map((line, li) => (
                <p
                  key={li}
                  className="text-xs sm:text-sm text-slate-700 leading-relaxed"
                >
                  {line}
                </p>
              ))}

              {tip.kind === "simple" && tip.example && (
                <div
                  className="inline-flex flex-wrap items-center rounded-xl bg-white border border-amber-200/80 px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 font-english"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  {tip.example}
                </div>
              )}

              {tip.kind === "yes-no-table" && tip.yesNoRows && (
                <div className="overflow-x-auto rounded-xl border border-amber-200/80 bg-white">
                  <table className="w-full min-w-[520px] text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-amber-100 bg-amber-50/70 text-amber-950">
                        <th className="px-3 py-2 font-bold">질문 유형</th>
                        <th className="px-3 py-2 font-bold">예문</th>
                        <th className="px-3 py-2 font-bold">Yes 대답</th>
                        <th className="px-3 py-2 font-bold">No 대답</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tip.yesNoRows.map((row) => (
                        <tr
                          key={row.questionType}
                          className="border-b border-amber-100/70 last:border-b-0 align-top"
                        >
                          <td
                            className="px-3 py-2 font-bold text-slate-800 font-english whitespace-nowrap"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {row.questionType}
                          </td>
                          <td
                            className="px-3 py-2 text-slate-700 font-english whitespace-nowrap"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {row.example}
                          </td>
                          <td className="px-3 py-2">
                            <div
                              className="font-bold text-emerald-700 font-english whitespace-nowrap"
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {row.yesAnswer}
                            </div>
                            {showPronMeaning && (
                              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                {row.yesPron} · {row.yesMeaning}
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div
                              className="font-bold text-rose-700 font-english whitespace-nowrap"
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {row.noAnswer}
                            </div>
                            {showPronMeaning && (
                              <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                {row.noPron} · {row.noMeaning}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {tip.kind === "present-continuous-table" && (
                <div className="space-y-2.5">
                  {tip.contractions && tip.contractions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-amber-900 mr-1">
                        줄임말
                      </span>
                      {tip.contractions.map((pair) => (
                        <span
                          key={pair.full}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200/80 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 font-english"
                          style={{ fontFamily: "'Fredoka', sans-serif" }}
                        >
                          <span className="text-slate-500">{pair.full}</span>
                          <span className="text-amber-600">→</span>
                          <span className="text-amber-950">{pair.short}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {tip.qaRows && tip.qaRows.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-amber-200/80 bg-white">
                      <table className="w-full min-w-[380px] text-left text-xs sm:text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-amber-100 bg-amber-50/70 text-amber-950">
                            <th className="px-3 py-2 font-bold">
                              질문 (Question)
                            </th>
                            <th className="px-2 py-2 font-bold text-center w-8">
                              →
                            </th>
                            <th className="px-3 py-2 font-bold">
                              대답 (Answer)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {tip.qaRows.map((row) => (
                            <tr
                              key={row.question}
                              className="border-b border-amber-100/70 last:border-b-0 align-top"
                            >
                              <td
                                className="px-3 py-2 font-bold text-slate-800 font-english whitespace-nowrap"
                                style={{ fontFamily: "'Fredoka', sans-serif" }}
                              >
                                {row.question}
                              </td>
                              <td className="px-2 py-2 text-center font-bold text-amber-600">
                                →
                              </td>
                              <td className="px-3 py-2">
                                <div
                                  className="font-bold text-indigo-700 font-english whitespace-nowrap"
                                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                                >
                                  {row.answer}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                  {row.meaningKo}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
              {tip.kind === "mini-table" && tip.tableRows && tip.tableRows.length > 0 && (
                <div className="space-y-2">
                  <div className="overflow-x-auto rounded-xl border border-amber-200/80 bg-white">
                    <table className="w-full min-w-[320px] text-left text-xs sm:text-sm border-collapse">
                      {tip.tableHeaders && tip.tableHeaders.length > 0 && (
                        <thead>
                          <tr className="border-b border-amber-100 bg-amber-50/70 text-amber-950">
                            {tip.tableHeaders.map((h) => (
                              <th key={h} className="px-3 py-2 font-bold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                      )}
                      <tbody>
                        {tip.tableRows.map((row, ri) => (
                          <tr
                            key={ri}
                            className="border-b border-amber-100/70 last:border-b-0 align-top"
                          >
                            <td className="px-3 py-2 font-bold text-slate-800 whitespace-nowrap">
                              {row.col1}
                            </td>
                            <td
                              className="px-3 py-2 font-bold text-indigo-700 font-english whitespace-nowrap"
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {row.col2}
                            </td>
                            {row.col3 !== undefined && (
                              <td
                                className="px-3 py-2 text-slate-600 font-english whitespace-nowrap"
                                style={{ fontFamily: "'Fredoka', sans-serif" }}
                              >
                                {row.col3}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {tip.example && (
                    <div
                      className="inline-flex flex-wrap items-center rounded-xl bg-white border border-amber-200/80 px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 font-english"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {tip.example}
                    </div>
                  )}
                </div>
              )}

              {tip.resolvedExtraNote && (
                <div className="rounded-xl border border-amber-300/80 bg-amber-100/65 px-3 py-2 text-xs font-bold text-amber-950">
                  ⭐ {tip.resolvedExtraNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
