import React, { useState } from 'react';
import KidIcon from '../components/KidIcon';

const steps = [
  { label: 'Basics', title: 'Tell us about the child', subtitle: 'Start with the details a responder can quickly recognize.' },
  { label: 'Condition', title: 'Primary condition', subtitle: 'Choose the condition that is most helpful during an emergency.' },
  { label: 'Support', title: 'Communication and mobility', subtitle: 'Help responders know how to approach and assist calmly.' },
  { label: 'Behavior', title: 'What helps this child?', subtitle: 'Add personal details so responders know how to keep this child calm and safe.' },
  { label: 'Medical', title: 'Medical information', subtitle: 'Add critical allergy information for responders.' },
  { label: 'Guardian', title: 'Guardian contact', subtitle: 'This contact appears on the child ID and emergency call screen.' },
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

  const handleNext = () => {
    if (step === 1 && !profile.name.trim()) {
      setErrorMessage("Please enter the child's name to continue.");
      return;
    }
    if (step === 6 && (!profile.guardianName.trim() || !profile.guardianPhone.trim())) {
      setErrorMessage('Please add the guardian name and phone number.');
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
        <div className="brand brand--center">
          <span className="brand__mark"><KidIcon name="heart" size={16} /></span>
          <span>SafeChild</span>
        </div>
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
