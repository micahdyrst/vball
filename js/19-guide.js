/* ---------- First-use guide ---------- */
const GUIDE_ITEMS=[
  ['Start a match','Open Match stats and tap the score box of the team that serves first. Tap a score box any time after that to add a point.'],
  ['Record stats','Tap a player, then what happened (or the action, then the player). Kills, aces and blocks score for you. Errors score for the other team.'],
  ['Move players','Press and hold a player, then drag them onto another spot to swap. Tap the bench picture to see the bench, then drag a bench player onto the court.'],
  ['Switch sides','Drag the net to the other side of the court to show which side your team is on. The server spot moves with it.'],
  ['Fix mistakes','Undo reverses the last action. Play log lets you fix the player on an older stat, give a hand-added point to the other team, or delete it.'],
  ['Setup options','Setup has auto libero, detailed stats for hitting % and pass ratings, and the substitution limit. Scout tracks opponent jersey numbers.'],
  ['Learn','Lessons explain where to stand and why. Rotations shows your own players in every rotation. Quiz tests the basics and brings back what each player missed.'],
  ['Plan and review','Rate players in Drills, which also suggests drills for your weakest skills. Plan practices in Practice planner, run a two-sided scrimmage in Practice match, and see trends and reports in Season analytics.']
];
function showGuide(){
  if(document.getElementById('guideModal')) return;
  const d=document.createElement('div'); d.id='guideModal'; d.className='pm-modal';
  d.innerHTML=`<div class="ms-panel wide" role="dialog" aria-label="How Courtside works"><h2>How Courtside works</h2><ol class="guide-list">${GUIDE_ITEMS.map(([t,x])=>`<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol><button class="btn" type="button" data-guide-close>Got it</button></div>`;
  d.addEventListener('click',e=>{ if(e.target===d||e.target.closest('[data-guide-close]')){ d.remove(); state.guideSeen=true; save(); } });
  document.body.appendChild(d);
}
$('#openGuide').onclick=showGuide;
if(!state.guideSeen && !navigator.webdriver) setTimeout(showGuide,700);
