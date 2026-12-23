# Överlämning: granskningen 19 dec

Läs detta först i nästa session. Grenen `claude/granskning-19dec` (från `claude/27nov`, 765c708) har alla fynd från code review 19 dec byggda utom frågorna. Varje byggd issue har en kommentar om grenen men är öppen tills grenen når main.

## Läget

- Issues 209 till 298 (etikett `granskning 19 dec`) är fynden, index efter allvar i issue 299. Nya under arbetet: 300 till 311.
- Tolv byggomgångar med underagenter (Opus, en på Sonnet), test t155 till t239 tillagda, `node tests/run.js` grön.
- En oberoende genomläsning av hela grenen (fe850de) hittade inget allvarligt. Två fynd: 311 (patrull som tappar målet en bildruta går tillbaka till rutten, bara läst i koden) och en fråga på 256 (se nedan).
- SAVE.ver är 10: äldre sparningar läses inte. t74 knyter G:s fält till versionen.
- t123 före och efter issue 217: master 499 till 504, flyttade 82 till 52, borttagna 11 till 8, zoner utan mast 32 till 29.

## Måste göras i en session med Magnus konto

Sessionen 19 dec nådde ett annat konto i Docs- och artefaktverktygen, så detta blev ogjort:

1. **Designdokumentet** (https://claude.ai/artifact/LV1DFpR3XjETznwTT17eku): gjort 20 dec (Designen nu rev 270, loggen rev 794). Samma dag gick projektet över till issues som plan och beslutslogg (se CLAUDE.md, Plan och beslut). Uppgiften var: för in Magnus beslut. De står i `beslut.json` i den här mappen, ett per issue, och är kommenterade på respektive issue. Ändra bara det besluten berör och säg i svaret vad som ändrades.
2. **Grenartefakten** "Uppdrag Arkipelag (gren granskning-19dec)": skapad 20 dec från 6412c57, https://claude.ai/artifact/UrcHaexBZGmEm7q47TFD56 (slug e193ef2a-2fbc-4678-8cba-4c1696b96eed), med downloads. Uppdatera den vid varje push. Publicera från en kopia av index.html i scratchpad med egen `<title>`, aldrig från `D:\Dev\beachhead\index.html` utan url (se Fällor i CLAUDE.md), och med `music/theme.mp3` bredvid. Kontrollera först med get_artifact på huvudartefakten (FW4tJouRfh7tvCG1j6wCEc) att verktyget når rätt konto.
3. **Enhetsgalleriet**: `proto/enhetsgalleri.html` byggdes om i issue 264 och 266 men artefakten "Enhetsgalleri" (KGtiQZtGf2S3ZR2hnHtfXS) är inte publicerad på nytt. Publicera den när grenen går till main.

## Läget 20 dec

- Magnus besvarade de åtta frågorna 20 dec (kommentarer och etiketten `beslut` på varje issue). Byggt: 310, 256, 216 (som extra patrull utöver budgeten, godkänt av Magnus), 253, 287 och 311, sedan följdissues 317, 315 (med Magnus beslut att en order utan Shift stryker ett väntande lyft) och 316. 236, 301 och 231 lämnas som nu. Grenen står på 9be9a40, test t240 till t246, run.js grön.
- Grenartefakten är uppdaterad till 9be9a40. Designdokumentet: Designen nu rev 283 (216, 256, 317).

## Kvar

- Läckor efter 317 som inte rättats (kommentar på 317): markenheternas vägval, KROK:s varning vid manuell styrning, vrakhämtningen.
- 304 (sandlådans gkust vinner aldrig), resten av 294 (L.head(), GW, rutkoder, mk.py via lib.js), 101 (smal layout).
- Öppna frågor: 312, 313, 314.
- Därefter: Magnus provspelar grenartefakten, sedan main med `node tests/version.js`, genomgång och stängning av öppna issues enligt CLAUDE.md, huvudartefakten och Enhetsgalleriet (punkt 3 ovan) publiceras.

## Filerna här

- `r1.md` till `r12.md`: granskarnas rapporter (radnummer gäller 765c708). `brief.md`: granskningsuppdraget. `bygg.md`: uppdraget som byggagenterna följde.
- `map.json`, `created.json`, `mkissues.js`: hur rapporterna blev issues (sammanslagningar, strukna fynd). `index.md`: indexet i issue 299.
- `beslut.json`: Magnus beslut 19 dec.

## 20 Dec, later (from here on in English)

- 318 built (7c7052a): Halt strikes a lift KROK has not begun to fetch. Branch artifact updated to 7c7052a.
- CLAUDE.md is now in English; everything except player-facing game text is written in English (Magnus 20 Dec).
- WebGPU research: report and notes in `.claude/webgpu-20dec/`. Decision in issue 319 (tabled, closed not planned, triggers listed). Stage 0 is issue 320 (bench baseline), stage 1 is commented on issue 180; both for a new branch after this one reaches main.
- Leaks after 317 built (0650f2d, t247): kSeen/kFoes. Target selection left as a question on 317.
- 304 (c9bb134), 101 narrow layout (0dd0fa2), rest of 294 (b009ab8) built. New issues 321 (sandbox GETINGs stop at radio edge) and 322 (question: GÄDDA leaves after the first reloaded missile). Branch artifact at fe9373b.
- Left before main: Magnus playtests (also the narrow layout on a phone), open questions 312, 313, 314, 317 (targeting), 322.

## Night 20 to 21 Dec (branch claude/natt-21dec)

- New branch from 576de46; the granskning-19dec artifact is untouched. Branch artifact "Uppdrag Arkipelag (gren natt-21dec)": https://claude.ai/artifact/KRq9TCFMzi63VtYB8pDKDH (slug 953c0468-0989-4d54-af14-82668134b580, downloads declared).
- Built: 321 and 323 (d242278, t248), 320 per-pass GPU time and tests/bench.js (af4cf47, no baseline committed: the display slept), 173 GPU memory (af4cf47, 62b24fd, t249, tests/minne.js), 191 end screen alarm figures (493f258, t250), 206 first step (27f0bc2, bot aims at the centre in Halshuggning, still 0 of 10).
- Read-only merge sweep of issues below 209: `.claude/natt-21dec/sweep.md`. Morning report: `.claude/natt-21dec/morgonrapport.md`.
- Suggested: playtest and merge natt-21dec (it contains granskning-19dec).
