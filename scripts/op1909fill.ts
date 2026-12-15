// Offices the 1909 Dominican rules need that dominicanrite.com's 14 months lack (the site marks those days
// "Sanctorale in præparatione" and gives the Office of the season). See DOMINICAN-OLD.md, step B 3.
//   npx tsx scripts/op1909fill.ts  → sources/dominican-old/op1909/fill.json.gz
// Each feast is built by Divinum Officium (the app's own build of it):
//   - from its Dominican Office (op1962), where its antiphons agree with the 1909 Breviary (St Stephen: checked
//     against the 1909 scan, vol. 1 p. 749 ff.), spelt with j as in 1909;
//   - else from its Roman Office of 1906 (marked: check against the 1909 Breviary, vol. 1 pp. 771–797).
// The days of the 14 months that the rules give to one of these feasts get its Hours (src/opold.ts reads this file
// over the site's days); the other years will take them from `feasts`.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { buildPart } from '../src/day.ts';
import { HOURS } from '../src/config.ts';
import { office1909 } from '../src/op1909rules.ts';

type Segs = [string, string[]][];
const FEASTS: { title: string; from: string; date: string; note: string }[] = [
  { title: 'S. Stephani Protomartyris', from: 'op1962', date: '2026-12-26', note: 'Dominican texts (DO)' },
  { title: 'S. Joannis Ap. et Evang.', from: 'op1962', date: '2027-12-27', note: 'Dominican texts (DO)' },
  { title: 'SS. Innocentium MM.', from: 'op1962', date: '2026-12-28', note: 'Dominican texts (DO)' },
  { title: 'S. Thomæ Ep. et Mart.', from: '1906', date: '2026-12-29', note: 'Roman texts of 1906 (DO): check' },
  { title: 'S. Silvestri I Papæ et Conf.', from: '1906', date: '2026-12-31', note: 'Roman texts of 1906 (DO): check' },
  { title: 'Octava S. Stephani Protomartyris', from: '1906', date: '2027-01-02', note: 'Roman texts of 1906 (DO): check' },
  { title: 'Octava S. Joannis Ap. et Evang.', from: '1906', date: '2027-01-03', note: 'Roman texts of 1906 (DO): check' },
  { title: 'Octava SS. Innocentium MM.', from: '1906', date: '2027-01-04', note: 'Roman texts of 1906 (DO): check' },
  { title: 'SS. Nominis B. Mariæ V.', from: 'op1962', date: '2028-09-12', note: 'Dominican texts of 1962 (DO): one nocturn at Matins, check' },
];

// 1909 spelling: Divinum Officium keeps its Latin with j and writes i only for the 1960 versions; put the j back.
const J = new Map<string, string>();
const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) {
  if (e.isDirectory()) walk(`${d}/${e.name}`);
  else if (e.name.endsWith('.txt')) for (const w of readFileSync(`${d}/${e.name}`, 'utf8').match(/\p{L}*[jJ]\p{L}*/gu) ?? []) J.set(w.replace(/j/g, 'i').replace(/J/g, 'I'), w);
} };
for (const sub of ['Tempora', 'Sancti', 'Commune', 'Psalterium']) walk(`vendor/divinum-officium/web/www/horas/Latin/${sub}`);
const withJ = (s: string) => s.split(/(<[^>]*>)/).map((p) => (p.startsWith('<') ? p : p.replace(/\p{L}+/gu, (w) => J.get(w) ?? w))).join('');

const la: Record<string, Segs> = {}, en: Record<string, Segs> = {};
const put = (a: Segs, b: Segs) => {
  const id = createHash('sha1').update(JSON.stringify([a, b])).digest('hex').slice(0, 10);
  la[id] = a; en[id] = b; return id;
};
const LANGS = ['it', 'pl', 'fr', 'es', 'pt'];
const other: Record<string, Record<string, Segs>> = {};
const feasts: Record<string, { h: Record<string, string[]>; source: string }> = {};
(async () => {
  for (const f of FEASTS) {
    const h: Record<string, string[]> = {};
    for (const hr of HOURS) {
      const p = await buildPart(f.date, hr.id, f.from as never, 'en' as never);
      h[hr.id] = p.sections.map((s) => {
        const lat = s.latin.split('<br>\n').map((l) => (f.from === 'op1962' ? withJ(l) : l));
        return put([[s.heading?.latin ?? '', lat]], [[s.heading?.vernacular ?? '', s.vernacular.split('<br>\n')]]);
      });
      // the same sections in the other languages of the 1909 Office, where DO builds them alike
      for (const lg of LANGS) {
        const q = await buildPart(f.date, hr.id, f.from as never, lg as never).catch(() => null);
        if (!q || q.sections.length !== p.sections.length) continue;
        q.sections.forEach((s, i) => {
          if (s.latin.split('<br>\n').length !== p.sections[i].latin.split('<br>\n').length) return;
          (other[lg] ??= {})[h[hr.id][i]] = [[s.heading?.vernacular ?? '', s.vernacular.split('<br>\n')]];
        });
      }
    }
    feasts[f.title] = { h, source: `${f.note}; built for ${f.date}` };
    console.log(f.title, Object.values(h).map((x) => x.length).join(' '));
  }
  // The days of the 14 months whose Office is one of these feasts.
  const site = JSON.parse(gunzipSync(readFileSync('sources/dominican-old/op1909/days.json.gz')).toString());
  const days: Record<string, unknown> = {};
  for (const d of Object.keys(site)) {
    const o = office1909(d);
    if (!feasts[o.title] || !/praeparatione|præparatione/.test(site[d].t[0][1])) continue;
    const t = [[o.title, o.rank], ...o.commemorations.map((c) => [`Commemoratio: ${c}`])];
    days[d] = { t, tv: t, h: feasts[o.title].h };
    console.log('day', d, o.title);
  }
  writeFileSync('sources/dominican-old/op1909/fill.json.gz', gzipSync(JSON.stringify({ days, feasts, la, en, ...other })));
})();
