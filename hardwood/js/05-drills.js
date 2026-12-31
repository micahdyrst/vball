/* ---------- Drills ----------
   Each drill: name, skill, level, players, one line. DETAILS has how to run it. */
const DRILLS = [
  ['Stationary dribble series','Ball handling','Beginner','1','Pound, crossover, between the legs and behind the back, 30 seconds each.'],
  ['Two-ball dribbling','Ball handling','Intermediate','1','One ball in each hand, together and then alternating.'],
  ['Zigzag dribble','Ball handling','Beginner','1+','Change direction with a different move at every cone.'],
  ['Dribble tag','Ball handling','Beginner','4+','Everyone dribbles inside the arc and tries to knock the other balls away.'],
  ['Full-court pressure dribble','Ball handling','Intermediate','2','One on one the length of the floor.'],
  ['Partner passing','Passing','Beginner','2','Chest, bounce and overhead passes on the move.'],
  ['Monkey in the middle','Passing','Beginner','3','Two passers against one defender, no lob passes.'],
  ['Four-corner passing','Passing','Beginner','8+','Pass, follow and get your hands ready.'],
  ['Post entry passing','Passing','Intermediate','3','Feed the post past a live defender.'],
  ['Advantage 3 on 2','Passing','Advanced','5','Three attackers against two defenders in the half court.'],
  ['Form shooting','Shooting','Beginner','1','One-hand shots close to the rim, then step back.'],
  ['Spot shooting','Shooting','Beginner','2','Five spots, five makes at each.'],
  ['Free throws under pressure','Shooting','Beginner','1+','Two at a time, same routine, tired legs.'],
  ['Star shooting','Shooting','Intermediate','5+','Move, catch and shoot from game spots.'],
  ['Catch, fake, one dribble','Shooting','Intermediate','2','Shot fake, one hard dribble, pull up.'],
  ['Seven spots in 3 minutes','Shooting','Advanced','2','Make two in a row to leave each spot.'],
  ['Mikan drill','Finishing','Beginner','1','Alternate layups on each side of the rim.'],
  ['Layup lines, both hands','Finishing','Beginner','6+','Two lines, full speed, inside and outside hand.'],
  ['Finish through contact','Finishing','Intermediate','3','Score with a pad or a body on you.'],
  ['One on one from the wing','Finishing','Intermediate','2+','Three dribbles at most.'],
  ['Post moves series','Finishing','Intermediate','2','Drop step, baby hook, and a counter.'],
  ['Pull-up and floater','Finishing','Advanced','1','Stop short when the big is waiting.'],
  ['Box out circle','Rebounding','Beginner','4+','Keep your partner away from a ball on the floor.'],
  ['Three on three box out','Rebounding','Beginner','6','Every shot, every body gets hit first.'],
  ['Rebound and outlet','Rebounding','Beginner','3','Rip it, turn to the outside, pass ahead.'],
  ['War rebounding','Rebounding','Advanced','6+','Three on three, no out of bounds, first team to five.'],
  ['Tip and chase','Rebounding','Intermediate','3','Second jump, off either foot.'],
  ['Stance and slide','Defense','Beginner','1+','Low, wide and never crossing your feet.'],
  ['Zigzag defense','Defense','Beginner','2','Stay in front the length of the floor.'],
  ['Closeout one on one','Defense','Beginner','2+','Sprint, chop, contest, then guard.'],
  ['Shell drill, 4 on 4','Defense','Intermediate','8','The basis of man-to-man: ball, gap and help.'],
  ['Help and recover','Defense','Intermediate','4','Stop the drive, then get back to your own player.'],
  ['Pick and roll defense, 2 on 2','Defense','Advanced','4','Fight over it, stop the ball, find your player.'],
  ['Eleven-player break','Team play','Intermediate','11+','Three on two, both ways, without stopping.'],
  ['Five on zero motion','Team play','Beginner','5','Learn the pattern with no defense.'],
  ['No-dribble scrimmage','Team play','Intermediate','8+','Four on four or five on five, passing only.'],
  ['Zone offense, 5 on 5','Team play','Advanced','10','Move a 2-3 zone and hit the gaps.'],
  ['Press break walk-through','Team play','Intermediate','10','Get it in, get it to the middle, get it ahead.'],
  ['Stops','Team play','Intermediate','10','The defense has to get three stops in a row.'],
  ['Late-game situations','Team play','Advanced','10','Put time and score on the board, then play it.'],
];
DRILLS.push(...state.customDrills.filter(d=>Array.isArray(d)&&d.length>=5));
const SKILLS = ['Ball handling','Passing','Shooting','Finishing','Rebounding','Defense','Team play'];
const DETAILS = {
  'Stationary dribble series': "Get low with your chest up. Do 30 seconds of each: right-hand pound, left-hand pound, crossover, between the legs, behind the back. Keep the ball below your waist and your eyes on a spot on the wall. Rest 15 seconds between moves.",
  'Two-ball dribbling': "Pound both balls together for 30 seconds, then alternate for 30. Walk to half court and back doing each one. Coach strong hands and eyes up. If a ball gets away, pick up right where you left off.",
  'Zigzag dribble': "Set six cones in a zigzag up the floor. Attack each cone, plant the outside foot, and change direction with a crossover, then a spin, then behind the back. Coach a low change and a burst out of it.",
  'Dribble tag': "Everyone has a ball and stays inside the three-point line. Protect your dribble and tap other balls out. If you lose yours, do five stationary crossovers and come back in. Play 90-second rounds. Coach heads up and the off arm as a shield.",
  'Full-court pressure dribble': "The defender turns the dribbler as many times as possible before half court. The dribbler protects the ball, changes pace and gets over half court in 10 seconds. Switch at the far baseline. Coach a retreat dribble when you\u2019re stuck.",
  'Partner passing': "Partners stand 12 to 15 feet apart. Make 15 chest passes, 15 bounce passes and 15 overhead passes, stepping into each one. Then slide down the floor and pass on the move. Coach thumbs down on the follow-through and hands ready as a target.",
  'Monkey in the middle': "Two passers stand 12 feet apart with a defender on the ball. Fake a pass to make a pass. The defender switches with whoever threw the deflected ball. Coach pivoting to open a new angle and passing past the defender\u2019s ear or hip.",
  'Four-corner passing': "Four lines at the corners of the half court. Pass to the next line and follow your pass. After a minute, add a second ball. Then go the other way. Coach meeting the pass and calling the receiver\u2019s name.",
  'Post entry passing': "One passer on the wing, one post player on the block, one defender on the passer. Fake high, pass low, or fake low, pass high. The post shows a target hand away from the defense. Make 5 good entries, then rotate.",
  'Advantage 3 on 2': "Start with the ball in the middle. The top defender stops the ball and the back defender takes the first pass. Move it until someone has an open layup or an open three. Coach three passes or fewer and no dribbling without a reason.",
  'Form shooting': "Start 3 feet from the rim. Shoot with one hand and hold your follow-through until the ball lands. Make 5, take a step back, and repeat out to the free throw line. Coach balanced feet, elbow under the ball and a high finish.",
  'Spot shooting': "One shooter, one rebounder. Make 5 from each corner, each wing and the top, inside your range. Catch with your hands and feet ready. Track makes and attempts, and write them down each time.",
  'Free throws under pressure': "Sprint the floor and back, then shoot two free throws. Do that five times and count makes out of 10. As a team, set a number everybody has to reach together. Coach the same routine on every shot.",
  'Star shooting': "Five spots around the arc with two balls. Pass across the star and follow to the next spot. The shooter catches on the move, squares up and shoots. Set a team goal, such as 30 makes in 4 minutes. Coach a low catch and quiet feet.",
  'Catch, fake, one dribble': "A partner closes out under control. Catch ready to shoot, show the ball, take one hard dribble past the defender\u2019s front foot and pull up. Five going right and five going left from three spots. Coach stopping on balance.",
  'Seven spots in 3 minutes': "Start in one corner and work around the arc. You can\u2019t move on until you make two in a row. See how many spots you finish in 3 minutes. Coach game speed on every rep.",
  'Mikan drill': "Start under the basket. Make a right-hand layup off the left foot, catch it out of the net, and make a left-hand layup off the right foot. Keep the ball above your shoulders. Do 20 makes. Then do it reversed.",
  'Layup lines, both hands': "One line shoots, the other rebounds and outlets. Run it right side, left side and middle, 2 minutes each. Set a team goal of makes. Coach jumping off the inside foot and aiming for the top corner of the square.",
  'Finish through contact': "Attack from the wing while a partner bumps you with a pad at the rim. Two feet, strong with the ball, and finish. Five each side. Coach landing on two feet and keeping your eyes on the square.",
  'One on one from the wing': "The defender passes to the wing and closes out. The offense has three dribbles to score. Make it, take it, up to three in a row. Coach attacking the front foot and finishing on balance.",
  'Post moves series': "Start on the block with your back to the basket. Feel where the defender is. Drop step to the open side, or turn over your shoulder for a short hook. Do five of each on both blocks. Coach a wide base and chin the ball.",
  'Pull-up and floater': "Drive from the top and stop on two feet at the dotted line, or float it over a chair or a pad. Ten each side. Coach a soft, high ball that comes down on the rim.",
  'Box out circle': "Put a ball in the center circle. Partners face each other. On the whistle, make contact, turn, and hold your partner off the ball for 5 seconds. Coach low hips, wide elbows and moving your feet to stay in the way.",
  'Three on three box out': "The coach shoots. All three defenders find a body, make contact, turn and go get it. The defense has to get three rebounds in a row to get out. An offensive rebound starts the count over.",
  'Rebound and outlet': "Toss the ball off the board. Rebound with two hands, chin it, pivot toward the sideline and hit the outlet at the wing. Then fill a lane and run. Five each side. Coach turning away from the middle.",
  'War rebounding': "The coach misses on purpose. Whoever gets it tries to score right away. A stop or a score is a point. First team to five wins. Coach going to the ball with two hands. Stop it if it gets rough.",
  'Tip and chase': "Two players tip the ball off the board to themselves for 20 seconds, then the third finishes. Rotate. Coach quick feet and a second jump that\u2019s as fast as the first.",
  'Stance and slide': "Follow the coach\u2019s hand: slide left, right, back and forward for 30 seconds, then rest for 30. Do 4 rounds. Coach your head staying level, wide feet, and pushing off the back foot.",
  'Zigzag defense': "The dribbler goes at half speed in a zigzag. The defender keeps nose on the ball, slides, and does a drop step at every change. Then go three-quarter speed, then live. Coach beating the dribbler to the next spot.",
  'Closeout one on one': "Roll the ball to a player on the wing and close out: sprint two thirds of the way, chop your feet, and get a hand up. Play it live with two dribbles. Coach stopping on balance so you don\u2019t get driven.",
  'Shell drill, 4 on 4': "Four on offense around the arc, four on defense. Pass it around while the defense jumps to the ball on every pass. Freeze it and check positions. Then add a drive, then go live. Coach moving while the ball is in the air, and talking.",
  'Help and recover': "Two on two from the wing and the corner. The wing drives. The corner defender steps in to stop the ball, then sprints back with high hands when it\u2019s passed. Coach helping early and closing out short.",
  'Pick and roll defense, 2 on 2': "Run a ball screen from both sides. The big calls it early. The guard gets over the top while the big stops the ball for a second, then drops back to the roller. Coach loud, early talk: \u201cScreen left!\u201d",
  'Eleven-player break': "Three attackers go at two defenders. Whoever gets the ball outlets to a new line and goes the other way with two teammates. Keep it running for 5 minutes. Coach wide lanes and stopping the ball early.",
  'Five on zero motion': "Walk through your motion offense: pass, cut to the rim, fill the open spot. Then run it at speed with a layup on the coach\u2019s call. Coach 15 to 18 feet between players at all times.",
  'No-dribble scrimmage': "Play to five baskets with no dribbling. It forces cuts, screens and good spacing. Then allow one dribble. Coach cutting after every pass.",
  'Zone offense, 5 on 5': "Put a player in the high post and one behind the zone. Make four passes before a shot, with at least one that touches the paint. Coach sending the ball side to side quickly, then inside.",
  'Press break walk-through': "Set up your press break against five defenders. Walk it, jog it, then go live. Look middle first, then up the sideline. Coach catching with two hands, pivoting to face up, and no dribbling into a trap.",
  'Stops': "Five on five in the half court. The defense stays until it gets three stops in a row, and a stop only counts with a rebound. Coach talking on every pass and finishing with a box out.",
  'Late-game situations': "Give each team a situation: down two with 40 seconds, up one and inbounding, tied with the ball. Play it out, then switch sides. Coach knowing the timeouts, the fouls and the shot clock."
};
let drillSkill = SKILLS[0], openDrill = null;
function isHiddenDrill(d){return state.hiddenDrills.includes(d[0]);}
function visibleDrills(){return DRILLS.filter(d=>!isHiddenDrill(d));}
function ratingHTML(idx){
  if (!state.players.length) return '<p class="empty">Add players on the Roster tab to rate them.</p>';
  const r = state.ratings[DRILLS[idx][0]] || {};
  const sorted = [...state.players].sort((a,b) => (a.num??999)-(b.num??999));
  return sorted.map(p => `<div class="rate"><div class="rname">${esc(p.num != null ? '#'+p.num+' ' : '')}${esc(p.name)}<small class="rdate">${ratedNote(DRILLS[idx][0],p.id)}</small></div><div class="scale" role="group" aria-label="Rating for ${esc(p.name)}">` +
    [1,2,3,4,5,6,7,8,9,10].map(n => `<button class="sc ${r[p.id]===n?'on':''}" data-rate="${idx}" data-p="${p.id}" data-n="${n}" aria-pressed="${r[p.id]===n}">${n}</button>`).join('') + '</div></div>').join('') +
    `<button class="btn alt" data-clearrate="${idx}">Clear ratings</button>`;
}
function drillCard(d,idx){
  const open=openDrill===idx, favorite=state.favoriteDrills.includes(d[0]), custom=state.customDrills.some(x=>x[0]===d[0]);
  return `<div class="drill"><button class="dhead" data-open="${idx}" aria-expanded="${open}"><span class="dname">${esc(d[0])}</span><span class="tag">${d[3]==='Any'?'Any number':esc(d[3])+(d[3]==='1'?' player':' players')}</span></button><p style="margin:8px 0 0">${esc(d[4])}</p>${coachHTML(d[0])}<div class="drill-actions"><button type="button" class="btn alt favorite-btn ${favorite?'active':''}" data-fav="${idx}" aria-pressed="${favorite}">${favorite?'★ Favorited':'☆ Favorite'}</button>${custom?`<button type="button" class="btn del" data-remove="${idx}">Remove drill</button>`:`<button type="button" class="btn del" data-hide="${idx}">Remove from library</button>`}</div>`+
    (open ? `<div class="dmore"><h4>How to run it</h4><p style="margin:0 0 14px">${esc(DETAILS[d[0]] || d[4])}</p><h4>Rate each player (1 to 10)</h4>${ratingHTML(idx)}</div>` : '') + '</div>';
}
/* inside a skill, the five basics come first, in teaching order */
function drillGroups(l){
  const card=d=>drillCard(d,DRILLS.indexOf(d)),b=drillSkill==='Favorites'?[]:l.filter(d=>basicOf(d[0])).sort((x,y)=>basicOf(x[0]).i-basicOf(y[0]).i),rest=l.filter(d=>!b.includes(d));
  return b.length?`<h3 class="dsub">The basics, in order</h3>${b.map(card).join('')}${rest.length?`<h3 class="dsub">More drills</h3>${rest.map(card).join('')}`:''}`:l.map(card).join('');
}
function renderDrills(){
  const q=$('#dSearch').value.toLowerCase(), all=visibleDrills(), list=all.filter(d=>!q||(d[0]+d[4]).toLowerCase().includes(q));
  const favorites=list.filter(d=>state.favoriteDrills.includes(d[0]));
  $('#drillPills').innerHTML=`<button class="pill" role="tab" data-s="Favorites" aria-selected="${drillSkill==='Favorites'}">★ Favorites<small>${favorites.length}</small></button>`+SKILLS.map(skill=>`<button class="pill" role="tab" data-s="${skill}" aria-selected="${skill===drillSkill}">${skill}<small>${list.filter(d=>d[1]===skill).length}</small></button>`).join('');
  const shown=drillSkill==='Favorites'?favorites:list.filter(d=>d[1]===drillSkill);
  const heading=drillSkill==='Favorites'?'★ Favorite drills':drillSkill;
  $('#drillList').innerHTML=`<div class="group"><h2>${heading}</h2>`+(shown.length?drillGroups(shown):drillSkill==='Favorites'?'<p class="empty">No favorites yet. Select ☆ Favorite on any drill to add it here.</p>':'<p class="empty">No drills in this skill match your search.</p>')+'</div>';
}
function toggleFavorite(idx){const name=DRILLS[idx][0];state.favoriteDrills=state.favoriteDrills.includes(name)?state.favoriteDrills.filter(x=>x!==name):[...state.favoriteDrills,name];save();renderDrills();}
$('#drillList').addEventListener('click', e => handleDrillAction(e));
function handleDrillAction(e){
  const t=e.target.closest('button');if(!t)return;const d=t.dataset,idx=Number(d.open??d.rate??d.clearrate??d.fav??d.hide??d.remove);
  if(d.fav!==undefined){toggleFavorite(idx);return;}
  if(d.hide!==undefined||d.remove!==undefined){const name=DRILLS[idx][0];if(!confirm(`Remove “${name}” from the drill library?`))return;state.hiddenDrills.push(name);state.favoriteDrills=state.favoriteDrills.filter(x=>x!==name);save();renderDrills();return;}
  if(d.open!==undefined){openDrill=openDrill===idx?null:idx;}
  else if(d.rate!==undefined){const name=DRILLS[idx][0],r=(state.ratings[name]=state.ratings[name]||{});if(r[d.p]===+d.n){const last=[...state.ratingLog].reverse().find(x=>x.d===name&&x.p===d.p);if(last&&last.t===todayStr())delete r[d.p];else logRating(d.p,name,+d.n);}else{r[d.p]=+d.n;logRating(d.p,name,+d.n);}save();}
  else if(d.clearrate!==undefined){delete state.ratings[DRILLS[idx][0]];save();}else return;
  renderDrills();
}
$('#dSearch').addEventListener('input',renderDrills);
$('#drillPills').addEventListener('click',e=>{const b=e.target.closest('.pill');if(!b)return;drillSkill=b.dataset.s;renderDrills();});
$('#toggleDrillForm').onclick=()=>{$('#drillFormWrap').hidden=!$('#drillFormWrap').hidden;};
$('#cancelDrillForm').onclick=()=>{$('#newDrillForm').reset();$('#drillFormWrap').hidden=true;};
$('#newDrillSkill').innerHTML=SKILLS.map(x=>`<option>${x}</option>`).join('');
$('#newDrillForm').addEventListener('submit',e=>{e.preventDefault();const name=$('#newDrillName').value.trim();if(!name)return;if(DRILLS.some(d=>d[0].toLowerCase()===name.toLowerCase())){alert('A drill with that name already exists.');return;}const d=[name,$('#newDrillSkill').value,$('#newDrillLevel').value,$('#newDrillPlayers').value.trim()||'Any',$('#newDrillDescription').value.trim()];state.customDrills.push(d);DRILLS.push(d);save();drillSkill=d[1];$('#dSearch').value='';$('#newDrillForm').reset();$('#drillFormWrap').hidden=true;renderDrills();});
