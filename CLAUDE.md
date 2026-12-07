# Archive Botanique — app rules

A shop of cuttings in tubes, presented as a collector's cabinet (see [README.md](README.md)).
Shared rules: [../CLAUDE.md](../CLAUDE.md).

## Own rules

- **The "Botanical Archive" cabinet** in four neons is the identity: keep it.
- **Payment is not wired**: nothing in the interface may suggest that one can pay until it is. Wiring it (payment,
  terms of sale) is the N3 goal (`jalons.json`).
- `*.avant-*` files are backups: never served (excluded from the image), to be archived in `_archive/`.
- **Languages**: code, comments and docs in English, data keys included (`name`, `care`, `drawing`…, per
  [../docs/i18n.md](../docs/i18n.md)). The interface is French: texts live in `i18n/fr.json` and `i18n/en.json`, content data in
  `{ fr, en }` objects read with `i18n.pick()`. The data globals (`window.ARMOIRES`, `SPECIMENS`…) keep their names.
  The storage key `archive-botanique-v1` is kept: visitors' carts and herbariums live under it, and the old French
  keys inside it (`panier`, `herbier`, `qte`…) are still read (soft migration in `archive.js`).

## Check

`node tools/jalons.mjs ArchiveBotanique` · `node tools/design-lint.mjs ArchiveBotanique` · `lancer liens ArchiveBotanique`.
