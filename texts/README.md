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

Divinum Officium first checks that a translated file exists before reading it. A file here that
DO has in Latin but not in that language (for example `horas/Francais/SanctiM/01-06.txt`) is
therefore never read. Put the text instead in the file that refers to it: there, the section with
the line `@SanctiM/01-06:AntMatutinumM:2`, with that line replaced by the text.

To find the days to make again, the build looks for the rarest Latin line of each section, so a
section with text used all year (the Canon in a Communicantes) doesn't make every day again. It
follows DO's references to other files (`@Tempora/Quad6-4`) to find that Latin.

A new file with neither a Latin counterpart nor a date (say a new Common used by a new feast)
can't be traced to its days, so every day in its language is made again.

## Sources of the translations here

- English (`missa/English/…`, `horas/English/…`): Scripture from the Douay-Rheims; the prayers
  and the rubrics (Ash Wednesday, Holy Thursday, the Chrism Mass) translated for this app.
- Spanish (`…/Espanol/…`): Scripture from the Straubinger Bible (Biblia Platense); the
  Martyrology entries translated from Divinum Officium's English; the rest translated for this app.
  `missa/Espanol/Tempora/Quad6-6*.txt` only puts the reference of the Easter Vigil Epistle on its
  own line (Divinum Officium's file showed a stray "!").
- French (`…/Francais/…`): Gospels and Epistles from the Crampon Bible; the rest translated for
  this app (Sirach 24 from the Vulgate). In `missa/Francais/Tempora/Quad6-0.txt` the Palm Sunday
  Passion, which Divinum Officium gave whole in one section, is split where the Latin splits it.
- German (`…/Deutsch/…`): translated for this app (Job 19 from the Vulgate).

Translations made for this app should be checked by a native speaker.
