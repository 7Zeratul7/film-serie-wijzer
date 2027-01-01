# Film- en Seriewijzer

Een kijkwijzer in één bestand. Je geeft per film of serie aan of je hem gezien hebt en wat je ervan vond
(geweldig, leuk, weet niet goed, niet mijn ding, of niet gezien). Op basis daarvan krijg je tips voor titels
die je nog niet kent, met een matchpercentage en de reden waarom ze bij je passen.

## Gebruiken

Open `index.html` in een browser. Er is geen installatie of server nodig.
Je oordelen worden in de browser bewaard (`localStorage`).

## Hoe het werkt

- De catalogus (bijna 1000 titels) staat bovenaan het script in `index.html`, één regel per titel:
  `titel|jaar|f of s|genres|kenmerken|bekendheid 1-3|omschrijving`. Een titel toevoegen is een regel toevoegen.
- De tips combineren een smaakprofiel per genre en kenmerk met de gelijkenis tussen een titel en wat je
  eerder goed of slecht vond.

## Cijfers

Onder de vier oordeelknoppen staat een slider van 1 tot 10, met stappen van een half. De schaal bestaat uit vier gelijke
kwarten, één per knop. Een knop geeft het midden van zijn kwart (2, 4,5, 6,5 of 9) en met de slider stel je dat bij, ook
achteraf. Schuif je naar een ander kwart, dan verandert het oordeel mee. Het cijfer telt mee in de tips. Het oordeel staat
in `state.r`, een met de slider gekozen cijfer in `state.c`.

## Toetsen

Met de toetsen 1 tot en met 4 kies je bij Beoordelen en in het titelvenster een van de vier oordeelknoppen; de toets staat in de knop.
De spatiebalk is Niet gezien. Onder Instellingen, bovenaan de pagina, kies je andere letters, cijfers of tekens of een andere volgorde.
De keuze blijft in de browser bewaard (`-keys` in `localStorage`). Op apparaten met alleen een aanraakscherm staan de toetsen en de knop
Instellingen er niet.

## Hoofdacteurs

De hoofdacteurs (of stemmen bij animatie) staan per titel in `CAST` in `index.html`, met de titel-id als sleutel.
Ze verschijnen onder de titel en je kunt er op zoeken. Documentaires en anthologieseries hebben er geen.

## Zoeken

De zoekvelden bij Tips voor jou en in Mijn lijst geven vanaf twee letters suggesties: acteurs (uit `CAST`) en titels.
Een acteur kiezen toont al zijn of haar titels, een titel kiezen opent het titelvenster. Hoofdletters, accenten en
leestekens maken niet uit.

## Eerst kijken

Onder een titel staat wat je beter eerst kijkt, zoals een eerder deel of de serie waar een spin-off uit komt, met of je
het al gezien hebt en je oordeel. De adviezen staan per titel-id in `FIRST` in `index.html`; de uitleg van de letters staat erboven.

Daaronder staat Hierna kijken: het volgende deel, een vervolg, een spin-off of een prequel. Dat volgt vanzelf uit `FIRST`,
dus een nieuwe titel met een regel in `FIRST` verschijnt ook bij zijn voorganger.

## Meer zoals dit

Onderaan het titelvenster staan hooguit 12 titels die erop lijken en die je nog niet gezien hebt, films en series door elkaar. De
gelijkenis komt uit `vergelijkbaar.json` (aanbevelingen en trefwoorden van TMDB, elke nacht bijgewerkt door `scripts/vergelijkbaar.mjs`)
samen met de genres en kenmerken uit de catalogus. Je smaak bepaalt mede de volgorde. Per reeks staat er hooguit één titel, en moet je
eerst een eerder deel zien, dan staat dat deel er.
De knop Meer zoals dit op de kaarten bij Beoordelen, Tips voor jou en Nieuw toegevoegd opent het venster meteen bij die rij.

## Reeksen

Titels uit dezelfde reeks, zoals Marvel, DC of Star Wars, worden gespreid. Bij het beoordelen komen ze niet na elkaar zolang er
andere titels over zijn, en liefst zitten er vijf titels tussen. Bij de beste tips en op de eerste bladzijde van Tips voor jou staat
hooguit één titel per reeks. Beoordeel je een reeks laag, dan komt de rest ervan bij het beoordelen pas veel later, en ook dan gespreid. Een reeks volgt vanzelf uit `FIRST`; wat daar niet uit volgt, staat in `SAGA` in `index.html`.

## Trailers

De knop Trailer speelt de trailer af in de speler van YouTube zelf. De YouTube-id's staan per titel-id in `TRAILERS` in
`index.html`. Titels zonder regel krijgen een knop die op YouTube naar de trailer zoekt. De speler werkt alleen op de
website: open je `index.html` als los bestand, dan opent de knop YouTube.
De trailers zijn opgezocht met [KinoCheck](https://kinocheck.com/), Wikidata en de
[trailerlijst van W2TCH](https://huggingface.co/datasets/w2tch/youtube-trailers-top250) (CC BY 4.0).

## Waar te zien

Per titel staat bij welke diensten hij in Nederland te zien is: met abonnement, gratis, of te huur en te koop. Dat komt uit
`kijkaanbod.json`. De workflow `.github/workflows/kijkaanbod.yml` haalt dit bestand elke nacht opnieuw op met
`scripts/kijkaanbod.mjs`, ook voor nieuwe titels. Daarvoor is een gratis API-sleutel van TMDB nodig, als geheim `TMDB_KEY` in
de instellingen van de repository. Zonder gegevens, of als ze ouder zijn dan 30 dagen, blijft alleen de zoeklink naar JustWatch over.
De gegevens komen van [JustWatch](https://www.justwatch.com/nl), via TMDB.

Is er geen aanbod, dan staat er of de titel nog niet uit is, wanneer hij in de Nederlandse bioscoop kwam, of dat hij nu nergens
online staat. Wat JustWatch mist, staat met de controledatum in `HAND` in het script. Zo'n regel vervalt na 90 dagen of zodra
JustWatch de titel wel heeft; verlopen regels staan in het log van de workflow.

Bij Beoordelen en Tips voor jou kun je met Waar te kijken een of meer diensten kiezen, of huren of kopen. Je ziet dan alleen titels
die daar nu te zien zijn. De keuze blijft op het apparaat bewaard. Zoeken doorzoekt altijd alles.

## Posters

De posters komen van [The Movie Database](https://www.themoviedb.org/). De paden staan in `POSTERS` in `index.html`.
Deze site gebruikt TMDB en de TMDB-API, maar is niet goedgekeurd of gecertificeerd door TMDB.
