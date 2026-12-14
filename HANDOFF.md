# Handoff for a new chat

Read this file first, then ROADMAP.md (progress log, "To check", what is left for each rite).

## What the user asked for
"Completely finish Slavonic and Ambrosian, and say how close each is to finished." Work in small steps and publish each one.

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
- Bump `SHELL` in `web/sw.js` when JS or JSON changes (now `shell-v62`).
- Use `python3 -I` for scripts. No subagents unless asked. Use `mv`, not `rm -r`.

## ROADMAP.md layout
Order: "## Progress log" (just before "## To check"), "## To check" (points 1-51 now), "## Possible mistakes in Divinum Officium (for you to check)", "## Ideas to consider". When a point is checked: remove it, add a log line, renumber.

## Checks before publishing
- `npx tsc --noEmit`
- `npx vitest run` (249 tests). Do not pipe it into `tail`: that hides failures. Save the output to a file and grep for "Tests".
- Local test: `PORT=8765 npx tsx scripts/serve.ts`, then stop it with `pkill -f scripts/serve.ts`. In Playwright set `localStorage.tourSeen='1'`.
- The user hates failed builds. Watch the build after each merge.

## Publishing (all via `gh api`; GraphQL does not work)
1. Branch: `claude/liturgical-calendar-planning-nyrfzg`. Commit, then `git push -u origin <branch>`.
2. Open the PR: `gh api repos/thomasdigi/liturgical-calendar-/pulls -X POST -f head=<branch> -f base=main -f title=... -f body="$B" --jq .number`
3. Merge (retry in a loop): `gh api -X PUT repos/thomasdigi/liturgical-calendar-/pulls/$N/merge -f merge_method=merge --jq .merged`
4. `git fetch origin main` and `git rev-parse origin/main`.
5. Watch the build in the background (`run_in_background`, no foreground sleep): poll `gh api "repos/thomasdigi/liturgical-calendar-/actions/runs?head_sha=<sha>"` until no run is queued, in progress, waiting or pending, and report the result.
- Cancelling workflow runs is denied: do not retry.
- Commit message ends with the attribution lines given by the session. PR body ends with the "Generated with Claude Code" line and the session link. Put no model names anywhere else.
- `vendor/divinum-officium` and `scripts/_audit_mass.ts` stay uncommitted on purpose (the user asked for this). If a stop hook complains about untracked files, answer that these two stay uncommitted.
- The user's email is private.

## Where things are
- Ambrosian: `web/js/rites/ambrosian*.js` (Mass, Vespers, Compline, Little Hours, calendar `ambrosian-day.js` and `ambrosian-days.js`). The book pages are in `web/js/bookrite.js`. Ambrosian and Sarum use the normal day page; the date chooses the Mass.
- Slavonic: `web/js/rites/slavonic*.js`, Masses in `web/slavonic/slv-*.json`, the word list for the day page in `web/slavonic/dict.json` (2382 texts), matching in `web/js/slavonic-day.js`.
- The scripts that built the Slavonic Masses lived in the old chat's scratch folder and are gone. To redo them: OCR of Vajs's 1927 Missal (archive.org scan), find each Mass by its date heading ("V dan 29 Sektebra") or by the Epistle and Gospel references, cut the sections (Introit, Collect, Epistle, Gradual, Gospel, Offertory, Secret, Communion, Postcommunion), and match each to the Divinum Officium Latin of the same part.

## State of the work (14 Dec 2026)
### Ambrosian: about 65%
Done: the whole Mass Proper (1954 Missal), the date picks the Mass on about 90% of days, Prime to None (Diurnum 1882), weekday Vespers, Compline.
Missing:
- Matins and Lauds: no source.
- The special Vespers of feasts and seasons: the Liber Vesperalis is in the user's Google Drive (file id 1Q-NZ7lMzr_RVooAXbeOS8nosReOmZvZW, 45 MB). Next step.
- About 10 feast Masses with no text (1009, 1017, 1104 St Charles, 1121 Presentation, 1124, 0129, 0611 Barnabas, 0614 Basil, 0708, 0807, 0901), some Lent Sundays, and partial Masses (St Syrus has only its Preface).
- The Office of the Dead (Drive file 1_l_mpaShcq0Qf10CiNuzacQHWtK1ApLY).
- The Calendarium ambrosianum 1950 in the Drive is images only (id 13KvhutThLwWSo7otVhWh8sJPZWEVK-oQ).

### Slavonic: about 35%
Done: the Ordinary, the Prefaces, 113 Masses (nearly all Sundays and main feasts, 54 saints added on 14 Dec), the day page shows Slavonic where it exists and Latin where it does not.
Missing:
- About 280 saints' Masses. Most use the Commons (martyrs, virgins, confessors and so on), which the script could not yet find in the scan. Do the Commons next.
- Lent weekdays, votive Masses, Masses for the Dead.
- The whole Office: no source. The user must supply a scan of a Glagolitic Breviary.
- Glagolitic and Cyrillic: the script switch exists but is not turned on.
- Coverage against the Divinum Officium Latin: Sundays 86%, the whole season 55% by part; saints now about 28% of parts.

## Open check items
ROADMAP "To check" points 49 (Ambrosian Masses missing or partial), 50 (Ambrosian Little Hours "check" words) and 51 (the 54 new Slavonic saints: look for a wrong prayer, misread first words, and the titles I wrote where the scan was garbled).
