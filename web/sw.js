// Service worker: lets the app open and read saved texts without a connection.
//
//  - The app itself (page, styles, scripts, icons): the saved copy at once, refreshed in the
//    background, so the app opens without waiting on the network (on localhost, network first,
//    so changes show at once). At install only what the start page needs is saved (CORE_FILES);
//    the rest of SHELL_FILES is saved in the background once the app is open (see warm()).
//  - Texts (data/…): saved as they're read, and by "Save for offline" (web/js/offline.js),
//    in the DATA cache. Served from there at once, refreshed in the background when online.
//  - Lives of the saints (lives/…): like the texts, saved as they're read.
//  - Site settings (data/config.json, data/available.json): network first.
const SHELL = 'shell-v64';
const DATA = 'data-v1'; // keep in step with web/js/offline.js

const SHELL_FILES = [
  './',
  'index.html',
  'style.css',
  'i18n.js',
  'manifest.webmanifest',
  'icons/favicon-64.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'icons/flags/us.png',
  'icons/flags/de.png',
  'icons/flags/qc.png',
  'icons/flags/mx.png',
  'icons/flags/br.png',
  'icons/flags/va.png',
  'js/main.js',
  'js/util.js',
  'js/state.js',
  'js/theme.js',
  'js/data.js',
  'js/calendar.js',
  'js/controls.js',
  'js/text.js',
  'js/outline.js',
  'js/search.js',
  'js/offline.js',
  'js/settings.js',
  'js/tip.js',
  'js/lastread.js',
  'js/chant.js',
  'js/sacristan.js',
  'js/typography.js',
  'js/report.js',
  'js/wheel.js',
  'js/feasts.js',
  'js/packed.js',
  'js/ordoprint.js',
  'js/angelus.js',
  'js/a11y.js',
  'js/booklet.js',
  'js/holyweek.js',
  'js/lives.js',
  'js/ranks.js',
  'js/priest.js',
  'js/bookmarks.js',
  'js/chantplay.js',
  'js/psalmtext.js',
  'js/saintspage.js',
  'js/mychurch.js',
  'js/docx.js',
  'js/lifekey.js',
  'js/yearpage.js',
  'js/feastpage.js',
  'js/analytics.js',
  'js/psalms.js',
  'js/devotions.js',
  'js/bookrite.js',
  'js/slavonic-day.js',
  'js/devotions/texts.js',
  'js/devotions/prayers.js',
  'js/devotions/readings.js',
  'js/devotions/antiphons.js',
  'js/computus.js',
  'js/easter.js',
  'js/rules.js',
  'js/martyrology.js',
  'js/votivepage.js',
  'js/massform.js',
  'js/devotions/ritual.js',
  'js/rites/index.js',
  'js/rites/parvum-op.js',
  'js/rites/parvum-amb.js',
  'js/rites/parvum-cist.js',
  'js/rites/parvum-sarum.js',
  'js/rites/parvum-carm.js',
  'js/rites/parvum-cart.js',
  'js/rites/parvum-lyon.js',
  'js/rites/parvum-mon.js',
  'js/rites/parvum-praem.js',
  'js/rites/ambrosian.js',
  'js/rites/ambrosian-proper.js',
  'js/rites/ambrosian-day.js',
  'js/rites/ambrosian-days.js',
  'js/rites/ambrosian-kal.js',
  'js/rites/ambrosian-hours.js',
  'js/rites/sarum-proper.js',
  'js/rites/sarum.js',
  'js/rites/sarum-vespers.js',
  'js/rites/sarum-hours.js',
  'js/rites/sarum-matins.js',
  'js/rites/sarum-tempo.js',
  'js/rites/sarum-sundays.js',
  'js/rites/sarum-day.js',
  'js/rites/ambrosian-full.js',
  'js/rites/ambrosian-office.js',
  'js/rites/slavonic.js',
  'js/rites/slavonic-proper.js',
  'js/rites/slavonic-script.js',
  'js/rulelinks.js',
  'js/tour.js',
  'js/peek.js',
  'js/jumpbar.js',
  'js/devotions/kalendar-op.js',
  'js/beforeoffice.js',
  'js/novenas.js',
  'js/devotions/appendix/ante-officium.js',
  'js/devotions/appendix/post-officium.js',
  'js/devotions/appendix/praeparatio.js',
  'js/devotions/appendix/litaniae.js',
  'js/devotions/appendix/hymni.js',
  'js/devotions/appendix/antiphonae.js',
  'js/devotions/appendix/benedictio-mensae.js',
  'js/devotions/appendix/itinerarium.js',
  'js/devotions/appendix/commendatio.js',
  'js/devotions/appendix/gratiarum-actio.js',
  'js/devotions/appendix/poenitentiales.js',
  'js/devotions/appendix/graduales.js',
  'js/cumsanctissima.js',
  'js/devotions/rubrics/general.js',
  'js/devotions/rubrics/breviary.js',
  'js/devotions/rubrics/missal.js',
  'js/devotions/rubrics/op-missal.js',
  'js/devotions/rubrics/monastic.js',
  'js/devotions/rubrics/breviary-additiones.js',
  'js/devotions/rubrics/breviary-rubricae.js',
  'js/saints/01.js',
  'js/saints/02.js',
  'js/saints/03.js',
  'js/saints/04.js',
  'js/saints/05.js',
  'js/saints/06.js',
  'js/saints/07.js',
  'js/saints/08.js',
  'js/saints/09.js',
  'js/saints/10.js',
  'js/saints/11.js',
  'js/saints/12.js',
  'js/epub.js',
  'js/ui.js',
  'js/ui/de.js',
  'js/ui/fr.js',
  'js/ui/es.js',
  'js/ui/la.js',
  'js/ui/pt.js',
  'fonts/fonts.css', // the font files themselves are saved when first used
  'vendor/exsurge.js', // chant notation (copied in by scripts/site.ts)
];

// The start page's scripts (scripts/site.ts puts the bundled start files here).
const START_FILES = ['js/main.js'];
/** Saved at install: the page, its look, the icons and the start scripts. */
const CORE_FILES = [...SHELL_FILES.filter((f) => !f.endsWith('.js')), 'i18n.js', ...START_FILES];
const fresh = (f) => new Request(f, { cache: 'reload' }); // not the browser's own copy of an older version
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => c.addAll(CORE_FILES.map(fresh)))
      .then(() => self.skipWaiting()),
  );
});

/** The rest of the app, one file at a time, for use without a connection (asked by the page when idle). */
async function warm() {
  const cache = await caches.open(SHELL);
  for (const f of SHELL_FILES) {
    if (await cache.match(f)) continue;
    try {
      const response = await fetch(fresh(f));
      if (response.ok) await cache.put(f, response);
    } catch { return; } // offline: try again another time
  }
}
self.addEventListener('message', (event) => {
  if (event.data === 'warm') event.waitUntil(warm());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== DATA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Network first (with a time limit), falling back to the saved copy. */
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 4000)),
    ]);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    throw new Error('offline and not saved');
  }
}

/** The saved copy at once if there is one (refreshed in the background), else the network. */
async function savedFirst(request, event, cacheName = DATA) {
  const cache = await caches.open(cacheName);
  // The app: a page address with ?date=… is the same page, saved once.
  const key = cacheName === SHELL ? request.url.split('?')[0] : request;
  const saved = await cache.match(key);
  const refresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(key, response.clone());
      return response;
    })
    .catch(() => null);
  if (saved) {
    event.waitUntil(refresh);
    return saved;
  }
  const response = await refresh;
  return response ?? new Response('Not saved for offline use', { status: 504, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  const path = url.pathname;
  if (/\/data\/(config|available)\.json$/.test(path)) {
    event.respondWith(networkFirst(request, DATA));
  } else if (/\/(data|lives)\//.test(path)) {
    event.respondWith(savedFirst(request, event));
  } else if (/\/js\/rites\//.test(path)) {
    // The rites' texts (Ambrosian, Sarum…): network first, so that a rite's files are never a mix of
    // old and new saved copies (a new file asking for something an old one lacks stops the rite loading).
    event.respondWith(networkFirst(request, SHELL));
  } else {
    // The app itself.
    event.respondWith(LOCAL ? networkFirst(request, SHELL) : savedFirst(request, event, SHELL));
  }
});
