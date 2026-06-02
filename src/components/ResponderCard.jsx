import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { getResponderGuidance } from '../data/responderGuidance';
import KidIcon from './KidIcon';

function Detail({ label, value }) {
  return <div className="responder-detail"><span>{label}</span><strong>{value || 'Not specified'}</strong></div>;
}

export const buildEmergencyPayload = (profile, approachNote, calmNote) => [
  'SafeChild Emergency ID',
  `Child: ${profile.name || 'Not specified'}`,
  `Guardian phone: ${profile.guardianPhone || 'Not specified'}`,
  `Allergies: ${profile.allergies || 'None specified'}`,
  `Approach: ${approachNote}`,
  `Helps: ${calmNote}`,
].join('\n');

export default function ResponderCard({ showResponderCard, setShowResponderCard, profile, triggerAction }) {
  if (!showResponderCard) return null;
  const guidance = getResponderGuidance(profile);
  const updatedDate = profile.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : 'Not recorded';
  const approachNote = profile.avoidNotes || guidance.condition[0];
  const calmNote = profile.calmingNotes || guidance.behavior;
  const emergencyPayload = buildEmergencyPayload(profile, approachNote, calmNote);
  const printWalletCard = () => {
    const approved = window.confirm(
      'This wallet card contains private child information: name, guardian phone, allergies, and support notes. Print only if the guardian approves and keep the card secure.',
    );
    if (approved) window.print();
  };

  return (
    <div className="sheet-backdrop" onClick={() => setShowResponderCard(false)}>
      <section className="responder-sheet" onClick={(event) => event.stopPropagation()} aria-modal="true" role="dialog" aria-label="Emergency child ID">
        <div className="sheet-handle" />
        <header className="responder-header">
          <div className="responder-header__identity">
            {profile.photoData && <img className="responder-photo" src={profile.photoData} alt={`${profile.name || 'Child'} profile`} />}
            <div>
            <p className="eyebrow">Emergency child ID</p>
            <h2>{profile.name || 'Child'}</h2>
            <span>{profile.age} <i>&middot;</i> {profile.disability}</span>
            </div>
          </div>
          <button className="close-button" onClick={() => setShowResponderCard(false)} aria-label="Close child ID"><KidIcon name="close" size={19} /></button>
        </header>

        <div className="responder-alert">
          <strong>How to approach this child</strong>
          {guidance.condition.map((instruction) => <p key={instruction}>{instruction}</p>)}
        </div>

        {profile.allergies && (
          <div className="responder-alert responder-alert--danger">
            <strong>Critical allergy: {profile.allergies}</strong>
            <p>Do not give food or medication without checking with the guardian.</p>
          </div>
        )}

        <div className="responder-qr">
          <QRCodeSVG value={emergencyPayload} size={104} level="M" marginSize={1} />
          <div>
            <h3>Scan emergency ID</h3>
            <p>QR is limited to the child's name, guardian phone, allergies, and essential support notes.</p>
            <button className="print-button" onClick={printWalletCard}><KidIcon name="print" size={16} /> Print child ID</button>
          </div>
        </div>
        <p className="qr-privacy-note"><KidIcon name="lock" size={14} /> Private information: print only with guardian approval and keep the wallet card secure.</p>

        {(profile.calmingNotes || profile.avoidNotes) && (
          <div className="personal-guidance">
            <h3>For this child</h3>
            {profile.calmingNotes && <p><strong>Helps them feel calm:</strong> {profile.calmingNotes}</p>}
            {profile.avoidNotes && <p><strong>Please avoid:</strong> {profile.avoidNotes}</p>}
          </div>
        )}

        <div className="support-guidance">
          <h3>Support instructions</h3>
          <p><strong>Communication:</strong> {guidance.communication}</p>
          <p><strong>Mobility:</strong> {guidance.mobility}</p>
          <p><strong>Behavior:</strong> {guidance.behavior}</p>
        </div>

        <div className="responder-grid">
          <Detail label="Communication" value={profile.communication} />
          <Detail label="Mobility" value={profile.mobility} />
          <Detail label="Behavioral note" value={profile.behavioral} />
          <Detail label="Guardian" value={profile.guardianName} />
          <Detail label="Last updated" value={updatedDate} />
        </div>
        {profile.secondaryGuardianName && (
          <div className="guardian-contact guardian-contact--secondary">
            <div><span>Backup contact</span><strong>{profile.secondaryGuardianName}</strong><small>{profile.secondaryGuardianPhone || 'No phone specified'}</small></div>
          </div>
        )}

        <div className="guardian-contact">
          <div><span>Guardian phone</span><strong>{profile.guardianPhone || 'Not specified'}</strong></div>
          <button onClick={() => triggerAction('call')}><KidIcon name="phone" size={16} /> Call now</button>
        </div>
        <p className="guidance-note">Use the child's care plan and guardian instructions when available. For urgent medical needs, contact emergency services.</p>

        <div className="wallet-print" aria-hidden="true">
          <p className="wallet-print__note">Wallet card: print double-sided, flip on long edge, then cut along the border.</p>
          <article className="wallet-card wallet-card--front">
            <header className="wallet-card__header">
              <strong>SafeChild</strong>
              <span>Emergency ID</span>
            </header>
            <div className="wallet-card__identity">
              {profile.photoData
                ? <img src={profile.photoData} alt="" />
                : <div className="wallet-card__initial">{(profile.name || 'C').charAt(0)}</div>}
              <div>
                <h1>{profile.name || 'Child'}</h1>
                <p>{profile.age} <i>&middot;</i> {profile.disability}</p>
              </div>
            </div>
            <div className={`wallet-card__allergy${profile.allergies ? ' wallet-card__allergy--danger' : ''}`}>
              <strong>Allergies</strong>
              <span>{profile.allergies || 'None specified'}</span>
            </div>
            <div className="wallet-card__contacts">
              <div><span>Guardian</span><strong>{profile.guardianName || 'Not specified'}</strong><b>{profile.guardianPhone || 'No phone'}</b></div>
              {profile.secondaryGuardianName && <div><span>Backup</span><strong>{profile.secondaryGuardianName}</strong><b>{profile.secondaryGuardianPhone || 'No phone'}</b></div>}
            </div>
            <small>Updated {updatedDate}</small>
          </article>

          <article className="wallet-card wallet-card--back">
            <header className="wallet-card__header">
              <strong>Responder Notes</strong>
              <span>SafeChild</span>
            </header>
            <div className="wallet-card__back-grid">
              <QRCodeSVG value={emergencyPayload} size={112} level="M" marginSize={1} />
              <div className="wallet-card__notes">
                <p><strong>Communication</strong>{profile.communication || 'Not specified'}</p>
                <p><strong>Mobility</strong>{profile.mobility || 'Not specified'}</p>
                <p><strong>Approach calmly</strong>{approachNote}</p>
                <p><strong>Helps this child</strong>{calmNote}</p>
              </div>
            </div>
            <footer>Scan for emergency details. For urgent danger, contact emergency services.</footer>
          </article>
        </div>
      </section>
    </div>
  );
}
