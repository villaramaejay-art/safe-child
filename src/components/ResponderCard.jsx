import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { getResponderGuidance } from '../data/responderGuidance';
import KidIcon from './KidIcon';

function Detail({ label, value }) {
  return <div className="responder-detail"><span>{label}</span><strong>{value || 'Not specified'}</strong></div>;
}

export default function ResponderCard({ showResponderCard, setShowResponderCard, profile, triggerAction }) {
  if (!showResponderCard) return null;
  const guidance = getResponderGuidance(profile);
  const updatedDate = profile.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : 'Not recorded';
  const emergencyPayload = [
    'SafeChild Emergency ID',
    `Child: ${profile.name || 'Not specified'}`,
    `Age: ${profile.age || 'Not specified'}`,
    `Condition: ${profile.disability || 'Not specified'}`,
    `Allergies: ${profile.allergies || 'None specified'}`,
    `Guardian: ${profile.guardianName || 'Not specified'} ${profile.guardianPhone || ''}`,
    profile.secondaryGuardianName ? `Backup contact: ${profile.secondaryGuardianName} ${profile.secondaryGuardianPhone || ''}` : '',
  ].filter(Boolean).join('\n');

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
            <p>QR includes the essential responder details shown on this card.</p>
            <button className="print-button" onClick={() => window.print()}><KidIcon name="print" size={16} /> Print child ID</button>
          </div>
        </div>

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
      </section>
    </div>
  );
}
