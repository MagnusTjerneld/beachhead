Index över fynden från code review 19 dec 2026 av gren claude/27nov (765c708). Tolv granskare läste var sin del av index.html och allt runt omkring; fynd som redan stod i 173 till 182 togs inte med. Varje fynd har en egen issue med etiketten `granskning 19 dec`. Allvaret är granskarens bedömning. Inget är byggt.

Struket efter kontroll: "Nedskjuten KROK behåller sin bärgade last" (en död KROK lämnar G.kroks efter 4 s, rad 2602, och då fäller rad 5622 uppdraget).

## Hög: spelaren drabbas eller data går förlorad

- [ ] #212 Bunkrarna som ska bevaka spärrar, minfält och öppna pass vänder gluggen åt fel håll
- [ ] #219 Spela igen, Börja om och laddning av Färjeläget startar Strömmen
- [ ] #229 Spaning utan slut: en hög GETING skickas att spana på trupp den inte kan se, och VARG väntar för alltid
- [ ] #248 KROK flyger hem till Birka med lasten i stället för att vänta vid platsen den sagt
- [ ] #249 Fältlagning som BÄVER tagit på eget initiativ raderar en senare order

## Medel: syns ibland eller i ett gränsfall

- [ ] #209 validWorld: kontrollerna "Birkas väg över land" och "Birka kan inte lägga till vid kajen" kan inte slå till sedan 23 okt
- [ ] #210 Radarmastens stag: flytten prövar en annan regel än den mkRadar väljer stagen med
- [ ] #213 Patrullerna tar fästningens reserv från vraket
- [ ] #214 En annan doktrin ställer fiender i byggnader och hus
- [ ] #220 Fältvarvet avslöjar fiender som ingen har sett
- [ ] #221 En MUS som går ombord på sin VARG utanför nätet rapporterar genast
- [ ] #222 En VARG under 30 procent som söker upp en BÄVER tappar sin orderkö
- [ ] #230 Fyra eldvägar frågar inte efter fri siktlinje
- [ ] #231 Eld som fiendens kapten aldrig hör, och ett skott ger rörliga fiender inom 320 m skyttens exakta plats (avgörs av Magnus)
- [ ] #232 GÄDDA planerar mot kustartilleriets hela cirkel fast det bara skjuter i sin kon
- [ ] #233 Återvinning lämnar en levande enhet kvar i andras order
- [ ] #238 Återtagningen uteblir när trupperna marscherat längre än 150 s
- [ ] #239 Samlade trupper står kvar för alltid när kaptenen tystnar
- [ ] #240 Bunkern ser bättre bakåt än framåt mot MUS och hög GETING
- [ ] #241 KROK beskjuts utan siktlinje och rapporteras aldrig
- [ ] #242 Kaptenen vet att en station är tagen efter 10 s, utan att någon sett det (avgörs av Magnus)
- [ ] #250 Bärgningen: fienden reagerar på det vi ser, inte på det den ser (avgörs av Magnus)
- [ ] #251 BÄVER inom känt luftvärn begär lyft var tredje sekund, och KROK stryker det var gång
- [ ] #252 Besättningens ombordorder släpps inte när fordonet avbryter: besättningen går efter KROK
- [ ] #256 Sjökortet ritar fiendens skott och mynningsflammor där skytten faktiskt står, också när den inte är spanad eller rapporterad
- [ ] #257 Sparformatet har inte höjts sedan 2 nov, sparningen minns inte världens inställningar, och autosparningen misslyckas tyst
- [ ] #260 Den nedskjutna HÖK:s vrak tumlar genom luften med sin markskugga
- [ ] #261 Holmarnas skumringar läggs på en gång till för varje ombyggnad av samma ö
- [ ] #262 Oljedepåns kontor och lastskärm står bara i 3D, och lastskärmens plats prövas inte alls
- [ ] #267 En känd fast fiende visar sitt riktiga torn och luftvärnets packning i 3D fast ingen ser den (avgörs av Magnus)
- [ ] #272 Order till enheter utanför ledningsnätet: fem val i hjulet och panelen, och callIn med namngiven enhet
- [ ] #273 Livebilderna och KAMERA 2 visar en enhet utanför nätet, huvudkameran visar INGEN SIGNAL
- [ ] #274 En fråga som lagts åt sidan med Vänta kan inte längre besvaras
- [ ] #275 Knappen Till service är en egen kopia av goRtb som saknar GÄDDA, flyktvägen och avskärningen
- [ ] #281 Inspelningen och sparningen saknar läget för proven och flaggorna
- [ ] #282 Spelarens svar på frågor spelas inte in
- [ ] #283 Byggkön finns i två kopior: knapparna går förbi queueBuild, och ingen bygghändelse spelas in
- [ ] #284 Fiendens ögonblicksbilder saknar smygspelets tillstånd
- [ ] #285 Ett fel som upprepas varje bildruta fyller inspelningen
- [ ] #289 run.js saknar tidsgräns per test, och ett test som dödas av en signal räknas som godkänt
- [ ] #290 resume.js tappar kaptenens beslut gather och retake
- [ ] #291 Tester som hoppar över det de ska pröva och ändå skriver "ok"
- [ ] #294 Issue 181 stängdes med delar ogjorda: de flesta tester läser fortfarande den g2.js som råkar ligga där
- [ ] #296 Under 1 100 px bredd går sidopanelen och knappen Inställningar inte att nå

## Låg: städning och små fel

- [ ] #211 Hamnens väggkontroll: när ingen plats är ren väljs inte den lägsta väggen, som kommentaren säger
- [ ] #215 Patrullgeneratorn: filtret på rörliga enheter verkar aldrig, och spaningsposten får fordonslängd
- [ ] #216 Många öar får färre patruller än PATROL.n[0], några ingen (avgörs av Magnus)
- [ ] #217 Mastplaceringen räknar R1 och hamnen som källor, kedjan efteråt gör det inte
- [ ] #218 W.plan stämmer inte med det som till sist ställs ut
- [ ] #223 Rampen håller kvar Birka för flygande enheter, och utan att säga varför
- [ ] #224 Landade HÖK knuffas isär efter landningen
- [ ] #225 Den bleknande markeringen avslöjar när en osedd fiende flyttar sig (avgörs av Magnus)
- [ ] #226 step fortsätter efter att banan är slut
- [ ] #227 Dolda punkter följer inte regeln för kontakt
- [ ] #228 Bildeffekterna drar ur spelets slumptal
- [ ] #234 "Räcker det som redan är på väg" räknar utan riktat pansar
- [ ] #235 GETING:s laddning skadar bunker och stridsvagn fullt ut (avgörs av Magnus)
- [ ] #236 GÄDDA:s hemorder blir aldrig klar utan material, och raden säger att den lagas
- [ ] #237 "Ögon på målet" för HÖK:s längre räckvidd frågar varken siktlinje, skydd eller nät
- [ ] #243 Luftvärnets flykt och nya plats, och återtagningens villkor, läser spelarens verkliga positioner
- [ ] #244 En patrull går fågelvägen tillbaka till sin rutt efter jakt eller larm
- [ ] #245 Utan kapten kommer motanfallet mot fältvarv och hamn direkt och tar vem som helst (avgörs av Magnus)
- [ ] #246 En återtagen radarstation kan lämna zoner utan nät
- [ ] #247 Småsaker i kaptenen
- [ ] #253 Lyft avbeställs av Shift-order och av grupporder som aldrig ges (avgörs av Magnus)
- [ ] #254 Texter som inte följer värdena, och ett fel som sväljs i scenFit
- [ ] #255 Kustbatteriets placering i två kopior
- [ ] #258 Ett minfält som hittats utan kontakt spärrar marken för alla enheter men förklaras för ingen
- [ ] #259 Sjökortets bakgrund cachar på antalet förstörda villor, bryggor och stugor, inte på vilka
- [ ] #263 Bogserlinan försvinner efter att 3D byggts om mitt i en bogsering
- [ ] #264 Den grågröna lilla cisternen byggs aldrig
- [ ] #265 BÄVER v2 visas som v1 i byggbädden och som vrak
- [ ] #266 Ny död kod sedan 10 nov: fält och parametrar som ingen läser (fortsättning på 179)
- [ ] #268 Skuggare: pow av ett negativt tal i vägen, och smoothstep med kanterna i fel ordning
- [ ] #269 Besättning till fots, stuvad MUS och last i kroken behandlas som fordon: strålkastare och motorljud
- [ ] #270 fadeSet räknar markhöjden två gånger för flygande enheter
- [ ] #271 KROK:s modeller tas aldrig bort ur R3.kroks
- [ ] #276 Hjälpen mitt i spelet släpper igenom spelets tangenter, och Fortsätt släpper spelarens egen paus
- [ ] #277 Påminnelsesignalen gäller bara KROK, fast kommentaren säger att den följer rutan
- [ ] #278 Ett dubbelklick i frågerutan kan besvara nästa fråga
- [ ] #279 Tangenter som växlar ett läge upprepas när de hålls nere
- [ ] #280 Elva kopior av inställningsknappen med fyra sätt att väga adressen mot det sparade
- [ ] #286 Inspelningen följer inte en ny ö
- [ ] #287 En sparning i äldre format startar titelns ö
- [ ] #288 Ljudet går vidare när fliken ligger i bakgrunden
- [ ] #292 t84 kontrollerar unika testfall-id bara inom sin del
- [ ] #293 t51 körs av run.js men har inga påståenden
- [ ] #295 Galleriet byggs först i deploy: ett klipp som missar stoppar publiceringen av spelet efter gröna tester
- [ ] #297 .gitignore saknar det verktygen och arbetssättet skriver i roten (nya fall till 182)
- [ ] #298 Små fel i HTML, CSS och hjälptexten

