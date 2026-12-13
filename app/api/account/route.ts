import { NextResponse } from "next/server";
import { ensureUserProfile, updateUserProfile } from "@/services/account";
import { getSessionUser } from "@/services/session";
import { validateProfileInput } from "@/utils/account";

export async function PUT(request: Request) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = validateProfileInput(body);

  if (!parsed.ok) {
    return NextResponse.json(
      { error: "Please check your details.", fieldErrors: parsed.errors },
      { status: 400 },
    );
  }

  try {
    await ensureUserProfile(user.uid, user.email, parsed.data.name);
    await updateUserProfile(user.uid, parsed.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not save profile", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
