# NK Aqua operations

## Local development

Use Node.js 24 and `npm ci`. Set `NEXT_PUBLIC_SUPABASE_URL` and either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in an ignored environment file. These are public client configuration, not administrator credentials. Then run `npm run dev`.

Set `SITE_URL` to the chosen public HTTPS origin. The default is https://nkaqua.vercel.app. It supplies sitemap and product-sharing URLs.

## Administration and database access

Admin users sign in through the normal `/auth/login` page and visit `/admin`. Authorization is enforced by the server and by Supabase row-level security, using membership in `public.store_admins`. A password or browser-storage flag cannot grant access. No users are automatically promoted.

After verifying the owner's existing, confirmed Supabase account, add its UUID to `public.store_admins` using an authorized database session. Do not grant membership based on client-provided user metadata. Remove that membership to revoke access immediately. Never put service-role keys or database credentials in `NEXT_PUBLIC_*` variables.

For a new database, run [the table setup](../supabase-setup.sql), then [the security migration](../supabase/migrations/20261221_secure_store.sql). The old `fix-*.sql` scripts deliberately stop with an error; they must never disable RLS or restore public writes. The security migration preserves products, enables admin-only mutations, creates the products image bucket, and adds an atomic upload quota. The [category correction](../supabase/migrations/20261222_category_label.sql) is safe to rerun.

Uploads require an authenticated admin and same-origin request. They accept at most 3 JPEG/PNG/WebP files, 2 MB per image, and a total request below 3 MB. The server decodes and re-encodes them to WebP, caps pixel count, and stores them in Supabase Storage. The shared database quota permits 20 upload requests per admin per minute. Existing catalog images are preserved.

## Verification

Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npm audit`.

The optional database scripts require `POSTGRES_URL` plus `SUPABASE_CA_FILE`, pointing to the Supabase CA certificate downloaded from the Supabase dashboard. They require certificate and hostname verification. `scripts/verify-database.mjs` checks anonymous/customer denial, admin access and quota enforcement within a rolled-back transaction. Run it before granting real admin membership or adapt its test-user selection to a non-admin account.

`scripts/browser-check.mjs` is an opt-in integration check, not part of normal CI. It uses `TEST_BASE_URL` (default localhost:3100), Microsoft Edge, production-style Supabase configuration, and a server-only service-role key. It creates a disposable test account and image, checks customer/admin authorization and UI behavior, then removes those test resources. Never print or commit these credentials. A failed cleanup must be investigated.

GitHub Actions checks tests, types, lint and production dependency advisories. Vercel builds production from `main`. Web Analytics tracks public pages only; query strings, account, admin and cart pages are excluded by the integration. No Speed Insights plan changes are made.

## Ordering

Checkout prepares a WhatsApp message; it does not submit a payment or automatically accept an order. Prices and availability must be confirmed by the store. Existing guarantee and delivery commitments remain the store owner's responsibility.

## Color theme

The document root uses `data-theme="light"` or `data-theme="dark"`. Theme colors are defined in `app/globals.css`. Use the semantic background, foreground, accent, primary-action, status and category tokens for new UI. Use `text-on-primary` on solid primary actions.

The navigation sun/moon button switches between light and dark. The adjacent monitor button restores the system preference. The site follows the system by default and saves explicit choices under `nkaqua-theme` in localStorage. A static first-paint script applies the preference before hydration. The browser's native View Transition API animates user-initiated changes for 600 ms. Reduced-motion settings and unsupported browsers switch immediately. The native theme animation is the only page-wide animation. The removed Framer Motion dependency is no longer required.

Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build` before changing the palette or transition. Theme tests check persistence resolution and contrast for semantic colors. Verify image overlays and dynamic content manually as well as with an automated accessibility scanner.

## Catalog layout

Category labels are presentation-only. Keep the current Supabase values and existing query-string slugs when editing labels. Public catalog queries select the fields used by cards and page through 24 products at a time, without counting the entire table. Search and ordering run on the database. The homepage shows eight recent products and does not automatically rotate images. Product data remains live rather than being cached across requests.
