/* v1.5 drills (no DOM): connected-speech notes, dictation diff, typed recall check, minimal pairs, week count. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VocabDrills=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const norm=s=>String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9':]+/g,' ').trim();
/* North American connected speech. Each rule: regex on the lowercased line, how it often sounds, Cantonese note. */
const CS_RULES=[
 [/\bgoing to\b(?= [a-z])/,'gonna','going to 講快會變 gonna'],
 [/\bwant to\b/,'wanna','want to 講快會變 wanna'],
 [/\b(?:have|has) got to\b|\bgot to\b/,'gotta','got to 講快會變 gotta'],
 [/\bhave to\b/,'hafta','have to 嘅 v 會變 f：hafta'],
 [/\blet me\b/,'lemme','let me 講快會變 lemme'],
 [/\bgive me\b/,'gimme','give me 講快會變 gimme'],
 [/\bdon't know\b/,'dunno','don\'t know 講快會變 dunno'],
 [/\b(?:did|would|could) you\b/,m=>m.replace(/(\w+) you/,(x,a)=>({did:'didja',would:'wouldja',could:'couldja'})[a]),'d + you 黐埋變「ja」'],
 [/\bwhat are you\b|\bwhat do you\b/,'whaddaya / whatcha','what do/are you 會縮到好短'],
 [/\bcan (?:i|you|we)\b/,m=>"c'n "+m.split(' ')[1],'can 唔重讀時讀 /kən/，好短'],
 [/\b(?:kind|sort|out|lot) of\b/,m=>m.replace(' of','a'),'of 會縮成「a」：kinda、a lotta'],
 [/\b(?:tell|call|ask|give|let) (?:him|her|them)\b/,m=>m.replace(/ (h?)(im|er)\b/," '$2").replace(/ them\b/," 'em"),'him/her 嘅 h 會唔見；them 變 \'em'],
 [/\bbecause\b/,"'cause",'because 講快變 \'cause'],
 [/\bgoing to\b/,'gonna (to 讀 tə)','to 唔重讀讀 /tə/'],
];
/* t between vowels → quick d-like flap (water, better, get it). */
const FLAP=/\b([a-z]*[aeiou]tt?(?:er|le|y|ing|ed|en|a)|(?:get|got|put|what|that|it|but|lot|not|at|out) (?:it|is|a|an|up|on|in|i|our|of))\b/;
/* consonant + vowel across words links (check in, pick up). */
const LINK=/(?:^|[\s,])([a-z]{2,}[bcdfgkmnpsvxz]) ((?:a|an|in|on|up|out|it|is|at|off|of|all|i|and)\b)/;
function notes(line,max=3){const t=String(line||'').toLowerCase().replace(/[’]/g,"'"),out=[],seen=new Set();
 for(const [re,sound,zh] of CS_RULES){const m=t.match(re);if(!m||seen.has(zh))continue;if(out.some(o=>o.phrase.includes(m[0])||m[0].includes(o.phrase)))continue;seen.add(zh);out.push({phrase:m[0],sound:typeof sound==='function'?sound(m[0]):sound,zh});if(out.length>=max)return out;}
 const f=t.match(FLAP);if(f&&!out.some(o=>o.phrase.includes(f[1]))){out.push({phrase:f[1],sound:f[1].replace(/tt?(?=[a-z]*$| )/,'d').replace(' ','‿'),zh:'兩個元音中間嘅 t 會變輕快，似 d'});if(out.length>=max)return out;}
 const l=t.match(LINK);if(l&&!out.some(o=>o.phrase.includes(l[1].slice(-3))))out.push({phrase:l[1]+' '+l[2],sound:l[1]+'‿'+l[2],zh:'字尾輔音會連去下一個元音，聽落似一個字'});
 return out.slice(0,max);}
/* Pick the dialogue line most worth dictating: from the other speaker, 5–14 words, most connected-speech features. */
function dictationLine(dialogue){const c=(dialogue||[]).map((d,i)=>({i,d,w:norm(d.en).split(' ').length,n:notes(d.en,5).length})).filter(x=>x.w>=5&&x.w<=14);
 if(!c.length)return dialogue&&dialogue.length?{index:0,line:dialogue[0]}:null;c.sort((a,b)=>(b.n-a.n)||((b.d.s!=='Y')-(a.d.s!=='Y'))||(a.w-b.w));return {index:c[0].i,line:c[0].d};}
/* Word diff for dictation: LCS alignment. Returns [{w,ok}] over the target words, plus score. */
function diffWords(target,typed){const a=norm(target).split(' ').filter(Boolean),b=norm(typed).split(' ').filter(Boolean),eq=(x,y)=>x===y||x.replace(/'/g,'')===y.replace(/'/g,'');
 const L=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)L[i][j]=eq(a[i],b[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const out=[];let i=0,j=0;while(i<a.length){if(j<b.length&&eq(a[i],b[j])){out.push({w:a[i],ok:true});i++;j++;}else if(j<b.length&&L[i][j+1]>=L[i+1][j])j++;else{out.push({w:a[i],ok:false});i++;}}
 const hit=out.filter(x=>x.ok).length;return {words:out,hit,total:a.length,ratio:a.length?hit/a.length:0};}
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
/* Typed recall of a chunk: exact (ignoring case/punctuation) → good; small typo → hard; otherwise again. */
function recallCheck(target,typed){const t=norm(target).replace(/'/g,''),y=norm(typed).replace(/'/g,'');if(!y)return {result:'empty',grade:'again'};if(t===y)return {result:'exact',grade:'good'};
 const d=lev(t,y),tol=Math.max(1,Math.floor(t.length*0.12));if(d<=tol)return {result:'close',grade:'hard',dist:d};return {result:'wrong',grade:'again',dist:d};}
/* First-letter hint: "Who's calling, please?" → "W____ c______, p_____?" */
function hint(text){return String(text||'').replace(/[A-Za-z]+/g,w=>w[0]+'_'.repeat(Math.max(0,w.length-1)));}
/* Minimal pairs for Cantonese-speaker traps (Chan & Li 2000). */
const PAIRS=[
 {id:'th',zh:'th 同 s／f',hint:'th：舌尖輕輕放喺上下牙之間吹氣',pairs:[['think','sink'],['thick','sick'],['mouth','mouse'],['three','free'],['thin','fin'],['bath','bass']]},
 {id:'vw',zh:'v 同 w／f',hint:'v：上牙輕咬下唇，喉嚨要震',pairs:[['vest','west'],['vine','wine'],['van','fan'],['very','wary'],['view','few'],['veil','whale']]},
 {id:'ln',zh:'l 同 n',hint:'n 係鼻音（捏住鼻會變）；l 舌尖頂上顎、氣從兩邊出',pairs:[['light','night'],['lot','not'],['low','no'],['line','nine'],['lice','nice'],['lead','need']]},
 {id:'lr',zh:'l 同 r',hint:'r：舌尖唔掂上顎，嘴唇微微圓',pairs:[['light','right'],['long','wrong'],['fly','fry'],['lead','read'],['collect','correct'],['glass','grass']]},
 {id:'final',zh:'字尾 t／k／p',hint:'字尾輔音要輕輕放出嚟，唔好吞',pairs:[['bat','back'],['cut','cup'],['right','ripe'],['hit','hip'],['seat','seek'],['note','soak']]},
 {id:'vowel',zh:'長短元音',hint:'ee 長啲、嘴角拉開；i 短啲、放鬆',pairs:[['ship','sheep'],['live','leave'],['full','fool'],['sit','seat'],['fill','feel'],['pull','pool']]},
];
function earRound(n=10,rand=Math.random,setId){const sets=setId?PAIRS.filter(s=>s.id===setId):PAIRS,out=[];
 for(let k=0;k<n;k++){const s=sets[Math.floor(rand()*sets.length)%sets.length],p=s.pairs[Math.floor(rand()*s.pairs.length)%s.pairs.length],ti=rand()<.5?0:1;out.push({set:s.id,options:p.slice(),answer:ti,target:p[ti]});}return out;}
/* Days with any practice in the current Mon–Sun week. Activity keys and passed dates are YYYY-MM-DD local. */
function weekDays(activity,progress,today){const d=new Date(today+'T12:00:00'),dow=(d.getDay()+6)%7,days=new Set(),start=new Date(d);start.setDate(d.getDate()-dow);
 const keys=[];for(let i=0;i<=dow;i++){const x=new Date(start);x.setDate(start.getDate()+i);keys.push(x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'));}
 const passedDates=new Set(Object.values((progress&&progress.passed)||{}).map(p=>p.date)),readDates=new Set(Object.values((progress&&progress.read)||{}));
 for(const k of keys)if((activity&&activity[k]>0)||passedDates.has(k)||readDates.has(k))days.add(k);return days.size;}
function cleanPlan(s){return typeof s==='string'?s.replace(/\s+/g,' ').trim().slice(0,60):'';}
return {notes,dictationLine,diffWords,recallCheck,hint,PAIRS,earRound,weekDays,cleanPlan,lev,norm};
});
