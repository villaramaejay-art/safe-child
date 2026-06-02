# Supabase Setup

The app uses Supabase Anonymous Auth so each device can only read and update
its own child profiles. The browser receives a publishable key only. Never add
a secret key or service-role key to the React environment file.

## One-time dashboard setup

1. Open the Supabase project dashboard.
2. Go to `Authentication > Providers`.
3. Enable `Anonymous Sign-Ins`.
4. Go to `SQL Editor`.
5. Paste and run [`setup.sql`](./setup.sql).

Run `setup.sql` again after pulling SafeChild updates. The script is safe to
repeat and adds any new profile fields, including photo, backup contact,
consent, local emergency number, and last-updated support. It also creates the
private `child-profile-photos` Storage bucket and its device-owner policies.

Child photos are uploaded to Supabase Storage. The profile table stores only a
private Storage path, not the base64 image. The app uses a time-limited signed
URL when it needs to display a cloud photo.

## Local environment

Create `.env.local` in the project root:

```text
REACT_APP_SUPABASE_URL=...
REACT_APP_SUPABASE_PUBLISHABLE_KEY=...
```

Restart `npm start` after changing environment variables.
