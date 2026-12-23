/**
 * MODU — Server-only Supabase REST client, passcode hashing, and session cookie helpers.
 *
 * Supports Supabase's new `sb_secret_...` opaque API key format WITHOUT placing it
 * inside an `Authorization: Bearer` header (PostgREST rejects non-JWT Bearer tokens
 * with PGRST301). Never import this module from a client component.
 */
import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import {
  formatDisplayNickname,
  sanitizeGrade,
  sanitizePublisher,
  type StudentProfilePublic,
  type StudentProgress,
  type StudentSavedWords,
} from "@/lib/studentAuth";
import { createDefaultCollection } from "@/lib/collections";

if (typeof window !== "undefined") {
  throw new Error("lib/supabaseServer.ts is strictly server-only.");
}

export const SESSION_COOKIE_NAME = "modu_student_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes

export interface StudentProfileRow {
  id: string;
  nickname: string;
  passcode_hash: string;
  grade: number;
  publisher: string;
  saved_words: StudentSavedWords | null;
  progress: StudentProgress | null;
  failed_attempts: number;
  locked_until: string | null;
  created_at: string;
  updated_at: string;
}

function getSupabaseConfig(): { url: string; serviceKey: string } {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are missing."
    );
  }
  return { url, serviceKey };
}

/**
 * Builds PostgREST headers compatible with BOTH the new `sb_secret_...` /
 * `sb_publishable_...` opaque keys AND legacy 3-part JWT keys.
 */
export function buildSupabaseHeaders(
  apiKey: string,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    "Content-Type": "application/json",
    Accept: "application/json",
    ...extra,
  };
  // Only pass Authorization: Bearer when apiKey is a legacy 3-part JWT.
  if (apiKey.split(".").length === 3) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

async function supabaseFetch(
  pathWithQuery: string,
  init: RequestInit = {},
  extraHeaders?: Record<string, string>
): Promise<Response> {
  const { url, serviceKey } = getSupabaseConfig();
  return fetch(`${url}/rest/v1/${pathWithQuery}`, {
    ...init,
    headers: buildSupabaseHeaders(serviceKey, {
      ...extraHeaders,
      ...(init.headers as Record<string, string> | undefined),
    }),
    cache: "no-store",
  });
}

// ── Passcode Hashing (scrypt + per-user random salt + timing-safe compare) ───
export function hashPasscode(canonicalPasscode: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(canonicalPasscode, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasscode(
  canonicalPasscode: string,
  storedHash: string
): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(canonicalPasscode, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

// ── Signed httpOnly Session Cookie (HMAC-SHA256) ─────────────────────────────
function getSessionSigningKey(): Buffer {
  const secret = (
    process.env.MODU_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  ).trim();
  if (!secret) {
    throw new Error("Missing signing secret for student sessions.");
  }
  return crypto.createHash("sha256").update(`modu-session:${secret}`).digest();
}

export function createSessionToken(id: string, nicknameLower: string): string {
  const payload = {
    id,
    nickname: nicknameLower,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSigningKey())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { id: string; nickname: string } | null {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!encoded || !sig) return null;
  try {
    const expectedSig = crypto
      .createHmac("sha256", getSessionSigningKey())
      .update(encoded)
      .digest("base64url");
    const a = Buffer.from(sig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { id?: string; nickname?: string; exp?: number };
    if (
      typeof payload.id !== "string" ||
      typeof payload.nickname !== "string" ||
      typeof payload.exp !== "number" ||
      payload.exp <= Date.now()
    ) {
      return null;
    }
    return { id: payload.id, nickname: payload.nickname };
  } catch {
    return null;
  }
}

export function attachSessionCookie(
  res: NextResponse,
  id: string,
  nicknameLower: string
): void {
  const token = createSessionToken(id, nicknameLower);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function readSessionFromCookies(): Promise<{
  id: string;
  nickname: string;
} | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE_NAME)?.value);
}

// ── Student Profile DB Helpers ───────────────────────────────────────────────
export async function findStudentByNickname(
  nicknameLower: string
): Promise<StudentProfileRow | null> {
  const query = `student_profiles?nickname=eq.${encodeURIComponent(
    nicknameLower
  )}&select=*&limit=1`;
  const res = await supabaseFetch(query);
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Supabase lookup failed (${res.status}): ${errText}`);
  }
  const rows = (await res.json()) as StudentProfileRow[];
  return rows[0] ?? null;
}

export async function findStudentById(
  id: string
): Promise<StudentProfileRow | null> {
  const query = `student_profiles?id=eq.${encodeURIComponent(id)}&select=*&limit=1`;
  const res = await supabaseFetch(query);
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Supabase lookup failed (${res.status}): ${errText}`);
  }
  const rows = (await res.json()) as StudentProfileRow[];
  return rows[0] ?? null;
}

export async function insertStudentProfile(input: {
  nickname: string;
  passcode_hash: string;
  grade: number;
  publisher: string;
  saved_words: StudentSavedWords;
  progress: StudentProgress;
}): Promise<StudentProfileRow> {
  const res = await supabaseFetch(
    "student_profiles?select=*",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
    { Prefer: "return=representation" }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    const err = new Error(
      `Supabase insert failed (${res.status}): ${errText}`
    ) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  const rows = (await res.json()) as StudentProfileRow[];
  if (!rows[0]) throw new Error("Supabase insert returned no row.");
  return rows[0];
}

export async function patchStudentProfile(
  id: string,
  patch: Partial<{
    passcode_hash: string;
    grade: number;
    publisher: string;
    saved_words: StudentSavedWords;
    progress: StudentProgress;
    failed_attempts: number;
    locked_until: string | null;
  }>
): Promise<StudentProfileRow> {
  const res = await supabaseFetch(
    `student_profiles?id=eq.${encodeURIComponent(id)}&select=*`,
    {
      method: "PATCH",
      body: JSON.stringify({
        ...patch,
        updated_at: new Date().toISOString(),
      }),
    },
    { Prefer: "return=representation" }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Supabase update failed (${res.status}): ${errText}`);
  }
  const rows = (await res.json()) as StudentProfileRow[];
  if (!rows[0]) throw new Error("Supabase update returned no row.");
  return rows[0];
}

export function toPublicProfile(row: StudentProfileRow): StudentProfilePublic {
  const savedCollections = Array.isArray(row.saved_words?.collections)
    ? row.saved_words.collections
    : [createDefaultCollection()];
  return {
    id: row.id,
    nickname: row.nickname,
    displayNickname: formatDisplayNickname(row.nickname),
    grade: sanitizeGrade(row.grade),
    publisher: sanitizePublisher(row.publisher),
    saved_words: { collections: savedCollections },
    progress: row.progress && typeof row.progress === "object" ? row.progress : {},
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
