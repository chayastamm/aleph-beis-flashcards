import { COLORS } from './theme';

// Each entry is one card. Keep combining dots attached to their letters.
export const HEBREW_BASIC_LETTERS =
  'א בּ ב ג ד ה ו ז ח ט י כּ כ ל מ נ ס ע פּ פ צ ק ר שׁ שׂ תּ ת'.split(' ');
export const HEBREW_ENDING_LETTERS = 'ךּ ך ם ן ףּ ף ץ'.split(' ');

// The thirteen nekudos as they go on letters. Shuruk and vav cholam are a vav
// after the letter; the rest are combining marks placed on it. Escape codes, not
// literals: a bare combining mark is invisible in an editor.
export const NEKUDAH_MARKS = {
  kamatz: '\u05B8',
  pasach: '\u05B7',
  segol: '\u05B6',
  chirik: '\u05B4',
  tzairai: '\u05B5',
  cholam: '\u05B9',
  vavCholam: '\u05D5\u05B9',
  kubutz: '\u05BB',
  shva: '\u05B0',
  shuruk: '\u05D5\u05BC',
  chatafPasach: '\u05B2',
  chatafSegol: '\u05B1',
  chatafKamatz: '\u05B3',
} as const;

// A combining mark cannot render alone, so the standalone decks carry each one on
// an invisible no-break space; shuruk and vav cholam already carry their vav.
const STANDALONE_MARK_CARRIER = '\u00A0';
const standalone = (mark: string) => STANDALONE_MARK_CARRIER + mark;

// Nekudos alone, with no carrier letter on the card. Easy is Chaya's five; hard
// is the other eight of the thirteen (cholam, vav cholam, kubutz, shva, shuruk,
// and the chatafs).
export const NEKUDOS_EASY = [
  standalone(NEKUDAH_MARKS.kamatz),
  standalone(NEKUDAH_MARKS.pasach),
  standalone(NEKUDAH_MARKS.segol),
  standalone(NEKUDAH_MARKS.chirik),
  standalone(NEKUDAH_MARKS.tzairai),
];
export const NEKUDOS_HARD = [
  standalone(NEKUDAH_MARKS.cholam),
  NEKUDAH_MARKS.vavCholam,
  standalone(NEKUDAH_MARKS.kubutz),
  standalone(NEKUDAH_MARKS.shva),
  NEKUDAH_MARKS.shuruk,
  standalone(NEKUDAH_MARKS.chatafPasach),
  standalone(NEKUDAH_MARKS.chatafSegol),
  standalone(NEKUDAH_MARKS.chatafKamatz),
];

// What the flashcards teach, picked from the home-screen menu.
export type Subject = 'letters' | 'nekudos' | 'lettersNekudos' | 'shortWords' | 'longWords';

export type DeckType =
  | 'hebrewBasic'
  | 'hebrewEnding'
  | 'hebrewAll'
  | 'hebrewBeginner'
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
  | 'wordsTwoLetters'
  | 'wordsThreeLetters'
  | 'wordsFourLetters'
  | 'wordsFiveLetters'
  | 'wordsLonger';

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
  deckOptions: DeckOption[];
};

export const SUBJECT_OPTIONS: SubjectOption[] = [
  {
    subject: 'letters',
    menuLabel: 'Letters',
    cardNoun: 'letters',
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
      {
        deckType: 'hebrewBeginner',
        label: 'א-י',
        caption: 'Beginner',
        accessibilityLabel: 'Beginner Hebrew Letters, Aleph through Yud',
        color: COLORS.green,
      },
    ],
  },
  {
    subject: 'nekudos',
    menuLabel: 'Nekudos',
    cardNoun: 'nekudos',
    // Text labels only, no nekudah preview glyphs, per Chaya.
    deckOptions: [
      { deckType: 'nekudosEasy', label: 'Easy', accessibilityLabel: 'Easy Nekudos', color: COLORS.red },
      { deckType: 'nekudosHard', label: 'Hard', accessibilityLabel: 'Hard Nekudos', color: COLORS.blue },
      { deckType: 'nekudosAll', label: 'All', accessibilityLabel: 'All Nekudos', color: COLORS.yellow },
    ],
  },
  {
    subject: 'lettersNekudos',
    menuLabel: 'Letters with Nekudos',
    cardNoun: 'letters',
    // One deck per nekudah, then a deck that assigns a random nekudah to each letter.
    // Buttons show the nekudah as the standalone flashcards draw it; Random keeps a text label.
    deckOptions: [
      { deckType: 'lettersNekudosKamatz', label: 'Kamatz', accessibilityLabel: 'Letters with kamatz', color: COLORS.red },
      { deckType: 'lettersNekudosPasach', label: 'Pasach', accessibilityLabel: 'Letters with pasach', color: COLORS.blue },
      { deckType: 'lettersNekudosSegol', label: 'Segol', accessibilityLabel: 'Letters with segol', color: COLORS.yellow },
      { deckType: 'lettersNekudosChirik', label: 'Chirik', accessibilityLabel: 'Letters with chirik', color: COLORS.green },
      { deckType: 'lettersNekudosTzairai', label: 'Tzairai', accessibilityLabel: 'Letters with tzairai', color: COLORS.red },
      { deckType: 'lettersNekudosCholam', label: 'Cholam', accessibilityLabel: 'Letters with cholam', color: COLORS.blue },
      { deckType: 'lettersNekudosVavCholam', label: 'Vav Cholam', accessibilityLabel: 'Letters with vav cholam', color: COLORS.green },
      { deckType: 'lettersNekudosKubutz', label: 'Kubutz', accessibilityLabel: 'Letters with kubutz', color: COLORS.yellow },
      // Grid buttons sit three to a row, so Shuruk takes Shva's old spot and Shva drops
      // to second-to-last: that puts all three chataf nekudos together on one row, per Chaya.
      { deckType: 'lettersNekudosShuruk', label: 'Shuruk', accessibilityLabel: 'Letters with shuruk', color: COLORS.red },
      { deckType: 'lettersNekudosChatafPasach', label: 'Chataf Pasach', accessibilityLabel: 'Letters with chataf pasach', color: COLORS.blue },
      { deckType: 'lettersNekudosChatafSegol', label: 'Chataf Segol', accessibilityLabel: 'Letters with chataf segol', color: COLORS.yellow },
      { deckType: 'lettersNekudosChatafKamatz', label: 'Chataf Kamatz', accessibilityLabel: 'Letters with chataf kamatz', color: COLORS.green },
      { deckType: 'lettersNekudosShva', label: 'Shva', accessibilityLabel: 'Letters with shva', color: COLORS.green },
      { deckType: 'lettersNekudosRandom', label: 'Random', accessibilityLabel: 'Letters with random nekudos', color: COLORS.red },
    ],
  },
  {
    subject: 'shortWords',
    menuLabel: 'Short Words',
    cardNoun: 'words',
    deckOptions: [
      { deckType: 'wordsTwoLetters', label: 'Two Letters', accessibilityLabel: 'Two-letter words', color: COLORS.red },
      { deckType: 'wordsThreeLetters', label: 'Three Letters', accessibilityLabel: 'Three-letter words', color: COLORS.blue },
    ],
  },
  {
    subject: 'longWords',
    menuLabel: 'Long Words',
    cardNoun: 'words',
    deckOptions: [
      { deckType: 'wordsFourLetters', label: 'Four Letters', accessibilityLabel: 'Four-letter words', color: COLORS.red },
      { deckType: 'wordsFiveLetters', label: 'Five Letters', accessibilityLabel: 'Five-letter words', color: COLORS.blue },
      { deckType: 'wordsLonger', label: 'Random Longer', accessibilityLabel: 'Random longer words', color: COLORS.yellow },
    ],
  },
];
