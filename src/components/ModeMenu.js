import React from 'react';
import './ModeMenu.css';

function ModeMenu({ onSelect }) {
  return (
    <div className="mode-menu">
      <h2 className="mode-menu__title">Choose Your Practice Mode</h2>
      <p className="mode-menu__subtitle">Pick a mode to start learning Italian vocabulary.</p>
      <div className="mode-menu__options">
        <button className="mode-menu__button" onClick={() => onSelect('flashcards')}>
          Flashcard Mode
        </button>
        <button className="mode-menu__button" onClick={() => onSelect('quick-session')}>
          Quick Session Mode
        </button>
        <button className="mode-menu__button" onClick={() => onSelect('jokes')}>
          Jokes Mode
        </button>
      </div>
    </div>
  );
}

export default ModeMenu;
