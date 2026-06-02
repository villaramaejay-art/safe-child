import React, { useState } from 'react';
import KidIcon from '../components/KidIcon';
import { BODY_PARTS_LEFT, BODY_PARTS_RIGHT } from '../data/constants';
import boyFrontImg from '../assets/boy_front.jpg';
import boyBackImg from '../assets/boy_back.jpg';
import girlFrontImg from '../assets/girl_front.jpg';
import girlBackImg from '../assets/girl_back.jpg';

const hitboxes = {
  front: [
    ['Head', 'hitbox hitbox--head'], ['Eye', 'hitbox hitbox--eye-left'],
    ['Eye', 'hitbox hitbox--eye-right'], ['Ear', 'hitbox hitbox--ear-left'],
    ['Ear', 'hitbox hitbox--ear-right'], ['Chest', 'hitbox hitbox--chest'],
    ['Stomach', 'hitbox hitbox--stomach'], ['Arm', 'hitbox hitbox--arm-left'],
    ['Arm', 'hitbox hitbox--arm-right'], ['Hand', 'hitbox hitbox--hand-left'],
    ['Hand', 'hitbox hitbox--hand-right'], ['Leg', 'hitbox hitbox--leg-left'],
    ['Leg', 'hitbox hitbox--leg-right'], ['Knee', 'hitbox hitbox--knee-left'],
    ['Knee', 'hitbox hitbox--knee-right'], ['Toe', 'hitbox hitbox--toe-left'],
    ['Toe', 'hitbox hitbox--toe-right'],
  ],
  back: [
    ['Back of head', 'hitbox hitbox--head'], ['Back', 'hitbox hitbox--back'],
    ['Arm', 'hitbox hitbox--arm-left'], ['Arm', 'hitbox hitbox--arm-right'],
    ['Hand', 'hitbox hitbox--hand-left'], ['Hand', 'hitbox hitbox--hand-right'],
    ['Leg', 'hitbox hitbox--leg-left'], ['Leg', 'hitbox hitbox--leg-right'],
    ['Knee', 'hitbox hitbox--knee-left'], ['Knee', 'hitbox hitbox--knee-right'],
    ['Toe', 'hitbox hitbox--toe-left'], ['Toe', 'hitbox hitbox--toe-right'],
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

const copy = {
  en: {
    greeting: 'Hello,',
    id: 'My ID',
    prompt: 'Where does it hurt?',
    promptHelp: 'Tap the picture or a body part.',
    show: 'Show',
    front: 'front',
    back: 'back',
    cardsTitle: 'I want to say...',
    help: 'I need help',
    hurt: "I'm hurt",
    lost: "I'm lost",
    call: 'Call home',
  },
  tl: {
    greeting: 'Kamusta,',
    id: 'Aking ID',
    prompt: 'Saan masakit?',
    promptHelp: 'Pindutin ang larawan o bahagi ng katawan.',
    show: 'Ipakita ang',
    front: 'harap',
    back: 'likod',
    cardsTitle: 'Gusto kong sabihin...',
    help: 'Kailangan ko ng tulong',
    hurt: 'Nasaktan ako',
    lost: 'Nawawala ako',
    call: 'Tawagan ang bahay',
  },
};

const communicationCards = [
  { icon: 'scared', label: { en: "I'm scared", tl: 'Natatakot ako' }, en: 'I am scared. Please stay calm and help me.', tl: 'Natatakot ako. Dahan-dahan lang at tulungan mo ako.' },
  { icon: 'water', label: { en: 'Water please', tl: 'Tubig po' }, en: 'I need water, please.', tl: 'Kailangan ko po ng tubig.' },
  { icon: 'quiet', label: { en: 'Quiet place', tl: 'Tahimik na lugar' }, en: 'I need a quiet place, please.', tl: 'Kailangan ko po ng tahimik na lugar.' },
  { icon: 'chat', label: { en: "I can't speak", tl: 'Hindi ako makapagsalita' }, en: 'I cannot speak. Please use simple words and give me time.', tl: 'Hindi ako makapagsalita. Gumamit ng simpleng salita at bigyan ako ng oras.' },
  { icon: 'phone', label: { en: 'Call guardian', tl: 'Tawagan guardian' }, en: 'Please call my guardian.', tl: 'Pakiusap, tawagan ang guardian ko.' },
];

export default function Dashboard({ profile, triggerAction, setShowResponderCard, goBack, preferences, updatePreference }) {
  const [viewMode, setViewMode] = useState('front');
  const text = copy[preferences.language];
  const images = profile.bodyType === 'Girl'
    ? { front: girlFrontImg, back: girlBackImg }
    : { front: boyFrontImg, back: boyBackImg };

  return (
    <section className="dashboard">
      <header className="dashboard-header">
        <button className="round-icon-button" onClick={goBack} aria-label="Back to profiles"><KidIcon name="back" size={21} /></button>
        <div className="dashboard-child">
          <span className="dashboard-child__hello">{text.greeting}</span>
          <h1>{profile.name}!</h1>
        </div>
        <button className="id-button" onClick={() => setShowResponderCard(true)}><KidIcon name="info" size={17} /> {text.id}</button>
      </header>

      <div className="accessibility-bar" aria-label="Accessibility controls">
        <button className={preferences.voiceEnabled ? 'is-active' : ''} onClick={() => updatePreference('voiceEnabled', !preferences.voiceEnabled)} aria-pressed={preferences.voiceEnabled} title="Voice assistance"><KidIcon name={preferences.voiceEnabled ? 'speaker' : 'speakerOff'} size={17} /></button>
        <button className={preferences.largeText ? 'is-active' : ''} onClick={() => updatePreference('largeText', !preferences.largeText)} aria-pressed={preferences.largeText} title="Large text"><KidIcon name="textSize" size={17} /></button>
        <button className={preferences.highContrast ? 'is-active' : ''} onClick={() => updatePreference('highContrast', !preferences.highContrast)} aria-pressed={preferences.highContrast} title="High contrast"><KidIcon name="contrast" size={17} /></button>
        <button className={preferences.reducedMotion ? 'is-active' : ''} onClick={() => updatePreference('reducedMotion', !preferences.reducedMotion)} aria-pressed={preferences.reducedMotion} title="Reduce motion">Aa</button>
        <button className="language-button" onClick={() => updatePreference('language', preferences.language === 'en' ? 'tl' : 'en')} title="Change language">{preferences.language === 'en' ? 'EN' : 'TL'}</button>
      </div>

      <div className="dashboard-prompt">
        <div className="prompt-icon"><KidIcon name="heart" size={24} /></div>
        <div>
          <h2>{text.prompt}</h2>
          <p>{text.promptHelp}</p>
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
              <button className={className} key={`${part}-${index}`} onClick={() => triggerAction('pain', part)} aria-label={`Select ${part}`} />
            ))}
          </div>
          <button className="rotate-button" onClick={() => setViewMode(viewMode === 'front' ? 'back' : 'front')}>
            <KidIcon name="rotate" size={16} /> {text.show} {viewMode === 'front' ? text.back : text.front}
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

      <section className="communication-panel">
        <p><KidIcon name="chat" size={15} /> {text.cardsTitle}</p>
        <div className="communication-grid">
          {communicationCards.map((card) => (
            <button key={card.en} className="communication-button" onClick={() => triggerAction('communication', card)}>
              <span><KidIcon name={card.icon} size={21} /></span><strong>{card.label[preferences.language]}</strong>
            </button>
          ))}
        </div>
      </section>

      <footer className="emergency-panel">
        <p><KidIcon name="star" size={14} /> {text.help}</p>
        <div className="emergency-grid">
          <button className="emergency-button emergency-button--hurt" onClick={() => triggerAction('hurt')}>
            <span><KidIcon name="sad" size={24} /></span><strong>{text.hurt}</strong>
          </button>
          <button className="emergency-button emergency-button--lost" onClick={() => triggerAction('lost')}>
            <span><KidIcon name="location" size={24} /></span><strong>{text.lost}</strong>
          </button>
          <button className="emergency-button emergency-button--call" onClick={() => triggerAction('call')}>
            <span><KidIcon name="phone" size={24} /></span><strong>{text.call}</strong>
          </button>
        </div>
      </footer>
    </section>
  );
}
