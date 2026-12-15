"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [warn, setWarn] = useState("");
  const [devUrl, setDevUrl] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setWarn("");
    setDevUrl("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        error?: string;
        message?: string;
        warning?: string;
        devResetUrl?: string;
      };
      if (!res.ok) {
        setErr(data.error || "Request failed");
        return;
      }
      setMsg(data.message || "If that email is registered, a reset link has been sent.");
      if (data.warning) setWarn(data.warning);
      if (data.devResetUrl) setDevUrl(data.devResetUrl);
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
          Forgot <b style={{ color: "var(--a)" }}>password</b>
        </h1>
        <p>Enter your admin email and we’ll send a reset link.</p>
        {err ? <div className="err">{err}</div> : null}
        {msg ? <p style={{ color: "var(--a)", fontSize: 14 }}>{msg}</p> : null}
        {warn ? <p className="hint">{warn}</p> : null}
        {devUrl ? (
          <p className="hint">
            Dev reset link:{" "}
            <Link href={devUrl} style={{ color: "var(--b)", wordBreak: "break-all" }}>
              Open reset page
            </Link>
          </p>
        ) : null}
        <form onSubmit={onSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div style={{ marginTop: 20 }}>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </div>
        </form>
        <p style={{ marginTop: 18, fontSize: 13 }}>
          <Link href="/admin/login" style={{ color: "var(--b)" }}>
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
