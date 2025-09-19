import React, { useMemo, useState } from 'react';
import cards from '../data/cards';
import SpeechBubble from './SpeechBubble';
import './QuickSession.css';

const shuffleCards = (list) => {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

function QuickSession({ onBack }) {
  const [sessionCards, setSessionCards] = useState(() => shuffleCards(cards));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);

  const total = sessionCards.length;
  const currentCard = useMemo(() => sessionCards[currentIndex], [sessionCards, currentIndex]);

  if (!currentCard) {
    return null;
  }

  const handleReveal = () => {
    setShowTranslation(true);
  };

  const handleNext = () => {
    setCurrentIndex((previous) => (previous + 1) % total);
    setShowTranslation(false);
  };

  const handleRestart = () => {
    setSessionCards(shuffleCards(cards));
    setCurrentIndex(0);
    setShowTranslation(false);
  };

  return (
    <div className="quick-session">
      <div className="quick-session__toolbar">
        <button className="quick-session__back" onClick={onBack}>
          Back to Menu
        </button>
        <span className="quick-session__progress">
          Card {currentIndex + 1} of {total}
        </span>
        <button className="quick-session__restart" onClick={handleRestart}>
          Shuffle Session
        </button>
      </div>

      <SpeechBubble text="Try to recall the translation, then reveal it!" />

      <div className="quick-session__card">
        {currentCard.image && (
          <img
            className="quick-session__image"
            src={currentCard.image}
            alt={currentCard.italian}
          />
        )}
        <div className="quick-session__term">{currentCard.italian}</div>
        {showTranslation ? (
          <div className="quick-session__translation">{currentCard.english}</div>
        ) : (
          <button className="quick-session__reveal" onClick={handleReveal}>
            Reveal translation
          </button>
        )}
      </div>

      <div className="quick-session__actions">
        <button className="quick-session__primary" onClick={handleNext}>
          Next Card
        </button>
      </div>
    </div>
  );
}

export default QuickSession;
