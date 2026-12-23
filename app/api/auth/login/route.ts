import { NextResponse } from "next/server";
import {
  mergeScoreboardRecords,
  mergeWordCollections,
  validateGeneratedNickname,
  validatePasscodeIds,
  type StudentProgress,
  type StudentSavedWords,
} from "@/lib/studentAuth";
import {
  LOCKOUT_MS,
  MAX_FAILED_ATTEMPTS,
  attachSessionCookie,
  findStudentByNickname,
  patchStudentProfile,
  toPublicProfile,
  verifyPasscode,
} from "@/lib/supabaseServer";
import type { WordCollection } from "@/lib/types";
import type { ScoreRecord } from "@/lib/scoreboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as {
      nickname?: unknown;
      passcode?: unknown;
      localState?: {
        saved_words?: { collections?: WordCollection[] };
        progress?: { scoreboard?: ScoreRecord[] };
      };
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
        { error: "별명 또는 이모지 비밀번호를 다시 확인해 주세요." },
        { status: 401 }
      );
    }

    const validPasscode = validatePasscodeIds(body.passcode);
    if (!validPasscode) {
      return NextResponse.json(
        { error: "허용된 이모지 4개를 정확히 선택해 주세요." },
        { status: 400 }
      );
    }

    const row = await findStudentByNickname(validNickname.lower);
    if (!row) {
      return NextResponse.json(
        { error: "별명 또는 이모지 비밀번호를 다시 확인해 주세요." },
        { status: 401 }
      );
    }

    // Check active 5-minute lockout
    if (row.locked_until) {
      const lockExpiry = new Date(row.locked_until).getTime();
      const now = Date.now();
      if (Number.isFinite(lockExpiry) && lockExpiry > now) {
        const remainingSeconds = Math.ceil((lockExpiry - now) / 1000);
        const remainingMinutes = Math.ceil(remainingSeconds / 60);
        return NextResponse.json(
          {
            error: `비밀번호를 5번 틀려서 잠시 잠겼어요. 약 ${remainingMinutes}분 후에 다시 시도해 주세요.`,
            lockedUntil: row.locked_until,
            remainingSeconds,
          },
          { status: 429 }
        );
      }
    }

    const isMatch = verifyPasscode(validPasscode, row.passcode_hash);
    if (!isMatch) {
      const previousAttempts =
        row.locked_until && new Date(row.locked_until).getTime() <= Date.now()
          ? 0
          : row.failed_attempts ?? 0;
      const nextAttempts = previousAttempts + 1;

      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        const lockedUntil = new Date(Date.now() + LOCKOUT_MS).toISOString();
        await patchStudentProfile(row.id, {
          failed_attempts: nextAttempts,
          locked_until: lockedUntil,
        });
        return NextResponse.json(
          {
            error: "비밀번호를 5번 틀려서 5분 동안 잠겼어요.",
            lockedUntil,
            remainingSeconds: Math.ceil(LOCKOUT_MS / 1000),
          },
          { status: 429 }
        );
      }

      await patchStudentProfile(row.id, {
        failed_attempts: nextAttempts,
        locked_until: null,
      });
      const remainingAttempts = MAX_FAILED_ATTEMPTS - nextAttempts;
      return NextResponse.json(
        {
          error: `이모지 비밀번호가 맞지 않아요. (남은 기회: ${remainingAttempts}번)`,
          remainingAttempts,
        },
        { status: 401 }
      );
    }

    // Successful login: reset lockout counters and merge any guest localStorage state
    const remoteCollections = Array.isArray(row.saved_words?.collections)
      ? row.saved_words.collections
      : [];
    const localCollections = Array.isArray(
      body.localState?.saved_words?.collections
    )
      ? body.localState.saved_words.collections
      : [];

    const remoteScores = Array.isArray(row.progress?.scoreboard)
      ? row.progress.scoreboard
      : [];
    const localScores = Array.isArray(body.localState?.progress?.scoreboard)
      ? body.localState.progress.scoreboard
      : [];

    const mergedSavedWords: StudentSavedWords = {
      collections: mergeWordCollections(localCollections, remoteCollections),
    };
    const mergedProgress: StudentProgress = {
      ...(row.progress && typeof row.progress === "object" ? row.progress : {}),
      scoreboard: mergeScoreboardRecords(localScores, remoteScores),
      lastSyncedAt: new Date().toISOString(),
    };

    const updated = await patchStudentProfile(row.id, {
      failed_attempts: 0,
      locked_until: null,
      saved_words: mergedSavedWords,
      progress: mergedProgress,
    });

    const res = NextResponse.json({ profile: toPublicProfile(updated) });
    attachSessionCookie(res, updated.id, updated.nickname);
    return res;
  } catch (err) {
    console.error("[api/auth/login]", err);
    return NextResponse.json(
      { error: "로그인 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
