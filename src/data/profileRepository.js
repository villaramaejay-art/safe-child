import { isSupabaseConfigured, supabase } from '../lib/supabase';

const LOCAL_STORAGE_KEY = 'safechild_profiles';
const PHOTO_BUCKET = 'child-profile-photos';

const toDatabaseProfile = (profile, ownerId, includeExtendedFields = true) => ({
  id: profile.id,
  owner_id: ownerId,
  name: profile.name,
  age: profile.age,
  body_type: profile.bodyType,
  disability: profile.disability,
  communication: profile.communication,
  mobility: profile.mobility,
  behavioral: profile.behavioral,
  calming_notes: profile.calmingNotes || '',
  avoid_notes: profile.avoidNotes || '',
  allergies: profile.allergies || '',
  guardian_name: profile.guardianName,
  guardian_phone: profile.guardianPhone,
  ...(includeExtendedFields && {
    photo_data: '',
    photo_path: profile.photoPath || '',
    secondary_guardian_name: profile.secondaryGuardianName || '',
    secondary_guardian_phone: profile.secondaryGuardianPhone || '',
    emergency_phone: profile.emergencyPhone || '',
    consent_accepted: Boolean(profile.consentAccepted),
    updated_at: profile.updatedAt || new Date().toISOString(),
  }),
});

const fromDatabaseProfile = (profile) => ({
  id: profile.id,
  name: profile.name,
  age: profile.age,
  bodyType: profile.body_type,
  disability: profile.disability,
  communication: profile.communication,
  mobility: profile.mobility,
  behavioral: profile.behavioral,
  calmingNotes: profile.calming_notes || '',
  avoidNotes: profile.avoid_notes || '',
  allergies: profile.allergies || '',
  guardianName: profile.guardian_name,
  guardianPhone: profile.guardian_phone,
  photoData: profile.photo_data || '',
  photoPath: profile.photo_path || '',
  secondaryGuardianName: profile.secondary_guardian_name || '',
  secondaryGuardianPhone: profile.secondary_guardian_phone || '',
  emergencyPhone: profile.emergency_phone || '',
  consentAccepted: Boolean(profile.consent_accepted),
  updatedAt: profile.updated_at || profile.created_at || '',
});

export const loadLocalProfiles = () => {
  try {
    const profiles = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    return Array.isArray(profiles) ? profiles : [];
  } catch {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    return [];
  }
};

export const saveLocalProfiles = (profiles) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profiles));
};

const getOwnerId = async () => {
  if (!supabase) return null;
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session?.user) return sessionData.session.user.id;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data.user.id;
};

const getPhotoExtension = (dataUrl) => {
  const mimeType = dataUrl.match(/^data:image\/([^;,]+)/)?.[1] || 'jpeg';
  return mimeType === 'svg+xml' ? 'svg' : mimeType;
};

const syncProfilePhoto = async (profile, ownerId) => {
  if (profile.photoData?.startsWith('data:image/')) {
    const photoPath = `${ownerId}/${profile.id}.${getPhotoExtension(profile.photoData)}`;
    const photoBlob = await fetch(profile.photoData).then((response) => response.blob());
    const { error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(photoPath, photoBlob, { contentType: photoBlob.type, upsert: true });
    if (error) throw error;
    return { ...profile, photoPath };
  }

  if (!profile.photoData && profile.photoPath) {
    const { error } = await supabase.storage.from(PHOTO_BUCKET).remove([profile.photoPath]);
    if (error) throw error;
    return { ...profile, photoPath: '' };
  }

  return profile;
};

const addSignedPhotoUrl = async (profile) => {
  if (!profile.photoPath) return profile;
  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrl(profile.photoPath, 60 * 60);
  if (error) throw error;
  return { ...profile, photoData: data.signedUrl };
};

export const loadCloudProfiles = async () => {
  if (!isSupabaseConfigured) return null;
  await getOwnerId();
  const { data, error } = await supabase
    .from('child_profiles')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return Promise.all(data.map((profile) => addSignedPhotoUrl(fromDatabaseProfile(profile))));
};

export const saveCloudProfile = async (profile) => {
  if (!isSupabaseConfigured) return;
  const ownerId = await getOwnerId();
  const cloudProfile = await syncProfilePhoto(profile, ownerId);
  let { error } = await supabase
    .from('child_profiles')
    .upsert(toDatabaseProfile(cloudProfile, ownerId));
  if (error?.code === 'PGRST204') {
    ({ error } = await supabase
      .from('child_profiles')
      .upsert(toDatabaseProfile(profile, ownerId, false)));
  }
  if (error) throw error;
};

export const deleteCloudProfile = async (profileId) => {
  if (!isSupabaseConfigured) return;
  await getOwnerId();
  const { data: profile } = await supabase
    .from('child_profiles')
    .select('photo_path')
    .eq('id', profileId)
    .maybeSingle();
  if (profile?.photo_path) {
    const { error: photoError } = await supabase.storage.from(PHOTO_BUCKET).remove([profile.photo_path]);
    if (photoError) throw photoError;
  }
  const { error } = await supabase
    .from('child_profiles')
    .delete()
    .eq('id', profileId);
  if (error) throw error;
};

export const syncLocalProfiles = async (profiles) => {
  if (!isSupabaseConfigured || profiles.length === 0) return;
  const ownerId = await getOwnerId();
  const cloudProfiles = await Promise.all(profiles.map((profile) => syncProfilePhoto(profile, ownerId)));
  let { error } = await supabase
    .from('child_profiles')
    .upsert(cloudProfiles.map((profile) => toDatabaseProfile(profile, ownerId)));
  if (error?.code === 'PGRST204') {
    ({ error } = await supabase
      .from('child_profiles')
      .upsert(profiles.map((profile) => toDatabaseProfile(profile, ownerId, false))));
  }
  if (error) throw error;
};

export const deleteAllCloudProfiles = async () => {
  if (!isSupabaseConfigured) return;
  const ownerId = await getOwnerId();
  const { data: profiles, error: loadError } = await supabase
    .from('child_profiles')
    .select('photo_path')
    .eq('owner_id', ownerId);
  if (loadError && loadError.code !== 'PGRST204') throw loadError;
  const photoPaths = (profiles || []).map((profile) => profile.photo_path).filter(Boolean);
  if (photoPaths.length > 0) {
    const { error: photoError } = await supabase.storage.from(PHOTO_BUCKET).remove(photoPaths);
    if (photoError) throw photoError;
  }
  const { error } = await supabase
    .from('child_profiles')
    .delete()
    .eq('owner_id', ownerId);
  if (error) throw error;
};
