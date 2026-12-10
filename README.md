# Wizard v2, Scorekeeper und digitales Spielen

Digitale Version des Papierblocks für Wizard, als Web App, plus digitales Spielen ohne echte Karten. Nichts live, nur Vorschau.

## Dateien

- `index.html` Ansichten: Spielen, Digital spielen, Karten, Regeln, Mehrgeräte, Verlauf
- `style.css` helles, ruhiges Design, v2. Hintergrund Off White, Karten weiss mit feiner grauer Linie, Text Anthrazit, Akzent Schieferblau, Tabs als Text Tabs mit Unterstrich. Kein lila Verlauf, kein Gold, keine bunten Verläufe. Fraktionsfarben gedämpft: Blau, Rot, Grün, Gelb als dunklere Töne.
- `app.js` Scorekeeper, Punkte, Verlauf, Sprache, Mehrgeräte Scorekeeper
- `game.js` Phase 2, Spiel Engine und UI für digitales Spielen, sauber getrennt vom Scorekeeper
- `cards.js` alle 60 Karten plus 9 Sonderkarten, eigene Daten, Fraktionsfarben gedämpft
- `art.js` eigenes SVG Illustrations System für alle Karten, inspiriert von den Originalen, keine Kopien, keine externen Bilder. Panoramen in ruhigen Tönen.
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

`/tmp/wizard-test/test3.js`, jsdom, 66 Checks, alle bestanden. Geprüft: Design ohne lila Gold Verlauf, heller Hintergrund, Schieferblau Akzent, Scorekeeper Regression, Galerie 60 und 69 Karten, Regelbuch DE 13 Abschnitte mit Sonderfall Werwolf Vampir, Stichgewinner Fälle Zauberer zuerst, Drache gegen Fee, Bombe, nur Narren, Trumpf und angespielte Farbe, legale Züge und Bedienpflicht, volle Partie Klassik 4 Spieler über 3 Runden, volle Partie 30 Jahre 3 Spieler über 2 Runden, Werwolf Tausch, Vampir und Werwolf als Trumpf mit Blauer 9 und mit Drache und Trumpf Wahl, Jongleur Weitergabe im Uhrzeigersinn, Wolke Ansage Änderung, Hexe Tausch, illegale Züge abgelehnt, Plus minus Eins, Peer Mock mit privaten Händen und geprüften Aktionen, UI Digital spielen mit verdeckter Hand. Zusätzlich `/tmp/wizard-test/test_full.js`: komplette Partie Klassik 4 Spieler, 15 Runden, Phase done, Gewinner steht, Summe der Stiche je Runde stimmt, keine JavaScript Fehler.

## Offen

Echter Test mit zwei echten Geräten über https steht noch aus, in der Vorschau Datei über file ist Peer bewusst nicht eingebaut. PWA Icons sind nur als SVG vorhanden, keine PNG Icons.
