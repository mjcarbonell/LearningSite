import React, { useCallback, useEffect, useMemo, useState } from 'react';
import cardsData from '../data/cards';
import './FlashcardMode.css';

const TIMER_SECONDS = 3;
const INITIAL_STATS = {
  correct: 0,
  incorrect: 0,
  streak: 0,
  bestStreak: 0,
  totalTime: 0,
  fastestTime: null,
};

const LEVELS = [
  { id: 1, label: 'Warm-up', minCorrect: 0, minAccuracy: 0, options: 3 },
  { id: 2, label: 'Challenge', minCorrect: 4, minAccuracy: 0.65, options: 4 },
  { id: 3, label: 'Expert', minCorrect: 8, minAccuracy: 0.8, options: 5 },
  { id: 4, label: 'Mastery', minCorrect: 12, minAccuracy: 0.88, options: 6 },
];

const getLevelForProgress = (correct, incorrect) => {
  const total = correct + incorrect;
  if (total === 0) {
    return LEVELS[0];
  }

  const accuracy = correct / total;
  for (let i = LEVELS.length - 1; i >= 0; i -= 1) {
    const level = LEVELS[i];
    if (correct >= level.minCorrect && accuracy >= level.minAccuracy) {
      return level;
    }
  }

  return LEVELS[0];
};

const shuffle = (items) => {
  const clone = [...items];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
};

const formatMilliseconds = (value) => {
  if (value === null || value === undefined) {
    return '--';
  }
  return `${(value / 1000).toFixed(2)}s`;
};

function FlashcardMode() {
  const [sessionActive, setSessionActive] = useState(true);
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [level, setLevel] = useState(LEVELS[0]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [timerActive, setTimerActive] = useState(false);
  const [roundStartTime, setRoundStartTime] = useState(null);
  const [currentCard, setCurrentCard] = useState(null);
  const [options, setOptions] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [round, setRound] = useState(0);
  const [reviewLater, setReviewLater] = useState([]);
  const [mistakeCounts, setMistakeCounts] = useState({});
  const [cardStreaks, setCardStreaks] = useState({});
  const [masteredCards, setMasteredCards] = useState([]);

  const accuracy = useMemo(() => {
    const total = stats.correct + stats.incorrect;
    if (total === 0) {
      return 0;
    }
    return stats.correct / total;
  }, [stats.correct, stats.incorrect]);

  const optionCount = useMemo(() => {
    const desired = level.options;
    return Math.min(desired, cardsData.length);
  }, [level]);

  const fastLearnerBadge = useMemo(() => {
    if (stats.correct === 0 || stats.incorrect > 0) {
      return false;
    }
    if (!stats.fastestTime) {
      return false;
    }
    return stats.fastestTime <= TIMER_SECONDS * 1000;
  }, [stats.correct, stats.fastestTime, stats.incorrect]);

  const pickWeightedCard = useCallback(
    (excludeId) => {
      if (!cardsData.length) {
        return null;
      }

      let totalWeight = 0;
      const weights = cardsData.map((card) => {
        const mistakes = mistakeCounts[card.id] || 0;
        const inReview = reviewLater.includes(card.id) ? 2 : 0;
        const masteredPenalty = masteredCards.includes(card.id) ? -0.5 : 0;
        const base = 1;
        let weight = base + mistakes * 2 + inReview + masteredPenalty;
        if (card.id === excludeId && cardsData.length > 1) {
          weight *= 0.35;
        }
        weight = Math.max(0.25, weight);
        totalWeight += weight;
        return weight;
      });

      if (totalWeight === 0) {
        return cardsData[Math.floor(Math.random() * cardsData.length)];
      }

      let threshold = Math.random() * totalWeight;
      for (let i = 0; i < cardsData.length; i += 1) {
        threshold -= weights[i];
        if (threshold <= 0) {
          return cardsData[i];
        }
      }

      return cardsData[cardsData.length - 1];
    },
    [masteredCards, mistakeCounts, reviewLater],
  );

  const buildOptions = useCallback(
    (answer, count) => {
      if (!answer) {
        return [];
      }
      if (count <= 1) {
        return [answer];
      }
      const others = cardsData.filter((card) => card.id !== answer.id);
      const distractors = shuffle(others).slice(0, count - 1);
      return shuffle([answer, ...distractors]);
    },
    [],
  );

  const startNextRound = useCallback(() => {
    const nextCard = pickWeightedCard(currentCard ? currentCard.id : null);
    if (!nextCard) {
      return;
    }
    const nextOptions = buildOptions(nextCard, optionCount);
    setCurrentCard(nextCard);
    setOptions(nextOptions);
    setFeedback(null);
    setTimeLeft(TIMER_SECONDS);
    setTimerActive(true);
    setRoundStartTime(Date.now());

  }, [buildOptions, currentCard, optionCount, pickWeightedCard]);

  const updateProgression = useCallback(
    (nextStats) => {
      const nextLevel = getLevelForProgress(nextStats.correct, nextStats.incorrect);
      setLevel(nextLevel);
    },
    [],
  );

  const registerMastery = useCallback(
    (cardId, streakForCard, mistakesForCard) => {
      if (streakForCard >= 3 && mistakesForCard === 0 && !masteredCards.includes(cardId)) {
        setMasteredCards((prev) => [...prev, cardId]);
      }
    },
    [masteredCards],
  );

  const handleAdvance = useCallback(() => {
    if (!sessionActive || summaryVisible) {
      return;
    }
    startNextRound();
  }, [sessionActive, startNextRound, summaryVisible]);

  const handleTimeout = useCallback(() => {
    if (!currentCard || !sessionActive) {
      return;
    }

    setTimerActive(false);
    setFeedback({ status: 'timeout', targetId: null, correctId: currentCard.id });

    setStats((prev) => {
      const next = {
        ...prev,
        incorrect: prev.incorrect + 1,
        streak: 0,
      };
      updateProgression(next);
      return next;
    });

    setMistakeCounts((prev) => ({
      ...prev,
      [currentCard.id]: (prev[currentCard.id] || 0) + 1,
    }));

    setCardStreaks((prev) => ({
      ...prev,
      [currentCard.id]: 0,
    }));

    setReviewLater((prev) => (prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]));

    setRound((prev) => prev + 1);
  }, [currentCard, sessionActive, updateProgression]);

  const resolveRound = useCallback(
    (status, droppedId) => {
      if (!currentCard || !sessionActive || feedback) {
        return;
      }

      const elapsed = roundStartTime ? Date.now() - roundStartTime : 0;
      const wasCorrect = status === 'correct';
      const previousMistakes = mistakeCounts[currentCard.id] || 0;
      const updatedMistakes = wasCorrect
        ? Math.max(0, previousMistakes - 1)
        : previousMistakes + 1;

      setTimerActive(false);
      setFeedback({
        status,
        targetId: droppedId ?? null,
        correctId: currentCard.id,
      });

      setStats((prev) => {
        if (wasCorrect) {
          const totalTime = prev.totalTime + elapsed;
          const fastestTime = prev.fastestTime === null ? elapsed : Math.min(prev.fastestTime, elapsed);
          const next = {
            ...prev,
            correct: prev.correct + 1,
            streak: prev.streak + 1,
            bestStreak: Math.max(prev.bestStreak, prev.streak + 1),
            totalTime,
            fastestTime,
          };
          updateProgression(next);
          return next;
        }

        const next = {
          ...prev,
          incorrect: prev.incorrect + 1,
          streak: 0,
        };
        updateProgression(next);
        return next;
      });

      setMistakeCounts((prev) => ({
        ...prev,
        [currentCard.id]: updatedMistakes,
      }));

      setCardStreaks((prev) => {
        const streakForCard = wasCorrect ? (prev[currentCard.id] || 0) + 1 : 0;
        const next = {
          ...prev,
          [currentCard.id]: streakForCard,
        };
        if (wasCorrect) {
          registerMastery(currentCard.id, streakForCard, updatedMistakes);
        }
        return next;
      });

      setReviewLater((prev) => {
        if (wasCorrect) {
          return prev.filter((id) => id !== currentCard.id);
        }
        return prev.includes(currentCard.id) ? prev : [...prev, currentCard.id];
      });

      setRound((prev) => prev + 1);
    },
    [currentCard, feedback, mistakeCounts, registerMastery, roundStartTime, sessionActive, updateProgression],
  );

  const handleDrop = useCallback(
    (event, optionId) => {
      event.preventDefault();
      if (!currentCard || !sessionActive || feedback) {
        return;
      }
      const draggedId = event.dataTransfer.getData('text/plain');
      const draggedAsNumber = Number(draggedId);
      if (!draggedId || Number.isNaN(draggedAsNumber)) {
        return;
      }
      if (draggedAsNumber === currentCard.id && optionId === currentCard.id) {
        resolveRound('correct', optionId);
      } else {
        resolveRound('incorrect', optionId);
      }
    },
    [currentCard, feedback, resolveRound, sessionActive],
  );

  const handleDragStart = useCallback(
    (event) => {
      if (!currentCard || !sessionActive || feedback) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.setData('text/plain', String(currentCard.id));
    },
    [currentCard, feedback, sessionActive],
  );

  const endSession = useCallback(() => {
    setSessionActive(false);
    setTimerActive(false);
    setSummaryVisible(true);
  }, []);

  const restartSession = useCallback(() => {
    setSessionActive(true);
    setSummaryVisible(false);
    setStats(INITIAL_STATS);
    setLevel(LEVELS[0]);
    setTimeLeft(TIMER_SECONDS);
    setTimerActive(false);
    setRoundStartTime(null);
    setCurrentCard(null);
    setOptions([]);
    setFeedback(null);
    setRound(0);
    setReviewLater([]);
    setMistakeCounts({});
    setCardStreaks({});
    setMasteredCards([]);
  }, []);

  useEffect(() => {
    if (sessionActive && !summaryVisible && !currentCard) {
      startNextRound();
    }
  }, [currentCard, sessionActive, startNextRound, summaryVisible]);

  useEffect(() => {
    if (!timerActive || !sessionActive || summaryVisible) {
      return undefined;
    }

    const startedAt = Date.now();
    setTimeLeft(TIMER_SECONDS);

    const tick = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, TIMER_SECONDS * 1000 - elapsed);
      setTimeLeft(remaining / 1000);
      if (remaining <= 0) {
        clearInterval(tick);
        handleTimeout();
      }
    }, 100);

    return () => clearInterval(tick);
  }, [handleTimeout, sessionActive, summaryVisible, timerActive]);

  useEffect(() => {
    if (!sessionActive || summaryVisible || !feedback) {
      return undefined;
    }

    const timeout = setTimeout(() => {
      setFeedback(null);
      handleAdvance();
    }, 900);

    return () => clearTimeout(timeout);
  }, [feedback, handleAdvance, sessionActive, summaryVisible]);

  const formatAccuracy = `${Math.round(accuracy * 100)}%`;
  const averageSpeed = stats.correct > 0 ? `${(stats.totalTime / stats.correct / 1000).toFixed(2)}s` : '--';

  return (
    <div className="flashcard-mode">
      <div className="flashcard-mode__status-bar">
        <div className="flashcard-mode__timer">Timer: {timeLeft.toFixed(1)}s</div>
        <div className="flashcard-mode__score">
          <span>Score: {stats.correct}</span>
          <span>Streak: {stats.streak}</span>
        </div>
        <div className="flashcard-mode__level">
          <span>{level.label}</span>
          <span>{optionCount} choices</span>
        </div>
      </div>

      <div className="flashcard-mode__prompt">
        <p>Drag the word to its matching picture</p>
        <div
          className="flashcard-mode__prompt-word"
          draggable={sessionActive && !summaryVisible && !feedback && Boolean(currentCard)}
          onDragStart={handleDragStart}
        >
          {currentCard ? currentCard.italian : 'Loading...'}
        </div>
      </div>

      <div className={`flashcard-mode__options flashcard-mode__options--${optionCount}`}>
        {options.map((option) => {
          let stateClass = '';
          if (feedback) {
            if (feedback.status === 'correct' && feedback.correctId === option.id) {
              stateClass = 'is-correct';
            } else if (feedback.status === 'incorrect') {
              if (feedback.targetId === option.id) {
                stateClass = 'is-incorrect';
              } else if (feedback.correctId === option.id) {
                stateClass = 'is-correct';
              }
            } else if (feedback.status === 'timeout' && feedback.correctId === option.id) {
              stateClass = 'is-timeout';
            }
          }

          return (
            <div
              key={option.id}
              className={`flashcard-mode__option ${stateClass}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => handleDrop(event, option.id)}
            >
              <img src={option.image} alt={option.italian} />
            </div>
          );
        })}
      </div>

      <div className="flashcard-mode__footer">
        <button type="button" className="flashcard-mode__end" onClick={endSession}>
          End Session
        </button>
        <div className="flashcard-mode__insights">
          <span>Accuracy: {formatAccuracy}</span>
          <span>Avg Speed: {averageSpeed}</span>
          <span>Best Streak: {stats.bestStreak}</span>
        </div>
      </div>

      {summaryVisible && (
        <div className="flashcard-mode__summary">
          <div className="flashcard-mode__summary-card">
            <h3>Session Summary</h3>
            <ul>
              <li>Total Rounds: {round}</li>
              <li>Correct: {stats.correct}</li>
              <li>Incorrect: {stats.incorrect}</li>
              <li>Accuracy: {formatAccuracy}</li>
              <li>Fastest Match: {formatMilliseconds(stats.fastestTime)}</li>
              <li>Cards Mastered: {masteredCards.length}</li>
            </ul>
            <div className="flashcard-mode__summary-badges">
              <span>Badges:</span>
              {fastLearnerBadge ? (
                <span className="flashcard-mode__badge">Fast Learner</span>
              ) : (
                <span className="flashcard-mode__badge flashcard-mode__badge--locked">Fast Learner</span>
              )}
            </div>
            <div className="flashcard-mode__summary-review">
              <h4>Review Later</h4>
              {reviewLater.length === 0 ? (
                <p>No cards pending review.</p>
              ) : (
                <ul>
                  {reviewLater.map((cardId) => {
                    const target = cardsData.find((card) => card.id === cardId);
                    return (
                      <li key={cardId}>{target ? target.italian : `Card ${cardId}`}</li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div className="flashcard-mode__summary-actions">
              <button type="button" onClick={restartSession}>Restart Session</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FlashcardMode;




