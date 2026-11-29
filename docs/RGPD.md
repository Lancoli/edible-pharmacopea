# GDPR — personal data

Archive Botanique is a static prototype: no account, no payment, no e-mail sent, no server of its own.
Visitor page: [`confidentialite.html`](../confidentialite.html) (linked from the footer).

| Data | Where | Why | Kept |
|---|---|---|---|
| Parcel, herbarium, sap, open cabinet, neons, reminders (`archive-botanique-v1`) | browser `localStorage`, never sent | the visitor's own game and parcel | until the visitor clears the site data |
| Language choice (`lang`) | browser `localStorage`, never sent | remember fr / en | same |
| Order form (name, e-mail, address) and reminder e-mail | nowhere: the submit handler only seals the demo parcel | prototype checkout | not kept |
| Anonymous visit statistics | self-hosted Umami (`js/analytics.js`, served at `/u`) | know which views are used | as long as the Umami database |
| "Dire à Claude" feedback | Supabase (`retours/`) | the owner's notes on his own site | only in a browser the owner activated, never for a visitor |
| Server logs (IP, requested address) | nginx | operation and security | server log rotation |

- **Umami**: no cookie, nothing stored in the browser; Do Not Track and Global Privacy Control are honoured.
  While the site id in `js/analytics.js` is empty, nothing is sent at all.
- **Consent**: nothing personal is collected, so no banner.
- **Erasure**: everything a visitor creates lives in their browser; clearing the site data erases it. Any
  request: the contact page (`../Lancoli/contact.html`).
- **Third parties**: no font, script or image from another domain (the fonts are self-hosted in `assets/fonts/`).

## For the owner, before payment is wired (N3 goal)

Once orders are real, this table changes: name, address and e-mail will be sent and kept. Then add the data
controller's legal identity, the retention period of orders (accounting), the payment processor as recipient,
and the legal notice / terms of sale. None of this is written here because none of it exists yet.
