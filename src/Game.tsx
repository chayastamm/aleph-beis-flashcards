import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SubjectMenu } from './components/SubjectMenu';
import { HomeIconButton } from './components/HomeIconButton';
import { SettingsMenu, SettingsMenuPanel } from './components/SettingsMenu';
import { DeckType, Subject } from './constants/decks';
import { useSoundEffects } from './hooks/useSoundEffects';
import { FinishScreen } from './screens/FinishScreen';
import { PlayScreen } from './screens/PlayScreen';
import { StartScreen } from './screens/StartScreen';
import { commonStyles } from './styles/common.styles';
import { topBarStyles } from './styles/settingsMenu.styles';
import { WORD_ROUND_DEFAULT_COUNT } from './constants/sightWords';
import {
  drawWords,
  dropUnplayedCards,
  getCardsForDeck,
  getMissedCardsInOrder,
  getSubjectOption,
  getWordCardsForRound,
  isWordDeck,
  shuffled,
} from './utils';

type ScreenName = 'start' | 'play' | 'finish';

export function Game() {
  const safeAreaInsets = useSafeAreaInsets();
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('start');
  const [subject, setSubject] = useState<Subject>('letters');
  const [deckType, setDeckType] = useState<DeckType>('hebrewBasic');
  const [remainingCards, setRemainingCards] = useState<string[]>([]);
  // All options are off each time the app opens; they aren't persisted.
  const [isTimedModeEnabled, setIsTimedModeEnabled] = useState(false);
  // On: missed cards go to the back of the deck. Off: each card shows once and the score is tallied.
  const [isAutoRedoEnabled, setIsAutoRedoEnabled] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(false);
  const [areEnglishTitlesEnabled, setAreEnglishTitlesEnabled] = useState(false);
  // True once the current screen scrolls, so the top bar shows its background.
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // The cards in this round, in deck order, and the ones missed when auto-redo is off.
  const [roundCards, setRoundCards] = useState<string[]>([]);
  // The full deck the round came from, kept for the results grid. A retry round keeps
  // its original deck, and a random deck stays fixed for the whole round it dealt.
  const [deckCards, setDeckCards] = useState<string[]>([]);
  const [missedCards, setMissedCards] = useState<string[]>([]);
  // Cards left out of the score and results: skipped, dropped when resizing, or left when ending early.
  const [skippedCards, setSkippedCards] = useState<string[]>([]);
  // How many cards the round had when it was ended early, or null if it was played to the end.
  const [endedEarlyFromCount, setEndedEarlyFromCount] = useState<number | null>(null);
  // The word-round size the player last picked, so Play Again re-deals the same count.
  const [wordRoundCount, setWordRoundCount] = useState(WORD_ROUND_DEFAULT_COUNT);
  // In timed mode, roundStartTime moves forward by each pause's length, so elapsed time leaves pauses out.
  const [roundStartTime, setRoundStartTime] = useState(0);
  const [pausedAt, setPausedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const { playDing, playBuzzer } = useSoundEffects(isSoundEnabled);

  // Plays the full deck, or just the given cards (e.g. a retry of missed ones).
  // Word decks deal a fresh sample of their list: cardCount when the player just
  // picked one, the last picked count otherwise, so Play Again keeps the round size.
  const startRound = (selectedDeckType: DeckType, cards?: string[], cardCount?: number) => {
    let roundDeck: string[];
    if (cards !== undefined) {
      roundDeck = cards;
    } else if (isWordDeck(selectedDeckType)) {
      if (cardCount !== undefined) setWordRoundCount(cardCount);
      roundDeck = getWordCardsForRound(selectedDeckType, cardCount ?? wordRoundCount);
    } else {
      roundDeck = getCardsForDeck(selectedDeckType);
    }
    if (cards === undefined) setDeckCards(roundDeck);
    setDeckType(selectedDeckType);
    setRoundCards(roundDeck);
    setRemainingCards(shuffled(roundDeck));
    setMissedCards([]);
    // A practice-missed round still shows results for the original deck, so previously
    // excluded cards must stay out of that grid. Starting a fresh deck resets them.
    if (cards === undefined) setSkippedCards([]);
    setEndedEarlyFromCount(null);
    setPausedAt(null);
    setIsScrolled(false);
    setIsSettingsOpen(false);
    setRoundStartTime(Date.now());
    setCurrentScreen('play');
  };

  const showFinish = () => {
    setElapsedMs((pausedAt ?? Date.now()) - roundStartTime);
    setPausedAt(null);
    setIsSettingsOpen(false);
    setCurrentScreen('finish');
  };

  // Remove the top card, finishing the round if it was the last.
  const removeTopCard = () => {
    const cardsAfterTop = remainingCards.slice(1);
    if (cardsAfterTop.length === 0) showFinish();
    setRemainingCards(cardsAfterTop);
  };

  // Skip without counting a hit or a miss. The full deck is unchanged for Play Again.
  const skipTopCard = () => {
    const topCard = remainingCards[0];
    setRoundCards(roundCards.filter((card) => card !== topCard));
    setSkippedCards([...skippedCards, topCard]);
    removeTopCard();
  };

  // Send the card to the back of the deck so it repeats, or record the miss and move on if auto-redo is off.
  const missTopCard = () => {
    const [topCard, ...cardsAfterTop] = remainingCards;
    if (!isAutoRedoEnabled) {
      setMissedCards([...missedCards, topCard]);
      removeTopCard();
      return;
    }
    setRemainingCards([...cardsAfterTop, topCard]);
  };

  // Stop now and score only the cards already done. With none done yet, just go home.
  const endRoundEarly = () => {
    const doneCards = roundCards.filter((card) => !remainingCards.includes(card));
    if (doneCards.length === 0) {
      goHome();
      return;
    }
    setEndedEarlyFromCount(roundCards.length);
    setSkippedCards([...skippedCards, ...remainingCards]);
    setRoundCards(doneCards);
    showFinish();
  };

  // Randomly drop not-yet-played cards so the round has newCardCount cards. The card showing stays.
  const shortenRound = (newCardCount: number) => {
    const shortened = dropUnplayedCards(roundCards, remainingCards, newCardCount);
    if (!shortened) return;
    setRemainingCards(shortened.remainingCards);
    setRoundCards(shortened.roundCards);
    setSkippedCards([...skippedCards, ...shortened.droppedCards]);
  };

  // Word rounds resize from the counter's picker: fewer drops unplayed cards, more
  // deals new ones from the deck's session queue. Either way the pick sticks for
  // later rounds.
  const changeWordRoundCount = (newCardCount: number) => {
    setWordRoundCount(newCardCount);
    if (newCardCount < roundCards.length) {
      shortenRound(newCardCount);
    } else if (newCardCount > roundCards.length) {
      const extraCards = drawWords(deckType, newCardCount - roundCards.length, deckCards);
      setRoundCards([...roundCards, ...extraCards]);
      setRemainingCards([...remainingCards, ...shuffled(extraCards)]);
      setDeckCards([...deckCards, ...extraCards]);
    }
  };

  const pauseRound = () => setPausedAt(Date.now());
  const resumeRound = () => {
    if (pausedAt === null) return;
    setRoundStartTime(roundStartTime + (Date.now() - pausedAt));
    setPausedAt(null);
  };

  const goHome = () => {
    setIsScrolled(false);
    setIsSettingsOpen(false);
    setCurrentScreen('start');
  };

  // Picking a subject from any screen ends the round and shows that subject's decks.
  const selectSubject = (selectedSubject: Subject) => {
    setSubject(selectedSubject);
    goHome();
  };

  const { cardNoun } = getSubjectOption(subject);

  return (
    <View
      style={[commonStyles.appRoot, { paddingTop: safeAreaInsets.top, paddingBottom: safeAreaInsets.bottom }]}
    >
      {/* Positions the screens and the corner menu inside the safe area. */}
      <View style={commonStyles.fill}>
        {currentScreen === 'start' && (
          <StartScreen
            subject={subject}
            onSelectDeck={(selectedDeckType) => startRound(selectedDeckType)}
            onScrollChange={setIsScrolled}
          />
        )}
        {currentScreen === 'play' && remainingCards.length > 0 && (
          <PlayScreen
            subject={subject}
            cardNoun={cardNoun}
            areEnglishTitlesEnabled={areEnglishTitlesEnabled}
            isWordDeck={isWordDeck(deckType)}
            remainingCards={remainingCards}
            totalCardCount={roundCards.length}
            roundStartTime={isTimedModeEnabled ? roundStartTime : null}
            pausedAt={pausedAt}
            onGotIt={() => {
              playDing();
              removeTopCard();
            }}
            onTryAgain={() => {
              playBuzzer();
              missTopCard();
            }}
            onSkip={skipTopCard}
            onPause={pauseRound}
            onResume={resumeRound}
            onEndEarly={endRoundEarly}
            onChangeCardCount={(newCardCount) =>
              isWordDeck(deckType) ? changeWordRoundCount(newCardCount) : shortenRound(newCardCount)
            }
          />
        )}
        {currentScreen === 'finish' && (
          <FinishScreen
            cardNoun={cardNoun}
            deckType={deckType}
            roundCards={roundCards}
            deckCards={deckCards}
            skippedCards={skippedCards}
            endedEarlyFromCount={endedEarlyFromCount}
            missedCards={isAutoRedoEnabled ? null : missedCards}
            elapsedMs={isTimedModeEnabled ? elapsedMs : null}
            onPlayAgain={() => startRound(deckType)}
            onPracticeMissed={() => startRound(deckType, getMissedCardsInOrder(roundCards, missedCards))}
            onHome={goHome}
            onScrollChange={setIsScrolled}
          />
        )}
        {/* Home, settings, and the subject menu share one bar. Its background only
            appears once the screen scrolls, so at rest the icons float over the page
            and scrolled content flows underneath it. */}
        <View pointerEvents="box-none" style={[topBarStyles.bar, isScrolled && topBarStyles.barScrolled]}>
          <HomeIconButton onPress={goHome} />
          <SettingsMenu isOpen={isSettingsOpen} onToggle={() => setIsSettingsOpen((open) => !open)} />
        </View>
        {/* Root-level panel: floats at the screen's left edge, tap outside closes it. */}
        {isSettingsOpen && (
          <SettingsMenuPanel
            cardNoun={cardNoun}
            isTimedModeEnabled={isTimedModeEnabled}
            onTimedModeChange={setIsTimedModeEnabled}
            isAutoRedoEnabled={isAutoRedoEnabled}
            onAutoRedoChange={setIsAutoRedoEnabled}
            isSoundEnabled={isSoundEnabled}
            onSoundChange={setIsSoundEnabled}
            areEnglishTitlesEnabled={areEnglishTitlesEnabled}
            onEnglishTitlesChange={setAreEnglishTitlesEnabled}
            onClose={() => setIsSettingsOpen(false)}
          />
        )}
        <SubjectMenu selectedSubject={subject} onSelectSubject={selectSubject} />
      </View>
    </View>
  );
}
