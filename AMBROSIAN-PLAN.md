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
| Mass: Proper (1954) | Every Mass of the book is in, from OCR; not yet proofread page by page; about 10 feasts and some Lent Sundays missing or partial |
| Mass: calendar | Done (`ambrosian-day.js`): the date chooses the Mass on about 9 days in 10 |
| Mass: Ordinary and Proper together ("Full Mass") | Not yet: the Ordinary and the Proper are separate parts |
| Office: Prime, Terce, Sext, None | The ordinary weekday form only (Diurnal 1882, pp. 1–27); no proper of the day |
| Office: Vespers | The seven weekdays (1830) and Christmas (Vesperal 1939); no other feasts |
| Office: Compline | Done, with its seasonal forms |
| Office: Matins and Lauds | Nothing: no source yet |
| Office: calendar (which Office, first and second Vespers, commemorations) | Not yet |

Rough measure: the Mass is about 80% done, the Office about 25%, the whole rite about 50%.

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
- **B5. Compline**: the proper changes on feasts and in seasons (already partly in).
- **B6. Matins and Lauds**, when the Breviary comes (see "Missing").
- **B7. The Office of the Dead**, when its PDF comes.

### Part C — the page
- No new buttons. The Ambrosian Office uses the same Hour choice as the Roman Office if it fits; otherwise the Part menu as now.
- Each Hour shows in its title which day's Office it is, and a red note for commemorations and anything marked "check".

## Order for this week
1. A1 Full Mass (today). Done.
2. B1 the Office engine, with B2 Vespers of the Proper of the Season (Advent and Christmas first).
3. B2 continued (the rest of the year), then B3 and B4.
4. A2–A5 between the Office steps, as rests from the long reading.
5. B6 and B7 as soon as the sources arrive.
