import React, { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Mail,
  Users,
  X,
  Zap,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isDemo?: boolean;
}

interface LandingAuthProps {
  onAuthenticated: (user: AuthUser) => void;
}

async function hashPassword(password: string, email: string): Promise<string> {
  const data = new TextEncoder().encode(`${email.trim().toLowerCase()}:${password}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function LandingAuth({ onAuthenticated }: LandingAuthProps) {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    setLoading(true);
    try {
      const hashed = await hashPassword(password, cleanEmail);
      const rawAccounts = localStorage.getItem("scoutindia_accounts");
      const accounts: Record<string, { name: string; password: string }> = rawAccounts
        ? JSON.parse(rawAccounts)
        : {};

      if (mode === "signup") {
        const cleanName = name.trim() || cleanEmail.split("@")[0].replace(/[._]/g, " ");

        if (supabase) {
          const { data: existingUser } = await supabase
            .from("users")
            .select("email")
            .eq("email", cleanEmail)
            .maybeSingle();

          if (existingUser) {
            setError("An account with this email already exists. Please Log In.");
            return;
          }

          const { error: insertErr } = await supabase.from("users").insert({
            email: cleanEmail,
            name: cleanName,
            password_hash: hashed,
            last_login: new Date().toISOString(),
          });

          if (insertErr) {
            setError(insertErr.message || "Could not create account.");
            return;
          }
        } else if (accounts[cleanEmail]) {
          setError("An account with this email already exists. Please Log In.");
          return;
        }

        accounts[cleanEmail] = { name: cleanName, password };
        localStorage.setItem("scoutindia_accounts", JSON.stringify(accounts));

        const userObj: AuthUser = { id: cleanEmail, name: cleanName, email: cleanEmail };
        localStorage.setItem("scoutindia_user", JSON.stringify(userObj));
        onAuthenticated(userObj);
      } else {
        if (supabase) {
          const { data: dbUser } = await supabase
            .from("users")
            .select("email, name, password_hash")
            .eq("email", cleanEmail)
            .maybeSingle();

          if (dbUser) {
            if (dbUser.password_hash !== hashed) {
              setError("Incorrect password. Please try again.");
              return;
            }

            await supabase
              .from("users")
              .update({ last_login: new Date().toISOString() })
              .eq("email", cleanEmail);

            const userObj: AuthUser = { id: cleanEmail, name: dbUser.name, email: cleanEmail };
            localStorage.setItem("scoutindia_user", JSON.stringify(userObj));
            onAuthenticated(userObj);
            return;
          }
        }

        // Fallback to localStorage if not found in Supabase
        const existing = accounts[cleanEmail];
        if (!existing) {
          setError("No account found with this email. Please Sign Up first.");
          return;
        }
        if (existing.password !== password) {
          setError("Incorrect password. Please try again.");
          return;
        }

        const userObj: AuthUser = { id: cleanEmail, name: existing.name, email: cleanEmail };
        localStorage.setItem("scoutindia_user", JSON.stringify(userObj));
        onAuthenticated(userObj);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestDemo = () => {
    const guestUser: AuthUser = {
      id: "demo-guest",
      name: "Arjun Sharma",
      email: "arjun.sharma@example.com",
      isDemo: true,
    };
    localStorage.setItem("scoutindia_user", JSON.stringify(guestUser));
    onAuthenticated(guestUser);
  };

  return (
    <div className="landing-shell min-h-screen bg-[#09090B] text-zinc-50 flex flex-col justify-between selection:bg-indigo-500/30">
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090B]/80 backdrop-blur-md pl-6 pr-28 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
              S
            </div>
            <span className="font-bold text-base tracking-tight text-white">ScoutIndia AI</span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setError("");
                setMode("login");
                setAuthModalOpen(true);
              }}
              className="text-zinc-300 hover:text-white hover:bg-zinc-800/70 text-xs font-medium"
            >
              Log In
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setError("");
                setMode("signup");
                setAuthModalOpen(true);
              }}
              className="bg-white text-zinc-950 hover:bg-zinc-200 rounded-lg text-xs font-semibold px-4"
            >
              Sign Up Free
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto w-full px-6 py-16 text-center space-y-12">
        <div className="space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            Built for Indian Startup Recruiting • 43 Curated Founders
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
            Warm-grade cold emails to{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
              India’s top founders.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto">
            Upload your CV. Our matching engine ranks founders across Bengaluru, Hyderabad, and
            NCR by shared stack, sector, and alumni network—then drafts grounded emails you can
            review and test-send in seconds.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Button
              size="lg"
              onClick={handleGuestDemo}
              className="bg-indigo-600 hover:bg-indigo-500 !text-white rounded-xl px-6 h-12 text-sm font-semibold shadow-lg shadow-indigo-600/25"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Launch Instant Workspace Demo
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                setError("");
                setMode("signup");
                setAuthModalOpen(true);
              }}
              className="border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-200 rounded-xl px-6 h-12 text-sm font-medium"
            >
              Create Account <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Live Product Preview Mockup */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-6 shadow-2xl text-left space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-xs font-mono text-zinc-500">
                scoutindia.ai/people — Affinity Ranking Engine
              </span>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[11px]">
              <ShieldCheck className="w-3 h-3 mr-1" /> Sandbox Mode
            </Badge>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                rank: "#1",
                name: "Pratyush Kumar",
                role: "Co-founder @ Sarvam AI",
                stage: "Series A ($41M)",
                score: "96% Match",
                reasons: ["Shared alumni network (IIT Bombay)", "Stack: Python, LLMs, AI Agents"],
              },
              {
                rank: "#2",
                name: "Soham Ganatra",
                role: "Co-founder & CEO @ Composio",
                stage: "Seed (YC S24)",
                score: "93% Match",
                reasons: ["Stack: TypeScript, Next.js, AI Agents", "Sector: AI Developer Tools"],
              },
            ].map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-500">{item.rank}</span>
                    <span className="font-semibold text-sm text-white">{item.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                    {item.score}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-zinc-500" />
                  {item.role} • {item.stage}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.reasons.map((r) => (
                    <span
                      key={r}
                      className="text-[11px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-md"
                    >
                      ✦ {r}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 text-left">
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5 space-y-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Multi-Signal Founder Ranking</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Combines TF-IDF cosine similarity with explicit boosts for shared colleges, past
              companies, and tech stack.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5 space-y-2">
            <Mail className="w-5 h-5 text-violet-400" />
            <h3 className="text-sm font-semibold text-white">Zero-Hallucination Drafts</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Every cold email anchors on a verified startup product hook and your actual resume
              proof-of-work.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5 space-y-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Live DNS MX & Test SMTP</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Verifies corporate mail records and delivers safe test previews via Ethereal without
              spamming real founders.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-zinc-800/80 py-5 px-6 text-center text-xs text-zinc-500">
        ScoutIndia AI • Built for Proofr Founding Full-Stack Tech. Internship • ₹0 / Zero LLM API Keys
      </footer>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex gap-1 bg-zinc-900 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("signup");
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                    mode === "signup" ? "bg-indigo-600 !text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("login");
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                    mode === "login" ? "bg-indigo-600 !text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Log In
                </button>
              </div>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white">
                {mode === "signup" ? "Create your free workspace" : "Sign in to ScoutIndia AI"}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Your profile, school details, and pipeline cards are saved privately per email.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "signup" && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-300">Full Name</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Gowthami Kanchi"
                    className="bg-zinc-900 border-zinc-800 text-white"
                    required
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="bg-zinc-900 border-zinc-800 text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-zinc-900 border-zinc-800 text-white"
                  required
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 !text-white rounded-xl h-10 font-semibold"
              >
                {loading
                  ? mode === "signup"
                    ? "Creating Account..."
                    : "Signing In..."
                  : mode === "signup"
                  ? "Create Account & Enter"
                  : "Log In"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}