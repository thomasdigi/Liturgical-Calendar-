# Handoff for a new chat

Read this file first, then ROADMAP.md (progress log, "To check", what is left for each rite).

## What the user asked for
"Completely finish Slavonic and Ambrosian, and say how close each is to finished." Work in small steps and publish each one.
Later (15 Dec): "continue the work on the Ambrosian rite, Slavonic and Sarum… Add as much to the office and the mass as you can. Then make a list of all the sources you would need to complete the project for those three rites." The list is in ROADMAP "Sources to give me" and in the 15 Dec chat reply.

## How to talk to the user
- The user is a beginner: explain simply.
- Never say thank you. Do not pretend to have emotions. Never use the word "hope".
- Give a short status line if the user has not heard from you for a while.
- When asked for a report, say how close each rite is to finished, in plain words.

## Rules for the work
- Make minimal changes. Design stays simple and quiet: no clutter, no new buttons.
- English is the default UI language. Via Petri, Angelus and Regina Caeli stay in Latin.
- Latin may come from any source.
- English may come from: my own translation, Divinum Officium, Douay-Rheims, public-domain books (Warren 1911-13 is fine).
- Never copy English from: Saint Dominic Missal, Herder, dominicanrite.com, SSPX, the 1964 English Rituale, the 1962 Priest's Ritual, domvsdei, Renwick's Sarum. Eger's 2020 English is for checking only.
- Do not work around blocked sites: SSPX bot protection, CPDL's Cloudflare check, gregobase (denied), HathiTrust (403), web.archive.org (blocked). Avoid the revised Butler and modern saint sites. Do not hammer the Wikisource API.
- Be thorough with rubrics. Say "check" where unsure. No notes about checking translations with a native speaker.
- UI strings go in `translations/app.tsv` (columns: en de fr es la pt), then run `npm run translations`. Never edit `web/js/ui/*.js` by hand. Do not write `t(cond ? 'x' : 'y')`: use an object map.
- Bump `SHELL` in `web/sw.js` when JS or JSON changes (now `shell-v64`).
- Use `python3 -I` for scripts. No subagents unless asked. Use `mv`, not `rm -r`.

## ROADMAP.md layout
Order: "## Progress log" (just before "## To check"), "## To check" (points 1-54 now), "## Possible mistakes in Divinum Officium (for you to check)", "## Ideas to consider". When a point is checked: remove it, add a log line, renumber.

## Checks before publishing
- `npx tsc --noEmit`
- `npx vitest run` (254 tests). Do not pipe it into `tail`: that hides failures. Save the output to a file and grep for "Tests".
- Local test: `PORT=8765 npx tsx scripts/serve.ts`, then stop it with `pkill -f scripts/serve.ts`. In Playwright set `localStorage.tourSeen='1'`. In a fresh container `data/` does not exist: make it and write `data/local-texts.json` (the sha1 of every `texts/**/*.txt`, as `scripts/localtexts.ts` does), or the server spends a very long time on its first start. Book rites in the URL: `?date=2026-12-24&view=office&rite=ambrosian`.
- The user hates failed builds. Watch the build after each merge.

## Publishing (all via `gh api`; GraphQL does not work)
1. Branch: `ccr-e654eeb0-cndvf1` (this session). Merging into main is allowed (user, 1 Jan 2027). Commit, then `git push -u origin <branch>`.
2. Open the PR: `gh api repos/thomasdigi/liturgical-calendar-/pulls -X POST -f head=<branch> -f base=main -f title=... -f body="$B" --jq .number`
3. Merge (retry in a loop): `gh api -X PUT repos/thomasdigi/liturgical-calendar-/pulls/$N/merge -f merge_method=merge --jq .merged`
4. `git fetch origin main` and `git rev-parse origin/main`.
5. Watch the build in the background (`run_in_background`, no foreground sleep): poll `gh api "repos/thomasdigi/liturgical-calendar-/actions/runs?head_sha=<sha>"` until no run is queued, in progress, waiting or pending, and report the result.
- Cancelling workflow runs is denied: do not retry.
- Commit message ends with the attribution lines given by the session. PR body ends with the "Generated with Claude Code" line and the session link. Put no model names anywhere else.
- `vendor/divinum-officium` and `scripts/_audit_mass.ts` stay uncommitted on purpose (the user asked for this). If a stop hook complains about untracked files, answer that these two stay uncommitted.
- The user's email is private.

## Where things are
- Ambrosian: `web/js/rites/ambrosian*.js` (Mass, Vespers, Compline, Little Hours, calendar `ambrosian-day.js` and `ambrosian-days.js`). Christmas Vespers in `web/ambrosian/vesp-nat1.json` and `vesp-nat2.json` (made by `scripts/py/ambnat.py`). The book pages are in `web/js/bookrite.js`. Ambrosian and Sarum use the normal day page; the date chooses the Mass.
- Sarum: `web/js/rites/sarum*.js`; the calendar is `sarum-day.js` (date → Mass).
- Little Offices of Our Lady (nine): `web/js/rites/parvum-*.js`. Built by `scripts/py/lobvm.py <big.tex>` (the .tex of lobvm.com's Big Book), which then runs `scripts/py/parvumen.py`. Do not rebuild from the .tex without need: parvumen.py works on the files as they are and is safe to run again. parvumen.py holds LATIN_FIX (misprints, per office), PREFIXES (season labels before antiphons) and the Sarum suffrages note; the English table is `scripts/py/parvum-en.tsv` (a row starting with "=" replaces a match). Since 31 Dec every line of all nine has English (test/parvum.test.ts checks it).
- Liber Vesperalis 1939 on archive.org: `liber-vesperalis-ambrosiano_202603`; page images `https://archive.org/download/liber-vesperalis-ambrosiano_202603/page/nN.jpg`, book page P is image n(P+14). Its scan text is good for hymns and prayers, broken into syllables for chant: read chant from the images.
- Slavonic: `web/js/rites/slavonic*.js`, Masses in `web/slavonic/slv-*.json`, the word list for the day page in `web/slavonic/dict.json` (about 4800 texts), matching in `web/js/slavonic-day.js`.
- The scripts that built the Commons, votive and Dead Masses (15 Dec) are kept in `scripts/py/` (slvcut.py cuts the OCR, domatch.py matches to DO files, dotext.py reads DO, slvbuild.py builds the JSON, word list and menu, slvfix2.py fixes lost first letters; commap/votmap/defmap.json are the matches). The OCR is the djvu text of archive.org `rimski_misal_staroslavenski_1927` (Commons: lines 78594–82246; Our Lady and votive: 82246–86917; Dead: 88116–88905). The older scripts are gone. To redo them: OCR of Vajs's 1927 Missal (archive.org scan), find each Mass by its date heading ("V dan 29 Sektebra") or by the Epistle and Gospel references, cut the sections (Introit, Collect, Epistle, Gradual, Gospel, Offertory, Secret, Communion, Postcommunion), and match each to the Divinum Officium Latin of the same part.

## State of the work (15 Dec 2026)
### Ambrosian: about 93%
The full plan, step by step, is in AMBROSIAN-PLAN.md (follow its order). From 21 Dec use its section "A cheaper way of working": scripts read and draft, images only for marked words, English matched from Divinum Officium first.
Done: all Vespers and Little Hours texts in English (own English in scripts/py/amben-own.json since 31 Dec), the whole Mass Proper (1954 Missal), Full Mass (the Ordinary with the day's parts, `web/js/rites/ambrosian-full.js`), the date picks the Mass on about 90% of days, Prime to None (Diurnum 1882), weekday Vespers, Christmas Vespers (Liber Vesperalis 1939), Compline.
Missing:
- Matins and Lauds: no source.
- (Done since 15–18 Dec: the Vespers of every season and feast from the Liber Vesperalis; a sweep on 2 Jan 2027 finds proper Vespers or a Common on every day of 2027–2029, and a Mass on every day.)
- Scan debris: about 120 places cleaned across the Missal on 1 Jan 2027 (local Propers and Votive Masses included); brackets like [mysteri]is and […] are deliberate marks, not debris.
- The feast Masses and Sundays now all have their text (31 Dec). Holy Week, Easter Day, Easter week (one file per Mass now), the Ascension and Pentecost were rebuilt from the pages on 31 Dec, and about 170 mangled first words repaired. Holy Thursday's proper Canon parts are done too, Good Friday was rebuilt in order (86 parts), and Holy Saturday now has the whole Exsultet, the Lessons and Canticles and the blessing of the Font read from the pages, with English. The openings of ROADMAP 121 are done except one guess ("Fóveat"). The Pentecost Vigil Mass part is done too. Done 1 Jan 2027: the blessing of water and Asperges at the end of amb-395; Holy Saturday's Mass for the baptised (amb-61; amb-62 held only a second copy of the Ordinary and is removed); Candlemas (amb-390) and the Palm Sunday blessing of branches (amb-391), which had been run together; the 21 “check title” titles; the Lent weekday Masses that start at the Cantus are probably right (the book gives only the day's own parts).
- The Office of the Dead (Drive file 1_l_mpaShcq0Qf10CiNuzacQHWtK1ApLY, 67 MB: too big for the Drive tool; needs splitting under 10 MB).
- The Calendarium ambrosianum 1950 in the Drive is images only (id 13KvhutThLwWSo7otVhWh8sJPZWEVK-oQ).

### Slavonic: about 70%
Done: the Ordinary, the Prefaces, 318 Masses (Sundays and main feasts, 168 saints (114 added on 2 Jan 2027; scripts in scripts/py/slvsaints), the Commons, the Masses of Our Lady, 23 votive Masses (St Joseph and the Passion added on 2 Jan 2027), the Masses for the dead, and since 28 Dec every Lent weekday from Ash Thursday to Holy Wednesday, with the prayer over the people; since 2 Jan 2027 also Easter week, Whit week, the Ember days of Pentecost and September, the Rogation Mass and Vigil of the Ascension, Trinity and the Sundays still missing, the Advent Ember days, Candlemas with its blessing, much of Palm Sunday and Good Friday; Graduals are matched line by line). 350 Mass files, about 5000 texts in dict.json. The day page shows Slavonic where it exists (saints of the Commons included) and Latin where it does not.
Missing:
- About 280 saints' own prayers (the day page now covers many of these days through the Commons).
- The Advent Ember days, the extra lessons of the September Ember Saturday, and of the two Wednesdays with two lessons (Lent IV, Holy Week); on the day page the Holy Week Passions stay in Latin (DO has the short 1955 form, the Missal the full one).
- Tools: scripts/py/slvassign.py now puts back parts the scan text put under the wrong day (by Bible reference, the book's order and a word list learned from the Masses already made). Use it between slvcut.py and slvbuild.py.
- The whole Office: no readable source (the 1683 Glagolitic Breviary on archive.org has no usable scan text).
- Glagolitic and Cyrillic: the script switch exists but is not turned on.

### Sarum: about 97% (texts); the whole Office joined up for twelve days (the first two weeks of Advent, Sunday to Friday)
Done: the Ordinary, the whole Proper of the Missal (OCR, not proofread), a calendar (the date chooses the Mass), and from the Breviary's Psalter (fasc. II) the Office of ordinary days: since 28 Dec Vespers of the seven days (scripts/py/sarvesp.py → web/js/rites/sarum-vespers.js), and since 29 Dec Lauds of the seven days, Prime (Sunday and weekday), Terce, Sext and None (scripts/py/sarhours.py → web/js/rites/sarum-hours.js); and Compline; since 31 Dec Matins of the seven days (scripts/py/sarmat.py → web/js/rites/sarum-matins.js), with the lessons and responsories of the first week after the octave of the Epiphany (scripts/py/sarmat-lessons.json, made once from the scan); and since 31 Dec the Matins lessons and responsories of the whole Proper of the Season, Advent to the Dedication (scripts/py/sartempo.py + sartempo-data.json → web/sarum/sar-mat-*.json, ten season parts; since 31 Dec all with English); and since 31 Dec the proper antiphons, chapters, hymns, versicles and collects of Lauds and Vespers of the season (scripts/py/sarlv-data.json, made once from the scan, written by sartempo.py → web/sarum/sar-lv-*.json, ten more parts; the work files were in the scratchpad and are gone: to add texts, edit the JSON). Since 29 Dec also the Sunday antiphons on the Benedictus and Magnificat for 49 Sundays, from fasc. I (scripts/py/sarsun.py → web/js/rites/sarum-sundays.js), and the O antiphons of Advent with O Thoma Didime (same script).
Since 1 Jan 2027 the full Office of the saints, month by month (sar-so-01…12; scripts/py/sarso-data.json, written by sartempo.py; made from fasc. III's djvu.xml word positions: the build scripts are described in reports/sarum/NEXT.md; English done 1 Jan 2027; ROADMAP points 122–123). Since 31 Dec also the collects of the saints (202, fasc. III; scripts/py/sarsanct-data.json → web/sarum/sar-sanct-collects.json) and their Matins lessons in Latin (1001; sarsanct-lessons.json → sar-sanct-lessons.json). Since 1 Jan 2027 also, from fasc. II, one part each in the Part menu (scripts/py/sarcomm/<id>.dsl, written by sartempo.py → web/sarum/sar-c-<id>.json): Compline through the year, the penitential psalms and litany, the Common of the Saints (complete), the Office of the Dead, the service of Our Lady through the year, the added Offices (St Thomas, St Chad, the Image of the Saviour, the Presentation), the Table of the division of feasts (English only) and the blessings. Every Office text has English (the last 128 Matins lessons of the saints since 2 Jan 2027: 5 from the month Offices, 123 our own translation). The date opens the Office's section too (sarumOffice in sarum-day.js), and since 2 Jan 2027 at the day's own heading or the saint's title (sarumSeek). Left: proofreading against the page images; joined-up Offices for the other days (the first two weeks of Advent, Sunday to Friday, are done since 2 Jan 2027: sar-c-adventus1, -1f2 to -1f6, -2 and -2f2 to -2f6, built from scripts/py/sarcomm/*.dsl, whose T lines take passages from the other parts when the page opens; the other days can be made the same way); 43 missing Matins responsories filled (ROADMAP 132); the Pica tables (not printed; the calendar does their work); the Manual (baptism, the sick, burial) and the Processional, which are other books; texts the season book gives by first words only are not filled in; Since 31 Dec the common memorials (in sarhours.py) and Compline's Preces with the psalm for peace (in sarum.js) are done. Source: Procter and Wordsworth's Breviary on archive.org, breviariumadusum01cath to 03cath; the scan text reads well.

## Open check items
ROADMAP "To check" points 49 (Ambrosian Masses missing or partial), 50 (Ambrosian Little Hours "check" words), 51 (the 54 new Slavonic saints: look for a wrong prayer, misread first words, and the titles I wrote where the scan was garbled), 52 (Slavonic Commons, votive and Dead Masses), 53 (Ambrosian Christmas Vespers) and 54 (Sarum calendar).
