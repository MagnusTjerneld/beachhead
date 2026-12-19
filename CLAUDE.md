# Uppdrag Arkipelag (tidigare Brohuvud): arbetsregler för Claude

## Designdokumentet

Designdokumentet "Uppdrag Arkipelag: designdokument" (https://claude.ai/artifact/LV1DFpR3XjETznwTT17eku) är källan för spelets design.

- Varje beslut som fattas i en session förs in i designdokumentet i samma session, innan arbetet avslutas. Det gäller ändrade regler, värden som ändrar hur spelet spelas, avgjorda öppna frågor och sådant vi bestämmer att inte göra.
- När något i spelet ändras så att dokumentet blir fel, rättas dokumentet samtidigt.
- Ändra bara det som beslutet berör. Säg i svaret vad som ändrades i dokumentet.
- Är det oklart om något är ett beslut eller bara en idé: fråga, eller för in det som öppen fråga.

## Riktningen: ett smygspel

Spelet är ett smygspel, inte ett actionspel (Magnus 11 nov, issue 186). Bedöm förslag och ändringar mot tre principer:

- Korta, dödliga strider är belöningen för ett förberett anfall. De förlängs inte; det som ska ta tid är spaningen och vägvalet.
- Att bli upptäckt ska kosta, och det ska synas innan det slår till. Varning och läsbarhet väger tyngre än motanfallens styrka.
- Fienden vet bara det den har sett, och det når ledningen med fördröjning.

Issue 186 håller arbetsordningen (sju paket, vart och ett med egen issue: 187, 188, 189, 167, 190, 191, och 98 med 152) och avsnittet "Så tar du vid". Ta ett paket i taget, i en gren, bakom en flagga. Värdena i paketens issues är första gissningar: ställ frågorna under "Avgörs av Magnus" innan de låses, och slå inte på en flagga som standard förrän paketet är mätt och provspelat av honom. Botarna smyger inte, så deras siffror visar vad en ändring kostar, inte om den är rolig.

## Språk och stil

- Svara på svenska.
- Använd aldrig tankstreck eller pratstreck (U+2013 och U+2014), varken i svar, kod, commits eller dokument.
- Säg emot när något verkar fel. Bästa möjliga resultat går före att hålla med.

## Arbetssätt: matcha insatsen mot frågan

- Utgå från att Magnus meddelanden är designdiskussion, om han inte uttryckligen säger "gör", "implementera", "ändra" eller liknande. "Vi måste åtgärda X" betyder att X är ett problem att lösa på sikt, inte en order nu.
- Designdiskussion: svara kort med en bedömning utifrån det du redan vet om koden och designen. Säg vad som är osäkert och vilken simulering som skulle avgöra det. Kör ingenting.
- Är du osäker på om han vill ha en ändring: fråga i en mening i slutet av svaret.
- Tydlig ändringsinstruktion: gör ändringen och kör de snabba testerna. Fråga innan du kör testboten eller andra simuleringar.
- Allt som tar mer än cirka två minuter kräver att han sagt ja först.
- Vänta aldrig med fasta sleeps. Korta jobb körs i förgrunden; längre jobb i bakgrunden med en .done-flagga och en kort poll-loop med tak.

## Issues: projektledningen

GitHub-issues (MagnusTjerneld/beachhead) är hela projektets lista över vad som är öppet. Den ska alltid stämma med spelet.

- När något byggs som en issue gäller: nämn issuen i commiten ("issue 54") och i kodens kommentar. Stäng den med en kort kommentar om vad som byggdes och vilka commits, när ändringen når main. Når den bara en gren: skriv en kommentar på issuen om grenen och stäng den vid sammanslagningen.
- Vid varje sammanslagning med main: gå igenom de öppna issues mot koden och stäng det som är klart (`state_reason` completed) eller inte längre gäller (not planned, med en rad om varför).
- Ett nytt önskemål, en bugg eller en öppen fråga som inte löses i samma session blir en issue, med källan (provspel, ö, kontrollpunkt) och vad som ska avgöras. Ett beslut av Magnus skrivs som kommentar på issuen och förs samtidigt in i designdokumentet.
- Etiketter: `bug`, `enhancement`, `question`, och `status: beslutad` när Magnus har beslutat men inget är byggt.

## Spelet

- Spelet är en enda fil, `index.html` (Three.js r128 från cdnjs, sjökortet på 2D-canvas).
- Kör de snabba testerna innan commit: `node tests/run.js` (bygger g2.js och kör t23, t51, t58, t60, t61, t62, t63, t64, t65, t66, t67, t68, t69, t70, t71, t72, t73, t74, t75, t76, t77, t79, t80, t81, t82, t83, t84, t85, t86, t87, t88, t89, t90, t91, t92, t93, t96, t97, t98, t99, t100, t101, t102, t103, t104, t105, t106, t107, t108, t109, t110, t111, t112, t113, t114, t115, t117, t120, t118, t122, t121, t119, t116, t125, t126, t127, t124, t128, t129, t130, t131, t132, t133, t134, t135, t136, t137, t138, t139, t140, t141, t142, t143, t144, t145, t146, t147, t148, t149, t150, t151, t152, t153, t154, t155, t156, t157, t158, t159, t160, t161 och t162, en och en halv till tre minuter på 16 kärnor 10 nov). run.js ger varje test samma seedade slump (BH_SEED, satt i g2.js av mk.py), så ett fel kommer tillbaka; ett test som körs för hand är oseedat som förut om inte `BH_SEED=12345` sätts. Headless sparar newGame de åtta senaste öarna. `tests/t123.js` (masternas kedja på 45 öar, cirka två minuter) hör inte till run.js; kör den efter ändringar i hur masterna eller nätet läggs ut. Starta den inte medan run.js bygger g2.js.
- `tests/lib.js` är testernas gemensamma modul (issue 181, 17 nov): `game()` bygger om g2.js när index.html är nyare och ger `__BH`, `head()`, `seed()` och modellselen `models()`. Testboten, sandlådan, t123 och fälttestet går genom den, så de läser aldrig en gammal g2.js. CI (`.github/workflows/pages.yml`) kör hela run.js före publiceringen av GitHub Pages.
- `tests/t45.js` är testboten: `node tests/t45.js base quick` (fyra öar, cirka en minut) eller `node tests/t45.js` (tio öar, två till tre minuter). Den spelar på de gamla runda öarna med spelets start (500 material, BÄVER och KROK; den bygger resten själv, issue 103), och vet var fienden står. Resultat från före 30 okt (den gamla starten, 820) går inte att jämföra. Sedan 17 nov (issue 181) köper botarna genom spelets byggkö och priser (GETING 60, inte 40) och går på spelets framkomlighet (passTank), så botsiffror från före 17 nov går inte heller att jämföra. `node tests/t45.js kapten "" 1800` är kaptenboten (`tests/kapten.js`), som spelar som Magnus inspelningar på dagens öar och med dagens start: den anfaller bara det som är spanat, med hela wingen, och förlorar ungefär lika lite som han (tio öar i 30 minuter på cirka en halv minut; `T45_WHY=1` skriver varje minut vad den väntar på, `T45_LOG=1` spelets logg). Använd den för frågor om hur ändringar slår mot en spelare som spelar försiktigt. `T45_UPPDRAG=scenfarjelaget` spelar ett scenario. På öar där boten står utan material (ö 1518, 6586 och 8080 från 500) tar den ingen punkt, också utan scenario; `START=1500` ger den material i stället (7 nov). Den hör till faktiska ändringar av fiendens försvar eller enheternas beteende, inte till resonemang, och körs bara efter att Magnus sagt ja.
- `tests/sandbox.js` är sandlådan: anfallsscenarier med en wing mot bestämda försvarare, utan att ta en hel ö (`node tests/sandbox.js --list`); scenarierna `gbunker`, `gkust`, `glv` och `gdjup` spelas med GÄDDA vid kusten. Tio omgångar av alla scenarier tar cirka tio sekunder. Den ger statistik, inte godkänt eller underkänt, och är verktyget för balans och gruppbeteende.
- `tests/falt.js` är fälttestet: wingar på riktiga öar som får order genom samma funktion som ett klick på sjökortet (två VARG mot luftvärn, tre VARG och HÖK mot bunker, två VARG och VARG med BÄVER till en punkt, GETING ut och hem, två VARG från sjön mot var och en av två bunkrar inom 90 m från varandra, `korseld`, som räknar träffarna från den andra), sex öar på cirka en halv minut (`node tests/falt.js`, eller `node tests/falt.js 5555,9052 120 lv,sparv`). Det flaggar omvägar, tid i vatten, enheter som står still med order och flyg nära luftvärn; en flagga är ett spår att följa, inte ett fel. Verktyget för vägval och beteende på riktig terräng, där sandlådans öppna arena inte räcker.
- `tests/resume.js` skriver en inspelning (Spela in testrunda) som en tidslinje: spelarens tagna punkter och förluster bredvid vad fiendens kapten såg (`seen`, `lost`) och beslutade (`node tests/resume.js fil.json [--utan-vet] [--bara-beslut]`, under en sekund); samma slags tidslinje visas på slutskärmen.
- `tests/stills.js` gör stillbildsserier och kontaktkartor av spelet (`node tests/stills.js arstider ut.jpg`, inbyggda serier `arstider`, `manader`, `vinter` och `ar`, eller en egen JSON-lista med datum, klockslag, molntäcke och kamera; kameran kan också anges i Birkas egen ram, `rel:'birka'`, eller vid fältstationens plattor, `rel:'station'`, och `prep` kör JavaScript i sidan först för att ställa upp ett läge). Varje bild tas med spelets `__BHstill`, samma steg som en bildruta inklusive trädgallringen, så att första bilden i en serie också har sina träd. Använd det i stället för egna engångsskript. Cirka 1,5 s per bild; serier över cirka 60 bilder kräver ja först.
- `tests/arstider.js` gör årstidsbilden: samma ö, klockslag och drönarkamera den tydligaste dagen per årstid, varje bild i full storlek i spelets fotoläge (`&photo`) och en bild hopsatt av fyra vertikala strimlor, vår, sommar, höst och vinter (`node tests/arstider.js [ö] [ut] [--cam x,y,z --look x,y,z --klocka --moln --bredd --datum]`, standard ö 2024 och 3402 px, cirka en minut; `--fov 30` ger längre brännvidd, och ö 9052 med `--cam 1100,170,300 --look -400,-90,1500 --fov 30` visar skog i förgrunden och skärgården bakom). Återanvänd den i stället för egna skript när årstiderna ska visas.
- `tests/poster.js` gör affischen (Magnus val 21 okt): drönarbild från skogen på ön ut över fyren och havet med alla enheter och Birka, stående 2:3 med logotypen, i trailerns filmläge (`node tests/poster.js ut.jpg [--bredd 2400] [--utan-logga]`, några sekunder). Egna scener med `--scener fil.js`. Kör den om affischen behövs efter att en modell ändrats.
- `proto/ljud.html` är ljudbänken för HÖK, GETING och GÄDDA: det gamla rotorljudet (före 25 okt) och spelets nuvarande sida vid sida, med A/B, fart, spektrum och en mätning, och GÄDDA:s vattenjetar i två varianter med robotens avfyrning (`gaddaVoice` bor i `proto/ljud.src.html` tills båten byggs). Den byggs av `python3 proto/mkljud.py`, som kopierar spelets `rotorVoice` ur index.html; kör det och committa resultatet när rotorljudet ändras. `node proto/ljud.js` mäter nivå och andel energi per frekvensband headless på några sekunder.
- `proto/avskiljare.html` är testbänken för avskiljare (stenmur, mur med stängsel, mur med buskage, raserad stenrad, åkerholme, bergrygg med branter, gränsmur med och utan blockband) på plan åkermark med spelets ljus. `node proto/avskiljare.js [ut.jpg]` renderar en översikt och varje typ från drönarhöjd, 25 m och ögonhöjd, cirka 15 sekunder. Modellerna (stenar, buskar) är tänkta att flyttas in i spelet; små murar och stängsel är sparade här men används inte i spelet tills vidare.
- Testfallen (`TESTFALL` i index.html, Inställningar › Testfall… eller en länk till grenartefakten som slutar på `#tf-<id>`) ställer upp testplanens lägen: ö, doktrin, datum, klockslag, enheter och fiender, pausat med en rad om vad som ska prövas. Lägg till ett testfall när en testplanspunkt kräver ett läge, ge punkten en Starta-länk, och låt t84 kontrollera det. Magnus kan spela in manuella testrundor (Spela in testrunda, `?rec`) och ge filen till Claude. Formatet beskrivs i filens `legend`; läs kontrollpunkterna (`events` med `type:'kontrollpunkt'`, hans kommentar, en full bild av läget och en skärmbild med hans markeringar) först; `node tests/kontrollpunkter.js fil.json` skriver ut kommentarerna och packar ut skärmbilderna som filer att titta på och spåra sedan enheterna i `snapshots` runt dem. Gren-artefakten publiceras med `capabilities: {downloads: true}` så att filen (och trailerns video) går att ladda ner.
- Varje ny version committas och pushas till GitHub (MagnusTjerneld/beachhead). Kör `node tests/version.js` före pushen till main: den sätter `VERSION` i index.html till antalet commits plus ett, och numret visas på titelskärmen och i hjälptextens rubrik (issue 95); committa ändringen. Spelets artefakt ("Uppdrag Arkipelag", tidigare "Brohuvud 2") (https://claude.ai/artifact/FW4tJouRfh7tvCG1j6wCEc) följer main och publiceras när main uppdateras. Arbete i en feature-gren publiceras i stället till en egen artefakt för grenen (titel "Uppdrag Arkipelag (gren <namn>)"), skapad vid grenens första publicering och uppdaterad vid varje push, så att grenens ändringar kan provas för sig. Webbläsarens sparade data (till exempel benchmarkets baslinje) följer inte med mellan artefakter. Publicera alltid `music/theme.mp3` med som fil bredvid sidan (spelet och trailern läser musiken därifrån; utan den är spelet tyst och trailern startar inte). Ingen separat trailer-artefakt publiceras: trailern startas från spelet (Trailer i Inställningar), och för main finns direktlänken `/beachhead/trailer/` på GitHub Pages.
- Enhetsgalleriet (`proto/enhetsgalleri.html`, på GitHub Pages under `/beachhead/proto/`, och artefakten "Enhetsgalleri", https://claude.ai/artifact/KGtiQZtGf2S3ZR2hnHtfXS) byggs av `python3 proto/mkgalleri.py` ur spelets modeller och värden. Kör det och committa resultatet i samma commit varje gång en ändring rör en enhets modell eller värden, och publicera artefakten på nytt, så att galleriet alltid stämmer med spelet.
- `tests/trailer.js` gör stillbilder av trailern, några per bild i en kontaktkarta, genom att stega filmen på dess egen klocka (`node tests/trailer.js ut.jpg --skott 5,15 --andel .2,.6`, eller `--tid 12.5,30`). Cirka 3 s per bild i molnet; alla 24 bilder två gånger är godkänt som granskning av trailern.
- `tests/filmrender.js` renderar hela trailern till en mp4 på den här datorn med spelets egen Spara video, i Edge på grafikkortet (`node tests/filmrender.js ut.mp4 [--upp 1080|1440]`, standard 1440p, cirka 50 sekunder på RTX 4080).
- `tests/trailerkoll.js` är kontrollen av trailern: den stegar varje bild utan att rendera och flaggar aktörer på marken som kör genom träd, block, murar, hus, vrak eller ut i vattnet, en kamera inne i en trädkrona och skymd sikt till motivet (`node tests/trailerkoll.js`, några sekunder, `--karta ut.png` ritar slagfältet ovanifrån med hinder, banor och kameror). Kör den efter ändringar i ö-generatorn eller i `FILM_SHOTS`; den hör inte till run.js. Lokalt på Windows använder trailerverktygen grafikkortet, eftersom swiftshader tappar WebGL-kontexten där.
- Trailern ligger i index.html (filmläget, `?trailer`, manuset i `FILM_SHOTS`) och spelas på GitHub Pages under `/beachhead/trailer/`. Den följer spelets modeller automatiskt; ändringar i själva filmen granskas med stillbilder per bild eller en lågupplöst rendering, som tar flera minuter och därför kräver ja först.
- Håll README.md och spelets hjälptext ("Hur man spelar") i takt med ändringarna.

## Fällor

En rad per fälla som har bitit oss (issue 77). Fyll på när en bugg visar sig bero på något icke uppenbart.

- Två ytor i samma plan flimrar (z-fighting) på avstånd och i rörelse: lägg en del några centimeter innanför den andra, aldrig kant i kant (stridsvagnens skrov 2 nov, 270741b).
- Allt som ska ligga på marken (vägar, dekaler, cirklar) måste draperas på terrängen i korta bitar; en rak bit mellan två punkter svävar eller går in i backen (issue 54, 117).
- Hashfunktioner med sinus i shaders ger rutor och lökringar på mobilens GPU med låg precision: använd sHash utan sinus (issue 69).
- Markfordonen är skalade till 0,8: lyftpunkter, lastens hängning och fästen räknas i modellens egna mått och skalas sedan (fHang, krokSlings, 1768b5b).
- Lägen som knyts till en enhet (kontroll, kamera, order) måste släppas när kameran byter enhet, annars styr man fel enhet (issue 26).
- Meddelanden vid en gräns (radiolänken, räckvidden) behöver hysteres, annars skickas de varje bildruta (issue 36).
- En grupporder får inte skriva över en enskild enhets reträtt (issue 25).
- Hemliga installationer måste döljas också i introt och överflygningen (structHid), inte bara på sjökortet.
- Hjälptexten, README och kodens kommentarer driver isär från koden om de inte ändras i samma commit (issue 95).
- `tests/t70.js` har CRLF-radslut: ersättningar med exakt text måste ta hänsyn till `\r`.
- Ö-generatorns rutnät (`grid`) räknar en cell på 10 m som land fast marken vid stranden kan ligga under vattenytan: en kontroll av om något står i vattnet ska läsa höjden (`elevAt`, `heightAt`), inte rutnätet (radarmastens stag 15 nov).
- Ett test som körs för hand läser den `tests/g2.js` som byggdes senast: bygg om med `python3 tests/mk.py` efter ändringar och efter en `git stash` (15 nov gick två tester igenom på den gamla koden).
- Swiftshader tappar WebGL-kontexten lokalt på Windows: kör renderande verktyg på grafikkortet där.
- En varying i en skuggare kan bli negativ längs en ytas kontur (kantutjämningen läser den strax utanför triangeln), och `pow` av ett negativt tal är inget tal. Skärmens 8 bitar klämmer bort det, men efterbehandlingens flyttalsbuffert behåller det som svarta punkter (fyrens ljuskägla 15 nov): håll värdet över noll med `max`, och granska ljuseffekter med efterbehandlingen på.
- En artefakt som redan finns kan inte skrivas över utan att den publicerade versionen läses först; `force` bara när Magnus sagt det.
- Artefaktverktyget minns filvägen: en publicering av `D:\Dev\beachhead\index.html` utan `url` uppdaterar huvudartefakten, också från en gren (10 nov, grenen 10nov hamnade där). Publicera en gren från en kopia i scratchpad med egen `<title>` och `root`, och main med `url` till huvudartefakten.
- `git worktree remove --force` på agenternas arbetsmappar tömde `tests/node_modules` (10 nov; mappen var länkad in i en arbetsmapp), så testerna som kräver `three` föll: installera igen med `npm install --no-save --no-package-lock three@0.128.0` i `tests`.
- Exportraden `Object.assign(globalThis.__BH,{...})` (runt rad 7140 i index.html) körs när sidan laddas: en `const` som deklareras längre ner ger "Cannot access before initialization" (FADE 23 nov), och t107 och t127 läser bara en del av källan, så allt som exporteras måste deklareras ovanför raden.
- `G.camDown` ligger kvar efter att kameran lämnat en GETING: läs den bara tillsammans med att kameran följer en GETING (`u.kind==='scout'&&G.camDown`, 23 nov).
- CI:s steg deploy-pages kan falla med "No artifacts named github-pages" fast testerna gått igenom (GitHubs API, 23 nov): kör `gh run rerun <id> --failed` och kontrollera VERSION på GitHub Pages.
- Val i adressen (`?scen=`, `#scen=`) kom inte fram till spelet på grenartefakten (4 nov, Strömmen och cisternerna): allt Magnus ska kunna starta på artefakten behöver en väg i spelets egna menyer, till exempel Ny ö eller Testfall.
