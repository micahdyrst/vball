/* ---------- Learn: court model ----------
   Where all five players stand in every offense and defense, and what each one is doing. Everything is on HB.
   Coordinates are feet: x 0 to 50 across, y 0 at the baseline out toward half court. The basket is at (25, 5.25).
   Players are always in this order: 0 point guard, 1 shooting guard, 2 small forward, 3 power forward, 4 center. */
const HB = (() => {
const R=[25,5.25],mir=p=>[50-p[0],p[1]],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const ROLE=['Point guard','Shooting guard','Small forward','Power forward','Center'],AB=['PG','SG','SF','PF','C'],SPOTS5=[0,1,2,3,4];
/* named places on the floor */
const AT={top:[25,29],rw:[43,23],lw:[7,23],rc:[46,6],lc:[4,6],hp:[25,18.5],rb:[32.5,8],lb:[17.5,8]};
const NAME={top:'the top',rw:'the right wing',lw:'the left wing',rc:'the right corner',lc:'the left corner',hp:'the high post',rb:'the right block',lb:'the left block'};

/* ----- offense: each set is a few frames. p positions, b who has the ball, j what each player does ----- */
const OFF={
 motion:{n:'5-out motion',d:'Everyone starts outside the arc. Pass, cut to the rim, and the others fill up behind you.',f:[
  {t:'Start spread out',p:[[25,30],[43,23],[7,23],[46,6],[4,6]],b:0,j:['Start with the ball at the top. Look inside first, then to either wing.','Get open on the wing. Show your hands.','Stay wide on the weak side. Your defender can\u2019t help if you\u2019re a threat.','Hold the corner, ready to shoot.','Hold the far corner. Don\u2019t drift in.']},
  {t:'Pass to the wing',p:[[25,30],[43,23],[7,23],[46,6],[4,6]],b:1,j:['Pass it, and get ready to cut. Don\u2019t stand and watch.','Catch and face the basket. Look for the cutter first.','Get ready to fill the top.','Hold the corner. If your defender helps, you\u2019re open.','Get ready to move up to the wing.']},
  {t:'Cut to the rim',p:[[27,8],[43,23],[12,27],[46,6],[5,13]],b:1,j:['Cut hard to the rim with a hand out. Go in front of your defender if you can.','Hit the cutter if they\u2019re open.','Start filling toward the top as the cutter leaves.','Stay out of the cutter\u2019s way.','Follow up toward the wing.']},
  {t:'Fill the open spots',p:[[4,6],[43,23],[25,30],[46,6],[7,23]],b:1,j:['No pass? Clear out to the far corner.','Look for a drive, or swing it back to the top.','You\u2019re the new top. Be ready to catch.','Hold the corner.','You\u2019re the new weak-side wing.']},
  {t:'Swing it and go again',p:[[4,6],[43,23],[25,30],[46,6],[7,23]],b:2,j:['Be ready in the corner.','You passed, so now you cut.','Catch, face up, and look to the other side.','Get ready to fill up to the wing.','Show your hands. The next pass may be yours.']}]},
 fourout:{n:'4-out, 1-in',d:'Four players outside and one big on the block. Good when you have a post player to feed.',f:[
  {t:'Start',p:[[25,30],[43,23],[7,23],[4,6],[32.500,9]],b:0,j:['Bring it to your post player\u2019s side.','Get open on the wing. You\u2019ll feed the post from there.','Stay wide on the weak side.','Hold the far corner.','Post up on the block, wide base, hand up.']},
  {t:'Get it to the wing',p:[[25,30],[43,23],[7,23],[4,6],[33,9]],b:1,j:['Pass to the wing on the post\u2019s side.','Catch, face up, and look inside.','Stay ready. Help will come from your side.','Hold the corner.','Seal your defender and show a target hand away from them.']},
  {t:'Feed the post',p:[[25,29],[45,11],[10,25],[4,6],[33,9]],b:4,j:['Slide so the post can see you.','Pass it in, then move. Don\u2019t stand next to your defender.','Drift to where the post can find you.','Watch your defender. If they turn their head, cut along the baseline.','Feel the defender, then go: drop step, or hook over your shoulder.']},
  {t:'If the double comes',p:[[27,28],[45,11],[10,25],[14,6],[33,9]],b:0,j:['Your defender helped, so you\u2019re open. Catch ready to shoot.','Be ready in the corner.','You\u2019re the next pass across.','Cut in behind the help.','Keep the ball high and pass out to the open player.']}]},
 pnr:{n:'High pick and roll',d:'The big screens for the ball handler, then rolls. Three shooters keep the help busy.',f:[
  {t:'Start wide',p:[[25,31],[46,6],[7,23],[4,6],[30,18]],b:0,j:['Wait for the screen. Set your defender up by stepping away from it.','Corner, ready to shoot.','Wing, ready to shoot.','Corner, ready to shoot.','Sprint up to set the screen.']},
  {t:'Set the screen',p:[[25,31],[46,6],[7,23],[4,6],[28.5,30]],b:0,j:['Wait until the screener is set. Then brush past, shoulder to hip.','Hold the corner.','Hold the wing.','Hold the corner.','Feet wide, arms in, and don\u2019t move until the ball handler goes by.']},
  {t:'Turn the corner',p:[[35,23],[46,6],[8,24],[4,6],[29,26]],b:0,j:['Two dribbles past the screen, eyes up. Who\u2019s helping?','If your defender steps in, you\u2019re open.','Slide up a step so the ball handler can see you.','Hold the corner.','Open up toward the ball and roll to the rim.']},
  {t:'Read the help',p:[[37,18],[46,6],[9,26],[4,6],[28,9]],b:4,j:['Big stepped up? Pass to the roller. Corner helped? Kick it out. Nobody came? Score.','Catch ready to shoot.','You\u2019re the escape pass.','If the last helper leaves you, cut or be ready for the skip pass.','Catch and finish. If help comes, find the corner.']}]},
 horns:{n:'Horns',d:'Two bigs at the elbows and shooters in both corners. The point guard can go either way.',f:[
  {t:'Start',p:[[25,31],[46,6],[4,6],[17.5,20],[32.5,20]],b:0,j:['Pick a side. Both bigs are options.','Hold the corner.','Hold the corner.','Come up to the elbow with your hands ready.','Come up to the elbow with your hands ready.']},
  {t:'Hit the elbow',p:[[25,31],[46,6],[4,6],[17.5,20],[32.5,20]],b:4,j:['Pass to the elbow and cut off the other big.','Get ready to come up for a handoff.','Hold the corner.','Screen for the point guard\u2019s cut.','Catch, face up, and watch the cutter.']},
  {t:'Cut through',p:[[23,8],[42,17],[4,6],[17.5,20],[32.5,20]],b:4,j:['Cut right off the screen to the rim.','Come up from the corner for the handoff.','Hold the corner. You keep the help honest.','Screen, then turn to the ball.','Layup pass if it\u2019s there. If not, hand it off.']},
  {t:'Hand it off',p:[[4,17],[37,24],[4,6],[17.5,20],[29,9]],b:1,j:['Clear out to the weak side.','Take the handoff and attack the middle.','Hold the corner.','Step out so the lane is open.','Hand it off, then roll to the rim.']}]},
 box:{n:'Baseline inbounds: box',d:'Four players in a box, one inbounding under your basket.',f:[
  {t:'Line up',p:[[18,19],[32,19],[33,-1.5],[18,8],[32,8]],b:2,j:['Far elbow. You\u2019re the safety.','Ball-side elbow. You\u2019re the shooter.','You\u2019re inbounding. You have 5 seconds. Say \u201cbreak\u201d when you\u2019re ready.','Far block. You\u2019re the cutter.','Ball-side block. You\u2019ll set the screen.']},
  {t:'Screen and pop',p:[[18,19],[45,9],[33,-1.5],[18,8],[33,15]],b:2,j:['Hold. Your cut comes last.','Come off the screen to the corner, hands ready.','Look at the rim first, then the corner.','Set your defender up. Take a step away from the basket.','Turn and screen the shooting guard\u2019s defender.']},
  {t:'Cut to the ball',p:[[25,32],[45,9],[33,-1.5],[27,6],[31,11]],b:3,j:['Get back to the top. You\u2019re open if everything else is covered.','Stay ready for the shot.','Fake one pass to make another. Then step in and get open.','Cut across the front of the rim and score.','Seal your defender and turn to the ball.']}]},
 brk:{n:'Fast break lanes',d:'Run wide and get to the rim before the defense is set.',f:[
  {t:'Fill the lanes',p:[[25,36],[44,34],[6,34],[29,30],[24,41]],b:0,j:['Push it up the middle. Eyes up.','Sprint the right lane, wide, near the sideline.','Sprint the left lane, wide, near the sideline.','First big: run straight to the rim.','Second big: trail the play.']},
  {t:'Make them choose',p:[[25,26],[44,17],[6,17],[28,9],[24,36]],b:0,j:['Stop at the free throw line area unless nobody picks you up.','Cut in at an angle, or stop behind the arc.','Cut in at an angle, or stop behind the arc.','Post up in front of the rim early.','Come down the middle, ready for a shot or a swing pass.']},
  {t:'Finish',p:[[25,25],[33,8],[5,11],[21,8],[23,30]],b:1,j:['Bounce pass to the open lane, then stay out top for safety.','Catch and finish off two feet.','Spot up in the corner.','Go after the rebound.','You\u2019re back on defense first if they get it.']}]}};

/* ----- defense ----- */
const BALLS=[['top','Top'],['rw','R wing'],['rc','R corner'],['lw','L wing'],['lc','L corner'],['hp','High post']];
const DEF={man:{n:'Man-to-man',d:'Each player guards one opponent. Where you stand depends on how far your player is from the ball.'},
 z23:{n:'2-3 zone',d:'Two guards out front, three across the back. Strong near the rim, weaker at the high post and in the corners.',r:['Top guard','Top guard','Back wing','Back wing','Middle']},
 z32:{n:'3-2 zone',d:'Three out front, two in back. Good against outside shooters, weaker in the corners and on the blocks.',r:['Top','Front wing','Front wing','Back','Back']},
 z131:{n:'1-3-1 zone',d:'Long arms in the passing lanes, looking for steals and traps. You give up some corner shots and rebounds.',r:['Top','Wing','Wing','Baseline','Middle']}};
/* zone spots for the ball at the top, right wing, right corner and high post. The left side is the mirror image */
const Z={
 z23:{top:[[22.5,25.5],[33,20],[12,12],[38,12],[25,9]],rw:[[27,18.5],[39.5,20.5],[19,9.5],[41,9],[31,8.500]],rc:[[27,16],[38.500,16],[21.5,8],[42.5,7.500],[33,7]],hp:[[20,23],[30,23],[17,9],[33,9],[25,14.5]],swap:[1,0,3,2,4]},
 z32:{top:[[25,25.5],[38,20],[12,20],[33,9],[17,9]],rw:[[29.5,20],[39.5,20.5],[17,15],[36,8.5],[24,8]],rc:[[27.5,16],[39.500,17],[20,12],[42.5,7.5],[31,7.500]],hp:[[25,22.8],[33,17],[17,17],[30,9],[20,9]],swap:[0,2,1,4,3]},
 z131:{top:[[25,26],[39.5,19],[10.5,19],[27,5],[25,15.5]],rw:[[34,25],[40,20.5],[17,11],[39,7],[31,13.500]],rc:[[31,18],[41.5,12],[20.500,8],[43,6.500],[32.5,8]],hp:[[25,23.5],[33.500,17],[16.500,17],[25,7.5],[25,14.5]],swap:[0,2,1,3,4]}};
const MAN=['top','rw','lw','rc','lc'];   // who each of your five guards, in order
const zoneOpp=o=>['top','rw','lw','hp',o[0]==='l'?'lc':'rc'].map(k=>AT[k]);
/* where a man-to-man defender stands: ball b, own player m */
function manSpot(b,m){
  const u=(a,c,n)=>{const d=dist(a,c)||1;return[a[0]+(c[0]-a[0])/d*n,a[1]+(c[1]-a[1])/d*n];};
  if(dist(b,m)<1)return u(m,R,4.6);
  const d=dist(b,m);if(d<24){const p=u(m,b,d*.32);return u(p,R,4);}
  const side=m[0]>27?1:m[0]<23?-1:b[0]>25?-1:1;return[25+side*(d>40?2:3.5),cl((m[1]+b[1])/2*.8,8,20)];
}
/* with the ball in a corner three helpers share the lane, so their spots are set by hand to keep them from stacking up */
const CORNER=[[28.5,20.5],[40,16.5],[21.5,14.5],manSpot(AT.rc,AT.rc),[25.5,8.5]];
function defSpots(def,o){if(def==='man'){if(o==='rc')return CORNER.map(p=>[...p]);if(o==='lc')return[0,2,1,4,3].map(i=>mir(CORNER[i]));const b=AT[o];return MAN.map(k=>manSpot(b,AT[k]));}const z=Z[def];if(o[0]!=='l')return z[o].map(p=>[...p]);const r=z[o==='lw'?'rw':'rc'];return SPOTS5.map(i=>mir(r[z.swap[i]]));}
const ballsFor=def=>def==='man'?BALLS.slice(0,5):BALLS;

/* what each defender is doing, in words */
function defJob(def,i,o){
  if(def==='man'){const b=AT[o],m=AT[MAN[i]],d=dist(b,m);if(d<1)return'You have the ball. Stay between it and the basket, an arm\u2019s length away, low, with a hand on the ball\u2019s side.';
    if(d<24)return'You\u2019re one pass away. Take a step toward the ball with a hand in the passing lane. You should see the ball and your player without turning your head.';
    return d>40||MAN[i][1]==='c'?'You\u2019re the low help, two passes away. Get a foot in the middle of the lane, near the rim. If someone drives, you\u2019re the one who meets them.':'You\u2019re two passes away, so you\u2019re help. Sag to the middle of the floor. Point at the ball with one hand and at your player with the other.';}
  const s=o[0]==='l'?Z[def].swap[i]:i,k=o==='lw'?'rw':o==='lc'?'rc':o;
  return{z23:{top:['You take the ball at the top. The other guard protects the high post behind you.','Drop to the elbow and guard the high post. If it\u2019s passed to your wing, go.','Stay at the edge of the lane. Watch for a cutter behind you.','Stay at the edge of the lane. Watch for a cutter behind you.','In front of the rim. You see everything, so do the talking.'],
     rw:['Drop to the middle and cover the high post.','The ball is on your side. Close out and stop the drive to the middle.','You\u2019re the weak-side rebounder. Get a foot in the lane.','Be ready to go to the corner. Don\u2019t leave until the pass does.','Move to the ball-side block and front anyone posting up.'],
     rc:['Stay in the middle and cover the high post.','Drop halfway and take away the pass back out.','Move in front of the rim. You\u2019re the last helper.','You have the corner. Close out and stop the baseline drive.','Ball-side block. Front the post.'],
     hp:['Pinch in behind the ball and dig at it.','Pinch in behind the ball and dig at it.','Drop in to protect the block on your side.','Drop in to protect the block on your side.','Step up and stop the ball. The two wings have your back.']},
    z32:{top:['You take the ball. Keep it out of the middle.','Hold your side. Go to the wing when it\u2019s passed there.','Hold your side. Go to the wing when it\u2019s passed there.','Protect your block. The corner on your side is yours too.','Protect your block. The corner on your side is yours too.'],
     rw:['Drop to the ball-side elbow and cover the high post.','The ball is on your side. Close out.','Drop deep. You\u2019re the weak-side rebounder now.','Ball-side block, ready to go to the corner.','Slide in front of the rim.'],
     rc:['Stay in the middle of the lane.','Take away the pass back out.','Drop to the weak-side block and rebound.','You have the corner. Go out under control.','Slide over to the ball-side block.'],
     hp:['Dig at the ball from behind.','Pinch in from your side.','Pinch in from your side.','You\u2019re on the block. One of the two of you has to step up if they drive.','You\u2019re on the block. One of the two of you has to step up if they drive.']},
    z131:{top:['Pressure the ball and push it to one side.','Stand in the passing lane to your wing, arms wide.','Stand in the passing lane to your wing, arms wide.','You cover both corners. Start in the middle and read the passer\u2019s eyes.','Guard the high post, always between the ball and the rim.'],
     rw:['Chase over. You and the wing can trap.','The ball is on your side. Stop the drive down the sideline.','Drop to the weak-side block. You\u2019re the rebounder.','Slide to the ball-side block, ready for the corner.','Move to the ball-side elbow.'],
     rc:['Drop to the high post.','Trap the corner with your baseline player, and cut off the pass back out.','Move in front of the rim. You\u2019re the last helper.','Sprint to the corner. Get there under control.','Front the ball-side block.'],
     hp:['Dig at the ball from behind.','Pinch in from your side.','Pinch in from your side.','Move in front of the rim.','You have the ball. Stay down and don\u2019t foul.']}}[def][k][s];
}

/* ----- saved with the team: changed formations, drawings, who plays where, and everyone's learning ----- */
function store(){const L=state.learn=state.learn||{};['forms','ink','cast','quiz','done'].forEach(k=>L[k]=L[k]||{});if(!(L.me>=0&&L.me<5))L.me=0;return L;}
/* your real players in the five spots: the starting five first, then by position */
function cast(){const L=store(),used=new Set(),out={};SPOTS5.forEach(s=>{const id=L.cast[s]||state.lineup[s];if(id&&player(id)&&!used.has(id)){out[s]=id;used.add(id);}});SPOTS5.forEach(s=>{if(out[s])return;const p=state.players.find(p=>!used.has(p.id)&&p.pos===ROLE[s]);if(p){out[s]=p.id;used.add(p.id);}});return out;}
const fname=id=>{const p=player(id);return p?p.name.split(' ')[0]:'';};
/* one picture: your five, their five, and the ball. kind 'off' or 'def'; o is a frame number or a ball spot */
function scene(kind,set,o,plain){
  const key=[kind,set,o].join('|'),form=!plain&&store().forms[key];
  if(kind==='off'){const f=OFF[set].f[o];return{key,mine:(form||f.p).map(p=>[...p]),opp:[],ball:f.b,title:f.t,prev:o?OFF[set].f[o-1]:null,job:i=>f.j[i]};}
  return{key,mine:(form||defSpots(set,o)).map(p=>[...p]),opp:set==='man'?MAN.map(k=>AT[k]):zoneOpp(o),ball:AT[o],title:`Ball at ${NAME[o]}`,job:i=>defJob(set,i,o),man:set==='man'};
}

/* ----- the drawn court, shared by Sets, Lessons and Quiz ----- */
let nid=0;const n1=n=>(+n).toFixed(2),INK='#12281f';
function board(host,H=38){
  const id='hb'+(++nid);host.innerHTML=`<svg class="hc hb" viewBox="-.5 -3.500 51 ${H+3.5}" role="group" aria-label="Half court, basket at the top"><defs><marker id="${id}a" viewBox="0 0 8 8" refX="6.500" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 .5L7.500 4L0 7.500Z" fill="${INK}"/></marker></defs><rect width="50" height="${H-.5}" fill="#f1f5f2" stroke="#9fb0a8" stroke-width=".32"/>${HOOP.lines}<g class="u"></g><g class="p">${SPOTS5.map(i=>`<g class="op" data-i="${i}"><circle r="1.900" fill="#fff" stroke="${INK}" stroke-width=".35"/><text y=".75" font-size="2" font-weight="750" text-anchor="middle" fill="${INK}"></text></g>`).join('')}${SPOTS5.map(i=>`<g class="tk" data-i="${i}"><circle class="rg" r="3"/><circle class="cc" r="2.250" fill="${POS_COLOR[ROLE[i]]}" stroke="#fff" stroke-width=".35"/><text class="rl" y=".8" font-size="2.200" font-weight="750" text-anchor="middle" fill="${i===1?INK:'#fff'}">${AB[i]}</text><text class="nm" y="4.700" font-size="1.900" font-weight="650" text-anchor="middle" fill="${INK}"></text></g>`).join('')}<g class="bl"><circle r="1" fill="#e8640f" stroke="#fff" stroke-width=".3"/><path d="M-.95 0H.95M0-.95V.95" stroke="#7a2f00" stroke-width=".12"/></g></g><g class="o" pointer-events="none"></g></svg>`;
  const svg=host.querySelector('svg'),tk=[...svg.querySelectorAll('.tk')],op=[...svg.querySelectorAll('.op')],bl=svg.querySelector('.bl');
  const put=(g,p)=>{g.style.display=p?'':'none';if(p)g.style.transform=`translate(${n1(p[0])}px,${n1(p[1])}px)`;};
  const api={svg,tk,op,id,pt(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return[p.x,p.y];},
    /* v: mine, opp, ball (index of mine, or a spot), names, me, hi, hide, letter for opponents, under, over */
    draw(v){tk.forEach((g,i)=>{const p=(v.hide||[]).includes(i)?null:(v.mine||[])[i];put(g,p);g.classList.toggle('me',v.me===i);g.classList.toggle('dim',!!v.hi&&!v.hi.includes(i));g.querySelector('.nm').textContent=v.names?v.names[i]||'':'';g.setAttribute('aria-label',(v.names&&v.names[i]?v.names[i]+', ':'')+ROLE[i]);});
      op.forEach((g,i)=>{put(g,(v.opp||[])[i]);g.querySelector('text').textContent=v.letter||'O';});
      const b=typeof v.ball==='number'?v.mine[v.ball]:v.ball;put(bl,b&&!(typeof v.ball==='number'&&(v.hide||[]).includes(v.ball))?(typeof v.ball==='number'?[b[0]+2.3,b[1]-1.5]:[b[0]+1.9,b[1]-1.4]):null);
      svg.querySelector('.u').innerHTML=(typeof v.under==='function'?v.under(api):v.under)||'';svg.querySelector('.o').innerHTML=(typeof v.over==='function'?v.over(api):v.over)||'';}};
  return api;
}
const D={
  move:(b,a,c)=>dist(a,c)<2.5?'':`<path d="M${n1(a[0])} ${n1(a[1])}L${n1(c[0]-(c[0]-a[0])/dist(a,c)*3)} ${n1(c[1]-(c[1]-a[1])/dist(a,c)*3)}" stroke="${INK}" stroke-width=".42" fill="none" marker-end="url(#${b.id}a)"/>`,
  pass:(b,a,c)=>{const d=dist(a,c);if(d<5)return'';const u=[(c[0]-a[0])/d,(c[1]-a[1])/d];return`<path d="M${n1(a[0]+u[0]*2.8)} ${n1(a[1]+u[1]*2.8)}L${n1(c[0]-u[0]*3.200)} ${n1(c[1]-u[1]*3.200)}" stroke="#c4500a" stroke-width=".45" stroke-dasharray="1.300 1" fill="none" marker-end="url(#${b.id}a)"/>`;},
  line:(a,c,col='#c62828')=>`<path d="M${n1(a[0])} ${n1(a[1])}L${n1(c[0])} ${n1(c[1])}" stroke="${col}" stroke-width=".5" stroke-dasharray="1.200 .8"/>`,
  area:(x,y,w,h,t,c='#e8640f')=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx=".6" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width=".25"/>${t?D.text(x+w/2,y+h/2+.7,t):''}`,
  ring:(x,y,r,c='#e8640f')=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width=".3"/>`,
  text:(x,y,t,c=INK,s=2)=>`<text x="${n1(x)}" y="${n1(y)}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${c}">${esc(t)}</text>`,
  x:p=>`<g transform="translate(${n1(p[0])} ${n1(p[1])})"><circle r="1.300" fill="#c62828"/><path d="M-.5-.5L.5 .5M.5-.5L-.5 .5" stroke="#fff" stroke-width=".35" stroke-linecap="round"/></g>`
};
/* arrows from the last frame, the drive line in man-to-man, and who guards whom */
function overlay(b,s){let u='';
  if(s.prev){s.mine.forEach((p,i)=>u+=D.move(b,s.prev.p[i],p));if(typeof s.ball==='number'&&s.prev.b!==s.ball)u+=D.pass(b,s.prev.p[s.prev.b],s.mine[s.ball]);}
  if(s.man)s.mine.forEach((p,i)=>u+=`<path d="M${n1(p[0])} ${n1(p[1])}L${n1(s.opp[i][0])} ${n1(s.opp[i][1])}" stroke="#9fb0a8" stroke-width=".3" stroke-dasharray=".7 .7"/>`);
  if(s.opp.length)u+=`<path d="M${n1(s.ball[0])} ${n1(s.ball[1])}L25 6.500" stroke="#e8640f" stroke-width="2.200" opacity=".16"/>`;return u;}
return{R,AT,NAME,OFF,DEF,BALLS,ROLE,AB,SPOTS5,MAN,mir,cl,dist,scene,ballsFor,defSpots,manSpot,defJob,store,cast,fname,board,D,overlay};
})();
