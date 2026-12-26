/* ---------- Learn: Lessons tab ----------
   Each lesson is a few steps. A step moves the court and says what to do and why.
   Step fields: t title, b body, and the court: k rotation, ph phase, opt option, hi who to highlight
   (position numbers or job codes), lab 'zone' to show numbers, draw(board, pos) for arrows and areas.
   why is the one idea to remember. Questions tagged with the lesson id (see 29-quiz.js) check it at the end. */
const LESSONS = (() => {
const D=VB.D,G='#13804e',R='#c62828',N='#0b1b3a',W='#ffffff';
const all=(...f)=>(b,p)=>f.map(x=>x(b,p)).join('');
return [
{g:'The basics',id:'court',n:'The court and six positions',m:3,why:'Position numbers are a shared language. When a coach says \u201cserve 5\u201d or \u201cyou\u2019re in 2\u201d, everyone knows the exact spot.',s:[
 {t:'Your side of the court',b:'You\u2019re looking at your half, with the net at the top. It\u2019s about 30 feet wide and 30 feet deep. A ball that touches any part of a line is in.',blank:1},
 {t:'Six numbered positions',b:'Position 1 is right back, where the server comes from. The numbers go counterclockwise: 2 is right front, 3 middle front, 4 left front, 5 left back, 6 middle back.',lab:'zone',ph:'serve',pos:'grid',draw:()=>D.grid()},
 {t:'Front row and back row',b:'Positions 4, 3 and 2 are the front row. They can block and attack at the net. Positions 5, 6 and 1 are the back row.',lab:'zone',ph:'serve',pos:'grid',hi:[4,3,2],draw:()=>D.grid()},
 {t:'The 10-foot line',b:'Back-row players can attack too, but if the ball is above the net they have to jump from behind this line. Their job is mostly to pass, dig and cover.',lab:'zone',ph:'serve',pos:'grid',hi:[5,6,1],draw:()=>D.area(0,0,1,.333,'',W)+D.text(.5,.12,'Back row: no takeoff here')}]},
{g:'The basics',id:'rally',n:'How a rally works',m:3,why:'Good teams use all three contacts. Pass, set, hit gives you time to get set and swing down, instead of just sending the ball back.',s:[
 {t:'It starts with a serve',b:'The player in position 1 serves from behind the end line. The serve can touch the net and still be good if it lands in.',ph:'serve',hi:[1]},
 {t:'Contact one: the pass',b:'The first touch goes high to the target, just right of middle near the net. High matters: it buys your setter time.',ph:'receive',hi:['pass'],draw:all((b)=>D.arrow(b,[.5,.64],[.61,.2]),()=>D.target())},
 {t:'Contact two: the set',b:'The setter puts the ball up for a hitter. Your team gets three contacts, and nobody can hit it twice in a row. A block doesn\u2019t count as one of the three.',ph:'attack',opt:'base',hi:['S']},
 {t:'Contact three: the attack',b:'The hitter swings. Your team wins the rally if the ball lands in on their side, or if they can\u2019t return it.',ph:'attack',opt:'o',hi:['LH']},
 {t:'Every rally is a point',b:'It doesn\u2019t matter who served. In Illinois high school matches, a set goes to 25 and you have to win by 2. The first team to win two sets takes the match.',ph:'defend',opt:'base'}]},
{g:'The basics',id:'jobs',n:'Who does what',m:4,why:'Everyone passes, sets and hits a little. Your position tells the team what they can count on you for every single rally.',s:[
 {t:'Setter (S)',b:'Runs the offense and takes the second contact whenever possible. A great setter makes everyone else better.',ph:'attack',hi:['S']},
 {t:'Outside hitter (OH)',b:'Attacks from the left and usually gets the most sets, because a high ball to the left is the easiest set to make when the pass is bad. Outsides also pass.',ph:'attack',opt:'o',k:4,hi:['LH','BR']},
 {t:'Middle blocker (MB)',b:'Hits quick sets and is part of almost every block. Middles move more at the net than anyone.',ph:'defend',opt:'l',hi:['MF']},
 {t:'Opposite (OP)',b:'Plays across from the setter in the rotation. Attacks from the right and blocks the other team\u2019s outside hitter.',ph:'attack',opt:'r',k:1,hi:['RH','BO']},
 {t:'Libero (L)',b:'A back-row passing and digging specialist in a different jersey. The libero can\u2019t block, or attack a ball that\u2019s completely above the net.',ph:'receive',hi:['lib']}]},
{g:'Rotations',id:'rotate',n:'When and how you rotate',m:3,why:'You rotate only when you win the serve back. Win a rally on your own serve and everyone stays, so the same player serves again.',s:[
 {t:'You\u2019re receiving serve',b:'The other team is serving. Your six are in their rotation order. Watch the setter, who is in position 1.',lab:'zone',ph:'receive',pos:'grid',draw:()=>D.grid()},
 {t:'You win the rally: a side-out',b:'You get the point and the serve. Before you serve, everyone moves one spot clockwise: 2 goes to 1, 1 goes to 6, 6 to 5, 5 to 4, 4 to 3 and 3 to 2.',lab:'zone',ph:'receive',pos:'grid',k:1,draw:b=>[[[.59,.25],[.73,.25]],[[.26,.25],[.4,.25]],[[.83,.4],[.83,.58]],[[.74,.75],[.6,.75]],[[.41,.75],[.27,.75]],[[.17,.58],[.17,.4]]].map(a=>D.arrow(b,a[0],a[1])).join('')},
 {t:'The player from 2 serves',b:'Whoever just moved from right front to right back is your new server. If you\u2019re in 2 when your team is receiving, you serve next.',ph:'serve',k:1,hi:[1]},
 {t:'Win on your own serve: stay put',b:'Nobody rotates. The same server keeps going until you lose a rally.',ph:'serve',k:1}]},
{g:'Rotations',id:'overlap',n:'The overlap rule',m:4,why:'You don\u2019t have to stand in your exact position. You only have to stay on the correct side of the players next to you, and only until the serve is hit.',s:[
 {t:'It\u2019s about your neighbors',b:'When the serve is hit, you must be in the right order compared with the teammates next to you in the rotation. Players farther away don\u2019t matter.',lab:'zone',ph:'receive',pos:'grid',draw:()=>D.grid()},
 {t:'Side to side',b:'In each row, stay in left-to-right order. In front: 4, 3, 2. In back: 5, 6, 1.',lab:'zone',ph:'receive',pos:'grid',draw:()=>D.line([.17,.25],[.83,.25],N)+D.line([.17,.75],[.83,.75],N)},
 {t:'Front to back',b:'Each front-row player has to be closer to the net than the player directly behind: 4 ahead of 5, 3 ahead of 6, 2 ahead of 1.',lab:'zone',ph:'receive',pos:'grid',draw:()=>[.17,.5,.83].map(x=>D.line([x,.25],[x,.75],N)).join('')},
 {t:'So teams bend the shape',b:'This is a real serve-receive formation, and it\u2019s legal. The setter hides behind the outside in position 2, and the middle and opposite are pushed up to the net.',ph:'receive',k:0},
 {t:'What a fault looks like',b:'Here the setter in position 1 has moved in front of the outside in position 2 too early. That\u2019s an overlap fault, and the other team gets a point.',ph:'receive',k:0,move:{0:[.9,.4]},draw:(b,p)=>D.line(p[0],p[1])},
 {t:'After the serve, go anywhere',b:'Once the server hits the ball, the rule is off. That\u2019s when everyone switches to the spots they play best.',ph:'attack',opt:'base',k:0}]},
{g:'Rotations',id:'switch',n:'Switching to your best spot',m:3,why:'Your rotation decides where you start. Your job decides where you play. Switching lets every player do the same job in all six rotations.',s:[
 {t:'Where you start',b:'Your team is serving, with the setter in position 4. The outside is stuck on the right and the setter is on the left.',ph:'serve',k:3,hi:[4,2]},
 {t:'Where you want to be',b:'As soon as the serve is hit, the outside runs to the left and the setter goes to the right. The middle stays in the middle.',ph:'defend',opt:'base',k:3,hi:['LF','RF']},
 {t:'The back row switches too',b:'The libero goes to left back, the outside to middle back, and the setter or opposite to right back. Now everyone is home.',ph:'defend',opt:'base',k:3,hi:['LB','CB','RB']},
 {t:'Same spots every time',b:'Here\u2019s a different rotation after the switch. The jobs haven\u2019t moved, so your reads and your footwork stay the same.',ph:'defend',opt:'base',k:1}]},
{g:'Serve receive',id:'pass3',n:'Where passers stand, and why',m:4,why:'Fewer passers means clearer decisions. Put your three best passers in the lanes and get everyone else out of the way.',s:[
 {t:'Three passers, three lanes',b:'Two outsides and the libero each take about a third of the court. The other three stay out of the lanes.',ph:'receive',k:0,hi:['pass'],draw:()=>D.area(.01,.4,.32,.58,'',W)+D.area(.34,.4,.32,.58,'',W)+D.area(.67,.4,.32,.58,'',W)},
 {t:'Why so deep?',b:'Passers start about 18 to 22 feet from the net. It\u2019s easier to move forward to a short serve than to backpedal under a deep one.',ph:'receive',k:0,hi:['pass'],draw:(b)=>D.arrow(b,[.5,.6],[.5,.42])},
 {t:'The space between: seams',b:'Most aces land between two passers who both waited. Decide before the serve who takes the short ball and who drops behind for the deep one.',ph:'receive',k:0,hi:['pass'],draw:()=>D.area(.3,.48,.1,.44,'',R)+D.area(.61,.48,.1,.44,'',R)},
 {t:'Pass to space, not to a person',b:'Every pass goes to the same target, just right of middle and a few feet off the net. The setter\u2019s job is to beat the ball there.',ph:'receive',k:0,draw:all(()=>D.target(),b=>D.arrow(b,[.24,.56],[.55,.18]),b=>D.arrow(b,[.5,.62],[.6,.22]))}]},
{g:'Serve receive',id:'hide',n:'Getting the setter to the net',m:3,why:'The setter should never pass the first ball. Every formation is built to give the setter a short, clear path to the target.',s:[
 {t:'Setter in 1',b:'The setter has to start behind the outside in 2, so the setter tucks in right behind and to the side, ready to run up the right sideline.',ph:'receive',k:0,hi:['S'],draw:(b,p)=>D.arrow(b,[p[0][0]+.06,p[0][1]-.1],[.7,.15],1)},
 {t:'Setter in 6',b:'The setter starts just behind the opposite in 3, already near the net. Legal, and only a few steps from the target.',ph:'receive',k:1,hi:['S'],draw:(b,p)=>D.arrow(b,[p[0][0],p[0][1]-.09],[.62,.17],1)},
 {t:'Setter in 5: the long run',b:'This is the hardest one. The setter starts far left, behind the middle in 4, and runs along the net to the target.',ph:'receive',k:2,hi:['S'],draw:(b,p)=>D.arrow(b,[p[0][0]+.08,p[0][1]-.03],[.52,.12],1)},
 {t:'Setter in the front row',b:'Now it\u2019s easy. The setter is already at the net and just slides to the target. You also have one less front-row hitter, so use the back row.',ph:'receive',k:4,hi:['S'],draw:()=>D.target()}]},
{g:'Defense',id:'defidea',n:'The big idea: block and dig together',m:4,why:'You can\u2019t cover the whole court. The block takes away one part, and the diggers cover what\u2019s left. If the diggers stand behind the block, two people are guarding the same shot.',s:[
 {t:'Six players can\u2019t cover everything',b:'Your half is about 900 square feet. Spreading out evenly leaves a gap everywhere. So good defenses choose what to give up.',ph:'defend',opt:'base'},
 {t:'The block casts a shadow',b:'Two blockers up in front of the hitter take away the shaded part. A hard swing into that area hits their hands first.',ph:'defend',opt:'l',hi:['RF','MF']},
 {t:'Diggers play around the shadow',b:'Left back and the off-blocker stand at the edge, where a hard swing can still get through. They\u2019re digging the shots the block can\u2019t stop.',ph:'defend',opt:'l',hi:['LB','LF']},
 {t:'Two players handle the leftovers',b:'Middle back stays deep for balls high off the hands. Right back takes the line and any tip dropped just over the block.',ph:'defend',opt:'l',hi:['CB','RB']},
 {t:'Trust it',b:'If the block takes the line, it has to really take the line. If a digger leaves early to help, the hole opens somewhere else. Do your part first.',ph:'defend',opt:'l'}]},
{g:'Defense',id:'base',n:'Base: where you wait, and why',m:3,why:'Base is where you stand before you know what\u2019s coming. It protects against the fastest things first: a setter dump, a quick attack or an overpass.',s:[
 {t:'Get to base right away',b:'Go there as soon as your ball crosses the net. You want to be stopped and balanced before their setter touches it.',ph:'defend',opt:'base'},
 {t:'The front row',b:'Hands up, a step off the net. The middle stays in the middle to reach either side. The pins stay near the hitter they\u2019ll block.',ph:'defend',opt:'base',hi:['LF','MF','RF']},
 {t:'The corners',b:'Left back and right back start fairly close in, about 18 feet from the net. From there you can reach a tip or a dump, and still drop back.',ph:'defend',opt:'base',hi:['LB','RB']},
 {t:'Middle back',b:'Deep, near the end line. You have the whole court in front of you, so you\u2019re also the voice: call out hitters, tips and free balls.',ph:'defend',opt:'base',hi:['CB']}]},
{g:'Defense',id:'wing',n:'When they set the outside',m:4,why:'Everyone has a job on every set. Read the setter, move while the ball is in the air, and be still when the hitter swings.',s:[
 {t:'Read, then move',b:'Watch the ball, then the setter, then the ball, then the hitter. Once the set goes to their left side, which is your right, everybody shifts.',ph:'defend',opt:'base'},
 {t:'Set the block',b:'Your right front lines up on the hitter\u2019s hitting shoulder. The middle closes so there\u2019s no gap between the two of you.',ph:'defend',opt:'l',hi:['RF','MF']},
 {t:'The off-blocker drops',b:'Left front has nobody to block now, so leaving the net is the right move. Drop to about 10 feet for sharp angles and tips.',ph:'defend',opt:'l',hi:['LF'],draw:b=>D.arrow(b,[.17,.14],[.23,.26],1)},
 {t:'The diggers finish it',b:'Right back takes the line, left back takes the angle, and middle back reads the hitter from deep. Stop, get low, and stay on the balls of your feet.',ph:'defend',opt:'l',hi:['RB','LB','CB']},
 {t:'Flip it for the other side',b:'If they set their right side, it\u2019s a mirror image. Left front sets the block, right front drops, and left back has the line.',ph:'defend',opt:'r'}]},
{g:'Defense',id:'mid',n:'Quick middles, tips and free balls',m:3,why:'Defense is a set of priorities. Stop the hard, fast ball first, then chase the soft one, because a soft ball gives you time.',s:[
 {t:'The quick middle',b:'There\u2019s no time for a full block. Your middle goes up with the hitter, and the pins help if they can. The corners step in and get ready for a hard ball.',ph:'defend',opt:'m'},
 {t:'Tips',b:'A tip usually lands just behind the block. The nearest corner takes it, moving forward. That\u2019s one reason the corners don\u2019t start on the end line.',ph:'defend',opt:'l',hi:['RB','LF'],draw:()=>D.area(.62,.16,.34,.2,'Tip area',W)},
 {t:'Free balls',b:'If they can\u2019t attack and just send it over, yell \u201cfree!\u201d The setter goes to the target, the hitters back off the net, and you run your best offense.',ph:'attack',opt:'base'}]},
{g:'Offense',id:'space',n:'The big idea: spread them out',m:4,why:'Offense is about making blockers choose. The wider and deeper your options, the more often a hitter faces one blocker instead of two.',s:[
 {t:'Use the whole net',b:'Your left and right hitters start wide, near the sidelines. That\u2019s almost 30 feet for their middle blocker to cover.',ph:'attack',opt:'base',k:1,hi:['LH','RH'],draw:b=>D.arrow(b,[.4,.42],[.17,.42])+D.arrow(b,[.6,.42],[.83,.42])},
 {t:'Hold the middle',b:'When your middle jumps for a quick set, their middle has to jump too, or stay home. Either way they\u2019re late getting to the outside.',ph:'attack',opt:'base',k:1,hi:['MH']},
 {t:'Add depth',b:'A back-row hitter gives you one more option. Blockers have to time a ball that comes from farther away.',ph:'attack',opt:'b',k:1,hi:['BR']},
 {t:'Everyone goes, every time',b:'If only one hitter approaches, the block knows where the ball is going. A full-speed approach without the ball can earn your teammate the kill.',ph:'attack',opt:'o',k:1}]},
{g:'Offense',id:'offnet',n:'Why hitters back off the net',m:3,why:'You can\u2019t swing hard standing under the net. Getting off the net gives you a run-up, and lets you see the ball and the block together.',s:[
 {t:'Get off, get wide',b:'After a block or a pass, turn and run to about the 10-foot line or behind it. Outside hitters start outside the sideline.',ph:'attack',opt:'base',hi:['LH','RH','MH']},
 {t:'Wait, then go',b:'On a high set, start your approach when you see where the ball is going. If you go early you\u2019ll be standing still under it.',ph:'attack',opt:'base',k:4,hi:['LH'],draw:b=>D.arrow(b,[.08,.32],[.09,.14],1)},
 {t:'Quick hitters go first',b:'The middle\u2019s timing is the opposite. You\u2019re already on your way when the pass gets to the setter, and in the air around when it\u2019s set.',ph:'attack',opt:'m',k:4,hi:['MH']}]},
{g:'Offense',id:'choices',n:'The setter\u2019s target and choices',m:4,why:'The better the pass, the more choices you have. When the pass is bad, make the simple, high set and give your hitter a chance.',s:[
 {t:'Why right of middle?',b:'From here the setter faces the left side, with one or two hitters in front and one behind. The longest set goes forward, which is easier than setting it backward.',ph:'attack',opt:'base',k:1,hi:['S']},
 {t:'A perfect pass (a 3)',b:'Everything is open: outside, middle, right side and back row. The blockers have to guess.',ph:'attack',opt:'m',k:1},
 {t:'An OK pass (a 2)',b:'The setter has to move, so the quick middle is probably gone. Go to a pin or the back row.',ph:'attack',opt:'o',k:1,move:{0:[.5,.3]}},
 {t:'A tough pass (a 1)',b:'Set it high and off the net to the outside. If the setter can\u2019t get there, the libero or right-side player calls it and sets it high.',ph:'attack',opt:'o',k:1,move:{0:[.52,.64]}}]},
{g:'Offense',id:'cover',n:'Cover your hitter',m:3,why:'A blocked ball comes back fast and lands close. If your team is standing and watching, that\u2019s a point for them. If you\u2019re low and close, it\u2019s a second chance.',s:[
 {t:'Don\u2019t watch. Move in.',b:'As soon as the set leaves the setter\u2019s hands, everyone moves toward the hitter.',ph:'attack',opt:'o',k:1},
 {t:'The inner ring',b:'Three players get within a few feet of the hitter, low, with arms ready. Most blocked balls land here.',ph:'attack',opt:'o',k:1,hi:['S','MH','L']},
 {t:'The outer ring',b:'The others fill the gaps behind, for balls that come off the block deeper.',ph:'attack',opt:'o',k:1,hi:['BR','RH','BO']},
 {t:'Then go to base',b:'If the ball gets past the block, get to your defensive base right away. Offense turns into defense in about a second.',ph:'defend',opt:'base',k:1}]}
];
})();

const LS = (() => {
  let cur=null,step=0,B=null,check=null;
  const GRID={1:[.83,.75],2:[.83,.25],3:[.5,.25],4:[.17,.25],5:[.17,.75],6:[.5,.75]};
  const doneFor=id=>!!(VB.store().done[QZ.who()]||{})[id];
  /* turn a step into something VB.board can draw */
  function view(s,b){
    const k=s.k||0,ph=s.ph||'serve',opt=s.opt||'base',sys='51',sv=ph==='serve';if(s.blank)return{blank:1};
    const pos=(s.pos==='grid'?VB.ROTS.map(i=>GRID[VB.zone(i,k)]):VB.stock(sys,k,ph,opt)).map(p=>[...p]);Object.entries(s.move||{}).forEach(([i,p])=>pos[i]=p);
    const J=VB.OPT[ph]?VB.jobs(sys,k,ph):[],ps=VB.passers(sys,k,VB.stock(sys,k,'receive','base')),hi=s.hi&&VB.ROTS.filter(i=>s.hi.some(h=>h===VB.zone(i,k)||h===J[i]||(h==='pass'&&ps.includes(i))||(h==='lib'&&VB.person(i,k,sv,true).lib)||(h==='S'&&i===0)));
    const ov=VB.overlay(b,sys,k,ph,opt,pos);
    return{pos,k,serving:sv&&s.pos!=='grid',lib:s.lab!=='zone',lab:s.lab,hi,under:ov.under+(s.draw?s.draw(b,pos):''),over:ov.over};
  }
  function home(){
    cur=null;B=null;const gs=[...new Set(LESSONS.map(l=>l.g))],n=LESSONS.filter(l=>doneFor(l.id)).length,next=LESSONS.find(l=>!doneFor(l.id));
    $('#lessons').innerHTML=`<div class="panel lrn-head"><h2>Lessons</h2><p class="empty">Videos on the basic skills, serve receive, offense and defense, then lessons on where to stand and why. Each one ends with a quick check.</p>${QZ.picker('lsWho')}
      <div class="lprog" role="img" aria-label="${n} of ${LESSONS.length} lessons finished"><i style="width:${n/LESSONS.length*100}%"></i></div><div class="row lsp"><b>${n} of ${LESSONS.length} finished</b>${next?`<button type="button" class="btn" data-ls="${next.id}">${n?'Next':'Start'}: ${next.n}</button>`:'<button type="button" class="btn" data-go="quiz">Take the quiz</button>'}</div></div>
      ${gs.map(g=>`<div class="panel"><h2>${g}</h2><div class="lcards">${LESSONS.filter(l=>l.g===g).map(l=>`<button type="button" class="lcard" data-ls="${l.id}"><b>${l.n}</b><span>${l.m} min</span>${doneFor(l.id)?'<em>Finished</em>':''}</button>`).join('')}</div></div>`).join('')}`;
  }
  function open(id){cur=LESSONS.find(l=>l.id===id);if(!cur)return home();step=0;check=null;
    $('#lessons').innerHTML=`<div class="row lsp lbar"><button type="button" class="btn alt" data-lsa="home">All lessons</button><span class="empty">${cur.g}</span></div><h2 class="ltitle">${cur.n}</h2><div class="lrn-two"><div id="lsCourt"></div><div class="panel" id="lsSide" aria-live="polite"></div></div>`;
    B=VB.board($('#lsCourt'),cur.s.some(s=>s.ph==='serve'&&s.pos!=='grid')?127:110);draw();scrollTo(0,0);}
  function draw(){
    const s=cur.s[step],last=step===cur.s.length-1;B.draw(view(s,B));
    $('#lsSide').innerHTML=`<div class="ldots" role="img" aria-label="Step ${step+1} of ${cur.s.length}">${cur.s.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><h3 class="lname">${s.t}</h3><p class="ljob">${s.b}</p>${last?`<div class="lwhy"><b>The idea to remember</b><p>${cur.why}</p></div>`:''}
      <div class="row"><button type="button" class="btn alt" data-lsa="back" ${step?'':'disabled'}>Back</button><button type="button" class="btn go" data-lsa="next">${last?'Check what you learned':'Next'}</button></div>`;
  }
  function checkUp(){
    const qs=QZ.forLesson(cur.id);check=check||{n:0,ok:0,qs,pick:null};const q=check.qs[check.n];
    if(!q){const d=VB.store().done;(d[QZ.who()]=d[QZ.who()]||{})[cur.id]=1;save();const nx=LESSONS[LESSONS.indexOf(cur)+1];
      $('#lsSide').innerHTML=`<h3 class="lname">Lesson finished</h3><p class="ljob">You got ${check.ok} of ${check.qs.length} on the first try.</p><div class="lwhy"><b>The idea to remember</b><p>${cur.why}</p></div><div class="row">${nx?`<button type="button" class="btn go" data-ls="${nx.id}">Next: ${nx.n}</button>`:'<button type="button" class="btn go" data-go="quiz">Take the quiz</button>'}<button type="button" class="btn alt" data-lsa="again">Watch it again</button></div>`;return;}
    q.opts=q.opts||QZ.shuffle(q.a.map((t,i)=>({t,ok:!i})));
    $('#lsSide').innerHTML=`<p class="empty">Quick check, ${check.n+1} of ${check.qs.length}</p><h3 class="lname">${q.q}</h3><div class="qopts">${q.opts.map((o,i)=>`<button type="button" class="qopt ${check.pick===null?'':o.ok?'ok':i===check.pick?'no':''}" data-lsq="${i}" ${check.pick===null?'':'disabled'}>${o.t}</button>`).join('')}</div>${check.pick===null?'':`<div class="qfb ${q.opts[check.pick].ok?'ok':'no'}"><b>${q.opts[check.pick].ok?'Right':'Not quite'}</b><p>${q.e}</p></div><button type="button" class="btn go" data-lsa="cnext">Continue</button>`}`;
  }
  $('#lessons').addEventListener('click',e=>{
    const o=e.target.closest('[data-ls]'),a=e.target.closest('[data-lsa]'),q=e.target.closest('[data-lsq]');
    if(o)open(o.dataset.ls);
    else if(q){check.pick=+q.dataset.lsq;const c=check.qs[check.n],ok=c.opts[check.pick].ok;if(ok)check.ok++;QZ.record(c.id,ok);checkUp();}
    else if(a){const x=a.dataset.lsa;
      if(x==='home'){home();scrollTo(0,0);}
      else if(x==='again')open(cur.id);
      else if(x==='back'){step--;draw();}
      else if(x==='cnext'){check.n++;check.pick=null;checkUp();}
      else if(step<cur.s.length-1){step++;draw();}else checkUp();
      if(x==='next'||x==='back'){const b=document.querySelector(`#lsSide [data-lsa="${x}"]:not(:disabled)`);if(b)b.focus({preventScroll:true});}}
  });
  $('#lessons').addEventListener('change',e=>{if(e.target.id==='lsWho'){QZ.setWho(e.target.value);home();}});
  return{render(){if(!cur)home();},open(id){showTab('lessons');open(id);},view,home};
})();
