import React from 'react';
import './SpeechBubble.css';

function SpeechBubble({ text }) {
  return (
    <div className="speech-bubble">
      {text}
    </div>
  );
}

export default SpeechBubble;