/* Courtside offline cache. Hardwood, in hardwood/, has its own worker and cache, so this one leaves both alone.
   Network first so updates arrive as soon as you are online; cache when you are not. */
const CACHE = 'courtside-v15';
const FILES = ["./", "index.html", "privacy.html", "manifest.webmanifest", "css/base.css", "css/extras.css", "css/features.css", "css/icons.css", "css/theme.css", "css/learn.css", "css/design.css", "css/court.css", "fonts/outfit.woff2", "fonts/graduate.woff2", "icons/dragon-rise.svg", "icons/dragon-swim.svg", "icons/dragon-curl.svg", "fonts/sofia-sans.woff2", "fonts/sofia-sans-xc.woff2", "icons/apple-touch-icon.png", "icons/icon-1024.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "js/00-config.js", "js/vendor/supabase.js", "js/01-core.js", "js/02-roster.js", "js/03-lineup.js", "js/04-stat-basics.js", "js/05-drills.js", "js/05-drills-basics.js", "js/06-whiteboard.js", "js/07-live-match.js", "js/08-gameday-home.js", "js/09-practice-match.js", "js/10-planner.js", "js/11-analytics.js", "js/12-tools.js", "js/13-simulated-season.js", "js/14-live-extras.js", "js/15-schedule-calendar.js", "js/16-reports.js", "js/17-scouting.js", "js/18-trends.js", "js/19-guide.js", "js/20-extended-rotation.js", "js/21-teams.js", "js/22-safety.js", "js/23-onboarding.js", "js/24-organize.js", "js/25-flow.js", "js/26-court-model.js", "js/27-rotation-court.js", "js/28-lessons.js", "js/29-quiz.js", "js/30-practice-run.js", "js/31-match-extras.js", "js/32-player-home.js", "js/33-accounts.js", "js/34-captions.js", "js/34-videos.js", "js/35-workout.js", "js/36-make-the-call.js", "js/37-team-week.js", "js/38-reminders.js", "js/39-shell.js", "js/40-sport.js", "js/41-court-look.js", "js/99-start.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('courtside-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.url.startsWith(self.registration.scope + 'hardwood/')) return;
  if (/\.mp4$/.test(new URL(e.request.url).pathname)) return;   // videos stream from the site and are not kept offline
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});

/* daily reminder: show the message, and open Courtside when it is tapped */
self.addEventListener('push', e => { let n = {}; try { n = e.data.json().notification || {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(n.title || 'Time for your workout', { body: n.body || '', icon: 'icons/icon-192.png', tag: 'workout' })); });
self.addEventListener('notificationclick', e => { e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => { const c = w.find(x => x.url.startsWith(self.registration.scope) && !x.url.startsWith(self.registration.scope + 'hardwood/')); return c ? c.focus() : clients.openWindow(self.registration.scope); })); });
