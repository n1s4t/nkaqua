"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { Panel, field, action } from "../Panel";

export default function ResetPassword() {
  const { user, isLoading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== form.get("repeat")) return setMessage("Passwords do not match.");
    setBusy(true);
    try {
      const { auth } = createClient();
      const { error } = await auth.updateUser({ password });
      if (error) return setMessage("Choose a stronger password or request a fresh recovery link.");
      await auth.signOut({ scope: "others" });
      location.replace("/account");
    } catch { setMessage("Check your connection and try again."); }
    finally { setBusy(false); }
  }
  return <Panel title="Choose a new password">
    {isLoading ? <p>Checking your session…</p> : !user ? <Link className="block text-accent" href="/auth/forgot-password">Request a new recovery email</Link> :
      <form className="space-y-4" onSubmit={save}>
        <p className="break-all text-muted">{user.email}</p>
        <label className="block">New password<input name="password" className={field} autoComplete="new-password" type="password" minLength={8} required /></label>
        <label className="block">Confirm password<input name="repeat" className={field} autoComplete="new-password" type="password" minLength={8} required /></label>
        <button disabled={busy} className={action}>Update password</button>
      </form>}
    <p role="status">{message}</p>
  </Panel>;
}
