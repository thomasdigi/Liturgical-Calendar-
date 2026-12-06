// "Said by a priest or deacon" (Settings → Divine Office). The texts are built as said by one
// praying alone: "Dómine, exáudi oratiónem meam" where a priest or deacon says "Dóminus vobíscum".
// With this setting on, the Office shows "Dóminus vobíscum" there instead, as the Breviary directs.
import { store } from './util.js';

export const priestOn = () => store.get('priest', 'off') === 'on';
export const setPriest = (on) => store.set('priest', on ? 'on' : 'off');

// [Dómine, exáudi… / Et clamor…] → [Dóminus vobíscum / Et cum spíritu tuo], in each language
// (Divinum Officium's own wording, Psalterium/Common/Prayers.txt [Dominus]).
const PAIRS = [
  ['Dómine, exáudi oratiónem meam.', 'Et clamor meus ad te véniat.', 'Dóminus vobíscum.', 'Et cum spíritu tuo.'],
  ['O Lord, hear my prayer.', 'And let my cry come unto thee.', 'The Lord be with you.', 'And with thy spirit.'],
  ['O Herr, erhöre mein Gebet.', 'Und laß mein Rufen zu dir kommen.', 'Der Herr sei mit euch.', 'Und mit deinem Geiste.'],
  ['Seigneur, exaucez ma prière.', 'Et que ma voix monte jusqu’à vous.', 'Le Seigneur soit avec vous.', 'Et avec votre esprit.'],
  ['Señor, escucha nuestra oración.', 'Y llegue a ti nuestro clamor.', 'Que el Señor esté con vosotros.', 'Y con tu espíritu.'],
  ['Senhor, ouvi a minha oração.', 'E que o meu clamor chegue até Vós.', 'O Senhor esteja convosco.', 'E com o vosso espírito.'],
  ['O Signore, esaudisci la mia preghiera.', 'E il mio grido giunga fino a Te.', 'Il Signore sia con voi.', 'E con il tuo spirito.'],
  ['Panie, wysłuchaj modlitwy mojej.', 'A wołanie moje niech do Ciebie przyjdzie.', 'Pan z wami.', 'I z duchem twoim.'],
];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const V = '<span class="rubric">℣\\.</span> ';
const R = '<span class="rubric">℟\\.</span> ';
const RULES = PAIRS.map(([v, r, dv, dr]) => [new RegExp(`(${V})${esc(v)}(<br>\\n?${R})${esc(r)}`, 'g'), dv, dr]);

/**
 * A section of the Office as a priest or deacon says it. In the Preces, their own closing
 * "Dómine, exáudi" stays and "Dóminus vobíscum" follows it; the note that the second
 * "Dómine, exáudi" is left out (said by one alone) is dropped.
 */
export function asPriest(html, heading = '') {
  if (!html) return html;
  let out = html.replace(/<span class="rubric small">[^<]*(?:exaudi|exáudi|hear my prayer|erhöre|exaucez|escucha|ouvi|esaudisci|wysłuchaj)[^<]*<\/span>(?:<br>\n?)?/gi, '');
  const preces = /^Preces/i.test(heading);
  for (const [re, dv, dr] of RULES) {
    if (preces) {
      let last = -1;
      out.replace(re, (m, a, b, off) => { last = off + m.length; return m; });
      if (last >= 0) {
        const [, a, b] = re.exec(out.slice(0)) ?? [];
        re.lastIndex = 0;
        out = `${out.slice(0, last)}<br>\n${a}${dv}${b}${dr}${out.slice(last)}`;
      }
    } else out = out.replace(re, (m, a, b) => `${a}${dv}${b}${dr}`);
  }
  return out;
}

export function initPriest(rerender) {
  const box = document.getElementById('priest-on');
  box.checked = priestOn();
  box.onchange = () => { setPriest(box.checked); rerender(); };
}
