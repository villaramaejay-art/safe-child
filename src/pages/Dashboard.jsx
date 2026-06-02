import React, { useEffect, useRef, useState } from 'react';
import KidIcon from '../components/KidIcon';
import { BODY_PARTS_LEFT, BODY_PARTS_RIGHT } from '../data/constants';
import boyFrontImg from '../assets/boy_front.jpg';
import boyBackImg from '../assets/boy_back.jpg';
import girlFrontImg from '../assets/girl_front.jpg';
import girlBackImg from '../assets/girl_back.jpg';

const hitboxes = {
  front: [
    ['Head', 'hitbox hitbox--head'], ['Chest', 'hitbox hitbox--chest'],
    ['Stomach', 'hitbox hitbox--stomach'], ['Arm', 'hitbox hitbox--arm-left'],
    ['Arm', 'hitbox hitbox--arm-right'], ['Leg', 'hitbox hitbox--legs'],
  ],
  back: [
    ['Back of head', 'hitbox hitbox--head'], ['Back', 'hitbox hitbox--back'],
    ['Arm', 'hitbox hitbox--arm-left'], ['Arm', 'hitbox hitbox--arm-right'],
    ['Leg', 'hitbox hitbox--legs'],
  ],
};

const colors = ['pink', 'blue', 'yellow', 'purple', 'green'];
const bodyPartIcons = {
  Head: 'head',
  Chest: 'chest',
  Stomach: 'tummy',
  Arm: 'arm',
  Hand: 'hand',
  Leg: 'leg',
  Eye: 'eye',
  Ear: 'ear',
  Knee: 'knee',
  Toe: 'toe',
  Back: 'backBody',
};

export default function Dashboard({ profile, triggerAction, setShowResponderCard, goBack }) {
  const [viewMode, setViewMode] = useState('front');
  const [selectedSpot, setSelectedSpot] = useState(null);
  const bodyTapTimer = useRef(null);
  const images = profile.bodyType === 'Girl'
    ? { front: girlFrontImg, back: girlBackImg }
    : { front: boyFrontImg, back: boyBackImg };

  useEffect(() => () => clearTimeout(bodyTapTimer.current), []);

  const selectBodyPart = (part, spotId) => {
    clearTimeout(bodyTapTimer.current);
    setSelectedSpot({ id: spotId, part });
    bodyTapTimer.current = setTimeout(() => triggerAction('pain', part), 320);
  };

  const toggleView = () => {
    clearTimeout(bodyTapTimer.current);
    setSelectedSpot(null);
    setViewMode(viewMode === 'front' ? 'back' : 'front');
  };

  return (
    <section className="dashboard">
      <header className="dashboard-header">
        <button className="round-icon-button" onClick={goBack} aria-label="Back to profiles"><KidIcon name="back" size={21} /></button>
        <div className="dashboard-child">
          <span className="dashboard-child__hello">Hello,</span>
          <h1>{profile.name}!</h1>
        </div>
        <button className="id-button" onClick={() => setShowResponderCard(true)}><KidIcon name="info" size={17} /> My ID</button>
      </header>

      <div className="dashboard-prompt">
        <div className="prompt-icon"><KidIcon name="heart" size={24} /></div>
        <div>
          <h2>Where does it hurt?</h2>
          <p>Tap the picture or a body part.</p>
        </div>
      </div>

      <div className="body-picker">
        <div className="body-part-list body-part-list--left">
          {BODY_PARTS_LEFT.map((part, index) => (
            <button className={`body-choice body-choice--${colors[index]}`} key={part} onClick={() => triggerAction('pain', part)}>
              <span><KidIcon name={bodyPartIcons[part]} size={19} /></span><strong>{part}</strong>
            </button>
          ))}
        </div>

        <div className="body-stage">
          <span className="stage-star stage-star--one"><KidIcon name="star" size={14} /></span>
          <span className="stage-star stage-star--two"><KidIcon name="star" size={12} /></span>
          <div className="body-figure">
            <img src={images[viewMode]} alt={`${profile.bodyType} ${viewMode} body view`} />
            {hitboxes[viewMode].map(([part, className], index) => (
              <button
                className={`${className}${selectedSpot?.id === `${part}-${index}` ? ' hitbox--selected' : ''}`}
                key={`${part}-${index}`}
                onClick={() => selectBodyPart(part, `${part}-${index}`)}
                aria-label={`Tap ${part}`}
                aria-pressed={selectedSpot?.id === `${part}-${index}`}
              >
                <span className="hitbox__marker"><KidIcon name="target" size={18} /></span>
              </button>
            ))}
          </div>
          <div className={`body-selection${selectedSpot ? ' body-selection--visible' : ''}`} aria-live="polite">
            {selectedSpot ? `${selectedSpot.part} selected` : 'Tap a spot'}
          </div>
          <button className="rotate-button" onClick={toggleView}>
            <KidIcon name="rotate" size={16} /> Show {viewMode === 'front' ? 'back' : 'front'}
          </button>
        </div>

        <div className="body-part-list body-part-list--right">
          {BODY_PARTS_RIGHT.map((part, index) => (
            <button className={`body-choice body-choice--${colors[(index + 2) % colors.length]}`} key={part} onClick={() => triggerAction('pain', part)}>
              <span><KidIcon name={bodyPartIcons[part]} size={19} /></span><strong>{part}</strong>
            </button>
          ))}
        </div>
      </div>

      <footer className="emergency-panel">
        <p><KidIcon name="star" size={14} /> I need help</p>
        <div className="emergency-grid">
          <button className="emergency-button emergency-button--hurt" onClick={() => triggerAction('hurt')}>
            <span><KidIcon name="sad" size={24} /></span><strong>I'm hurt</strong>
          </button>
          <button className="emergency-button emergency-button--lost" onClick={() => triggerAction('lost')}>
            <span><KidIcon name="location" size={24} /></span><strong>I'm lost</strong>
          </button>
          <button className="emergency-button emergency-button--call" onClick={() => triggerAction('call')}>
            <span><KidIcon name="phone" size={24} /></span><strong>Call home</strong>
          </button>
        </div>
      </footer>
    </section>
  );
}
