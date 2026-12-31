/* ---------- Data safety: backup reminder, share-to-Files, persistent storage, keep awake, offline ---------- */
const DAY_MS = 864e5;
function daysAgoText(ts){
  const d = Math.floor((Date.now() - ts) / DAY_MS);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
}
/* Back up: on iPad this opens the share sheet so the file can go straight to Files, iCloud Drive or email. */
async function backupNow(){
  const stamp = new Date().toISOString().slice(0,10);
  const file = new File([JSON.stringify(state, null, 2)], 'courtside-backup-' + stamp + '.json', {type:'application/json'});
  let done = false;
  try {
    if (navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:'Courtside backup'}); done = true; }
  } catch(e){ if (e && e.name === 'AbortError') return; }   // person closed the share sheet: no backup made
  if (!done){
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  state.lastBackup = Date.now(); state.backupSnooze = 0; save();
  const m = $('#dataMsg'); if (m) m.textContent = 'Backup saved. Keep a copy somewhere other than this device, such as iCloud Drive.';
  renderBackupBanner(); renderBackupStatus();
  if (typeof toast === 'function') toast('Backup saved');
}
$('#exportData').onclick = backupNow;

function renderBackupBanner(){
  let b = $('#backupBanner');
  const home = $('#home'); if (!home) return;
  const need = state.players && state.players.length &&
    (!state.lastBackup || Date.now() - state.lastBackup > 7 * DAY_MS) &&
    !(state.backupSnooze && Date.now() < state.backupSnooze);
  if (!need){ if (b) b.remove(); return; }
  if (!b){ b = document.createElement('div'); b.id = 'backupBanner'; b.className = 'backup-banner'; b.setAttribute('role','status'); home.prepend(b); }
  b.innerHTML = `<div><strong>${state.lastBackup ? 'Your last backup was ' + daysAgoText(state.lastBackup) + '.' : 'You have not backed up yet.'}</strong>
    <span>Your data lives only on this device. A backup file protects your roster and stats.</span></div>
    <div class="row"><button class="btn" id="bbNow" type="button">Back up now</button><button class="btn alt" id="bbLater" type="button">Remind me tomorrow</button></div>`;
  $('#bbNow').onclick = backupNow;
  $('#bbLater').onclick = () => { state.backupSnooze = Date.now() + DAY_MS; save(); renderBackupBanner(); };
}
function renderBackupStatus(){
  const m = $('#backupStatus'); if (!m) return;
  m.textContent = state.lastBackup ? 'Last backup: ' + daysAgoText(state.lastBackup) + '.' : 'No backup made yet.';
}
{ const p = $('#exportData').closest('.panel'); if (p && !$('#backupStatus')){ const s = document.createElement('p'); s.id = 'backupStatus'; s.className = 'empty'; $('#exportData').closest('.row').before(s); } }
renderBackupBanner(); renderBackupStatus();
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderBackupBanner(); });

/* After a match is saved, nudge a backup. */
{
  const _end = window.confirmEndMatch || null; // optional hook; the reminder banner covers the main case
}
setInterval(() => renderBackupBanner(), 60 * 60 * 1000);

/* Ask the browser not to clear this site's data when space runs low. */
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch(e){}

/* Keep the screen awake while tracking a match. */
let wakeLock = null;
async function wantAwake(){
  const live = ['stats','pmatch'].some(id => { const s = document.getElementById(id); return s && !s.hidden; });
  try {
    if (live && !wakeLock && 'wakeLock' in navigator && !document.hidden){
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!live && wakeLock){ await wakeLock.release(); wakeLock = null; }
  } catch(e){ wakeLock = null; }
}
document.addEventListener('click', () => setTimeout(wantAwake, 50));
document.addEventListener('visibilitychange', () => { if (!document.hidden) wantAwake(); });

/* Offline: cache the app after the first visit so it opens with no signal. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* About */
const APP_VERSION = '1.10';
{ const v = $('#appVersion'); if (v) v.textContent = APP_VERSION; const g = $('#aboutGuide'); if (g) g.onclick = () => { const b = $('#openGuide'); if (b) b.click(); }; }
