// The prayer before the Divine Office (Aperi, Domine, and Domine, in unione), from the Breviary:
// shown before each Hour when chosen in Settings → Divine Office (off unless chosen).
import { store } from './util.js';
import { esc } from './util.js';

const APERI = {
  la: 'Aperi, Domine, os meum ad benedicendum nomen sanctum tuum: munda quoque cor meum ab omnibus vanis, perversis et alienis cogitationibus; intellectum illumina, affectum inflamma, ut digne, attente ac devote hoc Officium recitare valeam, et exaudiri merear ante conspectum divinae Maiestatis tuae. Per Christum Dominum nostrum. Amen.<br>Domine, in unione illius divinae intentionis, qua ipse in terris laudes Deo persolvisti, has tibi Horas persolvo.',
  en: 'Open thou, O Lord, my mouth to bless thy holy name; cleanse also my heart from all vain, evil and wandering thoughts; enlighten my understanding and inflame my affections; that I may say this Office worthily, attentively and devoutly, and may deserve to be heard before the presence of thy divine Majesty. Through Christ our Lord. Amen.<br>O Lord, in union with that divine intention with which thou thyself, while on earth, didst render praise to God, I offer these Hours unto thee.',
  de: 'Öffne, o Herr, meinen Mund, um deinen heiligen Namen zu preisen; reinige auch mein Herz von allen eitlen, verkehrten und fremden Gedanken; erleuchte den Verstand, entflamme das Gemüt, damit ich dieses Offizium würdig, aufmerksam und andächtig verrichten könne und verdiene, vor dem Angesicht deiner göttlichen Majestät erhört zu werden. Durch Christus, unsern Herrn. Amen.<br>Herr, in Vereinigung mit jener göttlichen Meinung, mit der du selbst auf Erden Gott Lob dargebracht hast, verrichte ich dir diese Tagzeiten.',
  fr: 'Ouvrez, Seigneur, ma bouche pour bénir votre saint nom ; purifiez aussi mon cœur de toutes pensées vaines, mauvaises et étrangères ; éclairez mon intelligence, enflammez mon cœur, afin que je puisse réciter cet Office dignement, avec attention et dévotion, et mériter d’être exaucé devant votre divine Majesté. Par le Christ notre Seigneur. Amen.<br>Seigneur, en union avec cette divine intention avec laquelle vous-même, sur la terre, avez rendu vos louanges à Dieu, je vous offre ces Heures.',
  es: 'Abre, Señor, mi boca para bendecir tu santo nombre; limpia también mi corazón de todos los pensamientos vanos, perversos y ajenos; ilumina mi entendimiento, inflama mi afecto, para que pueda rezar este Oficio digna, atenta y devotamente, y merezca ser escuchado en la presencia de tu divina Majestad. Por Cristo nuestro Señor. Amén.<br>Señor, en unión con aquella divina intención con que tú mismo en la tierra alabaste a Dios, te ofrezco estas Horas.',
  pt: 'Abri, Senhor, a minha boca para bendizer o vosso santo nome; purificai também o meu coração de todos os pensamentos vãos, perversos e alheios; iluminai o entendimento, inflamai o afeto, para que eu possa rezar este Ofício digna, atenta e devotamente, e mereça ser atendido diante da vossa divina Majestade. Por Cristo, Senhor nosso. Amém.<br>Senhor, em união com aquela divina intenção com que vós mesmo na terra louvastes a Deus, eu vos ofereço estas Horas.',
};
const NAME = { la: 'Ante Divinum Officium', en: 'Before the Divine Office', de: 'Vor dem Stundengebet', fr: 'Avant l’Office divin', es: 'Antes del Oficio divino', pt: 'Antes do Ofício divino' };

export const prayerBeforeOn = () => store.get('beforeOffice', 'off') === 'on';

/** The prayer as a section of the text (Latin beside the translation, `L` the language shown). */
export function beforeOfficeHtml(L) {
  const v = L.htmlLang in APERI && L.htmlLang !== 'la' ? L.htmlLang : 'en';
  return `<section class="before-office"><h3><span class="la">${NAME.la}</span><span class="vn"> · ${esc(NAME[v])}</span></h3><div class="col la" lang="la">${APERI.la}</div><div class="col vn" lang="${v}">${APERI[v]}</div></section>`;
}

export function initBeforeOffice(rerender) {
  const box = document.getElementById('before-office');
  box.checked = prayerBeforeOn();
  box.onchange = () => { store.set('beforeOffice', box.checked ? 'on' : 'off'); rerender(); };
}
