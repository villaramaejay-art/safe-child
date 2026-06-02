import React, { useState } from 'react';
import KidIcon from '../components/KidIcon';
import Brand from '../components/Brand';

const steps = [
  { label: 'Basics', title: 'Tell us about the child', subtitle: 'Start with the details a responder can quickly recognize.' },
  { label: 'Condition', title: 'Primary condition', subtitle: 'Choose the condition that is most helpful during an emergency.' },
  { label: 'Support', title: 'Communication and mobility', subtitle: 'Help responders know how to approach and assist calmly.' },
  { label: 'Behavior', title: 'What helps this child?', subtitle: 'Add personal details so responders know how to keep this child calm and safe.' },
  { label: 'Medical', title: 'Medical information', subtitle: 'Add critical allergy information for responders.' },
  { label: 'Guardian', title: 'Guardian contact', subtitle: 'This contact appears on the child ID and emergency call screen.' },
  { label: 'Privacy', title: 'Review and protect this profile', subtitle: 'Only save details that responders need during an emergency.' },
];

const options = {
  ages: ['4 yrs', '5 yrs', '6 yrs', '7 yrs', '8 yrs'],
  bodyTypes: ['Boy', 'Girl'],
  conditions: ['Autism Spectrum', 'Cerebral Palsy', 'Down Syndrome', 'Intellectual Disability'],
  communicationLevels: ['Verbal', 'Limited Verbal', 'Non-Verbal', 'Sign Language'],
  mobilityLevels: ['Fully Mobile', 'Needs Assistance', 'Wheelchair User'],
  behaviors: ['Prone to Meltdowns', 'Flight Risk / Elopement', 'Fear of Strangers', 'None'],
};

function Field({ label, required, children }) {
  return (
    <label className="field">
      <span>{label}{required && <strong> *</strong>}</span>
      {children}
    </label>
  );
}

function Select({ value, onChange, children }) {
  return <select className="control" value={value} onChange={onChange}>{children}</select>;
}

export default function Onboarding({
  step, setStep, profile, handleInputChange, completeOnboarding, onCancel, canCancel, isEditing,
}) {
  const [errorMessage, setErrorMessage] = useState('');
  const currentStep = steps[step - 1];
  const update = (field) => (event) => {
    handleInputChange(field, event.target.value);
    setErrorMessage('');
  };

  const uploadPhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 750000) {
      setErrorMessage('Please choose a photo smaller than 750 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      handleInputChange('photoData', reader.result);
      setErrorMessage('');
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    if (step === 1 && !profile.name.trim()) {
      setErrorMessage("Please enter the child's name to continue.");
      return;
    }
    if (step === 6 && (!profile.guardianName.trim() || !profile.guardianPhone.trim())) {
      setErrorMessage('Please add the guardian name and phone number.');
      return;
    }
    if (step === 6 && !/^\+?[\d\s()-]{7,20}$/.test(profile.guardianPhone.trim())) {
      setErrorMessage('Please enter a valid guardian phone number.');
      return;
    }
    if (step === 6 && profile.secondaryGuardianPhone && !/^\+?[\d\s()-]{7,20}$/.test(profile.secondaryGuardianPhone.trim())) {
      setErrorMessage('Please enter a valid backup contact number.');
      return;
    }
    if (step === 6 && profile.emergencyPhone && !/^[\d\s()+-]{3,20}$/.test(profile.emergencyPhone.trim())) {
      setErrorMessage('Please enter a valid local emergency number.');
      return;
    }
    if (step === 7 && !profile.consentAccepted) {
      setErrorMessage('Please confirm guardian consent before saving this profile.');
      return;
    }
    if (step < steps.length) setStep(step + 1);
    else completeOnboarding();
  };

  return (
    <section className="onboarding">
      <header className="onboarding__header">
        <button className="text-button" onClick={step > 1 ? () => setStep(step - 1) : onCancel} disabled={!canCancel && step === 1}>
          {step > 1 || canCancel ? 'Back' : ''}
        </button>
        <Brand center />
        <span className="step-count">{step}/{steps.length}</span>
      </header>

      <div className="progress-track"><span style={{ width: `${(step / steps.length) * 100}%` }} /></div>

      <div className="onboarding__content">
        <div className="setup-buddy"><KidIcon name="shield" size={25} /></div>
        <p className="eyebrow">{isEditing ? 'Update profile' : 'Create child profile'} / {currentStep.label}</p>
        <h1>{currentStep.title}</h1>
        <p className="screen-copy">{currentStep.subtitle}</p>

        <div className="form-card">
          {step === 1 && <>
            <Field label="Child's name" required>
              <input className="control" value={profile.name} onChange={update('name')} placeholder="Enter full name" autoFocus />
            </Field>
            <div className="field-row">
              <Field label="Age"><Select value={profile.age} onChange={update('age')}>{options.ages.map((item) => <option key={item}>{item}</option>)}</Select></Field>
              <Field label="Profile"><Select value={profile.bodyType} onChange={update('bodyType')}>{options.bodyTypes.map((item) => <option key={item}>{item}</option>)}</Select></Field>
            </div>
            <Field label="Profile photo (optional)">
              <input className="control control--file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadPhoto} />
            </Field>
            {profile.photoData && <div className="photo-preview"><img src={profile.photoData} alt="Selected child profile preview" /><button type="button" className="text-button text-button--danger" onClick={() => handleInputChange('photoData', '')}>Remove photo</button></div>}
          </>}
          {step === 2 && <Field label="Primary condition"><Select value={profile.disability} onChange={update('disability')}>{options.conditions.map((item) => <option key={item}>{item}</option>)}</Select></Field>}
          {step === 3 && <>
            <Field label="Communication level"><Select value={profile.communication} onChange={update('communication')}>{options.communicationLevels.map((item) => <option key={item}>{item}</option>)}</Select></Field>
            <Field label="Mobility level"><Select value={profile.mobility} onChange={update('mobility')}>{options.mobilityLevels.map((item) => <option key={item}>{item}</option>)}</Select></Field>
          </>}
          {step === 4 && <>
            <Field label="Behavioral notes"><Select value={profile.behavioral} onChange={update('behavioral')}>{options.behaviors.map((item) => <option key={item}>{item}</option>)}</Select></Field>
            <Field label="What helps the child calm down?"><input className="control" value={profile.calmingNotes || ''} onChange={update('calmingNotes')} placeholder="e.g. Quiet room, favorite toy, headphones" /></Field>
            <Field label="What should responders avoid?"><input className="control" value={profile.avoidNotes || ''} onChange={update('avoidNotes')} placeholder="e.g. Loud sounds, sudden touch, flashing lights" /></Field>
          </>}
          {step === 5 && <Field label="Allergies"><input className="control" value={profile.allergies} onChange={update('allergies')} placeholder="e.g. Peanuts, latex, or none" /></Field>}
          {step === 6 && <>
            <Field label="Guardian's name" required><input className="control" value={profile.guardianName} onChange={update('guardianName')} placeholder="Enter full name" /></Field>
            <Field label="Phone number" required><input className="control" type="tel" value={profile.guardianPhone} onChange={update('guardianPhone')} placeholder="+63 9XX XXX XXXX" /></Field>
            <Field label="Backup contact name"><input className="control" value={profile.secondaryGuardianName || ''} onChange={update('secondaryGuardianName')} placeholder="Optional second trusted adult" /></Field>
            <Field label="Backup contact phone"><input className="control" type="tel" value={profile.secondaryGuardianPhone || ''} onChange={update('secondaryGuardianPhone')} placeholder="+63 9XX XXX XXXX" /></Field>
            <Field label="Local emergency number"><input className="control" type="tel" value={profile.emergencyPhone || ''} onChange={update('emergencyPhone')} placeholder="Optional, e.g. 911" /></Field>
          </>}
          {step === 7 && <>
            <div className="privacy-consent">
              <KidIcon name="lock" size={24} />
              <div>
                <strong>Guardian consent</strong>
                <p>Save only information needed to identify, support, and contact help for this child. Profiles are stored on this device and may sync to your private Supabase project.</p>
              </div>
            </div>
            <label className="consent-check">
              <input type="checkbox" checked={Boolean(profile.consentAccepted)} onChange={(event) => handleInputChange('consentAccepted', event.target.checked)} />
              <span>I am the guardian or I have permission to save this emergency profile.</span>
            </label>
          </>}
        </div>

        {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
      </div>

      <footer className="onboarding__footer">
        <button className="button button--primary" onClick={handleNext}>
          {step < steps.length ? 'Continue' : isEditing ? 'Save changes' : 'Finish setup'} <KidIcon name={step < steps.length ? 'arrow' : 'check'} size={19} />
        </button>
      </footer>
    </section>
  );
}
