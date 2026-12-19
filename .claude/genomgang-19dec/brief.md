# Code review av Uppdrag Arkipelag, 19 dec: gemensamt uppdrag för granskarna

Du granskar en del av ett spel som är en enda fil, `D:\Dev\beachhead\index.html` (1,76 MB, 13 577 rader, gren claude/27nov, commit 765c708). Rad 1 till 514 är HTML och CSS. Från rad 515 är allt en enda IIFE med cirka 3 800 funktioner. Spelets tillstånd ligger i `G` (bland annat `G.units`, `G.enemies`, `G.kroks`), världen i `W`, 3D i `R3`. Enheter skiljs med `u.kind` (tank = VARG, eng = BÄVER, scout = MUS, krok, drone = HÖK eller GETING, gadda, bjorn, crew) och order med `o.type`. Kod och kommentarer är på svenska och engelska. Testerna i `tests/` kör skriptet headless via `tests/g2.js` (en kopia av skriptet, byggd av `tests/mk.py`) och når interna funktioner genom exportobjektet `__BH`.

Spelet är ett smygspel: korta dödliga strider som belöning för ett förberett anfall; att bli upptäckt ska kosta och synas innan det slår till; fienden vet bara det den har sett, och det når ledningen med fördröjning. Kod som låter fienden veta mer än den sett, eller som straffar spelaren utan varning, är ett logikfynd.

Ägaren har beställt en genomgående code review, från kodkvalitet till logik, och varje fynd ska bli en GitHub-issue. Du letar i den här ordningen:

1. **Logikfel.** Faktiska fel i reglerna och flödet: tillstånd som kan fastna, order som aldrig släpps eller skrivs över, villkor som aldrig eller alltid är sanna, fel variabel eller fel index, enhetsfel (rutor om 10 m mot meter, sekunder mot bildrutor, radianer mot grader, spelets tid mot väggklockan), gränsfall (tom lista, död enhet som ligger kvar i en referens, division med noll, NaN som sprider sig, index utanför rutnätet), olika värden för samma regel på två ställen, kommentar som säger en sak och kod som gör en annan, händelser som kan ske två gånger eller i fel ordning, sådant som inte följer med i sparning och laddning eller i inspelningen.
2. **Robusthet.** Fel som sväljs tyst (`try{}catch(e){}` runt något som borde synas), lyssnare och timers som aldrig tas bort, resurser som inte frias, läsning av `localStorage` eller JSON utan kontroll, `innerHTML` med text som kommer utifrån (sparning, inspelning, adressrad), antaganden om att DOM-element eller WebGL-funktioner finns.
3. **Kodkvalitet.** Samma regel i flera kopior som glidit isär eller kommer att göra det, funktioner som gör många olika saker, tillstånd utan tydlig ägare, specialfall per enhetstyp inflikade i generell kod, magiska tal som betyder samma sak på flera ställen, död kod, vilseledande namn.
4. **Prestanda.** Bara det som syns: arbete per bildruta som växer kvadratiskt, sökvägar eller flödesfyllningar per bildruta, objekt som skapas per bildruta i heta slingor.

## Det här är redan känt: rapportera det inte igen

En genomgång gjordes 10 nov på version 627 (dagens är cirka 700, med 73 commits och cirka 1 200 nya rader sedan dess, mest smygspelets paket: fiendens kapten, larmnivå, patruller, upptäckt, skottglugg och riktat pansar, uppdragen, och åtgärder efter provspel). Rapporten för din del från då ligger i `D:\Dev\beachhead\.claude\genomgang-10nov\` (r1 till r9; radnumren gäller den gamla versionen). Läs den som hör till din del först. Följande issues är öppna och täcker redan:

- 173: grafikminnet växer, geometrier, material och texturer frias aldrig.
- 174: ordergivningen i tre beslutsträd, flera skrivare av orderkön, "kan KROK lyfta" i fem varianter.
- 175: GÄDDA har egna kopior av markenheternas logik.
- 176: nio flödesfyllningar, avståndsfält och komponentnummer i rutnätet.
- 177: ö-generatorn kontrollerar sent och delar slump mellan stegen.
- 178: långa funktioner (buildWorldTry, move, sync3D, drawMap), lägen som flaggor, kopior i modeller och shaders.
- 179: död kod (migreringar för gamla sparningar, R3.parts, vakter med typeof, if(false), defaultOrder).
- 180: prestandakandidater att profilera.
- 182: README som ändringslogg, fel i CLAUDE.md.
- 78: ska index.html delas upp i moduler.
- 160: tre små bildfel i trailern.

Ett fynd som bara upprepar något av detta ska inte med. Ett **nytt** fall av samma slag (ny död kod, en ny kopia som tillkommit sedan 10 nov, ett nytt logikfel som följer av en känd kopia) ska med, och säg då vilken issue det hör till. Lägg tyngden på logikfel och på koden som tillkommit eller ändrats sedan 10 nov; `git -C D:\Dev\beachhead diff f654720..HEAD -- index.html` och `git log` får du läsa.

## Så arbetar du

- Läs **hela** din del med Read, i bitar om cirka 120 till 150 rader (raderna är långa, upp till 6 000 tecken; några rader är för långa för ett stycke och måste läsas en och en). Hoppa inte över något; skumma inte. Delens gränser är ungefärliga: läs funktionen som korsar gränsen till slut.
- Du får **bara läsa**. Ändra inga filer i projektet, kör inga tester, inga simuleringar, ingen webbläsare, inga git-kommandon som ändrar något, inget `gh` som skriver. Kör inte `tests/run.js`, `tests/mk.py` eller något som bygger `tests/g2.js` (flera granskare arbetar samtidigt). Små egna analysskript med node är tillåtna om de bara läser; lägg dem i `C:\Users\mt-sh\AppData\Local\Temp\claude\s\158780068764\scratchpad\genomgang\` under ett namn som börjar med din dels nummer (kör med absoluta sökvägar).
- En maskinell inventering finns i samma mapp: `fns.json` (alla funktioner: namn `n`, rader `l0` till `l1`, tecken `c`, djup `d`, cyklomatisk komplexitet `cx`, antal förekomster av namnet `refs`) och `inv.txt` (största funktioner, identiska kroppar, nära dubbletter). Ledtrådar, inte facit.
- **Kontrollera varje påstående innan du skriver det.** Påstår du ett fel: läs anroparna, följ värdet, och beskriv ett konkret förlopp (vilket läge, vilken order, vad som händer sedan). Påstår du att något är oanvänt: sök namnet i hela `index.html` (också HTML före rad 515) och i `tests/`. Sök med Grep när en regel troligen finns i fler kopior. Skilj tydligt på det du har bekräftat genom att läsa koden och det du misstänker.
- Hellre tio fynd som håller än trettio som kanske stämmer. Rapportera inte stilfrågor (korta variabelnamn, täta rader, avsaknad av typer): filen är skriven kompakt med flit. Avsiktliga val som står förklarade i en kommentar med datum eller issuenummer är beslut, inte fel, om inte koden gör något annat än kommentaren säger.
- Använd aldrig tankstreck eller pratstreck (U+2013, U+2014) i din rapport.

## Rapporten

Skriv rapporten på svenska till filen `C:\Users\mt-sh\AppData\Local\Temp\claude\s\158780068764\scratchpad\genomgang\rN.md` (N är din dels nummer) och ge samma text som ditt svar. Högst cirka 1 500 ord:

1. Två till fyra meningar om hur din del är uppbyggd och vad som ändrats sedan 10 nov.
2. Fynden, rangordnade efter allvar. För varje fynd:
   - en rubrik som kan stå som titel på en issue,
   - kategori (logik, robusthet, kvalitet, prestanda, död kod) och allvar (hög: spelaren drabbas eller data går förlorad; medel: fel som syns ibland eller i ett gränsfall; låg: städning),
   - radnummer i index.html och funktionsnamn,
   - vad som är fel, med ett kort citat ur koden (högst två rader) som bevis,
   - förloppet eller följden (vad spelaren ser, eller vad nästa ändring kostar),
   - en skiss av åtgärden och dess storlek (liten, medel, stor),
   - säkerhet: **bekräftat** eller **misstänkt**, med en mening om vad som skulle avgöra saken om det är misstänkt,
   - täcker något test fallet i dag (sök i `tests/`)?
3. En kort lista över sådant du letade efter men inte fann.
