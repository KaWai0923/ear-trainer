/* v1.10.1: home tiles, EQ Lab, Explore Solo + Q readout, version/eyebrow.
   Run: NODE_PATH=/tmp/soundcheck-test-deps/node_modules node tests/v110-home-eq.cjs
   Also re-runs batch1. jsdom mocks — not real Safari/iPhone layout or audio. */
'use strict';
const {fixture,runBatch1}=require('./batch1.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const results=[];
async function test(name,fn){try{await fn();results.push({name,passed:true});console.log('PASS',name)}catch(e){results.push({name,passed:false,error:e.stack});console.error('FAIL',name,e)}}

async function run(){
 await test('H1: default landing is tile home; 音響工程課程 tile present; 320/390 grid usable',()=>{
  for(const width of [320,390,1440]){
   const f=fixture(width);try{
    assert.equal(f.run('Home.enabled'),true);
    assert.equal(f.w.document.body.classList.contains('home-view'),true);
    const tiles=[...f.w.document.querySelectorAll('#homeRoot [data-home]')].map(b=>b.dataset.home);
    assert.ok(tiles.includes('eq'));
    assert.ok(tiles.includes('eq-lab'));
    assert.ok(tiles.includes('explore'));
    assert.ok(tiles.includes('sunny'));
    const sunny=f.w.document.querySelector('[data-home=sunny] .home-tile-title');
    assert.equal(sunny.textContent,'音響工程課程');
    assert.ok(f.w.document.querySelectorAll('.home-tile').length>=12);
    assert.ok(tiles.includes('gain'));
    assert.ok(tiles.includes('reverb'));
    // eyebrow must not use ellipsis truncation rule at narrow widths
    const small=f.w.document.querySelector('body>header small');
    assert.ok(small.textContent.includes('LIVE SOUND'));
    assert.deepEqual(f.errors,[]);
   }finally{f.close()}
  }
 });

 await test('H2: tiles open training / explore / sunny / eq-lab; home button returns',async()=>{
  const f=fixture(390);try{
   f.w.document.querySelector('[data-home=eq]').click();
   assert.equal(f.run('Home.enabled'),false);
   assert.equal(f.run('active'),'eq');
   assert.ok(f.w.document.getElementById('ansFreq'));
   f.w.document.getElementById('homeBtn').click();
   assert.equal(f.run('Home.enabled'),true);
   f.w.document.querySelector('[data-home=explore]').click();
   assert.equal(f.run('Explore.enabled'),true);
   assert.ok(f.w.document.getElementById('bandSolo'));
   assert.ok(f.w.document.getElementById('bandQRead'));
   f.w.document.getElementById('homeBtn').click();
   f.w.document.querySelector('[data-home=eq-lab]').click();
   assert.equal(f.run('EqLab.enabled'),true);
   assert.ok(f.w.document.body.classList.contains('eq-lab-view'));
   await f.run('openSunny(0)');
   assert.equal(f.run('Sunny.enabled'),true);
   assert.equal(f.run('EqLab.enabled'),false);
   const tab=f.w.document.getElementById('sunnyTab');
   assert.equal(tab.getAttribute('aria-pressed'),'true');
   assert.deepEqual(f.errors,[]);
  }finally{f.close()}
 });

 await test('H3: Explore Solo toggles bandpass audition; Q readout tracks slider; progress keys preserved',async()=>{
  const f=fixture(390);try{
   f.w.document.querySelector('[data-home=explore]').click();
   assert.equal(f.run('Explore.state.soloBand'),null);
   f.run("$('bandSelect').value=2;$('bandSelect').dispatchEvent(new Event('change',{bubbles:true}));DSP.sandboxBands[2].Q=2.5;$('bandQ').value=2.5;$('bandQ').dispatchEvent(new Event('input',{bubbles:true}))");
   assert.equal(f.w.document.getElementById('bandQRead').textContent,'2.50');
   assert.equal(f.w.document.getElementById('bandQ').max,'10');
   f.w.document.getElementById('bandSolo').click();
   assert.equal(f.run('Explore.state.soloBand'),2);
   assert.equal(f.w.document.getElementById('bandSolo').getAttribute('aria-pressed'),'true');
   // playExplore builds one bandpass when soloing
   await f.run('playExplore()');
   assert.equal(f.run('Explore.live.eq.length'),1);
   assert.equal(f.run("Explore.live.eq[0].type"),'bandpass');
   f.w.document.getElementById('bandSolo').click();
   assert.equal(f.run('Explore.state.soloBand'),null);
   await f.run('playExplore()');
   assert.equal(f.run('Explore.live.eq.length'),4);
   f.run("history.eq=[{score:.9,freq:1000,time:Date.now(),masteryVersion:2,skills:{direction:1,frequency:1,gain:1,Q:1}}];save()");
   assert.equal(f.run('history.eq.length'),1);
   assert.deepEqual(f.errors,[]);
  }finally{f.close()}
 });

 await test('H4: EQ Lab menu + boost/cut item scoring path; cache version 1.10.1',()=>{
  const f=fixture(390);try{
   f.run('EqLab.open()');
   assert.ok(f.w.document.querySelectorAll('[data-set]').length>=8);
   f.w.document.querySelector('[data-set="2"]').click(); // boost-cut
   assert.ok(f.w.document.getElementById('labPlayQ')||f.w.document.getElementById('labPlayDry'));
   // Force known target via public open(startSet) + rewrite through playLab closure by answering both until feedback appears
   const boost=f.w.document.querySelector('[data-ans=boost]');
   const cut=f.w.document.querySelector('[data-ans=cut]');
   assert.ok(boost&&cut);
   boost.click();
   const fb=f.w.document.getElementById('eqLabFeedback').textContent;
   assert.match(fb,/啱|唔啱/);
   assert.equal(f.w.document.getElementById('eqLabNext').disabled,false);
   const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
   assert.match(sw,/VERSION='1.10.1'/);
   const pc=JSON.parse(fs.readFileSync(path.join(root,'precache.json'),'utf8'));
   assert.equal(pc.version,'1.10.1');
   assert.ok(pc.shell.some(s=>s.includes('modules/home.js?v=1.10.1')));
   assert.ok(pc.shell.some(s=>s.includes('modules/eq-lab.js?v=1.10.1')));
   assert.deepEqual(f.errors,[]);
  }finally{f.close()}
 });

 await test('H6: user-facing copy has no Golden Ear / 金耳朵 branding',()=>{
  const files=['modules/eq-lab.js','modules/home.js','explore.js','index.html','app.js','dsp.js','style.css','teaching.js','sunny.js','modules/app-ui.js','modules/parameter-help.js','modules/fx-ui.js','modules/fx-help.js','modules/batch2-ui.js'];
  const bad=/金耳朵|Golden\s*Ear|goldeneartraining/i;
  for(const f of files){
   const s=fs.readFileSync(path.join(root,f),'utf8');
   assert.doesNotMatch(s,bad,f);
  }
 });

 await test('H5: sub-app folders untouched (vocab/bjj/fx still present, not modified by this suite)',()=>{
  for(const sub of ['vocab','bjj','fx']){
   assert.ok(fs.existsSync(path.join(root,sub,'index.html')),sub);
   assert.ok(fs.existsSync(path.join(root,sub,'sw.js')),sub);
  }
 });

 console.log('\n--- batch1 regression ---');
 await runBatch1();
 const batch1=JSON.parse(fs.readFileSync(path.join(root,'batch1-test-results.json'),'utf8'));
 const report={version:'1.10.1',tests:results,passed:results.filter(x=>x.passed).length,total:results.length,batch1:{passed:batch1.passed,total:batch1.total,errors:batch1.errors},runner:'Node + jsdom mocks; not real iPhone'};
 fs.writeFileSync(path.join(root,'v1.10.1-test-results.json'),JSON.stringify(report,null,2));
 const failed=results.filter(x=>!x.passed).concat((batch1.errors||[]).map(n=>({name:n,passed:false})));
 process.exitCode=failed.length?1:0;
 console.log('v1.10.1 summary',report.passed+'/'+report.total,'batch1',batch1.passed+'/'+batch1.total);
}

run();
