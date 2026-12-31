"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Icon } from "./icon-component";
import { apiFetch } from "./api-client";

type AuthUser = { id: number; name: string; email: string; roles: string[] };

export function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: AuthUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberEmail, setRememberEmail] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedEmail = window.localStorage.getItem("simadin-login-email");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberEmail(true);
    }
  }, []);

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
      if (!response.ok) throw new Error(body.errors?.email?.[0] ?? body.message ?? "Login gagal. Periksa kembali akun Anda.");
      if (rememberEmail) window.localStorage.setItem("simadin-login-email", email);
      else window.localStorage.removeItem("simadin-login-email");
      onAuthenticated(body.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Server tidak dapat dihubungi.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <section className="auth-shell" aria-label="Login SIMADIN">
      <div className="auth-hero" aria-hidden="true">
        <svg className="auth-hero-art" viewBox="0 0 640 270" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="auth-sky" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stopColor="#d8efe0" /><stop offset="100%" stopColor="#acd9bf" /></linearGradient>
            <linearGradient id="auth-hill" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stopColor="#78b78c" /><stop offset="100%" stopColor="#3b875c" /></linearGradient>
          </defs>
          <rect width="640" height="270" fill="url(#auth-sky)" />
          <circle cx="520" cy="58" r="34" fill="#f6d78a" opacity=".86" />
          <path d="M0 176 116 75l85 81 99-112 124 130 94-93 122 100v89H0z" fill="#bbd9ca" />
          <path d="m0 193 114-83 82 75 113-105 101 115 99-79 131 74v80H0z" fill="#8fc5a0" />
          <path d="M0 210c103-40 164-8 251-20 92-12 136-38 227-18 61 13 103 1 162-18v116H0z" fill="url(#auth-hill)" />
          <path d="M0 241c120-38 213-15 312-8 99 7 202-22 328-40v77H0z" fill="#2b754d" opacity=".8" />
          <path d="M70 63c14-18 35-18 49 0M90 47c8-11 20-11 28 0M552 105c11-14 28-14 39 0" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".8" />
          <path d="m307 201 13-55 13 55m-24-24h22m-32 27h42" fill="none" stroke="#f7fbf8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
        </svg>
        <div className="auth-hero-logo"><Image src="/logo-simadin.png" alt="" width={88} height={88} priority /></div>
        <span className="auth-hero-tag">SIMADIN</span>
      </div>
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-card-heading">
          <p className="auth-eyebrow">SISTEM AKADEMIK MADRASAH</p>
          <h1 id="auth-title">Login ke <span>SIMADIN</span></h1>
          <p className="auth-description">Masuk untuk membuka ruang kerja akademik Anda.</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="email">Email</label>
          <div className="auth-input-wrap"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="m4.5 7 7.5 6 7.5-6" /></svg><input id="email" type="email" autoComplete="username" placeholder="Masukkan email Anda" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <label htmlFor="password">Kata sandi</label>
          <div className="auth-input-wrap"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4.5" y="10" width="15" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></svg><input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Masukkan kata sandi" required value={password} onChange={(event) => setPassword(event.target.value)} /><button className="auth-password-toggle" type="button" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={() => setShowPassword((visible) => !visible)}><Icon name="eye" size={17} /></button></div>
          <div className="auth-options"><label><input type="checkbox" checked={rememberEmail} onChange={(event) => setRememberEmail(event.target.checked)} />Ingat email saya</label><span>Akun dikelola admin</span></div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Memeriksa akun…" : "Masuk"}</button>
        </form>
        <p className="auth-help">SIMADIN · Ruang kerja akademik madrasah</p>
      </section>
    </section>
  </main>;
}
