import { ImageSourcePropType } from 'react-native';
import { COLORS } from './theme';

// Each entry is one card. Keep combining dots attached to their letters.
export const HEBREW_BASIC_LETTERS =
  'א בּ ב ג ד ה ו ז ח ט י כּ כ ל מ נ ס ע פּ פ צ ק ר שׁ שׂ תּ ת'.split(' ');
export const HEBREW_ENDING_LETTERS = 'ךּ ך ם ן ףּ ף ץ'.split(' ');

// Nekudos alone, with no carrier letter on the card. A no-break space carries
// each combining mark so it renders by itself; shuruk and vav cholam are written
// with a vav, the way those vowels are written. Easy is Chaya's five; hard is the
// other eight of the thirteen main nekudos (cholam, vav cholam, kubutz, shva,
// shuruk, and the chatafs).
export const NEKUDOS_EASY = ' ָ  ַ  ֶ  ִ  ֵ'.split(' ');
export const NEKUDOS_HARD = ' ֹ וֹ  ֻ  ְ וּ  ֲ  ֱ  ֳ'.split(' ');

// The thirteen nekudos as they go on letters. Shuruk and vav cholam are a vav
// after the letter; the rest are combining marks placed on it.
export const NEKUDAH_MARKS = {
  kamatz: 'ָ', pasach: 'ַ', segol: 'ֶ', chirik: 'ִ', tzairai: 'ֵ',
  cholam: 'ֹ', vavCholam: 'וֹ', kubutz: 'ֻ', shva: 'ְ', shuruk: 'וּ',
  chatafPasach: 'ֲ', chatafSegol: 'ֱ', chatafKamatz: 'ֳ',
} as const;

// What the flashcards teach, picked from the home-screen menu.
export type Subject = 'letters' | 'numbers' | 'shapes' | 'colors' | 'sightWords';

export type DeckType =
  | 'hebrewBasic'
  | 'hebrewEnding'
  | 'hebrewAll'
  | 'nekudosEasy'
  | 'nekudosHard'
  | 'nekudosAll'
  | 'lettersNekudosKamatz'
  | 'lettersNekudosPasach'
  | 'lettersNekudosSegol'
  | 'lettersNekudosChirik'
  | 'lettersNekudosTzairai'
  | 'lettersNekudosCholam'
  | 'lettersNekudosVavCholam'
  | 'lettersNekudosKubutz'
  | 'lettersNekudosShva'
  | 'lettersNekudosShuruk'
  | 'lettersNekudosChatafPasach'
  | 'lettersNekudosChatafSegol'
  | 'lettersNekudosChatafKamatz'
  | 'lettersNekudosRandom'
  | 'shapesEasy'
  | 'shapesHard'
  | 'colorsBasic'
  | 'colorsOther'
  | 'sightWordsEasy'
  | 'sightWordsMedium'
  | 'sightWordsHard';

export type DeckOption = {
  deckType: DeckType;
  label: string;
  // Shown under the label; only letter decks have one.
  caption?: string;
  accessibilityLabel: string;
  color: string;
};

export type SubjectOption = {
  subject: Subject;
  menuLabel: string;
  // Plural noun used in on-screen text, e.g. "You did all 26 letters!".
  cardNoun: string;
  // Null when the logo is drawn in code instead (see SubjectLogo). All five
  // subjects use drawn logos now; the field stays for saved image logos.
  logo: ImageSourcePropType | null;
  deckOptions: DeckOption[];
  // Decks with a toggle on the card that shows and hides its name.
  answerToggleDeckTypes?: DeckType[];
};

export const SUBJECT_OPTIONS: SubjectOption[] = [
  {
    subject: 'letters',
    menuLabel: 'Letters',
    cardNoun: 'letters',
    logo: null,
    deckOptions: [
      {
        deckType: 'hebrewBasic',
        label: 'אבג',
        caption: 'Basic Letters',
        accessibilityLabel: 'Basic Hebrew Letters',
        color: COLORS.red,
      },
      {
        deckType: 'hebrewEnding',
        label: 'ךםן',
        caption: 'Ending Letters',
        accessibilityLabel: 'Hebrew Ending Letters',
        color: COLORS.blue,
      },
      {
        deckType: 'hebrewAll',
        label: 'א-ת',
        caption: 'All',
        accessibilityLabel: 'All Hebrew Letters',
        color: COLORS.yellow,
      },
    ],
  },
  {
    subject: 'numbers',
    menuLabel: 'Nekudos',
    cardNoun: 'nekudos',
    logo: null,
    deckOptions: [
      {
        deckType: 'nekudosEasy',
        label: ' ָ ַ',
        caption: 'Easy',
        accessibilityLabel: 'Easy Nekudos',
        color: COLORS.red,
      },
      {
        deckType: 'nekudosHard',
        label: ' ְ ֹ',
        caption: 'Hard',
        accessibilityLabel: 'Hard Nekudos',
        color: COLORS.blue,
      },
      {
        deckType: 'nekudosAll',
        label: ' ָ- ֳ',
        caption: 'All',
        accessibilityLabel: 'All Nekudos',
        color: COLORS.yellow,
      },
    ],
  },
  {
    subject: 'shapes',
    menuLabel: 'Letters with Nekudos',
    cardNoun: 'letters',
    logo: null,
    // One deck per nekudah, then a deck that assigns a random nekudah to each letter.
    deckOptions: [
      { deckType: 'lettersNekudosKamatz', label: 'אָ', caption: 'Kamatz', accessibilityLabel: 'Letters with kamatz', color: COLORS.red },
      { deckType: 'lettersNekudosPasach', label: 'אַ', caption: 'Pasach', accessibilityLabel: 'Letters with pasach', color: COLORS.blue },
      { deckType: 'lettersNekudosSegol', label: 'אֶ', caption: 'Segol', accessibilityLabel: 'Letters with segol', color: COLORS.yellow },
      { deckType: 'lettersNekudosChirik', label: 'אִ', caption: 'Chirik', accessibilityLabel: 'Letters with chirik', color: COLORS.green },
      { deckType: 'lettersNekudosTzairai', label: 'אֵ', caption: 'Tzairai', accessibilityLabel: 'Letters with tzairai', color: COLORS.red },
      { deckType: 'lettersNekudosCholam', label: 'אֹ', caption: 'Cholam', accessibilityLabel: 'Letters with cholam', color: COLORS.blue },
      { deckType: 'lettersNekudosVavCholam', label: 'אוֹ', caption: 'Vav Cholam', accessibilityLabel: 'Letters with vav cholam', color: COLORS.green },
      { deckType: 'lettersNekudosKubutz', label: 'אֻ', caption: 'Kubutz', accessibilityLabel: 'Letters with kubutz', color: COLORS.yellow },
      { deckType: 'lettersNekudosShva', label: 'אְ', caption: 'Shva', accessibilityLabel: 'Letters with shva', color: COLORS.green },
      { deckType: 'lettersNekudosShuruk', label: 'אוּ', caption: 'Shuruk', accessibilityLabel: 'Letters with shuruk', color: COLORS.red },
      { deckType: 'lettersNekudosChatafPasach', label: 'אֲ', caption: 'Chataf Pasach', accessibilityLabel: 'Letters with chataf pasach', color: COLORS.blue },
      { deckType: 'lettersNekudosChatafSegol', label: 'אֱ', caption: 'Chataf Segol', accessibilityLabel: 'Letters with chataf segol', color: COLORS.yellow },
      { deckType: 'lettersNekudosChatafKamatz', label: 'אֳ', caption: 'Chataf Kamatz', accessibilityLabel: 'Letters with chataf kamatz', color: COLORS.green },
      { deckType: 'lettersNekudosRandom', label: 'אָ אֹ', caption: 'Random', accessibilityLabel: 'Letters with random nekudos', color: COLORS.red },
    ],
  },
  {
    subject: 'colors',
    menuLabel: 'Short Words',
    cardNoun: 'colors',
    logo: null,
    deckOptions: [
      { deckType: 'colorsBasic', label: 'Basic', accessibilityLabel: 'Basic colors', color: COLORS.red },
      { deckType: 'colorsOther', label: 'Other', accessibilityLabel: 'Other colors', color: COLORS.blue },
    ],
  },
  {
    subject: 'sightWords',
    menuLabel: 'Long Words',
    cardNoun: 'words',
    logo: null,
    deckOptions: [
      { deckType: 'sightWordsEasy', label: 'Easy', accessibilityLabel: 'Easy sight words', color: COLORS.red },
      { deckType: 'sightWordsMedium', label: 'Medium', accessibilityLabel: 'Medium sight words', color: COLORS.blue },
      { deckType: 'sightWordsHard', label: 'Hard', accessibilityLabel: 'Hard sight words', color: COLORS.yellow },
    ],
  },
];
