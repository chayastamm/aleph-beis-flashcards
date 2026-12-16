import { ImageStyle, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Polygon, Rect } from 'react-native-svg';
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
  if (subject === 'nekudos') return <NekudosLogo />;
  if (subject === 'lettersNekudos') return <LettersWithNekudosLogo />;
  if (subject === 'shortWords') return <ShortWordLogo />;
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

// A nekudah drawn big as its own sticker, in the same style as the letter
// stickers: soft shadow, ink ring, bright fill, slight tilt. The shapes are
// built around (0, 0), so stroke widths are plain canvas pixels.
function NekudahSticker({
  cx,
  cy,
  rotate = 0,
  fill,
  children,
}: {
  cx: number;
  cy: number;
  rotate?: number;
  fill: string;
  children: React.ReactNode;
}) {
  const outline = { strokeWidth: 26, strokeLinejoin: 'round' as const };
  return (
    <G transform={`translate(${cx} ${cy}) rotate(${rotate})`}>
      <G transform={`translate(${SHADOW_OFFSET.x} ${SHADOW_OFFSET.y})`} fill={SHADOW_COLOR} stroke={SHADOW_COLOR} {...outline}>
        {children}
      </G>
      <G fill={COLORS.ink} stroke={COLORS.ink} {...outline}>
        {children}
      </G>
      <G fill={fill}>{children}</G>
    </G>
  );
}

// Nekudos drawn as plain shapes, the way they appear under a letter: patach is a
// bar, kamatz a bar with a stem, chirik one dot. Ink, round ends.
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

// Nekudos: just the nekudos themselves, no letters - a kamatz and a patach drawn
// as stickers in the old 123 logo's blue/red, staggered so they read as two marks.
function NekudosLogo() {
  return (
    <LogoFrame>
      <NekudahSticker cx={285} cy={378} rotate={4} fill={COLORS.blue}>
        <Rect x={-120} y={-70} width={240} height={56} rx={28} />
        <Rect x={-28} y={6} width={56} height={84} rx={28} />
      </NekudahSticker>
      <NekudahSticker cx={600} cy={412} rotate={-4} fill={COLORS.red}>
        <Rect x={-120} y={-28} width={240} height={56} rx={28} />
      </NekudahSticker>
    </LogoFrame>
  );
}

// Letters with Nekudos: a single aleph with a kamatz.
function LettersWithNekudosLogo() {
  return (
    <LogoFrame>
      <StickerGlyph name="aleph" cx={436} cy={350} scale={0.72} rotate={-3} fill={COLORS.yellow} />
      <KamatzMark cx={436} top={570} width={190} thickness={34} stemHeight={44} />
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

// Long Words: drawn just like Short Words, only longer - "שָׁלוֹם" (shalom),
// shin with kamatz through final mem, in the same green/blue, nothing else.
function LongWordsLogo() {
  return (
    <LogoFrame>
      <StickerGlyph name="shin" cx={709} cy={400} scale={0.43} rotate={-3} fill={COLORS.green} />
      <StickerGlyph name="lamed" cx={485} cy={400} scale={0.43} rotate={3} fill={COLORS.blue} />
      <StickerGlyph name="vav" cx={336} cy={400} scale={0.43} rotate={-3} fill={COLORS.green} />
      <StickerGlyph name="finalMem" cx={162} cy={400} scale={0.43} rotate={3} fill={COLORS.blue} />
      <KamatzMark cx={709} top={560} width={170} thickness={30} stemHeight={44} />
      <ChirikMark cx={320} top={245} r={17} />
    </LogoFrame>
  );
}
