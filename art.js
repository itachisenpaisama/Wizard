/* Wizard, eigene SVG Kartenbilder im Anime und Game Stil.
   Alle Bilder sind eigene neue Zeichnungen, keine kopierten Artworks, keine Fotos,
   keine echten Blizzard oder Anime Bilder. Die Figuren sind eigene Anime und Game
   Archetypen, inspiriert von bekannten Archetypen, zum Beispiel ein Feuer Elf
   Magier Prinz oder ein Frost Lich, aber sie tragen keine echten Charakternamen
   und sind keine Kopien. Ruhige, gedämpfte Töne, passend zum seriösen Design. */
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
  function roleOf(v, lang) { var r = ROLES[v - 1]; if (!r) return ""; return lang === "de" ? r.de : r.en; }

  var PAL = {
    gelb: { bg: "#ece5cf", bg2: "#d9cba0", main: "#8a6d1f", dark: "#6b5316", hair: "#c98a2e", skin: "#eec39a", eye: "#6b5316" },
    rot: { bg: "#ead9d5", bg2: "#d9b0a6", main: "#9a3d3d", dark: "#6e2b2b", hair: "#b3402e", skin: "#eec39a", eye: "#7a2a1a" },
    gruen: { bg: "#d8e4d8", bg2: "#a9c4a8", main: "#2f6b4a", dark: "#1e4a32", hair: "#4a7a3a", skin: "#eec39a", eye: "#1e4a32" },
    blau: { bg: "#d5dfe9", bg2: "#a9bfd1", main: "#2f5d8a", dark: "#1e4060", hair: "#3a4a6b", skin: "#eec39a", eye: "#1e4060" }
  };
  function escA(s) { return String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function svgWrap(inner, label) { return '<svg viewBox="0 0 100 140" role="img" aria-label="' + escA(label) + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; }
  function bg(color) {
    var p = PAL[color] || PAL.blau;
    return '<rect width="100" height="140" fill="' + p.bg + '"/><circle cx="50" cy="62" r="34" fill="' + p.bg2 + '" opacity="0.55"/><path d="M0 112 Q 50 96 100 112 L 100 140 L 0 140 Z" fill="' + p.main + '" opacity="0.22"/><circle cx="80" cy="20" r="9" fill="#f2e3b0"/>';
  }
  function bgDark() { return '<rect width="100" height="140" fill="#e2e6ea"/><circle cx="50" cy="62" r="34" fill="#b9c2cc" opacity="0.6"/><path d="M0 112 Q 50 96 100 112 L 100 140 L 0 140 Z" fill="#475569" opacity="0.25"/><circle cx="80" cy="20" r="9" fill="#f2e3b0"/>'; }
  /* Anime Gesicht: runde Gesichtsform, große Augen, kleiner Mund, Haare als Zacken. */
  function face(skin, eye, x, y, w) {
    w = w || 1;
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (15 * w) + '" ry="' + (17 * w) + '" fill="' + skin + '"/>' +
      '<ellipse cx="' + (x - 6 * w) + '" cy="' + (y - 1 * w) + '" rx="' + (3.4 * w) + '" ry="' + (4.6 * w) + '" fill="#fff"/>' +
      '<ellipse cx="' + (x + 6 * w) + '" cy="' + (y - 1 * w) + '" rx="' + (3.4 * w) + '" ry="' + (4.6 * w) + '" fill="#fff"/>' +
      '<circle cx="' + (x - 6 * w) + '" cy="' + (y - 1 * w) + '" r="' + (2.2 * w) + '" fill="' + eye + '"/>' +
      '<circle cx="' + (x + 6 * w) + '" cy="' + (y - 1 * w) + '" r="' + (2.2 * w) + '" fill="' + eye + '"/>' +
      '<circle cx="' + (x - 5 * w) + '" cy="' + (y - 2.4 * w) + '" r="' + (0.9 * w) + '" fill="#fff"/>' +
      '<circle cx="' + (x + 7 * w) + '" cy="' + (y - 2.4 * w) + '" r="' + (0.9 * w) + '" fill="#fff"/>' +
      '<path d="M' + (x - 3 * w) + ' ' + (y + 8 * w) + ' Q ' + x + ' ' + (y + 11 * w) + ' ' + (x + 3 * w) + ' ' + (y + 8 * w) + '" stroke="#8a5a44" stroke-width="' + (1.4 * w) + '" fill="none"/>' +
      '<circle cx="' + (x - 10 * w) + '" cy="' + (y + 5 * w) + '" r="' + (2.4 * w) + '" fill="#e8a08a" opacity="0.55"/>' +
      '<circle cx="' + (x + 10 * w) + '" cy="' + (y + 5 * w) + '" r="' + (2.4 * w) + '" fill="#e8a08a" opacity="0.55"/>';
  }
  function hairSpiky(color, x, y) {
    return '<path d="M' + (x - 16) + ' ' + (y - 6) + ' L ' + (x - 18) + ' ' + (y - 24) + ' L ' + (x - 8) + ' ' + (y - 14) + ' L ' + (x - 4) + ' ' + (y - 28) + ' L ' + (x + 4) + ' ' + (y - 16) + ' L ' + (x + 12) + ' ' + (y - 26) + ' L ' + (x + 14) + ' ' + (y - 12) + ' L ' + (x + 18) + ' ' + (y - 20) + ' L ' + (x + 16) + ' ' + (y - 4) + ' L ' + (x + 10) + ' ' + (y - 12) + ' L ' + (x - 10) + ' ' + (y - 12) + ' Z" fill="' + color + '"/>';
  }
  function hairLong(color, x, y) {
    return '<path d="M' + (x - 17) + ' ' + (y - 4) + ' Q ' + (x - 20) + ' ' + (y - 26) + ' ' + x + ' ' + (y - 26) + ' Q ' + (x + 20) + ' ' + (y - 26) + ' ' + (x + 17) + ' ' + (y - 4) + ' L ' + (x + 15) + ' ' + (y + 22) + ' L ' + (x + 8) + ' ' + (y + 2) + ' L ' + (x - 8) + ' ' + (y + 2) + ' L ' + (x - 15) + ' ' + (y + 22) + ' Z" fill="' + color + '"/>' +
      '<path d="M' + (x - 10) + ' ' + (y - 18) + ' L ' + (x - 4) + ' ' + (y - 8) + ' L ' + x + ' ' + (y - 18) + ' L ' + (x + 4) + ' ' + (y - 8) + ' L ' + (x + 10) + ' ' + (y - 18) + '" fill="' + color + '"/>';
  }
  function shoulders(main, dark, x) {
    return '<path d="M' + (x - 26) + ' 140 L ' + (x - 20) + ' 104 Q ' + x + ' 92 ' + (x + 20) + ' 104 L ' + (x + 26) + ' 140 Z" fill="' + main + '"/>' +
      '<path d="M' + (x - 8) + ' 104 L ' + x + ' 118 L ' + (x + 8) + ' 104 L ' + x + ' 98 Z" fill="' + dark + '"/>' +
      '<rect x="' + (x - 3) + '" y="88" width="6" height="12" fill="#eec39a"/>';
  }
  function crown(gold) {
    return '<path d="M36 46 L 39 32 L 46 40 L 50 28 L 54 40 L 61 32 L 64 46 L 64 52 L 36 52 Z" fill="' + gold + '"/><circle cx="50" cy="34" r="2.5" fill="#c2410c"/>';
  }
  function staff(x, top, col) {
    return '<path d="M' + x + ' 138 L ' + x + ' ' + top + '" stroke="#7a5a3a" stroke-width="3.5"/><circle cx="' + x + '" cy="' + (top - 4) + '" r="6" fill="' + col + '"/><path d="M' + (x - 7) + ' ' + (top - 10) + ' L ' + x + ' ' + (top - 16) + ' L ' + (x + 7) + ' ' + (top - 10) + '" fill="' + col + '" opacity="0.7"/>';
  }
  function ears(color) { return '<path d="M35 62 L 28 56 L 35 70 Z" fill="#eec39a"/><path d="M65 62 L 72 56 L 65 70 Z" fill="#eec39a"/>'; }

  /* Figur je Rolle, Anime Stil, mit Gesicht, Haaren, Kleidung und Gegenstand. */
  function character(v, color) {
    var p = PAL[color] || PAL.blau;
    var x = 50, y = 66;
    var out = bg(color);
    var item = "";
    switch (v) {
      case 1: /* Dieb, Kapuze und Maske, Dolch */
        out += '<path d="M32 78 Q 32 40 50 38 Q 68 40 68 78 L 62 78 Q 64 52 50 50 Q 36 52 38 78 Z" fill="#374151"/>' + face(p.skin, p.eye, x, y) + '<rect x="38" y="62" width="24" height="7" rx="3" fill="#111827"/><circle cx="44" cy="65" r="1.6" fill="#fff"/><circle cx="56" cy="65" r="1.6" fill="#fff"/>' + shoulders("#374151", "#111827", x);
        item = '<path d="M78 96 L 88 78" stroke="#cbd5e1" stroke-width="3"/><path d="M86 74 L 92 68 L 88 80 Z" fill="#e2e8f0"/>';
        break;
      case 2: /* Knecht, Stirnband, Heugabel */
        out += shoulders(p.main, p.dark, x) + hairSpiky("#6b4a2a", x, y) + face(p.skin, p.eye, x, y) + '<rect x="36" y="48" width="28" height="5" rx="2" fill="#f2e3b0"/>';
        item = '<path d="M82 138 L 82 76" stroke="#7a5a3a" stroke-width="3"/><path d="M76 76 L 76 66 M 82 76 L 82 64 M 88 76 L 88 66" stroke="#cbd5e1" stroke-width="2.5"/>';
        break;
      case 3: /* Fischer, Hut, Fisch */
        out += shoulders(p.main, p.dark, x) + hairLong("#3a4a6b", x, y) + face(p.skin, p.eye, x, y) + '<ellipse cx="50" cy="46" rx="20" ry="6" fill="#8a6d1f"/><path d="M38 46 Q 50 30 62 46 Z" fill="#8a6d1f"/>';
        item = '<path d="M24 100 Q 36 88 48 100 Q 36 112 24 100 Z" fill="#38bdf8"/><circle cx="42" cy="98" r="2" fill="#0f172a"/><path d="M24 100 L 18 94 L 18 106 Z" fill="#0ea5e9"/>';
        break;
      case 4: /* Bauer, Strohhut, Weizen */
        out += shoulders("#a3854a", "#8a6d1f", x) + hairSpiky("#d9a441", x, y) + face(p.skin, p.eye, x, y) + '<ellipse cx="50" cy="48" rx="22" ry="6" fill="#eab308"/><path d="M40 48 Q 50 32 60 48 Z" fill="#eab308"/>';
        item = '<path d="M80 138 L 80 92" stroke="#d9a441" stroke-width="3"/><ellipse cx="80" cy="84" rx="7" ry="11" fill="#facc15"/><ellipse cx="73" cy="96" rx="5" ry="9" fill="#eab308" transform="rotate(-24 73 96)"/><ellipse cx="87" cy="96" rx="5" ry="9" fill="#eab308" transform="rotate(24 87 96)"/>';
        break;
      case 5: /* Schmied, Schürze, Hammer */
        out += shoulders("#57534e", "#292524", x) + hairSpiky("#1f2937", x, y) + face(p.skin, p.eye, x, y) + '<rect x="38" y="104" width="24" height="22" rx="3" fill="#78716c"/>';
        item = '<rect x="74" y="82" width="14" height="10" rx="2" fill="#a8a29e"/><rect x="80" y="92" width="4" height="34" fill="#78350f"/>';
        break;
      case 6: /* Händler, Münzen, Waage */
        out += shoulders(p.main, p.dark, x) + hairLong("#7a5a2e", x, y) + face(p.skin, p.eye, x, y) + '<path d="M38 44 L 62 44 L 58 52 L 42 52 Z" fill="#92400e"/>';
        item = '<circle cx="80" cy="88" r="8" fill="#facc15"/><circle cx="80" cy="88" r="4" fill="#eab308"/><circle cx="68" cy="104" r="6" fill="#facc15"/><circle cx="88" cy="106" r="6" fill="#facc15"/>';
        break;
      case 7: /* Priester, Kapuze, Stab */
        out += '<path d="M30 104 Q 30 44 50 42 Q 70 44 70 104 L 62 104 Q 64 56 50 54 Q 36 56 38 104 Z" fill="#fef3c7"/>' + face(p.skin, p.eye, x, y) + hairLong("#e8e0d0", x, y);
        item = staff(82, 52, "#fde68a");
        break;
      case 8: /* Krieger, Helm, Schwert und Schild */
        out += shoulders("#64748b", "#334155", x) + face(p.skin, p.eye, x, y) + '<path d="M34 58 Q 34 34 50 32 Q 66 34 66 58 L 62 58 Q 62 44 50 42 Q 38 44 38 58 Z" fill="#94a3b8"/><path d="M48 32 L 50 24 L 52 32 Z" fill="#facc15"/>';
        item = '<path d="M80 138 L 80 76" stroke="#cbd5e1" stroke-width="4"/><path d="M72 78 L 80 68 L 88 78 L 84 86 L 76 86 Z" fill="#e2e8f0"/><rect x="18" y="96" width="18" height="24" rx="9" fill="#94a3b8"/><circle cx="27" cy="108" r="4" fill="#facc15"/>';
        break;
      case 9: /* Feldherr, Rüstung, Banner */
        out += shoulders(p.dark, "#111827", x) + hairSpiky("#e8e0d0", x, y) + face(p.skin, p.eye, x, y) + crown("#facc15");
        item = '<path d="M82 138 L 82 58" stroke="#7a5a3a" stroke-width="3"/><path d="M82 58 L 96 64 L 82 72 Z" fill="' + p.main + '"/><circle cx="88" cy="64" r="3" fill="#facc15"/>';
        break;
      case 10: /* Schatzmeister, Truhe, Edelsteine */
        out += shoulders(p.main, p.dark, x) + hairLong("#2e2a26", x, y) + face(p.skin, p.eye, x, y) + '<path d="M40 46 L 60 46 L 56 54 L 44 54 Z" fill="#92400e"/>';
        item = '<rect x="66" y="102" width="26" height="18" rx="3" fill="#92400e"/><rect x="66" y="102" width="26" height="6" fill="#b45309"/><circle cx="79" cy="98" r="5" fill="#38bdf8"/><circle cx="72" cy="100" r="3" fill="#f87171"/><circle cx="86" cy="100" r="3" fill="#4ade80"/>';
        break;
      case 11: /* Prinz, Krone, Umhang */
        out += shoulders(p.main, p.dark, x) + hairSpiky(p.hair, x, y) + face(p.skin, p.eye, x, y) + crown("#facc15") + '<path d="M30 104 L 24 138 L 76 138 L 70 104 Z" fill="' + p.dark + '" opacity="0.35"/>';
        item = '<circle cx="82" cy="90" r="5" fill="#facc15"/><path d="M82 96 L 82 118" stroke="#facc15" stroke-width="2"/>';
        break;
      case 12: /* König, große Krone, Zepter */
        out += shoulders(p.dark, "#111827", x) + hairLong("#e8e0d0", x, y) + face(p.skin, p.eye, x, y) + crown("#facc15");
        item = staff(82, 58, "#facc15");
        break;
      case 13: /* Standarte, Banner mit Emblem, keine Figur */
        return svgWrap(bg(color) + '<path d="M50 138 L 50 34" stroke="#7a5a3a" stroke-width="4"/><path d="M50 34 L 86 44 L 50 58 Z" fill="' + p.main + '"/><circle cx="62" cy="46" r="7" fill="#f2e3b0"/><path d="M58 46 L 62 42 L 66 46 L 62 50 Z" fill="' + p.main + '"/><path d="M50 58 L 50 138" stroke="#7a5a3a" stroke-width="4"/>', "Standarte " + color);
      default:
        out += shoulders(p.main, p.dark, x) + hairSpiky(p.hair, x, y) + face(p.skin, p.eye, x, y);
    }
    return svgWrap(out + item, roleOf(v, "de"));
  }
  function wizardArt(color) {
    var p = PAL[color] || PAL.blau;
    var out = bgDark();
    var x = 50, y = 66;
    if (color === "rot") {
      /* Feuer Elf Magier Prinz, inspiriert vom Feuer Elf Prinz Archetyp, eigene Zeichnung. */
      out += '<path d="M22 96 Q 30 60 50 56 Q 70 60 78 96 L 70 96 Q 68 76 50 72 Q 32 76 30 96 Z" fill="#7f1d1d"/>' + ears() + hairLong("#e85d2a", x, y) + face("#f2c9a0", "#c2410c", x, y) + crown("#facc15") + '<path d="M78 60 Q 86 48 80 38 Q 88 48 84 60 Q 76 66 78 60 Z" fill="#f97316"/><path d="M84 66 Q 90 58 86 50 Q 92 58 88 66 Z" fill="#facc15"/>' + staff(20, 48, "#fb923c");
    } else if (color === "blau") {
      /* Frost Lich, inspiriert vom Frost Lich Archetyp, eigene Zeichnung. */
      out += '<path d="M22 96 Q 30 60 50 56 Q 70 60 78 96 L 70 96 Q 68 76 50 72 Q 32 76 30 96 Z" fill="#1e3a5f"/>' + hairLong("#e0f2fe", x, y) + face("#dbeafe", "#38bdf8", x, y) + '<path d="M36 48 L 39 34 L 46 42 L 50 30 L 54 42 L 61 34 L 64 48 L 64 52 L 36 52 Z" fill="#bae6fd"/>' + staff(20, 48, "#7dd3fc");
    } else if (color === "gruen") {
      /* Wald Druide, inspiriert vom Wald Elf Druiden Archetyp, eigene Zeichnung. */
      out += '<path d="M22 96 Q 30 60 50 56 Q 70 60 78 96 L 70 96 Q 68 76 50 72 Q 32 76 30 96 Z" fill="#14532d"/>' + ears() + hairLong("#4a7a3a", x, y) + face("#eec39a", "#14532d", x, y) + '<path d="M40 46 Q 50 38 60 46 Q 55 50 50 48 Q 45 50 40 46 Z" fill="#4ade80"/>' + staff(20, 48, "#4ade80");
    } else {
      /* Sturm Riese Magier, inspiriert vom Sturm Riesen Archetyp, eigene Zeichnung. */
      out += '<path d="M18 96 Q 28 58 50 54 Q 72 58 82 96 L 72 96 Q 70 74 50 70 Q 30 74 28 96 Z" fill="#713f12"/>' + hairSpiky("#facc15", x, y) + face("#eec39a", "#713f12", x, y, 1.15) + '<path d="M74 62 L 82 52 L 78 62 L 86 56 L 78 70 Z" fill="#fde047"/>' + staff(20, 48, "#fde047");
    }
    return svgWrap(out, "Zauberer " + color);
  }
  function jesterArt(color) {
    var p = PAL[color] || PAL.blau;
    var out = bg(color);
    var x = 50, y = 68;
    out += '<path d="M34 66 Q 26 40 42 48 Q 50 54 58 48 Q 74 40 66 66 L 62 66 Q 60 54 50 54 Q 40 54 38 66 Z" fill="' + p.main + '"/>' +
      '<circle cx="34" cy="42" r="4" fill="#facc15"/><circle cx="66" cy="42" r="4" fill="#facc15"/>' +
      face(p.skin, p.eye, x, y) + shoulders(p.main, p.dark, x) +
      '<path d="M44 78 Q 50 84 56 78" stroke="#111827" stroke-width="2" fill="none"/>' +
      '<circle cx="78" cy="88" r="6" fill="#facc15"/><circle cx="86" cy="100" r="6" fill="' + p.main + '"/>';
    return svgWrap(out, "Narr " + color);
  }
  function specialArtInner(id) {
    var out = bgDark();
    switch (id) {
      case "drache":
        return out + '<path d="M14 92 Q 22 52 44 48 Q 60 34 78 48 Q 88 58 80 72 Q 70 66 62 74 Q 70 84 54 92 Q 30 98 14 92 Z" fill="#b91c1c"/><path d="M34 58 L 22 34 L 40 50 L 48 28 L 54 52 Z" fill="#7f1d1d"/><path d="M62 54 L 78 32 L 72 56 Z" fill="#7f1d1d"/><circle cx="70" cy="52" r="3" fill="#fff"/><path d="M74 62 Q 84 66 88 58" stroke="#f97316" stroke-width="3" fill="none"/><path d="M78 68 L 86 78 L 80 82 Z" fill="#f97316"/><path d="M30 92 L 22 106 M 68 90 L 76 104" stroke="#7f1d1d" stroke-width="3"/>';
      case "fee":
        return out + '<ellipse cx="34" cy="54" rx="13" ry="20" fill="#fbcfe8" opacity="0.85"/><ellipse cx="66" cy="54" rx="13" ry="20" fill="#fbcfe8" opacity="0.85"/>' + hairLong("#f9a8d4", 50, 62) + face("#fdf4ff", "#be185d", 50, 66, 0.85) + '<path d="M42 96 Q 50 84 58 96 L 56 118 L 44 118 Z" fill="#f0abfc"/>' + staff(78, 52, "#facc15");
      case "bombe":
        return out + '<circle cx="50" cy="78" r="24" fill="#111827"/><circle cx="42" cy="70" r="6" fill="#374151"/><path d="M58 58 Q 68 46 78 48" stroke="#a8a29e" stroke-width="3" fill="none"/><path d="M76 40 L 84 32 M 80 48 L 88 46 M 74 34 L 76 26" stroke="#facc15" stroke-width="3"/><circle cx="50" cy="78" r="24" fill="none" stroke="#facc15" stroke-width="1.5" opacity="0.5"/>';
      case "werwolf":
        return out + '<circle cx="80" cy="26" r="12" fill="#fde68a"/>' + '<path d="M28 96 Q 28 52 50 48 Q 72 52 72 96 L 64 96 Q 64 66 50 64 Q 36 66 36 96 Z" fill="#64748b"/>' + '<polygon points="34,60 38,38 48,52" fill="#475569"/><polygon points="66,60 62,38 52,52" fill="#475569"/>' + face("#cbd5e1", "#dc2626", 50, 70, 1.05) + '<path d="M44 82 L 50 88 L 56 82" fill="#111827"/>';
      case "jongleur":
        return out + '<circle cx="30" cy="48" r="9" fill="#f87171"/><circle cx="50" cy="36" r="9" fill="#facc15"/><circle cx="70" cy="48" r="9" fill="#38bdf8"/>' + hairSpiky("#7c3aed", 50, 70) + face("#eec39a", "#6d28d9", 50, 74, 0.95) + shoulders("#6d28d9", "#4c1d95", 50) + '<path d="M30 58 Q 50 74 70 58" fill="none" stroke="#fff" stroke-width="2"/>';
      case "wolke":
        return out + '<ellipse cx="38" cy="72" rx="20" ry="13" fill="#e0f2fe"/><ellipse cx="60" cy="66" rx="18" ry="14" fill="#f0f9ff"/><ellipse cx="50" cy="80" rx="22" ry="11" fill="#bae6fd"/><circle cx="44" cy="70" r="2.5" fill="#0c4a6e"/><circle cx="56" cy="70" r="2.5" fill="#0c4a6e"/><path d="M46 78 Q 50 81 54 78" stroke="#0c4a6e" stroke-width="1.5" fill="none"/><path d="M52 90 L 46 102 L 52 102 L 48 112" stroke="#facc15" stroke-width="2.5" fill="none"/>';
      case "gestaltenwandler":
        return out + '<path d="M50 42 A 22 22 0 0 0 50 92 L 50 42 Z" fill="#a78bfa"/><path d="M50 42 A 22 22 0 0 1 50 92 L 50 42 Z" fill="#f472b6"/>' + '<circle cx="42" cy="64" r="3" fill="#fff"/><circle cx="58" cy="64" r="3" fill="#fff"/>' + '<path d="M44 78 Q 50 82 56 78" stroke="#fff" stroke-width="2" fill="none"/>' + '<path d="M50 42 L 50 92" stroke="#fff" stroke-width="1.5"/>' + '<path d="M30 104 Q 50 92 70 104 L 68 118 L 32 118 Z" fill="#475569"/>';
      case "hexe":
        return out + '<polygon points="50,30 36,62 64,62" fill="#111827"/><rect x="28" y="60" width="44" height="7" rx="3" fill="#111827"/><path d="M62 62 Q 70 58 72 50" stroke="#111827" stroke-width="3" fill="none"/>' + hairLong("#1f2937", 50, 68) + face("#f2c9a0", "#7e22ce", 50, 72, 0.95) + shoulders("#4c1d95", "#2e1065", 50) + '<path d="M22 108 Q 50 96 80 108" stroke="#78350f" stroke-width="4" fill="none"/>';
      case "vampir":
        return out + '<path d="M18 62 Q 50 44 82 62 L 74 100 Q 50 84 26 100 Z" fill="#7f1d1d"/>' + hairLong("#111827", 50, 62) + face("#fecaca", "#dc2626", 50, 66, 0.95) + '<path d="M44 76 L 48 84 L 52 76" fill="#fff"/><path d="M50 88 L 50 104" stroke="#7f1d1d" stroke-width="3"/>' + '<circle cx="44" cy="64" r="1.2" fill="#111827"/><circle cx="56" cy="64" r="1.2" fill="#111827"/>';
      default:
        return out + '<circle cx="50" cy="70" r="16" fill="#facc15"/>';
    }
  }
  function cardArt(card, lang) {
    if (!card) return "";
    if (card.kind === "zauberer") return wizardArt(card.color || "blau");
    if (card.kind === "narr") return jesterArt(card.color || "blau");
    return character(card.value || 1, card.color || "blau");
  }
  function specialArt(s, lang) {
    if (!s) return "";
    return svgWrap(specialArtInner(s.id), lang === "de" ? s.de : s.en);
  }
  window.WIZARD_ART = { cardArt: cardArt, specialArt: specialArt, roleOf: roleOf, ROLES: ROLES, wizardArt: wizardArt, jesterArt: jesterArt };
})();
