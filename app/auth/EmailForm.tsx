"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { authCallback, authMessage } from "@/lib/confirmation";
import { action, field, Panel } from "./Panel";

export default function EmailForm({ recovery = false }: { recovery?: boolean }) {
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (recovery) return;
    const frame = requestAnimationFrame(() => {
      try {
        const pending = sessionStorage.getItem("nk-pending");
        if (pending) {
          sessionStorage.removeItem("nk-pending");
          const { address, time } = JSON.parse(pending);
          if (Date.now() - time < 600000) {
            setEmail(address);
            setWait(Math.max(0, 60 - Math.floor((Date.now() - time) / 1000)));
          }
        }
      } catch { /* The email can also be entered manually. */ }
    });
    return () => cancelAnimationFrame(frame);
  }, [recovery]);
  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const verify = String(form.get("code") || "").trim();
    if (!verify && wait) return;
    setBusy(true);
    setMessage("");
    try {
      const { auth } = createClient();
      const address = email.trim();
      if (verify) {
        const { data, error } = await auth.verifyOtp({ email: address, token: verify, type: "email" });
        if (error || !data.session) setMessage(authMessage(error?.status, error?.code));
        else location.replace("/account");
        return;
      }
      const redirect = authCallback(process.env.NEXT_PUBLIC_AUTH_ORIGIN);
      const { error } = recovery
        ? await auth.resetPasswordForEmail(address, { redirectTo: redirect && redirect + "?next=/auth/reset-password" })
        : await auth.resend({ type: "signup", email: address, options: { emailRedirectTo: redirect } });
      if (error && (error.status === 429 || !error.status || error.status >= 500)) {
        setMessage(authMessage(error.status));
        if (error.status === 429) setWait(60);
      } else {
        setMessage("If this address is eligible, check your inbox and spam folder for a new email.");
        setWait(60);
      }
    } catch { setMessage(authMessage()); } finally { setBusy(false); }
  }
  return <Panel title={recovery ? "Forgot your password?" : "Check your email"}>
    <p className="text-muted">{recovery ? "Enter the address you used for NK Aqua." : "Open the confirmation email. If it contains a code, you can enter it here instead."}</p>
    <form onSubmit={submit} className="space-y-4">
      <label className="block">Email address<input className={field} value={email} onChange={e => setEmail(e.target.value)} type="email" autoComplete="email" required /></label>
      {!recovery && <label className="block">Email code (optional)<input name="code" className={field} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}" maxLength={10} placeholder="Code from your email" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))} /></label>}
      <button className={action} disabled={busy || (!code && wait > 0)}>
        {busy ? "Please wait…" : code ? "Verify code" : wait ? `Resend in ${wait}s` : recovery ? "Send reset link" : "Resend confirmation"}
      </button>
    </form>
    <p role="status" className="text-muted">{message}</p>
  </Panel>;
}
