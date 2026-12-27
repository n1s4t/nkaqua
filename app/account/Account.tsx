"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { authCallback } from "@/lib/confirmation";
import { field, action } from "../auth/Panel";

export default function Account({ email, name }: { email: string; name: string }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    const value = (key: string) => String(values.get(key) || "").trim();
    const { auth } = createClient();
    setBusy(true);
    setNotice("");
    try {
      if (form.id === "sessions") {
        const { error } = await auth.signOut({ scope: "others" });
        if (error) throw error;
        setNotice("Other sessions revoked. Existing access tokens may remain valid until expiry.");
      } else if (form.id === "email") {
        const { error } = await auth.updateUser({ email: value("newEmail") }, { emailRedirectTo: authCallback(process.env.NEXT_PUBLIC_AUTH_ORIGIN) });
        if (error) throw error;
        setNotice("Check your old and new inboxes to complete the change.");
        form.reset();
      } else {
        const { error } = await auth.updateUser({ data: { display_name: value("name") } });
        if (error) throw error;
        setNotice("Profile saved.");
      }
    } catch { setNotice("We couldn’t complete the change. Sign in again and retry."); }
    finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-xl space-y-6 px-5 py-10">
    <h1 className="text-3xl font-bold">Your account</h1>
    <p className="break-all">{email}</p>
    <form id="profile" className="space-y-3" onSubmit={save}>
      <label className="block">Display name<input name="name" className={field} defaultValue={name} autoComplete="name" maxLength={100} /></label>
      <button className={action} disabled={busy}>Save profile</button>
    </form>
    <form id="email" className="space-y-3" onSubmit={save}>
      <label className="block">New email address<input name="newEmail" className={field} type="email" autoComplete="email" required /></label>
      <button className={action} disabled={busy}>Request email change</button>
    </form>
    <Link href="/auth/forgot-password" className="block text-accent">Change password by email</Link>
    <form id="sessions" onSubmit={save}><button disabled={busy} className="min-h-11 text-accent">Sign out other devices</button></form>
    <p role="status">{notice}</p>
  </section>;
}
