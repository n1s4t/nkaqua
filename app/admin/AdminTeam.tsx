"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Member = { id: string; email: string; owner: boolean };

export default function AdminTeam({
  initialMembers,
}: {
  initialMembers: Member[];
}) {
  const [members, setMembers] = useState(initialMembers);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function change(remove?: Member) {
    const address = remove ? remove.email : email.trim();
    if (
      busy ||
      !address ||
      !window.confirm(
        remove
          ? `Remove admin access for ${address}? Their customer account will stay active.`
          : `Give ${address} permission to add, edit and delete products and photos?`,
      )
    )
      return;

    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await createClient().rpc(
        "admin_team",
        remove
          ? { command: "remove", member_id: remove.id }
          : { command: "add", member_email: address },
      );
      if (error?.code === "P0002") {
        setMessage(
          "No active, verified account found. Ask them to sign up and verify their email first.",
        );
      } else if (error?.code === "23505") {
        setMessage("That account is already an administrator.");
      } else if (error || !Array.isArray(data)) {
        throw new Error();
      } else {
        setMembers(data);
        if (!remove) setEmail("");
        setMessage(
          remove
            ? "Admin access removed."
            : "Admin added. They can now sign in at /admin.",
        );
      }
    } catch {
      setMessage(
        "Could not confirm the change. Reload to check access before trying again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="mb-5 rounded-xl border border-border bg-surface p-4">
      <summary className="cursor-pointer font-semibold text-foreground">
        Manage admins ({members.length})
      </summary>
      <p className="my-3 text-sm text-muted">
        Admins can manage products and photos. Only you can change admin access.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void change();
        }}
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <label className="min-w-0 flex-1 text-sm">
          Verified account email
          <input
            type="email"
            required
            maxLength={254}
            autoComplete="off"
            disabled={busy}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 block h-11 w-full rounded-lg border border-control-border bg-bg-soft px-3 text-base text-foreground"
          />
        </label>
        <button
          disabled={busy}
          className="min-h-11 rounded-lg bg-primary px-4 font-medium text-on-primary disabled:opacity-50"
        >
          Add admin
        </button>
      </form>
      <p role="status" className="my-3 text-sm">
        {busy ? "Updating access…" : message}
      </p>
      <ul>
        {members.map((member) => (
          <li
            key={member.id}
            className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-2"
          >
            <span className="break-all">{member.email}</span>
            {member.owner ? (
              <strong>Owner</strong>
            ) : (
              <button
                disabled={busy}
                aria-label={`Remove admin access for ${member.email}`}
                onClick={() => change(member)}
                className="min-h-11 text-danger underline"
              >
                Remove access
              </button>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
