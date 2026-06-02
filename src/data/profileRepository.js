import { isSupabaseConfigured, supabase } from '../lib/supabase';

const LOCAL_STORAGE_KEY = 'safechild_profiles';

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
    photo_data: profile.photoData || '',
    secondary_guardian_name: profile.secondaryGuardianName || '',
    secondary_guardian_phone: profile.secondaryGuardianPhone || '',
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
  secondaryGuardianName: profile.secondary_guardian_name || '',
  secondaryGuardianPhone: profile.secondary_guardian_phone || '',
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

export const loadCloudProfiles = async () => {
  if (!isSupabaseConfigured) return null;
  await getOwnerId();
  const { data, error } = await supabase
    .from('child_profiles')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data.map(fromDatabaseProfile);
};

export const saveCloudProfile = async (profile) => {
  if (!isSupabaseConfigured) return;
  const ownerId = await getOwnerId();
  let { error } = await supabase
    .from('child_profiles')
    .upsert(toDatabaseProfile(profile, ownerId));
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
  const { error } = await supabase
    .from('child_profiles')
    .delete()
    .eq('id', profileId);
  if (error) throw error;
};

export const syncLocalProfiles = async (profiles) => {
  if (!isSupabaseConfigured || profiles.length === 0) return;
  const ownerId = await getOwnerId();
  let { error } = await supabase
    .from('child_profiles')
    .upsert(profiles.map((profile) => toDatabaseProfile(profile, ownerId)));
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
  const { error } = await supabase
    .from('child_profiles')
    .delete()
    .eq('owner_id', ownerId);
  if (error) throw error;
};
