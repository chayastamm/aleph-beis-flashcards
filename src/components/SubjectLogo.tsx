import { ImageStyle, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { Subject } from '../constants/decks';
import { HEBREW_GLYPHS, HebrewGlyphName } from '../constants/hebrewGlyphs';
import { COLORS } from '../constants/theme';
import { getStarPoints } from '../utils';

// Same canvas as the other menu logos, so all logos line up and scale alike.
const LOGO_WIDTH = 872;
const LOGO_HEIGHT = 734;
const SHADOW_COLOR = 'rgba(7, 59, 76, 0.22)';
const SHADOW_OFFSET = { x: 7, y: 9 };

// The picture for a subject. All five logos are drawn in code from baked Hebrew
// glyph outlines, so they render identically on web and native with no font to load.
export function SubjectLogo({ subject, style }: { subject: Subject; style?: StyleProp<ImageStyle> }) {
  return (
    <View style={style as StyleProp<ViewStyle>}>
      <DrawnLogo subject={subject} />
    </View>
  );
}

function DrawnLogo({ subject }: { subject: Subject }) {
  if (subject === 'letters') return <LettersLogo />;
  if (subject === 'numbers') return <NekudosLogo />;
  if (subject === 'shapes') return <LettersWithNekudosLogo />;
  if (subject === 'colors') return <ShortWordLogo />;
  return <LongWordsLogo />;
}

function LogoFrame({ children }: { children: React.ReactNode }) {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}`}>
      <Polygon points={getStarPoints(136, 50, 46, 21)} fill={COLORS.green} />
      <Polygon points={getStarPoints(757, 72, 38, 17)} fill={COLORS.red} />
      <Polygon points={getStarPoints(422, 700, 33, 15)} fill={COLORS.blue} />
      {children}
    </Svg>
  );
}

// One Hebrew letter drawn big and chunky like the old ABC logo: soft drop shadow,
// thick ink outline, bright fill, slight tilt. (cx, cy) is where the glyph's
// visual center lands on the canvas.
function StickerGlyph({
  name,
  cx,
  cy,
  scale,
  fill,
  rotate = 0,
}: {
  name: HebrewGlyphName;
  cx: number;
  cy: number;
  scale: number;
  fill: string;
  rotate?: number;
}) {
  const glyph = HEBREW_GLYPHS[name];
  const glyphCenterX = (glyph.bounds[0] + glyph.bounds[2]) / 2;
  const glyphCenterY = (glyph.bounds[1] + glyph.bounds[3]) / 2;
  const place = `translate(${cx} ${cy}) rotate(${rotate}) scale(${scale} ${-scale}) translate(${-glyphCenterX} ${-glyphCenterY})`;
  // Stroke width is in font units, so it scales with the glyph; this keeps the ink ring ~14px.
  const outlineWidth = 28 / scale;
  const outline = { strokeWidth: outlineWidth, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <G>
      <G transform={`translate(${SHADOW_OFFSET.x} ${SHADOW_OFFSET.y})`}>
        <Path d={glyph.d} transform={place} fill={SHADOW_COLOR} stroke={SHADOW_COLOR} {...outline} />
      </G>
      <Path d={glyph.d} transform={place} fill={COLORS.ink} stroke={COLORS.ink} {...outline} />
      <Path d={glyph.d} transform={place} fill={fill} />
    </G>
  );
}

// Nekudos drawn as plain shapes, the way they appear under a letter: patach is a
// bar, kamatz a bar with a stem, segol three dots, chirik one dot. Ink, round ends.
function PatachMark({ cx, top, width, thickness }: { cx: number; top: number; width: number; thickness: number }) {
  return <Rect x={cx - width / 2} y={top} width={width} height={thickness} rx={thickness / 2} fill={COLORS.ink} />;
}

function KamatzMark({
  cx,
  top,
  width,
  thickness,
  stemHeight,
}: {
  cx: number;
  top: number;
  width: number;
  thickness: number;
  stemHeight: number;
}) {
  return (
    <G>
      <PatachMark cx={cx} top={top} width={width} thickness={thickness} />
      <Rect
        x={cx - thickness * 0.6}
        y={top + thickness + thickness * 0.45}
        width={thickness * 1.2}
        height={stemHeight}
        rx={thickness * 0.6}
        fill={COLORS.ink}
      />
    </G>
  );
}

function SegolMark({ cx, top, r }: { cx: number; top: number; r: number }) {
  return (
    <G fill={COLORS.ink}>
      <Circle cx={cx - r * 2.1} cy={top + r} r={r} />
      <Circle cx={cx + r * 2.1} cy={top + r} r={r} />
      <Circle cx={cx} cy={top + r * 3.2} r={r} />
    </G>
  );
}

function ChirikMark({ cx, top, r }: { cx: number; top: number; r: number }) {
  return <Circle cx={cx} cy={top + r} r={r} fill={COLORS.ink} />;
}

// Letters: aleph and beis in the old ABC logo's red/yellow.
function LettersLogo() {
  return (
    <LogoFrame>
      <StickerGlyph name="beis" cx={275} cy={405} scale={0.72} rotate={4} fill={COLORS.yellow} />
      <StickerGlyph name="aleph" cx={585} cy={400} scale={0.72} rotate={-4} fill={COLORS.red} />
    </LogoFrame>
  );
}

// Nekudos: an aleph with a patach and an aleph with a kamatz, in the old 123 logo's spot.
function NekudosLogo() {
  return (
    <LogoFrame>
      <StickerGlyph name="aleph" cx={275} cy={395} scale={0.72} rotate={3} fill={COLORS.blue} />
      <StickerGlyph name="aleph" cx={585} cy={395} scale={0.72} rotate={-3} fill={COLORS.red} />
      <PatachMark cx={585} top={632} width={190} thickness={34} />
      <KamatzMark cx={275} top={624} width={190} thickness={34} stemHeight={48} />
    </LogoFrame>
  );
}

// Letters with Nekudos: aleph with kamatz, beis with segol, gimel with chirik.
function LettersWithNekudosLogo() {
  return (
    <LogoFrame>
      <StickerGlyph name="gimel" cx={222} cy={380} scale={0.47} rotate={-3} fill={COLORS.blue} />
      <StickerGlyph name="beis" cx={436} cy={385} scale={0.47} rotate={3} fill={COLORS.yellow} />
      <StickerGlyph name="aleph" cx={650} cy={380} scale={0.47} rotate={-4} fill={COLORS.red} />
      <KamatzMark cx={650} top={550} width={130} thickness={28} stemHeight={44} />
      <SegolMark cx={436} top={550} r={15} />
      <ChirikMark cx={222} top={550} r={15} />
    </LogoFrame>
  );
}

// Short Words: "אָב" (av), aleph with kamatz then beis, in green/blue.
function ShortWordLogo() {
  return (
    <LogoFrame>
      <StickerGlyph name="beis" cx={272} cy={400} scale={0.66} rotate={3} fill={COLORS.blue} />
      <StickerGlyph name="aleph" cx={590} cy={395} scale={0.66} rotate={-3} fill={COLORS.green} />
      <KamatzMark cx={590} top={612} width={170} thickness={30} stemHeight={46} />
    </LogoFrame>
  );
}

const INDEX_CARD_WIDTH = 480;
const INDEX_CARD_HEIGHT = 310;
const INDEX_CARD_CENTER = { x: 436, y: 380 };
// Back to front: two colored cards fanned out behind a white one.
const INDEX_CARD_STACK = [
  { fill: COLORS.blue, rotationDegrees: -12, offset: { x: -24, y: 24 } },
  { fill: COLORS.yellow, rotationDegrees: 8, offset: { x: 26, y: 12 } },
  { fill: COLORS.white, rotationDegrees: -3, offset: { x: 0, y: -6 } },
];
const INDEX_CARD_HEADER_LINE_Y = 70;
const INDEX_CARD_HEADER_LINE_COLOR = '#E53935';
const INDEX_CARD_OUTLINE_WIDTH = 14;

// One index card drawn around (0, 0), moved and turned into place in the stack.
function getIndexCardTransform(rotationDegrees: number, offset: { x: number; y: number }): string {
  return `translate(${INDEX_CARD_CENTER.x + offset.x} ${INDEX_CARD_CENTER.y + offset.y}) rotate(${rotationDegrees})`;
}

// The Hebrew word on the top card, right to left.
const WORD_GLYPHS: HebrewGlyphName[] = ['shin', 'lamed', 'vav', 'finalMem'];
const WORD_SCALE = 0.16;
const WORD_BASELINE_Y = 78;
const WORD_SPACING = 6;

// Long Words: a fanned stack of index cards with "שלום" on the top one.
function LongWordsLogo() {
  const outline = { stroke: COLORS.ink, strokeWidth: INDEX_CARD_OUTLINE_WIDTH, strokeLinejoin: 'round' as const };
  const cardRect = {
    x: -INDEX_CARD_WIDTH / 2,
    y: -INDEX_CARD_HEIGHT / 2,
    width: INDEX_CARD_WIDTH,
    height: INDEX_CARD_HEIGHT,
    rx: 18,
  };
  const topCard = INDEX_CARD_STACK[INDEX_CARD_STACK.length - 1];

  // Lay the word out right to left from its right edge so it stays centered on the card.
  const glyphWidths = WORD_GLYPHS.map((name) => HEBREW_GLYPHS[name].advance * WORD_SCALE);
  const wordWidth = glyphWidths.reduce((sum, width) => sum + width, 0) + WORD_SPACING * (WORD_GLYPHS.length - 1);
  const wordOrigins: number[] = [];
  let cursor = wordWidth / 2;
  glyphWidths.forEach((width, index) => {
    cursor -= width;
    wordOrigins.push(cursor);
    cursor -= WORD_SPACING;
    void index;
  });

  return (
    <LogoFrame>
      {INDEX_CARD_STACK.map(({ fill, rotationDegrees, offset }) => (
        <G key={fill}>
          <G transform={`translate(${SHADOW_OFFSET.x} ${SHADOW_OFFSET.y})`}>
            <G transform={getIndexCardTransform(rotationDegrees, offset)}>
              <Rect {...cardRect} fill={SHADOW_COLOR} />
            </G>
          </G>
          <G transform={getIndexCardTransform(rotationDegrees, offset)}>
            <Rect {...cardRect} fill={fill} {...outline} />
          </G>
        </G>
      ))}
      <G transform={getIndexCardTransform(topCard.rotationDegrees, topCard.offset)}>
        <Line
          x1={-INDEX_CARD_WIDTH / 2 + INDEX_CARD_OUTLINE_WIDTH}
          y1={-INDEX_CARD_HEIGHT / 2 + INDEX_CARD_HEADER_LINE_Y}
          x2={INDEX_CARD_WIDTH / 2 - INDEX_CARD_OUTLINE_WIDTH}
          y2={-INDEX_CARD_HEIGHT / 2 + INDEX_CARD_HEADER_LINE_Y}
          stroke={INDEX_CARD_HEADER_LINE_COLOR}
          strokeWidth={6}
        />
        {WORD_GLYPHS.map((name, index) => (
          <Path
            key={name}
            d={HEBREW_GLYPHS[name].d}
            transform={`translate(${wordOrigins[index]} ${WORD_BASELINE_Y}) scale(${WORD_SCALE} ${-WORD_SCALE})`}
            fill={COLORS.ink}
          />
        ))}
      </G>
    </LogoFrame>
  );
}
