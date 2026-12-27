// Run locally with an environment file outside the repository. Never bundle this module.
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const endpoint = "https://api.supabase.com/v1/projects/fzjjadnhdbctyhbrsmme/config/auth";
const site = "https://nkaqua.vercel.app";
const templates = {
  confirmation: "Confirm your NK Aqua email",
  recovery: "Reset your NK Aqua password",
  email_change: "Confirm your NK Aqua email change",
};
const email = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;

export async function configure(env, { apply = false, branded = false } = {}, request = fetch) {
  const from = env.NK_SENDER_EMAIL?.trim();
  const login = env.BREVO_SMTP_LOGIN?.trim();
  const key = env.BREVO_SMTP_KEY?.trim();
  const token = env.SUPABASE_ACCESS_TOKEN?.trim();
  if (!from || !email.test(from) || /@(?:.+\.)?vercel\.app$/i.test(from)) throw Error("Use an existing verified sender mailbox.");
  if (!login || !key || !token || [login,key,token].some(s => /[\r\n]/.test(s))) throw Error("Missing or invalid SMTP login, SMTP key or Supabase management token.");
  const options = { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000) };
  const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
  async function getConfig() {
    const res = await request(endpoint, { ...options, headers });
    if (!res.ok) throw Error("Cannot read NK Aqua Auth configuration. Check management token permissions.");
    return res.json();
  }
  const before = await getConfig();
  if (before.hook_send_email_enabled) throw Error("An existing Send Email hook overrides SMTP. Review it first.");
  if (before.mailer_autoconfirm !== false) throw Error("Enable email confirmation in Supabase before proceeding.");
  if (before.smtp_host && before.smtp_host !== "smtp-relay.brevo.com" && env.NK_REPLACE_SMTP !== "1") {
    throw Error("An SMTP provider is already configured. Save its settings and set NK_REPLACE_SMTP=1 to replace it.");
  }

  const patch = {
    smtp_host: "smtp-relay.brevo.com", smtp_port: "587",
    smtp_user: login, smtp_pass: key, smtp_sender_name: "NK Aqua", smtp_admin_email: from,
  };
  if (branded) {
    for (const route of ["confirm", "check-email", "reset-password", "forgot-password"]) {
      const res = await request(site + "/auth/" + route, options);
      if (res.status !== 200 || !res.headers.get("content-type")?.includes("text/html") ||
          !(await res.text()).includes("NK Aqua")) throw Error("Deploy and check /auth/" + route + " before activating branded links.");
    }
    patch.site_url = site;
    const allowed = new Set((before.uri_allow_list || "").split(",").map(x => x.trim()).filter(Boolean));
    allowed.add(site + "/auth/callback");
    allowed.add(site + "/auth/callback?next=/auth/reset-password");
    patch.uri_allow_list = [...allowed].join(",");
    for (const [kind, subject] of Object.entries(templates)) {
      const html = await readFile(new URL("../supabase/templates/" + kind + ".html", import.meta.url), "utf8");
      if (!html.includes("{{ .SiteURL }}/auth/confirm#") || !html.includes("{{ .TokenHash }}") ||
          (kind === "confirmation" && !html.includes("{{ .Token }}"))) throw Error("Missing verification fields in " + kind);
      patch["mailer_subjects_" + kind] = subject;
      patch["mailer_templates_" + kind + "_content"] = html;
    }
  } else if (before.site_url?.replace(/\/$/, "") !== site) {
    throw Error("Check Supabase Site URL. Expected " + site + " before sending customer email.");
  }
  if (!apply) return "Dry run passed. No changes made. SMTP credentials have not been tested.";
  const result = await request(endpoint, { ...options, method: "PATCH", headers, body: JSON.stringify(patch) });
  if (!result.ok) throw Error("Supabase rejected the update. Inspect Auth settings before retrying.");
  const after = await getConfig();
  for (const field of Object.keys(patch)) {
    if (field !== "smtp_pass" && after[field] !== patch[field]) throw Error("Check saved field " + field + " in Supabase before retrying.");
  }
  return "Brevo settings saved. Verify delivery with an authorized test mailbox.";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(await configure(process.env, { apply: process.argv.includes("--apply"), branded: process.argv.includes("--branded") }));
  } catch (error) {
    // Avoid printing provider response bodies, authorization headers or request data.
    console.error(error?.constructor === Error ? error.message : "Configuration check failed. Review network access and saved Auth settings.");
    process.exitCode = 1;
  }
}
