/* ---------- Added tools ---------- */
var wake = null;
async function keepAwake(on){
  try{
    if (on && 'wakeLock' in navigator && !wake){ wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    else if (!on && wake){ await wake.release(); wake = null; }
  }catch(e){}
}
const armTimers = {};
function armReset(sel, label){
  const b = $(sel);
  if (!armTimers[sel]){ b.textContent = 'Tap again to confirm'; armTimers[sel] = setTimeout(() => { armTimers[sel] = null; b.textContent = label; }, 4000); return false; }
  clearTimeout(armTimers[sel]); armTimers[sel] = null; b.textContent = label; return true;
}
$('#exportData').onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'courtside-backup-' + new Date().toISOString().slice(0,10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('#dataMsg').textContent = 'Backup file saved to your downloads.';
};
$('#importBtn').onclick = () => $('#importData').click();
$('#importData').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try{
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.players)) throw new Error('bad');
      localStorage.setItem(STORE_KEY, JSON.stringify(d)); if (onSave) onSave();
      $('#dataMsg').textContent = 'Data restored. Reloading…';
      setTimeout(() => location.reload(), 600);
    }catch(err){ $('#dataMsg').textContent = 'That file is not a Courtside backup.'; }
  };
  r.readAsText(f); e.target.value = '';
};
$('#printSheet').onclick = () => window.print();
