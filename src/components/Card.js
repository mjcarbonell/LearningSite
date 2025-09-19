import React from 'react';
import './Card.css';

function Card({ italian, english, image }) {
  return (
    <div className="card">
      {image && <img src={image} alt={italian} className="card-image" />}
      <p className="card-italian">{italian}</p>
      <p className="card-english">{english}</p>
    </div>
  );
}

export default Card;