"use client";

import { useState } from "react";
import { apiFetch } from "./api-client";

type AuthUser = { id: number; name: string; email: string; roles: string[] };

export function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: AuthUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await apiFetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.errors?.email?.[0] ?? body.message ?? "Login gagal. Periksa kembali akun Anda.");
      }
      onAuthenticated(body.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Server tidak dapat dihubungi.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-mark" aria-hidden="true">S</div>
      <p className="auth-eyebrow">SISTEM AKADEMIK MADRASAH</p>
      <h1 id="auth-title">Selamat datang</h1>
      <p className="auth-description">Masuk untuk melanjutkan pekerjaan akademik Anda.</p>
      <form onSubmit={submit} className="auth-form">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="password">Kata sandi</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Memeriksa akun…" : "Masuk"}</button>
      </form>
      <p className="auth-help">Akun dikelola oleh admin yayasan.</p>
    </section>
  </main>;
}
