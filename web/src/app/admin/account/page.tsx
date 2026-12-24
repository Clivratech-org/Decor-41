"use client";

import { FormEvent, useEffect, useState } from "react";

export default function AdminAccountPage() {
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [emailMsg, setEmailMsg] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/account")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { email?: string } | null) => {
        if (data?.email) {
          setEmail(data.email);
          setNewEmail(data.email);
        }
      })
      .catch(() => undefined);
  }, []);

  async function onEmailSubmit(e: FormEvent) {
    e.preventDefault();
    setEmailMsg("");
    setEmailErr("");
    setEmailLoading(true);
    try {
      const res = await fetch("/api/admin/email/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: emailPassword, newEmail }),
      });
      const data = (await res.json()) as { error?: string; email?: string };
      if (!res.ok) {
        setEmailErr(data.error || "Could not change email.");
        return;
      }
      const updated = data.email || newEmail.trim().toLowerCase();
      setEmail(updated);
      setNewEmail(updated);
      setEmailPassword("");
      setEmailMsg("Login email updated. Use this email the next time you sign in.");
    } catch {
      setEmailErr("Network error");
    } finally {
      setEmailLoading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    if (newPassword !== confirmPassword) {
      setErr("New passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error || "Could not change password.");
        return;
      }
      setMsg("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setErr("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Account</h1>
      <div className="bx" style={{ maxWidth: 420, marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>Change login email</h3>
        <p className="hint" style={{ marginTop: 0 }}>
          Current login email: <b>{email || "…"}</b>
        </p>
        {emailMsg ? <p style={{ color: "var(--a)" }}>{emailMsg}</p> : null}
        {emailErr ? <div className="err">{emailErr}</div> : null}
        <form onSubmit={onEmailSubmit}>
          <label htmlFor="new-email">New login email</label>
          <input
            id="new-email"
            type="email"
            autoComplete="username"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />
          <label htmlFor="email-password">Current password</label>
          <input
            id="email-password"
            type="password"
            autoComplete="current-password"
            value={emailPassword}
            onChange={(e) => setEmailPassword(e.target.value)}
            required
          />
          <div style={{ marginTop: 16 }}>
            <button type="submit" className="btn" disabled={emailLoading}>
              {emailLoading ? "Saving…" : "Update email"}
            </button>
          </div>
        </form>
      </div>
      <div className="bx" style={{ maxWidth: 420 }}>
        <h3 style={{ marginTop: 0 }}>Change password</h3>
        <p className="hint" style={{ marginTop: 0 }}>
          Use a strong password (at least 8 characters). After changing, you stay signed in.
        </p>
        {msg ? <p style={{ color: "var(--a)" }}>{msg}</p> : null}
        {err ? <div className="err">{err}</div> : null}
        <form onSubmit={onSubmit}>
          <label htmlFor="current">Current password</label>
          <input
            id="current"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <label htmlFor="new">New password</label>
          <input
            id="new"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
          />
          <label htmlFor="confirm">Confirm new password</label>
          <input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={8}
          />
          <div style={{ marginTop: 16 }}>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? "Saving…" : "Update password"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
