// Display-only: turns "1/2" into "½" and "1 1/2" into "1 ½". Stored text is never changed.
const GLYPHS = {
  "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾",
  "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘",
  "1/6": "⅙", "5/6": "⅚", "1/7": "⅐", "1/8": "⅛", "3/8": "⅜", "5/8": "⅝", "7/8": "⅞",
  "1/9": "⅑", "1/10": "⅒",
};
const CHARS = Object.values(GLYPHS).join("");

// HTML entities that can sneak in from old data
const ENTITIES = {
  "&frac12;": "½", "&#189;": "½", "&#xBD;": "½", "&#xbd;": "½",
  "&frac14;": "¼", "&#188;": "¼", "&#xBC;": "¼", "&#xbc;": "¼",
  "&frac34;": "¾", "&#190;": "¾", "&#xBE;": "¾", "&#xbe;": "¾",
};

export function fractions(text) {
  if (!text) return text;
  return String(text)
    .replace(/&frac12;|&frac14;|&frac34;|&#189;|&#188;|&#190;|&#x[bB][dDcCeE];/g, (m) => ENTITIES[m] ?? m)
    // the Unicode "fraction slash" (⁄) and non-breaking spaces behave like / and a space
    .replace(/\u2044/g, "/")
    .replace(/\u00a0/g, " ")
    // mixed numbers: "1 1/2" -> "1½" (the space is added back at the end)
    .replace(/(?<![\d/.])(\d+)\s+(\d{1,2}\/\d{1,2})(?![\d/])/g, (m, whole, frac) => (GLYPHS[frac] ? whole + GLYPHS[frac] : m))
    // plain fractions: "1/2" -> "½"
    .replace(/(?<![\d/.])(\d{1,2}\/\d{1,2})(?![\d/])/g, (m, frac) => GLYPHS[frac] ?? m)
    // always put one space between a whole number and a fraction: "1½" / "1  ½" -> "1 ½"
    .replace(new RegExp(`(?<![\\d/.])(\\d+)\\s*([${CHARS}])`, "g"), "$1 $2");
}
