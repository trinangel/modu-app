import { NextResponse } from "next/server";
import {
  mergeScoreboardRecords,
  mergeWordCollections,
  sanitizeGrade,
  sanitizePublisher,
  validateGeneratedNickname,
  validatePasscodeIds,
  type StudentProgress,
  type StudentSavedWords,
} from "@/lib/studentAuth";
import {
  attachSessionCookie,
  findStudentByNickname,
  hashPasscode,
  insertStudentProfile,
  toPublicProfile,
} from "@/lib/supabaseServer";
import { createDefaultCollection } from "@/lib/collections";
import type { WordCollection } from "@/lib/types";
import type { ScoreRecord } from "@/lib/scoreboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      nickname?: unknown;
      passcode?: unknown;
      grade?: unknown;
      publisher?: unknown;
      saved_words?: { collections?: WordCollection[] };
      progress?: { scoreboard?: ScoreRecord[] };
    } | null;

    if (!body) {
      return NextResponse.json(
        { error: "요청 정보를 확인할 수 없어요." },
        { status: 400 }
      );
    }

    const validNickname = validateGeneratedNickname(body.nickname);
    if (!validNickname) {
      return NextResponse.json(
        {
          error:
            "허용된 생성 별명(형용사+동물+안전한 두 자리 숫자)만 사용할 수 있어요.",
        },
        { status: 400 }
      );
    }

    const validPasscode = validatePasscodeIds(body.passcode);
    if (!validPasscode) {
      return NextResponse.json(
        { error: "허용된 이모지 4개를 정확히 선택해 주세요." },
        { status: 400 }
      );
    }

    const existing = await findStudentByNickname(validNickname.lower);
    if (existing) {
      return NextResponse.json(
        { error: "이미 사용 중인 별명이에요. 다시 뽑기를 눌러 주세요!" },
        { status: 409 }
      );
    }

    const grade = sanitizeGrade(body.grade);
    const publisher = sanitizePublisher(body.publisher);

    const incomingCollections = Array.isArray(body.saved_words?.collections)
      ? body.saved_words.collections
      : [createDefaultCollection()];
    const saved_words: StudentSavedWords = {
      collections: mergeWordCollections(incomingCollections, []),
    };

    const incomingScores = Array.isArray(body.progress?.scoreboard)
      ? body.progress.scoreboard
      : [];
    const progress: StudentProgress = {
      scoreboard: mergeScoreboardRecords(incomingScores, []),
      lastSyncedAt: new Date().toISOString(),
    };

    const passcode_hash = hashPasscode(validPasscode);
    const created = await insertStudentProfile({
      nickname: validNickname.lower,
      passcode_hash,
      grade,
      publisher,
      saved_words,
      progress,
    });

    const res = NextResponse.json(
      { profile: toPublicProfile(created) },
      { status: 201 }
    );
    attachSessionCookie(res, created.id, created.nickname);
    return res;
  } catch (err) {
    const status = (err as { status?: number })?.status;
    if (status === 409) {
      return NextResponse.json(
        { error: "이미 사용 중인 별명이에요. 다시 뽑기를 눌러 주세요!" },
        { status: 409 }
      );
    }
    console.error("[api/auth/register]", err);
    return NextResponse.json(
      { error: "계정을 만드는 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
