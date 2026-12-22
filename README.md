# Film- en Seriewijzer

Een kijkwijzer in één bestand. Je geeft per film of serie aan of je hem gezien hebt en wat je ervan vond
(geweldig, leuk, weet niet goed, niet mijn ding, of niet gezien). Op basis daarvan krijg je tips voor titels
die je nog niet kent, met een matchpercentage en de reden waarom ze bij je passen.

## Gebruiken

Open `index.html` in een browser. Er is geen installatie of server nodig.
Je oordelen worden in de browser bewaard (`localStorage`).

## Hoe het werkt

- De catalogus (bijna 700 titels) staat bovenaan het script in `index.html`, één regel per titel:
  `titel|jaar|f of s|genres|kenmerken|bekendheid 1-3|omschrijving`. Een titel toevoegen is een regel toevoegen.
- De tips combineren een smaakprofiel per genre en kenmerk met de gelijkenis tussen een titel en wat je
  eerder goed of slecht vond.

## Hoofdacteurs

De hoofdacteurs (of stemmen bij animatie) staan per titel in `CAST` in `index.html`, met de titel-id als sleutel.
Ze verschijnen onder de titel en je kunt er in Mijn lijst op zoeken. Documentaires en anthologieseries hebben er geen.

## Posters

De posters komen van [The Movie Database](https://www.themoviedb.org/). De paden staan in `POSTERS` in `index.html`.
Deze site gebruikt TMDB en de TMDB-API, maar is niet goedgekeurd of gecertificeerd door TMDB.
