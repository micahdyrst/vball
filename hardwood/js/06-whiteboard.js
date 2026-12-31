/* ---------- Whiteboard ---------- */
const POS_ABBR = {'Point guard':'PG','Shooting guard':'SG','Small forward':'SF','Power forward':'PF','Center':'C'};
const POS_COLOR = {'Point guard':'#2563eb','Shooting guard':'#facc15','Small forward':'#15803d','Power forward':'#dc2626','Center':'#7c3aed'};
const dotHTML = p => p.photo ? `<span class="circ photo" data-n="${esc(p.num ?? '')}" style="background-color:${POS_COLOR[p.pos] || '#6b7280'};background-image:url(${p.photo});border-color:${POS_COLOR[p.pos] || '#6b7280'}" role="img" aria-label="${esc(p.name)}"></span><span class="lbl">${esc(p.name.split(' ')[0])}</span>` : `<span class="circ" style="background:${POS_COLOR[p.pos] || '#6b7280'};color:${POS_COLOR[p.pos] === '#facc15' ? '#111' : '#fff'}">${esc(p.num ?? p.name.slice(0,1))}</span><span class="lbl">${esc(p.name.split(' ')[0])}</span>`;
/* A sleeveless jersey in the team's color, with the number on the chest */
const jersey = p => `<span class="circ jsy" aria-hidden="true"><u>${esc(p.num ?? p.name.slice(0,1))}</u></span>`;
const jerseyHTML = p => jersey(p) + `<span class="lbl">${esc(p.name.split(' ')[0])}</span>`;
const roleHTML = p => POS_ABBR[p.pos] ? `<span class="ms-role" style="--pc:${POS_COLOR[p.pos]};--pt:${POS_COLOR[p.pos] === '#facc15' ? '#14282a' : '#fff'}">${POS_ABBR[p.pos]}</span>` : '';
const cv = $('#cv'), ctx = cv.getContext('2d');
let penColor = '#12281f', cur = null;
state.boardView = state.boardView || 'half';
/* 1 foot = u pixels. Half court sits basket up in the middle; full court runs left to right. */
function drawCourt(){
  const c = ctx, full = state.boardView === 'full';
  c.fillStyle = '#fff'; c.fillRect(0,0,720,440);
  const hoop = (ox,oy,u,a) => { // draws one basket's markings. (ox,oy) is the middle of the baseline, a turns it
    c.save(); c.translate(ox,oy); c.rotate(a); c.scale(u,u); c.lineWidth = 2/u; c.strokeStyle = '#c9a877';
    c.fillStyle = '#f2dcb4'; c.fillRect(-6,0,12,19); c.strokeRect(-6,0,12,19);
    c.beginPath(); c.arc(0,19,6,0,Math.PI); c.stroke();
    c.beginPath(); c.moveTo(-19.75,0); c.lineTo(-19.75,5.25); c.arc(0,5.25,19.75,Math.PI,0,true); c.lineTo(19.75,0); c.stroke();
    c.strokeStyle = '#12281f'; c.lineWidth = 3.5/u; c.beginPath(); c.moveTo(-3,4); c.lineTo(3,4); c.stroke();
    c.strokeStyle = '#d9500a'; c.lineWidth = 3/u; c.beginPath(); c.arc(0,5.25,.95,0,7); c.stroke(); c.restore();
  };
  if (full){ const u = 7.9, x = 28, y = 8; c.fillStyle = '#fbf0dc'; c.fillRect(x,y,84*u,45*u); c.strokeStyle = '#c9a877'; c.lineWidth = 2; c.strokeRect(x,y,84*u,45*u);
    c.beginPath(); c.moveTo(x+42*u,y); c.lineTo(x+42*u,y+45*u); c.stroke(); c.beginPath(); c.arc(x+42*u,y+22.5*u,6*u,0,7); c.stroke();
    hoop(x,y+22.5*u,u,-Math.PI/2); hoop(x+84*u,y+22.5*u,u,Math.PI/2); }
  else { const u = 8.7, x = 360-25*u, y = 8; c.fillStyle = '#fbf0dc'; c.fillRect(x,y,50*u,41*u); c.strokeStyle = '#c9a877'; c.lineWidth = 2; c.strokeRect(x,y,50*u,41*u);
    c.beginPath(); c.arc(360,y+41*u,6*u,Math.PI,0); c.stroke(); hoop(360,y,u,0); }
  c.strokeStyle = '#dbe4e4'; c.lineWidth = 1; c.beginPath(); c.moveTo(20,372); c.lineTo(700,372); c.stroke();
}
function redraw(){
  drawCourt(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 3;
  [...state.strokes, ...(cur ? [cur] : [])].forEach(st => {
    ctx.strokeStyle = st.c; ctx.beginPath();
    st.pts.forEach((q,i) => i ? ctx.lineTo(q[0],q[1]) : ctx.moveTo(q[0],q[1]));
    if (st.pts.length === 1) ctx.lineTo(st.pts[0][0]+.1, st.pts[0][1]);
    ctx.stroke();
  });
}
function renderBoard(){
  redraw(); $('#courtView').textContent = state.boardView === 'full' ? 'Show half court' : 'Show full court';
  const n = state.players.length;
  const sorted = [...state.players].sort((a,b) => (a.num??999)-(b.num??999));
  const step = Math.min(0.08, 0.9 / Math.max(n,1));
  $('#boardHint').textContent = n ? 'Drag a dot to move a player. Draw lines with your mouse or finger.' : 'Add players on the Roster tab to see them here.';
  $('#legend').innerHTML = POSITIONS.map(o => `<span class="lg"><i style="background:${POS_COLOR[o]}"></i>${o}</span>`).join('');
  $('#dots').innerHTML = sorted.map((p,i) => {
    const q = state.board[p.id] || {x: 0.05 + i*step, y: 0.91};
    return `<div class="dot" data-id="${p.id}" style="left:${q.x*100}%;top:${q.y*100}%">${dotHTML(p)}</div>`;
  }).join('');
}
let drag = null;
$('#dots').addEventListener('pointerdown', e => {
  const d = e.target.closest('.dot'); if (!d) return;
  d.setPointerCapture(e.pointerId); drag = {el:d, id:d.dataset.id, pos:null}; d.classList.add('drag'); e.preventDefault();
});
$('#dots').addEventListener('pointermove', e => {
  if (!drag) return;
  const r = $('#boardWrap').getBoundingClientRect();
  const x = Math.min(.97, Math.max(.03, (e.clientX-r.left)/r.width));
  const y = Math.min(.94, Math.max(.05, (e.clientY-r.top)/r.height));
  drag.el.style.left = x*100 + '%'; drag.el.style.top = y*100 + '%'; drag.pos = {x,y};
});
['pointerup','pointercancel'].forEach(ev => $('#dots').addEventListener(ev, () => {
  if (!drag) return;
  drag.el.classList.remove('drag');
  if (drag.pos){ state.board[drag.id] = drag.pos; save(); }
  drag = null;
}));
const cpos = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX-r.left)*720/r.width*10)/10, Math.round((e.clientY-r.top)*440/r.height*10)/10]; };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); cur = {c:penColor, pts:[cpos(e)]}; redraw(); });
cv.addEventListener('pointermove', e => { if (cur){ cur.pts.push(cpos(e)); redraw(); } });
['pointerup','pointercancel'].forEach(ev => cv.addEventListener(ev, () => { if (cur){ state.strokes.push(cur); cur = null; save(); redraw(); } }));
const PENS = [['#12281f','Black'],['#2563eb','Blue'],['#dc2626','Red']];
$('#boardTools').innerHTML = PENS.map(([c,n]) => `<button class="swatch" style="background:${c}" data-c="${c}" aria-label="${n} pen" aria-pressed="${c===penColor}"></button>`).join('') +
  '<button class="btn alt" id="courtView"></button><button class="btn alt" id="undoStroke">Undo line</button><button class="btn alt" id="clearLines">Clear lines</button><button class="btn alt" id="resetDots">Reset dots</button><button class="btn alt" id="exportBoard">Export board</button>';
$('#boardTools').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.c){ penColor = t.dataset.c; document.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-pressed', b === t)); }
  if (t.id === 'courtView'){ state.boardView = state.boardView === 'full' ? 'half' : 'full'; save(); renderBoard(); }
  if (t.id === 'undoStroke'){ state.strokes.pop(); save(); redraw(); }
  if (t.id === 'clearLines'){ state.strokes = []; save(); redraw(); }
  if (t.id === 'resetDots'){ state.board = {}; save(); renderBoard(); }
  if (t.id === 'exportBoard') exportWhiteboard();
});
function exportWhiteboard(){
  const out=document.createElement('canvas');out.width=720;out.height=440;
  const c=out.getContext('2d');c.drawImage(cv,0,0);
  const sorted=[...state.players].sort((a,b)=>(a.num??999)-(b.num??999));
  sorted.forEach((p,i)=>{
    const q=state.board[p.id]||{x:0.05+i*Math.min(0.08,0.9/Math.max(sorted.length,1)),y:0.91};
    const x=q.x*720,y=q.y*440,color=POS_COLOR[p.pos]||'#6b7280';
    c.beginPath();c.arc(x,y,19,0,Math.PI*2);c.fillStyle=color;c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();
    c.fillStyle=color==='#facc15'?'#111':'#fff';c.font='600 15px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(String(p.num??p.name.slice(0,1)),x,y);
    c.fillStyle='#12281f';c.font='11px system-ui';c.fillText(p.name.split(' ')[0],x,y+29);
  });
  out.toBlob(b=>{if(b)saveFile(new File([b],'hardwood-whiteboard.png',{type:'image/png'}),'Whiteboard saved to your downloads.');},'image/png');
}
