import { requestAdminPasswordReset } from "@/lib/admin-password";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = (await req.json()) as { email?: string };
  const email = body.email?.trim() || "";
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  const result = await requestAdminPasswordReset(email);
  return NextResponse.json({
    ok: true,
    message: result.message,
    ...(result.devResetUrl ? { devResetUrl: result.devResetUrl } : {}),
    ...(result.warning ? { warning: result.warning } : {}),
  });
}
