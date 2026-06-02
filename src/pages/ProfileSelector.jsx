import React from 'react';
import KidIcon from '../components/KidIcon';
import boyFrontImg from '../assets/boy_front.jpg';
import girlFrontImg from '../assets/girl_front.jpg';

const cloudStatuses = {
  synced: { label: 'Cloud synced' },
  loading: { label: 'Connecting' },
  'setup-required': {
    label: 'Enable cloud sync',
    title: 'Enable Anonymous Sign-Ins in the Supabase dashboard to sync profiles.',
  },
  offline: { label: 'Saved offline' },
};

export default function ProfileSelector({ profiles, onSelect, onAdd, onDelete, onEdit, onOpenPrivacy, cloudStatus }) {
  const status = cloudStatuses[cloudStatus] || cloudStatuses.offline;

  const handleDelete = (event, id) => {
    event.stopPropagation();
    if (window.confirm('Delete this child profile?')) onDelete(id);
  };

  return (
    <section className="profiles-screen">
      <header className="profiles-header">
        <div className="brand">
          <span className="brand__mark"><KidIcon name="heart" size={16} /></span>
          <span>SafeChild</span>
        </div>
        <div className="profiles-header__actions">
          <span className={`status-pill status-pill--${cloudStatus}`} title={status.title}>
            <i /> {status.label}
          </span>
          <button className="header-tool-button" onClick={onOpenPrivacy} aria-label="Open privacy settings" title="Privacy settings"><KidIcon name="settings" size={18} /></button>
        </div>
      </header>

      <div className="profiles-intro">
        <span className="profiles-intro__star"><KidIcon name="star" size={22} /></span>
        <p className="eyebrow">Choose a profile</p>
        <h1>Who is using SafeChild?</h1>
        <p className="screen-copy">Tap your card to open your help board.</p>
      </div>

      <div className="profile-list">
        {profiles.length === 0 && <p className="empty-state">No profiles saved yet. Add a child to get started.</p>}
        {profiles.map((profile) => (
          <article className="profile-card" key={profile.id} onClick={() => onSelect(profile.id)}>
            <div className={`profile-avatar profile-avatar--${profile.bodyType.toLowerCase()}`}>
              <img className={profile.photoData ? 'profile-avatar__photo' : ''} src={profile.photoData || (profile.bodyType === 'Girl' ? girlFrontImg : boyFrontImg)} alt="" />
            </div>
            <div className="profile-card__body">
              <h2>{profile.name}</h2>
              <p>{profile.age} <span>&middot;</span> {profile.disability}</p>
              <button className="open-profile" onClick={() => onSelect(profile.id)}>Open my board <KidIcon name="arrow" size={14} /></button>
            </div>
            <div className="profile-actions">
              <button aria-label={`Edit ${profile.name}`} title="Edit profile" onClick={(event) => { event.stopPropagation(); onEdit(profile.id); }}><KidIcon name="edit" size={16} /></button>
              <button className="profile-actions__delete" aria-label={`Delete ${profile.name}`} title="Delete profile" onClick={(event) => handleDelete(event, profile.id)}><KidIcon name="trash" size={16} /></button>
            </div>
          </article>
        ))}
      </div>

      <button className="button button--primary add-profile" onClick={onAdd}><KidIcon name="plus" size={19} /> Add child profile</button>
      <p className="privacy-note">Profiles stay on this device for quick emergency access.</p>
    </section>
  );
}
