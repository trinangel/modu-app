import { NextResponse } from "next/server";
import {
  VALID_PUBLISHER_IDS,
  mergeScoreboardRecords,
  mergeWordCollections,
  validatePasscodeIds,
  type StudentProgress,
  type StudentSavedWords,
} from "@/lib/studentAuth";
import {
  clearSessionCookie,
  findStudentById,
  hashPasscode,
  patchStudentProfile,
  readSessionFromCookies,
  toPublicProfile,
  verifyPasscode,
} from "@/lib/supabaseServer";
import type { WordCollection } from "@/lib/types";
import type { ScoreRecord } from "@/lib/scoreboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await readSessionFromCookies();
    if (!session) {
      return NextResponse.json({ authenticated: false, profile: null });
    }

    const row = await findStudentById(session.id);
    if (!row) {
      const res = NextResponse.json({ authenticated: false, profile: null });
      clearSessionCookie(res);
      return res;
    }

    return NextResponse.json({
      authenticated: true,
      profile: toPublicProfile(row),
    });
  } catch (err) {
    console.error("[api/profile GET]", err);
    return NextResponse.json(
      { authenticated: false, profile: null },
      { status: 200 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await readSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: "로그인이 필요해요." },
        { status: 401 }
      );
    }

    const row = await findStudentById(session.id);
    if (!row) {
      const res = NextResponse.json(
        { error: "계정 정보를 찾을 수 없어요." },
        { status: 401 }
      );
      clearSessionCookie(res);
      return res;
    }

    const body = (await req.json().catch(() => null)) as {
      grade?: unknown;
      publisher?: unknown;
      saved_words?: { collections?: WordCollection[] };
      progress?: {
        scoreboard?: ScoreRecord[];
        reviewWordIds?: string[];
        soundEnabled?: boolean;
      };
      currentPasscode?: unknown;
      newPasscode?: unknown;
    } | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "수정할 정보를 확인할 수 없어요." },
        { status: 400 }
      );
    }

    const patch: {
      passcode_hash?: string;
      grade?: number;
      publisher?: string;
      saved_words?: StudentSavedWords;
      progress?: StudentProgress;
    } = {};

    if (body.grade !== undefined) {
      const g = Number(body.grade);
      if (g !== 3 && g !== 4 && g !== 5 && g !== 6) {
        return NextResponse.json(
          { error: "학년은 3~6학년 중에서 선택해 주세요." },
          { status: 400 }
        );
      }
      patch.grade = g;
    }

    if (body.publisher !== undefined) {
      if (
        typeof body.publisher !== "string" ||
        !VALID_PUBLISHER_IDS.has(body.publisher)
      ) {
        return NextResponse.json(
          { error: "올바른 교과서 출판사를 선택해 주세요." },
          { status: 400 }
        );
      }
      patch.publisher = body.publisher;
    }

    if (body.saved_words !== undefined) {
      if (!Array.isArray(body.saved_words?.collections)) {
        return NextResponse.json(
          { error: "단어장 형식이 올바르지 않아요." },
          { status: 400 }
        );
      }
      patch.saved_words = {
        collections: mergeWordCollections(body.saved_words.collections, []),
      };
    }

    if (body.progress !== undefined) {
      const existingProgress =
        row.progress && typeof row.progress === "object" ? row.progress : {};
      const nextProgress: StudentProgress = {
        ...existingProgress,
        lastSyncedAt: new Date().toISOString(),
      };
      if (body.progress.scoreboard !== undefined) {
        const incomingScores = Array.isArray(body.progress.scoreboard)
          ? body.progress.scoreboard
          : [];
        const remoteScores = Array.isArray(existingProgress.scoreboard)
          ? existingProgress.scoreboard
          : [];
        nextProgress.scoreboard = mergeScoreboardRecords(
          incomingScores,
          remoteScores
        );
      }
      if (Array.isArray(body.progress.reviewWordIds)) {
        nextProgress.reviewWordIds = Array.from(
          new Set(
            body.progress.reviewWordIds.filter(
              (x): x is string => typeof x === "string" && x.trim().length > 0
            )
          )
        ).slice(0, 200);
      }
      if (typeof body.progress.soundEnabled === "boolean") {
        nextProgress.soundEnabled = body.progress.soundEnabled;
      }
      patch.progress = nextProgress;
    }

    if (body.currentPasscode !== undefined || body.newPasscode !== undefined) {
      const validCurrent = validatePasscodeIds(body.currentPasscode);
      const validNext = validatePasscodeIds(body.newPasscode);
      if (!validCurrent || !validNext) {
        return NextResponse.json(
          { error: "현재 비밀번호와 새 비밀번호 모두 이모지 4개를 선택해 주세요." },
          { status: 400 }
        );
      }
      if (!verifyPasscode(validCurrent, row.passcode_hash)) {
        return NextResponse.json(
          { error: "현재 이모지 비밀번호가 맞지 않아요." },
          { status: 401 }
        );
      }
      patch.passcode_hash = hashPasscode(validNext);
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ profile: toPublicProfile(row) });
    }

    const updated = await patchStudentProfile(row.id, patch);
    return NextResponse.json({ profile: toPublicProfile(updated) });
  } catch (err) {
    console.error("[api/profile PATCH]", err);
    return NextResponse.json(
      { error: "계정 정보를 저장하는 중 문제가 발생했어요." },
      { status: 500 }
    );
  }
}
