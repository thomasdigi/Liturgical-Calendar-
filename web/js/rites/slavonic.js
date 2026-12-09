// The Roman Mass in Church Slavonic (the "šćavet"), in Roman letters, from the Missal of 1927.
// Each text is { la: Slavonic, lat: the Latin of the Roman Missal, en, de, fr, es }: the left
// column shows the Slavonic, the right column either the Latin or the app's language (the two editions).
export const SLAVONIC_SOURCE = 'Rimski misal slověnskim jezikom (Rome, 1927, ed. J. Vajs), in Roman letters; the Latin and the translations from Divinum Officium';

import { SLAVONIC_PROPER } from './slavonic-proper.js';

const load = (id) => fetch(`slavonic/${id}.json`).then((r) => r.json());
// The edition "with Latin": the right column is the Latin of the Roman Missal in every app language.
const withLatin = (list) => list.map((b) => {
  const k = Object.keys(b).find((x) => ['h', 'prayer'].includes(x));
  if (!k || !b[k].lat) return b;
  const { lat } = b[k];
  return { ...b, [k]: { ...b[k], en: lat, de: lat, fr: lat, es: lat, pt: lat } };
});

export const SLAVONIC_PARTS = [
  ['§', { la: 'Čin Misi', en: 'The Ordinary', de: 'Ordinarium', fr: 'L’ordinaire', es: 'El ordinario', pt: 'O ordinário' }],
  ['slv-ordo', { la: 'Čin Misi', en: 'The Order of Mass' }],
  ['slv-praef', { la: 'Prědslovja', en: 'The Prefaces' }],
  ...SLAVONIC_PROPER,
];
export const slavonicParts = (latin) => SLAVONIC_PARTS.map(([id, name]) => (id === '§' ? [id, name] : [id, name, () => load(id).then(latin ? withLatin : (x) => x)]));
