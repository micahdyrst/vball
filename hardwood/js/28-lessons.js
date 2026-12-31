/* ---------- Learn: Lessons tab ----------
   Each lesson is a few steps. A step shows the court and says what to do and why.
   Step fields: t title, b body, and the court: v [kind, set, frame or ball spot] from the court model, or your own
   mine / opp / ball. hi who to highlight, draw(board, scene) for arrows and areas. why is the one idea to remember.
   Questions tagged with the lesson id (see 29-quiz.js) check it at the end. */
const LESSONS = (() => {
const D=HB.D,A=HB.AT,all=(...f)=>(b,s)=>f.map(x=>x(b,s)).join('');
return [
{g:'The basics',id:'court',n:'The court and its names',m:3,why:'Everyone uses the same names for the same spots. When a coach says \u201ccut from the wing to the high post\u201d, you\u2019ll know where to go.',s:[
 {t:'Your half of the court',b:'The basket is at the top of the picture and half court is at the bottom. The rim is 10 feet high. In high school the three-point line is 19 feet, 9 inches from the center of the basket.'},
 {t:'The lane',b:'The painted box is the lane. It\u2019s 12 feet wide, and the free throw line at the end of it is 15 feet from the backboard. On offense you can\u2019t stand in it for more than 3 seconds.',draw:()=>D.area(19,0,12,19)},
 {t:'Top, wings and corners',b:'Outside the arc there are five main spots: the top, two wings and two corners. If you spread out over these, the defense has a lot of ground to cover.',draw:()=>[['top','Top'],['rw','Wing'],['lw','Wing'],['rc','Corner'],['lc','Corner']].map(([k,t])=>D.ring(A[k][0],A[k][1],3)+D.text(A[k][0]+(t==='Corner'?(k==='rc'?-1.5:1.5):0),A[k][1]+(k==='rc'||k==='lc'?6:5.500),t)).join('')},
 {t:'Blocks, elbows and the high post',b:'The blocks are beside the basket. The elbows are the two corners of the free throw line. The high post is the space between the elbows.',draw:()=>D.ring(17.5,8,2)+D.text(12,8.7,'Block')+D.ring(32.5,8,2)+D.text(38,8.7,'Block')+D.ring(19,19,2)+D.text(13.5,20.2,'Elbow')+D.ring(31,19,2)+D.text(36.5,20.2,'Elbow')+D.text(25,17,'High post',undefined,1.8)},
 {t:'Ball side and weak side',b:'The half of the court where the ball is is the ball side. The other half is the weak side, or help side. It changes every time the ball crosses the middle.',ball:A.rw,draw:()=>D.area(25,0,25,37.500,'Ball side')+D.text(12.500,19.5,'Weak side')}]},
{g:'The basics',id:'rules',n:'How a game works',m:4,why:'A lot of lost possessions come from rules, not defense. Know the counts and you\u2019ll stop giving the ball away.',s:[
 {t:'Scoring',b:'A shot from outside the arc is worth 3. Anything inside is worth 2, and a free throw is worth 1. If your toe is on the line when you shoot, it\u2019s a 2.',draw:()=>D.text(25,34,'3 points')+D.text(25,22.8,'2 points')},
 {t:'Time',b:'High school varsity games have four 8-minute quarters. If it\u2019s tied, you play 4-minute overtimes. In Illinois, varsity games also have a 35-second shot clock starting this season.'},
 {t:'The counts',b:'You have 5 seconds to inbound the ball, 10 seconds to get it over half court, and no more than 3 seconds in the lane without shooting.',draw:()=>D.area(19,0,12,19,'3 seconds')},
 {t:'Fouls',b:'Five personal fouls and you\u2019re out of the game. Team fouls start over each quarter. From a team\u2019s fifth foul in a quarter, the other team shoots two free throws.'},
 {t:'Moving with the ball',b:'Once you stop your dribble, you can\u2019t start again. You can turn on one foot, your pivot foot, as long as it stays down. Lifting it and putting it back before you pass or shoot is a travel.'}]},
{g:'The basics',id:'jobs',n:'Who does what',m:4,why:'Positions are a starting point. Everyone has to dribble, pass, shoot, defend and rebound.',s:[
 {t:'Point guard (PG)',b:'Brings the ball up, gets the team into its offense, and decides who gets the ball and when. Usually the first one back on defense.',v:['off','motion',0],hi:[0]},
 {t:'Shooting guard (SG)',b:'Often the best outside shooter. Moves without the ball to get open, and helps the point guard against pressure.',v:['off','motion',1],hi:[1]},
 {t:'Small forward (SF)',b:'Does a bit of everything: shoots, drives, rebounds, and often guards the other team\u2019s best scorer.',v:['off','motion',3],hi:[2]},
 {t:'Power forward (PF)',b:'Rebounds, sets screens and scores near the basket. Many also shoot from outside.',v:['off','horns',0],hi:[3]},
 {t:'Center (C)',b:'Protects the rim, rebounds, and scores close in. On defense the center sees everything, so they talk the most.',v:['off','fourout',0],hi:[4]}]},
{g:'Offense',id:'space',n:'Spacing: the big idea',m:3,why:'Good spacing makes every pass, cut and drive easier, because help has farther to come. If you\u2019re standing next to a teammate, one defender can guard you both.',s:[
 {t:'Fifteen to 18 feet apart',b:'That\u2019s about five big steps. Close enough for a quick pass, far enough that one defender can\u2019t cover two of you.',v:['off','motion',0],draw:(b,s)=>D.line(s.mine[0],s.mine[1],'#12281f')+D.line(s.mine[1],s.mine[3],'#12281f')},
 {t:'What bad spacing looks like',b:'Here three players are bunched up on one side. Two defenders can guard all three, and the drive is closed.',mine:[[29,28],[36,23],[7,23],[33,17],[4,6]],opp:[[29,22],[33,13]],letter:'X',ball:0},
 {t:'Spacing opens the lane',b:'Now everyone is wide. If the ball handler beats one defender, there\u2019s a clear path to the rim.',v:['off','motion',0],draw:b=>D.move(b,[25,28],[25,8])},
 {t:'When a teammate drives',b:'Don\u2019t stand still. Slide to where the driver can see you, away from your defender\u2019s eyes. Corners drift down, wings slide up.',mine:[[31,13],[43,23],[8,27],[46,5],[4,4]],ball:0,draw:b=>D.move(b,[25,29],[31,14])+D.pass(b,[31,13],[46,5])}]},
{g:'Offense',id:'pcf',n:'Pass, cut, fill',m:4,why:'After you pass, move. A defender almost always relaxes for a second when their player gives up the ball, and that\u2019s when you cut.',s:[
 {t:'Pass',b:'Pass to the wing. Your defender turns to see where the ball went.',v:['off','motion',1]},
 {t:'Cut',b:'Go hard to the rim. If your defender is a step slow, cut in front of them and show a hand.',v:['off','motion',2],hi:[0,1]},
 {t:'Fill',b:'The cutter\u2019s spot is empty, so the next player moves up into it. That gives the wing someone to pass to.',v:['off','motion',3],hi:[2,4]},
 {t:'Do it again',b:'The ball goes back to the top and the last passer cuts. Three or four passes of this and somebody on defense gets lost.',v:['off','motion',4]}]},
{g:'Offense',id:'screens',n:'Screens away from the ball',m:4,why:'A screen only works if the cutter waits for it and runs shoulder to shoulder with the screener. Leave a gap and the defender slides through.',s:[
 {t:'What a screen is',b:'You stand still in a defender\u2019s path so a teammate can get open. Feet wide, arms in. If you\u2019re moving when they hit you, it\u2019s a foul on you.',mine:[[25,29],[43,23],[7,23],null,[15,14]],opp:[null,null,[11,20]],letter:'X',ball:0},
 {t:'Wait, then go',b:'The cutter takes a step away first, waits until the screener is set, then runs off so close their shoulders touch.',mine:[[25,29],[43,23],[8,11],null,[14.5,13]],opp:[null,null,[11.500,12]],letter:'X',ball:0,draw:b=>D.move(b,[8,11],[22,21])},
 {t:'Read the defender',b:'If they chase you, curl to the rim. If they go under the screen, pop out for the shot. If they\u2019re caught, come straight to the ball.',mine:[[25,29],[43,23],[20,17],null,[14.5,13]],opp:[null,null,[14.5,16.200]],letter:'X',ball:0,draw:b=>D.move(b,[20,16],[24,8])},
 {t:'Screeners get open too',b:'After the cutter goes by, turn to the ball. If both defenders went with the cutter, you\u2019re the one who\u2019s open.',mine:[[25,29],[43,23],[23,8],null,[17,16]],opp:[null,null,[20.5,9],[21,11]],letter:'X',ball:0,draw:b=>D.pass(b,[25,29],[17,16])}]},
{g:'Offense',id:'pnr',n:'The pick and roll',m:4,why:'For a moment, two defenders have to deal with two players and the ball. Read what the screener\u2019s defender does, and take what they leave.',s:[
 {t:'Set it up',b:'The big comes up to screen the ball handler\u2019s defender. The other three are spread around the arc.',v:['off','pnr',1]},
 {t:'Come off tight',b:'Brush past the screener, shoulder to hip, with your eyes up. Take two dribbles, not one, to make the big\u2019s defender choose.',v:['off','pnr',2],hi:[0,4]},
 {t:'Big steps up: hit the roller',b:'If the screener\u2019s defender comes out to stop you, the roller is open behind them. Bounce it into their path.',v:['off','pnr',3],hi:[0,4],draw:b=>D.ring(28,9,3)},
 {t:'Help comes in: kick it out',b:'If a corner defender leaves to stop the roll, that corner is open. This is why the shooters stay wide.',v:['off','pnr',2],hi:[0,1],draw:b=>D.pass(b,[35,23],[46,6])}]},
{g:'Offense',id:'post',n:'Feeding the post',m:3,why:'A ball in the post pulls every defender\u2019s eyes inside. Even when the post doesn\u2019t shoot, someone else gets open.',s:[
 {t:'Get a good angle',b:'You can\u2019t feed the post from the top if a defender is in the way. Dribble or pass to the wing on that side.',v:['off','fourout',1],hi:[1,4]},
 {t:'Pass away from the defender',b:'Aim at the target hand, on the side away from their defender. A bounce pass gets under arms, a lob goes over a front.',v:['off','fourout',1],hi:[1,4],draw:(b,s)=>D.pass(b,s.mine[1],s.mine[4])},
 {t:'Then move',b:'Your defender will turn to look at the ball. Slide to the corner or cut to the rim.',v:['off','fourout',2],hi:[1,4]},
 {t:'If they send a second defender',b:'Somebody just left an open teammate. Keep the ball high, look across the court, and pass it out.',v:['off','fourout',3],hi:[0,4]}]},
{g:'Offense',id:'zoneoff',n:'Beating a zone',m:4,why:'Zones guard areas. Put players in the gaps between defenders and move the ball faster than they can move their feet.',s:[
 {t:'See the zone',b:'Your first cutter tells you. If defenders pass the cutter along and nobody follows, it\u2019s a zone. This one is a 2-3.',mine:[[25,31],[43,23],[7,23],null,null],opp:[[20,24],[30,24],[12,12],[38,12],[25,9]],letter:'X',ball:0},
 {t:'Find the high post',b:'The gap behind the two guards is the softest spot in a 2-3. A player there can shoot, or pass to every corner.',mine:[[25,31],[43,23],[7,23],[25,18.5],[46,6]],opp:[[20,24],[30,24],[12,12],[38,12],[25,9]],letter:'X',ball:0,draw:b=>D.ring(25,18.5,4)},
 {t:'Stand in the gaps',b:'Stand between two defenders, not in front of one. They have to decide who takes you.',mine:[[25,31],[40,22],[8,20],[25,18.5],[46,6]],opp:[[20,24],[30,24],[12,12],[38,12],[25,9]],letter:'X',ball:0,hi:[1,2,3]},
 {t:'Side to side, then inside',b:'Swing the ball from one side to the other. The zone shifts, someone is late, and there\u2019s your shot or your drive.',mine:[[25,31],[43,23],[7,23],[25,18.5],[46,6]],opp:[[27,18.5],[38,20.5],[19,9.5],[39.5,8],[31,8.5]],letter:'X',ball:1,draw:b=>D.pass(b,[43,23],[25,31])+D.pass(b,[25,31],[7,23])}]},
{g:'Defense',id:'defidea',n:'Ball, you, your player',m:4,why:'Off the ball you\u2019re always doing two jobs: guarding your player and helping on the ball. Stand where you can do both.',s:[
 {t:'On the ball',b:'Stay between the ball and the basket. Low and wide, about an arm\u2019s length away. Your job is to stop the straight line to the rim.',v:['def','man','top'],hi:[0]},
 {t:'One pass away',b:'You\u2019re a step off your player, toward the ball, with a hand in the passing lane. If they catch it, you can still get there.',v:['def','man','top'],hi:[1,2]},
 {t:'Two passes away',b:'Sag toward the middle of the lane. The ball is far from your player, so you have time, and the team needs you near the rim.',v:['def','man','rw'],hi:[2,4]},
 {t:'See both',b:'Point one hand at the ball and one at your player. If you have to turn your head to see one of them, move until you don\u2019t.',v:['def','man','rw'],hi:[2],draw:(b,s)=>D.line(s.mine[2],s.ball,'#12281f')+D.line(s.mine[2],s.opp[2],'#12281f')},
 {t:'Move while the ball is in the air',b:'Everybody moves on every pass. If you wait until it\u2019s caught, you\u2019re already late.',v:['def','man','rc']}]},
{g:'Defense',id:'help',n:'Help and recover',m:4,why:'Nobody stops every drive alone. The driver should always see a second body before they see the rim.',s:[
 {t:'The drive starts',b:'The wing beats their defender on the baseline side. The last helper is the low player on the weak side.',v:['def','man','rw'],hi:[1,4],draw:b=>D.move(b,[43,22],[35,8])},
 {t:'Stop the ball outside the lane',b:'The low helper steps over and meets the driver before they get to the block. Get there early, chest up, hands high.',mine:[[25,20],[40,14],[23,12],[43,9],[31.500,7]],opp:[A.top,[36,9],A.lw,A.rc,A.lc],ball:[36,9],hi:[4]},
 {t:'Help the helper',b:'Someone has to take the player the helper left. The next weak-side defender drops down to the rim.',mine:[[24,18],[40,13],[21,8],[43,9],[31.500,7]],opp:[A.top,[36,9],A.lw,A.rc,A.lc],ball:[36,9],hi:[2]},
 {t:'Recover on the pass',b:'When the ball is kicked out, sprint to the nearest open player. Go to the ball first and sort out who has who after.',mine:[[25,24],[38,17],[10.5,20.5],[42,9],[27,8]],opp:[A.top,[38,11],A.lw,A.rc,A.lc],ball:A.lw,hi:[2],draw:b=>D.move(b,[21,8],[10.5,20.5])}]},
{g:'Defense',id:'z23',n:'The 2-3 zone',m:4,why:'In a zone you guard a place and the ball. All five move together on every pass, like they\u2019re tied to it with a rope.',s:[
 {t:'The shape',b:'Two guards out front, three across the back. It protects the rim and helps keep players out of foul trouble.',v:['def','z23','top']},
 {t:'Ball on the wing',b:'The guard on that side takes the ball. The other guard drops into the high post, which is the spot the offense wants.',v:['def','z23','rw'],hi:[0,1]},
 {t:'Ball in the corner',b:'The back wing goes out to the corner. The middle slides to the ball-side block, and the far wing protects the rim.',v:['def','z23','rc'],hi:[3,4,2]},
 {t:'Ball in the high post',b:'The middle steps up. The two guards pinch in, and both back wings drop to cover the blocks.',v:['def','z23','hp']},
 {t:'Finish with a box out',b:'The weakness of a zone is rebounding, because you don\u2019t have a player to box out. Find the closest body and hit it.',v:['def','z23','rc'],draw:b=>D.ring(20,9,3)}]},
{g:'Defense',id:'otherz',n:'The 3-2 and the 1-3-1',m:3,why:'Every zone gives something up. Pick the one that takes away what the other team does best.',s:[
 {t:'3-2: guard the arc',b:'Three players across the front make outside shots harder. Use it against a team that lives on threes.',v:['def','z32','top']},
 {t:'What the 3-2 gives up',b:'There are only two players in back, so the corners and blocks are open. The back player on the ball side has to cover the corner.',v:['def','z32','rc'],hi:[3,4]},
 {t:'1-3-1: get steals',b:'Long arms in the passing lanes make teams throw slow, high passes. It\u2019s a gamble that can change a game.',v:['def','z131','top']},
 {t:'The baseline runner',b:'One player covers both corners. Pick somebody quick, and trap when the ball gets there.',v:['def','z131','rc'],hi:[3,1]}]},
{g:'Defense',id:'boxout',n:'Boxing out',m:3,why:'The defense isn\u2019t over until you have the ball. The team that makes contact first gets most of the rebounds.',s:[
 {t:'Find a body when it goes up',b:'When a shot goes up, look for your player, not the ball. Go to them.',v:['def','man','rw'],draw:(b,s)=>s.mine.map((p,i)=>i===1?'':D.move(b,p,s.opp[i])).join('')},
 {t:'Hit, turn, hold',b:'Make contact with a forearm, turn your back to them, and get low and wide. Feel them with your back and keep your feet moving.',mine:[[25,23],[40,19],[12,19],[41,7.5],[9,7]],opp:[A.top,A.rw,A.lw,A.rc,A.lc],letter:'O'},
 {t:'Most misses go long',b:'A shot from one side usually comes off on the other side. Weak-side players have the best chance, so they can\u2019t watch.',mine:[[25,23],[40,19],[12,19],[41,7.5],[9,7]],opp:[A.top,A.rw,A.lw,A.rc,A.lc],draw:b=>D.move(b,A.rw,[25,7])+D.ring(17,8,4.5),hi:[2,4]}]},
{g:'Transition',id:'brk',n:'Running the break',m:3,why:'The easiest shots of the game come before the defense is set. Run every time, even when you don\u2019t think you\u2019ll get the ball.',s:[
 {t:'Wide lanes',b:'The first two wings sprint near the sidelines. If you run close to the ball, one defender can guard two of you.',v:['off','brk',0],hi:[1,2]},
 {t:'Rim runner',b:'The first big runs straight to the front of the rim. That pulls the defense in and opens the wings.',v:['off','brk',1],hi:[3]},
 {t:'Ball in the middle',b:'Make a defender stop the ball before you pass. If nobody does, keep going and score.',v:['off','brk',1],hi:[0]},
 {t:'The trailer',b:'The last player down is often wide open, because every defender ran back to the rim.',v:['off','brk',1],hi:[4],draw:(b,s)=>D.pass(b,s.mine[0],s.mine[4])}]},
{g:'Transition',id:'back',n:'Getting back on defense',m:3,why:'Protect the rim first, then stop the ball, then find shooters. Always in that order.',s:[
 {t:'Two get back right away',b:'When your team shoots, your point guard heads back and another guard gets to half court. The other three go for the rebound.',mine:[[25,33],[34,29],[14,11],[31,9],[25,11]],ball:[25,5],hi:[0,1]},
 {t:'First one: the rim',b:'The first player back runs all the way to the lane. Don\u2019t stop to guard someone at half court.',mine:[[25,10],[28,24],null,null,null],opp:[[25,34],[42,30],[8,30]],ball:[25,34],hi:[0]},
 {t:'Second one: the ball',b:'The next player stops the ball around the top of the arc. Make them pick it up or change direction.',mine:[[25,10],[25,28],null,null,null],opp:[[25,34],[42,30],[8,30]],ball:[25,34],hi:[1]},
 {t:'Then match up',b:'Everyone else sprints to the lane, turns, and finds the closest open player. Point and talk. You can switch back later.',v:['def','man','top']}]},
{g:'Transition',id:'press',n:'Breaking a press',m:4,why:'A press wants you to hurry. Catch with two hands, face up the floor, and make the next pass before the trap gets there.',s:[
 {t:'You\u2019re going the other way',b:'This is the end you\u2019re inbounding from. Half court is at the bottom, and you need to get the ball over it in 10 seconds.',mine:[[18,12],[33,12],[25,-1.500],[25,26],[42,34]],ball:2},
 {t:'Get it in',b:'The guards cross or screen for each other to get open. Catch it, turn, and look up before you dribble.',mine:[[13,11],[35,10],[25,-1.500],[25,26],[42,34]],opp:[[17,14],[32,14]],letter:'X',ball:2,draw:b=>D.pass(b,[25,-1.5],[13,11])},
 {t:'Flash to the middle',b:'The best place to beat a press is the middle. A big comes toward the ball with both hands up.',mine:[[13,11],[33,12],[22,4],[24,21],[42,34]],opp:[[13,15],[18,9],[33,17]],letter:'X',ball:0,draw:b=>D.pass(b,[13,11],[24,21])},
 {t:'Attack the other side',b:'Now the trap is behind you. Pass or dribble up the open side, and you often have three on two.',mine:[[13,14],[42,24],[24,8],[24,22],[43,37]],opp:[[14,18],[18,13],[31,22]],letter:'X',ball:3,draw:b=>D.pass(b,[24,22],[42,24])},
 {t:'If you get trapped',b:'Keep your pivot, step through, and pass back to the inbounder. They should always stay behind the ball as a way out.',mine:[[8,14],[35,14],[14,4],[24,22],[42,34]],opp:[[9,18],[12,13]],letter:'X',ball:0,draw:b=>D.pass(b,[8,14],[14,4])}]}
];
})();

const LS = (() => {
  let cur=null,step=0,B=null,check=null;
  const doneFor=id=>!!(HB.store().done[QZ.who()]||{})[id];
  /* turn a step into something HB.board can draw */
  function view(s,b){
    const c=s.v?HB.scene(...s.v,true):{mine:s.mine||[],opp:s.opp||[],ball:s.ball,prev:null};
    return{...c,letter:s.letter,hi:s.hi,under:(s.v&&!(s.v[0]==='off'&&s.draw)?HB.overlay(b,c):'')+(s.draw?s.draw(b,c):'')};
  }
  function home(){
    cur=null;B=null;const gs=[...new Set(LESSONS.map(l=>l.g))],n=LESSONS.filter(l=>doneFor(l.id)).length,next=LESSONS.find(l=>!doneFor(l.id));
    $('#lessons').innerHTML=`<div class="panel lrn-head"><h2>Lessons</h2><p class="empty">Videos on skills, offense and defense, then lessons on where to be and why. Each one ends with a quick check.</p>${QZ.picker('lsWho')}
      <div class="lprog" role="img" aria-label="${n} of ${LESSONS.length} lessons finished"><i style="width:${n/LESSONS.length*100}%"></i></div><div class="row lsp"><b>${n} of ${LESSONS.length} finished</b>${next?`<button type="button" class="btn" data-ls="${next.id}">${n?'Next':'Start'}: ${next.n}</button>`:'<button type="button" class="btn" data-go="quiz">Take the quiz</button>'}</div></div>
      ${gs.map(g=>`<div class="panel"><h2>${g}</h2><div class="lcards">${LESSONS.filter(l=>l.g===g).map(l=>`<button type="button" class="lcard" data-ls="${l.id}"><b>${l.n}</b><span>${l.m} min</span>${doneFor(l.id)?'<em>Finished</em>':''}</button>`).join('')}</div></div>`).join('')}`;
  }
  function open(id){cur=LESSONS.find(l=>l.id===id);if(!cur)return home();step=0;check=null;
    $('#lessons').innerHTML=`<div class="row lsp lbar"><button type="button" class="btn alt" data-lsa="home">All lessons</button><span class="empty">${cur.g}</span></div><h2 class="ltitle">${cur.n}</h2><div class="lrn-two"><div id="lsCourt"></div><div class="panel" id="lsSide" aria-live="polite"></div></div>`;
    B=HB.board($('#lsCourt'),42);draw();scrollTo(0,0);}
  function draw(){
    const s=cur.s[step],last=step===cur.s.length-1;B.draw(view(s,B));
    $('#lsSide').innerHTML=`<div class="ldots" role="img" aria-label="Step ${step+1} of ${cur.s.length}">${cur.s.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><h3 class="lname">${s.t}</h3><p class="ljob">${s.b}</p>${last?`<div class="lwhy"><b>The idea to remember</b><p>${cur.why}</p></div>`:''}
      <div class="row"><button type="button" class="btn alt" data-lsa="back" ${step?'':'disabled'}>Back</button><button type="button" class="btn go" data-lsa="next">${last?'Check what you learned':'Next'}</button></div>`;
  }
  function checkUp(){
    const qs=QZ.forLesson(cur.id);check=check||{n:0,ok:0,qs,pick:null};const q=check.qs[check.n];
    if(!q){const d=HB.store().done;(d[QZ.who()]=d[QZ.who()]||{})[cur.id]=1;save();const nx=LESSONS[LESSONS.indexOf(cur)+1];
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
