/* Lazy-mode course: day lock, quiz building/grading, chunk → card helpers. No DOM. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VocabCourse=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const DAY=86400000,PASS=0.8,DATE=/^\d{4}-\d{2}-\d{2}$/;
function defaultProgress(){return {passed:{},attempts:{},read:{}};}
/* Lenient on purpose: bad entries are dropped, never thrown, so old/odd saves still load. */
function cleanProgress(p){const out=defaultProgress();if(!p||typeof p!=='object'||Array.isArray(p))return out;
 const passed=p.passed&&typeof p.passed==='object'?p.passed:{},attempts=p.attempts&&typeof p.attempts==='object'?p.attempts:{},read=p.read&&typeof p.read==='object'&&!Array.isArray(p.read)?p.read:{};
 const ph=p.phonics&&typeof p.phonics==='object'&&!Array.isArray(p.phonics)?p.phonics:{};for(const [k,v]of Object.entries(ph)){if(/^p\d{2}$/.test(k)&&v&&typeof v==='object'&&typeof v.date==='string'&&DATE.test(v.date)&&Number.isInteger(v.box)&&v.box>=0&&v.box<=4){out.phonics=out.phonics||{};out.phonics[k]={date:v.date,box:v.box};}}
 for(const [k,v]of Object.entries(read)){const d=Number(k);if(Number.isInteger(d)&&d>=1&&d<=365&&typeof v==='string'&&DATE.test(v))out.read[d]=v;}
 for(const [k,v]of Object.entries(passed)){const d=Number(k);if(!Number.isInteger(d)||d<1||d>365||!v||typeof v!=='object')continue;if(!DATE.test(v.date)||!Number.isInteger(v.score)||!Number.isInteger(v.total)||v.total<1||v.score<0||v.score>v.total)continue;out.passed[d]={date:v.date,score:v.score,total:v.total};}
 for(const [k,v]of Object.entries(attempts)){const d=Number(k);if(Number.isInteger(d)&&d>=1&&d<=365&&Number.isSafeInteger(v)&&v>=0)out.attempts[d]=v;}
 return out;}
function current(progress,total){for(let d=1;d<=total;d++)if(!progress.passed[d])return d;return null;}
function unlocked(progress,day){return day===1||!!progress.passed[day-1];}
function passedToday(progress,today){return Object.values(progress.passed).some(p=>p.date===today);}
function passedCount(progress){return Object.keys(progress.passed).length;}
function chunkId(day,i){return 'c'+String(day).padStart(2,'0')+'-'+(i+1);}
function overlap(a,b){const A=new Set(String(a).toLowerCase().match(/[a-z']+/g)||[]);return (String(b).toLowerCase().match(/[a-z']+/g)||[]).filter(w=>A.has(w)).length;}
function chunkWords(course){return course.lessons.flatMap(l=>l.chunks.map((c,i)=>{const line=[...l.dialogue].sort((x,y)=>overlap(c.en,y.en)-overlap(c.en,x.en))[0]||{};return {id:chunkId(l.day,i),word:c.en,meaning:c.zh,pos:'phrase',example:line.en||'',translation:line.zh||'',category:'課程句子'};}));}
function newCard(now,today){return {ease:2.5,interval:1,reps:1,lapses:0,reviews:0,due:now+DAY,last:now,introduced:today};}
/* Adds cards for a lesson's chunks once; never resets existing progress. Returns ids added. */
function introduce(cards,lesson,now,today){const added=[];lesson.chunks.forEach((c,i)=>{const id=chunkId(lesson.day,i);if(!cards[id]){cards[id]=newCard(now,today);added.push(id);}});return added;}
function shuffle(list,rng){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function poolFor(course,lesson){const days=lesson.review?(lesson.day===course.lessons.length?course.lessons.map(l=>l.day):course.lessons.filter(l=>l.day>lesson.day-7&&l.day<=lesson.day).map(l=>l.day)):[lesson.day];
 return course.lessons.filter(l=>days.includes(l.day)).flatMap(l=>l.chunks.map((c,i)=>({...c,id:chunkId(l.day,i),day:l.day})));}
function mcq(answer,others,rng){const opts=shuffle([answer,...shuffle(others.filter(o=>o!==answer),rng).slice(0,2)],rng);return {options:opts,answer:opts.indexOf(answer)};}
/* 5 items: listen→meaning, 2× Chinese→English, typed cloze, grammar. Pass = ceil(80%). */
function buildQuiz(course,lesson,rng=Math.random){
 const all=course.lessons.flatMap(l=>l.chunks.map((c,i)=>({...c,id:chunkId(l.day,i)})));
 let pool=shuffle(poolFor(course,lesson),rng);if(lesson.review){const own=pool.filter(c=>c.day===lesson.day),rest=pool.filter(c=>c.day!==lesson.day);pool=[...own.slice(0,1),...rest,...own.slice(1)];}
 const pick=pool.slice(0,4);while(pick.length<4)pick.push(pool[pick.length%pool.length]);
 const near=c=>{const same=pool.filter(x=>x.id!==c.id);return same.length>=2?same:all.filter(x=>x.id!==c.id);};
 const items=[];
 {const c=pick[0],m=mcq(c.zh,near(c).map(x=>x.zh),rng);items.push({type:'listen',id:c.id,audio:c.en,prompt:'聽完揀啱嘅意思',...m});}
 for(const c of [pick[1],pick[2]]){const m=mcq(c.en,near(c).map(x=>x.en),rng);items.push({type:'zh2en',id:c.id,prompt:c.zh,...m});}
 {const c=pick[3];const re=new RegExp('\\b'+c.blank.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b');items.push({type:'cloze',id:c.id,prompt:c.en.replace(re,'____'),hint:c.zh,answer:c.blank,full:c.en});}
 {const g=lesson.grammar.q,correct=g.options[g.answer],opts=shuffle(g.options,rng);items.push({type:'grammar',id:null,prompt:g.prompt,options:opts,answer:opts.indexOf(correct)});}
 return items;}
function norm(s){return String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9']+/g,' ').trim();}
function gradeItem(item,response){if(item.type==='cloze')return norm(response)!==''&&norm(response)===norm(item.answer);return Number.isInteger(response)&&response===item.answer;}
function passNeeded(total,mark=PASS){return Math.ceil(total*mark-1e-9);}
function grade(items,responses,mark=PASS){const results=items.map((it,i)=>gradeItem(it,responses[i]));const correct=results.filter(Boolean).length;
 return {results,correct,total:items.length,needed:passNeeded(items.length,mark),passed:correct>=passNeeded(items.length,mark),missedIds:[...new Set(items.filter((it,i)=>!results[i]&&it.id).map(it=>it.id))]};}
/* Records an attempt. A day is only marked passed on a passing score; the first pass date sticks. */
function record(progress,day,result,today){progress.attempts[day]=(progress.attempts[day]||0)+1;if(result.passed&&!progress.passed[day])progress.passed[day]={date:today,score:result.correct,total:result.total};return progress;}
return {DAY,PASS,defaultProgress,cleanProgress,current,unlocked,passedToday,passedCount,chunkId,chunkWords,newCard,introduce,buildQuiz,norm,gradeItem,passNeeded,grade,record,shuffle};
});
