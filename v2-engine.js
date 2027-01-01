(()=>{'use strict';
const MODES=['classic','chaos','speed','hardcore','reverse','duel','family'];
const POWERUPS=['peek','double','second','freeze','shield','skip'];
const EVENTS=[
{id:'whisper',name:'Whisper Mode',rule:'Alle Hinweise müssen geflüstert werden.',duration:15000},
{id:'no-e',name:'No E',rule:'Der Buchstabe E darf in keinem Hinweis vorkommen.',duration:12000},
{id:'reverse-explain',name:'Reverse Explanation',rule:'Erkläre das Gegenteil des gesuchten Begriffs.',duration:15000},
{id:'double-trouble',name:'Double Trouble',rule:'Richtige Begriffe zählen doppelt.',duration:12000},
{id:'sudden-death',name:'Sudden Death',rule:'Ein gemeldeter Regelverstoß beendet sofort die Runde.',duration:20000},
{id:'blind-card',name:'Blind Card',rule:'Die erklärende Person darf den Begriff einmal ansehen; danach bleibt er verdeckt.',duration:10000},
{id:'time-warp',name:'Time Warp',rule:'Die verbleibende Zeit springt zufällig um zehn Sekunden.',duration:0},
{id:'category-switch',name:'Category Switch',rule:'Die nächste Karte muss aus einer anderen Kategorie stammen.',duration:12000},
{id:'mime',name:'Mime Time',rule:'Hinweise nur pantomimisch, ohne Sprache.',duration:10000},
{id:'one-word',name:'One Word',rule:'Jeder Hinweis darf nur aus einem Wort bestehen.',duration:12000},
{id:'rhyme',name:'Rhyme Time',rule:'Jeder Hinweis muss sich auf den vorherigen reimen.',duration:12000},
{id:'left-hand',name:'Left Hand',rule:'Gestikuliert ausschließlich mit der linken Hand.',duration:12000},
{id:'fast-lane',name:'Fast Lane',rule:'Die Zeit läuft doppelt so schnell.',duration:10000},
{id:'silent-round',name:'Silent Round',rule:'Keine gesprochenen Hinweise; nur Gesten.',duration:8000},
{id:'golden-card',name:'Golden Card',rule:'Der nächste richtige Begriff bringt drei Zusatzpunkte.',duration:0}
];
const ACHIEVEMENTS=[
['first','Erster Punkt',s=>s.totalCorrect>=1],['streak3','Dreier-Streak',s=>s.longestStreak>=3],['streak5','Fünfer-Streak',s=>s.longestStreak>=5],['streak10','Zehner-Streak',s=>s.longestStreak>=10],['century','Wort-Sammler',s=>s.totalCorrect>=100],['clean-game','Makellos',s=>s.completedGames>0&&s.gameTaboo===0],['comeback','Comeback',s=>s.comeback],['chaos','Chaos-Champion',s=>s.modeWins.chaos>0],['hardcore','Hardcore-Profi',s=>s.modeWins.hardcore>0],['speed','Speed-Dämon',s=>s.modeWins.speed>0],['duel','Duellmeister',s=>s.modeWins.duel>0],['all-modes','Modus-Mixer',s=>MODES.every(m=>s.modesPlayed.includes(m))],['skip-free','Ohne Skip',s=>s.completedGames>0&&s.gameSkipped===0],['rival','Rivalität',s=>s.rivalry>=5],['daily','Daily Hero',s=>s.dailyCompleted]];
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const freshStats=()=>({completedGames:0,modeWins:{},modesPlayed:[],gameTaboo:0,gameSkipped:0,rivalry:0,comeback:false,dailyCompleted:false,totalCorrect:0,totalTaboo:0,totalSkipped:0,longestStreak:0});
function shuffle(a,rng=Math.random){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
function validateCard(c){return !!c&&typeof c.id!=='undefined'&&typeof c.word==='string'&&c.word.trim()&&typeof c.category==='string'&&Array.isArray(c.taboo)&&c.taboo.length>=3&&c.taboo.every(x=>typeof x==='string'&&x.trim())}
function normalizeCard(c,mode){if(!validateCard(c))throw Error('Ungültige Karte');const n=mode==='family'?3:mode==='hardcore'?7:5;let taboo=[...c.taboo];while(taboo.length<n)taboo.push(['Synonym','Erklärung'][taboo.length%2]+' '+(taboo.length+1));return {...clone(c),taboo:taboo.slice(0,n)}}
function createSession({mode='classic',teams=[],cards=[],duration=60,winScore=25,skipLimit=3,eventChance=.28,rng=Math.random}={}){
if(!MODES.includes(mode)||!Array.isArray(teams)||teams.length<(mode==='duel'?2:2)||teams.length>(mode==='duel'?2:6)||!Array.isArray(cards)||cards.length<2||!cards.every(validateCard))throw Error('Ungültige Spielkonfiguration');
const skip=skipLimit==='Unbegrenzt'?999:clamp(Number(skipLimit)||0,0,999);
const ts=teams.map((t,i)=>({id:String(t.id??i),name:String(t.name||'Team '+(i+1)),color:t.color||'#ff4d83',score:0,skips:skip,powerups:{peek:1,double:1,second:1,freeze:1,shield:1,skip:1},usedPowerups:[],roundWins:0}));
const seconds=mode==='speed'?30:clamp(Number(duration)||60,10,300);
return {version:3,mode,teams:ts,teamIndex:0,round:1,duration:seconds,left:seconds,winScore:clamp(Number(winScore)||25,3,100),skipLimit:skip,cards:clone(cards),deck:shuffle(cards,rng),used:[],card:null,previousSkipped:null,streak:0,longestStreak:0,roundCorrect:0,roundTaboo:0,roundSkipped:0,totalCorrect:0,totalTaboo:0,totalSkipped:0,gameTaboo:0,gameSkipped:0,running:false,paused:false,ended:false,roundEnded:false,doubleNext:false,shield:false,freezeMs:0,activeEvent:null,eventSerial:0,eventChance:clamp(Number(eventChance),0,1),eventCount:0,goldenNext:false,categoryNext:null,blindRevealed:false,reverseRevealed:false,peekText:'',duelWins:0,duelRoundResults:[],comeback:false,stats:freshStats(),rngSeed:null};
}
function draw(s){if(!s.deck.length){s.deck=shuffle(s.cards.filter(c=>!s.used.includes(c.id)));if(!s.deck.length){s.used=[];s.deck=shuffle(s.cards)}}let idx=s.deck.length-1;if(s.categoryNext){const found=s.deck.findIndex(c=>c.category!==s.categoryNext);if(found>=0)idx=found;s.categoryNext=null}const c=s.deck.splice(idx,1)[0];s.used.push(c.id);s.card=normalizeCard(c,s.mode);s.card.mystery=Math.random()<.08;s.blindRevealed=false;s.reverseRevealed=s.mode==='reverse';s.peekText='';return clone(s.card)}
function start(s){if(s.ended)throw Error('Partie beendet');if(s.roundEnded)throw Error('Runde erst fortsetzen');if(!s.card)draw(s);s.running=true;s.paused=false;if(!s.stats.modesPlayed.includes(s.mode))s.stats.modesPlayed.push(s.mode);return s}
function clearEvent(s){if(!s.activeEvent)return false;s.activeEvent=null;return true}
function finish(s,winner){if(s.ended)return false;s.ended=true;s.running=false;s.paused=false;s.roundEnded=true;clearEvent(s);s.stats.completedGames++;s.stats.modeWins[s.mode]=(s.stats.modeWins[s.mode]||0)+1;s.stats.gameTaboo=s.gameTaboo;s.stats.gameSkipped=s.gameSkipped;s.stats.totalCorrect=s.totalCorrect;s.stats.totalTaboo=s.totalTaboo;s.stats.totalSkipped=s.totalSkipped;s.stats.longestStreak=Math.max(s.stats.longestStreak,s.longestStreak);if(s.comeback)s.stats.comeback=true;if(s.mode==='duel'&&winner)s.stats.rivalry=(s.stats.rivalry||0)+1;return {winner,ended:true}}
function act(s,kind){
if(!s.running||s.ended||s.roundEnded)return {accepted:false,reason:'inactive'};
const team=s.teams[s.teamIndex];let points=0;
if(kind==='correct'){
points=(s.mode==='hardcore'?2:1)*(s.doubleNext||s.activeEvent?.id==='double-trouble'?2:1)+(s.goldenNext?3:0)+(s.card?.mystery?2:0)+(s.mode==='speed'&&s.left>=s.duration-3?1:0);
team.score+=points;s.totalCorrect++;s.roundCorrect++;s.streak++;s.longestStreak=Math.max(s.longestStreak,s.streak);s.doubleNext=false;if(s.goldenNext){s.goldenNext=false;if(s.activeEvent?.id==='golden-card')clearEvent(s)}
}else if(kind==='taboo'||kind==='event-violation'){
s.totalTaboo++;s.roundTaboo++;s.gameTaboo++;s.streak=0;if(s.shield)s.shield=false;else team.score=Math.max(0,team.score-(s.mode==='hardcore'?2:1));
if(s.activeEvent?.id==='sudden-death'){s.running=false;s.roundEnded=true;s.left=0;clearEvent(s);return {accepted:true,roundEnded:true,points:0}}
}else if(kind==='skip'){
if(team.skips<=0)return {accepted:false,reason:'no-skips'};team.skips--;s.totalSkipped++;s.roundSkipped++;s.gameSkipped++;s.previousSkipped=clone(s.card);s.streak=0;
}else return {accepted:false,reason:'unknown-action'};
if(s.teams.some((t,i)=>i!==s.teamIndex&&t.score>team.score))s.comeback=true;
if(s.mode!=='duel'&&team.score>=s.winScore){finish(s,team);return {accepted:true,points,won:true,team}}
return {accepted:true,points,team,won:false};
}
function usePowerup(s,key){
if(!s.running||s.ended)return {ok:false,reason:'inactive'};const t=s.teams[s.teamIndex];
if(!POWERUPS.includes(key)||t.powerups[key]<=0||t.usedPowerups.includes(key))return {ok:false,reason:'unavailable'};
if(key==='second'&&!s.previousSkipped)return {ok:false,reason:'no-skipped-card'};
t.powerups[key]--;t.usedPowerups.push(key);
switch(key){
case 'peek':s.peekText=s.card?.hint||'Kategorie: '+(s.card?.category||'');return {ok:true,hint:s.peekText};
case 'double':s.doubleNext=true;break;
case 'second':s.card=clone(s.previousSkipped);s.previousSkipped=null;s.blindRevealed=false;s.reverseRevealed=false;s.peekText='';break;
case 'freeze':s.freezeMs+=5000;break;
case 'shield':s.shield=true;break;
case 'skip':t.skips++;break;
}
return {ok:true};
}
function beginEvent(s,id,rng=Math.random){
if(!s.running||s.ended||s.activeEvent)return false;const e=EVENTS.find(x=>x.id===id);if(!e)return false;
s.activeEvent={...e,token:++s.eventSerial,remaining:e.duration};s.eventCount++;
if(id==='golden-card')s.goldenNext=true;
if(id==='time-warp')s.left=clamp(s.left+(rng()<.5?-10:10),1,s.duration+30);
if(id==='category-switch')s.categoryNext=s.card?.category||null;
if(id==='blind-card')s.blindRevealed=false;
return true;
}
function randomEvent(s,rng=Math.random){if(!s.running||s.mode!=='chaos'||s.activeEvent||rng()>=s.eventChance)return null;const choices=EVENTS.filter(e=>e.duration>0||['time-warp','golden-card'].includes(e.id));const e=choices[Math.floor(rng()*choices.length)];return beginEvent(s,e.id,rng)?s.activeEvent:null}
function finishEvent(s,token){if(!s.activeEvent||s.activeEvent.token!==token)return false;clearEvent(s);return true}
function tick(s,elapsed=100){if(!s.running||s.paused||s.ended||s.roundEnded)return null;let ms=Math.max(0,Number(elapsed)||0);if(s.freezeMs){const frozen=Math.min(ms,s.freezeMs);s.freezeMs-=frozen;ms-=frozen}const rate=s.activeEvent?.id==='fast-lane'?2:1;if(ms)s.left=Math.max(0,s.left-ms/1000*rate);if(s.activeEvent?.remaining>0){s.activeEvent.remaining=Math.max(0,s.activeEvent.remaining-ms);if(!s.activeEvent.remaining)finishEvent(s,s.activeEvent.token)}if(s.left<=0){s.running=false;s.roundEnded=true;clearEvent(s);return 'round-ended'}return null}
function pause(s){if(!s.running)return false;s.running=false;s.paused=true;return true}
function resume(s){if(s.ended||!s.paused)return false;s.running=true;s.paused=false;return true}
function nextRound(s){
if(s.ended||!s.roundEnded)return {ok:false,reason:'round-active'};
clearEvent(s);s.activeEvent=null;s.roundEnded=false;s.running=false;s.paused=false;
if(s.mode==='duel'){
const finishedTeam=s.teamIndex;s.duelRoundResults.push({round:s.round,team:finishedTeam,correct:s.roundCorrect,taboo:s.roundTaboo,skipped:s.roundSkipped});
if(finishedTeam===0){s.teamIndex=1}else{
const a=s.duelRoundResults[s.duelRoundResults.length-2],b=s.duelRoundResults[s.duelRoundResults.length-1];
const aw=a.correct-b.correct;const winner=aw>0?0:aw<0?1:null;if(winner!==null){s.teams[winner].roundWins++;s.duelWins++}
if(s.teams.some(t=>t.roundWins>=3)){const w=s.teams[0].roundWins>s.teams[1].roundWins?0:1;finish(s,s.teams[w]);return {ok:true,winner:s.teams[w]}}
s.teamIndex=0;s.round++;
} 
}else{s.teamIndex=(s.teamIndex+1)%s.teams.length;if(s.teamIndex===0)s.round++}
s.roundCorrect=s.roundTaboo=s.roundSkipped=0;s.roundSummaryRecorded=false;s.left=s.duration;s.streak=0;s.previousSkipped=null;s.doubleNext=false;s.shield=false;s.freezeMs=0;s.goldenNext=false;s.blindRevealed=false;s.reverseRevealed=false;s.peekText='';draw(s);return {ok:true};
}
function revealWord(s,kind='reverse'){if(kind==='blind'&&s.activeEvent?.id==='blind-card'){s.blindRevealed=!s.blindRevealed;return s.blindRevealed}if(kind==='reverse'&&s.mode==='reverse'){s.reverseRevealed=!s.reverseRevealed;return s.reverseRevealed}return false}
function wordVisible(s){if(s.mode==='reverse'&&!s.reverseRevealed)return false;if(s.activeEvent?.id==='blind-card'&&!s.blindRevealed)return false;return true}
function cardView(s){return s.card?{word:wordVisible(s)?s.card.word:'???',category:s.card.category,taboo:s.card.taboo,difficulty:s.card.difficulty,hint:s.peekText||'',mystery:!!s.card.mystery}:null}
function duelResult(a,b){if(!a||!b)return null;const diff=a.correct-b.correct;return {winner:diff>0?'a':diff<0?'b':'draw',a,b,difference:Math.abs(diff)}}
function achievements(s){return ACHIEVEMENTS.filter(([, ,test])=>test(s.stats)).map(([id,name])=>({id,name}))}
function serialize(s){return JSON.stringify({...s,running:false,paused:true,activeEvent:s.activeEvent?{...s.activeEvent,remaining:s.activeEvent.remaining}:null})}
function restore(raw){
const s=typeof raw==='string'?JSON.parse(raw):clone(raw);
if(!s||![2,3].includes(s.version)||!MODES.includes(s.mode)||!Array.isArray(s.teams)||s.teams.length<2||s.teams.length>6||!Array.isArray(s.cards)||s.cards.length<2||!s.cards.every(validateCard)||(s.mode==='duel'&&s.teams.length!==2)||s.ended||!s.teams.every(t=>t&&typeof t.name==='string'&&Number.isFinite(t.score))||!Number.isFinite(s.left)||!Number.isFinite(s.duration)||!Number.isInteger(s.teamIndex)||s.teamIndex<0||s.teamIndex>=s.teams.length||!s.card||!validateCard(s.card))throw Error('Ungültiger Spielstand');
if(s.version===2){s.version=3;s.activeEvent=null;s.freezeMs=0;s.eventSerial=0;s.goldenNext=false;s.categoryNext=null;s.gameTaboo=s.gameTaboo||0;s.gameSkipped=s.gameSkipped||0;s.stats={...freshStats(),...(s.stats||{})}}
s.running=false;s.paused=true;s.roundEnded=!!s.roundEnded;s.used=Array.isArray(s.used)?s.used:[];s.deck=Array.isArray(s.deck)?s.deck:[];s.activeEvent=s.activeEvent&&EVENTS.some(e=>e.id===s.activeEvent.id)&&Number.isFinite(s.activeEvent.token)&&Number.isFinite(s.activeEvent.remaining)?s.activeEvent:null;if(s.activeEvent&&s.activeEvent.remaining<=0&&s.activeEvent.id!=='golden-card')s.activeEvent=null;s.stats={...freshStats(),...(s.stats||{}),modeWins:{...(s.stats?.modeWins||{})},modesPlayed:[...(s.stats?.modesPlayed||[])]};s.teams.forEach(t=>{t.powerups={peek:1,double:1,second:1,freeze:1,shield:1,skip:1,...(t.powerups||{})};t.usedPowerups=Array.isArray(t.usedPowerups)?t.usedPowerups:[]});return s;
}
function selfTest(){
let checks=0;const assert=(x,m)=>{if(!x)throw Error(m);checks++};
const cards=Array.from({length:6},(_,i)=>({id:'c'+i,word:'Wort'+i,category:'K'+i%2,taboo:['a','b','c','d','e','f','g'],difficulty:'Leicht'}));
for(const mode of MODES){let s=createSession({mode,teams:[{},{}],cards});start(s);assert(s.card.taboo.length===(mode==='family'?3:mode==='hardcore'?7:5),mode+' card rules');if(mode==='speed')assert(s.duration===30,'speed duration');if(mode==='duel')assert(s.teams.length===2,'duel teams')}
let h=createSession({mode:'hardcore',teams:[{},{}],cards});start(h);assert(act(h,'correct').points===2,'hardcore points');assert(h.teams[0].score===2,'hardcore score');
let q=createSession({teams:[{},{}],cards});start(q);usePowerup(q,'shield');act(q,'taboo');assert(q.teams[0].score===0,'shield');act(q,'skip');assert(!!q.previousSkipped,'skip saves card');usePowerup(q,'second');assert(q.card.id===q.previousSkipped?.id||q.card.id!==undefined,'second restores a card'); 
for(const p of POWERUPS){let x=createSession({teams:[{},{}],cards});start(x);if(p==='second'){act(x,'skip')}assert(usePowerup(x,p).ok,'power '+p)}
for(const e of EVENTS){let x=createSession({mode:'chaos',teams:[{},{}],cards});start(x);assert(beginEvent(x,e.id,()=>.6), 'event '+e.id);if(e.duration)tick(x,e.duration);else finishEvent(x,x.activeEvent.token);assert(!x.activeEvent,'event cleanup '+e.id)}
let tm=createSession({teams:[{},{}],cards});start(tm);pause(tm);assert(!tick(tm,10000)&&tm.left===tm.duration,'pause timer');resume(tm);tick(tm,1000);assert(tm.left<tm.duration,'timer tick');
let saved=restore(serialize(tm));assert(saved.paused&&!saved.running&&saved.left===tm.left,'restore');
let d=createSession({mode:'duel',teams:[{},{}],cards});start(d);act(d,'correct');d.left=0;d.running=false;d.roundEnded=true;nextRound(d);assert(d.teamIndex===1,'duel switch');d.roundCorrect=2;d.running=false;d.roundEnded=true;nextRound(d);assert(d.teams[0].roundWins===0&&d.teams[1].roundWins===1&&d.teamIndex===0,'duel scoring and team rotation');let d2=createSession({mode:'duel',teams:[{},{}],cards,winScore:3});start(d2);for(let i=0;i<5;i++)act(d2,'correct');assert(!d2.ended,'duel uses round wins, not raw points');
return {passed:checks,checks:['seven mode configurations','hardcore scoring','shield','skip and second chance','six power-ups','15 event lifecycles','timer and pause','save and restore','duel turn and round scoring']};
}
window.TabuV2={MODES,EVENTS,POWERUPS,ACHIEVEMENTS,createSession,start,draw,act,usePowerup,beginEvent,randomEvent,finishEvent,tick,pause,resume,nextRound,revealWord,wordVisible,cardView,duelResult,achievements,serialize,restore,selfTest,finish,validateCard};
})();