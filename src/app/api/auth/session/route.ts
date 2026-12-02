import { NextRequest, NextResponse } from "next/server";
import {
  DEMO_ACCOUNTS,
  SESSION_COOKIE_NAME,
  getSessionUser,
  type SessionUser,
  type UserRole,
} from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<SessionUser>;
    const role: UserRole =
      body.role === "ADMIN" || body.role === "VOLUNTEER" || body.role === "RESIDENT"
        ? body.role
        : "RESIDENT";
    const base = DEMO_ACCOUNTS[role];
    const user: SessionUser = {
      role,
      name: body.name?.trim() || base.name,
      email: body.email?.trim() || base.email,
    };

    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, encodeURIComponent(JSON.stringify(user)), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid session payload" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
