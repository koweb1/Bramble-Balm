import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";

export const SESSION_COOKIE = "bb_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5;

export type SessionUser = {
  uid: string;
  email: string;
  admin: boolean;
};

/** Reads and verifies the session cookie. Returns null when not signed in. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const cookie = store.get(SESSION_COOKIE)?.value;

  if (!cookie) return null;

  try {
    // The second argument also rejects revoked sessions.
    const decoded = await getAdminAuth().verifySessionCookie(cookie, true);

    return {
      uid: decoded.uid,
      email: decoded.email ?? "",
      admin: decoded.admin === true,
    };
  } catch {
    return null;
  }
}

/** For pages: send signed-out visitors to the login page. */
export async function requireUserPage(next: string): Promise<SessionUser> {
  // Sessions are per request, so keep this out of the prerender.
  await connection();

  const user = await getSessionUser();

  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);

  return user;
}

/** For pages: signed-out visitors go to login, non-admins get a 404. */
export async function requireAdminPage(): Promise<SessionUser> {
  const user = await requireUserPage("/admin");

  if (!user.admin) notFound();

  return user;
}

/** For API routes: returns the admin user, or null if the caller is not one. */
export async function requireAdmin(): Promise<SessionUser | null> {
  const user = await getSessionUser();
  return user?.admin ? user : null;
}
