import { resetAdminPassword } from "@/lib/admin-password";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = (await req.json()) as { token?: string; newPassword?: string };
  const token = body.token?.trim() || "";
  const newPassword = body.newPassword ?? "";
  if (!token || !newPassword) {
    return NextResponse.json({ error: "Token and new password are required." }, { status: 400 });
  }

  const result = await resetAdminPassword(token, newPassword);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
