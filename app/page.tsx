"use client";

import { useEffect, useState } from "react";
import {
  Shield, Search, LockKeyhole, Mail, Activity,
  AlertTriangle, CheckCircle2, Loader2, Eye,
  Database, Fingerprint, RefreshCw, History,
  XCircle
} from "lucide-react";

type Result = {
  success: boolean;
  error?: string;
  email?: string;
  found?: number;
  fields?: string[];
  sources?: { name: string; date: string }[];
  compromised?: boolean;
  occurrences?: number;
  message?: string;
  provider?: string;
};

type ScanRecord = {
  id: string;
  email: string;
  breachCount: number;
  status: string;
  createdAt: string;
};

export default function Home() {
  const [mode, setMode] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [filter, setFilter] = useState("");

  async function loadHistory() {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await fetch("/api/scan-history", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load history");
      }

      setScans(data.scans);
    } catch (err) {
      setHistoryError(
        err instanceof Error ? err.message : "History loading failed"
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function scan() {
    setError("");
    setResult(null);

    if (mode === "email" && !consent) {
      setError("Please confirm you have permission to check this email.");
      return;
    }

    if (mode === "email" && !email.trim()) {
      setError("Enter an email address.");
      return;
    }

    if (mode === "password" && !password) {
      setError("Enter a password to check.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        mode === "email" ? "/api/email-scan" : "/api/password-check",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            mode === "email" ? { email: email.trim() } : { password }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Scan failed. Try again.");
      }

      setResult(data);

      if (mode === "email") {
        await loadHistory();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setPassword("");
    }
  }

  const cleanCount = scans.filter((s) => s.status === "CLEAN").length;
  const exposedCount = scans.filter((s) => s.status === "FOUND").length;

  const filteredScans = scans.filter((s) =>
    s.email.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#070b14] text-slate-200">
      <header className="border-b border-white/10 bg-[#0b1120]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-400/10 p-2 text-cyan-400">
              <Shield size={25} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-widest text-white">
                BREACH<span className="text-cyan-400">X</span>
              </h1>
              <p className="text-[9px] tracking-[3px] text-slate-500">
                SECURITY INTELLIGENCE
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            SYSTEM ONLINE
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="mb-12 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs text-cyan-300">
            <Activity size={14} /> DEFENSIVE SECURITY PLATFORM
          </div>
          <h2 className="text-4xl font-black tracking-tight text-white md:text-6xl">
            Know Your Digital <span className="text-cyan-400">Exposure.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400">
            Check email breach exposure and discover whether a password appears
            in known data breaches. Protect your digital identity.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_300px]">
          <section className="rounded-2xl border border-white/10 bg-[#0d1423] p-6 shadow-2xl md:p-8">
            <div className="mb-7 flex flex-wrap gap-3">
              <button
                onClick={() => { setMode("email"); setResult(null); setError(""); }}
                className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${mode === "email" ? "bg-cyan-400 text-slate-950" : "border border-white/10 text-slate-400 hover:text-white"}`}
              >
                <Mail size={17} /> Email Scanner
              </button>
              <button
                onClick={() => { setMode("password"); setResult(null); setError(""); }}
                className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${mode === "password" ? "bg-cyan-400 text-slate-950" : "border border-white/10 text-slate-400 hover:text-white"}`}
              >
                <LockKeyhole size={17} /> Password Checker
              </button>
            </div>

            <h3 className="mb-2 text-xl font-bold text-white">
              {mode === "email" ? "Email Breach Intelligence" : "Password Exposure Check"}
            </h3>
            <p className="mb-7 text-sm text-slate-500">
              {mode === "email"
                ? "Check whether an email appears in the provider's breach data."
                : "Check password exposure using privacy-preserving k-anonymity."}
            </p>

            {mode === "email" ? (
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && scan()}
                placeholder="Enter email address"
                className="w-full rounded-xl border border-white/10 bg-[#080e19] px-5 py-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400"
              />
            ) : (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && scan()}
                placeholder="Enter password to check"
                autoComplete="new-password"
                className="w-full rounded-xl border border-white/10 bg-[#080e19] px-5 py-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400"
              />
            )}

            {mode === "email" && (
              <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-400">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 accent-cyan-400"
                />
                I have permission to check this email address.
              </label>
            )}

            {mode === "password" && (
              <p className="mt-4 text-xs leading-5 text-emerald-400">
                Your password is not sent to HIBP. Only a partial SHA-1 hash is
                used for the k-anonymity lookup.
              </p>
            )}

            {error && (
              <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              onClick={scan}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-400 py-4 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={19} /> : <Search size={19} />}
              {loading ? "SCANNING..." : "START SECURITY SCAN"}
            </button>

            {result && (
              <div className="mt-8 rounded-xl border border-white/10 bg-[#080e19] p-5">
                <div className="mb-5 flex items-center gap-3">
                  {mode === "email" ? (
                    <Database className="text-cyan-400" />
                  ) : result.compromised ? (
                    <AlertTriangle className="text-red-400" />
                  ) : (
                    <CheckCircle2 className="text-emerald-400" />
                  )}
                  <h4 className="font-bold text-white">Scan Results</h4>
                </div>

                {mode === "email" ? (
                  <>
                    <p className="mb-4 break-all text-sm text-slate-400">{result.email}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white/5 p-4">
                        <p className="text-xs text-slate-500">Reported records</p>
                        <p className="mt-2 text-2xl font-black text-cyan-400">{result.found?.toLocaleString()}</p>
                      </div>
                      <div className="rounded-xl bg-white/5 p-4">
                        <p className="text-xs text-slate-500">Exposed categories</p>
                        <p className="mt-2 text-2xl font-black text-white">{result.fields?.length ?? 0}</p>
                      </div>
                    </div>
                    {!!result.fields?.length && (
                      <div className="mt-5">
                        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">Reported data categories</p>
                        <div className="flex flex-wrap gap-2">
                          {result.fields.map((field) => (
                            <span key={field} className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-xs text-cyan-200">{field}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {!!result.sources?.length && (
                      <div className="mt-6">
                        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">Reported sources</p>
                        <div className="max-h-72 space-y-2 overflow-y-auto">
                          {result.sources.map((source, index) => (
                            <div key={`${source.name}-${index}`} className="flex justify-between gap-3 rounded-lg bg-white/5 px-4 py-3 text-xs">
                              <span className="text-slate-300">{source.name}</span>
                              <span className="shrink-0 text-slate-500">{source.date || "Date unavailable"}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="mt-5 text-xs leading-5 text-amber-300">
                      Provider-reported metadata only. This does not reveal actual leaked passwords or prove ownership of the email.
                    </p>
                  </>
                ) : (
                  <>
                    <p className={`text-2xl font-black ${result.compromised ? "text-red-400" : "text-emerald-400"}`}>
                      {result.compromised ? "PASSWORD FOUND" : "NO MATCH FOUND"}
                    </p>
                    <p className="mt-3 text-sm text-slate-400">{result.message}</p>
                    <div className="mt-5 rounded-xl bg-white/5 p-4">
                      <p className="text-xs text-slate-500">Known exposure occurrences</p>
                      <p className="mt-2 text-3xl font-black text-white">{result.occurrences?.toLocaleString()}</p>
                    </div>
                    <p className="mt-4 text-xs leading-5 text-slate-500">
                      No match does not guarantee a password is safe. Use a unique password and a password manager.
                    </p>
                  </>
                )}
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#0d1423] p-6">
              <Fingerprint className="mb-4 text-cyan-400" size={25} />
              <h3 className="font-bold text-white">Privacy First</h3>
              <p className="mt-2 text-xs leading-6 text-slate-500">
                Password checks use HIBP range queries. Email checks use LeakCheck's public lookup service.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0d1423] p-6">
              <Eye className="mb-4 text-cyan-400" size={25} />
              <h3 className="font-bold text-white">Security Awareness</h3>
              <p className="mt-2 text-xs leading-6 text-slate-500">
                If exposed, change the password on affected services and enable multi-factor authentication.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0d1423] p-6">
              <Shield className="mb-4 text-cyan-400" size={25} />
              <h3 className="font-bold text-white">Defensive Research</h3>
              <p className="mt-2 text-xs leading-6 text-slate-500">
                BREACHX is designed for authorized security checks and defensive awareness.
              </p>
            </div>
          </aside>
        </div>

        <section className="mx-auto mt-12 max-w-5xl rounded-2xl border border-white/10 bg-[#0d1423] p-6 md:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-400">
                <History size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Scan History</h3>
                <p className="mt-1 text-xs text-slate-500">Saved email scans from PostgreSQL</p>
              </div>
            </div>
            <button
              onClick={loadHistory}
              disabled={historyLoading}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-cyan-300 hover:bg-white/5 disabled:opacity-50"
            >
              <RefreshCw size={15} className={historyLoading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <div className="mb-7 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-xs text-slate-500">Total scans</p>
              <p className="mt-2 text-3xl font-black text-white">{scans.length}</p>
            </div>
            <div className="rounded-xl bg-emerald-400/5 p-4">
              <p className="text-xs text-slate-500">Clean scans</p>
              <p className="mt-2 text-3xl font-black text-emerald-400">{cleanCount}</p>
            </div>
            <div className="rounded-xl bg-red-400/5 p-4">
              <p className="text-xs text-slate-500">Exposed scans</p>
              <p className="mt-2 text-3xl font-black text-red-400">{exposedCount}</p>
            </div>
          </div>

          <div className="mb-5">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search email address..."
                className="w-full rounded-xl border border-white/10 bg-[#080e19] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400"
              />
            </div>
          </div>

          {historyError && (
            <p className="mb-4 rounded-xl bg-red-500/10 p-4 text-sm text-red-300">{historyError}</p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="px-4 py-4">Email</th>
                  <th className="px-4 py-4">Records</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Scan date</th>
                </tr>
              </thead>
              <tbody>
                {historyLoading ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-500">
                      <Loader2 className="mx-auto mb-2 animate-spin" size={22} />
                      Loading scan history...
                    </td>
                  </tr>
                ) : filteredScans.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-500">
                      <XCircle className="mx-auto mb-2" size={22} />
                      No scan records found.
                    </td>
                  </tr>
                ) : (
                  filteredScans.map((item) => (
                    <tr key={item.id} className="border-b border-white/5 transition hover:bg-white/[0.03]">
                      <td className="px-4 py-4 font-medium text-slate-200">{item.email}</td>
                      <td className="px-4 py-4 text-slate-300">{item.breachCount.toLocaleString()}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-bold ${item.status === "FOUND" ? "bg-red-400/10 text-red-400" : "bg-emerald-400/10 text-emerald-400"}`}>
                          {item.status === "FOUND" ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-xs text-slate-600">
            Showing up to 50 recent email scans. Passwords are never stored in scan history.
          </p>
        </section>
      </section>

      <footer className="border-t border-white/10 py-7 text-center text-[10px] tracking-widest text-slate-600">
        BREACHX SECURITY INTELLIGENCE · DEFENSIVE RESEARCH
      </footer>
    </main>
  );
}
