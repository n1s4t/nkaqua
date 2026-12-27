"use client";

import { safeReturnPath } from "@/lib/security";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Droplets } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const [confirmationFailed, setConfirmationFailed] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("error") === "confirmation") {
      const frame = requestAnimationFrame(() => {
        setConfirmationFailed(true);
        history.replaceState(history.state, "", "/auth/login");
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

      if (error) {
        toast.error(error.status === 429 ? "Too many attempts. Try again later." : "Sign-in failed. Check your credentials and confirm your email.");
      } else {
        toast.success("Welcome back!");
        router.push(safeReturnPath(new URLSearchParams(window.location.search).get("next")));
        router.refresh();
      }

    } catch { toast.error("Check your connection and try again."); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-[var(--bg)]">

      <div className="w-full max-w-md relative z-10">
        <div className="glass-card rounded-3xl p-8 md:p-10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-[var(--accent)]/20 mb-4">
              <Droplets className="h-7 w-7 text-[var(--accent)]" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Welcome Back</h1>
            <p className="text-muted mt-1">Sign in to your NK Aqua account</p>
          </div>

          {confirmationFailed && <p role="alert" className="mb-4 text-danger">This link could not be confirmed. Open it in the original browser or request a new email below.</p>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-dim" />
              <input
                aria-label="Email address"
                autoComplete="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full pl-12 pr-4 py-3 bg-[var(--input-bg)] border border-control-border rounded-xl text-foreground placeholder-dim focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 transition"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-dim" />
              <input
                aria-label="Password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full pl-12 pr-12 py-3 bg-[var(--input-bg)] border border-control-border rounded-xl text-foreground placeholder-dim focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]/30 transition"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-dim hover:text-muted transition"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary hover:bg-primary-hover text-on-primary font-semibold rounded-xl transition-all glow-button flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>
                Sign In
                <ArrowRight className="h-5 w-5" />
              </>}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm text-accent">
            <Link href="/auth/forgot-password">Forgot password?</Link>
            <Link href="/auth/check-email">Verify email</Link>
          </div>
          <div className="mt-6 text-center">
            <p className="text-muted text-sm">
              Don&apos;t have an account?{" "}
              <Link href="/auth/signup" className="text-[var(--accent)] hover:text-accent-deep transition font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
