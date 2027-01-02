# Sarum plan: progress and next step

The plan is reports/sarum/PLAN.md (written by another assistant, Dec 2026), with its two lists
plan-app-audit.csv and plan-sources.csv. This file says what is done, so a later session can
carry on without repeating work. Make the inventory again with `node scripts/sarum-inventory.mjs`.

## Source rules of this project (they come before the plan)
- Latin may come from any source, Renwick's (sarum-chant.ca, McMaster) included.
- English may come only from our own translation, Divinum Officium, Douay-Rheims or
  public-domain books (Warren 1911–13, Procter & Wordsworth's Latin, Dickinson's Latin).
- Renwick's English (scholarly and performing), the Experience of Worship booklets and other
  modern English are for checking order and coverage only. Never copy their English.

## Stage 0: baseline (1 Jan 2027) — done
- Branch ccr-e654eeb0-cndvf1. The plan looked at main at 32b1155; this branch is well ahead of it.
- reports/sarum/baseline.csv: 454 entries now (the plan listed 431). All 431 of the plan's entries are
  still here. 23 are new since the plan: the season Matins lessons and responsories (sar-mat-*, 10),
  the season Lauds and Vespers texts (sar-lv-*, 10), the saints' lessons and collects
  (sar-sanct-lessons, sar-sanct-collects) and the memoriae. So the plan's step 2B ("the changing
  Office of Time") is already partly done.
- sar-73, 81, 109, 114 are exact copies of sar-72, 80, 108, 113 and nothing links to them. Kept, as the plan says.
- The "Loading" the plan saw was a real bug: the Little Office files were left out of the published
  site's bundle. Fixed 1 Jan 2027 (ROADMAP), with a test.
- All the plan's main source sites answer from this container (sarum-chant.ca, macsphere.mcmaster.ca,
  experienceofworship.org.uk, archive.org).

## Next (Stage 1: the pilot items of plan §6A), in this order
1. DONE 1 Jan 2027: sar-0 block 1 ("tris,"). The Dickinson copy on archive.org has no Sunday blessing of water; the opening was restored from Henderson's Processional (1882) pp. 3–4 (corrections.jsonl). Dickinson's text: .work is not used; the OCR is fetched to the scratchpad from archive.org missaleadusumin00cathgoog_djvu.txt when needed.
2. DONE 1 Jan 2027: sar-80 block 1 and sar-113 blocks 1 and 3, checked against Dickinson (corrections.jsonl). "meo" was "nec": no negative was lost.
3. DONE 1 Jan 2027: the composite entries, checked against the full Dickinson (archive.org dusumins00cath_djvu.txt; all four parts, 1861-83):
   - sar-253: heading, Officium, Psalm and the first words of the prayer of the Holy Name Mass restored.
   - sar-259: the Assumption day's heading, Officium, Psalm, Kyrie and prayer restored; the end reordered (Offertory restored, Secret moved).
     GAP: the octave Sequences of days 2-5 and 7 (Dickinson cols 725*-730*) are not in the app.
   - sar-384: headings added for the Mass for women in childbirth, the churching of women, the blessing of bread and the pilgrims' service.
   - sar-414/415: St Armagil's Mass, interleaved by the scan with St Barbara's, gathered at the end of sar-414; sar-415 holds St Barbara's Mass whole.
4. The Lady Masses sar-339–342, 350: follow the printed cross-references.
5. Then plan §7C stage 2: the Office of Advent I and its Monday, from P&W I and Renwick's Latin B-01.


## 1 Jan 2027: the full Office of the saints (done, first pass)
- Source: archive.org breviariumadusum03cath_djvu.xml (word positions). Pages 157-716 are the Sanctorale.
- Method (scripts were in the session scratchpad; rebuild from this description if needed):
  1. Words to columns: the gutter is the emptiest vertical band between 30% and 70% of the page width; words to lines by vertical centre.
  2. Footnotes: lines after a gap in the lower part of a column that start with a note mark, and lines below 92.5% of the page height.
  3. Titles across both columns: a capital line on the left with a capital line or a date at the same height on the right; the page is read top band (left, right), title, bottom band.
  4. Feasts split at the titles (and at capital lines inside a column); months fixed by the first feast of each month (Wulstan, Brigid, David, Richard, Philip and James, Nicomede, octave of St John Baptist, Stephen pope, Giles, Remigius, All Saints).
  5. Items split at Ad Vesperas / Ad Matutinas / nocturns / Lauds / hours and at Ant., R., V., Capitulum, Hymnus, Oratio, Lectio, Invitatorium, Prosa; Latin rubrics dropped; short cues listed in an English note.
  6. English from Divinum Officium (vendor horas Latin/English pairs) where the Latin is the same text.
- Check against Renwick's Latin Sanctorale C-01..C-12 (macsphere.mcmaster.ca 11375/15874/151-162): 77% found; the rest in reports/sarum/saints-office-check.csv.
- Next: proofread the 612; English (own translation, Douay for scripture); fix titles marked "check".

## Renwick's Missal compared with the app's (Dickinson)
- Tested: Advent (SM-01) and December saints (SM-09). Same prayers and chants. Differences: medieval spelling (e for ae, u for v, ti for ci); Latin rubrics written out; texts that Dickinson gives by first words only ("in Communi, col. 106") are written out in full; music. No different prayers found in the two samples.

## 1 Jan 2027 (later): fasc. II finished, Office by date
- Done: the Common of the Saints, the Lady service through the year, the added Offices, the Table of the division of feasts
  (scripts/py/sarcomm/*.dsl); the date opens the Office's section (sarumOffice); 75 saints' titles cleaned; 872 of the
  1,000 lessons in sarsanct-lessons.json now carry the proofread Latin and the English of the same lesson in sarso-data.json.
- Plan stage 1 (§6A): all items done. Stage 2 (one joined-up Advent I Office): not built; all its texts are in the app
  (sar-lv-adventus, sar-mat-adventus, the Psalter parts). Renwick's B-01 text (Latin) can give the order.
- Next: proofreading (ROADMAP 44, 111, 122–125); the 128 lessons split differently from the saints' Office.

## 2 Jan 2027: stage 2 begun
- Done: the first Sunday of Advent as one Office in order (scripts/py/sarcomm/adventus1.dsl → web/sarum/sar-c-adventus1.json; opened by the date). New texts from P&W fasc. I cols. xvii–xlvi (scan text: archive.org breviariumadusum01cath, read in the scratchpad as sarbrev/b1.txt, lines 8420–11200). `T id | from | to` lines take passages from other parts when the page opens (withTake in web/js/bookrite.js); test/sarum-joined.test.ts checks them.
- Also: the date opens each season's Matins section at the day's heading and a saint's day at the saint's title (sarumSeek); 20 season titles and 9 saints' titles mended (ROADMAP 130).
- Done later the same day: the Monday (sarcomm/adventus1f2.dsl), and the three missing responsories of Advent I.
- Next: the missing responsories of ROADMAP 132; the Tuesday done too (sarcomm/adventus1f3.dsl); Wednesday to Friday too (each made from the Monday file with that day's psalter, lessons and antiphons; the rules are in ROADMAP 131), and the second Sunday (made from the first Sunday's file). The weekdays of the second week too (sarcomm/adventus2f*.dsl). Next: the third Sunday of Advent (scan line ~14700 on) and its week, with the Ember days (Wednesday, Friday, Saturday) and O Sapientia from 16 December.

