# Sarum expansion and textual audit | Claude Code work order

Project [Liturgical Calendar](https://thomasdigi.github.io/Liturgical-Calendar-/) • [Repository](https://github.com/thomasdigi/Liturgical-Calendar-) • 31 December 2026

## Start here

Work in the existing repository. Read this entire file and the two CSVs next to it. Treat them as the starting inventory. Reconcile them with the checked-out commit. Carry out the documentation, code, data and tests in the order below. Keep the current readable books available throughout. Make separate reviewable changes for OCR, calendar logic, new books and interface work. Do not deploy, remove witnesses or silently modernize the text.

**First deliverable** — a regenerated inventory, a block-level comparison report for the pilot in §6, and a working Advent I Office assembled from cited sources. Continue through the backlog. When a source is unavailable, record its exact missing span and continue on independent material. Never fill a gap from a different Use merely to make a day appear complete.

**Most valuable expansion** — build a date-resolved Breviary around the existing weekly Psalter. The Mass already has substantial seasonal, sanctoral, common, votive and funeral coverage. Preserve that investment. Prioritize repairing broken sections and making the right section open on the right day. Add the Processional and Manual as distinct books with links back to the relevant Mass or Hour.

### How to use this packet

* **app-audit.csv** has one row per indexed entry, including inline content. The ID plus book identifies the target. Candidate comparisons identify where to look first. Date keys are literal mappings extracted from sarum-day.js. A blank date is inconclusive. A bundled entry can contain material for dates beyond those keys.
* **sources.csv** has 561 listing rows from the three projects, including 523 distinct PDF URLs after comparing decoded URLs without the scheme. A row represents a link, not a distinct work. Other rows include book viewers, reference pages and slides. There are repeated links, earlier editions, modern materials and non-Sarum comparisons. The source keys below are local identifiers, independent of the publisher’s numbering. Open the listing column to recover changed links and surrounding headings. Skip unrelated ads, recordings and external navigation.
* **Standalone use** — if only this Markdown file is available, regenerate the two inventories from the repository and the directories in §§2–5. Keep the source keys below. Never infer PDF availability, an OCR layer, or public reuse rights from a link.
* **Evidence boundary** — public main-branch modules, directory contents, selected raw JSON files and source listings were examined. The app selector remained at Loading in the inspection session. The counts describe source code, not a successful end-to-end rendering test. This is a work order and a menu-level inventory. Exact gaps inside each book require the two-way collation below. No transcription has been silently declared proofread.

## 1. Freeze and reproduce the app baseline

Record git rev-parse HEAD, git status --short, current branch, package scripts, installed tool versions and deployment path. Compare with the inspected GitHub revision 32b1155f7e9bf92ce19fb82c7dcc3f728e57a1c3 and note any drift. Preserve local changes. Locate all Sarum aliases, imports, data generators, source scans and routing code, including material outside the visible menus.

~~~sh
git ls-files | grep -Ei 'sarum|sar-|sar(mat|hours|sun|vesp)|parvum|lobvm|bookrite|missal|breviari|ordinale'
git grep -nE 'SARUM_(MASS|OFFICE|PROPER|SOURCE)|sarumMass|parvum-sarum|sar-(73|81|109|114)\b'
node -p 'JSON.stringify(require("./package.json").scripts, null, 2)'
~~~

Use the repo's module loader or a local Node ESM script. Load SARUM_MASS and SARUM_OFFICE from web/js/rites/sarum.js and PARVUM from parvum-sarum.js. Iterate [id,title,parts]. Treat § as a group divider. For function-valued parts read the matching web/sarum/<id>.json offline and separately exercise the actual fetch in a browser under /Liturgical-Calendar-/. For arrays traverse every node. Preserve section, heading path, exact strings, language, block number, line number, file path and stable content digest. Flatten references only in a separate resolved view. Keep each occurrence of repeated text.

| Current group | Observed entries | Action |
|---|---:|---|
| Ordinary and Canon | 1 | Preserve ordinarium and its bilingual structure |
| Proper of Time | 147 | Include sar-0, four hand-entered Advent Sundays and the indexed seasonal files through sar-153 |
| Proper of Saints | 171 | sar-154 through sar-325 with gaps in numbering. Split multiple feasts logically |
| Mass Commons | 12 | sar-326–337. Resolve pointers from saints |
| Votive Masses and needs | 40 | sar-339–385 as indexed. Preserve rules, prayers and alternatives |
| Masses for the dead | 18 | sar-386–403. Distinguish a complete formulary from alternate prayers |
| Other votives | 11 | sar-404–415 as indexed. Inspect appended material |
| Main Office | 29 | 7 Matins, 7 Lauds, 2 Prime, Terce, Sext, None, 2 antiphon collections, 7 Vespers and 1 Compline |
| Little Office | 2 | Separate Matins and Lauds entries, the latter with extensive commemorations. Test for embedded later Hours |

**Reconciliation test** — 400 Mass entries = 395 lazy JSON references + 4 hand-coded Sundays + 1 Ordinary. The directory has 399 JSON files. Four extra files matched their indexed counterparts by Git blob and parsed content in the inspected snapshot. Compare sar-73 with 72, 81 with 80, 109 with 108 and 114 with 113. Preserve aliases and old links until all references are checked. Do not create new feasts for these copies. A missing integer does not establish a missing service.

**Where to change things**

| Existing location under web/js/rites/ | Responsibility and change rule |
|---|---|
| sarum.js | Ordinary, Advent I–IV, Compline and menu assembly. Keep HAND mapping, existing IDs and vesperae- prefix. Append grouped selectors |
| sarum-proper.js and web/sarum/ | Generated catalog and payloads. Find the builder by header and history. If unavailable, use a reproducible patch stage keyed by original block hashes and retain the original input |
| sarum-day.js | sarumMass(isoDate) returns id and note. Preserve compatibility. Audit season, verdict, historia, moves, ladyMass, RANK, SHARED, OWNMASS, putOff and exceptional weekdays |
| sarum-matins.js, sarum-hours.js, sarum-vespers.js | Generated weekly books. Trace scripts/py/sarmat.py, sarhours.py and sarvesp.py. Correct inputs or generator |
| sarum-sundays.js | SARUM_SUNDAYS and SARUM_O. Trace scripts/py/sarsun.py. Retain manual access while adding date selection |
| parvum-sarum.js | Trace scripts/py/lobvm.py, parvum-en.tsv and parvumen.py. Scope fixes to Sarum. Rebuild and check other Uses for accidental changes |
| index.js, ../bookrite.js, web/sw.js | Verify registration, book selection, lazy loads, date navigation, cache version and offline behavior. Inspect existing test/ and package.json before adding scripts |

## 2. Sarum Chant inventory and gap decisions

Start at [Sources](https://sarum-chant.ca/about/sources/) and [Editorial method](https://sarum-chant.ca/about/editorial-method/). The first is a bibliography. The actual books are elsewhere on the same site. Distinguish a cited manuscript from a downloadable edition. The Latin Office draws on the 1531 Breviary and supplementary antiphonal evidence, including the 1519–20 Antiphonale and Frere. The noted Missal uses the 1513 Missale and 1508 Graduale with editorial comparison. Preserve readings of the app’s chosen editions.

### 2A. Latin Breviary

[Psalter](https://sarum-chant.ca/breviary/latin-breviary/psalter/) · [Temporale](https://sarum-chant.ca/breviary/latin-breviary/temporale/) · [Sanctorale](https://sarum-chant.ca/breviary/latin-breviary/sanctorale/) · [Common forms](https://sarum-chant.ca/breviary/latin-breviary/d-common-forms/) · [Indices](https://sarum-chant.ca/breviary/latin-breviary/indices/)

| Key | What exists or overlaps | Work to do |
|---|---|---|
| LA01, LA04–09 | Sunday and Monday–Saturday Matins and Lauds | Pair with matutinae-* and laudes-*. Verify every nocturn, psalm number, invitatory, antiphon repetition, canticle, chapter, versicle and conclusion. Identify changing lessons separately |
| LA02–03 | Sunday and ferial Prime, Terce, Sext, None | Check prima-dominica and prima-feria separately. Compare divisions of Psalm 118, preces, short lessons and endings. Preserve conditional rubrics |
| LA10 | Seven Vespers | Map by liturgical weekday. Check first and second Vespers independently when adding feast propers |
| LA11 | Ordinary Compline in app | Use P&W II pp. 221–227 for current form. Extract each seasonal or festal change with explicit applicability. Test against OFF and AX43–48 |
| LA12 | Individual psalms overlap. Separate Sarum penitential service absent from the main Office list | Add ordered seven penitential psalms, antiphons, litany, petitions and collects. Compare the saint list by position, recording insertions |
| LA13 | Requiem Masses already present. Separate Office of the Dead absent from the main Office | Add Vespers, Matins by nocturn and Lauds as attested. Check lessons, responses and endings. Link to funeral and Mass choices |
| LA14 | Existing 15th-century Little Office from lobvm.com | Collate Matins, Lauds and suffrages. Inventory Prime through Compline and variants independently. Add the Servitium as a named recension. Fill the older book only from a compatible source |
| LA15–16 | Saint names and some prayers may appear in the Missal or suffrages | Index each subsidiary section, including Thomas of Canterbury, Chad, Presentation of Mary and further commemorations. Separate full services, memories and votive uses |
| LA17–22 | Mass Commons exist. Office Commons have no equivalent collection in SARUM_OFFICE | Build Eastertide Common, Apostles, one martyr, several martyrs, confessors and virgins. Resolve references per lesson, antiphon or prayer. Preserve exceptions |
| LA23 | Rank logic and sar-0 partly overlap | Extract ranks, Ordinary instructions, votive rules, blessings of salt, water and bread. Route rules to the calendar, service texts to their correct books |
| LD01–03 and indices | Weekly texts contain many indexed incipits | Add searchable references for invitatory, psalm and versicle forms. Index antiphons, chapters, hymns, invitatories, prayers, proses, psalms, canticles, responsories, versicles, Mass items and miscellaneous entries. Limit each match to the words actually supplied |

### 2B. Build the changing Office of Time

The app has Sunday Benedictus and Magnificat material plus the O antiphons. A seasonal Mass is a separate service. For **every** LB file create a heading inventory and track first Vespers, Matins including each nocturn, Lauds, Prime, Terce, Sext, None, second Vespers and Compline where prescribed. Label each slot proper, inherited, explicit omission, variant, missing or unresolved. Do not require nine independently printed services per day.

| Files | Addition and existing control |
|---|---|
| LB01–05 | Advent I and first-week ferias, then II–IV. Pilot Sunday and Monday. Check antiphonae-dominicales, antiphonae-o, Ember days, O sequence, first and second Vespers |
| LB06–14 | Christmas, Stephen, John, Innocents, Thomas, Circumcision, octaves and Epiphany. Reconcile the December–January handoff with LC01–02 at feast level |
| LB15–18 | Pica and Domine ne in ira series. Resolve variable weeks after Epiphany, lessons and responsories before Septuagesima |
| LB19–21 | Septuagesima, Sexagesima, Quinquagesima. Verify seasonal changes of invitatories, hymns and endings |
| LB22–26 | Ash Wednesday and Lent I–IV. Capture ferial propers, Wednesday and Friday exceptions, lessons, preces and altered Compline |
| LB27–29 | Passion Sunday, Palm Sunday, Triduum. Build exceptional orders explicitly. Compare shared passages with sar-72, 80 and 85–87 and Processional. Never infer the Passion text from a title |
| LB30–37 | Easter Day, octave, Low Sunday and following weeks. Verify omitted or restored items, Alleluias, weekday and octave variants |
| LB38–41 | Ascension, Pentecost, Trinity, Corpus Christi. Include intervening ferias and octave rules as printed. Separate the two occasions bundled in sar-119 |
| LB42–44 | Post-Trinity Pica, first Sunday, Rubrica Magna and Kings. Link the historia to the reading cycle independently of the Sunday Gospel |
| LB45–50 | Wisdom, Job, Tobias, Judith, Maccabees, Ezechiel. Store ordered lessons and responsories with start, displacement and resumption conditions |
| LB51–52 | Gospel expositions and Dedication with octave. Map by liturgical Sunday or dedication anniversary. Compare sar-152 for shared matter only |

**LC01–12** run December through November, with St Andrew on 30 November in the opening volume. Build the saints ledger against P&W III, LC, the calendar and each Mass date key. Include vigil, feast, octave, companions, translations of relics, rank, seasonal substitutions, local observances and memories. The listings differ on the December boundary. Read the actual LB and LC headings from 24 December through 18 January. Require exactly one preferred source per slot, retaining parallel references. Distinguish a saint with only a memory from one accidentally missing an Office.

### 2C. English Breviaries and Mass books

[English scholarly Office](https://sarum-chant.ca/breviary/english-scholarly-breviary/) • [English performing Office](https://sarum-chant.ca/breviary/english-performing-breviary/) • [Latin Missal](https://sarum-chant.ca/missal/temporale/) • [Scholarly Missal](https://sarum-chant.ca/missal/english-scholarly-missal/) • [Performing Missal](https://sarum-chant.ca/missal/english-performing-missal/)

* SA01–22, SB01–52, SC01–12 and SD01–03 supply a scholarly English parallel. SA23–33 are earlier Psalter links. Start here for English structure, lesson boundaries, omitted sentences and headings. Distinguish the app’s Douay passages and own translations.
* PA01–22, PB01–52, PC01–12 and PD01–03 supply the performing parallel. PA23–40 are earlier links. Expect Prayer Book idiom, rearrangement and expanded cues. Use for order, repetitions and coverage. Store as a separate optional translation only if permitted. Do not back-translate to repair Latin.
* ML01 is the Latin sequence collection. ML02–03 are aids for the Officium doxology and Easter Alleluias. Index stanza order, omitted stanzas, feast assignments and text cues against every occurrence. Check both directions, including sequences found only in the app.
* ML04–10 cover Advent, Christmas, Epiphany, Lent, Passiontide, Easter and Trinity. Compare the 147 seasonal entries by heading and day. Search neighboring volumes at boundaries, especially pre-Lent, Rogations and Pentecost. ML11 checks ordinarium. Separate spoken rubrics from sung text. Inspect all Ordinary occurrences in the service booklets.
* ML12–23 cover December through November. Compare each of 171 sanctoral entries with the month, adjacent month and Common. A saint title can hide two different formularies. ML24–25 share a PDF for Apostles/Evangelists and Martyrs. ML26–27 likewise share one for Confessors and Virgins. Preserve both headings even when caching one file.
* ML28 checks votives. ML29 checks the Nuptial Mass and associated sections. Inspect contents before claiming coverage for the dead or additional votives. ML30 checks the Kyriale against the Ordinary and the end of sar-415. Add a text index and links for material genuinely absent. Do not duplicate the Ordinary for every setting.
* MS01–06 and MP01–06 each link two aids, Advent, Christmas, Epiphany and the Kyriale. Blank seasonal cells supply no evidence. Warren remains the main English check for the rest. Distinguish alternative wording from omitted clauses.
* For every Mass identify the Officium and psalm, opening prayers, each lesson, intervening chants, sequence, Gospel, offertory, secrets, preface, communion and postcommunion where prescribed. Preserve additional rubrics, commemorations, alternate prayers, directions to another page and exceptional services. Map the position of the Ordinary without duplicating its text. Never impose a fixed count of lessons.

### 2D. Additional books and rules

[Processional](https://sarum-chant.ca/processional/) · [Additional documents](https://sarum-chant.ca/more-documents/) · [Customary Digest](https://sarum-chant.ca/resources/customary-digest/) · [Anatomy](https://sarum-chant.ca/resources/anatomy-of-the-sarum-liturgy/) · [Kalendar companion](https://sarum-chant.ca/companion-2/companion-to-the-kalendar/)

| Source | Work order |
|---|---|
| [PR01 Latin Processional](https://macsphere.mcmaster.ca/bitstream/11375/26049/1/Sarum%20Processionale.pdf) + EW06 | Create an independent Processional. Index Sunday, festal and exceptional processions by occasion, starting point, station, minister, versicle, response, collect, return and destination. Start with sar-0, Palm Sunday, Rogations and Holy Name. Compare each shared fragment before adding it. Keep local routes conditional |
| [MD01 Manuale](https://macsphere.mcmaster.ca/bitstream/11375/26568/1/manuale%20sar.pdf) + EW10 | Create a Manual by actual headings. Prioritize blessings, Holy Week, initiation, marriage, sick calls, death and burial where attested. Check sar-0, 80, 85–87, 384 and 386–404. Link the marriage rite to its Mass and the funeral to Office and Requiem. Preserve minister and response labels |
| MD02–19 | Three sets of six perpetual-calendar files. Each has fixed sections and five Easter windows, 22–28 March, 29 March–4 April, 5–11 April, 12–18 April and 19–25 April. Model one, two and three weekly commemorations as documented profiles. Verify the Mary, local observance and Thomas choices before activation |
| MD20–27 | Annual 2013–2020 examples. Transcribe expected days independently, including profile and calendar system. Compare daily results for all eight years. Resolve discrepancies from the rules |
| MD28–30, 35–36 | Two hymnal parts, French reference and simplified forms. Index hymn texts, doxologies, incipits and usage where applicable. Keep translation and performance aids separate |
| MD31, AX41, EW16 | Treat Whytford’s 1526 Syon English martyrology and its additions as a named historical witness. Offer a separately labeled daily reading or source link. Never substitute the Roman Martyrology or claim a reconstructed Salisbury Latin original |
| MD32–34, 37–44 | Keep cathedral obits local. Use pontifical and catalogue references as leads. MD38–43 include the Harley 1001 Ordinale transcription and appendices. Compare rules with Maydeston. MD44 supplies a relic proclamation example. Add historical context with local scope |
| MD45–49, 99–107 | Distinguish later Compline revisions, Prayer Book and KJV material from medieval sources. Inspect the Psalter and Compline titles. MD101–106 repeat seasonal Compline examples. MD107 is an Indonesian adaptation. The omitted MD50–98 rows are recordings, outside the text audit |

### 2E. Use the Sources bibliography intelligently

Build a witness table with shelfmark, date, provenance, book, missing folios, relevant sections, access URL, transcription status and editorial parent. For each uncertain passage log which witness could actually contain it.

* For lessons check the 1531 print, its reported gap at Anne, the 1518 Legenda for Trinity, Kings, Wisdom and martyrs, and the shorter 1483 witness. Absence of the Visitation in an older witness cannot settle a later feast.
* Flag York features in Penwortham BL Add. 52359, absent Psalter or Visitation in Bedford BnF lat. 17294 and Scottish local material in Sprouston MS 27. Search Salisbury MS 224 separately. Treat St Andrews BnF lat. 12036 incipits as short evidence, Frere as composite and Penpont as incomplete.
* For older Mass variants consult Rylands 24, including Canon and sequences, Queens 28, Petre and the early manuscripts behind Legg. For processions compare 1519 with Henderson’s 1508 base. Check Corpus Christi 44, Salisbury 175 and Arundel 130 where applicable. Reconstruct folio order before using the damaged or disordered 1503 Ordinale. Keep unavailable witnesses in the bibliography with no fabricated download URL.

## 3. Experience of Worship

[Books directory](https://www.experienceofworship.org.uk/resources/other-resources-available/) · [Actual service documents](https://www.experienceofworship.org.uk/resources/texts/)

### 3A. Books to retrieve first

| Key and viewer | Authority and limits |
|---|---|
| [EW07 P&W I](https://archive.org/details/breviariumadusu00churgoog), [EW08 II](https://archive.org/details/breviariu02cath), [EW09 III](https://archive.org/details/breviariu03cath) | I for calendar, seasonal Office and Sunday antiphons. II for weekly Psalter, Compline, litany, votives, Commons and app Mass Ordinary pp. 481–500. III for saints and accentuation. Check actual page and column against the scan |
| [EW02 Dickinson](https://archive.org/details/missaleadusumin00cathgoog) | Latin Temporale. The directory supplies Part I only. Locate the exact continuation used by the project through the local corpus, build history or a matching scan. Record its title page and column range. Until located, flag Latin saints, Commons and votives lacking that control |
| [EW04 Warren I](https://archive.org/details/cu31924092460033), [EW05 Warren II](https://archive.org/details/cu31924092460041) | I for English seasonal Masses, Ordinary and Canon. II for saints, Commons, votives and related material. Check English section alignment even where Latin control is missing. Use the actual Douay edition for app readings |
| [EW03 Legg](https://archive.org/details/sarummissaledite00cathrich), [EW13 Maskell](https://archive.org/details/theancientliturg00maskuoft) | Legg provides early manuscript variants. Maskell prints parallel Uses. Crop only the Sarum column for a direct comparison and retain column headers |
| [EW06 Henderson](https://archive.org/details/processionalead00churgoog), [EW10 Manual selections](https://archive.org/details/manualeetproces01minsgoog) | Compare ritual order, rubrics and shared prayers. EW10 is in a volume also concerning York. Verify internal Sarum headings and exact page range before extraction |
| [EW01 Customary](https://www.sarumcustomary.org.uk/), [EW14 Maydeston](https://archive.org/details/tractsofclementm07cath), [EW15 Ordinale](https://archive.org/details/ordinalesarvmsi00maydgoog) | Compare four manuscript customaries, Frere’s conflations and translations, tracts and Pica. Locate both volumes as needed, including [I](https://archive.org/details/ordinalesarvmsiv01cath) and [II](https://archive.org/details/ordinalesarvmsiv02cath). Confirm title and coverage before using a rule |

EW11–12 are contextual Becon and Simmons, useful for identifying quoted or lay material. EW17–20 are York Missal I–II, Breviary II and Manual/Processional. EW21–23 are Hereford Missal and Breviary I and III. EW24–25 are Aberdeen winter and summer. Follow Bangor Pontifical and Society of Archbishop Justus links from the directory where relevant. Keep other Uses and later adaptations in a comparison library. Label the Use on every extracted fragment. Commercial editions, research descriptions, videos, diagrams, modern services and post-Reformation texts may aid identification or staging. They cannot establish a missing medieval Sarum reading by themselves.

### 3B. Five groups of practical documents

The register preserves the service heading and individual role for each of 75 PDF listings. Build one ordered service from its master, align each participant’s sheet as a partial witness and retain local enactment details separately.

1. [LAD01–31](https://www.experienceofworship.org.uk/resources/texts/lady-mass-mass-in-honour-of-the-blessed-virgin-mary/) — ordinary-time, Eastertide and Christmastide Lady Masses plus background. Check sar-339 rules, 340 Advent, 341 daily, 342 Christmas to Purification and 350 Purification to Advent. Compare the adjacent material before declaring 340 incomplete. Align the Eastertide changes within the correct season. Clergy, singer and public copies may each omit different parts. English and Welsh aids identify meaning or sequence.
2. [JES01–15](https://www.experienceofworship.org.uk/resources/texts/jesus-mass-mass-of-the-holy-name-of-jesus/) — St Teilo and Salisbury Holy Name Masses. In sar-253 isolate the section for 7 August from Sixtus and companions. Prove whether each booklet gives the feast or another use. Compare actual prayers and chants, then link any distinct form.
3. [PRO01–08](https://www.experienceofworship.org.uk/resources/texts/procession-of-the-holy-name-of-jesus/) — compare preliminary blessing with sar-0 and LA23. Build separate stations from PR01 and EW06. Show the procession beside the Jesus Mass without appending it to the Mass text.
4. [OFF01–14](https://www.experienceofworship.org.uk/resources/texts/office-services-and-antiphons/) — Marian Vespers and Compline, Cross and Holy Name antiphons, Bangor ordinary Compline and Primer Lauds. Compare vesperae-*, completorium, PARVUM Lauds and LA14 by actual passage. Keep optional devotional endings separate from the ordinary conclusion.
5. [MED01–07](https://www.experienceofworship.org.uk/resources/texts/other-services-historical-medieval/) — Holy Week reconciliation of penitents and special blessings. Compare MD01 and the relevant Holy Week texts. Distinguish reconciliation of penitents from sar-153, reconciliation of a church. Keep diagrams and modern directions outside historical rubrics.

## 4. McMaster Annex

[Legacy Annex](https://www.humanities.mcmaster.ca/~renwick/Annex/sarum-chant-annex.htm). Treat the Annex and current Renwick project as one editorial family. Compare revision dates and contents before choosing a preferred link.

| Keys | What to use |
|---|---|
| AX01–19 | Calendar plus 18 performing Psalter files, A01–14 and A17–20. Compare the weekly Office, special services and first Commons with PA. Do not count old and new editions as separate confirmations |
| AX20–32 | B01–13, Advent through Epiphany. Check early seasonal wording and layout. The empty Sanctorale section supplies no monthly corpus |
| AX33–37 | Invitatory and psalm forms, then three scholarly files for Sunday Matins/Lauds, Prime and the remaining little Hours. Useful for rubrics and section breaks |
| AX38–42 | Two draft hymnal parts, Latin Sequentiarium, English martyrology and beta English performing Gradual. Use the Gradual for Sundays and principal temporal celebrations. Its omissions of sequences do not disprove the Missal |
| AX43–49 | Compline forms 1, 5, 6, 7, 9 and 14 plus Indonesian adaptation. Use form 6 as an ordinary comparison, then identify exactly which blocks change in Advent, Epiphany octave, Lent, Passiontide and after Low Sunday |
| AX50–54 | Ascension paper and presentations. Extract references and structural observations. Verify against the cited liturgical book |
| AX55–58 | Latin and English Assumption Mass and Office. Compare sar-259 vigil versus day, 260 and 262 octave material, ML20 and LC09. Verify individual Hours actually printed. Build one end-to-end feast fixture |
| AX59–63 | Later Roman materials. Exclude from Sarum defaults. At most use a demonstrably shared Ordinary phrase as a low-weight diagnostic |

## 5. Source acquisition and the exact gap report

1. Keep raw downloads and working OCR outside the shipped web directory. Suggested paths are .work/sarum/{raw,pages,text,layout}, scripts/py/sarum_audit/ and reports/sarum/. Use the repository’s existing conventions if equivalent. Do not add private scans or bulk PDFs to Git. Prefer existing local copies when the title page, pagination and edition agree.
2. Parse sources.csv as UTF-8 with optional BOM. Use explicit approved domains and validated redirects. Prefer HTTPS for old HTTP links. Record original URL, final URL, response, retrieval date, content type, byte length, digest, edition, family, language, volume, format, rights evidence and scope. Respect access limits. Cache successful responses, use modest concurrency and backoff. Detect error pages masquerading as PDFs. Save a failed-links report.
3. For archive.org/details or stream links use the identifier and https://archive.org/metadata/IDENTIFIER to enumerate real filenames, then retrieve the listed PDF, original scan, DjVu TXT, XML or hOCR as available. URL-encode the actual filename. Check the title leaf, first and last printed heading, missing leaves and volume. A link to a book viewer is not itself a PDF.
4. Run pdfinfo, pdffonts and pdftotext -layout plus -bbox-layout. Preserve form feeds and page coordinates. For each page measure words, replacement characters, letter ratio, sample fidelity and column order. Visually compare representative opening, middle, closing, densely abbreviated and rubric-heavy pages. Label usable, broken encoding, mixed or image-only. A selectable page number alone is insufficient.
5. Re-OCR only failed regions. Render at 350–450 dpi, deskew, split columns, preserve red rubrics and marginal references separately. Use installed Latin and English language models after checking availability. Compare with an independent OCR pass for difficult pages. Retain the image, raw text, coordinate map and reading order. Treat staff symbols and syllable spacing as extraction hazards. Extract words and references only for this project.
6. Index every source section before finding matches. Store physical PDF page and printed page, column or folio separately. Record header, feast, date basis, rank, hour, nocturn, liturgical function, language, incipit, explicit, preceding and following heading, and parent reference. Include blank, missing and illegible spans.
7. Run **both directions**. From every source unit find all app uses, including embedded sections, hidden data and shared strings. From every app unit find every relevant source witness. Build a many-to-many ledger. One file may contain multiple services and one service may cross files. Check exact and normalized substrings across all rites for shared prayers, psalms, lessons, collects and hymns. Restrict cross-rite results to the matching words. Never let a Roman, Ambrosian, Mozarabic, Slavonic or other Use decide a Sarum rubric, calendar or variant.
8. Assign one coverage status per source slot per target edition. Use **present**, **embedded**, **present but unreachable**, **partial**, **absent after full search**, **distinct variant**, **reference only**, **out of scope** or **unresolved**. Separately record evidence quality and rights. Add a missing block within an existing service where appropriate. Add navigation for embedded material. Add a new service only when its separate identity is established.
9. For each modern edition check permission for reuse of text, translations, images and layout separately. When permission is unclear supply attribution, page reference and link, and derive public text from an eligible historical edition. Preserve existing license notices. Never imply the modern editor supplied the app’s own translations.

**Required gap report columns**

~~~text
source_key,source_section,edition,language,pdf_page,printed_locator,occasion,hour,role,
app_book,app_id,app_path,block_range,coverage,overlap_start,overlap_end,
unmatched_before,unmatched_after,reason,proposed_action,rights,review_state
~~~

Make a human-readable companion sorted by book → feast → hour → part. Include a separate list of app passages without a suitable source. Each exclusion needs a reason. Reconcile totals against both inventories so unaligned entries cannot disappear.

## 6. First OCR batch and complete checking protocol

### 6A. Start with cases already identified

Use zero-based block numbers. These are observed strings or structural questions, not preapproved emendations.

| Target | Specific issue | Required proof |
|---|---|---|
| [sar-0](https://github.com/thomasdigi/Liturgical-Calendar-/blob/main/web/sarum/sar-0.json) block 1 | Begins with “tris,” and appears to mix a direction into a blessing | Inspect the previous column and opening pages of Dickinson. Align LA23, PRO01, PR01, MD01 and Warren. Identify lost opening, speaker and rubric boundaries |
| [sar-80](https://github.com/thomasdigi/Liturgical-Calendar-/blob/main/web/sarum/sar-80.json) block 1 | Leading c, “accolitoalba”, English “shall he read” and a stray bullet | Compare both printed editions, Palm Sunday procession and the handoff to Mass. Examine footnote markers and line joins. Check sar-81 as duplicate |
| [sar-113](https://github.com/thomasdigi/Liturgical-Calendar-/blob/main/web/sarum/sar-113.json) block 1 | Two occurrences of “4n”, suspicious “meo” and an English tail containing a psalm citation | Inspect both columns and notes in the Pentecost Ember Wednesday section. Test for digits substituted for letters, footnote leakage and missing negative. Check alias 114 |
| sar-253, 259, 384, 415 | 44, 58, 95 and 42 blocks respectively in sampled data. Composite titles | Find each internal heading and discontinuity. Verify first and last words on both sides. Create anchors for individual services and update date selection without breaking parent links |
| sar-339, 340, 341, 342, 350 | 2, 6, 31, 56 and 49 blocks. Short entries can be rules or continuations | Follow printed references before deciding a section is truncated. Check all three LAD seasons. Demonstrate how an Advent user reaches a complete formulary |
| adventus-1 through -4 | Hand-checked controls, Dickinson columns 5–18, 21–25, 27–30, 39–43 | Compare EW02, EW03, ML04 and the English alternatives. Measure false positives. Leave app translations intact where meaning and scope agree |
| completorium and antiphonae-o | Repetitions and conditional verses are vulnerable to deduplication | Compare P&W II, LA11, OFF and AX45 for ordinary Compline. For O antiphons use P&W I and LB01–05. Verify local dates and order, including any additional antiphon |

### 6B. Collate all 431 menu entries plus shared and hidden material

1. Maintain three views. Preserve raw Unicode and source punctuation unchanged. For conservative matching use NFC, whitespace simplification, long s, ligatures and documented line-end joins. For retrieval only try accents removed, i/j and u/v folded, æ/ae and œ/oe, punctuation and case normalized. Map every normalized character back to its original position. Never write the retrieval form into the app.
2. Build indexes by language, occasion, hour and role plus a global inverted index of rare word sequences. Use first and last words, scripture reference and preceding/following blocks to rank candidates. Try exact spans, then overlapping windows of 5–12 tokens and local sequence alignment. Include adjacent blocks and pages. If no local candidate survives, search globally for reuse or misplaced material.
3. For a one-line incipit, response or refrain, require location or neighboring evidence. A two-word phrase may flag an OCR anomaly. Record only its supported interval. A match on the opening cannot certify later verses. Compare a partial witness in both directions to identify an omitted middle, repeated line or premature ending. Preserve multiple valid occurrences.
4. For verses use a psalm and verse map that records numbering differences and split or combined verses. Check first and last verse, partial quotations, doxology, antiphon repetition and seasonal ending. For Scripture compare the actual cited passage and version. For English versus Latin compare order, scope, negations, names, numerical content and meaning. Character distance across languages has no evidential value.
5. Compare structural sequences separately from wording. Flag lost headings, misplaced collects, collapsed V/R markers, duplicate lessons, swapped Latin/English blocks, wrong responsory after a lesson, missing cues and accidental joins of one saint to another. A printed direction to repeat or consult a Common is a real instruction.
6. Prioritize errors affecting meaning or use. P0 includes missing or reversed negatives, wrong feast, wrong speaker, missing reading, misaligned language, conflated offices and wrong date. P1 includes corrupt words, numeric substitutions, rn/m, cl/d, I/l/1, long s/f, running headers, notes and margin contamination. P2 includes harmless spelling or punctuation differences. Preserve rubrical numerals, legitimate abbreviations and crosses.
7. Maintain separate verdicts for scan-confirmed OCR error, source misprint, printed variant, alternate translation, editorial expansion, display defect, intentional omission and unresolved. Two OCR passes over one scan are one witness. An Annex PDF mirrored on the main site remains one witness. A matching English translation cannot certify a Latin spelling.
8. Present before and proposed after text, a page crop or locator, adjacent context and reason for each change. Require inspection of the chosen edition’s page for substantive corrections. If it is illegible, retain the existing reading with an explicit unresolved flag and alternative evidence. Keep source misprints as separate editorial decisions. Never accept bulk replacement based on similarity.
9. Store patches against stable source ID, file, language, block, exact before value and digest. Fail closed on stale input. Regenerate the affected scope twice and require an identical second run. Diff every changed entry. Check Latin and English line correspondence where the renderer requires it. Keep untranslated passages labeled. Do not invent English or drop Latin for symmetry.

~~~json
{"id":"sar-113","block":1,"field":"prayer.la","observed":"4n","occurrences":2,
 "edition":"Dickinson","witness":"EW02","printed_locator":null,"pdf_page":null,
 "issue":"digit inside word","proposal":null,"status":"needs_scan","apply":false}
~~~

For evaluation, manually label an initial sample of at least 100 spans across Mass and Office, including genuine variants, short fragments and known errors. Test synthetic deletion, duplication, transposition, note leakage and one-character substitutions on disposable fixtures. Report precision and recall for flagged spans, false positives and unmatched material. Never convert a similarity percentage to a declaration of textual correctness.

## 7. Implement the books and calendar

### 7A. Data design

Adapt the repository’s conventions. Suggested new components are a Sarum Office resolver near sarum-day.js, a lightweight manifest under web/sarum/office/, lazy files by season or month, and a separate source map keyed to stable units. Keep large scans and OCR reports outside the runtime. Keep headings, rubrics and bilingual prayers compatible with {h}, {rubric} and {prayer:{la,en}}. Existing rubrics may have only English.

Use stable identifiers such as sarum.office.temporale.adv1.vespers1.magnificat.ant and a separate occurrence key for repetitions. Store edition, language, text reference, variant, choice condition, provenance, verification state and actual printed locator. For each liturgical slot use a typed instruction such as supply, inherit, repeat, replace, omit or choose. Require a source for omissions. Reject circular references, references to nonexistent blocks, duplicate IDs and accidental fallbacks to a different rite.

**Separate layers**

1. A witness records what the printed source says.
2. A service describes its order and references to texts.
3. A calendar decision selects a service and its commemorations.
4. A renderer resolves the requested display language and layout.

Keep one record for a reusable psalm plus distinct references for each use. Store partial quotations as bounded spans. Separate divergent versions and preserve provenance even when text is identical. For composite Masses add anchors with start and end blocks and explicit alternate choices. Preserve the parent ID and bookmarks. Never cut a prayer merely because the next feast starts inside its existing block. Re-segment against the page first.

### 7B. Date resolution

Expose a function equivalent to sarumOffice(isoDate, hour, profile) returning observance, service ID, ordered parts, commemorations, sources, decision trace and unresolved issues. Preserve the current sarumMass interface. Share calendar facts where warranted. Calculate Office and Mass precedence separately.

1. Read the app’s civil date and Easter convention. Test UTC and local midnight. Record the calendar system of every external fixture. Distinguish historical dating and modern examples.
2. Generate temporal day, fixed saints, vigils, octaves, dedication, applicable local feasts and weekly commemorations. Carry transfers across year boundaries. Place Sunday history and ferial readings on separate tracks.
3. Evaluate occurrence on the day and concurrence at Vespers. Test the preceding and following day for first and second Vespers. Resolve principal observance, memories, suppressed services, displaced celebrations and additional Masses. Store a source locator for each decision. Preserve the existing uncertain “check” markers until tested.
4. Use [LA23](https://macsphere.mcmaster.ca/bitstream/11375/15874/149/JS%20A-23%20Tabula.pdf), [LB15](https://macsphere.mcmaster.ca/bitstream/11375/15874/178/B-15%20pica%20for%20Domine%20ne%20in%20ira.pdf), [LB42](https://macsphere.mcmaster.ca/bitstream/11375/15874/205/B-42%20Dom%201%20post%20trin-pica.pdf), [LB44](https://macsphere.mcmaster.ca/bitstream/11375/15874/207/B-44%20Dom%201%20post%20trin%20rubrica.pdf), EW14–15 and MD38–43. Compare the existing D, 9, 3r, 3, m, v categories with the actual distinctions required by the rule. Preserve subranks where a decision depends on them.
5. Resolve each slot from the explicit proper or its printed directions to Common, seasonal Ordinary and Psalter. Do not use a blanket fallback hierarchy to overrule a printed direction. Enforce special orders for Triduum, octaves and the Dead. A missing proper is an unresolved slot unless inheritance is authorized.
6. On the Mass side test every shared date, vigil, Lady Mass, ferial Sunday reuse, Ember day, transfer, memoria, chapter-house Mass and fast-day second Mass. When two Masses are required, provide separate choices and explanations. Preserve existing manual book navigation.

### 7C. Build in reviewable stages

| Order | Deliverable | Exit test |
|---|---|---|
| 0 | Baseline, source manifest, evidence and UI smoke test | Every baseline row accounted for. Investigate Loading through console, failed requests, path, cache and data errors before attributing a cause |
| 1 | Pilot corrections and source viewer | Every §6A item has evidence or a named blocker. No unsupported corrections. Demonstrate print-page and PDF-page navigation |
| 2 | [Advent I](https://macsphere.mcmaster.ca/bitstream/11375/15874/219/JS%20B-01%20Advent%20Dominica%201.pdf) and Monday | Resolve preceding Saturday evening through Monday Compline. Verify Matins lessons and responsories, Sunday canticle antiphons and Monday inheritance. Preserve adventus-1 |
| 3 | Weekly Office, seasonal Compline, penitential service, Dead, Marian service and Commons | Every LA section has a destination or documented exclusion. Test old and new Marian forms independently |
| 4 | Temporale and Sanctorale in batches | Complete LB01–14, 15–29, 30–41, 42–52 and all LC months. Pair each batch with relevant Mass reviews. Test Assumption and Christmas boundaries early |
| 5 | Mass gaps and calendar | All 400 Mass entries reviewed by section, all helpers and date keys exercised, composite anchors working. Missing primary scans remain explicit |
| 6 | Processional, Manual, supplementary services and reference books | Holy Name, Palm Sunday, marriage, funeral and blessings link both ways. Historical supplements remain separately labeled |
| 7 | Whole-corpus regression and release report | Compare baseline, final data, app rendering and remaining gaps. No silent changes to other rites |

For the UI offer Today and Browse by Book. Preserve the existing Mass and Office paths. Add clearly labeled choices for Proper of Time, Saints, Commons, special Offices, Processional, Manual and sources. Show first versus second Vespers, principal feast, commemorations, observed variant, page and editorial status. Keep scholarly apparatus collapsible. Test side-by-side and interlinear display, small screens, keyboard navigation, print, search, exports including EPUB where supported, cold and warm cache, failed download and offline reopening. Respect GitHub Pages subpaths and prevent stale manifest/data combinations.

## 8. Verification and completion

* Independently transcribe expected examples from MD20–27. Compare every day for 2013–2020, distinguishing unsupported profiles. Run a separate full-year sweep for 2026 and 2027 and leap-year tests. Exercise early and late Easter windows, displaced Sundays, competing feasts and Saturday evenings. Generate expected outcomes from cited evidence, never from the function under test.
* Required fixtures include Advent I, Advent Ember days, each O antiphon, 24–26 December, Epiphany octave, transition to Septuagesima, Ash Wednesday, Annunciation during a conflict, Palm Sunday through Low Sunday, Rogations, Ascension, Pentecost Ember Wednesday, Trinity, Corpus Christi, the summer and autumn histories, 7 August, 14–15 and 22 August, 29–30 November, dedication and a transferred local patron.
* In each fixture assert ID, exact section, sources, ordered components, opening and closing words, omissions, memories, transfers and next-day effects. Check a weekday and feast for each Hour. Test a feast whose lesson comes from a Common, a memory only, ordinary and seasonal Compline, a funeral, a nuptial service and all three Lady Mass examples.
* Run existing repository tests, new unit tests, schema validation, duplicate and dangling-reference checks, and a clean rebuild. Open the deployed-style local build. Check the browser console and network. Verify no large source documents are fetched merely to show the date. Keep a rollback path per batch.
* Report counts separately for menu entries, distinct services, liturgical slots, language blocks, verified words and resolved dates. For coverage divide the union of supported token intervals by the total target tokens. Do not double count overlapping witnesses. Show scan-verified and parallel-only percentages separately. Publish a list of all unknown denominators.
* Deliver reports/sarum/{baseline.csv,sources.csv,gaps.csv,overlaps.csv,ocr-review.jsonl,corrections.jsonl,variants.csv,calendar-diff.csv,unresolved.csv,summary.md}. Include original and final commit, commands run, files changed, new service counts, unresolved source pages, failed links, rights restrictions, test outcomes and rollback instructions.
* A service is complete only when every required slot is present or resolves to a cited instruction, every omission is explained, and each advertised language is accounted for. A working menu or a nonempty JSON file proves only availability. Maintain an explicit partial status wherever the source or text remains incomplete.

## Instruction to continue across Claude Code sessions

At the end of each batch write reports/sarum/NEXT.md with completed IDs, pending source ranges, unresolved readings, the next exact command and the next unprocessed row. Resume from that file and the current Git diff. Do not restart the inventory or count an unresolved row as complete. Keep progressing on independent work when a witness cannot be obtained.
