"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    if (!token) {
      setErr("Missing reset token. Request a new link.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error || "Could not reset password.");
        return;
      }
      router.replace("/admin/login?reset=1");
      router.refresh();
    } catch {
      setErr("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-box">
        <h1>
          Reset <b style={{ color: "var(--a)" }}>password</b>
        </h1>
        <p>Choose a new password for your admin account.</p>
        {!token ? <div className="err">This reset link is missing a token.</div> : null}
        {err ? <div className="err">{err}</div> : null}
        <form onSubmit={onSubmit}>
          <label htmlFor="new">New password</label>
          <input
            id="new"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
            disabled={!token}
          />
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={8}
            disabled={!token}
          />
          <div style={{ marginTop: 20 }}>
            <button type="submit" className="btn" disabled={loading || !token}>
              {loading ? "Saving…" : "Set new password"}
            </button>
          </div>
        </form>
        <p style={{ marginTop: 18, fontSize: 13 }}>
          <Link href="/admin/forgot-password" style={{ color: "var(--b)" }}>
            Request a new link
          </Link>
          {" · "}
          <Link href="/admin/login" style={{ color: "var(--b)" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="login-wrap">
          <div className="login-box">
            <h1>Reset password</h1>
            <p>Loading…</p>
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
