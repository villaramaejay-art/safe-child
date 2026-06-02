import React, { useEffect, useState } from 'react';
import './App.css';

import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import ProfileSelector from './pages/ProfileSelector';
import ResponderCard from './components/ResponderCard';
import KidIcon from './components/KidIcon';
import {
  deleteCloudProfile,
  loadCloudProfiles,
  loadLocalProfiles,
  saveCloudProfile,
  saveLocalProfiles,
  syncLocalProfiles,
} from './data/profileRepository';

const EMPTY_PROFILE = {
  name: '',
  age: '4 yrs',
  bodyType: 'Boy',
  disability: 'Autism Spectrum',
  communication: 'Non-Verbal',
  mobility: 'Fully Mobile',
  behavioral: 'Prone to Meltdowns',
  calmingNotes: '',
  avoidNotes: '',
  allergies: '',
  guardianName: '',
  guardianPhone: '',
};

const getCloudErrorStatus = (error) => (
  error.message.includes('Anonymous sign-ins are disabled') ? 'setup-required' : 'offline'
);

export default function App() {
  const [appState, setAppState] = useState('onboarding');
  const [step, setStep] = useState(1);
  const [overlay, setOverlay] = useState(null);
  const [showResponderCard, setShowResponderCard] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draftProfile, setDraftProfile] = useState(EMPTY_PROFILE);
  const [cloudStatus, setCloudStatus] = useState(process.env.NODE_ENV === 'test' ? 'offline' : 'loading');

  useEffect(() => {
    const initializeProfiles = async () => {
      const localProfiles = loadLocalProfiles();
      if (localProfiles.length > 0) {
        setProfiles(localProfiles);
        setAppState('selector');
      }

      try {
        const cloudProfiles = await loadCloudProfiles();
        if (cloudProfiles === null) {
          return;
        }

        if (cloudProfiles.length === 0 && localProfiles.length > 0) {
          await syncLocalProfiles(localProfiles);
        } else if (cloudProfiles.length > 0) {
          setProfiles(cloudProfiles);
          saveLocalProfiles(cloudProfiles);
          setAppState('selector');
        }
        setCloudStatus('synced');
      } catch (error) {
        console.error('Supabase profile sync failed:', error.message);
        setCloudStatus(getCloudErrorStatus(error));
      }
    };

    initializeProfiles();
  }, []);

  const saveProfiles = (nextProfiles) => {
    setProfiles(nextProfiles);
    saveLocalProfiles(nextProfiles);
  };

  const resetDraft = () => {
    setDraftProfile(EMPTY_PROFILE);
    setEditingId(null);
    setStep(1);
  };

  const startNewProfile = () => {
    resetDraft();
    setAppState('onboarding');
  };

  const cancelOnboarding = () => {
    resetDraft();
    if (profiles.length > 0) setAppState('selector');
  };

  const handleInputChange = (field, value) => {
    setDraftProfile((current) => ({ ...current, [field]: value }));
  };

  const startEditProfile = (idToEdit) => {
    const profileToEdit = profiles.find((profile) => profile.id === idToEdit);
    if (!profileToEdit) return;
    setDraftProfile(profileToEdit);
    setEditingId(idToEdit);
    setStep(1);
    setAppState('onboarding');
  };

  const completeOnboarding = () => {
    const newProfile = { ...draftProfile, id: editingId || Date.now().toString() };
    const updatedProfiles = editingId
      ? profiles.map((profile) => (profile.id === editingId ? newProfile : profile))
      : [...profiles, newProfile];

    saveProfiles(updatedProfiles);
    saveCloudProfile(newProfile)
      .then(() => setCloudStatus('synced'))
      .catch((error) => {
        console.error('Supabase profile save failed:', error.message);
        setCloudStatus(getCloudErrorStatus(error));
      });
    setActiveProfileId(newProfile.id);
    resetDraft();
    setAppState('dashboard');
  };

  const deleteProfile = (idToRemove) => {
    const updatedProfiles = profiles.filter((profile) => profile.id !== idToRemove);
    saveProfiles(updatedProfiles);
    deleteCloudProfile(idToRemove)
      .then(() => setCloudStatus('synced'))
      .catch((error) => {
        console.error('Supabase profile delete failed:', error.message);
        setCloudStatus(getCloudErrorStatus(error));
      });
    if (activeProfileId === idToRemove) setActiveProfileId(null);
  };

  const speakMessage = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const currentProfile = profiles.find((profile) => profile.id === activeProfileId) || draftProfile;

  const triggerAction = (type, bodyPart = '') => {
    const childName = currentProfile.name || 'The child';
    if (type === 'call') {
      setShowResponderCard(false);
      setIsCalling(true);
      speakMessage(`Ready to call the guardian for ${childName}.`);
      return;
    }

    const actions = {
      pain: { message: `${childName} says: My ${bodyPart} hurts.`, tone: 'pain' },
      hurt: { message: `${childName} is hurt and needs help immediately.`, tone: 'hurt' },
      lost: { message: `${childName} is lost and needs help finding their guardian.`, tone: 'lost' },
    };
    const action = actions[type];
    if (!action) return;

    setOverlay(action);
    speakMessage(action.message);
    if (navigator.vibrate) navigator.vibrate([500, 200, 500]);
  };

  const closeOverlay = () => {
    const shouldShowCard = overlay?.tone === 'hurt' || overlay?.tone === 'lost';
    setOverlay(null);
    if (shouldShowCard) setShowResponderCard(true);
  };

  const closeCallScreen = () => {
    setIsCalling(false);
  };

  const callGuardian = () => {
    const phoneNumber = currentProfile.guardianPhone?.replace(/[^\d+*#]/g, '');
    if (!phoneNumber) return;
    window.location.href = `tel:${phoneNumber}`;
  };

  return (
    <main className="app-shell">
      {appState === 'selector' && (
        <ProfileSelector
          profiles={profiles}
          onSelect={(id) => {
            setActiveProfileId(id);
            setAppState('dashboard');
          }}
          onAdd={startNewProfile}
          onDelete={deleteProfile}
          onEdit={startEditProfile}
          cloudStatus={cloudStatus}
        />
      )}

      {appState === 'onboarding' && (
        <Onboarding
          step={step}
          setStep={setStep}
          profile={draftProfile}
          handleInputChange={handleInputChange}
          completeOnboarding={completeOnboarding}
          onCancel={cancelOnboarding}
          canCancel={profiles.length > 0}
          isEditing={Boolean(editingId)}
        />
      )}

      {appState === 'dashboard' && (
        <Dashboard
          profile={currentProfile}
          triggerAction={triggerAction}
          setShowResponderCard={setShowResponderCard}
          goBack={() => setAppState('selector')}
        />
      )}

      {overlay && !isCalling && (
        <section className={`alert-overlay alert-overlay--${overlay.tone}`} aria-live="assertive">
          <div className="alert-overlay__icon" aria-hidden="true">!</div>
          <p className="eyebrow">Please help</p>
          <h1>{overlay.message}</h1>
          <button className="button button--light" onClick={closeOverlay}><KidIcon name="check" size={20} /> I understand</button>
        </section>
      )}

      {isCalling && (
        <section className="call-screen" aria-live="polite">
          <div className="call-screen__content">
            <div className="call-avatar" aria-hidden="true">{(currentProfile.guardianName || 'G').charAt(0)}</div>
            <p className="call-status">Emergency contact</p>
            <h2>{currentProfile.guardianName || 'Guardian'}</h2>
            <p>{currentProfile.guardianPhone || 'Phone number unavailable'}</p>
          </div>
          <div className="call-screen__actions">
            <button className="start-call-button" onClick={callGuardian} disabled={!currentProfile.guardianPhone}>
              <KidIcon name="phone" size={20} /> Call guardian now
            </button>
            <button className="cancel-call-button" onClick={closeCallScreen}><KidIcon name="close" size={18} /> Cancel</button>
          </div>
        </section>
      )}

      <ResponderCard
        showResponderCard={showResponderCard}
        setShowResponderCard={setShowResponderCard}
        profile={currentProfile}
        triggerAction={triggerAction}
      />
    </main>
  );
}
