# The Dominican Office of 1954 and 1909

Written 15 Dec 2026. Two new versions under Rite → Dominican: **Dominican 1954** and **Dominican 1909**, beside
Dominican 1962. Office only (no Mass).

## Step A — done (15 Dec)

**What it is.** Every Hour (Matins to Compline) of every day from 1 November 2026 to 31 December 2027, in both
versions, as dominicanrite.com gives it. Outside those dates the app says it has no texts for the day.

**How it is made.**
1. dominicanrite.com serves each day as a ready-made file (`data/office/YYYY/MM-DD.json` for 1954,
   `data/office1909/...` for 1909) that points into a shared store of texts (`common.json`, `psalter/*.json`).
   These were downloaded once, slowly (one file at a time).
2. `scripts/py/opold.py` turns them into `sources/dominican-old/<op1954|op1909>/` (gzip JSON: `days`, `la`, `en`).
   Their markup becomes the app's (rubrics, initials, verse numbers); the choice marks of the 1909 text become
   short labels ("In choro:" / "Extra chorum:", "Sacerdos:" / "Non sacerdos:"); their notes in English are left out.
3. **The English is not the site's.** `scripts/py/doindex.py` pairs every Latin text of Divinum Officium (all its
   versions: Roman 1570–1960, Dominican, Monastic, Cistercian; Office and Mass) with its translation, and each
   Latin line of the Dominican day gets the translation of the same Latin. Verses of Scripture with no match get the
   Douay-Rheims verse (from the Vulgate verse with the same words). A line with no match keeps its Latin and is
   marked as untranslated (the app shows it like DO's own untranslated lines).
4. `src/opold.ts` gives the days to the app in the same form as DO's days (`src/day.ts` calls it for these two
   versions); `scripts/build.ts` skips dates outside the range.

**How much has a translation** (share of all the text said in the 14 months):

| | 1954 | 1909 |
|---|---|---|
| English | 87% | 71% |

What is missing is mostly the Dominican proper texts (hymns, lessons and responsories of Dominican saints): DO
has those files in Latin only (its English files for them are empty).

**A warning about "1954".** dominicanrite.com's 1954 Office calls most days by the ranks of 1960 (I.–IV. classis)
and its texts are mostly Divinum Officium's Dominican 1962. It is close to our Dominican 1962, not a true Office
of before 1955. The 1909 version is the real older Office (Duplex, Totum Duplex, Semiduplex …), but 45 of its days
say "Sanctorale in præparatione" (the saint not done yet, the Office of the season given instead).

## Report: other languages from Divinum Officium

The same matching works for any language DO has. The table gives the share of the text said in the 14 months that
would have a translation (lines that DO gives in English inside another language's files are not counted).

| Language | 1954 | 1909 |
|---|---|---|
| Italian | 87% | 70% |
| Polish | 87% | 70% |
| French | 86% | 70% |
| Spanish | 86% | 70% |
| Portuguese | 85% | 69% |
| Czech | 81% | 67% |
| German | 80% | 67% |
| Hungarian | 80% | 66% |
| Vietnamese | 76% | 65% |
| Dutch | 42% | 31% |

**The five easiest:** Italian, Polish, French, Spanish, Portuguese — about as complete as the English. Each needs
only `python3 -I scripts/py/opold.py <download dir> en it pl fr es pt` (a few minutes) and the language added to
`op1954:` / `op1909:` in the publishing settings; about 3 MB more (compressed) per language and version. The
Scripture fallback has Bibles for French, Spanish and Portuguese (and German); Italian and Polish would need one.
Nothing has to be translated by hand: the gaps are the same Dominican texts that English lacks.

**Done (15 Dec).** Italian, Polish, French, Spanish and Portuguese for both versions; Czech, German and Hungarian for
1954 only (`python3 -I scripts/py/opold.py <download dir> it pl fr es pt cs de hu`, then the 1909 cs/de/hu files
left out). Distinct lines matched — 1954: it 78%, fr 77%, pl 76%, es 76%, cs 72%, pt 70%, de 65%, hu 64%; 1909: pt 74%,
it 71%, fr 71%, pl 69%, es 69% (English, for comparison: the figures above, weighted by use, are higher). Nothing was
translated anew: a line with no match shows its Latin, marked. The Christmas-week feasts of 1909 (fill.json.gz) carry
the same languages from DO; the commemorations put together for other years (step B 4) are in Latin and English only.

## Step B — a calendar of our own, for any year

**Goal.** The app works out the Office of any date itself, as Divinum Officium does, instead of reading
14 months of ready-made days.

**Sources found (all on archive.org, text readable):**
- *Breviarium juxta ritum S. Ordinis Prædicatorum*, Cormier, 1909, two volumes, with the *Rubricæ generales*
  (`BrevariumIuxtaRitumSacriOrdinisPraedicatorum`). The rules for 1909.
- The same Breviary of 1894 (`BreviariumIuxtaRitum`), to compare.
- Dominican *Ordo divini officii* for 1912, 1915 and 1944 (KUL Lublin scans), and older years: real years to test
  the rules on.
- dominicanrite.com's 14 months: a second test (every difference is checked in the book).

**Still needed:** a Breviary of 1924 (Theissling) or any edition 1930–1954, with its *Rubricæ generales*, for a true
1954 version.

**The steps:**
1. **Calendar — first draft done (15 Dec).** `scripts/py/opcal.py` writes `sources/dominican-old/calendar-op1909.json`:
   - `fixed`: every date with its feasts `[title, rank, source]`. 322 dates have a feast: 263 read from the site's
     1909 Office, 59 filled from the 1939 Missal calendar (`web/js/devotions/kalendar-op.js`) where the site had a
     Sunday or a season day. 44 dates have none (mostly days in the octaves of Epiphany and Easter, and Lent).
     Source "site" is reliable; "1939, check" needs the 1909 rank and date checked in the Breviary.
   - `moved`: 33 feasts the site moved to another day ("translatum"); each is put back on its own date.
   - `movable`: 11 feasts reckoned from Easter or a weekday, with their rule (e.g. Patronage of St Joseph:
     3rd Sunday after Easter). The rules match the site's dates; three are marked "check".
   - Checked against the 1909 Breviary's own alphabetical index of feasts (scan text): 224 feasts agree on the
     date; 17 are on another date and 13 were not found (`index_elsewhere`, `index_added`). Some of these are
     reading errors of the scan, some real; each is to be looked up on the Breviary's page.
   - `differ_1939`: 69 dates where the 1909 and 1939 calendars have a different main feast (normal: the
     calendar changed between them). Useful for a true 1954 calendar later.
   The 1954 calendar already exists in the app (`kalendar-op.js`, from the 1939 Missal with later feasts).
2. **Rules.** Occurrence (which feast wins), concurrence (whose Vespers), transfers, octaves, commemorations, the
   Saturday Office of Our Lady, the Little Office and Office of the Dead days, preces, suffrages — written from the
   *Rubricæ generales* (my own code, not anyone else's).
   **First draft done (15 Dec):** `src/op1909rules.ts` (`office1909(date)`: the day's Office, its rank, its
   commemorations, and the date a moved feast came from). Tests: `scripts/op1909check.ts` agrees with the site on
   381 of 381 days (100% since 17 Dec; the 45 days the site marks "in præparatione" are not counted). The last
   misses were four home dates taken from the 1939 calendar, now read in the 1909 Breviary (Bl. Aimo Taparelli
   21 Feb, Bl. Ambrose Sansedoni 22 Mar, the Stigmata of St Catherine 3 Apr, Bl. Peter Sanz 27 May), and a saint
   named Maria (Bl. Louis-Marie Grignon) counted as a feast of Our Lady when moved feasts are ordered. `scripts/op1909ordo.ts` reads the 1913 Ordo (the scan labelled 1912): its columns are
   jumbled, so only the named Sundays can be dated; there the Ordo keeps the Sunday over feasts, which is the 1913
   reform, not 1909, so the Ordo cannot test the 1909 Sunday rule. No Ordo of 1915 or earlier is in hand.
   Since 17 Dec also from the Rubricæ: concurrence (`vespers1909`, § XXV: whose Vespers, or split "a Capitulo"),
   the common memories at Lauds and Vespers (`suffragia1909`, §§ XXXII–XXXIII: Our Lady on Saturdays and Sundays,
   St Dominic on Tuesdays, St Thomas on Wednesdays, the Sacrament on Thursdays, the Cross in Paschaltide) and the
   Preces (`preces1909`). Against the 14 months: Vespers 328 of 355 evenings (the rest mostly two Duplex feasts in a
   row, where the site gives the first its second Vespers and the Rubricæ, n. 10, split them: check), the memories
   of Our Lady and the Cross 750 and 751 of 762 Hours, the Preces 756 of 762.
3. **Texts.** The psalter, the Proper of the Season, the Proper of the Saints and the Commons, in Latin, taken from
   the stores already made (`sources/dominican-old/`), filled from the 1909 Breviary's text where a feast is not in
   the 14 months.
   **Started (15 Dec):** list of what the rules need in 2027–2050 that the 14 months lack:
   - the Sundays after the Octave of Epiphany. Each one is impeded by a feast in every year 2027–2050, and no free
     weekday falls in those weeks, so only their commemoration is needed (Benedictus and Magnificat antiphons, prayer).
     Done: `scripts/op1909extra.ts` → `sources/dominican-old/op1909/extra.json`. The Dominican count is one behind
     the Roman (Dominican Sunday IV after the Octave = Roman Sunday V, 1909 Breviary p. 289 ff.); Latin and English
     from Divinum Officium with its "praedicatorum" wording.
   - Christmas week and the Holy Name of Mary: done (15 Dec), `scripts/op1909fill.ts` →
     `sources/dominican-old/op1909/fill.json.gz` (read by `src/opold.ts` over the site's days). St Stephen, St John,
     the Holy Innocents and the Holy Name of Mary from DO's Dominican Office (St Stephen's antiphons agree with the
     1909 scan), spelt with j; St Thomas Becket, St Silvester and the octave days from DO's Roman Office of 1906
     (check against the 1909 Breviary, vol. 1 pp. 771–797). In the 14 months this fills 2026-12-26 to 31,
     2027-01-04 and 2027-12-26 to 31. The rules now keep these five feasts at their full rank (the scan has their
     whole Office).
   - still missing: Bl. Zdislava (3 Jan): DO has no Office of hers; the 1909 index sends her to the "Nova Pars"
     p. 98, not in the scan. SS. Protus and Hyacinth (11 Sept, 2042 and 2048 only).
4. **The Hours put together** for any date from 1–3, as Divinum Officium does.
   - **Done (15 Dec), first form.** `src/opold.ts` builds a day of any year from a "model" day of the 14 months
     with the same Office (same title, or same Sunday or feria and weekday). Lauds and Vespers get the
     commemorations the rules name: the Sundays after Epiphany from `extra.json`, others from a site day that
     commemorates the same Sunday or saint, else the antiphon and prayer of the saint's own day. The end of the
     Incipit (Allelúia or Laus tibi Dómine) follows the season. 2028–2032: 1789 of 1827 days (97.9%) are built;
     in 2028, 63 of 1165 commemorations show their name only. Missing: Lent and Advent ferias the 14 months do not
     have, Bl. Zdislava, some Sundays. Since 17 Dec a built day takes the evening of the Office the rules give
     (concurrence), with its commemorations, the common memories and the Preces; the weekday memories (St Dominic, St
     Thomas, the Sacrament, Our Lady on Saturday) show their name only. Other seasonal parts not adjusted (check).
5. **Test** against the Ordos of 1912 and 1915 and against the 14 months; then the app uses it for every year.

Size: several sessions; the rules (2) are most of the work. Step 1 can start with the sources above.

## 1954 for any year (15 Dec)

The site's "1954" uses the classes of the 1960 rubrics (I–IV), but keeps the Order's older feasts (Duplex,
Semiduplex, Simplex) even on the ferias of Lent and the Ember days. `src/op1954rules.ts` reads its calendar from the 14
months themselves (a feast seen only as a commemoration gets the class the site's wording implies, or the 1909
calendar's) and applies 1960-style precedence; `scripts/op1954check.ts` compares: 426 of 426 days agree on the Office
and on the commemorations. The rules were inferred from those same days, so other years are the real test (check).
DO's own Dominican 1962 calendar was tried first and agreed on only 307 of 426 days.

A day of another year is built as for 1909, from a day of the 14 months with the same Office (`src/opold.ts`). A
weekday with no texts of its own (after the Epiphany, Septuagesima, Eastertide, after Pentecost) that the 14 months
lack is taken from another week's same weekday, with the collect of its own week's Sunday; the readings of Matins are
then another week's (check). Sundays after the Epiphany left over in November use the January ones and back.
2028–2032: 1713 of 1827 days (93.8%). Missing: Lent and Advent weekdays the 14 months do not have (each has its own
texts), and a few II-class feasts the 14 months show only as commemorations (St Thomas Aquinas, St Mark, St James,
the Immaculate Heart, the Seven Founders, St Peter Damian) when they fall on a weekday.

