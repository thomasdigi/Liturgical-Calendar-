# Our own texts

Texts that Divinum Officium (DO) doesn't have: a missing translation, a feast, or a whole office.
They are kept here in **DO's own file format and folder layout**, so they read like DO's files and
could be offered back to DO.

```
texts/<horas|missa|Tabulae>/<Language folder>/<path as in DO>.txt
```

For example `texts/horas/Espanol/Commune/C4b.txt` adds to DO's
`vendor/divinum-officium/web/www/horas/Espanol/Commune/C4b.txt`.

DO itself is not changed. When the build (or `npm start`) runs DO, `scripts/perl/LocalTexts.pm`
merges these files into what DO reads, **section by section**:

- a `[Section]` here replaces DO's section with the same header line (copy the header exactly,
  conditions included, e.g. `[GradualeP] (communi Summorum Pontificum)`);
- a section DO's file doesn't have is added;
- a whole file DO doesn't have is used as it is: a new feast, a new Common, a new office.

## Adding a text

1. Find where DO keeps it. The page shows the English where a translation is missing; search
   DO's English files for that line to find the file and the `[Section]`.
2. Create the same path here, under the language's folder (`Deutsch`, `Francais`, `Espanol`,
   `English`, …), with the section header copied from DO's Latin file and your translation, line
   by line, with the same marks (`v.` `V.` `R.` `!` for a rubric, `_` for a gap, `$Per Dominum`,
   `@Psalterium/…` references, `;;50` psalm numbers after antiphons).
3. Build. The build finds the days already made that use the text (by its Latin, and by its date
   for a saint's day, `Sancti/MM-DD`) and makes only those again. `npx tsx scripts/localtexts.ts`
   lists them without changing anything.

Divinum Officium first checks that a translated file exists before reading it, and otherwise
takes the whole file from English. So for a file here that DO lacks in that language (for example
`horas/Deutsch/Commune/C12A.txt`, `missa/Deutsch/Ordo/Prefationes.txt`), `LocalTexts.pm` puts an
empty file of that name in DO's folder (never over one of DO's files). DO then reads it, as ours.
The sections not given here still come from English, then Latin.

A hymn section must start with an empty line before `#Hymnus`, as in DO's files; without it the
hymn is left out.

To find the days to make again, the build looks for the rarest Latin line of each section, so a
section with text used all year (the Canon in a Communicantes) doesn't make every day again. It
follows DO's references to other files (`@Tempora/Quad6-4`) to find that Latin.

A new file with neither a Latin counterpart nor a date (say a new Common used by a new feast)
can't be traced to its days, so every day in its language is made again.

## The Dominican Mass and Office (version op1962)

Divinum Officium has the Dominican calendar (`Tabulae/Kalendaria/OP1962.txt`) and Breviary, but no
Dominican Missal. Its Mass named "Ordo Praedicatorum Dominican 1962" follows that same calendar,
reading each feast from the Breviary's files; it is offered only with the files here:

- `missa/missa.dialog` adds that Mass to the versions Divinum Officium accepts (without it, Divinum
  Officium shows the Roman Mass instead; `src/render.ts` then stops with an error);
- the rest is written by `npx tsx scripts/dominican.ts` (run it again after updating Divinum
  Officium): the Mass texts of the Roman Missal where the Breviary's file has none (a Dominican
  Common, Eastertide, St Dominic, St Thomas, Christmas's three Masses…); the Roman Common of the
  same kind where Divinum Officium's Dominican Common took a confessor's texts from a bishop's, or a
  virgin's from a martyr's; the saints' names where the prayers printed "N."; the collects of the
  Crown of Thorns and of Sts Vedast and Amand. The Office changes only where it printed "N.", a
  wrong Common's collect, or "Oratio missing".
- `horas/English/SanctiOP/` has the Dominican collects in English, translated for this app.
- `sources/dominican-missal/<Latin|English>/<SanctiOP|TemporaOP>/<day>.txt` (written by hand; the
  script puts its sections in place of the others): the texts of the Dominican Missal where they
  differ from the Roman, compared day by day with the *Saint Dominic Missal* (New York, 1959).
  The Proper of the Season: the 4th Sunday and Ember Wednesday of Advent, Christmas (the prophecy
  read before the Epistle, the sequence *Lætabundus*, also at the Epiphany), the Circumcision, the
  Holy Name, some days of Lent (its Ember Saturday's collects in the Dominican order), the Alleluias
  of Eastertide, the Vigil of the Ascension, the Ascension and its Sunday, the Sundays after
  Pentecost. The Proper of the Saints, for the feasts of the Dominican calendar that Divinum
  Officium keeps: the whole Mass where the Missal has one of its own (St Catherine de Ricci, St
  Agnes of Montepulciano, the Crown of Thorns, St Peter Martyr, St Catherine of Siena, St Pius V, Bl.
  Imelda, Our Lady Mediatrix, Sts John of Cologne and companions, St Mary Magdalen, St Dominic with
  the sequence *In cælesti hierarchia* and its Translation, St Hyacinth, Bb. Alphonsus Navarrete and
  companions, St Louis Bertrand…), otherwise the prayers and chants that differ from the Common.
  The saints' days whose Mass is "of the Common" have the Common of the *Saint Dominic Missal*
  (its own numbering: No. 4 *Lætábitur*, No. 13 *Justus ut palma*…), not Divinum Officium's Roman one; their
  chants, prayers and readings were taken from the data of dominicanrite.com (the *Graduale O.P.*, 1950, and
  the *Missale O.P.*, 1939) and checked against the *Saint Dominic Missal* (where the two differ, the
  Missal is followed). A day the Breviary has no file for starts from the Roman day's file
  (`@Sancti/…`, `@Tempora/…`). Where a Latin prayer was cut off in the copy used, it is left to Divinum Officium. The Votive
  Masses, the Nuptial Mass and the Masses for the Dead are not entered. The Latin is that of the
  Missal; the English is translated for this app (Scripture from the Douay-Rheims), not the
  Missal's own. A line `@@<path>:<section>` takes that section of Divinum Officium's Missal
  (`missa/<language>/<path>.txt`), or of these files for `SanctiOP/…`; a line `@Commune/…` is left
  for Divinum Officium to read. Where the Mass's collect differs (Thursday of the 3rd week of Lent,
  the Vigil of the Ascension, the saints' days), the Office's changes too, as the Dominican Breviary
  has the Mass's collect.

- `missa/<Latin|English>/Ordo/OrdoOP.txt`: the Dominican Order of Mass (Divinum Officium's own
  `OrdoOP.txt` is an unfinished draft it doesn't use). For the Dominican Mass, `LocalTexts.pm` has
  Divinum Officium read it in place of its Roman `Ordo/Ordo.txt` (in a language without one, the
  English). The Latin is that of the *Saint Dominic Missal* and of the *Training Guide for the
  Priest's Rubrics for the Low Mass and the Missa Cantata of the Dominican Rite* (Province of St.
  Joseph, 2010); the rubrics are shortened from the Guide's (Low Mass, with the Missa Cantata's
  differences: the chalice prepared after the Gradual, incense at the Gospel and the Offertory). The
  English, the rubrics in Latin, and the English of the shared texts (Gloria, Creed, Canon) are
  translated for this app. As in the *Saint Dominic Missal*, the Communicantes doesn't name
  St Joseph and nothing is answered after the Gospel (no "Laus tibi, Christe"): `LocalTexts.pm`
  takes these out of Divinum Officium's texts for the Dominican Mass. Switches in this Order of Mass
  (`!*&AgnusOP`, `!*&IteMissaOP`, `!*&IteAlleluiaOP`, also in `LocalTexts.pm`) leave out the Agnus Dei
  and give the double Alleluia to the Ite, missa est where a day's [Rule] says "no Agnus" and
  "Ite missa est alleluia" (Holy Saturday).

- `sources/dominican-missal/<Latin|English>/TemporaOP/Quad6-0..6.txt`: Holy Week of the *Saint
  Dominic Missal*. Palm Sunday (the blessing of palms and the procession), Maundy Thursday (the
  Penitential Psalms before Mass, the procession to the repository after it), Good Friday (the whole
  service) and the Easter Vigil (the fire, the Exsultet, four lessons, the font, the Dominican
  litany) are given in the [Prelude], [Post Missam] or, for Good Friday, as the full text. Texts the
  Dominican Missal shares with the Roman of 1955 are Divinum Officium's; the English of the
  Dominican ones is translated for this app (Scripture from the Douay-Rheims). The solemn prayer for
  the Jews on Good Friday is in the form of Divinum Officium's 1962 text. There is no washing of feet
  (Mandatum) on Maundy Thursday: the missal doesn't give it.

So the Mass is that of the Dominican calendar, with the Dominican Order of Mass, the proper texts of
the Dominican Missal where they have been entered, otherwise of the Roman Missal, and the collects of
the Dominican Breviary.

## The Cistercian Missal (`cistercian-missal/`)

The Mass of the two Cistercian versions (the 1951 calendar and Mariawald's) follows the Cistercian
calendar and Breviary of Divinum Officium. Where the *Cistercian Missal* (as kept at Mariawald
Abbey, mariawalder-messbuch.de) has other texts than the Roman Missal, they are in
`cistercian-missal/<language>/<file>`, under the name of the file the Mass reads for that day
(`SanctiCist/…`, `TemporaCist/…`, `Sancti/…`, `Tempora/…`, `CommuneCist/…`). They are read for the
Cistercian Mass only, never for the Office (see `scripts/perl/LocalTexts.pm`). Only the Latin of
that site is used; the English is the Douay-Rheims for Scripture and translated for this app for the
rest (its German is under copyright and isn't used).

- Holy Week keeps Divinum Officium's Roman texts (before 1955), with the Missal's collects on Monday
  and Tuesday. `missa/<language>/TemporaCist/Quad6-0…6.txt` makes the Mass read them (it read the
  Breviary's files for those days: Palm Sunday showed the Gospel of the blessing of palms, Holy
  Thursday to Saturday Palm Sunday's Mass).
- Where Divinum Officium gives a Mass part in Latin only, or takes an Office lesson for the Gospel
  (the Crown of Thorns, 11 August; 7 October), the English (Douay-Rheims) or the Gospel is added.
- Not entered: the dedication of Mariawald's own church, and the anniversary Masses for the dead.
- The vigil of the Immaculate Conception (7 December) takes the Mass of the Sunday before
  (`{Dominica}` in its file); the three Masses of Christmas are those of Divinum Officium.
- Octave days (1951) take the feast's Mass; parts the feast takes from a common are named in its
  file (`@Commune/…`). The commons of martyrs in Eastertide take the Roman ones (Protexisti;
  Sancti tui).
- The Order of Mass of that Missal is the Roman one of 1962, but for the Confiteor (priest's and
  ministers'), which names St Bernard after Sts Peter and Paul, and there is no Confiteor before the
  Communion of the people. `scripts/perl/LocalTexts.pm` adds St Bernard (Latin and English) for the
  Cistercian Mass only; the rest is Divinum Officium's Order of Mass, with its (Roman) rubrics.
- The app shows the Cistercian Mass in Latin and English only (other languages: Latin alone).

## Sources of the translations here

- English (`missa/English/…`, `horas/English/…`): Scripture from the Douay-Rheims; the prayers
  and the rubrics (Ash Wednesday, Holy Thursday, the Chrism Mass) translated for this app.
- Spanish (`…/Espanol/…`): Scripture from the Straubinger Bible (Biblia Platense); the
  Martyrology entries translated from Divinum Officium's English; the rest translated for this app.
  In `missa/Espanol/Tempora/Quad6-4.txt`, `Quad6-5.txt` and `Quad6-6.txt` (the Triduum before
  1955) the rite is translated for this app line by line from the Latin; the Passion, the
  readings and the Mass Ordinary there are Divinum Officium's own Spanish. The three tracts of
  the Easter Vigil (`Quad6-6.txt`, `[Proph_…]`) are translated for this app. In `Quad6-5r.txt`
  and `Quad6-6r.txt` (1955 and 1962) the long rite sections are still Divinum Officium's English.
- Italian (`missa/Italiano/Tempora/Quad6-6.txt`): Divinum Officium's Italian Easter Vigil before
  1955, with three section breaks added and one reference corrected so that it keeps step with
  the Latin.
- Polish (`…/Polski/…`): translated for this app. In `missa/Polski/Tempora/Quad6-4.txt`,
  `Quad6-5.txt` and `Quad6-6.txt` (the Triduum before 1955) the Passion, most readings, the
  Exsultet, the Solemn Prayers, the Reproaches and the Mass Ordinary are Divinum Officium's own
  Polish (from its 1955 rite), the rest translated line by line from the Latin.
- Candlemas (`missa/<language>/Sancti/02-02.txt`, Latin, Spanish, Italian, French, Polish): the
  blessing of candles under the 1955 and 1910 rubrics, a copy of the language's own text for the
  other rubrics; the Latin had none for those two.
- Czech (`missa/Bohemice/Tempora/Quad6-4.txt`): the Holy Thursday Collect (before 1955),
  translated for this app; without it the Mass took the Office prayer and failed.
- French (`…/Francais/…`): Gospels and Epistles from the Crampon Bible; the rest translated for
  this app (Sirach 24 from the Vulgate). In `missa/Francais/Tempora/Quad6-0.txt` the Palm Sunday
  Passion, which Divinum Officium gave whole in one section, is split where the Latin splits it.
- French Office before 1911 (`horas/Francais/Tempora/Pent02-5o.txt`, `Sancti/*oct.txt`,
  `Sancti/09-*bmv.txt`, `Sancti/09-15t.txt`, `Sancti/01-19o.txt` and small sections elsewhere):
  translated for this app from the Latin; the Sacred Heart hymns are Divinum Officium's French.
- `horas/<Francais|Espanol|Italiano>/Psalterium/Psalmi/Psalmi matutinum.txt` `[Daya6]`: Divinum
  Officium's own section with the last line (psalm 91) that it lacked.
- French Mass, Holy Week (`missa/Francais/Tempora/Quad6-0*.txt`, `Quad6-4.txt`, `Quad6-5.txt`,
  `Quad6-6*.txt`): Divinum Officium's French sections with their Latin rubric lines translated
  for this app. Also 1906 Masses (`Sancti/08-15t.txt`, `Sancti/01-01.txt`, `Sancti/12-11.txt`,
  `Tempora/Pasc6-6.txt` and small sections; `horas/Francais/Commune/C3p.txt` and `C6a-1.txt`):
  translated for this app, Scripture from Crampon where Divinum Officium's French has it.
- Easter Matins verses (`horas/<English|Italiano|Nederlands|Polski>/Psalterium/Psalmi/Psalmi
  matutinum.txt`): Divinum Officium's own sections with ℣ and ℟ put back in the Latin order.
- Advent Sunday Matins (`horas/<Francais|Espanol|Italiano>/Psalterium/Psalmi/Psalmi matutinum.txt`
  `[Adv0]`) and Monastic Easter Sunday Matins (`horas/Bohemice/…` `[Paschm0]`): Divinum Officium's
  own lines with the Latin's psalm numbers. `horas/Italiano/Tempora/Pent02-5o.txt`: three antiphons
  translated for this app. `horas/Francais/Sancti/07-08t.txt`: Divinum Officium's own section with
  `&Gloire` corrected to `&Gloria`.
- German (`…/Deutsch/…`): translated for this app from the Latin (Job and Proverbs from the
  Vulgate; Luke from the Vulgate). The Mass prefaces, the Communicantes and the endings of the
  prayers, the Sunday Masses and the Masses of Our Lady on Saturday are new translations from the
  Latin (Scripture after the Vulgate), not those of a printed German missal.

Translations made for this app should be checked by a native speaker.
