# Zeel & Parth: setup guide (everything free, about 30 minutes)

You need three free accounts: **GitHub** (hosts the site), **Supabase** (stores the data), **Google** (Drive backup, optional).

## 1. Supabase (the shared database)
1. supabase.com > New project (any name, any region near you, set a database password and save it). Wait ~2 minutes.
2. **SQL Editor > New query**, paste all of `supabase/schema.sql`, click **Run**.
3. **Authentication > Sign In / Providers > Email**: turn **OFF "Allow new users to sign up"** and turn **OFF "Confirm email"**. Save.
   (Important: otherwise strangers could create accounts.)
4. **Authentication > Users > Add user > Create new user**: email `us@zeelparth.app`, password = **your shared secret** (min 6 characters), tick **Auto Confirm User**.
5. **Project Settings > API Keys** (or the green **Connect** button at the top): copy the **Project URL**, the **publishable key** (starts with `sb_publishable_`; older projects call it the *anon* key) and the **secret key** (starts with `sb_secret_`; older projects call it *service_role*). If no keys exist yet, click **Create new API Keys**. The secret key is private: only ever paste it into GitHub Secrets.

## 2. GitHub (the website)
1. github.com > New repository, name it e.g. `goals`, set it **Public** (free Pages needs this; the code contains no secrets and your data stays in Supabase). Upload every file from this folder (or `git push`), branch `main`.
2. **Settings > Secrets and variables > Actions > New repository secret**, add:
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_ANON_KEY` = publishable key (or anon key)
   - `SUPABASE_SERVICE_KEY` = secret key (or service_role key)
3. **Settings > Pages > Source: GitHub Actions**.
4. **Actions** tab > "Deploy site" > Run workflow (or just push again). After ~1 minute your link is `https://<username>.github.io/<repo>/`.

## 3. First use
- Open the link on both phones, enter your secret. **More** tab > "This phone belongs to" > pick yourself.
- Install it: Android Chrome menu > Install app. iPhone Safari Share > Add to Home Screen.
- Add habits and routines (Habits tab), goals (Goals tab). Zeel, Parth and Us each have their own, and both of you can see and edit all of it live.
- **More > Download calendar reminders**, open the file on each phone to add the daily, weekly, monthly and quarterly reminders.

## 4. Google Drive backup (optional but recommended)
The monthly job saves a JSON backup to Drive. Without these secrets it still builds the report in the app, it just skips Drive (and skips cleanup, to be safe).
1. console.cloud.google.com > create project > **APIs & Services > Library** > enable **Google Drive API**.
2. **OAuth consent screen**: User type **External**, fill app name and your email. Add the scope `.../auth/drive.file`. Then click **Publish app** (important: in "Testing" mode the token expires after 7 days).
3. **Credentials > Create credentials > OAuth client ID > Web application**. Add redirect URI `https://developers.google.com/oauthplayground`. Copy the **Client ID** and **Client secret**.
4. Open developers.google.com/oauthplayground > gear icon > tick **Use your own OAuth credentials** and paste both. In the scope box type `https://www.googleapis.com/auth/drive.file` > Authorize APIs > sign in > **Exchange authorization code for tokens**. Copy the **Refresh token**.
5. Add GitHub secrets: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`.
6. Test: **Actions > Monthly report and backup > Run workflow**. A folder "Zeel & Parth - monthly reports" appears in your Drive, and the report shows in **More > Monthly reports** with an "Open in Drive" link.

## What runs automatically
- **1st of every month**: report for last month, Drive backup, and cleanup (daily rows older than 90 days removed; monthly reports are kept forever). If that job ever missed, the app builds the summary itself when either of you opens More.
- **Every 3 days**: a tiny ping so the free Supabase project is never paused for inactivity.

## Things to know
- Free tiers can change. Your safety net is the monthly Drive backup and **More > Download backup**.
- GitHub may disable scheduled jobs in a public repo after 60 days with no commits. If it emails you, open Actions and click **Enable workflow**.
- Changing the shared secret: Supabase > Authentication > Users > the user > reset password.
- Changing the login email: edit `SHARED_EMAIL` in `src/supabase.js` and the two email lines in `supabase/schema.sql`.
- Run locally: copy `.env.example` to `.env`, fill it, then `npm install && npm run dev`.
