import { cookies } from "next/headers";
import { parseSessionCookie, SESSION_COOKIE_NAME, type SessionUser } from "./auth-shared";

export * from "./auth-shared";

export async function getSessionUser(): Promise<SessionUser> {
  const store = await cookies();
  return parseSessionCookie(store.get(SESSION_COOKIE_NAME)?.value);
}
