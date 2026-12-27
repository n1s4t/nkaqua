"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { authMessage, parseConfirmation } from "@/lib/confirmation";
import { action, Panel } from "../Panel";

export default function Confirm() {
  const request = useRef<ReturnType<typeof parseConfirmation>>(null);
  const [state, setState] = useState<"loading" | "ready" | "busy" | "invalid" | "done">("loading");
  const [recovery, setRecovery] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    // Keep the one-time credential out of HTTP URLs, history and persistent storage.
    if (!request.current) request.current = parseConfirmation(location.hash);
    history.replaceState(history.state, "", "/auth/confirm");
    const frame = requestAnimationFrame(() => {
      setRecovery(request.current?.type === "recovery");
      setState(request.current ? "ready" : "invalid");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  async function confirm() {
    if (!request.current || state !== "ready") return;
    setState("busy");
    try {
      const { data, error } = await createClient().auth.verifyOtp(request.current);
      if (error) {
        setMessage(authMessage(error.status, error.code));
        setState(error.status === 429 || !error.status || error.status >= 500 ? "ready" : "invalid");
        return;
      }
      request.current = null;
      if (recovery && data.session) { location.replace("/auth/reset-password"); return; }
      setMessage(data.session ? "Email confirmed. You’re signed in." : "Confirmation received. Check both inboxes if you changed your email.");
      setState("done");
    } catch { setMessage(authMessage()); setState("ready"); }
  }
  return <Panel title={state === "done" ? "Confirmation received" : recovery ? "Reset your password" : "Confirm your email"}>
    {state === "loading" && <p>Checking link…</p>}
    {message && <p role="status">{message}</p>}
    {state === "invalid" && <>
      {!message && <p role="alert">This link is incomplete. Open the original email or request a new link.</p>}
      <Link href={recovery ? "/auth/forgot-password" : "/auth/check-email"} className="block text-accent">Request a new email</Link>
    </>}
    {(state === "ready" || state === "busy") && <>
      <p>Continue only if you requested this email from NK Aqua. This may switch the account on this device.</p>
      <button className={action} disabled={state === "busy"} onClick={confirm}>{state === "busy" ? "Verifying…" : recovery ? "Continue to password reset" : "Confirm email"}</button>
    </>}
    {state === "done" && <Link href="/" className="block text-accent">Continue to NK Aqua</Link>}
  </Panel>;
}
