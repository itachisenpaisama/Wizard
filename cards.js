/* Wizard v1, Karten Daten, eigene Darstellung, keine kopierten Bilder */
(function () {
  "use strict";
  var COLORS = [
    { id: "gelb", de: "Gelb", en: "Yellow", folkDe: "Riesen", folkEn: "Giants", css: "#8a6d1f", dark: "#6b5316", ink: "#422006" },
    { id: "rot", de: "Rot", en: "Red", folkDe: "Zwerge", folkEn: "Dwarves", css: "#9a3d3d", dark: "#6e2b2b", ink: "#450a0a" },
    { id: "gruen", de: "Grün", en: "Green", folkDe: "Elfen", folkEn: "Elves", css: "#2f6b4a", dark: "#1e4a32", ink: "#052e16" },
    { id: "blau", de: "Blau", en: "Blue", folkDe: "Menschen", folkEn: "Humans", css: "#2f5d8a", dark: "#1e4060", ink: "#172554" }
  ];
  var cards = [];
  COLORS.forEach(function (c) {
    for (var v = 1; v <= 13; v++) {
      cards.push({ id: c.id + v, kind: "zahl", color: c.id, value: v, de: c.de + " " + v, en: c.en + " " + v, folkDe: c.folkDe, folkEn: c.folkEn });
    }
  });
  for (var z = 1; z <= 4; z++) {
    cards.push({ id: "zauberer" + z, kind: "zauberer", color: null, value: null, de: "Zauberer", en: "Wizard", folkDe: "Zauberer", folkEn: "Wizard" });
    cards.push({ id: "narr" + z, kind: "narr", color: null, value: null, de: "Narr", en: "Jester", folkDe: "Narr", folkEn: "Jester" });
  }
  var SPECIAL = [
    { id: "gestaltenwandler", de: "Gestaltenwandler", en: "Shapeshifter", value: null,
      effectDe: "Kann immer gespielt werden. Beim Ausspielen entscheidest du, ob die Karte als Zauberer oder als Narr gilt. Sie wird dann genau wie diese Karte behandelt. Wird sie als Trumpfkarte aufgedeckt, wird der Trumpf bestimmt.",
      effectEn: "Can always be played. When you play it, you choose whether it counts as a Wizard or as a Jester. It is then treated exactly like that card. If it is revealed as the trump card, trump is chosen." },
    { id: "drache", de: "Drache", en: "Dragon", value: null,
      effectDe: "Die höchste Karte im Spiel, höher als ein Zauberer. Sie gewinnt jeden Stich, in dem sie liegt, außer die Fee liegt auch im Stich, dann gewinnt die Fee. Wird sie als Trumpfkarte aufgedeckt, wird der Trumpf bestimmt.",
      effectEn: "The highest card in the game, higher than a Wizard. It wins every trick it is in, unless the Fairy is in the same trick, then the Fairy wins. If it is revealed as the trump card, trump is chosen." },
    { id: "fee", de: "Fee", en: "Fairy", value: null,
      effectDe: "Die niedrigste Karte im Spiel, niedriger als ein Narr. Sie verliert jeden Stich, in dem sie liegt, außer der Drache liegt auch im Stich, dann gewinnt die Fee. Wird sie als Trumpfkarte aufgedeckt, gibt es keinen Trumpf.",
      effectEn: "The lowest card in the game, lower than a Jester. It loses every trick it is in, unless the Dragon is in the same trick, then the Fairy wins. If it is revealed as the trump card, there is no trump." },
    { id: "bombe", de: "Bombe", en: "Bomb", value: null,
      effectDe: "Ein Stich mit der Bombe kann von niemandem gewonnen werden und zählt für keine Vorhersage. Wer die höchste Karte in diesen Stich gespielt hat, eröffnet den nächsten Stich. Wird sie als Trumpfkarte aufgedeckt, gibt es keinen Trumpf.",
      effectEn: "A trick with the Bomb cannot be won by anyone and counts towards no prediction. Whoever played the highest card into that trick leads the next trick. If it is revealed as the trump card, there is no trump." },
    { id: "werwolf", de: "Werwolf", en: "Werewolf", value: null,
      effectDe: "Nach dem Aufdecken der Trumpfkarte muss der Werwolf gegen die aufgedeckte Karte getauscht werden. Wer ihn auf der Hand hat, nimmt die Karte auf die Hand und bestimmt danach die Trumpffarbe oder spielt ohne Trumpf. Das ist der Tausch vor den Vorhersagen. Liegt der Werwolf dagegen als Trumpfkarte offen und jemand spielt den Vampir, wird sofort eine neue Karte aufgedeckt, siehe Sonderfall in den Regeln.",
      effectEn: "After the trump card is revealed, the Werewolf must be swapped for the revealed card. Whoever holds it takes that card into hand and then chooses the trump colour, or plays with no trump. That is the swap before the predictions. If the Werewolf instead lies open as the trump card and someone plays the Vampire, a new card is revealed at once, see the special case in the rules." },
    { id: "jongleur", de: "Jongleur", en: "Juggler", value: "7,5",
      effectDe: "Wert 7,5, also höher als eine 7 und niedriger als eine 8. Wer ihn spielt, sagt an, welche Farbe die Karte annimmt. Ist der Stich beendet, gibt jeder eine Handkarte verdeckt an die Person links weiter. Wird er als Trumpfkarte aufgedeckt, wird der Trumpf bestimmt.",
      effectEn: "Value 7.5, higher than a 7 and lower than an 8. Whoever plays it names the colour it takes. When the trick ends, everyone passes one hand card face down to the person on their left. If it is revealed as the trump card, trump is chosen." },
    { id: "wolke", de: "Wolke", en: "Cloud", value: "9,75",
      effectDe: "Wert 9,75, also höher als eine 9 und niedriger als eine 10. Wer sie spielt, sagt an, welche Farbe die Karte annimmt. Liegt die Wolke am Ende in den Stichen einer Person, muss diese Person ihre Vorhersage um plus 1 oder um minus 1 ändern. Wird sie als Trumpfkarte aufgedeckt, wird der Trumpf bestimmt.",
      effectEn: "Value 9.75, higher than a 9 and lower than a 10. Whoever plays it names the colour it takes. If the Cloud ends up in a player's won tricks, that player must change their prediction by plus 1 or by minus 1. If it is revealed as the trump card, trump is chosen." },
    { id: "hexe", de: "Hexe", en: "Witch", value: null,
      effectDe: "Die niedrigste Karte, noch niedriger als Fee und Narr. Sobald feststeht, wer den Stich mit der Hexe bekommt, wählt die Person, die die Hexe gespielt hat, eine Karte aus den gespielten Karten außer der Hexe aus und tauscht sie gegen eine beliebige Handkarte. Wer den Stich bekommt, ändert sich dadurch nicht. Wird sie als Trumpfkarte aufgedeckt, gibt es keinen Trumpf.",
      effectEn: "The lowest card, even lower than the Fairy and the Jester. Once it is decided who gets the trick with the Witch, the player who played the Witch picks a card from the played cards except the Witch and swaps it for any hand card. Who gets the trick does not change. If it is revealed as the trump card, there is no trump." },
    { id: "vampir", de: "Vampir", en: "Vampire", value: null,
      effectDe: "Kopiert die Karte, die zum Bestimmen der Trumpffarbe aufgedeckt wurde, mit allen ihren Fähigkeiten. Wurde der Werwolf zum Bestimmen der Trumpffarbe genutzt, wird die nächste Karte vom Nachziehstapel genommen, sie bestimmt dann die neue Trumpffarbe. Liegt dort der Werwolf, wird sofort eine neue Karte aufgedeckt und der Vampir kopiert auch diese neue Karte. Ist die neue Karte ein Zauberer, Drache, Gestaltenwandler, Jongleur, Wolke, Vampir oder wieder ein Werwolf, bestimmt der Vampir Spieler den Trumpf. Ist sie eine Zahlenkarte, ist deren Farbe Trumpf. Ist sie ein Narr, eine Fee, eine Bombe oder eine Hexe, gibt es keinen Trumpf. Siehe Sonderfall in den Regeln.",
      effectEn: "Copies the card revealed to determine the trump colour, with all of its abilities. If the Werewolf was used to determine trump, the next card from the draw pile is taken instead and determines the new trump colour. If the Werewolf lies there, a new card is revealed at once and the Vampire also copies this new card. If the new card is a Wizard, Dragon, Shapeshifter, Juggler, Cloud, Vampire or again a Werewolf, the Vampire player chooses trump. If it is a number card, its colour is trump. If it is a Jester, Fairy, Bomb or Witch, there is no trump. See the special case in the rules." }
  ];
  window.WIZARD_COLORS = COLORS;
  window.WIZARD_CARDS = cards;
  window.WIZARD_SPECIAL = SPECIAL;
})();
