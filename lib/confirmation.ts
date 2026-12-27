export function authCallback(origin: string | undefined) {
  if (!origin) return undefined;
  const url = new URL(origin);
  if (url.username || url.password || url.pathname !== "/" || url.search || url.hash ||
      (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) {
    throw new Error("Invalid authentication origin");
  }
  return url.origin + "/auth/callback";
}

export function parseConfirmation(fragment: string) {
  const params = new URLSearchParams(fragment.replace(/^#/, ""));
  const type = params.get("type");
  const token_hash = params.get("token_hash");
  if (type !== "email" && type !== "recovery" && type !== "email_change") return null;
  if (!token_hash || !/^[a-zA-Z0-9_-]{20,256}$/.test(token_hash)) return null;
  return { type, token_hash } as const;
}

export function authMessage(status?: number, code?: string) {
  if (status === 429) return "Too many attempts. Please wait before trying again.";
  if (!status || status >= 500) return "We couldn’t reach the account service. Please try again.";
  if (code === "otp_expired") return "This code or link has expired or was already used. Try signing in or request a new one.";
  return "We couldn’t confirm this request. Check your details or request a new email.";
}
