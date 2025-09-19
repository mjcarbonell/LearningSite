import React from 'react';
import Card from './Card';
import cardsData from '../data/cards';
import './CardStack.css';

function CardStack() {
  return (
    <div className="card-stack">
      {cardsData.map(card => (
        <Card
          key={card.id}
          italian={card.italian}
          english={card.english}
          image={card.image}
        />
      ))}
    </div>
  );
}

export default CardStack;