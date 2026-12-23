# Morning report, night 20 to 21 Dec

The report itself is the artifact "Morning report 22 Dec" (https://claude.ai/artifact/6Qfg8WtLFSCeey3eX3ZHqd), with answer fields saved in its db collection `answers`. This file is a copy.

Branch `claude/natt-21dec`, made from `claude/granskning-19dec` (576de46). The playtest build of granskning-19dec was not touched. Six commits, all quick tests green (`node tests/run.js`, t23 through t250). Branch artifact: https://claude.ai/artifact/KRq9TCFMzi63VtYB8pDKDH (has everything from granskning-19dec plus tonight).

## Built

1. **Issue 321, sandbox radio** (d242278). The sandbox now gives Birka's radio the whole island, like its command net. A warning line appears if an order still stops at the radio edge.
2. **Issue 323, a real GÄDDA bug found through 321** (d242278, t248). GÄDDA could lie in "I skjutläge" just outside its reach (263 m against 260) and never fire. That happened when the target had drifted a little after the firing spot was chosen. Now a spot that is out of reach is given up. In the sandbox's gkust scenario: 106 s with the spotters in the wrong place, 186 s with them in the right place (because the boat got stuck), 108 s after the fix.
3. **Issue 320, GPU time per pass** (af4cf47).
   - The benchmark now splits the card's time into passes: shadow, scene, water, ground, post, pip, kam2 and feed.
   - A Spara fil button saves the run as JSON.
   - `tests/bench.js` runs the benchmark on this machine's graphics card.
   - No baseline is committed. With the screen asleep, every scenario had a 10 to 14 s stall, and two runs of the same code differed by up to a factor of two.
   - First reading anyway: at 1080p on the RTX 4080, the frame is limited by the CPU's 3D work (draw calls, 5 to 13 ms), not by the card (4 to 9 ms). The live feeds cost about as much GPU time as the main scene.
4. **Issue 173, GPU memory** (af4cf47, 62b24fd, t249).
   - What the game no longer uses is now freed: geometries and textures every 20 s, materials when the island changes.
   - An enemy out of sight keeps its model, hidden, instead of having it rebuilt every time it comes back into view.
   - The route line keeps one material; debris uses one unit box.
   - Measured over eight new islands with `tests/minne.js`: geometries climbed to 904 to 984 before; now they stay between 156 and 649. Textures went 38 before, 17 after.
5. **New trap:** a second `function` with an existing name silently replaces the first. My first version did exactly that, and every island build failed in the browser while the headless tests passed. t249 now checks that no top-level function name is declared twice, and the trap is in CLAUDE.md.
6. **Issue 191, the alarm figures on the end screen** (493f258, t250). With the captain on, a second row shows three figures: Larm, Oupptäckt i, and Tystade före rapport. When there was no alarm, the line "Fienden upptäckte dig aldrig" appears. I checked it in the browser at desktop and phone width.
7. **Issue 206, first step** (27f0bc2). In Halshuggning, the captain bot now aims at the command centre, or at the search ring until the centre is found. Neither the old nor the new bot takes the centre within 1500 s on any of the ten islands. On 1234, the wing splits around a barrier on the way, the BÄVER doesn't blow it, and service has used up all the material. Details are on 206.

## The merge sweep (read only, `.claude/natt-21dec/sweep.md`)

- None of the 26 open issues below 209 is fully done. Ten are partly done.
- Main hasn't moved since version 698 (23 Nov). The merge brings in 27nov, granskning-19dec and tonight's work together.
- Suggested closures (your call; drafts are in the sweep):
  - 185 and 73: completed.
  - 161: not planned.
  - 296: together with 101.

## Questions for you

1. **Which build to playtest:** suggest the natt-21dec artifact, since it holds everything, and then merging that branch.
2. **191:** should the fewest alarms also be saved as a record per island?
3. **320:** run `node tests/bench.js bench/rtx4080-1080p.json --label rtx4080-1080p` with the screen awake (five minutes), and use Spara fil on the GTX 1070, the laptop and a phone.
4. **206:** may I keep tuning the bot (blowing barriers on the way, holding back material for service)? And how should it fetch the crew and the vehicle?
5. **Close 185, 73 and 161?**
6. **Still open:** 317 (targeting), 322, and 312 to 314.

## Noticed

On a phone-width window, the title screen shows a horizontal scrollbar (seen in the end screen screenshot). It may be one more gap for 101.

## After the report: backlog work (21 to 22 Dec)

You said to work freely on the backlog. Everything is in claude/natt-21dec and on the branch artifact (version 1797895434-4fb2). run.js passes.

- **180, speed:**
  - Particles and wake rings are drawn as one instanced mesh each. With ten blasts that is 780 draw calls instead of 1767, and stills match the old ones.
  - The enemy checks range before line of sight.
  - fireSpot is four times faster.
  - Elevation is checked only within the enemy's look.
  - The sea chart is not drawn under the title or the briefing.
  - In a seeded game: losClear went from 908 to 2 ms, fireSpot1 from 4364 to 1024 ms, and the step from 9.7 to 6.6 s.
  - The range-first change gives slightly different games, because of the line-of-sight cache. The other changes give identical games. Details are on 180.
- **179, dead code, part one:**
  - Removed: unused particle lists, fallback models and old CSS.
  - t126 and t130 now test what they claim. t126's sea check had never run.
  - Left alone, with reasons on 179: the save migrations in applySave, which old checkpoints still use. Question 7 below.
- **206, the bot:**
  - Four stalls fixed: the search ring, the barrier cover, nothing being reachable from Birka's deck, and a VARG left waiting on the pad.
  - Frita ön got better (seed 12345: 23 kills instead of 18).
  - Halshuggning is still 0/10. It now stops on the bot's economy (empty store, nothing to salvage), so the bot can't judge the mission yet.

7. **179:** does "no code for old saves" also cover old checkpoints in recordings? If yes, the migrations in applySave and crewOld can go.
