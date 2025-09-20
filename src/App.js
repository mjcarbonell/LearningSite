import React, { useState } from 'react';
import './App.css';
import Header from './components/Header';
import FlashcardMode from './components/FlashcardMode';
import ModeMenu from './components/ModeMenu';
import QuickSession from './components/QuickSession';
import JokesMode from './components/JokesMode';

function App() {
  const [mode, setMode] = useState('menu');

  const handleSelectMode = (selectedMode) => {
    setMode(selectedMode);
  };

  const handleReturnToMenu = () => {
    setMode('menu');
  };

  return (
    <div className="App">
      <Header />
      {mode === 'menu' && <ModeMenu onSelect={handleSelectMode} />}
      {mode === 'flashcards' && (
        <div className="mode-panel">
          <div className="mode-panel__toolbar">
            <button className="mode-panel__back" onClick={handleReturnToMenu}>
              Back to Menu
            </button>
            <h2 className="mode-panel__title">Flashcard Mode</h2>
          </div>
          <FlashcardMode />
        </div>
      )}
      {mode === 'quick-session' && <QuickSession onBack={handleReturnToMenu} />}
      {mode === 'jokes' && <JokesMode onBack={handleReturnToMenu} />}
    </div>
  );
}

export default App;
