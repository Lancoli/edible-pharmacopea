# Tests — Archive Botanique

Smoke tests that verify the app structure and basic functionality.

## Running tests

```bash
npm test
```

## Files

- `smoke.mjs`: structure and theme compliance.
- `data.mjs`: scripts parse, catalogue integrity (unique ids, images, prices, care values), `Drawing` output.
- `i18n.mjs`: fr/en dictionaries share the same keys and placeholders; every `data-i18n` key used by a page exists.
- `i18n-runtime.mjs`: `i18n.t` / `pick` / `locale` / `set` (placeholders, missing key, fallback, saved language).
- `route.mjs`: `archiveRoute` set/clear/get write the state into the URL hash.
- `analytics.mjs`: no script without an ID, none under DNT/GPC, same-origin otherwise.
- `lang-switch.mjs`: the FR/EN button label and click.
- `links.mjs`: local `src`/`href` resolve, anchors exist, page basics. `lib.mjs`: shared harness.

## What is tested

- **HTML structure**: Valid DOCTYPE, critical elements present
- **Resources**: CSS, JavaScript, and data files exist and load
- **Theme compliance**: No hardcoded colors (all derived from CSS tokens)
- **Critical features**: Main cabinet view, specimens data, drawing system

## CI integration

These tests run as part of the deployment CI pipeline (`lancer ci`).
