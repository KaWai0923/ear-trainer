/* Shared loop region + playhead strip for sample-based A/B practice.
   Original UI; phrase-loop idea only — no third-party branding or chrome. */
'use strict';
const LoopTransport=(()=>{
 const KEY='soundcheck-loop-v1',LENGTHS=[2,4,8,16],DEFAULT_LEN=8,MIN_LEN=1;
 let start=0,len=DEFAULT_LEN,buffer=null,peaks=null,live=null,t0=0,raf=0,drag=null,replay=null,syncing=false;
 const $=id=>document.getElementById(id);
 function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
 function durOf(buf){const d=+(buf&&buf.duration)||0;return d>0?d:0}
 function load(){
  try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Number.isFinite(+s.len))len=clamp(+s.len,MIN_LEN,16);if(s&&Number.isFinite(+s.start))start=+s.start}catch{}
 }
 function save(){try{localStorage.setItem(KEY,JSON.stringify({start,len}))}catch{}}
 function bounds(buf){
  const d=durOf(buf||buffer);
  const L=clamp(len,MIN_LEN,d||16);
  if(!d)return [Math.max(0,start),Math.max(0,start)+L];
  const S=clamp(start,0,Math.max(0,d-L));
  return [S,Math.min(d,S+L)];
 }
 function length(buf){const[a,b]=bounds(buf);return b-a}
 function setLength(seconds,buf){len=clamp(+seconds||DEFAULT_LEN,MIN_LEN,16);save();draw();syncForm();return length(buf||buffer)}
 function setStart(seconds,buf){start=Math.max(0,+seconds||0);save();draw();syncForm();return bounds(buf||buffer)[0]}
 function reset(){start=0;len=DEFAULT_LEN;save();draw();syncForm()}
 function label(){return 'Loop '+length().toFixed(1)+' 秒'}
 function syncForm(){
  const [a,b]=buffer?bounds(buffer):[start,start+len];
  syncing=true;
  if($('loopStart'))$('loopStart').value=(+a).toFixed(2);
  if($('loopEnd'))$('loopEnd').value=(+b).toFixed(2);
  if($('exploreLoopStart'))$('exploreLoopStart').value=(+a).toFixed(2);
  if($('exploreLoopEnd'))$('exploreLoopEnd').value=(+b).toFixed(2);
  if($('loopTransportLabel'))$('loopTransportLabel').textContent=label();
  const d=buffer?durOf(buffer):0;
  if($('loopTransportTime'))$('loopTransportTime').textContent=d?fmtTime(a)+'–'+fmtTime(Math.min(d,a+len))+' / '+fmtTime(d):'—';
  document.querySelectorAll('[data-loop-len]').forEach(btn=>{
   const on=Math.abs(+btn.dataset.loopLen-len)<.05;
   btn.setAttribute('aria-pressed',String(on));
  });
  syncing=false;
 }
 function fmtTime(s){s=Math.max(0,+s||0);const m=Math.floor(s/60),r=(s-m*60);return (m?m+':':'')+r.toFixed(1).padStart(m?4:0,'0')}
 function syncVisibility(){
  const el=$('loopTransport');if(!el)return;
  const body=document.body,hide=body.classList.contains('home-view')||body.classList.contains('teaching-view')||body.classList.contains('sunny-view')||(typeof Home!=='undefined'&&Home.enabled);
  const freq=typeof active!=='undefined'&&active==='frequency'&&!body.classList.contains('eq-lab-view')&&!body.classList.contains('explore-view');
  el.hidden=hide||freq;
 }
 function peaksOf(buf){
  if(!buf||typeof buf.getChannelData!=='function'||!buf.length)return null;
  try{
   const ch=buf.getChannelData(0),cols=600,out=new Float32Array(cols),hop=Math.max(1,Math.floor(ch.length/cols));
   for(let i=0;i<cols;i++){let peak=0;const a=i*hop,b=Math.min(ch.length,a+hop);for(let j=a;j<b;j++){const v=Math.abs(ch[j]);if(v>peak)peak=v}out[i]=peak}
   return out;
  }catch{return null}
 }
 function attachBuffer(buf){
  if(buf&&buf!==buffer){buffer=buf;peaks=peaksOf(buf);syncForm();draw()}
  else if(buf){buffer=buf;syncForm();draw()}
 }
 function bindSource(s,buf){
  attachBuffer(buf);
  const[a,b]=bounds(buf);
  try{s.loop=true;s.loopStart=a;s.loopEnd=b}catch{}
  live=s;
 }
 function setReplay(fn){replay=typeof fn==='function'?fn:null}
 function watch(now,buf){attachBuffer(buf);t0=now;if(!raf)raf=requestAnimationFrame(tick)}
 function stopWatch(){if(raf)cancelAnimationFrame(raf);raf=0;live=null;draw()}
 function playhead(){
  if(!buffer||typeof ctx==='undefined'||!ctx||!raf)return null;
  const[a,b]=bounds(buffer),span=Math.max(.05,b-a),elapsed=Math.max(0,(ctx.currentTime||0)-t0);
  return a+(elapsed%span);
 }
 function tick(){raf=0;draw();if(live|| (typeof voices!=='undefined'&&voices.length))raf=requestAnimationFrame(tick)}
 function xToTime(x,rect,d){return clamp((x-rect.left)/Math.max(1,rect.width),0,1)*d}
 function draw(){
  const c=$('loopTransportWave');if(!c)return;
  const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
  const cssW=Math.max(120,c.clientWidth||c.parentElement?.clientWidth||300),cssH=Math.max(36,c.clientHeight||48);
  if(c.width!==Math.round(cssW*dpr)||c.height!==Math.round(cssH*dpr)){c.width=Math.round(cssW*dpr);c.height=Math.round(cssH*dpr)}
  const g=c.getContext&&c.getContext('2d');if(!g)return;
  g.setTransform(dpr,0,0,dpr,0,0);
  const w=cssW,h=cssH,d=buffer?durOf(buffer):Math.max(len,8);
  const [a,b]=bounds(buffer||{duration:d});
  const styles=getComputedStyle(document.documentElement);
  const bg=styles.getPropertyValue('--surface').trim()||'#F6F5F4';
  const ink=styles.getPropertyValue('--text').trim()||'#1A1A1A';
  const muted=styles.getPropertyValue('--text-muted').trim()||'#6F6F73';
  const accent=styles.getPropertyValue('--accent').trim()||'#2383E2';
  const soft=styles.getPropertyValue('--accent-soft').trim()||'#E7F3F8';
  const border=styles.getPropertyValue('--border-strong').trim()||'#D3D1CB';
  g.clearRect(0,0,w,h);
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  // waveform or placeholder ruler
  g.beginPath();
  if(peaks){
   const mid=h/2,amp=(h/2)-3;
   for(let i=0;i<peaks.length;i++){
    const x=(i+.5)/peaks.length*w,y=peaks[i]*amp;
    g.moveTo(x,mid-y);g.lineTo(x,mid+y);
   }
   g.strokeStyle=muted;g.lineWidth=1;g.stroke();
  }else{
   g.strokeStyle=border;g.lineWidth=1;
   for(let i=0;i<=8;i++){const x=i/8*w;g.beginPath();g.moveTo(x,h*.2);g.lineTo(x,h*.8);g.stroke()}
  }
  const x0=a/d*w,x1=b/d*w;
  g.fillStyle=soft;g.globalAlpha=.85;g.fillRect(x0,0,Math.max(2,x1-x0),h);g.globalAlpha=1;
  g.fillStyle=accent;g.fillRect(x0,0,3,h);g.fillRect(x1-3,0,3,h);
  const ph=playhead();
  if(ph!=null){const px=ph/d*w;g.strokeStyle=ink;g.lineWidth=1.5;g.beginPath();g.moveTo(px,0);g.lineTo(px,h);g.stroke()}
  g.strokeStyle=border;g.lineWidth=1;g.strokeRect(.5,.5,w-1,h-1);
 }
 function hit(x,rect,d){
  const t=xToTime(x,rect,d),[a,b]=bounds(buffer||{duration:d});
  const handle=Math.max(.12,d*0.012);
  if(Math.abs(t-a)<=handle)return 'start';
  if(Math.abs(t-b)<=handle)return 'end';
  if(t>=a&&t<=b)return 'move';
  return 'jump';
 }
 function onPointerDown(ev){
  const c=$('loopTransportWave');if(!c||!buffer)return;
  ev.preventDefault();
  const rect=c.getBoundingClientRect(),d=durOf(buffer),x=ev.clientX;
  drag={mode:hit(x,rect,d),x0:x,start0:start,len0:len};
  try{c.setPointerCapture(ev.pointerId)}catch{}
  if(drag.mode==='jump'){setStart(xToTime(x,rect,d),buffer);drag.mode='move';drag.start0=start}
 }
 function onPointerMove(ev){
  if(!drag||!buffer)return;
  const c=$('loopTransportWave'),rect=c.getBoundingClientRect(),d=durOf(buffer);
  const t=xToTime(ev.clientX,rect,d),t0s=xToTime(drag.x0,rect,d),dt=t-t0s;
  if(drag.mode==='start'){const end=drag.start0+drag.len0;start=t;len=Math.max(MIN_LEN,end-start);draw();syncForm()}
  else if(drag.mode==='end'){len=Math.max(MIN_LEN,t-drag.start0);draw();syncForm()}
  else if(drag.mode==='move'){setStart(drag.start0+dt,buffer)}
 }
 function onPointerUp(){
  if(!drag)return;drag=null;save();syncForm();draw();
  if(typeof replay==='function')try{replay()}catch{}
 }
 function mount(){
  const root=$('loopTransport');if(!root||root.dataset.ready)return;
  root.dataset.ready='1';
  load();syncForm();draw();syncVisibility();
  root.querySelectorAll('[data-loop-len]').forEach(btn=>btn.addEventListener('click',()=>{setLength(+btn.dataset.loopLen,buffer);if(typeof replay==='function')try{replay()}catch{}}));
  for(const id of ['loopStart','loopEnd']){const el=$(id);if(!el)continue;el.addEventListener('change',()=>{if(syncing)return;const a=+$('loopStart').value,b=+$('loopEnd').value;setStart(a,buffer);setLength(Math.max(MIN_LEN,b-a),buffer)})}
  const c=$('loopTransportWave');
  if(c){
   c.addEventListener('pointerdown',onPointerDown);
   c.addEventListener('pointermove',onPointerMove);
   c.addEventListener('pointerup',onPointerUp);
   c.addEventListener('pointercancel',onPointerUp);
   c.addEventListener('keydown',ev=>{
    if(!buffer)return;
    if(ev.key==='ArrowLeft'){setStart(start-.25,buffer);ev.preventDefault()}
    if(ev.key==='ArrowRight'){setStart(start+.25,buffer);ev.preventDefault()}
    if(ev.key==='[' ){setLength(len-1,buffer);ev.preventDefault()}
    if(ev.key===']'){setLength(len+1,buffer);ev.preventDefault()}
   });
  }
  window.addEventListener('resize',()=>draw());
  if(typeof AppHooks!=='undefined'){
   AppHooks.on('navigation:refreshed',syncVisibility);
   AppHooks.on('navigation:leave-extra',syncVisibility);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else try{mount()}catch{}
 return {bounds,length,setLength,setStart,reset,attachBuffer,bindSource,watch,stopWatch,setReplay,syncVisibility,syncForm,draw,label,mount,DEFAULT_LEN,LENGTHS};
})();
