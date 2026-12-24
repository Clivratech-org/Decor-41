import { getAdminSession } from "@/lib/auth";
import { changeAdminEmail } from "@/lib/admin-password";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { currentPassword?: string; newEmail?: string };
  const currentPassword = body.currentPassword ?? "";
  const newEmail = body.newEmail ?? "";
  if (!currentPassword || !newEmail) {
    return NextResponse.json({ error: "Current password and new email are required." }, { status: 400 });
  }

  const result = await changeAdminEmail(admin.id, currentPassword, newEmail);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, email: result.email });
}
