/* ---------- Roster ---------- */
const POSITIONS = ['Outside hitter','Middle blocker','Setter','Opposite','Libero','Defensive specialist'];
let editId = null;
let selectedRosterPlayer = null;
let editPhoto = undefined;   // undefined = unchanged, '' = removed, data URL = new photo
let newPhoto = '';
/* Player photos are cropped to a square and shrunk to 200px so they stay small in browser storage. */
function photoFromFile(file){
  return new Promise((res,rej)=>{
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{const S=200,c=document.createElement('canvas');c.width=c.height=S;const s=Math.min(img.width,img.height);
      c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,S,S);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.82));};
    img.onerror=()=>{URL.revokeObjectURL(url);rej();};
    img.src=url;
  });
}
function avatarHTML(p,size,photoOverride){
  const ph = photoOverride===undefined ? p.photo : photoOverride;
  const cls='avatar'+(size?' '+size:'');
  if (ph) return `<span class="${cls}" style="background-image:url(${ph})" role="img" aria-label="Photo of ${esc(p.name)}"></span>`;
  if (p.pos && typeof jersey === 'function') return `<span class="${size==='lg'?'jlg':'jsm'}">${jersey(p)}</span>`;
  const col = (typeof POS_COLOR!=='undefined' && POS_COLOR[p.pos]) || '#6b7280';
  return `<span class="${cls}" style="background-color:${col};color:${col==='#facc15'?'#111':'#fff'}" aria-hidden="true">${esc((p.name||'?').trim().slice(0,1).toUpperCase())}</span>`;
}
function editPhotoCell(p){
  const cur = editPhoto===undefined ? p.photo : editPhoto;
  return `<div class="ph-pick" id="editPhotoBox">${avatarHTML(p,'',cur||'')}<div class="ph-col"><label class="ph-btn">${cur?'Change':'Add photo'}<input type="file" accept="image/*" hidden data-photo-edit="1"></label>${cur?'<button type="button" class="ph-rm" data-photo-rm="1">Remove</button>':''}</div></div>`;
}
function renderRoster(){
  const el = $('#rosterList');
  if (!state.players.length){ el.innerHTML = '<p class="empty">No players yet. Add your first player on the Add players tab.</p>'; $('#playerProfile').hidden = true; return; }
  const sorted = [...state.players].sort((a,b) => (a.num??999)-(b.num??999));
  el.innerHTML = '<table><tr><th></th><th>#</th><th>Name</th><th>Position</th><th></th></tr>' + sorted.map(p => p.id === editId
    ? `<tr><td>${editPhotoCell(p)}</td><td><input data-f="num" type="number" min="0" max="99" value="${esc(p.num ?? '')}" style="width:70px" aria-label="Number"></td>
       <td><input data-f="name" value="${esc(p.name)}" aria-label="Name"></td>
       <td><select data-f="pos" aria-label="Position">${POSITIONS.map(o => `<option ${o===p.pos?'selected':''}>${o}</option>`).join('')}</select></td>
       <td><div class="row" style="flex-wrap:nowrap"><button class="btn" data-save="${p.id}">Save</button><button class="btn alt" data-cancel="1">Cancel</button></div></td></tr>`
    : `<tr class="roster-player-row"><td>${avatarHTML(p)}</td><td>${esc(p.num ?? '')}</td><td><button type="button" class="player-name-link" data-profile="${p.id}" aria-label="View ${esc(p.name)}'s drill history and skill averages">${esc(p.name)}</button></td><td>${esc(p.pos)}</td>
       <td><div class="row" style="flex-wrap:nowrap"><button class="btn alt" data-edit="${p.id}">Edit</button><button class="btn del" data-del="${p.id}">Remove</button></div></td></tr>`
  ).join('') + '</table>';
  if (editId) el.querySelector('[data-f=name]').focus();
  if (selectedRosterPlayer && player(selectedRosterPlayer)) renderPlayerProfile(selectedRosterPlayer);
  else $('#playerProfile').hidden = true;
}

// A player is listed as having completed a drill when a coach has entered their 1–10 drill rating.
// Receiving and Ball Control drill ratings are grouped into Defense for the requested skill summary.
const PROFILE_SKILLS = [
  {name:'Hitting', categories:['Hitting']},
  {name:'Setting', categories:['Setting']},
  {name:'Defense', categories:['Defense','Receiving','Ball Control']},
  {name:'Serving', categories:['Serving']},
  {name:'Blocking', categories:['Blocking']}
];
/* ---------- Dated ratings, progress, attendance ---------- */
const todayStr=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);};
const daysBetween=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const EVAL_DAYS=21;
function logRating(pid,drill,r){state.ratingLog.push({p:pid,d:drill,r,t:todayStr()});}
function migrateRatings(){
  const have=new Set(state.ratingLog.map(e=>e.d+'|'+e.p));
  Object.entries(state.ratings||{}).forEach(([d,m])=>Object.entries(m).forEach(([p,r])=>{if(!have.has(d+'|'+p)){state.ratingLog.push({p,d,r,t:null});have.add(d+'|'+p);}}));
}
migrateRatings();
const skillOfDrill=name=>{const d=DRILLS.find(x=>x[0]===name);return d?PROFILE_SKILLS.find(s=>s.categories.includes(d[1]))||null:null;};
function lastEval(pid){let m=null;state.ratingLog.forEach(e=>{if(e.p===pid&&e.t&&(!m||e.t>m))m=e.t;});return m;}
function lastSkillEval(pid,skill){let m=null;state.ratingLog.forEach(e=>{if(e.p===pid&&e.t&&skillOfDrill(e.d)===skill&&(!m||e.t>m))m=e.t;});return m;}
function skillSeries(pid,skill){
  const by={};
  state.ratingLog.forEach(e=>{if(e.p!==pid||!e.t||skillOfDrill(e.d)!==skill)return;(by[e.t]=by[e.t]||[]).push(e.r);});
  return Object.keys(by).sort().map(t=>({t,avg:by[t].reduce((a,b)=>a+b,0)/by[t].length}));
}
function sparkSVG(series){
  if(series.length<2)return '';
  const w=90,h=26,pts=series.map((s,i)=>[2+i*(w-4)/(series.length-1),h-3-(s.avg-1)/9*(h-6)]);
  const last=pts[pts.length-1];
  return `<svg viewBox="0 0 ${w} ${h}" class="spark" aria-hidden="true"><polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="#13804e" stroke-width="2" stroke-linejoin="round"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3" fill="#13804e"/></svg>`;
}
function ratedNote(name,pid){
  if(!(state.ratings[name]||{})[pid])return 'Not rated yet';
  const e=[...state.ratingLog].reverse().find(x=>x.d===name&&x.p===pid);
  return e&&e.t?'rated '+e.t:'rated, date unknown';
}
function attStats(pid){let n=0,present=0;state.practicePlans.forEach(pl=>{if(pl.att){n++;if(!pl.att.absent.includes(pid))present++;}});return {n,present};}
function getPlayerDrillRecords(id){
  return DRILLS.map((d, idx) => {
    const rating = state.ratings[d[0]] && state.ratings[d[0]][id];
    return rating ? {name:d[0], category:d[1], rating, index:idx} : null;
  }).filter(Boolean);
}
function renderPlayerProfile(id){
  const p = player(id);
  if (!p) { $('#playerProfile').hidden = true; return; }
  selectedRosterPlayer = id;
  const records = getPlayerDrillRecords(id);
  $('#profileAvatar').innerHTML = avatarHTML(p,'lg');
  $('#profileName').textContent = `${p.num != null ? '#'+p.num+' ' : ''}${p.name}`;
  {const le=lastEval(id),att=attStats(id);
  $('#profileMeta').textContent=[p.pos||'Player',!records.length?'Not evaluated yet':le?`Last evaluated ${niceDate(le)} (${daysBetween(le,todayStr())} days ago)`:'Evaluation date unknown',att.n?`Attendance ${att.present} of ${att.n} practices (${Math.round(att.present/att.n*100)}%)`:'No attendance recorded'].join('. ');}
  const chartColors = ['#e11d48','#2563eb','#059669','#d97706','#7c3aed'];
  const chartData = PROFILE_SKILLS.map((skill,i)=>{const values=records.filter(r=>skill.categories.includes(r.category)).map(r=>r.rating);return {name:skill.name,value:values.length?values.reduce((a,b)=>a+b,0)/values.length:0,count:values.length,color:chartColors[i]};});
  // Radar/spider chart: each spoke is a skill, scored from 0–10 using drill-rating averages.
  const cx=130, cy=119, radius=76;
  const pointAt=(value,index,r=radius)=>{const angle=(-90+index*360/chartData.length)*Math.PI/180;const rr=r*(value/10);return [cx+Math.cos(angle)*rr,cy+Math.sin(angle)*rr];};
  const ring=(score)=>chartData.map((_,i)=>{const [x,y]=pointAt(score,i);return `${x.toFixed(1)},${y.toFixed(1)}`;}).join(' ');
  const grid=[2,4,6,8,10].map(score=>`<polygon points="${ring(score)}" fill="none" stroke="#687080" stroke-opacity="${score===10?'.65':'.32'}" stroke-width="${score===10?1.1:.7}"/>`).join('');
  const axes=chartData.map((item,i)=>{const [x,y]=pointAt(10,i);return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#687080" stroke-opacity=".55" stroke-width=".8"/>`;}).join('');
  const values=chartData.map((item,i)=>pointAt(item.value,i));
  const polygon=values.filter((_,i)=>chartData[i].count).map(([x,y])=>`${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const dots=values.map(([x,y],i)=>!chartData[i].count?'':`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#13804e"/>`).join('');
  const labels=chartData.map((item,i)=>{const [x,y]=pointAt(10,i,99);const anchor=x<cx-12?'end':x>cx+12?'start':'middle';const dy=y<cy-55?'-2':y>cy+55?'11':'4';return `<text x="${x.toFixed(1)}" y="${(y+Number(dy)).toFixed(1)}" text-anchor="${anchor}" fill="${item.count?'#10203f':'#5a6781'}" font-size="12" font-weight="600">${item.name}</text>`;}).join('');
  const scaleLabels=[2,4,6,8,10].map(score=>`<text x="${cx+4}" y="${(cy-radius*score/10+3).toFixed(1)}" fill="#5a6781" font-size="8">${score===10?10:''}</text>`).join('');
  $('#profileAbilityChart').innerHTML=`${grid}${axes}<polygon points="${polygon}" fill="#13804e" fill-opacity=".24" stroke="#13804e" stroke-width="2" stroke-linejoin="round"/>${dots}${labels}${scaleLabels}`;
  $('#profileAbilityLegend').innerHTML=chartData.map(x=>`<div class="ability-key"><i class="ability-dot" style="background:${x.color}"></i><span>${x.name}</span><strong>${x.count?x.value.toFixed(1):'<small>Not evaluated</small>'}</strong></div>`).join('');
  $('#profileSkills').innerHTML = PROFILE_SKILLS.map(skill => {
    const scores = records.filter(r => skill.categories.includes(r.category)).map(r => r.rating);
    const avg = scores.length ? (scores.reduce((sum,n)=>sum+n,0)/scores.length).toFixed(1) : '—';
    const count = scores.length;
    return `<div class="profile-skill"><span>${skill.name}</span><strong>${avg}<small>${count ? ` of 10, ${count} ${count===1?'drill':'drills'}` : 'No ratings'}</small></strong></div>`;
  }).join('');
  $('#profileDrills').innerHTML = records.length
    ? records.map(r => `<div class="profile-drill"><div><strong>${esc(r.name)}</strong><small>${esc(r.category)}</small></div><strong class="profile-rating">${r.rating}/10</strong></div>`).join('')
    : '<p class="empty">No completed drills recorded yet. Open a drill in the Drills tab and enter a 1–10 rating for this player to add it to their history.</p>';
  $('#profileProgress').innerHTML=PROFILE_SKILLS.map(skill=>{
    const rec=records.filter(r=>skill.categories.includes(r.category));
    if(!rec.length)return `<div class="prog-row"><b>${skill.name}</b><span></span><span class="prog-val">—</span><span class="empty">Not evaluated yet</span></div>`;
    const cur=rec.reduce((a,r)=>a+r.rating,0)/rec.length,ser=skillSeries(id,skill),ls=lastSkillEval(id,skill);
    const delta=ser.length>1?ser[ser.length-1].avg-ser[0].avg:null;
    return `<div class="prog-row"><b>${skill.name}</b>${sparkSVG(ser)||'<span></span>'}<span class="prog-val">${cur.toFixed(1)}</span><span>${delta===null?'<span class="empty">Need 2+ dated evaluations for a trend</span>':`<b class="${delta>=0?'up':'down'}">${delta>=0?'+':''}${delta.toFixed(1)}</b> since ${niceDate(ser[0].t)}`}<small>, ${rec.length} ${rec.length===1?'drill':'drills'}, ${ls?'last '+niceDate(ls):'date unknown'}</small></span></div>`;
  }).join('');
  $('#playerProfile').hidden = false;
}
$('#closePlayerProfile').addEventListener('click', () => {
  selectedRosterPlayer = null;
  $('#playerProfile').hidden = true;
});
$('#addPlayer').onclick = () => {
  const name = $('#pName').value.trim();
  if (!name){ $('#pName').focus(); return; }
  const n = $('#pNum').value;
  const np = {id:'p'+Date.now(), name, num: n === '' ? null : +n, pos: $('#pPos').value};
  if (newPhoto) np.photo = newPhoto;
  state.players.push(np);
  $('#pName').value = ''; $('#pNum').value = ''; newPhoto = ''; $('#pPhoto').value = ''; paintNewPhoto();
  save(); renderRoster(); renderHome(); $('#pName').focus();
};
function saveEdit(id, row){
  const name = row.querySelector('[data-f=name]').value.trim();
  if (!name){ row.querySelector('[data-f=name]').focus(); return; }
  const n = row.querySelector('[data-f=num]').value;
  const p = player(id);
  p.name = name; p.num = n === '' ? null : +n; p.pos = row.querySelector('[data-f=pos]').value;
  if (editPhoto !== undefined){ if (editPhoto) p.photo = editPhoto; else delete p.photo; }
  editId = null; editPhoto = undefined; save(); renderRoster(); renderHome();
}
$('#rosterList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.profile){ renderPlayerProfile(d.profile); }
  else if (d.edit){ editId = d.edit; editPhoto = undefined; renderRoster(); renderHome(); }
  else if (d.cancel){ editId = null; editPhoto = undefined; renderRoster(); renderHome(); }
  else if (d.photoRm){ editPhoto = ''; refreshEditPhoto(); }
  else if (d.save){ saveEdit(d.save, b.closest('tr')); }
  else if (d.del){
    const id = d.del;
    state.players = state.players.filter(p => p.id !== id);
    state.lineup = state.lineup.map(x => x === id ? null : x);
    delete state.stats[id]; delete state.board[id]; Object.values(state.ratings).forEach(r => delete r[id]); state.ratingLog = state.ratingLog.filter(e => e.p !== id);
    state.errorEvents=(state.errorEvents||[]).filter(ev=>ev.playerId!==id);
    state.savedLineups=(state.savedLineups||[]).map(l=>({...l,lineup:l.lineup.map(x=>x===id?null:x)}));
    if (editId === id) editId = null;
    if (selectedRosterPlayer === id) selectedRosterPlayer = null;
    save(); renderRoster(); renderHome();
  }
});
$('#rosterList').addEventListener('keydown', e => {
  const row = e.target.closest('tr');
  if (!row || !editId) return;
  if (e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); saveEdit(editId, row); }
  if (e.key === 'Escape'){ editId = null; renderRoster(); renderHome(); }
});

/* photo pickers: add form and edit row */
function paintNewPhoto(){
  const box=$('#pPhotoPrev'); if(!box) return;
  box.style.backgroundImage = newPhoto ? `url(${newPhoto})` : '';
  box.textContent = newPhoto ? '' : '+';
  $('#pPhotoClear').hidden = !newPhoto;
}
$('#pPhoto').addEventListener('change', async e => {
  const f=e.target.files[0]; if(!f) return;
  try { newPhoto = await photoFromFile(f); } catch(x){ toast && toast('That file could not be read as a picture. Try a JPG or PNG.'); newPhoto=''; }
  paintNewPhoto();
});
$('#pPhotoClear').addEventListener('click', () => { newPhoto=''; $('#pPhoto').value=''; paintNewPhoto(); });
function refreshEditPhoto(){
  const row=document.querySelector('#rosterList tr input[data-f=name]'); if(!row||!editId) return;
  const p=player(editId), box=$('#editPhotoBox'); if(!box) return;
  box.outerHTML = editPhotoCell(p);
}
$('#rosterList').addEventListener('change', async e => {
  if (!e.target.matches('[data-photo-edit]')) return;
  const f=e.target.files[0]; if(!f) return;
  try { editPhoto = await photoFromFile(f); refreshEditPhoto(); } catch(x){ toast && toast('That file could not be read as a picture. Try a JPG or PNG.'); }
});
paintNewPhoto();
