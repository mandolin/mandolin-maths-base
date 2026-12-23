/* Mandolin Maths Base — anonymous, page-level aggregate analytics. */
(() => {
  'use strict';
  const base = '/mandolin-maths-base/';
  if (location.protocol !== 'https:' || location.hostname !== 'mandolin.github.io' ||
      location.port !== '' || !location.pathname.startsWith(base)) return;
  const endpoint = 'https://mandolin-maths.goatcounter.com/count';
  if (!/^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.goatcounter\.com\/count$/.test(endpoint)) return;
  if (document.querySelector('script[data-goatcounter]')) return;
  const pageKey = location.pathname.replace(/\/index\.html$/, '/');
  const referrer = () => {
    if (!document.referrer) return '';
    try {
      const u = new URL(document.referrer);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
      return u.origin === location.origin && u.pathname.startsWith(base) ? u.origin + u.pathname.replace(/\/index\.html$/, '/') : u.origin;
    } catch (_) { return ''; }
  };
  window.goatcounter = Object.assign(window.goatcounter || {}, {path: () => pageKey, referrer, no_events: true});
  const tracker = document.createElement('script');
  tracker.async = true;
  tracker.referrerPolicy = 'no-referrer';
  tracker.src = 'https://gc.zgo.at/count.js';
  tracker.dataset.goatcounter = endpoint;
  document.head.appendChild(tracker);
})();
