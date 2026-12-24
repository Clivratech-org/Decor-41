import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { mailConfigured, sendEmail, siteUrl } from "./mail";

const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour
const MIN_PASSWORD_LENGTH = 8;

export function validateNewPassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function normalizeEmail(email: string) {
  return email.toLowerCase().trim();
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function changeAdminEmail(adminId: string, currentPassword: string, newEmail: string) {
  const email = normalizeEmail(newEmail);
  if (!isValidEmail(email)) return { ok: false as const, error: "Enter a valid email address." };

  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) return { ok: false as const, error: "Admin not found." };

  const matches = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!matches) return { ok: false as const, error: "Current password is incorrect." };

  if (email === admin.email) return { ok: false as const, error: "That is already your login email." };

  const taken = await prisma.admin.findUnique({ where: { email } });
  if (taken) return { ok: false as const, error: "That email is already used by another admin." };

  await prisma.admin.update({
    where: { id: adminId },
    data: { email },
  });
  await prisma.adminPasswordReset.deleteMany({ where: { adminId } });
  return { ok: true as const, email };
}

export async function changeAdminPassword(adminId: string, currentPassword: string, newPassword: string) {
  const invalid = validateNewPassword(newPassword);
  if (invalid) return { ok: false as const, error: invalid };

  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) return { ok: false as const, error: "Admin not found." };

  const matches = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!matches) return { ok: false as const, error: "Current password is incorrect." };

  await prisma.admin.update({
    where: { id: adminId },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  await prisma.adminPasswordReset.deleteMany({ where: { adminId } });
  return { ok: true as const };
}

type ForgotResult = {
  ok: true;
  message: string;
  warning?: string;
  devResetUrl?: string;
};

export async function requestAdminPasswordReset(email: string): Promise<ForgotResult> {
  const normalized = email.toLowerCase().trim();
  const generic: ForgotResult = {
    ok: true,
    message: "If that email is registered, a reset link has been sent.",
  };

  const admin = await prisma.admin.findUnique({ where: { email: normalized } });
  if (!admin) return generic;

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);

  await prisma.adminPasswordReset.deleteMany({ where: { adminId: admin.id } });
  await prisma.adminPasswordReset.create({
    data: { adminId: admin.id, tokenHash, expiresAt },
  });

  const resetUrl = `${siteUrl()}/admin/reset-password?token=${token}`;

  if (!mailConfigured()) {
    console.warn("[admin-password] RESEND_API_KEY / EMAIL_FROM not set. Reset URL (dev only):", resetUrl);
    return {
      ...generic,
      /** Only returned when mail is not configured — for local testing. */
      ...(process.env.NODE_ENV === "production" ? {} : { devResetUrl: resetUrl }),
      warning: "Email is not configured. Set RESEND_API_KEY and EMAIL_FROM to send reset emails.",
    };
  }

  const sent = await sendEmail({
    to: admin.email,
    subject: "Reset your Decor 41 admin password",
    text: `Reset your admin password using this link (expires in 1 hour):\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
    html: `
      <p>Reset your Decor 41 admin password using the link below. This link expires in <strong>1 hour</strong>.</p>
      <p><a href="${resetUrl}">Reset password</a></p>
      <p style="color:#666;font-size:13px">If you did not request this, you can ignore this email.</p>
    `,
  });

  if (!sent.ok) {
    console.error("[admin-password] failed to send reset email:", sent.error);
  }

  return generic;
}

export async function resetAdminPassword(token: string, newPassword: string) {
  const invalid = validateNewPassword(newPassword);
  if (invalid) return { ok: false as const, error: invalid };
  if (!token?.trim()) return { ok: false as const, error: "Reset token is required." };

  const tokenHash = hashToken(token.trim());
  const row = await prisma.adminPasswordReset.findUnique({ where: { tokenHash } });
  if (!row || row.expiresAt.getTime() < Date.now()) {
    return { ok: false as const, error: "This reset link is invalid or has expired." };
  }

  await prisma.admin.update({
    where: { id: row.adminId },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  await prisma.adminPasswordReset.deleteMany({ where: { adminId: row.adminId } });
  return { ok: true as const };
}
