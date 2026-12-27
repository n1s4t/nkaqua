import Link from "next/link";

export const field = "w-full min-h-12 rounded-xl border border-control-border bg-bg-soft p-3 text-base text-foreground";
export const action = "min-h-12 w-full rounded-xl bg-primary px-4 py-3 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60";
export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mx-auto max-w-lg px-4 py-10 sm:py-20">
    <div className="space-y-5 rounded-3xl border border-border bg-surface p-6 sm:p-9">
      <h1 className="text-3xl font-bold text-foreground">{title}</h1>
      {children}
      <Link className="inline-flex min-h-11 items-center text-accent hover:underline" href="/auth/login">Back to sign in</Link>
    </div>
  </section>;
}
