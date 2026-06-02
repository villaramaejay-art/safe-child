import React, { useState } from 'react';
import KidIcon from './KidIcon';
import { hasDevicePin, removeDevicePin, saveDevicePin } from '../data/deviceSecurity';

export default function PrivacySettings({ profiles, onClose, onDeleteAll, onLock }) {
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [pinEnabled, setPinEnabled] = useState(hasDevicePin());

  const updatePin = async () => {
    if (!/^\d{4,6}$/.test(pin)) {
      setMessage('Use a 4 to 6 digit PIN.');
      return;
    }
    await saveDevicePin(pin);
    setPin('');
    setPinEnabled(true);
    setMessage('Device PIN saved.');
  };

  const clearPin = () => {
    removeDevicePin();
    setPinEnabled(false);
    setMessage('Device PIN removed.');
  };

  const exportProfiles = () => {
    const backup = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), profiles }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(backup);
    const link = document.createElement('a');
    link.href = url;
    link.download = `safechild-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const deleteEverything = async () => {
    if (!window.confirm('Delete every child profile from this device and cloud backup?')) return;
    await onDeleteAll();
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="responder-sheet privacy-sheet" onClick={(event) => event.stopPropagation()} aria-modal="true" role="dialog" aria-label="Privacy settings">
        <div className="sheet-handle" />
        <header className="responder-header">
          <div>
            <p className="eyebrow">Guardian controls</p>
            <h2>Privacy settings</h2>
          </div>
          <button className="close-button" onClick={onClose} aria-label="Close privacy settings"><KidIcon name="close" size={19} /></button>
        </header>

        <div className="privacy-section">
          <h3><KidIcon name="lock" size={18} /> Device PIN</h3>
          <p>Use a PIN to prevent casual access to saved profiles. This does not encrypt browser storage.</p>
          <input className="control" type="password" inputMode="numeric" maxLength="6" value={pin} onChange={(event) => setPin(event.target.value)} placeholder="Enter 4 to 6 digits" />
          <button className="button button--primary" onClick={updatePin}>{pinEnabled ? 'Change PIN' : 'Set PIN'}</button>
          {pinEnabled && <button className="button button--soft" onClick={onLock}><KidIcon name="lock" size={17} /> Lock app now</button>}
          {pinEnabled && <button className="text-button text-button--danger" onClick={clearPin}>Remove device PIN</button>}
          {message && <p className="settings-message" role="status">{message}</p>}
        </div>

        <div className="privacy-section">
          <h3><KidIcon name="download" size={18} /> Backup</h3>
          <p>Download a JSON backup before changing devices or deleting profiles.</p>
          <button className="button button--soft" onClick={exportProfiles}><KidIcon name="download" size={17} /> Export profiles</button>
        </div>

        <div className="privacy-section privacy-section--danger">
          <h3>Delete all data</h3>
          <p>Remove every saved child profile from this device and the connected Supabase account.</p>
          <button className="button button--danger" onClick={deleteEverything}><KidIcon name="trash" size={17} /> Delete all profiles</button>
        </div>
      </section>
    </div>
  );
}
