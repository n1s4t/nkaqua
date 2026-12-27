import test from "node:test";
import assert from "node:assert/strict";
import { configure } from "./configure-brevo.mjs";

const env = { NK_SENDER_EMAIL:"sender@example.org", BREVO_SMTP_LOGIN:"test", BREVO_SMTP_KEY:"test-key", SUPABASE_ACCESS_TOKEN:"test-token" };
function mock(status = 200, overrides = {}) {
  const config = {site_url:"https://nkaqua.vercel.app", mailer_autoconfirm:false, uri_allow_list:"https://example.org/other", ...overrides};
  const writes = [];
  async function request(url, init) {
    assert.equal(init.redirect, "error");
    if (url.startsWith("https://nkaqua.vercel.app/")) {
      assert.equal(init.headers, undefined);
      return new Response("NK Aqua", {status, headers:{"content-type":"text/html"}});
    }
    assert.equal(new URL(url).host, "api.supabase.com");
    if (init.method === "PATCH") {
      writes.push(JSON.parse(init.body));
      Object.assign(config, writes[0]);
    }
    return Response.json(config);
  }
  return { request, writes };
}
test("dry run and missing credentials cannot change the mailer", async () => {
  const m = mock();
  await configure(env, {}, m.request);
  await assert.rejects(configure({}, {apply:true}, m.request));
  assert.equal(m.writes.length, 0);
});
test("sender replacement leaves authentication and links intact", async () => {
  const m = mock();
  await configure(env, {apply:true}, m.request);
  assert.equal(m.writes[0].smtp_host, "smtp-relay.brevo.com");
  assert.ok(Object.keys(m.writes[0]).every(key => key.startsWith("smtp_")));
});
test("blocked routes, wrong origin and incompatible auth settings prevent updates", async () => {
  for (const m of [mock(404), mock(401), mock(200,{hook_send_email_enabled:true}), mock(200,{mailer_autoconfirm:true})]) {
    await assert.rejects(configure(env,{apply:true,branded:true},m.request));
    assert.equal(m.writes.length,0);
  }
  const m = mock(200,{site_url:"http://localhost:3000"});
  await assert.rejects(configure(env,{apply:true},m.request));
  assert.equal(m.writes.length,0);
});
test("branded confirmation retains existing redirect URLs and one-time code", async () => {
  const m = mock();
  await configure(env,{apply:true,branded:true},m.request);
  assert.match(m.writes[0].mailer_templates_confirmation_content,/\{\{ .Token \}\}/);
  assert.match(m.writes[0].uri_allow_list,/example.org\/other/);
});
