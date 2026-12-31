# Hardwood

A basketball coaching app. It sits in the `hardwood/` folder of the Courtside site, and the app name in the sidebar switches between the two. No build step, and no server unless you turn on accounts: open `index.html` in a browser, or host the folder on GitHub Pages. Data is saved in the browser.

It is a separate app from the volleyball one. It uses its own storage names, offline cache and database function names, so both can live on the same web address and even in the same Supabase project.

## Folder layout

```
index.html              page markup and the list of styles and scripts
css/                    base, features, extras, icons, theme and learn are shared styles
  design.css            the look: type, colors, page headings, phone tab bar
  game.css              the court, live game, scrimmage, box scores, sets and quiz boards
  court.css             the court look: team color, jerseys, wood floors and the sea dragon. Loaded last
js/                     loaded in number order; all share one global scope
  00-config.js          turns on accounts (empty until you fill it in)
  01-core.js            saved data, helpers, tabs, drag and drop
  02-roster.js          roster, dated ratings, player profile
  03-lineup.js          starting five, saved lineups, minutes plan
  04-game-math.js       every stat. runGame() works out a whole game from its list of events
  05-drills.js          drill library
  05-drills-basics.js   the five basics for each skill, with coaching cues and targets
  06-whiteboard.js      whiteboard, half or full court
  07-live-game.js       live game: score, shots, fouls, clock, subs, play log, scouting
  08-gameday-home.js    game day and home
  09-scrimmage.js       two teams from your roster
  10-planner.js         practice planner
  11-season.js          season overview, shot chart, trends, history, totals, best fives, scouting
  12, 13                backup and restore, simulated season
  15-schedule-calendar  schedule and practice calendar
  16-reports.js         printed report, share text, CSV, lineup card
  19 to 25              guide, teams, backups, first run, sub-tabs, search, game summary, player card
  26-court-model.js     HB: where all five players stand in every offense and defense
  27-sets.js            Sets tab
  28-lessons.js         lessons (LESSONS)
  29-quiz.js            quiz (BANK, plus questions made from the court model)
  30-practice-run.js    practice drill lists and timer
  31-team-code.js       share a roster and formations as text
  32-player-home.js     the player's daily list and stats. pack() decides what one player's account receives
  33-accounts.js        sign-in and saving online
  34-captions, 34-videos  words, questions and shelves for the videos
  35-workout.js         daily workout
  36-make-the-call.js   the decision game
  37-team-week.js       the coach's weekly summary
  38-reminders.js       workout reminders
  39-shell.js           page headings and phone tab bar
  40-sport.js           the menu that switches to Courtside
  41-court-look.js      starting five on Home, and the team color
videos/                 19 narrated videos with covers. videos/ex/ has a loop for each exercise
accounts/               database setup and guides (SETUP.md, REMINDERS.md)
```

## How a game is saved

`state.game.ev` is a list of events, such as `{k:'m2', p:'player id', x, y, c}`. The score, box score, fouls, minutes, plus-minus and shot chart are all worked out from that list, so fixing or deleting one play fixes everything. When a game ends, the totals go to `state.seasonMatches`.

Default rules are high school: four 8-minute quarters, 4-minute overtimes, two free throws from the fifth team foul each quarter, out on five fouls. Change them under Live game, Setup.

## Putting it on GitHub Pages

It is served along with Courtside, at the same address with `hardwood/` on the end. The App Store project in `../native` includes both apps.

When you change any file, raise the number in `sw.js` (`hardwood-v4`) so installed copies update.

## Accounts and reminders

Both are off until you follow `accounts/SETUP.md` and `accounts/REMINDERS.md`. Never put a secret or `service_role` key in `js/00-config.js`.

Narration uses the open-source Kokoro voice model (Apache 2.0). Fonts are Outfit, Graduate and Sofia Sans (Open Font License).

## Where the basics drills come from
Adapted and reworded from these coaching sources. Some targets are our own starting points.
- Breakthrough Basketball: shooting progression, defensive drills and Mikan variations
- YMCA of Northwest North Carolina: youth basketball drills and practice plans
- Youth Sports Coaching: four-phase ball handling sequence
- Jr. NBA practice plans
