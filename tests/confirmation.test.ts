import { test } from "node:test";
import assert from "node:assert/strict";
import { authCallback, authMessage, parseConfirmation } from "../lib/confirmation";

test("redirects use configured origins and never infer a preview host", () => {
  assert.equal(authCallback(undefined), undefined);
  assert.equal(authCallback("https://example.org/"), "https://example.org/auth/callback");
  for (const s of ["http://example.org", "https://user@example.org", "https://example.org/?next=evil", "//example.org"]) assert.throws(() => authCallback(s));
});

test("email links accept only known purposes and ignore arbitrary destinations", () => {
  const token_hash = "a".repeat(64);
  for (const type of ["email", "recovery", "email_change"]) {
    assert.deepEqual(parseConfirmation(`#token_hash=${token_hash}&type=${type}&next=https://example.org`), { token_hash, type });
  }
  assert.equal(parseConfirmation("#type=email&token_hash=short"), null);
  assert.equal(parseConfirmation("#type=invite&token_hash=" + token_hash), null);
  assert.equal(parseConfirmation(""), null);
});

test("confirmation errors handle rate limits, expiry and server failures without echoing provider text", () => {
  assert.match(authMessage(429), /wait/);
  assert.match(authMessage(403, "otp_expired"), /expired/);
  assert.match(authMessage(503), /reach/);
  assert.doesNotMatch(authMessage(400, "user_not_found"), /user_not_found/);
});
