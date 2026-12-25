"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to connect. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white flex items-center justify-center p-5">
      <form onSubmit={handleLogin} className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#101827] p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="text-3xl font-bold tracking-widest text-cyan-400">BREACHX</div>
          <p className="mt-2 text-sm text-slate-400">SECURITY INTELLIGENCE</p>
          <h1 className="mt-7 text-2xl font-semibold">Admin Login</h1>
          <p className="mt-2 text-sm text-slate-400">Authorized access only</p>
        </div>

        <label className="mb-2 block text-sm text-slate-300">Admin email</label>
        <input
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-5 w-full rounded-lg border border-slate-700 bg-[#080d18] p-3 outline-none focus:border-cyan-400"
          placeholder="admin@example.com"
        />

        <label className="mb-2 block text-sm text-slate-300">Password</label>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-5 w-full rounded-lg border border-slate-700 bg-[#080d18] p-3 outline-none focus:border-cyan-400"
          placeholder="Enter admin password"
        />

        {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}

        <button
          disabled={loading}
          className="w-full rounded-lg bg-cyan-500 p-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Secure Login"}
        </button>

        <p className="mt-6 text-center text-xs text-slate-500">
          BREACHX · PRIVATE ADMIN PORTAL
        </p>
      </form>
    </main>
  );
}
