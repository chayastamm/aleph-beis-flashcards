import { ImageSourcePropType } from 'react-native';
import { COLORS } from './theme';

// Each entry is one card. Keep combining dots attached to their letters.
export const HEBREW_BASIC_LETTERS =
  'א בּ ב ג ד ה ו ז ח ט י כּ כ ל מ נ ס ע פּ פ צ ק ר שׁ שׂ תּ ת'.split(' ');
export const HEBREW_ENDING_LETTERS = 'ךּ ך ם ן ףּ ף ץ'.split(' ');

// What the flashcards teach, picked from the home-screen menu.
export type Subject = 'letters' | 'numbers' | 'shapes' | 'colors' | 'sightWords';

export type DeckType =
  | 'hebrewBasic'
  | 'hebrewEnding'
  | 'hebrewAll'
  | 'numbers1to10'
  | 'numbers11to20'
  | 'numbers1to20'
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

// Non-breaking spaces around the dash keep each range on one line.
const rangeLabel = (first: number, last: number) => `${first}\u00A0-\u00A0${last}`;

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
    cardNoun: 'numbers',
    logo: null,
    deckOptions: [
      {
        deckType: 'numbers1to10',
        label: rangeLabel(1, 10),
        accessibilityLabel: 'Numbers 1 to 10',
        color: COLORS.red,
      },
      {
        deckType: 'numbers11to20',
        label: rangeLabel(11, 20),
        accessibilityLabel: 'Numbers 11 to 20',
        color: COLORS.blue,
      },
      {
        deckType: 'numbers1to20',
        label: rangeLabel(1, 20),
        accessibilityLabel: 'Numbers 1 to 20',
        color: COLORS.yellow,
      },
    ],
  },
  {
    subject: 'shapes',
    menuLabel: 'Letters with Nekudos',
    cardNoun: 'shapes',
    logo: null,
    deckOptions: [
      { deckType: 'shapesEasy', label: 'Easy', accessibilityLabel: 'Easy shapes', color: COLORS.red },
      { deckType: 'shapesHard', label: 'Hard', accessibilityLabel: 'Hard shapes', color: COLORS.blue },
    ],
    answerToggleDeckTypes: ['shapesHard'],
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
