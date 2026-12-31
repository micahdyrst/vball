/* ---------- First-use guide ---------- */
const GUIDE_ITEMS=[
  ['Track a game','Open Live game. Tap a player, then what happened. It works the other way round too. Made shots add to the score.'],
  ['Mark shots','Tap the court where the shot came from, then the shooter, then Made or Missed. It works out twos and threes, and builds a shot chart.'],
  ['Follow-ups','After a shot, foul or turnover you\u2019ll be asked one quick question. Answer it, or just carry on with the next play.'],
  ['Their team','Use the buttons beside their score. Add their jersey numbers in Scout to see who\u2019s hurting you.'],
  ['Subs, fouls and minutes','Subs swaps players in and out. Start the clock and it keeps minutes too. It warns you when a player fouls out.'],
  ['Fix mistakes','Undo reverses the last thing. The play log can change or delete any play, and every stat updates to match.'],
  ['Learn','Lessons teach skills and where to stand. Sets shows your own players in each offense and defense. Quiz brings back what each player missed.'],
  ['Plan and review','Rate players in Drills and it suggests what to work on. Plan practices, run a scrimmage, and see shooting, trends and your best fives in Season.']
];
function showGuide(){
  if(document.getElementById('guideModal')) return;
  const d=document.createElement('div'); d.id='guideModal'; d.className='pm-modal';
  d.innerHTML=`<div class="ms-panel wide" role="dialog" aria-label="How Hardwood works"><h2>How Hardwood works</h2><ol class="guide-list">${GUIDE_ITEMS.map(([t,x])=>`<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol><button class="btn" type="button" data-guide-close>Got it</button></div>`;
  d.addEventListener('click',e=>{ if(e.target===d||e.target.closest('[data-guide-close]')){ d.remove(); state.guideSeen=true; save(); } });
  document.body.appendChild(d);
}
$('#openGuide').onclick=showGuide;
if(!state.guideSeen && !navigator.webdriver) setTimeout(showGuide,700);
