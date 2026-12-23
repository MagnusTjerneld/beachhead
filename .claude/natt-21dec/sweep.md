# Merge sweep: open issues below 209 (21 Dec 2026)

Branch `claude/natt-21dec` (HEAD d242278), based on `claude/granskning-19dec`. Main is still at version 698 (d4592a0, 23 Nov), so everything since then, including `claude/27nov` (765c708), reaches main with this merge. Read only: no issue was commented on, labelled or closed. Line numbers are index.html at HEAD plus the uncommitted working copy (13 949 lines) and will drift.

Counts: DONE 0, PARTLY 10, OPEN 15, NOT PLANNED candidate 1.

| Issue | Title (short) | Verdict | Reason |
|---|---|---|---|
| 208 | Question box for more decision points | OPEN | "Stands still" set built in 765c708 (reaches main now); the rest is a question for Magnus |
| 206 | Captain bot plays the missions | OPEN | Decided, not built: tests/kapten.js has no mission logic |
| 195 | Fewer, heavier bunkers | OPEN | Idea waiting on Magnus; nothing in code |
| 191 | Package 6: mission mix and end screen | PARTLY | Weights and timeline in main 698; alarm figures and time limits remain |
| 186 | Stealth game direction (umbrella) | PARTLY | Packages 1 to 7 in main 698; 191 (alarm figures) and 195 remain |
| 185 | Tempo | PARTLY | Answered by the 186 packages; hull scaling set aside; close when Magnus agrees |
| 182 | README, CLAUDE.md, git | PARTLY | run.js time fixed, wallpapers/ gone; README, CRLF trap, smoke.py, package.json, .git, .gitattributes remain |
| 180 | Performance candidates | OPEN | Nothing built; mapStatic key still has the transform; waits for bench baseline (issue 320) |
| 179 | Dead code (10 Nov list) | OPEN | Items still in code; issue 266 cleaned a different list |
| 178 | Long functions, modes, copies | OPEN | Only minor progress (pauses through setPaused, issue 307) |
| 177 | Island generator early check, own rng | OPEN | buildWorld still rebuilds the last try; R() keep-sequence draws still there |
| 176 | Grid: shared flood fill etc. | OPEN | Nine BFS copies, no floodFrom/chamfer/markCircle |
| 175 | GÄDDA shares ground logic | PARTLY | gaddaFoes and goRtb via gaddaHome built (959717f); the rest remains |
| 174 | One order path, one orders writer | PARTLY | krokCanLift single predicate (2b08265); setOrders, setMarch, inHull etc. not built |
| 173 | GPU memory never freed | OPEN | Enemy meshes still rebuilt without dispose; route material not disposed; no r3Free |
| 172 | Three rules: coast fire, GÄDDA Offensiv, Gå fram till | PARTLY | Point 1 in main 643; points 2 and 3 unbuilt and undecided |
| 161 | Branch artifact opens two windows | NOT PLANNED candidate | No code cause, unanswered since 7 Nov |
| 160 | Trailer: three small image faults | OPEN | No trailer fix since 7 Nov |
| 101 | Mobile and touch | PARTLY | G.joy removed, narrow layout 0dd0fa2; phone test and three listed gaps remain |
| 89 | Co-op via server | OPEN | Parked by Magnus 30 Oct |
| 85 | Island 3022: harbour needs half the island | OPEN | Generator guarantee question unanswered; issue 90 did not cover it |
| 82 | Captain bot vs coast bunkers and win-all | OPEN | Both bot fixes from 10 Nov unbuilt; win condition question open |
| 78 | Split index.html into modules | OPEN | Question; Claude's view is to clean copies (174 to 178) first |
| 73 | Mission generator | PARTLY | First version in main (v536); open-ended remainder; candidate to close and split |
| 65 | Hostile Waters control scheme | PARTLY | Backspace Halt (db4ed2b) and Ctrl/Alt+digit wings; the scheme itself unbuilt |
| 64 | HÖK fully manual: strafe, weapon switch | OPEN | Decided, not built: A/D still steer, no weapon selection |

Decided (`status: beslutad`) and still unbuilt in whole or part: 206, 191 (alarm figures), 186 (via 191, 195), 172 (only point 1 decided and built; points 2 and 3 have no decision, so the label is misleading), 101 (phone test pending), 73, 65, 64.

---

## 208: Frågan i rutan över den stora vyn för fler beslutspunkter

**OPEN.** The decided part ("Vi börjar med står stilla") is built in 765c708 (branch `claude/27nov`, contained in HEAD, not in main): the shared question box is `askBox()` index.html:12460, drawn into `#mapAsk` index.html:12315 (unified by issue 277, 9783ec4). The issue's open question (which non-standing decision points also get the box, e.g. "Hämta ändå" index.html:6696, "Flyg ändå" index.html:6842, and whether questions queue) has no answer.

Suggested comment at merge: "The standing-still set (765c708) and the shared askBox (9783ec4, issue 277) reach main with claude/natt-21dec. Still open: which other decision points get the box, and queue or latest only."

## 206: Kaptenboten spelar uppdragen

**OPEN.** Decided by Magnus 17 Nov, not built. `tests/kapten.js` and `tests/t45.js` have no reference to halshugg, crew, barg or `G.mission`. Blocks the time limit measurement in 191.

## 195: Färre och tyngre bunkrar, fler rörliga förband

**OPEN.** Magnus 16 Nov: wait until 190 and 189 are playtested (they were, in main 698 on 23 Nov). No code mentions the issue; the questions under "Avgörs av Magnus" and the 27 Nov island 9163 observation (six bunkers within 200 m of the landing) are unanswered. Next step would be the counting script over many islands per doctrine suggested in the last comment.

## 191: Smygspelet 6: uppdragsmixen och slutskärmen

**PARTLY.**
- Done, in main 698: weights Frita ön 0.35 and the other three 0.65/3 (index.html:5550 to 5551; 390d0a4, cdb9053, test t149); the timeline on the end screen (`rTl` index.html:538, issue 194).
- Remaining: the end screen alarm figures (number of alarms, time to first alarm, posts silenced before reporting). Magnus 17 Nov called it the next job. Nothing in `showEnd` (index.html:12271) or elsewhere ("upptäckte dig aldrig", "oupptäckt" not found).
- Remaining: time limits (1500 s Halshuggning index.html:5554, 1800 s index.html:5559, 5561) unmeasured; depends on 206.

## 186: Smygspelet: riktning och arbetsordning

**PARTLY.** Umbrella. Packages 1 to 7 and 98/152 are in main 698 (b1e8403, d4592a0) and on by default. Remaining per the 23 Nov comment: 191 (alarm figures) and 195. Keep open until those two are settled.

## 185: Tempot

**PARTLY.** The issue says it "stays open as the source and is closed when the packages in 186 have answered it". Enemy initiative (point 1) is built through 187, 188, 189 and 167, all in main 698. Longer fights (point 2, hull scaling k) are set aside, not struck by Magnus. Suggest asking Magnus whether to close.

Draft comment (if he agrees): "Closing: enemy initiative is answered by the stealth packages in issue 186 (187, 188, 189, 167, in main since version 698). Hull scaling stays set aside per the 11 Nov decision and can be reopened if the packages are not enough."

## 182: Projektets filer: README som ändringslogg, fel i CLAUDE.md och git

**PARTLY.**
- Done: CLAUDE.md no longer says "drygt en minut" for run.js (now "one and a half to three minutes", ff49afa and later). `wallpapers/` no longer exists in the working tree, so its .gitignore item is moot. Issue 297 (3f3cf8e) extended .gitignore for root output.
- Remaining:
  - README.md is now 303 621 bytes on 467 lines (worse than 221 152); CHANGELOG versus decision log still undecided (issues are now the decision log, which may answer it).
  - CLAUDE.md trap "tests/t70.js has CRLF line endings" still present; `core.autocrlf=true`, no `.gitattributes`.
  - `tests/smoke.py` still has 5 `wait_for_timeout` calls against the no fixed sleeps rule.
  - `tests/package.json` still named `brohuvud-tests`, no script for run.js.
  - `.git`: 4 649 loose objects, 385 MB (was 240 MB); `git gc` not run.

## 180: Prestanda: kandidater från kodgenomgången att profilera

**OPEN.** Nothing built. `mapStatic` key still contains the canvas transform (index.html:7556 to 7557), particles are still one Sprite with own SpriteMaterial each (index.html:11945, 11959), `drawBatteryLimit` unchanged (index.html:7545). The 20 Dec WebGPU comment puts this after the bench baseline (issue 320).

## 179: Död kod från kodgenomgången

**OPEN.** Spot checks: `crewOld` (index.html:5837, 5865), `R3.parts` (still referenced, index.html:11020, 11048), `FILM.parts/lts/tr/ms` (index.html:12991), `if(false)`, `case'target'`, `barrierNearest`, `recycleWarn`, `drawCalls`, the `__BHt*` hooks, `callCands`, `W.reach=`, `const line=inner`, `e+=0`, and the CSS `.cstate .cbody .cname .ccam` all still present; `tests/t126.js:44` still uses `B.cellCenter`, `tests/t130.js:30` still `B.hOf`; the proto files listed are all still in `proto/`. Issue 266 (64717d5) removed a different, newer list ("fortsättning på 179").

## 178: Långa funktioner, lägen som flaggor och kopior i modeller och shaders

**OPEN.** Minor progress only: issue 307 (35df7bf) routes help, brief, Autopaus and Spela vidare pauses through `setPaused` (index.html:2401); `G.paused=` now written 11 times (was 17). No `drawFrame`, no `MODE`, no per-type mesh table, shader hash copies (`rH`, `wHash`) remain. The issue itself says to do these opportunistically, not as a project.

## 177: Ö-generatorn: tidig kontroll och egen slump per steg

**OPEN.** `buildWorld` (index.html:1012 to 1019) still runs `validWorld` after each full build and still rebuilds try N-1 at the end; `if(first&&mids.length){R();R();}` still present. The question (may islands change for the same seed) is unanswered.

## 176: Rutnätet: gemensam flödesfyllning, avståndsfält och komponentnummer

**OPEN.** `landReach`, `groundReach`, `reachFrom` still separate BFS bodies (index.html:5347, 5351, 5371); `scenShore` (5994) and `navField` (2427) separate; `routeStep` (2509) and `scenShipStep` (6277) still parallel; the LCG `16807` still appears 6 times. No `floodFrom`, `chamfer`, `markCircle` or component labels.

## 175: GÄDDA delar markenheternas logik i stället för egna kopior

**PARTLY.**
- Done: the enemy filter is one `gaddaFoes` (index.html:3107; 959717f, issue 170, now via `kFoes`, issue 317); `goRtb` sends GÄDDA home through `gaddaHome` (959717f).
- Remaining: GÄDDA service still `8*dt` without the pad rate (index.html:3463, against `8*sr*dt` at 3012); the brake idiom `gaddaPhys(u,clamp(-(u.vf||0)*.5...` appears 10 times (no `gaddaStop`); no `seaThreats` or `inbound`; retreat and wait-for-KROK copies, `gaddaWater` duplication, two AA models (`aaDown`), mkGadda's private helpers not checked in detail and presumed unchanged.

## 174: Ordergivningen i en väg

**PARTLY.**
- Done: "Kan KROK lyfta" is one predicate `krokCanLift` (index.html:6856, used at 6858 and 11398; 2b08265, issue 169).
- Remaining: no single order decision for defaultOrder/groupOrder/callIn; no `setOrders` (`u.orders=` still 28 direct writes); `needsRepair` not merged (`damagedV`, `repCap` index.html:2144, 2146); no `inHull`/`HULL`; hull margins and `range+15` (7 times) still literal; no `setMarch` (`e.march=pth` 8 times); KROK set-down/couple helpers not built.

## 173: Grafikminnet växer

**OPEN.** No `r3Free`. Enemy meshes are still removed without dispose when unseen and rebuilt with `mkEnemyMesh` when seen again (index.html:10919, 10932). The route line is rebuilt with a new `LineBasicMaterial` and only its geometry disposed (index.html:11050, 11053). Related but separate fixes: issue 271 (c2fd422) removes dead KROK models. Not measured (`renderer.info.memory`); note `tests/minne.js` is untracked in the working tree and may be the start of that measurement.

## 172: Tre regler att avgöra

**PARTLY.**
- Point 1 (coast artillery fire in the cone, line of sight, zeroing) done and in main 643 (d1a38fc, 27a1754, test t136).
- Point 2 (GÄDDA on Offensiv under 50 % that never gets to fire): unbuilt; `gaddaTick` still waits for `o.fired` with no timeout (index.html:3469 to 3471). No decision.
- Point 3 ("Gå fram till" on mines and barriers): wheel still gives the same `groupOrder({mine:m})` for "Röj minfältet" and "Gå fram till" (index.html:11597 to 11602). No decision.
- The `status: beslutad` label covers only point 1; points 2 and 3 are still questions.

## 161: Grenartefakten öppnar två fönster

**NOT PLANNED candidate (suggestion, Magnus decides).** The game has no `window.open` or `target=_blank`; the questions to Magnus (when, which windows, also on main) have been unanswered since 7 Nov, and nothing in the repo can fix it.

Draft: "Closing as not planned: no cause in the game (no window.open), and it has not been reported again since 7 Nov. Reopen if it comes back, with when it happens."

## 160: Trailern: tre små bildfel kvar efter översynen

**OPEN.** No trailer fix since c7fcc86 and 6c53c69 (7 Nov); the later commits touching the trailer (fb0fd8b audio suspend, e2f8896 poster) do not address the three faults. Verifying needs stills (`tests/trailer.js`), which needs a yes. Magnus has not said whether they should be fixed.

## 101: Styrning på mobil och pekskärm

**PARTLY.**
- Done: remains of `G.joy` removed (6d70243, 30 Oct, in main). Narrow layout under 1100 px (0dd0fa2, this branch; `@media (max-width:1099px)` index.html:290, 315; `layoutWide` index.html:12083), replacing the issue 296 stopgap (9652c3a).
- Remaining: Magnus's test on a real phone; the three gaps listed 20 Dec (page scrolls only outside chart and camera, Byt vy button covers the T+ clock, keyboard help shown in narrow layout). Issue 296 is still open and should be closed together with this sweep's merge if 0dd0fa2 replaces it.

## 89: Coop via server

**OPEN.** Parked by Magnus 30 Oct ("en tanke för framtiden"). Nothing built.

## 85: Ön 3022: hamnen kräver att halva ön tas

**OPEN.** The question (what the generator must guarantee about the harbour relative to the landing) is unanswered. Issue 90 (closed completed) built the coast artillery chain but explicitly left 85 as a separate item.

## 82: Kaptenboten mot kustbunkrarna och segervillkoret alla punkter

**OPEN.** The two bot fixes proposed 10 Nov are not built: `reach` in `tests/t45.js:24` uses `passTank` (the VARG predicate, amphibious) also for BÄVER, so water is still not an obstacle for it; the job release in `tests/kapten.js:107 to 109` predates the issue (626b34a) and only covers `unsafeWait`, not a job BÄVER makes no progress on. The win-all question is still Magnus's; 191 lowered Frita ön's weight but did not change `WIN.all`.

## 78: Ska index.html delas upp i moduler

**OPEN.** Question. index.html is now 13 949 lines. Claude's recommendation (clean the copies in 174 to 178 first) still stands; none of those is done.

## 73: Uppdragsgenerator

**PARTLY.** First version in main since v536 (cae2faa): `MISSION` with Frita ön, Halshuggning, Nedskjuten besättning, Bärgningen (index.html:5550 to 5561), failure on time and losses (`misFail` index.html:5852 to 5869), Kustbatteriet turned into an island feature (issue 90, closed). Remaining items are open-ended: more mission concepts as building blocks, defence gathered around the mission goal (partly by issue 139, closed). Suggest closing as completed and moving any new mission ideas to their own issues.

Draft (if Magnus agrees): "Closing: the generator is built and in main (missions Frita ön, Halshuggning, Nedskjuten besättning, Bärgningen; fail on time and losses; Kustbatteriet as an island feature via issue 90; defence around the goal via issue 139). New mission types get their own issues."

## 65: Ärv Hostile Waters kontrollschema

**PARTLY.**
- Done: Backspace Halt strikes the selected units' orders (db4ed2b; handler index.html:12164, help text index.html:432). Ctrl or Alt plus a digit makes a wing, Shift plus a digit adds one (index.html:12172 to 12178), matching HW's group keys.
- Not built: Q/E altitude, A/D strafe, right-click target cycling, Tab target, Shift+digit camera picture-in-picture, F1 to F3 rooms, F6/F7 quick save, Ctrl AI drive. Magnus 30 Oct: a large job in its own branch together with 64 and 101.

## 64: HÖK ska gå att flyga manuellt fullt ut

**OPEN.** Decided, not built. `DRIVE` is still W A S D and arrows (index.html:11881), and A/D steer (`CTRL.steer`, index.html:13876) rather than strafe; R still fires the rocket directly (index.html:12181); no weapon selection anywhere. Waits for the 65 control scheme job.
