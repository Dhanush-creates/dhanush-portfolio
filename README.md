# Dhanush S · Portfolio

The new project lives entirely in this folder. The earlier site and source portrait remain in the parent directory. Keep that directory out of deployment.

## Preview and build

Open [offline/index.html](offline/index.html) directly, keeping its assets folder and other files beside it. For the normal production build, use Node 24 and npm.

```sh
npm ci
npm run build
npm run preview -- --port 4173 --strictPort
```

Open [the portfolio](http://localhost:4173) or [the editor](http://localhost:4173/#/admin). Use npm run dev for editing. Run npm run offline to regenerate the separate double-click preview. Use the HTTP version for authentication, email and analytics. Run npm test with the preview server running and Chrome installed after building both outputs. Run npm run test:db to exercise the SQL with simulated Supabase users in local PostgreSQL.

## Content

Edit src/content.js until the first database publication. After that the single published site row takes precedence. Keep a separate backup of the published JSON before large edits. Publishing replaces the whole document and checks the version. Changes in the editor are kept in memory until publication. If Supabase is unreachable the original bundled content remains visible. Rebuild the bundled copy when removing information. All site content and uploaded assets are public, even before a linked upload is published. Remove obsolete files in Supabase Storage separately.

The intentionally omitted items include phone and WhatsApp, school scores, unpublished paper files, the PayPal résumé, missing repository URLs and unprovided certificates. The patent PDF is the original journal excerpt and includes college contact details. Use the editor to add PDF résumés titled Software Engineering, AI/ML and Research. Each will then have an embedded preview and download action. Add public certificates from the certificates section. The profile statistics are editable separately from education.

## Owner setup

1. In a dedicated Supabase project, enable Google OAuth and TOTP verification. Disable unrelated sign-in providers. Configure the Google OAuth client to return to the Supabase callback URL. Set the site URL and allowed redirect URLs to the exact site root including the trailing slash. Add http://localhost:4173/ for local testing. See [Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google) and [authenticator enrollment](https://supabase.com/docs/guides/auth/auth-mfa/totp).
2. Check the owner address in supabase.sql before first use. It defaults to the supplied Gmail address. Run the SQL once in the dedicated project. Access checks require a verified Google identity for this email plus a second factor. Do not put any service-role key or Google secret in frontend files. Enable two-step verification on the Google account as well. Manage lost factor recovery in Supabase.
3. Copy .env.example to .env.local and fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY with the public URL and publishable or anon key. Rebuild. Visit /#/admin, sign in with the owner Google account, scan the first-time QR with an authenticator and enter its code. Test saving and read the result from a signed-out browser. The local database tests use mock identities and cannot verify your live provider.
4. In EmailJS, connect Gmail and create a template with a fixed recipient of dhanush.cseiot@gmail.com. Use {{reply_to}} as Reply-To and include {{from_name}}, {{subject}}, and {{message}} in the template. Add the public, service and template values to the three VITE_EMAILJS variables. Restrict origins and configure provider abuse limits. Test delivery from the real domain. Until then the form opens a local draft. The form uses a honeypot and client throttle. The dashboard counts successful submissions, without storing messages.
5. Public GitHub repositories and recent public activity refresh on page load and depend on GitHub availability and rate limits. Under Projects select an existing entry and its repository or import a public repo. Review details before publishing. Use the repo name alone. The optional yearly contribution chart uses api/contributions.js on Vercel. Provide GITHUB_TOKEN only as a server environment variable with public read access only. Never prefix it with VITE_. Recent activity is independent of the token.
6. Analytics are opt-in via the footer. Counts include page loads, approximate daily unique browsers using a local date flag, projects, résumé downloads, successful contact sends, link clicks, device size and Vercel country headers where available. No raw IP or message content is stored by this code. Respect browser DNT and GPC. Counts are directional and can be affected by visitors clearing storage or sending synthetic events. The owner sees daily totals in Analytics. Use service quotas and abuse controls before scaling.

## Deploy

Import just this directory to Vercel as a Vite project, with npm run build and dist as output. Add environment values in project settings. Check Google redirects after assigning the final URL. Only the two server functions use the Vercel runtime. Netlify and GitHub Pages can serve dist with relative assets and hash navigation, without the country and contribution functions. Never upload .env.local, private documents or node_modules. The offline preview is separate from dist. No external accounts or deployments are provisioned by this repository.


## GitHub Pages

[Live site](https://dhanush-creates.github.io/dhanush-portfolio/) uses the compiled docs directory on main. After source changes, run `npm run pages`, commit the updated docs directory alongside your source changes, and push to main. GitHub Pages publishes that build. Only include public frontend configuration. Country analytics and the server-side GitHub calendar require a separate server host.
