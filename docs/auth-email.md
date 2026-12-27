# NK Aqua account email rollout

The public destination is https://nkaqua.vercel.app. The preview requires Vercel authentication. Never paste a real link, OTP, SMTP password or project secret into issues, logs or chat.

## Rollout order

1. In Supabase Authentication → URL Configuration, review and save the previous settings. Set Site URL to `https://nkaqua.vercel.app` without a trailing slash. Allow the exact URLs `https://nkaqua.vercel.app/auth/callback` and `https://nkaqua.vercel.app/auth/callback?next=/auth/reset-password`. Keep any other verified integrations. Use separate local and staging projects for localhost and test domains. Keep Confirm email and Secure email change enabled.
2. Set Vercel NEXT_PUBLIC_AUTH_ORIGIN to the same public origin for production and preview. Redeploy to pick up build-time settings. Development may use http://localhost:3000 with a dedicated local Supabase instance. When unset, the code relies on the Supabase project Site URL. Keep the PKCE callback for existing code links. PKCE requires the initiating browser's verifier cookie. A signup on a protected preview cannot share that cookie with production.
3. Deploy the new routes to production before activating these templates. Check /auth/confirm, /auth/check-email, /auth/forgot-password and /auth/reset-password without signing into Vercel. Do not use preview links for customer email.
4. In Supabase Authentication → Email Templates, back up the current HTML and subjects. Copy the contents from supabase/templates as follows. Preserve the Go template variables, fragment separator and HTML-escaped ampersand.

| Dashboard template | File | Subject |
| --- | --- | --- |
| Confirm signup | confirmation.html | Confirm your NK Aqua email |
| Reset password | recovery.html | Reset your NK Aqua password |
| Change email | email_change.html | Confirm your NK Aqua email change |
| Password changed notification, if enabled | password_changed.html | Your NK Aqua password changed |

The other files are drafts for future event integrations. They are never automatically sent. Use email OTP length 6 if supported and retain provider rate limits. The 60-second button countdown is only a UI convenience. Test the actual signup and verification rate limits in staging. Disable link tracking and rewriting. The URL fragment is read on the customer device and removed from browser history. A click on the page triggers Supabase verification. The code in the signup email is an alternative to the link. A used or expired code requires a fresh request. Signing in and profile changes never grant admin access.

## Sending without a custom domain

The free Vercel hostname can host the app and confirmation pages. It cannot be used as a sender domain you control. Supabase built-in SMTP is for team testing. For customer delivery, use an existing mailbox only if the SMTP provider verifies it and explicitly permits transactional sending from it. Verify acceptance, deliverability, sending limits and any sender rewriting before launch. Never spoof an @vercel.app address. Leave customer sending disabled if no provider is approved.

With a domain, select Mailtrap Email Sending → Sending Domains → Transactional Stream → SMTP. Use the provider's live sending credentials, not the sandbox. Enter its exact server, STARTTLS port, username and password in Supabase Authentication → SMTP Settings. Set the sender to NK Aqua and the verified mailbox. Keep SMTP credentials out of the app. Publish the exact SPF, DKIM and return-path records generated for your domain. Merge into any existing SPF policy, avoid duplicate records, and roll out DMARC after alignment checks. Verify the domain and test a controlled mailbox before enabling customer delivery.

## Acceptance and rollback

Test with an authorized staging mailbox. Check desktop signup and mobile confirmation, the alternative code, resends, expired and reused links, recovery, both email-change inboxes and sign-out on other devices. Check that email links omit localhost and preview hosts. Confirm authorization independently of user metadata. If links fail, restore the saved templates before reverting the application. Keep the new routes available until old links expire. No schema change is required for these routes.

## Temporary Brevo option

If the provider accepts the existing mailbox, verify the address under Brevo Senders and confirm transactional sending is enabled. A free mailbox may appear as a provider-rewritten sender. Use the display name NK Aqua. Under SMTP & API, generate a dedicated SMTP key. Enter smtp-relay.brevo.com, the STARTTLS port shown by Brevo (usually 587), SMTP login and SMTP key in Supabase's custom SMTP panel. Use the verified sender and disable tracking for account mail. Test with a controlled recipient before opening registration. Set rate limits below the smaller of the provider and Supabase quotas. Never put SMTP credentials in Vercel public variables or the repository.

Free-plan comparison at review time: Brevo 300 sends per day, Mailjet 200 per day, Mailtrap 150 per day and 4,000 per month, Resend 100 per day. Verify current terms and account approval before connecting. No third-party address validation service is necessary. Supabase verifies mailbox possession.

## Automated Brevo configuration for the store owner

The dashboard method above requires no Supabase management token. Alternatively, run the following from a trusted local checkout with Node 24. Do not use a public build, a shared shell or a CI log for setup. Store NK_SENDER_EMAIL, BREVO_SMTP_LOGIN, BREVO_SMTP_KEY and SUPABASE_ACCESS_TOKEN in a private environment file outside the repository. Use a temporary token limited to reading and updating Auth configuration for the NK Aqua project. Do not use a service-role key. Keep a private copy of the current SMTP and Auth configuration for rollback.

```sh
node --test scripts/configure-brevo.test.mjs
node --env-file=../nk-mail.env scripts/configure-brevo.mjs
node --env-file=../nk-mail.env scripts/configure-brevo.mjs --apply
```

The default dry run checks the project configuration. The second mode changes only SMTP and leaves the existing templates in place. Confirm the existing links work before sending to customers. If another custom relay is present, the script stops unless NK_REPLACE_SMTP=1 is set. The script will also stop if a Send Email hook is active. Once the public routes are deployed, add --branded to both configuration commands to activate the NK Aqua templates. Check the public pages manually too. Verify an actual test signup, resend and reset before rollout. Revoke the management token after use. To roll back, restore previous SMTP and templates from the dashboard and revoke the unused Brevo key.
