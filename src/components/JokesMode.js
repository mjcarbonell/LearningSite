import React, { useCallback, useEffect, useMemo, useState } from 'react';
import jokePacks from '../data/jokes';
import './JokesMode.css';

const BASE_POINTS = 10;
const SPEED_BONUS_THRESHOLD = 10;
const SPEED_BONUS_POINTS = 5;

const normalizeAnswer = (value) => {
  if (!value) {
    return '';
  }
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const drawRandomJoke = (packId, excludeId) => {
  if (!packId) {
    return null;
  }
  const pack = jokePacks.find((candidate) => candidate.id === packId);
  if (!pack || pack.jokes.length === 0) {
    return null;
  }

  let pool = pack.jokes;
  if (excludeId && pack.jokes.length > 1) {
    pool = pack.jokes.filter((entry) => entry.id !== excludeId);
  }

  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
};

const DEFAULT_PACK_ID = jokePacks[0]?.id ?? null;

function JokesMode({ onBack }) {
  const [activePackId, setActivePackId] = useState(DEFAULT_PACK_ID);
  const [currentJoke, setCurrentJoke] = useState(() => drawRandomJoke(DEFAULT_PACK_ID));
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [timerActive, setTimerActive] = useState(true);
  const [roundStart, setRoundStart] = useState(() => Date.now());
  const [elapsedMs, setElapsedMs] = useState(0);
  const [stats, setStats] = useState({
    correct: 0,
    incorrect: 0,
    streak: 0,
    bestStreak: 0,
    points: 0,
    totalTime: 0,
    bestTime: null,
  });

  const attempts = stats.correct + stats.incorrect;
  const accuracy = useMemo(() => {
    if (attempts === 0) {
      return 0;
    }
    return Math.round((stats.correct / attempts) * 100);
  }, [attempts, stats.correct]);

  const averageTime = useMemo(() => {
    if (stats.correct === 0) {
      return '--';
    }
    return `${(stats.totalTime / stats.correct).toFixed(1)}s`;
  }, [stats.correct, stats.totalTime]);

  const speakItalian = useCallback((text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'it-IT';
    const voices = window.speechSynthesis.getVoices();
    const italianVoice = voices.find((voice) => voice.lang && voice.lang.startsWith('it'));
    if (italianVoice) {
      utterance.voice = italianVoice;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const initializeRound = useCallback((joke) => {
    setCurrentJoke(joke);
    setUserAnswer('');
    setFeedback(null);
    setShowHint(false);
    const now = Date.now();
    setRoundStart(now);
    setElapsedMs(0);
    setTimerActive(true);
  }, []);

  useEffect(() => {
    if (timerActive) {
      const interval = setInterval(() => {
        setElapsedMs(Date.now() - roundStart);
      }, 100);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [timerActive, roundStart]);

  useEffect(() => {
    if (!currentJoke && activePackId) {
      const fallback = drawRandomJoke(activePackId);
      if (fallback) {
        initializeRound(fallback);
      }
    }
  }, [activePackId, currentJoke, initializeRound]);

  useEffect(() => {
    setTimerActive(true);
  }, [currentJoke]);

  const unlockedPackIds = useMemo(
    () => jokePacks.filter((pack) => stats.points >= pack.unlockedBy).map((pack) => pack.id),
    [stats.points],
  );

  const nextUnlock = useMemo(() => {
    const lockedPacks = jokePacks.filter((pack) => stats.points < pack.unlockedBy);
    if (lockedPacks.length === 0) {
      return null;
    }
    return lockedPacks.slice().sort((a, b) => a.unlockedBy - b.unlockedBy)[0];
  }, [stats.points]);

  const elapsedSeconds = elapsedMs / 1000;
  const bonusReady = elapsedSeconds <= SPEED_BONUS_THRESHOLD;

  const handlePackSelect = (packId) => {
    if (packId === activePackId) {
      return;
    }
    const unlocked = unlockedPackIds.includes(packId);
    if (!unlocked) {
      return;
    }
    setActivePackId(packId);
    const nextJoke = drawRandomJoke(packId);
    initializeRound(nextJoke);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!currentJoke || !timerActive) {
      return;
    }

    const elapsed = (Date.now() - roundStart) / 1000;
    const expected = normalizeAnswer(currentJoke.punchline.it);
    const submitted = normalizeAnswer(userAnswer);
    const isCorrect = submitted && submitted === expected;

    setTimerActive(false);

    if (isCorrect) {
      const bonus = elapsed <= SPEED_BONUS_THRESHOLD ? SPEED_BONUS_POINTS : 0;
      const earned = BASE_POINTS + bonus;
      setStats((previous) => {
        const streak = previous.streak + 1;
        const correct = previous.correct + 1;
        const totalTime = previous.totalTime + elapsed;
        const bestTime = previous.bestTime === null ? elapsed : Math.min(previous.bestTime, elapsed);
        return {
          ...previous,
          correct,
          streak,
          bestStreak: Math.max(previous.bestStreak, streak),
          points: previous.points + earned,
          totalTime,
          bestTime,
        };
      });
      setFeedback({
        status: 'correct',
        elapsed,
        points: BASE_POINTS,
        bonus,
        message: bonus > 0 ? 'Nice! Speed bonus applied.' : 'Nice! Nailed the timing.',
      });
      speakItalian(currentJoke.punchline.it);
    } else {
      setStats((previous) => ({
        ...previous,
        incorrect: previous.incorrect + 1,
        streak: 0,
      }));
      setFeedback({
        status: 'incorrect',
        elapsed,
        correctAnswer: currentJoke.punchline.it,
        message: submitted ? 'So close! Try the next one.' : 'We need the full punchline. Try again!',
      });
    }
  };

  const handleNextJoke = () => {
    const next = drawRandomJoke(activePackId, currentJoke?.id);
    initializeRound(next ?? currentJoke);
  };

  const handleTryAgain = () => {
    initializeRound(currentJoke);
  };

  const toggleHint = () => {
    setShowHint((previous) => !previous);
  };

  const hintValue = useMemo(() => {
    if (!currentJoke) {
      return '';
    }
    return currentJoke.punchline.it
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase())
      .join(' ');
  }, [currentJoke]);

  if (!currentJoke) {
    return (
      <div className="jokes-mode">
        <div className="jokes-mode__toolbar">
          <button className="jokes-mode__back" onClick={onBack}>
            Back to Menu
          </button>
        </div>
        <div className="jokes-mode__empty">No jokes available.</div>
      </div>
    );
  }

  return (
    <div className="jokes-mode">
      <div className="jokes-mode__toolbar">
        <button className="jokes-mode__back" onClick={onBack}>
          Back to Menu
        </button>
        <div className="jokes-mode__stats">
          <span>Points: {stats.points}</span>
          <span>Accuracy: {accuracy}%</span>
          <span>Streak: {stats.streak}</span>
          <span>Best: {stats.bestTime ? `${stats.bestTime.toFixed(1)}s` : '--'}</span>
        </div>
      </div>

      <div className="jokes-mode__packs">
        {jokePacks.map((pack) => {
          const unlocked = unlockedPackIds.includes(pack.id);
          return (
            <button
              key={pack.id}
              type="button"
              className={`jokes-mode__pack ${pack.id === activePackId ? 'is-active' : ''} ${
                unlocked ? '' : 'is-locked'
              }`}
              onClick={() => handlePackSelect(pack.id)}
              disabled={!unlocked}
            >
              <span className="jokes-mode__pack-name">{pack.name}</span>
              <span className="jokes-mode__pack-progress">
                {unlocked ? 'Unlocked' : `Unlock at ${pack.unlockedBy} pts`}
              </span>
            </button>
          );
        })}
      </div>

      {nextUnlock && (
        <div className="jokes-mode__unlock-hint">
          Earn {nextUnlock.unlockedBy - stats.points} more points to unlock {nextUnlock.name}.
        </div>
      )}

      <div
        className={`jokes-mode__card ${feedback?.status === 'correct' ? 'is-correct' : ''} ${
          feedback?.status === 'incorrect' ? 'is-incorrect' : ''
        }`}
      >
        <div className="jokes-mode__setup">
          <p className="jokes-mode__setup-line">🇮🇹 {currentJoke.setup.it}</p>
          <p className="jokes-mode__setup-line">🇬🇧 {currentJoke.setup.en}</p>
        </div>

        <div className="jokes-mode__punchline-en">“{currentJoke.punchline.en}”</div>

        <form className="jokes-mode__form" onSubmit={handleSubmit}>
          <label className="jokes-mode__label" htmlFor="joke-answer">
            Type the punchline in Italian
          </label>
          <input
            id="joke-answer"
            className="jokes-mode__input"
            type="text"
            value={userAnswer}
            onChange={(event) => setUserAnswer(event.target.value)}
            placeholder="Type the punchline here..."
            autoComplete="off"
            disabled={Boolean(feedback)}
          />
          <div className="jokes-mode__meta">
            <span className={`jokes-mode__timer ${bonusReady ? 'is-bonus' : ''}`}>
              Time: {elapsedSeconds.toFixed(1)}s
            </span>
            <button
              type="button"
              className="jokes-mode__hint"
              onClick={toggleHint}
              disabled={Boolean(feedback)}
            >
              {showHint ? 'Hide hint' : 'Show hint'}
            </button>
          </div>
          {showHint && <div className="jokes-mode__hint-text">Hint: {hintValue}</div>}
          <button type="submit" className="jokes-mode__submit" disabled={Boolean(feedback)}>
            Submit punchline
          </button>
        </form>

        {feedback && (
          <div className={`jokes-mode__feedback jokes-mode__feedback--${feedback.status}`}>
            <div className="jokes-mode__feedback-message">{feedback.message}</div>
            <div className="jokes-mode__feedback-time">Time: {feedback.elapsed.toFixed(1)}s</div>
            {feedback.status === 'correct' && (
              <div className="jokes-mode__feedback-points">
                +{feedback.points}
                {feedback.bonus > 0 && (
                  <span className="jokes-mode__feedback-bonus"> +{feedback.bonus} bonus</span>
                )}
              </div>
            )}
            {feedback.status === 'incorrect' && (
              <div className="jokes-mode__feedback-answer">
                Correct answer: <mark>{feedback.correctAnswer}</mark>
              </div>
            )}
            <div className="jokes-mode__actions">
              {feedback.status === 'incorrect' && (
                <button type="button" className="jokes-mode__action" onClick={handleTryAgain}>Try again</button>
              )}
              <button type="button" className="jokes-mode__action" onClick={handleNextJoke}>
                Next joke
              </button>
            </div>
          </div>
        )}
      </div>

      <aside className="jokes-mode__sidebar">
        <div className="jokes-mode__summary">
          <h3>Stats</h3>
          <ul>
            <li>Correct: {stats.correct}</li>
            <li>Incorrect: {stats.incorrect}</li>
            <li>Accuracy: {accuracy}%</li>
            <li>Average time: {averageTime}</li>
            <li>Best streak: {stats.bestStreak}</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

export default JokesMode;




