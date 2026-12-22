"""Build the app's Hebrew typeface with the approved squared Samech.

Run after npm ci: python3 build-kriah-hebrew-font.py (requires fonttools).
Based on Frank Ruhl Libre Bold; the upstream copyright and SIL OFL 1.1 are
retained in the generated font. See FRANK-RUHL-LIBRE-LICENSE.txt.
"""
from pathlib import Path

from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "node_modules/@expo-google-fonts/frank-ruhl-libre/700Bold/FrankRuhlLibre_700Bold.ttf"
DESTINATION = ROOT / "assets/KriahHebrew-Bold.ttf"

# Keep the advance, cap height, and original mark attachment points.
# The precomposed samech with dagesh inherits this outline by reference.
OUTLINE = '''M 76 597 Q 52 560 44 509 Q 34 461 52 424 Q 71 385 112 384
Q 84 346 66 314 Q 52 285 57 243 L 69 0 L 387 0
Q 413 58 437 131 Q 458 195 458 266 Q 458 350 440 427 Q 426 494 389 526 Q 365 550 323 550
L 129 550 Q 106 550 95 558 Q 86 566 86 586 L 86 597 Z
M 130 384 L 302 384 Q 352 384 381 361 Q 407 339 420 294 Q 432 254 434 215 Q 433 187 422 161
L 119 161 L 109 247 Q 103 291 111 326 Q 117 357 130 384 Z'''


def main() -> None:
    font = TTFont(SOURCE, recalcTimestamp=False)
    glyf = font["glyf"]
    names = font["name"]
    samech = font.getBestCmap()[ord("ס")]
    pen = TTGlyphPen(None)
    parse_path(OUTLINE, pen)
    glyf[samech] = pen.glyph()
    glyf[samech].recalcBounds(glyf)
    font["hmtx"][samech] = (font["hmtx"][samech][0], glyf[samech].xMin)
    for name in glyf.glyphs:
        glyph = glyf[name]
        if glyph.isComposite() and samech in glyph.getComponentNames(glyf):
            glyph.recalcBounds(glyf)
    license_text = (ROOT / "FRANK-RUHL-LIBRE-LICENSE.txt").read_text(encoding="utf-8")
    license_text = license_text.split("© 2022 GitHub, Inc.", 1)[0].strip()
    updated_names = {
        1: "Kriah Hebrew",
        3: "6.004;KriahHebrew-Bold;SquaredSamech1",
        4: "Kriah Hebrew Bold",
        6: "KriahHebrew-Bold",
        12: "Derived from Frank Ruhl Libre; Samech outline adapted for Kriah Flashcards.",
        13: license_text,
        14: "https://openfontlicense.org/",
        25: "KriahHebrew",
    }
    for record in names.names:
        if record.nameID in updated_names:
            record.string = updated_names[record.nameID]
    font.save(DESTINATION)


if __name__ == "__main__":
    main()
