// E-books (EPUB 3): a day, a week, a month or a year of the Mass and/or the Office, made in the browser
// from the texts the site already has (so it works offline for saved days). Each day is a
// chapter; each section gives the Latin and then the translation (e-readers have no room for
// columns). It follows the languages shown, the calendar and version, and the Typography
// options for the Latin. Chant notation isn't included (e-readers can't draw it).
import { getJson, readPart } from './data.js';
import { comboLabel, config, inRange, lang, shownLangId, state } from './state.js';
import { esc, monthOf, shift } from './util.js';
import { simplifyLatin } from './typography.js';
import { convertPsalms } from './psalms.js';
import { fmtDate, t, uiLang } from './ui.js';

// ---------- a minimal ZIP writer (stored, no compression: EPUB's "mimetype" must be stored) ----------
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
/** Deflate (raw), with the browser's CompressionStream; null where it isn't available. */
async function deflate(bytes) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const out = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
    return new Uint8Array(out);
  } catch { return null; }
}

/** A ZIP of the files, compressed where the browser can (EPUB's "mimetype" first, always stored). */
export async function zipDeflated(files) {
  const enc = new TextEncoder();
  const out = [];
  for (const f of files) {
    const bytes = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const packed = f.name === 'mimetype' ? null : await deflate(bytes);
    out.push({ name: f.name, data: bytes, packed: packed && packed.length < bytes.length ? packed : null });
  }
  return zip(out);
}

export function zip(files) {
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const { name, data, packed } of files) {
    const nameBytes = enc.encode(name);
    const bytes = typeof data === 'string' ? enc.encode(data) : data;
    const crc = crc32(bytes);
    const body = packed ?? bytes;
    const method = packed ? 8 : 0; // deflate or stored
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true); // version needed
    local.setUint16(6, 0x0800, true); // UTF-8 names
    local.setUint16(8, method, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, body.length, true);
    local.setUint32(22, bytes.length, true);
    local.setUint16(26, nameBytes.length, true);
    chunks.push(local, nameBytes, body);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint16(10, method, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, body.length, true);
    cen.setUint32(24, bytes.length, true);
    cen.setUint16(28, nameBytes.length, true);
    cen.setUint32(42, offset, true);
    central.push(cen, nameBytes);
    offset += 30 + nameBytes.length + body.length;
  }
  const size = central.reduce((n, c) => n + c.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, end], { type: 'application/epub+zip' });
}

// ---------- the texts ----------
const dir = (langId, date) => `data/${state.calendar}/${state.version}/${langId}/${date.slice(0, 4)}/${date.slice(5)}`;

async function loadPart(langId, date, id, slavonic) {
  let sections = await readPart(langId, id, date);
  // The Roman rite in Slavonic: the Mass with the Slavonic first, as on screen (slavonic-day.js).
  if (slavonic && id.startsWith('mass')) sections = (await (await import('./slavonic-day.js')).toSlavonic(sections, (s) => s.vernacular)).sections;
  return sections.map((s) => ({ heading: s.heading.latin, headingVn: s.heading.vernacular, latin: s.latin, vernacular: s.vernacular }));
}

/** Which dates a range covers: 'day', 'week' (7 days from the date), 'month' or 'year'. */
export function rangeDates(range, date = state.date) {
  let dates;
  if (range === 'day') dates = [date];
  else if (range === 'week') dates = Array.from({ length: 7 }, (_, i) => shift(date, i));
  else if (range === 'year') {
    const y = date.slice(0, 4);
    dates = [];
    for (let d = `${y}-01-01`; d.startsWith(y); d = shift(d, 1)) dates.push(d);
  } else {
    const m = monthOf(date);
    dates = [];
    for (let d = `${m}-01`; monthOf(d) === m; d = shift(d, 1)) dates.push(d);
  }
  return dates.filter((d) => inRange(d));
}

const longDate = (d) => fmtDate(d, 'long');
const COLOURS = { white: 'White', red: 'Red', green: 'Green', violet: 'Violet', rose: 'Rose', black: 'Black' };

/** HTML (to become XHTML) for one day. */
export async function dayChapter(date, n, { langId, contents, display, hours, slavonic }) {
  const index = await getJson(`${dir(langId, date)}/index.json`);
  const L = lang(langId);
  // `hours`: only these Hours (the booklet builder's choice); all of them if not given.
  const want = index.parts.filter((p) =>
    (contents !== 'office' && /^mass(-\d+)?$/.test(p.id)) ||
    (contents !== 'mass' && config.hours.some((h) => h.id === p.id) && (!hours || hours.includes(p.id))));
  const toc = [];
  let html = `<h1 id="d${n}">${esc(longDate(date))}</h1>
    <p class="feast" lang="la">${esc(index.header.title)}</p>
    <p class="rank">${esc([index.header.rank, COLOURS[index.header.color] && t(COLOURS[index.header.color])].filter(Boolean).join(' · '))}</p>`;
  if (index.header.commemorations?.length) html += `<p class="com" lang="la">${t('Com.')} ${esc(index.header.commemorations.join('; '))}</p>`;
  html += '<p class="orn" aria-hidden="true">✠</p>';
  for (const p of want) {
    const sections = await loadPart(langId, date, p.id, slavonic);
    const masses = index.masses ?? [];
    const label = p.id.startsWith('mass')
      ? (masses.length > 1 ? `${t('Mass')}: ${masses.find((m) => `mass${m.n > 1 ? `-${m.n}` : ''}` === p.id)?.label ?? ''}` : t('Mass'))
      : t(config.hours.find((h) => h.id === p.id).label);
    const pid = `d${n}-${p.id}`;
    toc.push([pid, label]);
    const latin = p.id.startsWith('mass') ? 'Missa' : config.hours.find((h) => h.id === p.id).latin;
    html += `<section class="part"><h2 id="${pid}"><span lang="la">${esc(latin)}</span>${display === 'latin' ? '' : `<span class="vnh">${esc(label)}</span>`}</h2>`;
    for (const s of sections) {
      if (!s.latin && !s.vernacular) { if (s.heading) html += `<p class="marker">${s.heading}</p>`; continue; }
      const head = s.heading || s.headingVn;
      if (head) html += `<h3><span lang="la">${s.heading}</span>${s.headingVn && s.headingVn !== s.heading ? ` <span class="vnh">· ${s.headingVn}</span>` : ''}</h3>`;
      const cu = slavonic && p.id.startsWith('mass');
      if (display !== 'vernacular') html += `<div class="la" lang="${cu ? 'cu' : 'la'}">${s.latin}</div>`;
      if (display !== 'latin') html += `<div class="vn" lang="${cu && state.slvMode === 'latin' ? 'la' : L.htmlLang}"${L.rtl ? ' dir="rtl"' : ''}>${s.vernacular}</div>`;
    }
    html += '</section>';
  }
  return { html, toc, title: index.header.title };
}

/** The parts of the Mass that change with the day: in the Ordinary they are left out, with a note.
 * (Not the Preface: the Sunday chosen has the Preface of the Trinity, which is kept.) */
const PROPER = /^(Introitus|Oratio|Lectio|Graduale|Tractus|Sequentia|Alleluja|Evangelium|Offertorium|Secreta|Communio|Postcommunio)$/i;
const plain = (h) => (h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const BR = /<br\s*\/?>/i;

/**
 * The Ordinary of the Mass: the full Mass of `date` (a Sunday), less the texts of its Proper.
 * Each part of the Proper (the Introit, the Collect…) is found in the full Mass where its longest
 * line stands; the lines around it that belong to that part go, and a red note takes their place
 * ("Introit: proper of the day"). The same words elsewhere (the Glória Patri of the Lavabo) stay.
 */
export async function ordinaryChapter(date, { langId, display }) {
  const L = lang(langId);
  const [full, propers] = await Promise.all([loadPart(langId, date, 'massFull'), loadPart(langId, date, 'mass')]);
  // Each column of the full Mass as one list of lines.
  const cols = {};
  for (const k of ['la', 'vn']) {
    cols[k] = full.map((s) => (k === 'la' ? s.latin : s.vernacular) || '').map((h) => h.split(BR).map((raw) => ({ raw, text: plain(raw), note: null, drop: false })));
  }
  for (const s of propers) {
    if (!PROPER.test((s.heading || '').trim())) continue;
    for (const k of ['la', 'vn']) {
      const lines = ((k === 'la' ? s.latin : s.vernacular) || '').split(BR).map(plain).filter(Boolean);
      const mine = new Set(lines);
      const key = lines.reduce((a, b) => (b.length > a.length ? b : a), '');
      if (key.length < 15) continue;
      const label = k === 'la' ? s.heading : s.headingVn || s.heading;
      for (const [n, sec] of cols[k].entries()) {
        const at = sec.findIndex((l) => !l.drop && l.text === key);
        if (at < 0) continue;
        let a = at, b = at;
        while (a > 0 && !sec[a - 1].drop && mine.has(sec[a - 1].text)) a--;
        while (b < sec.length - 1 && !sec[b + 1].drop && (mine.has(sec[b + 1].text) || !sec[b + 1].text)) b++;
        while (b > at && !sec[b].text) b--;
        for (let x = a; x <= b; x++) sec[x].drop = true;
        sec[a].note = k === 'vn' && (!s.headingVn || s.headingVn === s.heading) && full[n].heading === s.heading && full[n].headingVn ? full[n].headingVn : label;
        break;
      }
    }
  }
  const rebuilt = (k, n) => cols[k][n].flatMap((l) => (l.note ? [`<span class="rubric">${esc(t('{part}: proper of the day', { part: l.note }))}</span>`] : l.drop ? [] : [l.raw])).join('<br>');
  let html = `<h1>${esc(t('The Ordinary of the Mass'))}</h1><p class="orn" aria-hidden="true">✠</p><section class="part">`;
  full.forEach((s, n) => {
    const head = s.heading || s.headingVn;
    if (!s.latin && !s.vernacular) { if (s.heading) html += `<p class="marker">${s.heading}</p>`; return; }
    if (head) html += `<h3><span lang="la">${s.heading}</span>${s.headingVn && s.headingVn !== s.heading ? ` <span class="vnh">· ${s.headingVn}</span>` : ''}</h3>`;
    if (display !== 'vernacular') html += `<div class="la" lang="la">${rebuilt('la', n)}</div>`;
    if (display !== 'latin') html += `<div class="vn" lang="${L.htmlLang}"${L.rtl ? ' dir="rtl"' : ''}>${rebuilt('vn', n)}</div>`;
  });
  return { html: `${html}</section>`, title: t('The Ordinary of the Mass') };
}

const XHTML = 'http://www.w3.org/1999/xhtml';
/** Turn HTML into well-formed XHTML for the book (and apply the Typography options to the Latin). */
function toXhtml(html, title, langCode) {
  const doc = document.implementation.createHTMLDocument('');
  doc.body.innerHTML = html;
  doc.body.querySelectorAll('.GABC, .GCHANT, button, script').forEach((el) => el.remove());
  doc.body.querySelectorAll('.rubric').forEach((el) => { if (/^\s*(✠|✙︎?|\+)\s*$/.test(el.textContent)) { el.textContent = '✠'; el.classList.add('cross'); } });
  simplifyLatin(doc.body);
  convertPsalms(doc.body); // Hebrew psalm numbers, if chosen
  const body = new XMLSerializer().serializeToString(doc.body).replace(/^<body[^>]*>|<\/body>$/g, '');
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="${XHTML}" xmlns:epub="http://www.idpf.org/2007/ops" lang="${langCode}" xml:lang="${langCode}">
<head><meta charset="utf-8"/><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body><div class="page">${body}</div></body>
</html>`;
}

/**
 * The book's style: like a printed breviary. Red for rubrics, headings and initials; small
 * capitals; justified text. Wide margins, set on a wrapper too (some readers, Kindle among them,
 * ignore the margins of <body>).
 */
const CSS = `@page { margin: 2.2em 1.8em; }
html, body { margin: 0; padding: 0; }
body { font-family: "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif; line-height: 1.45; widows: 2; orphans: 2; }
.page { margin: 0 7%; }
p { margin: 0 0 .5em; text-indent: 0; }
.la, .vn { text-align: justify; -webkit-hyphens: auto; hyphens: auto; }
h1, h2, h3 { -webkit-hyphens: none; hyphens: none; page-break-after: avoid; break-after: avoid; }
/* The day */
h1 { font-size: .8em; font-weight: normal; text-align: center; text-transform: uppercase; letter-spacing: .14em; color: #a31d16; margin: 2.2em 0 .6em; page-break-before: always; break-before: page; }
.feast { font-size: 1.35em; font-weight: bold; text-align: center; line-height: 1.25; margin: 0 0 .35em; }
.rank { text-align: center; font-style: italic; color: #a31d16; font-size: .9em; margin: 0 0 .2em; }
.com { text-align: center; font-style: italic; font-size: .85em; color: #555; margin: 0 0 .2em; }
.orn { text-align: center; color: #a31d16; font-size: 1.1em; margin: .6em 0 1.2em; }
/* An Hour or the Mass */
h2 { text-align: center; font-size: 1.15em; font-weight: normal; font-variant: small-caps; letter-spacing: .06em; color: #a31d16; margin: 2em 0 .9em; padding: .35em 0; border-top: 1px solid #c9a39f; border-bottom: 1px solid #c9a39f; }
h2 .vnh { display: block; font-size: .7em; font-variant: normal; letter-spacing: 0; font-style: italic; color: #555; }
section.part + section.part h2 { page-break-before: always; break-before: page; }
/* A section: Introit, Psalms, Lessons… */
h3 { font-size: .9em; font-weight: normal; font-variant: small-caps; letter-spacing: .05em; color: #a31d16; margin: 1.2em 0 .3em; }
h3 .vnh { color: #777; font-style: italic; font-variant: normal; }
.la { margin: 0 0 .45em; }
.vn { margin: 0 0 .9em; padding-left: 1em; font-size: .94em; color: #333; }
.rubric { color: #a31d16; font-style: italic; }
.rubric.cross { font-style: normal; }
.initial { color: #a31d16; font-size: 1.5em; font-weight: bold; line-height: 1; }
.verse, .small { color: #a31d16; font-size: .75em; }
.vr { color: #a31d16; }
.note { color: #666; font-size: .85em; font-style: italic; }
.supplied { font-style: italic; color: #666; }
.marker { text-align: center; font-variant: small-caps; color: #a31d16; margin: 1em 0 .4em; }
/* The title page and contents */
.title-page { text-align: center; margin-top: 18%; }
.title-page .cross { color: #a31d16; font-size: 2em; margin: 0 0 .6em; }
.title-page h1 { page-break-before: avoid; break-before: auto; font-size: 1.7em; font-weight: normal; font-variant: small-caps; letter-spacing: .08em; text-transform: none; color: #1f1b16; margin: 0 0 .3em; }
.title-page .span { font-size: 1.2em; color: #a31d16; margin: 0 0 1.6em; }
.title-page .rule { color: #a31d16; letter-spacing: .5em; margin: 1.2em 0; }
.title-page .small { color: #555; font-size: .85em; }
nav h1 { text-transform: none; letter-spacing: .05em; font-variant: small-caps; font-size: 1.4em; color: #a31d16; }
nav ol { list-style: none; padding-left: 0; }
nav ol ol { padding-left: 1.2em; }
nav li { margin: .25em 0; }
nav a { text-decoration: none; color: inherit; }`;

/** Make the e-book. `onProgress(done, total)` reports each day. Returns { blob, filename, days }. */
export async function makeEpub({ range, contents }, onProgress = () => {}) {
  const dates = rangeDates(range);
  if (!dates.length) throw new Error(t('No dates on this site for that range.'));
  const langId = shownLangId();
  const L = lang(langId);
  const display = state.display;
  // The days, a few at a time (a year is 365 of them); a day that isn't on the site (or not saved,
  // offline) is left out.
  const found = new Array(dates.length);
  let next = 0, done = 0;
  const worker = async () => {
    while (next < dates.length) {
      const i = next++;
      try { found[i] = { date: dates[i], n: i + 1, ...(await dayChapter(dates[i], i + 1, { langId, contents, display })) }; } catch { /* left out */ }
      onProgress(++done, dates.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(6, dates.length) }, worker));
  const chapters = found.filter(Boolean);
  if (!chapters.length) throw new Error(t('None of these days could be loaded (are you offline?).'));

  const first = dates[0], last = dates.at(-1);
  const span = first === last ? longDate(first)
    : range === 'month' ? fmtDate(first, 'monthYear')
    : range === 'year' ? first.slice(0, 4)
    : t('{from} to {to}', { from: fmtDate(first, 'medium'), to: fmtDate(last, 'medium') });
  const what = t(contents === 'mass' ? 'The Mass' : contents === 'office' ? 'The Divine Office' : 'The Mass and Divine Office');
  const bookTitle = `${what}: ${span}`;
  const langs = display === 'latin' ? t('Latin') : display === 'vernacular' ? L.label : t('Latin and {lang}', { lang: L.label });
  const uid = `urn:uuid:${crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`}`;
  const modified = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const bookLang = display === 'latin' ? 'la' : L.htmlLang;

  const titlePage = toXhtml(`<div class="title-page"><p class="cross">✠</p><h1>${esc(what)}</h1><p class="span">${esc(span)}</p>
    <p>${esc(comboLabel(state.calendar, state.version))}</p><p>${esc(langs)}</p>
    <p class="rule">· · ·</p>
    <p class="small">${t('Texts from Divinum Officium (MIT License).')}</p></div>`, bookTitle, bookLang);
  const files = [
    { name: 'mimetype', data: 'application/epub+zip' },
    { name: 'META-INF/container.xml', data: `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>` },
    { name: 'OEBPS/style.css', data: CSS },
    { name: 'OEBPS/title.xhtml', data: titlePage },
  ];
  for (const c of chapters) files.push({ name: `OEBPS/day${c.n}.xhtml`, data: toXhtml(c.html, `${longDate(c.date)}: ${c.title}`, bookLang) });

  // Table of contents: each day, and its Mass and Hours; for a year, by month.
  const dayItem = (c) => `<li><a href="day${c.n}.xhtml#d${c.n}">${esc(longDate(c.date))}: ${esc(c.title)}</a>
    <ol>${c.toc.map(([id, label]) => `<li><a href="day${c.n}.xhtml#${id}">${esc(label)}</a></li>`).join('')}</ol></li>`;
  const months = [...new Set(chapters.map((c) => monthOf(c.date)))];
  const navList = range === 'year'
    ? months.map((m) => { const days = chapters.filter((c) => monthOf(c.date) === m); return `<li><a href="day${days[0].n}.xhtml#d${days[0].n}">${esc(fmtDate(`${m}-01`, 'monthYear'))}</a><ol>${days.map(dayItem).join('')}</ol></li>`; }).join('\n')
    : chapters.map(dayItem).join('\n');
  files.push({ name: 'OEBPS/nav.xhtml', data: `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="${XHTML}" xmlns:epub="http://www.idpf.org/2007/ops" lang="${uiLang()}" xml:lang="${uiLang()}">
<head><meta charset="utf-8"/><title>${esc(t('Contents'))}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body><nav epub:type="toc" id="toc"><h1>${esc(t('Contents'))}</h1><ol>${navList}</ol></nav></body></html>` });
  // The older table of contents (EPUB 2 readers).
  let play = 0;
  const ncxPoints = chapters.map((c) => `<navPoint id="np${++play}" playOrder="${play}"><navLabel><text>${esc(longDate(c.date))}: ${esc(c.title)}</text></navLabel><content src="day${c.n}.xhtml#d${c.n}"/>
    ${c.toc.map(([id, label]) => `<navPoint id="np${++play}" playOrder="${play}"><navLabel><text>${esc(label)}</text></navLabel><content src="day${c.n}.xhtml#${id}"/></navPoint>`).join('')}
  </navPoint>`).join('\n');
  files.push({ name: 'OEBPS/toc.ncx', data: `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="${uid}"/></head>
  <docTitle><text>${esc(bookTitle)}</text></docTitle>
  <navMap>${ncxPoints}</navMap>
</ncx>` });
  files.push({ name: 'OEBPS/content.opf', data: `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="en">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">${uid}</dc:identifier>
    <dc:title>${esc(bookTitle)}</dc:title>
    <dc:language>${bookLang}</dc:language>
    <dc:creator>Divinum Officium</dc:creator>
    <dc:description>${esc(`${comboLabel(state.calendar, state.version)}. ${langs}.`)}</dc:description>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    <item id="css" href="style.css" media-type="text/css"/>
    <item id="title" href="title.xhtml" media-type="application/xhtml+xml"/>
    ${chapters.map((c) => `<item id="day${c.n}" href="day${c.n}.xhtml" media-type="application/xhtml+xml"/>`).join('\n    ')}
  </manifest>
  <spine toc="ncx">
    <itemref idref="title"/>
    <itemref idref="nav"/>
    ${chapters.map((c) => `<itemref idref="day${c.n}"/>`).join('\n    ')}
  </spine>
</package>` });

  const tag = range === 'year' ? first.slice(0, 4) : range === 'month' ? monthOf(first) : first === last ? first : `${first}_${last}`;
  return {
    blob: await zipDeflated(files),
    filename: `${contents === 'mass' ? 'mass' : contents === 'office' ? 'office' : 'mass-and-office'}-${tag}-${display === 'latin' ? 'la' : langId}.epub`,
    days: chapters.length,
    missing: dates.length - chapters.length,
  };
}
