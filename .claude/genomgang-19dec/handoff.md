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

## Öppna frågor till Magnus

- 216: patrullernas budget.
- 253: Shift och lyft.
- 236: GÄDDA:s kö utan material.
- 287: ska raderna "(äldre format)" bort?
- 301: delad syn vänder aldrig en bunker. Får ett färskt tips vända den en kort stund?
- 231: en bunker som beskjuts vänder sig mot skyttens exakta plats. Ska det bli ungefärligt?
- 256: en osedd död ligger kvar på sjökortet, men 3D visar sprängningen, loggen skriver "utslagen" och fältvarvet (220) slutar stå still. Ska de också vänta tills döden setts?
- 310: reträtten (issue 166) väntar 5 s på stället fast enheten redan står inom räckhåll och beskjuts. Ska den köra ut direkt?

## Kvar att bygga

- 311 (verifiera först med ett test).
- 304 (sandlådans gkust vinner aldrig), resten av 294 (L.head(), GW, rutkoder, mk.py via lib.js), 101 (smal layout).
- Därefter: Magnus provspelar grenartefakten, sedan main med `node tests/version.js` och genomgång av öppna issues enligt CLAUDE.md.

## Filerna här

- `r1.md` till `r12.md`: granskarnas rapporter (radnummer gäller 765c708). `brief.md`: granskningsuppdraget. `bygg.md`: uppdraget som byggagenterna följde.
- `map.json`, `created.json`, `mkissues.js`: hur rapporterna blev issues (sammanslagningar, strukna fynd). `index.md`: indexet i issue 299.
- `beslut.json`: Magnus beslut 19 dec.
