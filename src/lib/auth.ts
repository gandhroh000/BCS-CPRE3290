import { cookies } from "next/headers";

export type UserRole = "RESIDENT" | "VOLUNTEER" | "ADMIN";

export interface SessionUser {
  name: string;
  email: string;
  role: UserRole;
}

export const DEMO_ACCOUNTS: Record<UserRole, SessionUser> = {
  RESIDENT: {
    name: "Jane Doe",
    email: "jane.doe@bcs.org",
    role: "RESIDENT",
  },
  VOLUNTEER: {
    name: "Alex Chen",
    email: "alex.chen@bcs.org",
    role: "VOLUNTEER",
  },
  ADMIN: {
    name: "Sarah Jenkins",
    email: "admin@bcs.org",
    role: "ADMIN",
  },
};

export const SESSION_COOKIE_NAME = "bcs_session";

export function parseSessionCookie(raw: string | undefined): SessionUser {
  if (!raw) return DEMO_ACCOUNTS.RESIDENT;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<SessionUser>;
    const role: UserRole =
      parsed.role === "ADMIN" || parsed.role === "VOLUNTEER" || parsed.role === "RESIDENT"
        ? parsed.role
        : "RESIDENT";
    return {
      name: parsed.name?.trim() || DEMO_ACCOUNTS[role].name,
      email: parsed.email?.trim() || DEMO_ACCOUNTS[role].email,
      role,
    };
  } catch {
    return DEMO_ACCOUNTS.RESIDENT;
  }
}

export async function getSessionUser(): Promise<SessionUser> {
  const store = await cookies();
  return parseSessionCookie(store.get(SESSION_COOKIE_NAME)?.value);
}

export function roleDisplayLabel(role: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "Admin Staff";
    case "VOLUNTEER":
      return "Volunteer Portal";
    default:
      return "Resident";
  }
}
