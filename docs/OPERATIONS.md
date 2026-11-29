# Operations — monitoring, analytics, backup

## Monitoring

What is in place:

- **Probe target**: the site is static, served by the root nginx at `/ArchiveBotanique/`. A probe watches
  `GET /ArchiveBotanique/` (expects `200` and the text "Archive Botanique") and `GET /ArchiveBotanique/js/archive.js`
  (expects `200`): a missing file is the usual way a static site breaks.
- **Local check**: `node tools/jalons.mjs ArchiveBotanique` opens every page in a browser (console errors,
  4xx/5xx resources, mobile width, Lighthouse) and `node tests/e2e.mjs` walks the critical path.

What is not in place, honestly: **no alert reaches the owner yet**, because the site has no public address
(criterion `en-ligne`). At go-live: an external HTTP monitor (Uptime Kuma self-hosted, or an equivalent service)
on the two URLs above, every 5 min, e-mail to the owner after 2 consecutive failures.

## Analytics

- `js/analytics.js` loads Umami from `/u` (same origin). Its site `ID` is empty: nothing is sent until the site
  is created in Umami and its id written there.

## Backup

- The site holds no data: everything is in the git repository (GitHub, private). Restore = clone and serve.
  Visitors' parcels and herbariums live in their own browsers.
