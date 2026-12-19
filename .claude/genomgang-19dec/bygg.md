# Rättningar efter code review 19 dec: gemensamt uppdrag för den som bygger

Du rättar fynd från en code review av spelet Uppdrag Arkipelag i `D:\Dev\beachhead` (en enda fil, `index.html`). Läs `D:\Dev\beachhead\CLAUDE.md` först och följ den (svenska, aldrig tankstreck eller pratstreck U+2013 och U+2014 i kod, commits eller text, fällorna längst ned). Du arbetar i grenen `claude/granskning-19dec`, som redan är utcheckad. Byt inte gren, rör inte main, och ändra inte designdokumentet eller någon artefakt.

Varje fynd är en GitHub-issue i MagnusTjerneld/beachhead (`gh issue view N`). Granskarnas rapporter ligger i `D:\Dev\beachhead\.claude\genomgang-19dec\` (r1.md till r12.md). Radnumren gäller commit 765c708 och flyttar sig när du ändrar.

## För varje issue, i den ordning du fått dem

1. Läs issuen och koden runt de rader den pekar på. **Kontrollera att fyndet håller** genom att följa förloppet i koden. De flesta fynd är bara lästa av en granskare. Håller det inte: ändra ingenting, skriv en kommentar på issuen om varför (stäng den inte), och gå vidare.
2. Rätta med minsta möjliga ändring som löser felet vid roten. Ingen städning runt omkring, inga nya abstraktioner utöver det issuen föreslår. Ändrar rättningen en regel som spelaren märker på ett sätt som issuen inte beskriver, eller kräver den ett val mellan två rimliga beteenden: bygg inte, skriv frågan som kommentar på issuen och gå vidare.
3. Skriv ett test som faller utan rättningen och går igenom med den: en ny fil `tests/tNNN.js` (nästa lediga nummer efter t154; se hur t152 till t154 är skrivna), eller ett tillägg i ett befintligt test när det passar bättre. Lägg nya tester i listan i `tests/run.js` och i listan i CLAUDE.md. Kontrollera att testet verkligen faller på koden före rättningen (till exempel med `git stash` av index.html, och bygg då om g2.js med `python3 tests/mk.py` före och efter).
4. Håll kodens kommentar (nämn "issue N"), hjälptexten i spelet och README i takt om beteendet som spelaren ser ändras.
5. Kör `node tests/run.js` (en och en halv till tre minuter). Allt ska gå igenom. Ett test som faller av din ändring rättar du; ett test som krävde det felaktiga beteendet ändrar du och säger det i commiten.
6. Committa en issue per commit, med "issue N" i meddelandet och sist raden `Co-Authored-By: Claude <noreply@anthropic.com>`. Lägg bara till de filer du ändrat (aldrig `git add -A`; det finns ospårade filer i roten som ska förbli ospårade).
7. Skriv en kort kommentar på issuen: vad som byggdes, commit och gren (`gh issue comment N --body-file ...`). Stäng den inte; den stängs när grenen når main.

När alla är klara: `git push -u origin claude/granskning-19dec`.

## Gränser

- Kör inte testboten (`tests/t45.js`), fälttestet eller annat som tar mer än ett par minuter, om inte ditt uppdrag nedan säger det. Sandlådan (`node tests/sandbox.js`, cirka tio sekunder) får du köra.
- Vänta aldrig med fasta sleeps.
- Kör inte två saker som bygger `tests/g2.js` samtidigt.
- Om `node tests/run.js` faller redan innan du ändrat något: stoppa och rapportera.

## Rapporten

Ditt svar, kort: per issue en rad med utfallet (rättad med commit och test, höll inte, eller fråga till Magnus), sista radens resultat av run.js, och det du såg på vägen som borde bli en egen issue (skapa den inte själv).
