import Svg, { Path } from 'react-native-svg';
import { NEKUDAH_MARKS } from '../constants/decks';
import { getRectanglePlaceholderMark } from '../utils';
import { RectanglePlaceholderMark } from './RectanglePlaceholderMark';

const dot = (x: number, y: number) => `M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z`;
const vav = 'M20 11H50Q60 11 60 22V89H46V27Q46 24 42 24H20Z';
// Bare-mark paths preserve the Frank Ruhl Libre Bold outlines. See
// repository file FRANK-RUHL-LIBRE-LICENSE.txt for the font license.
const shapes = {
  kamatz: ['Kamatz', 'M49.8 68.9Q46.6 68.9 43.8 65.9Q41 62.9 42 58.7L45.8 43.1H27.6L30.8 31.1H72.4L69 43.1H54L57.6 58.7Q58.8 63.3 55.9 66.1Q53 68.9 49.8 68.9Z'],
  pasach: ['Pasach', 'M27.6 56 30.8 44H72.4L69 56Z'],
  segol: ['Segol', 'M62.8 47.4Q59 47.4 56.3 44.8Q53.6 42.2 53.6 38.6Q53.6 34.8 56.3 32.3Q59 29.8 62.8 29.8Q66.4 29.8 69 32.3Q71.6 34.8 71.6 38.4Q71.6 42.2 69 44.8Q66.4 47.4 62.8 47.4ZM50 70.2Q46.4 70.2 43.7 67.7Q41 65.2 41 61.6Q41 57.8 43.7 55.3Q46.4 52.8 50 52.8Q53.8 52.8 56.4 55.3Q59 57.8 59 61.6Q59 65.2 56.4 67.7Q53.8 70.2 50 70.2ZM37.4 47.4Q33.6 47.4 31 44.8Q28.4 42.2 28.4 38.6Q28.4 34.8 31 32.3Q33.6 29.8 37.4 29.8Q41.2 29.8 43.8 32.3Q46.4 34.8 46.4 38.4Q46.4 42.2 43.8 44.8Q41.2 47.4 37.4 47.4Z'],
  tzairai: ['Tzairai', 'M62.6 58.8Q59 58.8 56.5 56.2Q54 53.6 54 50Q54 46.4 56.5 43.8Q59 41.2 62.6 41.2Q66.4 41.2 68.9 43.8Q71.4 46.4 71.4 50Q71.4 53.6 68.9 56.2Q66.4 58.8 62.6 58.8ZM37.4 58.8Q33.8 58.8 31.2 56.2Q28.6 53.6 28.6 50Q28.6 46.4 31.2 43.8Q33.8 41.2 37.4 41.2Q41.2 41.2 43.6 43.8Q46 46.4 46 50Q46 53.6 43.6 56.2Q41.2 58.8 37.4 58.8Z'],
  kubutz: ['Kubutz', 'M38.2 42.5Q34.6 42.5 32 39.9Q29.4 37.3 29.4 33.7Q29.4 30.3 32 27.7Q34.6 25.1 38.2 25.1Q42 25.1 44.6 27.7Q47.2 30.3 47.2 33.7Q47.2 37.3 44.5 39.9Q41.8 42.5 38.2 42.5ZM62.2 74.9Q58.6 74.9 55.9 72.3Q53.2 69.7 53.2 66.1Q53.2 62.5 55.9 60Q58.6 57.5 62.2 57.5Q65.6 57.5 68.1 60Q70.6 62.5 70.6 66.1Q70.6 69.7 68.1 72.3Q65.6 74.9 62.2 74.9ZM50.2 58.5Q46.6 58.5 44.1 56Q41.6 53.5 41.6 49.9Q41.6 46.3 44.1 43.7Q46.6 41.1 50.2 41.1Q53.6 41.1 56.2 43.7Q58.8 46.3 58.8 49.9Q58.8 53.5 56.2 56Q53.6 58.5 50.2 58.5Z'],
  shva: ['Shva', 'M50 47.4Q46.4 47.4 43.7 44.8Q41 42.2 41 38.6Q41 34.8 43.7 32.3Q46.4 29.8 50 29.8Q53.6 29.8 56.3 32.3Q59 34.8 59 38.4Q59 42.2 56.3 44.8Q53.6 47.4 50 47.4ZM50 70.2Q46.4 70.2 43.7 67.7Q41 65.2 41 61.6Q41 57.8 43.7 55.3Q46.4 52.8 50 52.8Q53.6 52.8 56.3 55.3Q59 57.8 59 61.6Q59 65.2 56.3 67.7Q53.6 70.2 50 70.2Z'],
  chatafPasach: ['Chataf Pasach', 'M76.7 47.4Q73.1 47.4 70.4 44.8Q67.7 42.2 67.7 38.6Q67.7 34.8 70.4 32.3Q73.1 29.8 76.7 29.8Q80.3 29.8 83 32.3Q85.7 34.8 85.7 38.4Q85.7 42.2 83 44.8Q80.3 47.4 76.7 47.4ZM76.7 70.2Q73.1 70.2 70.4 67.7Q67.7 65.2 67.7 61.6Q67.7 57.8 70.4 55.3Q73.1 52.8 76.7 52.8Q80.3 52.8 83 55.3Q85.7 57.8 85.7 61.6Q85.7 65.2 83 67.7Q80.3 70.2 76.7 70.2ZM14.3 44.2 17.5 32.2H59.1L55.7 44.2Z'],
  chatafSegol: ['Chataf Segol', 'M75.6 47.4Q72 47.4 69.3 44.8Q66.6 42.2 66.6 38.6Q66.6 34.8 69.3 32.3Q72 29.8 75.6 29.8Q79.2 29.8 81.9 32.3Q84.6 34.8 84.6 38.4Q84.6 42.2 81.9 44.8Q79.2 47.4 75.6 47.4ZM75.6 70.2Q72 70.2 69.3 67.7Q66.6 65.2 66.6 61.6Q66.6 57.8 69.3 55.3Q72 52.8 75.6 52.8Q79.2 52.8 81.9 55.3Q84.6 57.8 84.6 61.6Q84.6 65.2 81.9 67.7Q79.2 70.2 75.6 70.2ZM49.8 47.4Q46 47.4 43.3 44.8Q40.6 42.2 40.6 38.6Q40.6 34.8 43.3 32.3Q46 29.8 49.8 29.8Q53.4 29.8 56 32.3Q58.6 34.8 58.6 38.4Q58.6 42.2 56 44.8Q53.4 47.4 49.8 47.4ZM37 70.2Q33.4 70.2 30.7 67.7Q28 65.2 28 61.6Q28 57.8 30.7 55.3Q33.4 52.8 37 52.8Q40.8 52.8 43.4 55.3Q46 57.8 46 61.6Q46 65.2 43.4 67.7Q40.8 70.2 37 70.2ZM24.4 47.4Q20.6 47.4 18 44.8Q15.4 42.2 15.4 38.6Q15.4 34.8 18 32.3Q20.6 29.8 24.4 29.8Q28.2 29.8 30.8 32.3Q33.4 34.8 33.4 38.4Q33.4 42.2 30.8 44.8Q28.2 47.4 24.4 47.4Z'],
  chatafKamatz: ['Chataf Kamatz', 'M76.7 47.4Q73.1 47.4 70.4 44.8Q67.7 42.2 67.7 38.6Q67.7 34.8 70.4 32.3Q73.1 29.8 76.7 29.8Q80.3 29.8 83 32.3Q85.7 34.8 85.7 38.4Q85.7 42.2 83 44.8Q80.3 47.4 76.7 47.4ZM76.7 70.2Q73.1 70.2 70.4 67.7Q67.7 65.2 67.7 61.6Q67.7 57.8 70.4 55.3Q73.1 52.8 76.7 52.8Q80.3 52.8 83 55.3Q85.7 57.8 85.7 61.6Q85.7 65.2 83 67.7Q80.3 70.2 76.7 70.2ZM36.5 70Q33.3 70 30.5 67Q27.7 64 28.7 59.8L32.5 44.2H14.3L17.5 32.2H59.1L55.7 44.2H40.7L44.3 59.8Q45.5 64.4 42.6 67.2Q39.7 70 36.5 70Z'],
  vavCholam: ['Vav Cholam', vav + dot(21, 3)],
  shuruk: ['Shuruk', vav + dot(31, 50)],
} as const;

// Draw standalone vowels rather than shaping a combining mark on a blank space.
// Some text renderers omit the mark entirely when the base is invisible.
export function StandaloneNekudah({ card, color, size }: { card: string; color: string; size: number }) {
  const rectangle = getRectanglePlaceholderMark(card);
  if (rectangle) return <RectanglePlaceholderMark mark={rectangle} color={color} height={size * 0.83} />;

  const drawing = getStandaloneNekudahDrawing(card);
  if (!drawing) return null;
  const [label, path] = drawing;
  return (
    <Svg accessible accessibilityLabel={label} width={size} height={size} viewBox="0 0 100 100">
      <Path d={path} fill={color} />
    </Svg>
  );
}

export function getStandaloneNekudahDrawing(card: string) {
  const key = (Object.keys(shapes) as (keyof typeof shapes)[]).find((name) => {
    const mark = NEKUDAH_MARKS[name];
    return card === (mark.length === 1 ? '\u00A0' + mark : mark);
  });
  return key ? shapes[key] : null;
}
