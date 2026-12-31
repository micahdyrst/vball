# Turning on accounts

About 15 minutes, once. It uses a free Supabase project, which is the online database that decides who can see what.
Button names may differ slightly if Supabase has changed its site.

## 1. Make the project
1. Go to supabase.com, create an account, and choose **New project**. Use the same email you'll coach with, so password resets reach you.
2. Pick a region near you and save the database password it asks for somewhere safe. The app never needs it.

## 2. Add the tables and privacy rules
1. Open **SQL Editor**, start a new query, and paste in everything from `accounts/setup.sql`.
2. Press **Run**. The result shows **Your coach setup code**. Write it down and keep it private: anyone with it can create their own team in your project.

## 3. Sign-in settings
1. **Authentication > Sign In / Providers > Email**: turn **Confirm email** off. Players join with a one-time code, so the code is what proves who they are. Supabase's built-in email also can't send to your players.
2. **Authentication > URL Configuration**: set **Site URL** to your Hardwood address, such as `https://yourname.github.io/vball/hardwood/`.

## 4. Connect Hardwood
1. In **Project Settings**, copy the **Project URL** and the **publishable key** (older projects call it the "anon public" key).
2. Paste them into `js/00-config.js`. Both are safe to be public. Never use the "secret" or "service_role" key.
3. Back up your data first (Roster > Backup & about), then upload the folder to GitHub.

## 5. Make your coach account
Open Hardwood, choose **Create an account**, and enter your coach setup code. The team already on that device is added to your account.

## 6. Invite players
**Roster > Player accounts > Make a code**, then send each player their own invite privately. Whoever uses a code gets that roster spot. Codes work once and expire after 30 days.

## 7. Check it before you rely on it
Make a code for one roster spot, then sign up with a second email in a private browser window. You should see only that player's stats. Then use **Reset sign-in** to clear it.

## Good to know
- **A player forgot their password:** use **Reset sign-in** on their row and send the new code. They can use the same email, and their progress is kept.
- **Shared iPad:** sign out when you hand it over. Signing out clears your team from the device.
- **Off-season:** Supabase pauses free projects that go about a week without use. Open your Supabase dashboard and choose **Resume**. Your data is kept.
- **More coaches:** use **Invite another coach**. Coaches see everyone's stats.
- **Minors:** you'll be storing students' names, emails and stats online. Check your school's rules, and whether you need parent permission, before inviting players.
- **Backups:** keep using **Back up now**. The free plan doesn't give you downloadable backups.
