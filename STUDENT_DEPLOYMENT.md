# Student App Deployment (Expo + EAS)

This project now includes a student-only build profile.

## What is configured

- Student-only variant flag: `EXPO_PUBLIC_APP_VARIANT=student`
- Admin route hidden in student variant
- Android production profile builds an AAB for Play Store
- Android preview profile builds an APK for internal testing

## One-time setup

1. Install dependencies:
   - `npm install`
2. Sign in to Expo:
   - `npx eas login`
3. Configure project (first time only):
   - `npx eas build:configure`
4. Ensure environment variables are available in EAS:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`

You can add secrets from terminal:

```bash
npx eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "YOUR_SUPABASE_URL"
npx eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "YOUR_SUPABASE_ANON_KEY"
```

## Build commands

1. Internal testing APK:
   - `npm run build:student:apk`
2. Play Store AAB:
   - `npm run build:student:android`

## Submit to Play Console

After the production AAB build succeeds:

- `npm run submit:student:android`

Current submit track in `eas.json` is `internal`.

## Notes

- Android application id is set in app config as `com.pvppcoeva.studentapp`.
- If you already use a different package id in Play Console, update it before first store release.
