import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import { ensureUserProfile } from "@/services/account";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/services/session";

// Log in: swap a fresh Firebase ID token for a secure session cookie.
export async function POST(request: Request) {
  let body: { idToken?: unknown; name?: unknown };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.idToken !== "string") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const auth = getAdminAuth();
    const decoded = await auth.verifyIdToken(body.idToken);

    // Only accept a sign-in from the last 5 minutes.
    if (Date.now() / 1000 - decoded.auth_time > 5 * 60) {
      return NextResponse.json(
        { error: "Please sign in again." },
        { status: 401 },
      );
    }

    const sessionCookie = await auth.createSessionCookie(body.idToken, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
    });

    const name =
      typeof body.name === "string"
        ? body.name
        : typeof decoded.name === "string"
          ? decoded.name
          : "";

    await ensureUserProfile(decoded.uid, decoded.email ?? "", name);

    const response = NextResponse.json({ ok: true });

    response.cookies.set(SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error) {
    console.error("Could not create session", error);
    return NextResponse.json(
      { error: "Could not sign you in." },
      { status: 401 },
    );
  }
}

// Log out: clear the session cookie.
export async function DELETE() {
  const response = NextResponse.json({ ok: true });

  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
