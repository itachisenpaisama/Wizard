# Wizard v2, Scorekeeper und digitales Spielen, Feedback Runde

Digitale Version des Papierblocks für Wizard, als Web App, plus digitales Spielen ohne echte Karten. Nur Vorschau, nichts live, nichts auf GitHub gepusht.

## Feedback Runde, 2026-12-10

- Keine echten Namen mehr in Beispielen: Demo Spieler heißen jetzt Spieler 1 bis Spieler 4, in Scorekeeper und Digital spielen, auch in Platzhaltern. Geprüft, Farid, Mark, Karina und Mila kommen in Demo und Beispielen nicht mehr vor.
- Layout stabil: Eingabekästen im Scorekeeper und im Digital spielen haben feste Höhen für Punkte, Summe und Hinweise, zum Beispiel min-height für .entry, .pts, #sumWarn und #cloudHint. Die Summe wird immer angezeigt, auch wenn noch nichts eingetragen ist, die Punkte Zeile bleibt immer reserviert, die Wolke Hinweis Zeile bleibt mit visibility hidden reserviert. Dadurch verschiebt sich beim Eingeben von Vorhersage und Stichen nichts mehr.
- Trumpfkarte in der Tischmitte: Digital spielen zeigt die aufgedeckte Trumpfkarte jetzt als echte Karte in der Mitte, groß und klar, mit Farbe, Wert und Name, mit Art. Bei kein Trumpf steht dort eine leere Karte mit Kein Trumpf. Bei Werwolf Tausch und Vampir Trumpfwechsel aktualisiert sie sich sofort, weil sie aus dem Spielstand gerendert wird.
- Gesamtstand identisch: Digital spielen nutzt jetzt dieselbe Render Funktion wie der Scorekeeper, window.WIZARD_STANDINGS, gleiche Tabelle, gleiche Spalten, gleiche Punkte Anzeige, gleicher Verlauf der Runden.
- Plus minus Eins auch im Scorekeeper: Schalter in der Scorekeeper Partie Anlage, zusätzlich zum Schalter in Digital spielen. Wenn aktiv, darf die Summe der Ansagen nicht gleich der Stichzahl sein, sonst Block beim Abschließen der Runde mit Hinweis.
- Karten Übersicht neu: Die Galerie zeigt nur noch Art und Stats, also Farbe, Wert, Volk, Rolle, bei Sonderkarten Wert und Typ. Keine langen Erklärungstexte mehr in der Galerie. Tippen auf eine Karte öffnet ein Popup mit großem Bild, Stats, Effekt, Inspiration und Trumpf Aufdeckung. Popup schließt mit Schließen Button, Escape und Tippen außerhalb.
- Bilder neu, Anime und Game Stil: Alle 69 Karten haben neue eigene SVG Illustrationen im Anime und Game Stil, mit Gesicht, Haaren, Kleidung, Waffe und Hintergrund. Die 4 Zauberer sind je einer Farbe zugeordnet: Roter Feuer Elf Magier Prinz, Blauer Frost Lich, Grüner Wald Druide, Gelber Sturm Riese Magier. Die 4 Narren ebenso je einer Farbe als Anime Trickster. Sonderkarten ebenso im Anime Game Stil: Drache, Fee, Bombe, Werwolf, Jongleur, Wolke, Gestaltenwandler, Hexe, Vampir. Alle Bilder sind eigene neue Zeichnungen, keine kopierten Artworks, keine Fotos, keine echten Blizzard oder Anime Bilder, und die Karten tragen in der App keine echten Charakternamen. Im Popup steht nur ein Hinweis auf den Archetyp in eigenen Worten.

## Dateien

- `index.html` Ansichten: Spielen, Digital spielen, Karten, Regeln, Mehrgeräte, Verlauf
- `style.css` helles, ruhiges Design, v2. Hintergrund Off White, Karten weiss mit feiner grauer Linie, Text Anthrazit, Akzent Schieferblau, Tabs als Text Tabs mit Unterstrich. Kein lila Verlauf, kein Gold, keine bunten Verläufe. Fraktionsfarben gedämpft: Blau, Rot, Grün, Gelb als dunklere Töne.
- `app.js` Scorekeeper, Punkte, Verlauf, Sprache, Mehrgeräte Scorekeeper
- `game.js` Phase 2, Spiel Engine und UI für digitales Spielen, sauber getrennt vom Scorekeeper
- `cards.js` alle 60 Karten plus 9 Sonderkarten, eigene Daten, Fraktionsfarben gedämpft
- `art.js` eigenes SVG Illustrations System für alle Karten im Anime und Game Stil, eigene neue Zeichnungen, keine Kopien, keine externen Bilder. Gesichter, Haare, Kleidung, Waffen und Hintergründe sind erkennbar, in ruhigen Tönen passend zum seriösen Design.
- `rules.js` Regelbuch als eigene Zusammenfassung, Deutsch und Englisch, mit neuem Abschnitt Interaktionen und Sonderfälle und hervorgehobenem Sonderfall Werwolf als Trumpfkarte und Vampir wird gespielt
- `peerjs.min.js` PeerJS 1.5.4 lokal, für Mehrgeräte, kein CDN
- `manifest.json`, `sw.js`, `icon.svg`
- `build_preview.py` baut die Vorschau aus den getrennten Dateien, jetzt auch mit game.js

## Vorschau

`~/workspace/your_files/Wizard-v1-Vorschau.html`, 156 KB, eine Datei, läuft ohne Backend.
Multiplayer geht in der Datei über file nicht, der Hinweis dazu steht in den Mehrgeräte Ansichten. Auf https oder localhost geht Peer.

## Regeln, Punkte, Runden

Richtige Vorhersage: 20 Punkte plus 10 Punkte je Stich. Falsche Vorhersage: minus 10 Punkte je Stich Abweichung.
Runden: 3 Spieler 20, 4 Spieler 15, 5 Spieler 12, 6 Spieler 10, 2 Spieler 30 als Option.
Geber wechselt jede Runde, Trumpf pro Runde wählbar, letzte Runde klassisch ohne Trumpf, bei 30 Jahre bleibt eine Karte übrig zur Trumpfbestimmung.

## Editionen

Klassik: 60 Karten. 30 Jahre Edition: 60 plus 9 Sonderkarten, Galerie und Regelbuch zeigen die Sonderkarten, Wolke Anpassung pro Person und Runde eingebaut.

## Digital spielen, Phase 2

Neuer Tab Digital spielen, neben dem Scorekeeper.

- Modus Pass and Play auf einem Gerät: Hand ist verdeckt, erst auf Tippen anzeigen, nach dem Zug wieder verdecken, damit die nächste Person das Gerät bekommt. Modus Mehrgeräte Peer: Host mischt aus, jede Person bekommt nur die eigene Hand auf das eigene Gerät, Tischzustand wie Trumpf, aktueller Stich, Ansagen, Stiche, Punkte und Zugreihenfolge wird an alle gesendet, Aktionen werden an den Host gesendet und dort geprüft. Host ist Autorität. Verbindung direkt von Gerät zu Gerät über WebRTC, PeerJS Signalisierung nur zum Finden, keine Cloud, keine Accounts. Solo Pass and Play funktioniert ohne Internet.
- Spieler 2 bis 6, Edition Klassik oder 30 Jahre, Variante Plus minus Eins als Schalter.
- Engine in game.js: Deck bauen, mischen, austeilen, Trumpf aufdecken mit allen Sonderfällen, Werwolf Tausch vor den Vorhersagen, Vorhersagen links vom Geber beginnend, Geber zuletzt, Stiche mit Bedienpflicht, illegale Karten deaktiviert mit Grund, Sonder Entscheidungen mit klarem Dialog: Farbe wählen bei Jongleur und Wolke, Zauberer oder Narr bei Gestaltenwandler, Trumpf wählen, Hexe Tausch wählen, Wolke plus oder minus 1.
- Stichgewinner: erster Zauberer, außer Drache, außer Fee mit Drache, sonst höchste Trumpfkarte, sonst höchste Karte der angespielten Farbe, nur Narren: erster Narr, Bombe: niemand gewinnt, wer ohne Bombe gewonnen hätte, eröffnet den nächsten Stich. Jongleur Weitergabe nach dem Stich, außer im letzten Stich, auch bei Bombe. Wolke direkt am Ende des Stichs, bei Wolke und Bombe keine Änderung, bei Wolke und Jongleur zuerst Jongleur, bei Wolke und Hexe zuerst Wolke. Hexe erst nach allen anderen Effekten, Tausch Handkarte gegen Stichkarte, auch Sonderkarte, nicht die Hexe. Vampir kopiert die Trumpfkarte, liegt dort der Werwolf, sofort neue Karte aufdecken und diese kopieren, Trumpfwechsel gilt sofort bis Rundenende.
- Punkte automatisch nach jeder Runde, Gesamtstand, Rundenverlauf, Gewinner am Ende.

## Mehrgeräte Scorekeeper

Host startet eine Session, bekommt einen 5 Zeichen Code und einen Link mit ?join=CODE. Joiner geben Code, Namen und Farbe ein. Host ist Autorität, kann jede Eingabe korrigieren. Alle sehen denselben Live Stand. Verbindung direkt von Gerät zu Gerät über WebRTC, PeerJS Signalisierung nur zum Finden, keine Cloud, keine Accounts.

## Urheberrecht

Kein kopierter Regeltext, keine kopierten Kartenbilder. Regelbuch eigene Zusammenfassung, Karten eigene SVG Zeichnungen, Link auf die offizielle AMIGO Anleitung in der Regeln Ansicht.

## Test

`/tmp/wizard-test/test4.js`, jsdom, 46 Checks, alle bestanden, keine JavaScript Fehler. Geprüft: keine echten Namen in Demo und Beispielen, Demo Spieler 1 bis 4 in Scorekeeper und Digital spielen, feste Höhen für Eingabekästen, Punkte und Summe, Trumpfkarte in der Tischmitte in Digital spielen, Gesamtstand in Digital spielen identisch zum Scorekeeper über dieselbe Render Funktion, Plus minus Eins im Scorekeeper blockt Summe gleich Stichzahl und lässt Summe ungleich zu, Galerie nur Art und Stats, Popup öffnet mit Erklärung und schließt mit Button, Escape und Tippen außerhalb, alle 60 Karten und 9 Sonderkarten mit neuem Anime Game SVG Bild, Zauberer und Narren je Farbe ein eigenes Bild, keine kopierten Charakternamen, volle Partie Klassik 4 Spieler bis Phase done.
`/tmp/wizard-test/test3.js`, jsdom, 66 Checks, alle bestanden bei erneutem Lauf, nach einem zufälligen Lauf mit 64 von 66, bei dem die Trumpfkarte ein Zauberer war und die Hand in der Trumpf Wahl Phase noch nicht gezeigt wurde. Geprüft: Design ohne lila Gold Verlauf, heller Hintergrund, Schieferblau Akzent, Scorekeeper Regression, Galerie 60 und 69 Karten, Regelbuch DE 13 Abschnitte mit Sonderfall Werwolf Vampir, Stichgewinner Fälle Zauberer zuerst, Drache gegen Fee, Bombe, nur Narren, Trumpf und angespielte Farbe, legale Züge und Bedienpflicht, volle Partie Klassik 4 Spieler über 3 Runden, volle Partie 30 Jahre 3 Spieler über 2 Runden, Werwolf Tausch, Vampir und Werwolf als Trumpf mit Blauer 9 und mit Drache und Trumpf Wahl, Jongleur Weitergabe im Uhrzeigersinn, Wolke Ansage Änderung, Hexe Tausch, illegale Züge abgelehnt, Plus minus Eins, Peer Mock mit privaten Händen und geprüften Aktionen, UI Digital spielen mit verdeckter Hand. Zusätzlich `/tmp/wizard-test/test_full.js`: komplette Partie Klassik 4 Spieler, 15 Runden, Phase done, Gewinner steht, Summe der Stiche je Runde stimmt, keine JavaScript Fehler.

## Offen

Echter Test mit zwei echten Geräten über https steht noch aus, in der Vorschau Datei über file ist Peer bewusst nicht eingebaut. PWA Icons sind nur als SVG vorhanden, keine PNG Icons.
