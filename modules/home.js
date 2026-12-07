/* Clean tile homepage. Leaves other roots alone until a tile is chosen. */
'use strict';
const Home=(()=>{
 let enabled=true;
 const tiles=[
  {id:'eq-lab',group:'train',icon:'🎛',title:'EQ Lab',blurb:'EQ 對比練習'},
  {id:'eq',group:'train',icon:'〰',title:'EQ Boost/Cut',blurb:'EQ 均衡'},
  {id:'frequency',group:'train',icon:'♪',title:'Frequency',blurb:'Frequency ID'},
  {id:'compression',group:'train',icon:'▬',title:'Comp',blurb:'壓縮 Compression'},
  {id:'feedback',group:'train',icon:'◎',title:'Feedback',blurb:'Feedback ring-out'},
  {id:'gain',group:'train',icon:'⬆',title:'Gain',blurb:'增益／頭房'},
  {id:'vocal',group:'train',icon:'🎤',title:'Vocal',blurb:'Vocal problems'},
  {id:'comb',group:'train',icon:'≋',title:'Comb',blurb:'極性／梳狀'},
  {id:'explore',group:'tool',icon:'🛠',title:'Explore',blurb:'Channel Strip · Solo'},
  {id:'reverb',group:'tool',icon:'❄',title:'Reverb',blurb:'混響 · Explore FX'},
  {id:'teaching',group:'learn',icon:'📖',title:'Teaching',blurb:'教學 A/B'},
  {id:'sunny',group:'learn',icon:'☀',title:'音響工程課程',blurb:'理論／公式／安全'},
  {id:'starting',group:'learn',icon:'📌',title:'Starting Point',blurb:'起手參數'},
  {id:'progress',group:'meta',icon:'📊',title:'進度',blurb:'備份／復原'}
 ];
 function leaveOthers(){
  if(typeof EqLab!=='undefined'&&EqLab.enabled)EqLab.leave(false);
  if(typeof StartingView!=='undefined'&&StartingView.enabled)StartingView.leave();
  if(typeof Sunny!=='undefined'&&Sunny.enabled)leaveSunny();
  if(typeof Explore!=='undefined'&&Explore.enabled)leaveExplore();
  if(typeof Course!=='undefined'&&Course.enabled){Course.enabled=false;$('teachingRoot').innerHTML='';document.body.classList.remove('teaching-view')}
  stop();clearInterval(timer);deadline=0;sessionEnded=false;
 }
 function show(){
  leaveOthers();
  enabled=true;
  document.body.classList.add('home-view');
  if(typeof LoopTransport!=='undefined')LoopTransport.syncVisibility();
  document.body.classList.remove('explore-view','teaching-view','sunny-view','eq-lab-view');
  for(const id of ['trainTab','teachTab','exploreTab','sunnyTab','startingTab'])if($(id))$(id).setAttribute('aria-pressed','false');
  const root=$('homeRoot');if(!root)return;
  root.hidden=false;
  root.innerHTML=`<section class="home-hero" aria-label="首頁"><p class="home-kicker">Soundcheck Lab</p><h2>揀一個練習</h2><p class="home-lead">一格一主題。</p></section>
   <nav class="home-grid" aria-label="練習主題">${tiles.map(t=>`<button type="button" class="home-tile home-tile-${t.group}" data-home="${t.id}"><span class="home-tile-icon" aria-hidden="true">${t.icon}</span><span class="home-tile-title">${t.title}</span><span class="home-tile-blurb">${t.blurb}</span></button>`).join('')}</nav>
   <p class="home-note safety">🎧 請先調低實體音量。模擬 feedback 唔係真實回授。</p>`;
  root.querySelectorAll('[data-home]').forEach(btn=>btn.onclick=()=>open(btn.dataset.home));
  if($('homeBtn')){$('homeBtn').hidden=true;$('homeBtn').setAttribute('aria-pressed','true')}
  AppHooks.emit('navigation:refreshed');
  window.scrollTo(0,0);
 }
 function hideChrome(fromHome){
  enabled=false;
  document.body.classList.remove('home-view');
  const root=$('homeRoot');if(root){root.hidden=true;root.innerHTML=''}
  if($('homeBtn')){$('homeBtn').hidden=false;$('homeBtn').setAttribute('aria-pressed','false')}
  if(typeof LoopTransport!=='undefined')LoopTransport.syncVisibility();
 }
 function openTraining(module){
  hideChrome();
  active=module;
  document.body.classList.remove('explore-view','teaching-view','sunny-view','eq-lab-view');
  for(const id of ['trainTab','teachTab','exploreTab','sunnyTab','startingTab'])$(id).setAttribute('aria-pressed',String(id==='trainTab'));
  chooseModuleSource();generate();
  $('trainTab')?.scrollIntoView({block:'nearest'});
  status('訓練：'+(modules.find(m=>m[0]===module)?.[1]||module));
  AppHooks.emit('navigation:refreshed');
 }
 function open(id){
  if(id==='progress'){
   hideChrome();
   for(const x of ['trainTab','teachTab','exploreTab','sunnyTab','startingTab'])$(x)?.setAttribute('aria-pressed',String(x==='trainTab'));
   active=modules.some(m=>m[0]===active)&&active!=='sandbox'?active:'frequency';
   chooseModuleSource();generate();
   setTimeout(()=>$('trainingProgress')?.scrollIntoView({behavior:'smooth',block:'start'}),50);
   status('進度同備份喺下面。');
   AppHooks.emit('navigation:refreshed');
   return;
  }
  if(id==='explore'){hideChrome();openExplore();return}
  if(id==='teaching'){hideChrome();openCourse(0);return}
  if(id==='sunny'){hideChrome();openSunny(0);return}
  if(id==='starting'){hideChrome();StartingView.open();return}
  if(id==='eq-lab'){hideChrome();EqLab.open();return}
  if(id==='gain'){hideChrome();EqLab.open(7);return} // Gain 頭房 set index after character set added
  if(id==='reverb'){hideChrome();openExplore();setTimeout(()=>{const fx=$('fxRack');if(fx)fx.scrollIntoView({block:'start'})},80);status('Explore · 撳 SPACE 開 Reverb 練習聽感（wet／bypass）');return}
  if(tiles.some(t=>t.id===id&&t.group==='train')){openTraining(id);return}
 }
 function goHome(){show()}
 // First paint: home unless a deep view was restored later by ProgressStore.
 document.body.classList.add('home-view');
 if($('homeRoot'))$('homeRoot').hidden=false;
 AppHooks.on('navigation:leave-extra',()=>{/* peers leave themselves */});
 return {get enabled(){return enabled},show,open,goHome,hideChrome,tiles};
})();
