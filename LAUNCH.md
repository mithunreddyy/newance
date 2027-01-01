# Launching Newance

Use a Next.js server with the Node runtime. Set the same values during build and at runtime, then rebuild. Keep secrets in the host’s project settings or an ignored local .env.local file. Never paste keys in chat, public variables or Git.

## Address and booking

- Point the domain at the deployment. Enable HTTPS and redirect alternate names to the chosen host. Set `SITE_URL` to the HTTPS origin without a path. If absent, the project uses `VERCEL_PROJECT_PRODUCTION_URL` when available. Without either, it omits canonical and preview URLs and leaves the sitemap empty.
- Set `NEXT_PUBLIC_BOOKING_URL` to a public HTTPS event link. Set hours, time zone, call length, buffers, meeting link, calendar sync, cancellations and reminders in the scheduling account. Confirm a booking in a test calendar before publishing.
- For Cal.com counts, set `CAL_WEBHOOK_SECRET` to a unique secret shared with the event’s Booking Created, Booking Cancelled and Booking Rescheduled webhooks at `/api/bookings`. Enable metrics below. Only signed events with ACCEPTED status count as confirmed. Retries can increment counts again. Other schedulers can use the link alone.
- Set `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` to the verification tokens. Verify the domain in each console and submit `/sitemap.xml`.

The home page links to /book. Without a scheduler, the page offers preparation and a request by email when available. The service question links carry only a service slug. A request is never counted as a confirmed booking.

## Search and answers

Check /robots.txt, /sitemap.xml and /llms.txt on the production origin. The service catalogue, price metadata and plain-text guide use src/data/services.ts. Keep the questions in src/data/answers.ts in sync with any change to scope. The FAQ and its structured data use the same answers. Allow access to public pages at the hosting edge and check the search consoles after deployment.

## Email and leads

- `CONTACT_EMAIL` is public. `ENQUIRY_TO` overrides it for private delivery. Use plain email addresses. Set `ENQUIRY_FROM` to a verified sender and `RESEND_API_KEY` to a server-only sending key. Configure the sender DNS in Resend. Leave the key unset to disable sending.
- Apply shared request and body limits at the proxy before enabling delivery. Preserve Host, overwrite forwarded IP headers and allow up to 2,100,000 bytes for the enquiry route. Local throttling is four attempts per ten-minute window per IP and per recipient email per instance. Treat attachments as untrusted. Only JPEG and PNG headers and sizes are checked. The app does not scan for malware or strip image metadata.
- Use a private mailbox filter for subjects beginning with “Newance enquiry”. Reply to the original message. The reference ties it to the visitor’s receipt. Set `ENQUIRY_REMINDER=1` for an internal check after one day, even when already replied to. Verify provider quotas for up to three emails per enquiry. Check delivery failures in Resend. The private desk below is optional.
- Review mailbox permissions, retention, provider policies and approved privacy text before enabling delivery. Test receipt and reply routing with your own addresses.

## Private desk and client access

- Use Node 26 with a private persistent volume on one host. Set `STUDIO_DB` to an absolute SQLite file path outside the project in an existing owner-only directory. Keep it outside web roots and avoid symlinks. Set `STUDIO_DESK_KEY` to a random secret of at least 32 characters. Require HTTPS, protect /desk and /api/leads at the proxy and exclude authorization headers from logs.
- Match references to the inbox. The desk keeps the reference, creation time, queue status, stage and follow-up date. Queue status describes the sending request. Check the provider for delivery. Delete old entries on your retention schedule and cover backups too. Follow-up dates are for manual review.
- Processes using the same database share temporary keyed request counters. On ephemeral or multi-host deployments leave both settings unset and enforce shared limits at the edge. Test volume permissions before enabling email.
- Set `STUDIO_AVAILABILITY` to approved public wording. `CLIENT_PORTAL_URL` links to an existing HTTPS client login. Use a public login address without access tokens. The external workspace handles authentication and files.

## Studio and measurement

- Optional public text settings are `STUDIO_BIO`, `STUDIO_LOCATION` (include time zone), `STUDIO_LINKS` (space-separated HTTPS profile URLs), `WORKING_TERMS` and `PRIVACY_NOTICE`. The last two append approved text to the factual site notes.
- `NEXT_PUBLIC_METRICS=1` enables studio_event entries in host logs. Filter by event name for totals. Browser events are approximate. Browser errors record only a count. Host access logs may retain request metadata. Configure alerts and retention at the host.
- Add approved projects in src/data/work.ts with public preview images. The initial entries are independent studio studies.

## Local checks

Run npm test, npm run typecheck and npm run build. Run `node tests/browser.cjs`, `node tests/apps.cjs`, `node tests/service-work.cjs`, `node tests/studio.cjs` and `node tests/originals.cjs` with Playwright on NODE_PATH against the default production build. For tests/launch.cjs use the following dummy settings in a separate shell without real credentials. The browser test intercepts submissions.

```sh
export SITE_URL=https://studio.example NEXT_PUBLIC_BOOKING_URL=https://calendar.example/newance
export CONTACT_EMAIL=contact@example.org ENQUIRY_FROM=from@example.org RESEND_API_KEY=mock
export NEXT_PUBLIC_METRICS=1 CAL_WEBHOOK_SECRET=mock
npm run build
npm start -- --hostname 127.0.0.1 --port 3381
```

With Playwright available on NODE_PATH, run `node tests/launch.cjs` and `node tests/call.cjs --configured` from another shell. Stop the test server and rebuild without the dummy values before deployment. Run `node tests/call.cjs` against the default build to verify the local fallback.
