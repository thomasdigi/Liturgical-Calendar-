# Plan: the Ambrosian rite, working like Divinum Officium

**Goal.** Choose a date, choose Mass or an Hour, and get the whole text of that day, put together automatically,
in Latin and English: the right Mass (Proper only or the full Mass with the Ordinary), and each Hour of the Office
(Matins, Lauds, Prime, Terce, Sext, None, Vespers, Compline) with its psalms, antiphons, hymn, prayers, seasonal
changes and commemorations. This is what Divinum Officium does for the Roman rite.

Written 15 Dec 2026. Each step ends with checks (`npx tsc --noEmit`, `npx vitest run`, a look in the browser) and
a line in the ROADMAP progress log. Places where the books are unclear say "check" and go to ROADMAP "To check".

## Where we are now

| Part | State |
|---|---|
| Mass: Ordinary (1954) | Done, read from the page images |
| Mass: Proper (1954) | Every Mass of the book is in, from OCR; not yet proofread page by page; every day of the year has its Mass (16 Dec); a few Masses lack their opening chant or prayer from the scan; scan noise cleaned 16 Dec, openings read from the page images (about 100 texts still open oddly, mostly rubric scraps) |
| Mass: calendar | Done (`ambrosian-day.js`): the date chooses the Mass on about 9 days in 10 |
| Mass: Ordinary and Proper together ("Full Mass") | Not yet: the Ordinary and the Proper are separate parts |
| Office: Prime, Terce, Sext, None | The ordinary weekday form (Diurnal 1882, pp. 1–27); Terce, Sext and None add the day's prayers (of First Vespers: I, II, the last) and, on saints' days from a Common, the Common's short reading, responsory and chapter. On the days of the season with parts of their own (Advent, Christmas, the Epiphany and 7 January, the Holy Name, Eastertide, the Ascension, Pentecost, Corpus Christi, the Sacred Heart, the Dedication) the season's short reading, responsory and chapter, and the hour's own prayer where the book gives one (16 Dec). Not yet: the own prayers of Terce and Sext on the weekdays of Lent, Holy Week, the Exceptatus days' litanies, the Advent V epistle (page damaged), and the saints with their own (St Charles) |
| Office: Vespers | Done for every day of the year: the weekdays, the Proper of the Season, the Proper of the Saints (all the saints with their own parts, Our Lady's feasts, the Archangels), the Commons, and 126 saints' own prayers, chosen by the date. Left: a few small own parts (see ROADMAP To check 79) |
| Office: Compline | Done, with its seasonal forms, Good Friday and Easter Day |
| Office: Matins and Lauds | Nothing: no source yet |
| Office: calendar (which Office, first and second Vespers, commemorations) | Not yet |

Rough measure (16 Dec, evening): the Mass is about 92% done (every day has its Mass); Vespers about 98%, Compline about 97%, Prime to None about 80% (the day's prayers, the Commons and the season's own parts are in; Lent's weekday prayers and Holy Week are not), Matins and Lauds 0% (no source): the Office about 65%; the whole rite about 76%.

## The sources

**Have (all on archive.org unless said):**
1. *Missale Ambrosianum* 1954 (`missale-ambrosianum-1954`): the Mass. The 1912 Missal (`missaleambrosian0000antm`) to check.
2. *Antiphonale Missarum Mediolanensis* 1935: the chants of the Mass, to check their words.
3. *Diurnum Ambrosianum* 1882 (`diurnumambrosia00unkngoog`, 663 pages): Prime to Compline **for the whole year**, with its Proper of the Season and of the Saints. Its scan text is usable but has errors; read hard places on the page images.
4. *Liber Vesperalis* 1939 (`liber-vesperalis-ambrosiano_202603`): Vespers for the whole year, later and closer to 1954 than the Diurnal. Hymns and prayers read well; the chant texts must be read from the images.
5. *Psalterium Ambrosianum* 1957: the psalms as the Ambrosian books print them.
6. *Calendarium Ambrosianum* for 1864 and 1868 (Google Books scans on archive.org): the yearly Ordo, which says day by day which Office and Mass are said. It shows the rules at work.
7. Maraschi, *Le particolarità del rito ambrosiano* (1938): the rules explained.
8. *Calendario rito ambrosiano antico* 2021 (archive.org): a modern day-by-day calendar for the old rite, to test the app's calendar against, day by day.

**Missing (needed from you):**
1. **The *Breviarium Ambrosianum*** (any edition 1896–1960, all four parts if possible). Without it there can be no Matins or Lauds (their psalms, readings, responsories and hymns), and the general rubrics of the Office are only known second-hand. This is the one book that matters most.
2. **The Office of the Dead** in your Drive (67 MB), split into PDFs under 10 MB each.

## The steps

### Part A — the Mass (first)
- **A1. Full Mass.** The "Propers only / Full Mass" buttons work for the Ambrosian rite: the Ordinary of 1954 with the day's Proper put in its places (Ingressa, Oratio super populum, Lesson, Psalmellus, Epistle, Hallelujah or Cantus, Gospel, Antiphona post Evangelium, Oratio super sindonem, Offertory, Creed, Oratio super oblatam, Preface, Confractorium, Transitorium, Oratio post Communionem). Gloria and Creed by the rubrics; no Mass on the Fridays of Lent. **Done 15 Dec** (web/js/rites/ambrosian-full.js), except: Gloria and Creed are still shown with the Ordinary's rubric “if it is to be said”, and Masses taken from the Common do not yet fill in the Common's parts (A3).
- **A2. Commemorations.** The commemorated saint's three prayers added after the day's prayers, as the Missal's rubrics say.
- **A3. The missing Masses.** The feasts with no text (St Charles, the Presentation, St Barnabas, St Basil and others in HANDOFF), the Lent Sundays, and the partial Masses (St Syrus), read from the page images.
- **A4. Proofreading.** Every Mass against the page images, worst first (parts whose heading swallowed the text, words in no word list, "check title"). Chant words checked against the 1935 Antiphonale.
- **A5. Calendar test.** Compare the app's Mass of every day of a year with the 2021 calendar of the old rite; fix the rules where they differ.

### Part B — the Office
- **B1. The Office engine.** Begun 15 Dec: `web/js/rites/ambrosian-office.js` chooses Vespers by the date; `scripts/py/ambadv.py` builds a day's Vespers from the weekday Vespers and the day's parts. One function that builds an Hour for a date, as Divinum Officium does: the weekday psalter (the ordinary form), then the proper of the season or the saint laid over it (antiphons, hymn, chapter or *epistolella*, responsories, prayers), then the Common for saints without their own texts, then commemorations. The date chooses the Hour's text; the Part menu still lets you choose another.
- **B2. Vespers for the whole year** from the Vesperal (1939), checked against the Diurnal (1882): first the Proper of the Season (Advent to the last Sunday after the Dedication), then the Saints, then the Commons. *Done 15 Dec:* the whole of Advent (pp. 49–89, with the ferias de Exceptato), and Christmas Eve and Day; the Christmas season to the Purification (pp. 99–180), from source files in scripts/ambvesp/, chosen by the date; Septuagesima, Lent, the Annunciation and Holy Week to Good Friday (pp. 180–284), chosen by the date. Still missing in that part: the saints that take the Common (Martinian, 3 Jan; Faustinus and Jovita, 4 Jan).
- **B3. Prime to None for the whole year**: the proper *epistolellae*, short responsories and prayers from the Diurnal.
- **B4. The Office calendar**: which Office each day, first and second Vespers and which gives way, commemorations, the Saturday Office of Our Lady, the ferias de Exceptato, Holy Week. Rules from the Calendarium (1864/1868) and Maraschi, checked against the 2021 calendar.
- **B5. Compline**: the proper changes on feasts and in seasons. *Done 16 Dec* (the feasts' short form, Lent, Good Friday, Easter, the anthems of Our Lady).
- **B6. Matins and Lauds**, when the Breviary comes (see "Missing").
- **B7. The Office of the Dead**, when its PDF comes.

### Part C — the page
- No new buttons. The Ambrosian Office uses the same Hour choice as the Roman Office if it fits; otherwise the Part menu as now.
- Each Hour shows in its title which day's Office it is, and a red note for commemorations and anything marked "check".

## A cheaper way of working (from 21 Dec 2026)

Written 15 Dec, after Vespers of the Proper of the Season. That work cost too much: each Office was read from page
images and written by hand, with my own English for every text. From now on, scripts do the reading and the first
draft, and I fix only what a script marks.

### Where the cost went
1. Reading chant pages as images (the scan text breaks sung words into syllables).
2. Writing each Office by hand, with new English for each antiphon, responsory and prayer.
3. Building, checking and committing one Office at a time.

### The new method
1. **Rejoin the syllables by script.** `scripts/py/ambtext.py` (to write): takes the Vesperal's scan text
   (`lv.txt`, made from the archive.org text) and rejoins the chant syllables ("Ne- mo * te con-dem-ná-vit" → "Nemo *
   te condemnávit"), drops the music garbage, and writes one clean text file per page. Words that are in no word list
   are marked. Images are opened only for marked words, never for a whole page.
2. **Drafts by script.** `scripts/py/ambdraft.py` (to write): reads the clean pages of a feast and writes the
   source file for `ambvesp.py` (the format in `scripts/py/ambvesp.py`). Most saints are lists of references
   ("ANT. Subjécit pópulos, 446", "ORATIO I. Deus qui, 428"): these become `@copy` / `@use` of texts already
   built. Prayers printed in full are taken from the clean text. Anything it cannot place it writes as `! check:` with the page.
3. **English by script first.** `scripts/py/amben.py` (to write): matches each Latin text (prayers, antiphons,
   responsories, hymns) against the Latin of Divinum Officium (in `vendor/divinum-officium`, allowed for English)
   and the texts already translated in `scripts/ambvesp/`; takes the English when the Latin is the same or nearly the
   same. Psalms and Bible antiphons from Douay-Rheims. Only what is left is translated by me, in one batch per month,
   in short plain English.
4. **Bigger batches.** One build, one check (`tsc`, `vitest`, a test of the dates) and one commit per batch, not
   per Office. Batches: the Commons first (the saints refer to them), then the saints by month.
5. **The 1830 Breviary as a second reading.** If its text comes (see below), a script compares each prayer with
   it and marks differences, instead of me reading the image.
6. **Short reports.** Status in a line or two per batch; no checking output printed in full.

### Test of the method (15 Dec)
- `scripts/py/ambtext.py` (written): reads archive.org's page text of the Vesperal (hOCR search text and page index,
  not the old `lv.txt`, which has no page breaks) and joins the chant syllables. On Christ the King (pp. 425–433,
  already done by hand): 88% of the words of the chant texts come out right, 6 of 14 texts whole. Prayers, rubrics
  and psalms printed in plain type come out almost clean; the large first letter of each piece is always lost (easy
  to restore); hymns in two columns come out with their lines mixed (the order must be put right by hand, or the
  hymn taken from DO when it is the same).
- `scripts/py/amben.py` (written): of the 792 texts already translated by hand, DO or Douay-Rheims would have given
  271 (34%); of 173 antiphons it found, 161 agree with the hand English, 12 are wrong matches (the near-match search),
  so its English must be read over.
- Sample: the Common of one Apostle, First Vespers (pp. 443–448), made this way: 2 page images opened (for two
  unclear lines) instead of 6; 5 of 11 texts got English by script. `ambdraft.py` was not written: the drafts still
  need a person to put the pieces in order, so writing it would save little.
- Estimate: about half the reading cost of before for each Office; the English is still most of the remaining
  work (about two thirds of the texts).
- **The middle way (decided 15 Dec 2026).** No new hand English for texts found only in the Ambrosian books. English
  is given only where Divinum Officium or Douay-Rheims has it (found by `amben.py`, adjusted where the Latin
  differs); otherwise the source has `~` as the English, and the app repeats the Latin in grey, with the note “Lines
  in grey have no translation yet: the Latin is repeated.” A responsory with any line not found is left whole in
  Latin. The texts translated earlier keep their English.
  31 Dec 2026: the texts left with `~` (about 1000 in the Vespers and Little Hours) now have our own English, kept
  in `scripts/py/amben-own.json` (Latin → English) and filled in by `amben.fill_own` when ambvesp.py and ambhorc.py
  write their files. New `~` texts stay in grey until they are added there.

### Order of work
1. Week 1, day 1: write `ambtext.py` and `amben.py`; test them on pages already done (Christ the King, pp. 425–433),
   where the right text is known, to see how often they are wrong.
2. Day 1–2: the Commons (Vesperal pp. 443 on): Apostles, Martyrs, Confessors, Virgins, Holy Women, Dedication, Our
   Lady. These hold most of the texts the saints use.
3. Days 2–4: `ambdraft.py`, then the saints month by month (Vesperal pp. 441–~800), and the date chooses them
   (`ambrosian-office.js`: saints over the psalter weekday; Sundays and great days as the calendar of the Mass says
   in `ambrosian-day.js`, which already ranks the saints).
4. Day 5: commemorations (a saint on a Sunday: antiphon and prayer after the Sunday's), and the to-check list.
5. Then, as sources come: B3 (Prime to None proper parts, from the Diurnal 1882 scan text by the same scripts), B6
   (Matins and Lauds), B7 (Office of the Dead), and A2–A5 for the Mass.

### Resources to get for me
In order of use. Put files in your Google Drive (I can read Drive) and tell me their names.

1. **Breviarium Ambrosianum, 1830 (Google Books, EPUB):** Pars Hyemalis (id EMUHAAAAQAAJ), Vernalis
   (hM8HAAAAQAAJ), Aestiva (388HAAAAQAAJ), Autumnalis (N9AHAAAAQAAJ). Google asks for a CAPTCHA, so only you can
   download them: open each link, choose "Download EPUB" (if there is no EPUB, choose PDF), and upload to Drive. Use: a
   second reading of every saint's prayer and antiphon, and the first text of **Matins and Lauds** (B6), for which
   there is no other source yet. It is older than 1939 (no Christ the King, Sacred Heart, etc.), so it checks; it
   does not replace the Vesperal.
2. **Any Breviarium Ambrosianum of 1896–1960**, if you find one with a text layer or EPUB (Google Books, archive.org,
   Biblioteca Ambrosiana, Internet Culturale, e-rara, BSB/MDZ). Search words: "Breviarium Ambrosianum" with
   1896, 1902, 1914, 1924, 1932, 1957. This would be the right edition for Matins and Lauds.
3. **The Office of the Dead** already in your Drive (67 MB): split into PDFs under 10 MB each (any free PDF splitter).
4. **A 1950s Ambrosian Ordo (Calendarium or Ordo divini officii) of any year**, if found: it shows which Office and
   which commemorations each day, and would replace guessing in B4.
5. Not useful (checked 15 Dec): the 1539 Breviary on archive.org (Gothic type, the OCR is unreadable, and too
   old); churchofambrose.com (blocked); the Little Office page at ember.dpgu.me (not needed for Vespers).

The Vesperal 1939, Diurnal 1882, Missal 1954 and Psalter 1957 are already on archive.org and need nothing from you.

## Order for this week (15 Dec, done)
1. A1 Full Mass (today). Done.
2. B1 the Office engine, with B2 Vespers of the Proper of the Season (Advent and Christmas first).
3. B2 continued (the rest of the year), then B3 and B4.
4. A2–A5 between the Office steps, as rests from the long reading.
5. B6 and B7 as soon as the sources arrive.
