const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STAT_KEYS = [['kill','Kill',0],['ace','Ace',0],['block','Block',0],['dig','Dig',0],['assist','Assist',0],['error','Error',1]];

let state = {players:[], customDrills:[], hiddenDrills:[], favoriteDrills:[], gameInfo:{}, practicePlans:[], seasonMatches:[], lineup:[null,null,null,null,null,null], rot:0, stats:{}, history:[], board:{}, strokes:[], ratings:{}, savedLineups:[], activeLineupId:null, errorEvents:[]};
/* A signed-in player's device keeps its own small copy, separate from a coach's. */
let STORE_KEY = 'courtside';
try { const w = JSON.parse(localStorage.getItem('courtside-who')); if (w && w.role === 'player'){ STORE_KEY = 'courtside-p'; document.body.classList.add('as-player'); } } catch(e){}
try { const s = JSON.parse(localStorage.getItem(STORE_KEY)); if (s) state = Object.assign(state, s); } catch(e){}
state.savedLineups = state.savedLineups || [];
state.errorEvents = state.errorEvents || [];
state.ratingLog = state.ratingLog || []; state.customDrills = state.customDrills || []; state.hiddenDrills = state.hiddenDrills || []; state.favoriteDrills = state.favoriteDrills || []; state.gameInfo = state.gameInfo || {}; state.practicePlans = state.practicePlans || []; state.seasonMatches = state.seasonMatches || [];
let onSave = null;   // js/33-accounts.js uses this to save online
const localSave = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch(e){} };
const save = () => { localSave(); if (onSave) onSave(); };
const player = id => state.players.find(p => p.id === id);

/* ---------- Tabs ---------- */
const TABS = [['home','Home'],['roster','Roster'],['gameday','Game-day'],['lineup','Lineup'],['lessons','Lessons'],['rotations','Rotations'],['quiz','Quiz'],['stats','Match stats'],['pmatch','Practice match'],['practice','Practice planner'],['drills','Drills'],['board','Whiteboard'],['analytics','Season analytics'],['today','Today'],['mystats','My stats'],['account','Account']];
function showTab(id){
  TABS.forEach(([t]) => $('#'+t).hidden = t !== id);
  document.body.classList.toggle('stats-active', id === 'stats');
  keepAwake(id === 'stats');
  document.querySelectorAll('#tabs button[data-t]').forEach(b => b.setAttribute('aria-current', b.dataset.t === id ? 'page' : 'false'));
  if (id==='home') renderHome();
  if (id==='lineup') renderLineup();
  if (id==='rotations') renderRotations();
  if (id==='stats') renderStats();
  if (id==='board') renderBoard();
  if (id==='gameday') renderGameDay();
  if (id==='practice') renderPractice();
  if (id==='pmatch') pmRender();
  if (id==='analytics') renderAnalytics();
}
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.t) showTab(b.dataset.t);
  if (b.dataset.g){
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    $('#sub-'+b.dataset.g).hidden = !open;
  }
});
document.addEventListener('click', e => { const b=e.target.closest('[data-go]'); if(b) showTab(b.dataset.go); });


/* ---------- Generic drag-and-drop helper ---------- */
function dragify(root,sel,ok,drop){
  let d=null,swallow=false;
  const stop=commit=>{
    const x=d;d=null;if(!x)return;clearTimeout(x.timer);if(!x.active)return;
    x.ghost.remove();x.tile.classList.remove('pm-lifted');if(x.over)x.over.classList.remove('pm-drop');
    swallow=true;setTimeout(()=>swallow=false,400);
    if(commit&&x.over)drop(x.tile,x.over);
  };
  const move=(x,y)=>{
    d.ghost.style.left=(x-d.w/2)+'px';d.ghost.style.top=(y-d.h/2)+'px';
    const el=document.elementFromPoint(x,y),tg=el&&el.closest(sel),good=tg&&tg!==d.tile&&root.contains(tg)&&ok(d.tile,tg)?tg:null;
    if(d.over!==good){if(d.over)d.over.classList.remove('pm-drop');if(good)good.classList.add('pm-drop');d.over=good;}
  };
  const start=(x,y)=>{
    if(!d||d.active)return;d.active=true;d.w=d.tile.offsetWidth;d.h=d.tile.offsetHeight;
    const g=d.tile.cloneNode(true);g.classList.add('pm-ghost');g.style.width=d.w+'px';g.style.height=d.h+'px';
    document.body.appendChild(g);d.ghost=g;d.tile.classList.add('pm-lifted');move(x,y);
  };
  root.addEventListener('pointerdown',e=>{
    const tile=e.target.closest(sel);if(!tile||tile.classList.contains('ms-empty')||tile.hasAttribute('data-nodrag')||(e.pointerType==='mouse'&&e.button!==0))return;
    d={tile,x:e.clientX,y:e.clientY,type:e.pointerType,active:false,over:null};
    if(e.pointerType!=='mouse')d.timer=setTimeout(()=>start(d.x,d.y),300);
  });
  document.addEventListener('pointermove',e=>{
    if(!d)return;
    if(!d.active){
      if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=(d.type==='mouse'?6:12))return;
      if(d.type==='mouse')start(e.clientX,e.clientY);else{clearTimeout(d.timer);d=null;return;}
    }
    move(e.clientX,e.clientY);
  });
  document.addEventListener('pointerup',()=>stop(true));
  document.addEventListener('pointercancel',()=>stop(false));
  document.addEventListener('touchmove',e=>{if(d&&d.active)e.preventDefault();},{passive:false});
  root.addEventListener('click',e=>{if(swallow&&e.target.closest(sel)){e.stopPropagation();e.preventDefault();swallow=false;}},true);
}
