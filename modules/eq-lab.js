/* EQ Lab — progressive reference-vs-practice drills (original copy & DSP).
   Inspired by tile + compare pedagogy; no third-party lesson text/audio. */
'use strict';
const EqLab=(()=>{
 let enabled=false,setIndex=0,itemIndex=0,current=null,answered=false,score=null,listenClock={total:0,start:null};
 const regions=[['low','低頻 Low',125],['mid','中頻 Mid',1000],['high','高頻 High',6000]];
 const sets=[
  {id:'warmup-bright',title:'熱身 · 邊個亮啲',teach:'先聽 A 再聽 B。只問「邊個高頻多啲／亮啲」——唔使講 Hz。頂部進度條可以較 loop 長度同起點，A/B 共用同一段。',kind:'ab',dim:'bright',n:6},
  {id:'warmup-bass',title:'熱身 · 邊個低頻多',teach:'同樣 A/B。聽 kick／低音有冇變厚，唔好靠整體音量估（兩個都會正規化）。',kind:'ab',dim:'bass',n:6},
  {id:'boost-cut',title:'Boost 定 Cut',teach:'聽到改變之後，判斷係推高定削低某一帶。Cut 有時喺「改返原聲」嗰下先最明顯。',kind:'boostcut',n:8},
  {id:'region',title:'低／中／高 區域',teach:'先將頻譜分成三區：約 &lt;400 Hz、400–2.5 kHz、&gt;2.5 kHz。只答區域，唔使精確 Hz。',kind:'region',n:8},
  {id:'character',title:'誇張再認 · 音色性格',teach:'先用大 boost／cut 誇張聽 mud（~250）、boxy（~500）、presence（~3k）、air（~10k）。記住感覺，再聽細啲嘅題目認係邊種。',kind:'character',n:8},
  {id:'match-band',title:'配對一個 bell',teach:'聽「參考」（已 EQ）。用一個 peaking band 去接近佢：先頻率，再方向／gain，最後 Q。',kind:'match',n:6},
  {id:'q-width',title:'闊 Q 定窄 Q',teach:'同樣中心頻率同方向時，低 Q 影響闊、高 Q 較尖。聽「有幾多旁瓣被拖動」。',kind:'qwidth',n:6},
  {id:'gain-headroom',title:'Gain · 邊個需要減',teach:'兩個版本響度未必一樣。聽邊個更易頂到／更近 clipping，應該減 input gain。呢題故意唔做 loudness match，先練「頭房」直覺。',kind:'gain',n:6}
 ];
 const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rand=a=>a[Math.floor(Math.random()*a.length)];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 /* Warmup A/B: the brighter / thicker side is the EQ'd side on a boost, and the flat side on a cut. */
 function abWinner(item){return item.gain>0?item.which:(item.which==='A'?'B':'A')}
 function abDetail(item,ok){
  const win=abWinner(item);
  const trait=item.dim==='bass'?'低頻多／厚':'亮／高頻多';
  const verb=item.gain>0?'推高':'削低';
  return (ok?'啱：':'唔啱：')+item.which+' 喺 '+hz(item.freq)+' '+verb+'咗 '+Math.abs(item.gain)+' dB，所以 '+win+' 先至'+trait;
 }
 async function abMatchGain(buffer,item){
  if(typeof OfflineRender==='undefined'||!ctx)return 1;
  const bounds=(typeof LoopTransport!=='undefined'?LoopTransport.bounds(buffer):null)||(buffer===fileBuffer?[+$('loopStart').value,+$('loopEnd').value]:[0,Math.min(8,buffer.duration||8)]);
  const key=JSON.stringify(['eqlab-ab',item.sample,item.freq,item.gain,item.Q,bounds]);
  const makeup=await OfflineRender.match(buffer,key,async()=>{
   const sr=ctx.sampleRate,dur=Math.max(.25,(bounds[1]-bounds[0])||8),ch=Math.max(1,buffer.numberOfChannels||1);
   async function render(eq){
    const off=new OfflineAudioContext(ch,Math.ceil(sr*dur),sr);
    const nodes=[];
    const {s,start}=startBuffer(off,buffer,nodes,true,bounds);
    let t=s;
    if(eq){const n=filter(off,'peaking',item.freq,item.gain,item.Q);t.connect(n);t=n}
    t.connect(off.destination);
    s.start(0,start);
    return off.startRendering();
   }
   const dry=await render(false),wet=await render(true);
   const dryR=await OfflineRender.rms(dry),wetR=await OfflineRender.rms(wet);
   return dryR/Math.max(1e-6,wetR);
  });
  return clamp(+makeup||1,.25,4);
 }
 function leave(showHomeAfter=true){
  if(!enabled)return;
  stop();enabled=false;current=null;answered=false;
  document.body.classList.remove('eq-lab-view');
  $('eqLabRoot').hidden=true;$('eqLabRoot').innerHTML='';
  if(showHomeAfter&&typeof Home!=='undefined')Home.show();
  AppHooks.emit('navigation:refreshed');
 }
 function open(startSet=null){
  AppHooks.emit('navigation:leave-extra');
  if(typeof Home!=='undefined'&&Home.enabled)Home.hideChrome();
  if(typeof StartingView!=='undefined'&&StartingView.enabled)StartingView.leave();
  if(typeof Sunny!=='undefined'&&Sunny.enabled)leaveSunny();
  if(typeof Explore!=='undefined'&&Explore.enabled)leaveExplore();
  if(typeof Course!=='undefined'&&Course.enabled){Course.enabled=false;$('teachingRoot').innerHTML='';document.body.classList.remove('teaching-view')}
  stop();clearInterval(timer);deadline=0;sessionEnded=false;
  enabled=true;itemIndex=0;answered=false;current=null;
  setIndex=Number.isInteger(startSet)?clamp(startSet,0,sets.length-1):0;
  document.body.classList.add('eq-lab-view');
  document.body.classList.remove('home-view','explore-view','teaching-view','sunny-view');
  for(const id of ['trainTab','teachTab','exploreTab','sunnyTab','startingTab'])$(id)?.setAttribute('aria-pressed','false');
  $('eqLabRoot').hidden=false;
  if(Number.isInteger(startSet))nextItem(true);else renderMenu();
  window.scrollTo(0,0);
  if(typeof LoopTransport!=='undefined')LoopTransport.syncVisibility();
 }
 function nextItem(freshSet){
  stop();answered=false;score=null;listenClock={total:0,start:null};
  const set=sets[setIndex];
  if(freshSet)itemIndex=0;
  if(itemIndex>=set.n){renderDone();return}
  current=makeItem(set);render();
 }
 function makeItem(set){
  const sample=rand(['long-mix','long-keys','long-drums','full-mix','female-spoken','acoustic-guitar','piano','drum-kit','bass']);
  if(set.kind==='ab'){
   const dim=set.dim,boost=Math.random()<.5;
   const freq=dim==='bright'?rand([4000,6000,8000]):rand([80,125,200]);
   const gain=(boost?1:-1)*rand([6,9]);
   const which=Math.random()<.5?'A':'B'; // which side has the EQ
   return {kind:'ab',dim,sample,freq,gain,Q:1.1,which,label:dim==='bright'?'邊個亮啲／高頻多啲？':'邊個低頻多／厚啲？'};
  }
  if(set.kind==='boostcut'){
   const freq=rand([125,250,500,1000,2000,4000,8000]),gain=rand([-9,-6,6,9]);
   return {kind:'boostcut',sample,freq,gain,Q:rand([.8,1.4,2.5]),answer:gain>0?'boost':'cut'};
  }
  if(set.kind==='region'){
   const [id,label,freq]=rand(regions),gain=rand([-9,-6,6,9]);
   return {kind:'region',sample,freq,gain,Q:1.2,answer:id,label};
  }
  if(set.kind==='match'){
   const freq=rand([200,400,800,1600,3200,6400]),gain=rand([-9,-6,6,9]),Q=rand([.7,1.4,3]);
   return {kind:'match',sample,freq,gain,Q,guess:{freq:1000,gain:6,Q:1.4}};
  }
  if(set.kind==='qwidth'){
   const freq=rand([500,1000,2000,4000]),gain=rand([6,9]),wide=Math.random()<.5;
   return {kind:'qwidth',sample,freq,gain,Q:wide?.6:3.5,answer:wide?'wide':'narrow'};
  }
  if(set.kind==='character'){
   const chars=[['mud','Mud 混濁',250,10,1.2],['box','Boxy 箱聲',500,10,1.4],['presence','Presence 清晰',3200,9,1.3],['air','Air 空氣感',10000,8,.9]];
   const c=rand(chars);
   return {kind:'character',sample:rand(['female-spoken','female-sung','full-mix','acoustic-guitar']),freq:c[2],gain:c[3],Q:c[4],answer:c[0],label:c[1]};
  }
  if(set.kind==='gain'){
   const hot=Math.random()<.5?'A':'B';
   return {kind:'gain',sample:rand(['full-mix','drum-kit','female-spoken']),hot,boost:rand([6,9,12]),label:'邊個更易頂／更需要減 gain？'};
  }
  return {kind:'ab',dim:'bright',sample:'full-mix',freq:6000,gain:6,Q:1.4,which:'B',label:'邊個亮啲？'};
 }
 async function ensure(){await audio();const id=current.sample;if(!buffers[id]&&typeof ensureSample==='function'){/* samples.js loads via sourceBuffer */} }
 async function playLab(which){
  if(!enabled||!current)return;
  stop();const token=playToken;try{
   await audio();const buffer=await (async()=>{const prev=$('source').value;$('source').value=current.sample;try{return await sourceBuffer()}finally{$('source').value=prev}})();
   if(token!==playToken||!enabled)return;
   let makeup=1;
   if(current.kind==='ab'&&which===current.which){
    status('配對 A/B RMS 響度，請稍候…');
    try{makeup=await abMatchGain(buffer,current)}catch(e){makeup=1}
    if(token!==playToken||!enabled)return;
   }
   const nodes=[],fade=ctx.createGain();fade.gain.value=0;fade.connect(master);
   const {s,start}=startBuffer(ctx,buffer,nodes);let tail=s;
   const apply=(freq,gain,Q)=>{const n=filter(ctx,'peaking',freq,gain,Q);nodes.push(n);tail.connect(n);tail=n};
   if(current.kind==='ab'){
    if(which===current.which){
     apply(current.freq,current.gain,current.Q);
     const g=ctx.createGain();g.gain.value=makeup;nodes.push(g);tail.connect(g);tail=g;
    }
   }
   else if(current.kind==='match'){
    if(which==='own')apply(current.guess.freq,current.guess.gain,current.guess.Q);
    else if(which==='ref'||which==='question'||which==='B')apply(current.freq,current.gain,current.Q);
   }else if(current.kind==='gain'){
    const hot=(which==='A'&&current.hot==='A')||(which==='B'&&current.hot==='B');
    if(hot){const g=ctx.createGain();g.gain.value=Math.pow(10,current.boost/20);nodes.push(g);tail.connect(g);tail=g}
   }else if(which==='question'||which==='B'||which==='ref')apply(current.freq,current.gain,current.Q);
   tail.connect(fade);
   const now=ctx.currentTime,loopSec=(typeof LoopTransport!=='undefined'?LoopTransport.length(buffer):Math.min(8,buffer.duration||8));
   fade.gain.setValueAtTime(0,now);fade.gain.linearRampToValueAtTime(1,now+.05);
   s.start(now,start);voices.push({nodes,fade});
   if(typeof LoopTransport!=='undefined'){LoopTransport.watch(now,buffer);LoopTransport.setReplay(()=>playLab(which))}
   if(!listenClock.start)listenClock.start=Date.now();
   status('EQ Lab 播放中 · Loop '+loopSec.toFixed(1)+' 秒，循環直至 STOP');
  }catch(e){if(token===playToken)status('EQ Lab 播放失敗：'+e.message)}
 }
 function submit(answer){
  if(!enabled||!current||answered)return;
  answered=true;let ok=false,detail='';
  if(current.kind==='ab'){ok=answer===abWinner(current);detail=abDetail(current,ok)}
  else if(current.kind==='boostcut'){ok=answer===current.answer;detail=(ok?'啱：':'唔啱：')+(current.gain>0?'Boost ':'Cut ')+hz(current.freq)+' · '+current.gain+' dB'}
  else if(current.kind==='region'){ok=answer===current.answer;detail=(ok?'啱：':'唔啱：')+current.label+' · '+hz(current.freq)}
  else if(current.kind==='qwidth'){ok=answer===current.answer;detail=(ok?'啱：':'唔啱：')+(current.answer==='wide'?'闊 Q ':'窄 Q ')+'Q='+fmt(current.Q,2)}
  else if(current.kind==='character'){ok=answer===current.answer;detail=(ok?'啱：':'唔啱：')+current.label+' · '+hz(current.freq)+' / +'+current.gain+' dB'}
  else if(current.kind==='gain'){ok=answer===current.hot;detail=(ok?'啱：':'唔啱：')+'需要減 gain 嘅係 '+current.hot+'（+'+current.boost+' dB）'}
  else if(current.kind==='match'){
   const r=SoundTraining.eq(current.guess,{freq:current.freq,gain:current.gain,Q:current.Q});
   score=r;ok=r.score>=.75;detail=`分數 ${Math.round(r.score*100)}% · 目標 ${hz(current.freq)} / ${current.gain} dB / Q ${fmt(current.Q,2)}`;
   try{if(!Array.isArray(history.eq))history.eq=[];history.eq.push({score:r.score,skills:r.skills,masteryVersion:2,time:Date.now(),freq:current.freq,question:{freq:current.freq,gain:current.gain,Q:current.Q},source:'eq-lab'});if(history.eq.length>200)history.eq=history.eq.slice(-200);save();progress()}catch{}
  }
  const fb=$('eqLabFeedback');if(fb){fb.className='eq-lab-feedback '+(ok?'ok':'no');fb.textContent=detail}
  const next=$('eqLabNext');if(next)next.disabled=false;
  status(detail);
 }
 function renderDone(){
  const set=sets[setIndex],more=setIndex<sets.length-1;
  $('eqLabRoot').innerHTML=`<section class="eq-lab"><header class="eq-lab-head"><button type="button" id="eqLabHome">← 首頁</button><h2>${esc(set.title)} · 完成</h2></header>
   <p>呢組 ${set.n} 題練完。重點：${esc(set.teach.replace(/<[^>]+>/g,''))}</p>
   <div class="choices">${more?`<button type="button" id="eqLabMore">下一組 →</button>`:''}<button type="button" id="eqLabAgain">再做呢組</button><button type="button" id="eqLabPick">揀其他組</button></div></section>`;
  $('eqLabHome').onclick=()=>leave(true);
  if($('eqLabMore'))$('eqLabMore').onclick=()=>{setIndex++;nextItem(true)};
  $('eqLabAgain').onclick=()=>nextItem(true);
  $('eqLabPick').onclick=renderMenu;
 }
 function renderMenu(){
  $('eqLabRoot').innerHTML=`<section class="eq-lab"><header class="eq-lab-head"><button type="button" id="eqLabHome">← 首頁</button><h2>EQ Lab 對比練習</h2></header>
   <p class="eq-lab-teach">先聽分別，再動手調。全部用我哋自己嘅素材同計分，由淺入深；可隨時返屋企。</p>
   <div class="eq-lab-sets">${sets.map((s,i)=>`<button type="button" class="home-tile home-tile-train" data-set="${i}"><span class="home-tile-title">${i+1}. ${esc(s.title)}</span><span class="home-tile-blurb">${esc(s.teach.replace(/<[^>]+>/g,'').slice(0,42))}…</span></button>`).join('')}</div></section>`;
  $('eqLabHome').onclick=()=>leave(true);
  $('eqLabRoot').querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{setIndex=+b.dataset.set;nextItem(true)});
 }
 function render(){
  if(!current){renderMenu();return}
  const set=sets[setIndex];
  let controls='';
  if(current.kind==='ab')controls=`<div class="choices"><button data-ans="A">A 亮／厚啲</button><button data-ans="B">B 亮／厚啲</button></div><p class="eq-lab-q">${esc(current.label)}</p>`;
  if(current.kind==='boostcut')controls=`<div class="choices"><button data-ans="boost">Boost 推高</button><button data-ans="cut">Cut 削低</button></div>`;
  if(current.kind==='region')controls=`<div class="choices">${regions.map(([id,label])=>`<button data-ans="${id}">${label}</button>`).join('')}</div>`;
  if(current.kind==='qwidth')controls=`<div class="choices"><button data-ans="wide">闊 Q</button><button data-ans="narrow">窄 Q</button></div>`;
  if(current.kind==='character')controls=`<div class="choices"><button data-ans="mud">Mud ~250</button><button data-ans="box">Boxy ~500</button><button data-ans="presence">Presence ~3k</button><button data-ans="air">Air ~10k</button></div>`;
  if(current.kind==='gain')controls=`<div class="choices"><button data-ans="A">A 需要減</button><button data-ans="B">B 需要減</button></div><p class="eq-lab-q">${esc(current.label)}</p>`;
  if(current.kind==='match')controls=`<div class="eq-lab-match">${select('labFreq','Frequency',bands.filter(f=>f>=80&&f<=12500).map(f=>[f,hz(f)+' Hz']),current.guess.freq)}${select('labGain','Gain (dB)',[-9,-6,-3,3,6,9].map(v=>[v,v+' dB']),current.guess.gain)}${select('labQ','Q',[.7,1.4,3].map(v=>[v,String(v)]),current.guess.Q)}</div>
   <div class="choices"><button id="labPlayOwn">▶ 聽我嘅 EQ</button><button id="labSubmitMatch">交卷</button></div>`;
  const playBtns=(current.kind==='ab'||current.kind==='gain')
   ?`<button id="labPlayA">▶ A</button><button id="labPlayB">▶ B</button>`
   :current.kind==='match'
    ?`<button id="labPlayDry">▶ 原聲</button><button id="labPlayRef">▶ 參考 EQ</button>`
    :`<button id="labPlayDry">▶ 原聲</button><button id="labPlayQ">▶ 題目</button>`;
  $('eqLabRoot').innerHTML=`<section class="eq-lab"><header class="eq-lab-head"><button type="button" id="eqLabHome">← 首頁</button>
   <div><p class="home-kicker">EQ Lab · ${setIndex+1}/${sets.length}</p><h2>${esc(set.title)}</h2><p class="eq-lab-progress">第 ${itemIndex+1} / ${set.n} 題</p></div></header>
   <details class="eq-lab-teach" open><summary>先學一招</summary><p>${set.teach}</p></details>
   <div class="choices eq-lab-transport">${playBtns}<button id="labStop" class="danger">■ STOP</button></div>
   ${controls}
   <p id="eqLabFeedback" class="eq-lab-feedback" role="status"></p>
   <div class="choices"><button id="eqLabNext" disabled>下一題 →</button><button id="eqLabMenu" type="button">全部練習組</button></div>
   <small>素材：${esc(current.sample)} · 全部本機處理 · 唔複製任何第三方課文／音檔</small></section>`;
  $('eqLabHome').onclick=()=>leave(true);
  $('labStop').onclick=stop;
  if($('labPlayA'))$('labPlayA').onclick=()=>playLab('A');
  if($('labPlayB'))$('labPlayB').onclick=()=>playLab('B');
  if($('labPlayDry'))$('labPlayDry').onclick=()=>playLab('original');
  if($('labPlayQ'))$('labPlayQ').onclick=()=>playLab('question');
  if($('labPlayRef'))$('labPlayRef').onclick=()=>playLab('ref');
  $('eqLabRoot').querySelectorAll('[data-ans]').forEach(b=>b.onclick=()=>submit(b.dataset.ans));
  if($('labSubmitMatch'))$('labSubmitMatch').onclick=()=>{
   current.guess={freq:+$('labFreq').value,gain:+$('labGain').value,Q:+$('labQ').value};submit('match');
  };
  if($('labPlayOwn'))$('labPlayOwn').onclick=()=>{
   current.guess={freq:+$('labFreq').value,gain:+$('labGain').value,Q:+$('labQ').value};playLab('own');
  };
  for(const id of ['labFreq','labGain','labQ'])if($(id))$(id).oninput=()=>{current.guess={freq:+$('labFreq').value,gain:+$('labGain').value,Q:+$('labQ').value}};
  $('eqLabNext').onclick=()=>{itemIndex++;nextItem(false)};
  $('eqLabMenu').onclick=renderMenu;
  AppHooks.emit('navigation:refreshed');
 }
 AppHooks.on('navigation:leave-extra',()=>{if(enabled)leave(false)});
 function loadItem(item){if(!enabled||!item)return;current=item;answered=false;score=null;listenClock={total:0,start:null};render()}
 return {get enabled(){return enabled},open,leave,sets,playLab,abWinner,abDetail,loadItem,get current(){return current}};

})();
