// Language button (#lang-switch): French ↔ English; its label names the other language. Needs js/i18n.js.
/* global i18n */
(function () {
  const sync = (b) => {
    const fr = i18n.lang === 'fr';
    b.textContent = fr ? 'EN' : 'FR';
    b.lang = fr ? 'en' : 'fr';
    b.title = fr ? 'Read in English' : 'Lire en français';
  };
  const wire = () => {
    const b = document.getElementById('lang-switch');
    if (!b) return;
    i18n.ready.then(() => sync(b));
    b.addEventListener('click', () => i18n.set(i18n.lang === 'fr' ? 'en' : 'fr').then(() => sync(b)));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire, { once: true });
  else wire();
})();
