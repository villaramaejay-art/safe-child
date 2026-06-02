import React, { useEffect, useState } from 'react';
import './App.css';

import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import ProfileSelector from './pages/ProfileSelector';
import ResponderCard from './components/ResponderCard';
import KidIcon from './components/KidIcon';
import PrivacySettings from './components/PrivacySettings';
import { hasDevicePin, verifyDevicePin } from './data/deviceSecurity';
import { getBodyPartIcon } from './data/bodyPartIcons';
import {
  deleteAllCloudProfiles,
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
  secondaryGuardianName: '',
  secondaryGuardianPhone: '',
  emergencyPhone: '',
  photoData: '',
  photoPath: '',
  consentAccepted: false,
};

const DEFAULT_PREFERENCES = {
  language: 'en',
  voiceEnabled: true,
  largeText: false,
  highContrast: false,
  reducedMotion: false,
};

const loadPreferences = () => {
  try {
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(localStorage.getItem('safechild_preferences') || '{}') };
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

const getCloudErrorStatus = (error) => (
  error.message.includes('Anonymous sign-ins are disabled') ? 'setup-required' : 'offline'
);

export default function App() {
  const [appState, setAppState] = useState('onboarding');
  const [step, setStep] = useState(1);
  const [overlay, setOverlay] = useState(null);
  const [showResponderCard, setShowResponderCard] = useState(false);
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [isLocked, setIsLocked] = useState(hasDevicePin());
  const [unlockPin, setUnlockPin] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draftProfile, setDraftProfile] = useState(EMPTY_PROFILE);
  const [cloudStatus, setCloudStatus] = useState(process.env.NODE_ENV === 'test' ? 'offline' : 'loading');
  const [preferences, setPreferences] = useState(loadPreferences);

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
    const newProfile = { ...draftProfile, id: editingId || Date.now().toString(), updatedAt: new Date().toISOString() };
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

  const deleteAllProfiles = async () => {
    saveProfiles([]);
    setActiveProfileId(null);
    setShowPrivacySettings(false);
    setAppState('onboarding');
    try {
      await deleteAllCloudProfiles();
      setCloudStatus('synced');
    } catch (error) {
      console.error('Supabase delete all profiles failed:', error.message);
      setCloudStatus(getCloudErrorStatus(error));
    }
  };

  const updatePreference = (field, value) => {
    setPreferences((current) => {
      const next = { ...current, [field]: value };
      localStorage.setItem('safechild_preferences', JSON.stringify(next));
      return next;
    });
  };

  const speakMessage = (text) => {
    if (!preferences.voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.lang = preferences.language === 'tl' ? 'fil-PH' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const currentProfile = profiles.find((profile) => profile.id === activeProfileId) || draftProfile;

  const triggerAction = (type, detail = '') => {
    const childName = currentProfile.name || 'The child';
    const isTagalog = preferences.language === 'tl';
    if (type === 'call') {
      setShowResponderCard(false);
      setIsCalling(true);
      speakMessage(isTagalog ? `Handa nang tawagan ang guardian ni ${childName}.` : `Ready to call the guardian for ${childName}.`);
      return;
    }

    const actions = {
      pain: { message: isTagalog ? `${childName}: Masakit ang ${detail} ko.` : `${childName} says: My ${detail} hurts.`, tone: 'pain', icon: getBodyPartIcon(detail) },
      hurt: { message: isTagalog ? `${childName} ay nasaktan at kailangan ng tulong agad.` : `${childName} is hurt and needs help immediately.`, tone: 'hurt', icon: 'sad' },
      lost: { message: isTagalog ? `Nawawala si ${childName}. Tulungan siyang mahanap ang guardian niya.` : `${childName} is lost and needs help finding their guardian.`, tone: 'lost', icon: 'location' },
      communication: { message: detail[preferences.language] || detail.en, tone: 'message', icon: detail.icon || 'chat' },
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

  const callPhoneNumber = (number) => {
    const phoneNumber = number?.replace(/[^\d+*#]/g, '');
    if (!phoneNumber) return;
    window.location.href = `tel:${phoneNumber}`;
  };

  const unlockApp = async (event) => {
    event.preventDefault();
    if (await verifyDevicePin(unlockPin)) {
      setIsLocked(false);
      setUnlockPin('');
      setUnlockError('');
      return;
    }
    setUnlockError('Incorrect PIN. Please try again.');
  };

  if (isLocked) {
    return (
      <main className="app-shell lock-screen">
        <form className="lock-card" onSubmit={unlockApp}>
          <img className="lock-card__logo" src={`${process.env.PUBLIC_URL}/safechild-logo.svg`} alt="SafeChild" />
          <p className="eyebrow">Guardian protection</p>
          <h1>SafeChild is locked</h1>
          <p>Enter the device PIN to view saved child profiles.</p>
          <input className="control" type="password" inputMode="numeric" maxLength="6" value={unlockPin} onChange={(event) => setUnlockPin(event.target.value)} placeholder="Device PIN" autoFocus />
          {unlockError && <p className="form-error" role="alert">{unlockError}</p>}
          <button className="button button--primary" type="submit"><KidIcon name="lock" size={18} /> Unlock</button>
        </form>
      </main>
    );
  }

  const shellClasses = [
    'app-shell',
    preferences.largeText && 'app-shell--large-text',
    preferences.highContrast && 'app-shell--high-contrast',
    preferences.reducedMotion && 'app-shell--reduced-motion',
  ].filter(Boolean).join(' ');

  return (
    <main className={shellClasses}>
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
          onOpenPrivacy={() => setShowPrivacySettings(true)}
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
          preferences={preferences}
          updatePreference={updatePreference}
        />
      )}

      {overlay && !isCalling && (
        <section className={`alert-overlay alert-overlay--${overlay.tone}`} aria-live="assertive">
          <div className="alert-overlay__icon" aria-hidden="true"><KidIcon name={overlay.icon || 'info'} size={42} /></div>
          <p className="eyebrow">Please help</p>
          <h1>{overlay.message}</h1>
          <button className="button button--light" onClick={closeOverlay}><KidIcon name="check" size={20} /> I understand</button>
        </section>
      )}

      {isCalling && (
        <section className="call-screen" aria-live="polite">
          <div className="call-screen__content">
            <div className="call-avatar" aria-hidden="true">{(currentProfile.guardianName || 'G').charAt(0)}</div>
            <p className="call-status">Confirm emergency call</p>
            <h2>Who do you want to call?</h2>
            <p>Choose one contact below. The call starts only after you tap a button.</p>
          </div>
          <div className="call-screen__actions">
            <button className="start-call-button" onClick={() => callPhoneNumber(currentProfile.guardianPhone)} disabled={!currentProfile.guardianPhone}>
              <KidIcon name="phone" size={20} /> Call guardian: {currentProfile.guardianName || 'Guardian'}
            </button>
            {currentProfile.emergencyPhone && (
              <button className="emergency-call-button" onClick={() => callPhoneNumber(currentProfile.emergencyPhone)}>
                <KidIcon name="phone" size={20} /> Call emergency: {currentProfile.emergencyPhone}
              </button>
            )}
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

      {showPrivacySettings && (
        <PrivacySettings
          profiles={profiles}
          onClose={() => setShowPrivacySettings(false)}
          onDeleteAll={deleteAllProfiles}
          onLock={() => {
            setShowPrivacySettings(false);
            setIsLocked(true);
          }}
        />
      )}
    </main>
  );
}
