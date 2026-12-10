/* Wizard v1, eigene SVG Kartenbilder, inspiriert von den Originalen, keine Kopien, keine externen Bilder.
   Hinweis: Eine einzelne KI Bildgenerierung pro Karte ist für 69 Karten in einem Durchgang nicht machbar
   und würde kein konsistentes Kartenset geben. Deshalb ist SVG die richtige Lösung: ein System, das aus
   Fraktion und Rolle für jede Karte ein eigenes, wiedererkennbares Bild baut. */
(function () {
  "use strict";
  var ROLES = [
    { v: 1, de: "Dieb oder Diebin", en: "Thief" },
    { v: 2, de: "Knecht oder Magd", en: "Servant" },
    { v: 3, de: "Fischer oder Fischerin", en: "Fisher" },
    { v: 4, de: "Bauer oder Bäuerin", en: "Farmer" },
    { v: 5, de: "Schmied oder Schmiedin", en: "Smith" },
    { v: 6, de: "Händler oder Händlerin", en: "Trader" },
    { v: 7, de: "Priester oder Priesterin", en: "Priest" },
    { v: 8, de: "Krieger oder Kriegerin", en: "Warrior" },
    { v: 9, de: "Feldherr oder Feldherrin", en: "Commander" },
    { v: 10, de: "Schatzmeister oder Schatzmeisterin", en: "Treasurer" },
    { v: 11, de: "Prinz oder Prinzessin", en: "Prince or Princess" },
    { v: 12, de: "König oder Königin", en: "King or Queen" },
    { v: 13, de: "Standarte", en: "Banner" }
  ];
  window.WIZARD_ROLES = ROLES;
  function roleOf(v, lang) {
    var r = ROLES[v - 1];
    if (!r) return "";
    return lang === "de" ? r.de : r.en;
  }
  /* Fraktion Panoramen: nebeneinander gelegte Karten einer Farbe deuten ein durchgehendes Bild an.
     Blau Menschen mit Bergen, Rot Zwerge mit Wüste und Mine, Grün Elfen mit Wald, Gelb Riesen mit Ödland. */
  function panorama(color) {
    if (color === "blau") return '<rect width="100" height="140" fill="#dbe7f0"/><circle cx="78" cy="22" r="10" fill="#e8d9a0"/><polygon points="0,110 28,62 52,110" fill="#5b7d9c"/><polygon points="30,110 58,52 88,110" fill="#8aa5ba"/><polygon points="0,140 100,140 100,110 0,110" fill="#33507a"/>';
    if (color === "rot") return '<rect width="100" height="140" fill="#eaded8"/><circle cx="76" cy="24" r="12" fill="#e8d9a0"/><path d="M0 100 Q 25 78 50 100 T 100 100 L 100 140 L 0 140 Z" fill="#a9805e"/><path d="M38 96 L 50 78 L 62 96 L 58 96 L 58 108 L 42 108 L 42 96 Z" fill="#4b423c"/><path d="M50 84 L 50 92" stroke="#8a6d1f" stroke-width="2"/>';
    if (color === "gruen") return '<rect width="100" height="140" fill="#dde8dd"/><circle cx="22" cy="22" r="9" fill="#e8d9a0"/><polygon points="18,96 32,52 46,96" fill="#5b8a6b"/><polygon points="42,100 58,48 74,100" fill="#7ba88d"/><polygon points="66,96 80,58 94,96" fill="#4a7a5c"/><rect x="0" y="104" width="100" height="36" fill="#2f6b4a"/>';
    return '<rect width="100" height="140" fill="#eae4d2"/><circle cx="74" cy="24" r="11" fill="#e8d9a0"/><path d="M0 104 L 22 88 L 44 104 L 68 90 L 100 104 L 100 140 L 0 140 Z" fill="#b8a06a"/><polygon points="30,104 44,70 58,104" fill="#8a6d1f"/><polygon points="58,104 72,76 86,104" fill="#a3854a"/>';
  }
  function panoramaSpecial() {
    return '<rect width="100" height="140" fill="#e2e8f0"/><circle cx="78" cy="22" r="10" fill="#e8d9a0"/><polygon points="0,110 30,66 60,110" fill="#64748b"/><polygon points="44,110 70,60 96,110" fill="#94a3b8"/><rect x="0" y="108" width="100" height="32" fill="#334155"/>';
  }
  /* Zentrale Motive je Rolle, einfache eigene Formen, gut lesbar auf dem Handy. */
  function motif(v) {
    var c = "#ffffff";
    switch (v) {
      case 1: return '<ellipse cx="50" cy="62" rx="22" ry="9" fill="#111827"/><circle cx="42" cy="62" r="4" fill="' + c + '"/><circle cx="58" cy="62" r="4" fill="' + c + '"/><circle cx="50" cy="84" r="6" fill="#facc15"/>';
      case 2: return '<rect x="42" y="46" width="16" height="26" rx="4" fill="#d6d3d1"/><rect x="38" y="40" width="24" height="8" rx="3" fill="#a8a29e"/><path d="M50 72 L 50 96" stroke="#d6d3d1" stroke-width="4"/>';
      case 3: return '<path d="M30 68 Q 50 48 70 68 Q 50 88 30 68 Z" fill="#38bdf8"/><circle cx="62" cy="66" r="2.5" fill="#0f172a"/><path d="M50 48 L 50 34" stroke="#e2e8f0" stroke-width="3"/><path d="M50 34 Q 62 40 58 48" fill="none" stroke="#e2e8f0" stroke-width="2"/>';
      case 4: return '<path d="M50 96 L 50 52" stroke="#facc15" stroke-width="4"/><ellipse cx="50" cy="44" rx="16" ry="10" fill="#facc15"/><ellipse cx="38" cy="58" rx="8" ry="12" fill="#eab308" transform="rotate(-24 38 58)"/><ellipse cx="62" cy="58" rx="8" ry="12" fill="#eab308" transform="rotate(24 62 58)"/>';
      case 5: return '<rect x="36" y="80" width="28" height="12" rx="2" fill="#78716c"/><rect x="44" y="92" width="12" height="8" fill="#57534e"/><rect x="42" y="46" width="16" height="12" rx="3" fill="#a8a29e"/><rect x="48" y="58" width="4" height="24" fill="#78350f"/>';
      case 6: return '<path d="M50 44 L 50 52" stroke="#fde68a" stroke-width="4"/><path d="M28 56 L 72 56" stroke="#fde68a" stroke-width="3"/><path d="M28 56 L 20 76 L 36 76 Z" fill="#facc15"/><path d="M72 56 L 64 76 L 80 76 Z" fill="#facc15"/><circle cx="50" cy="84" r="7" fill="#facc15"/>';
      case 7: return '<path d="M38 52 L 62 52 L 56 78 L 44 78 Z" fill="#fef3c7"/><circle cx="50" cy="42" r="7" fill="#fef9c3"/><path d="M50 78 L 50 96" stroke="#fef3c7" stroke-width="4"/>';
      case 8: return '<path d="M50 36 L 50 78" stroke="#e2e8f0" stroke-width="5"/><path d="M38 44 L 50 34 L 62 44 L 56 52 L 44 52 Z" fill="#e2e8f0"/><rect x="34" y="70" width="32" height="22" rx="10" fill="#94a3b8"/><circle cx="50" cy="81" r="5" fill="#facc15"/>';
      case 9: return '<path d="M32 58 Q 50 34 68 58 L 64 76 L 36 76 Z" fill="#cbd5e1"/><circle cx="50" cy="46" r="6" fill="#facc15"/><path d="M50 76 L 50 96" stroke="#cbd5e1" stroke-width="4"/>';
      case 10: return '<rect x="28" y="62" width="44" height="28" rx="4" fill="#92400e"/><rect x="28" y="62" width="44" height="8" fill="#b45309"/><circle cx="50" cy="72" r="5" fill="#facc15"/><circle cx="50" cy="84" r="4" fill="#fde68a"/>';
      case 11: return '<path d="M32 76 L 36 52 L 46 64 L 50 48 L 54 64 L 64 52 L 68 76 Z" fill="#facc15"/><rect x="32" y="76" width="36" height="8" rx="2" fill="#eab308"/>';
      case 12: return '<path d="M30 78 L 34 50 L 44 64 L 50 44 L 56 64 L 66 50 L 70 78 Z" fill="#facc15"/><rect x="30" y="78" width="40" height="9" rx="2" fill="#eab308"/><circle cx="50" cy="44" r="4" fill="#f87171"/>';
      case 13: return '<rect x="46" y="40" width="4" height="56" fill="#e2e8f0"/><path d="M50 40 L 78 48 L 50 60 Z" fill="#facc15"/><circle cx="50" cy="82" r="8" fill="#fde68a"/>';
      default: return '<circle cx="50" cy="70" r="18" fill="#ffffff"/>';
    }
  }
  function motifSpecial(id) {
    switch (id) {
      case "drache": return '<path d="M22 78 Q 34 44 50 52 Q 66 40 78 62 Q 66 58 58 68 Q 66 76 50 84 Q 34 88 22 78 Z" fill="#f87171"/><circle cx="66" cy="56" r="3" fill="#fff"/><path d="M30 82 L 24 94 M 70 80 L 76 92" stroke="#f87171" stroke-width="3"/>';
      case "fee": return '<ellipse cx="36" cy="56" rx="12" ry="18" fill="#fbcfe8" opacity="0.9"/><ellipse cx="64" cy="56" rx="12" ry="18" fill="#fbcfe8" opacity="0.9"/><circle cx="50" cy="66" r="9" fill="#fdf4ff"/><path d="M50 74 L 50 96" stroke="#fdf4ff" stroke-width="3"/><path d="M44 40 L 50 34 L 56 40 L 54 48 L 46 48 Z" fill="#facc15"/>';
      case "bombe": return '<circle cx="50" cy="74" r="20" fill="#111827"/><path d="M58 56 Q 66 46 74 48" stroke="#a8a29e" stroke-width="3" fill="none"/><path d="M72 40 L 78 34 M 76 46 L 82 44 M 70 36 L 72 30" stroke="#facc15" stroke-width="3"/>';
      case "werwolf": return '<circle cx="50" cy="62" r="18" fill="#e2e8f0"/><polygon points="36,52 40,36 48,48" fill="#94a3b8"/><polygon points="64,52 60,36 52,48" fill="#94a3b8"/><circle cx="44" cy="60" r="2.5" fill="#0f172a"/><circle cx="56" cy="60" r="2.5" fill="#0f172a"/><circle cx="78" cy="30" r="10" fill="#fde68a"/>';
      case "jongleur": return '<circle cx="34" cy="52" r="8" fill="#f87171"/><circle cx="50" cy="40" r="8" fill="#facc15"/><circle cx="66" cy="52" r="8" fill="#38bdf8"/><path d="M34 60 Q 50 76 66 60" fill="none" stroke="#fff" stroke-width="2"/><circle cx="50" cy="82" r="7" fill="#fff"/>';
      case "wolke": return '<ellipse cx="42" cy="70" rx="18" ry="12" fill="#e0f2fe"/><ellipse cx="60" cy="66" rx="16" ry="13" fill="#f0f9ff"/><ellipse cx="50" cy="78" rx="20" ry="10" fill="#bae6fd"/>';
      case "gestaltenwandler": return '<path d="M50 40 L 50 92 A 20 20 0 0 0 50 40" fill="#a78bfa"/><path d="M50 40 A 20 20 0 0 1 50 92 L 50 40 Z" fill="#f472b6"/><circle cx="42" cy="62" r="3" fill="#fff"/><circle cx="58" cy="62" r="3" fill="#fff"/>';
      case "hexe": return '<polygon points="50,34 38,62 62,62" fill="#111827"/><rect x="30" y="60" width="40" height="6" rx="3" fill="#111827"/><path d="M28 88 Q 50 78 76 88" stroke="#78350f" stroke-width="4" fill="none"/><circle cx="50" cy="74" r="7" fill="#fde68a"/>';
      case "vampir": return '<path d="M22 58 Q 50 40 78 58 L 70 84 Q 50 72 30 84 Z" fill="#7f1d1d"/><circle cx="50" cy="62" r="11" fill="#fecaca"/><path d="M44 66 L 48 74 L 52 66" fill="#fff"/><path d="M50 72 L 50 92" stroke="#7f1d1d" stroke-width="3"/>';
      default: return '<circle cx="50" cy="70" r="16" fill="#facc15"/>';
    }
  }
  function svgWrap(inner, label) {
    return '<svg viewBox="0 0 100 140" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  function cardArt(card, lang) {
    if (!card) return "";
    if (card.kind === "zauberer") {
      return svgWrap(panoramaSpecial() + '<polygon points="50,30 38,58 62,58" fill="#312e81"/><rect x="28" y="56" width="44" height="7" rx="3" fill="#312e81"/><circle cx="50" cy="76" r="10" fill="#fef9c3"/><path d="M62 92 L 78 74" stroke="#facc15" stroke-width="4"/><path d="M74 68 L 82 66 L 78 74 L 84 78 L 76 80 L 78 88 L 70 82 Z" fill="#facc15"/>', lang === "de" ? "Zauberer" : "Wizard");
    }
    if (card.kind === "narr") {
      return svgWrap(panoramaSpecial() + '<path d="M36 54 Q 30 34 44 44 Q 50 52 56 44 Q 70 34 64 54" fill="#f472b6"/><circle cx="32" cy="40" r="4" fill="#facc15"/><circle cx="68" cy="40" r="4" fill="#facc15"/><circle cx="50" cy="72" r="14" fill="#fde68a"/><circle cx="45" cy="70" r="2" fill="#111827"/><circle cx="55" cy="70" r="2" fill="#111827"/><path d="M44 78 Q 50 82 56 78" stroke="#111827" stroke-width="2" fill="none"/>', lang === "de" ? "Narr" : "Jester");
    }
    var col = card.color || "blau";
    return svgWrap(panorama(col) + motif(card.value || 1), (lang === "de" ? card.de : card.en) + ", " + roleOf(card.value || 1, lang));
  }
  function specialArt(s, lang) {
    if (!s) return "";
    return svgWrap(panoramaSpecial() + motifSpecial(s.id), lang === "de" ? s.de : s.en);
  }
  window.WIZARD_ART = { cardArt: cardArt, specialArt: specialArt, roleOf: roleOf, ROLES: ROLES };
})();
