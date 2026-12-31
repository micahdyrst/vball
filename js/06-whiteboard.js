/* ---------- Whiteboard ---------- */
const POS_ABBR = {'Outside hitter':'OH','Middle blocker':'MB','Setter':'S','Opposite':'OPP','Libero':'L','Defensive specialist':'DS'};
const POS_COLOR = {'Outside hitter':'#2563eb','Middle blocker':'#dc2626','Setter':'#facc15','Opposite':'#facc15','Libero':'#dc2626','Defensive specialist':'#0891b2'};
const dotHTML = p => p.photo ? `<span class="circ photo" data-n="${esc(p.num ?? '')}" style="background-color:${POS_COLOR[p.pos] || '#6b7280'};background-image:url(${p.photo});border-color:${POS_COLOR[p.pos] || '#6b7280'}" role="img" aria-label="${esc(p.name)}"></span><span class="lbl">${esc(p.name.split(' ')[0])}</span>` : `<span class="circ" style="background:${POS_COLOR[p.pos] || '#6b7280'};color:${POS_COLOR[p.pos] === '#facc15' ? '#111' : '#fff'}">${esc(p.num ?? p.name.slice(0,1))}</span><span class="lbl">${esc(p.name.split(' ')[0])}</span>`;
/* A jersey in the team's color, with the number on the chest. The libero's is the opposite color. */
const jersey = p => `<span class="circ jsy${p.pos === 'Libero' ? ' lib' : ''}" aria-hidden="true"><i>${esc(p.num ?? p.name.slice(0,1))}</i></span>`;
const jerseyHTML = p => jersey(p) + `<span class="lbl">${esc(p.name.split(' ')[0])}</span>`;
const roleHTML = p => POS_ABBR[p.pos] ? `<span class="ms-role" style="--pc:${POS_COLOR[p.pos]};--pt:${POS_COLOR[p.pos] === '#facc15' ? '#14282a' : '#fff'}">${POS_ABBR[p.pos]}</span>` : '';
const cv = $('#cv'), ctx = cv.getContext('2d');
let penColor = '#0f1f3d', cur = null;
function drawCourt(){
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,720,440);
  ctx.fillStyle = '#fbe9de'; ctx.fillRect(20,20,680,320);
  ctx.strokeStyle = '#d9a283'; ctx.lineWidth = 2; ctx.strokeRect(20,20,680,320);
  ctx.beginPath(); ctx.moveTo(247,20); ctx.lineTo(247,340); ctx.moveTo(473,20); ctx.lineTo(473,340); ctx.stroke();
  ctx.strokeStyle = '#14282a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(360,8); ctx.lineTo(360,352); ctx.stroke();
  ctx.strokeStyle = '#dbe3f0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(20,360); ctx.lineTo(700,360); ctx.stroke();
  ctx.fillStyle = '#5b6b86'; ctx.font = '600 14px "Sofia Sans", sans-serif';
}
function redraw(){
  drawCourt(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 3;
  [...state.strokes, ...(cur ? [cur] : [])].forEach(st => {
    ctx.strokeStyle = ({'#111111':'#0f1f3d','#f3f4f6':'#0f1f3d','#fbbf24':'#6d4aff','#38bdf8':'#2563eb'})[st.c] || st.c; ctx.beginPath();
    st.pts.forEach((q,i) => i ? ctx.lineTo(q[0],q[1]) : ctx.moveTo(q[0],q[1]));
    if (st.pts.length === 1) ctx.lineTo(st.pts[0][0]+.1, st.pts[0][1]);
    ctx.stroke();
  });
}
function renderBoard(){
  redraw();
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
const PENS = [['#0f1f3d','Navy'],['#6d4aff','Violet'],['#dc2626','Red']];
$('#boardTools').innerHTML = PENS.map(([c,n]) => `<button class="swatch" style="background:${c}" data-c="${c}" aria-label="${n} pen" aria-pressed="${c===penColor}"></button>`).join('') +
  '<button class="btn alt" id="undoStroke">Undo line</button><button class="btn alt" id="clearLines">Clear lines</button><button class="btn alt" id="resetDots">Reset dots</button><button class="btn alt" id="exportBoard">Export board</button>';
$('#boardTools').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.c){ penColor = t.dataset.c; document.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-pressed', b === t)); }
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
    c.fillStyle='#0f1f3d';c.font='11px system-ui';c.fillText(p.name.split(' ')[0],x,y+29);
  });
  out.toBlob(b=>{if(b)saveFile(new File([b],'courtside-whiteboard.png',{type:'image/png'}),'Whiteboard saved to your downloads.');},'image/png');
}
