# Courtside

A single-page volleyball coaching app. No build step, and no server unless you turn on accounts: open `index.html` in a browser, or host the folder on GitHub Pages. Data is saved in the browser's local storage.

Hardwood, the basketball app, lives in `hardwood/` and has its own README. Tap the app name at the top of the sidebar to switch. The two keep separate teams, stats and offline caches. `js/40-sport.js` draws that menu and is the same file in both apps.

## Folder layout

```
index.html              page markup (tabs, panels) and the script/style list
css/
  base.css              layout, theme, roster, drills, original match styles
  features.css          court graphics, one-screen match layouts, practice match, analytics
  learn.css             lessons, rotations, quiz, practice runner
  design.css            the look: type, colors, page headings, courts, phone tab bar
  court.css             the court look on top of it: team color, jerseys, floors and the sea dragon. Loaded last
  extras.css            counters, play log, schedule, calendar, reports, trends, guide
fonts/                  Outfit (text), Graduate (jersey numbers) and Sofia Sans (free, Open Font License)
js/   (loaded in this order; all share one global scope)
  01-core.js            state, save/load, helpers, tabs, drag-and-drop helper
  02-roster.js          roster, dated ratings, player profile, attendance helpers
  03-lineup.js          starting six, rotations, saved lineups
  04-stat-basics.js     stat actions, error types
  05-drills.js          drill library and rating buttons
  05-drills-basics.js   the five basics for each skill, with coaching cues and targets
  06-whiteboard.js      whiteboard
  07-live-match.js      live scoring, stat entry, court, net, bench, end match
  08-gameday-home.js    game-day hub and home screen
  09-practice-match.js  Practice match tab: team setup, team maker, two-sided scoring, quick add player
  10-planner.js         practice planner (date, focus, notes, attendance) and drill suggestions
  11-analytics.js       season analytics, player cards, points breakdown
  12-tools.js           backup/restore, print, reset helpers
  13-simulated-season.js  sample data generator
  14-live-extras.js     auto libero, timeouts/subs, play log, detailed stats, set snapshots
  15-schedule-calendar.js  season schedule, practice calendar, practice templates
  16-reports.js         printable report, share summary, CSV export, lineup card
  17-scouting.js        opponent scouting by jersey number
  18-trends.js          set-by-set tables, hitting/pass stats, season trend charts
  19-guide.js           first-use guide
  20-extended-rotation.js  7 or 8 player rotation for live matches
  39-shell.js           page headings, phone tab bar, and which section sits first under the tabs
  40-sport.js           the menu that switches to Hardwood
  41-court-look.js      starting six on Home, and the team color
  99-start.js           first render (must stay last)
```

Modules 14, 16, 17 and 18 extend functions from earlier files by wrapping them
(for example `commitStat`, `awardPoint`, `renderMatch`, `costHTML`), so the core files stay small.

## Putting it on GitHub Pages

Upload the contents of this folder (including `css/` and `js/`) to the root of your repository, then turn on Pages
(Settings, Pages, deploy from the `main` branch, `/ (root)`).

`js/21-teams.js` adds multiple teams (each with its own roster and data). Player photos are stored on each player as a small 200px picture.

## Added in the store-readiness pass
- `manifest.webmanifest`, `sw.js`, `icons/`: install to the Home Screen and open offline (works on a real web address such as GitHub Pages).
- `js/22-safety.js`: backup reminder, share-to-Files backup, keep-screen-awake, persistent storage.
- `js/23-onboarding.js`: first-run card and "add several players at once".
- `privacy.html`: privacy policy (add your support email before publishing).
- `native/` and `STORE-GUIDE.md`: Capacitor project and steps for the App Store.
- `js/24-organize.js`: splits the long tabs (Roster, Game-day, Practice planner, Season analytics) into sub-tabs.
- `js/25-flow.js`: keep-player-selected, undo label, tap feedback, What's next card, search, undo delete, post-match summary, player card, weakest-skill practice.

## Version 1.1: the Learn section
- `js/26-court-model.js`: where all six players stand in every rotation (5-1, 6-2, 4-2), the overlap check, and the drawn court. Change a standard formation here.
- `js/27-rotation-court.js`: Rotations tab with your own players, draggable formations and drawing. Replaces the old static rotation page.
- `js/28-lessons.js`: Lessons tab. Each lesson is a list of steps in the `LESSONS` array.
- `js/29-quiz.js`: Quiz tab. Written questions are in the `BANK` array; rotation, overlap and find-your-spot questions are made from the court model.
- `js/30-practice-run.js`: drill lists and a countdown for saved practices.
- `js/31-match-extras.js`: points by rotation, deciding-set and Illinois settings, team code.
- Learning data is saved in `state.learn`, per team, and is part of the backup file.
- When you change any file, raise the version in `sw.js` (`courtside-v5`) so installed copies update.

## Version 1.2: accounts and the player's home screen
- Accounts are off until you fill in `js/00-config.js`. Follow `accounts/SETUP.md`.
- `accounts/setup.sql`: the database and its privacy rules. The app can only call the `cs_...` functions, and each one checks who is asking.
- `js/32-player-home.js`: the daily to-do list and My stats. `pack()` decides exactly what one player's account receives. Drills are in `TASKS`, fixes for each error type in `TIP`.
- `js/33-accounts.js`: sign-in, saving online, invites and the Player accounts panel.
- `js/vendor/supabase.js`: the Supabase library, version 2.121.0.
- The current version in `sw.js` is `courtside-v10`.

## Version 1.3: defense videos
- `videos/`: six narrated videos (about 45 to 55 seconds, 1080p) with cover pictures.
- `js/34-videos.js`: the video shelf on the Lessons tab, each video's quick check, and the `VIDEOS` list. Add a video by adding its files and an entry there.
- Narration uses the open-source Kokoro voice model (Apache 2.0).

## Version 1.4: skill videos, the hitter's cone and the daily workout
- All the videos share one style. The defense videos name players by position, in the same colors as the whiteboard, and show the hitter's cone and the part the block takes away.
- `videos/sk-*.mp4`: seven basic skills (spike, set, pass, dig, dive, serve, block), each with its own questions in `js/34-videos.js`.
- `js/34-captions.js`: the words for every video. They show under the player and as closed captions.
- `js/35-workout.js`: the daily workout. Exercises are in `X`, and the week is in `DAYS`, Sunday first. Coaches manage it under Roster, Daily workout.

## Version 1.5: receive and offense videos, reads game, demos, coach's week, reminders
- `videos/recv.mp4`, `recvrot`, `overlap`, `ready`, `cover`, `open`: serve receive and offense, with their questions in `js/34-videos.js`.
- `js/36-make-the-call.js`: the game on the Quiz tab. Plays are in `SIT`: where the hitter is, the block, where each spot goes, and why.
- `videos/ex/`: a looping clip and still for each exercise, named after its key in `js/35-workout.js`.
- `js/37-team-week.js`: This week, on the coach's Home tab.
- `js/38-reminders.js`: calendar reminders for everyone, and notifications if you follow `accounts/REMINDERS.md`.

## Version 1.6: new design

Every screen now shares one look, modeled on a paper scoresheet: white pages, thin rules, large condensed numbers, and orange only for the main button and the tab you are on. All courts use the same colors as the videos. The home screen shows the next match, recent results and the team's week. Phones have a tab bar at the bottom. Saved data is unchanged.

## Version 1.7: redrawn videos

All 19 videos and the exercise clips are redrawn as a coach's whiteboard: marker lines, X's and O's, handwriting, and one-color athletes for the skills. Narration, timing and coaching points are the same. To update from 1.6, replace the `videos` folder, `sw.js`, `README.md` and `js/22-safety.js`.

## Where the basics drills come from
Adapted and reworded from these coaching sources. Some targets are our own starting points.
- The Art of Coaching Volleyball: Volleyball Drills, Collection 2 (2017), and its drills for beginning players
- Special Olympics Volleyball Coaching Guide
- Saint Paul Parks and Recreation: 8-week volleyball training plan
- Junior Volleyball Association: article on serving habits
