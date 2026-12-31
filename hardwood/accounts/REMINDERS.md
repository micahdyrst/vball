# Turning on workout notifications

Optional, about 15 minutes, once. Do **SETUP.md** first and make sure sign-in works.
Without this, players can still use **Add it to my calendar**, which needs no setup.
Button names may differ slightly if Supabase has changed its site.

## What players get
One notification a day, at a time each player picks between 6 AM and 9 PM, and only if their workout isn't done or skipped. Each player turns it on for themselves. It doesn't include names or stats.

## 1. Add the reminder tables
In Supabase, open **SQL Editor**, paste in everything from `accounts/reminders.sql`, and press **Run**.
If it says an extension isn't allowed, open **Database > Extensions**, turn on **pg_cron** and **pg_net**, and run it again.

## 2. Add the function
1. Open **Edge Functions** and choose to deploy a new function in the browser editor.
2. Name it exactly `remind`. Replace the sample code with everything from `accounts/remind/index.ts`, then deploy.
3. In the function's settings, turn **off** the option that requires a JWT ("Verify JWT"). The function checks its own secret instead.

## 3. Make your keys
Upload the Hardwood folder to GitHub, then open `accounts/make-keys.html` on your own site, for example `https://yourname.github.io/vball/hardwood/accounts/make-keys.html`.
It gives you three things to paste. Do all three before you close the page:
1. The **HARDWOOD_PUSH** secret, in Edge Functions > Secrets.
2. One line to run in the SQL Editor.
3. The public key, between the quotes after `push` in `js/00-config.js`. Upload that file to GitHub again.

## 4. Check it
1. Sign in as a test player. On an iPhone or iPad, add Hardwood to the Home Screen first and open it from that icon. Apple requires that, on iOS 16.4 or later.
2. Under the to-do list, open **Daily reminder**, pick the next hour, and choose **Turn on notifications**.
3. It arrives a minute or two after the hour. If it doesn't, look at the logs for the `remind` function.

## Good to know
- **To stop all notifications:** run `select cron.unschedule('hardwood-reminders');` in the SQL Editor.
- **Shared iPads:** signing out turns that player's notifications off on that iPad.
- **Off-season:** if Supabase pauses your project, notifications stop until you resume it.
- **Minors:** ask your school whether you need parent permission before sending students notifications.
