/* Everyday English: local-first, no framework, no account, no analytics. */
'use strict';
(()=>{
const P=window.VocabPhonics,C=window.VocabCore,K=window.VocabCourse,A=window.VocabAI,D=window.VocabDrills,S=window.VocabSpell,$=id=>document.getElementById(id),STORE='everyday-vocab-v1';
let builtins=[],state=C.defaultState(),tab='home',session=null,current=null,revealed=false,graded=false,visibleCount=60;
let noticeTimer,recordTimer,recorder=null,recordStream=null,recordURL='',recordToken=0,dictAudio=null,lookupController=null,editorEpoch=0,dictController=null,dictEpoch=0,dictEntry=null;
let course=null,courseWords=[],reading=null,lessonRun=null,readRun=null,earRun=null,fluencyTimer=null,chat=null,holdRec=null;
let speechToken=0,lastCancel=0,speechTimer,speechResolve=null,recognizer=null,recognitionToken=0,recognitionTimer,recognitionHost=null;
// WebKit can drop an utterance spoken immediately after cancel(); wait a beat there.
const SPEECH_GAP=120;
function cancelSpeech(){const s=window.speechSynthesis;if(!s)return;if(s.speaking||s.pending)lastCancel=Date.now();s.cancel();}
const icons=['🛒','🩺','🏦','🧸','🏡','🚌','📋','🧰'];
function tell(text,persistent=false){clearTimeout(noticeTimer);const kind=persistent==='warn'||persistent===true||/唔到|錯|失敗|問題|上限|太長|唔支援|冇回應|離線/.test(text)?'warn':'info',sticky=persistent===true;const n=$('notice');n.textContent=text;n.className=kind;n.dataset.sticky=sticky?'1':'';if(!sticky)noticeTimer=setTimeout(()=>{n.textContent='';n.className='';},kind==='warn'?5000:3200);}
function clearNotice(){const n=$('notice');if(n.dataset.sticky)return;clearTimeout(noticeTimer);n.textContent='';n.className='';}
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));return true;}catch(e){tell('呢部機暫時儲存唔到資料（空間不足／私隱設定）。今次可繼續學，但關閉前請匯出備份。',true);return false;}}
function words(){return [...builtins,...courseWords.filter(w=>state.cards[w.id]),...state.own];}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,action,cls='secondary'){const b=el('button',text,cls);b.type='button';b.onclick=action;return b;}
function network(){const off=navigator.onLine===false;$('network').textContent=off?'離線 · 本機儲存':'本機儲存';$('network').classList.toggle('offline',off);document.querySelector('header')?.classList.toggle('is-offline',off);}
function cleanupAudio(){stopSpeech();stopHold();stopRecognition();recordToken++;clearTimeout(recordTimer);if(recorder&&recorder.state!=='inactive')recorder.stop();recorder=null;if(recordStream)recordStream.getTracks().forEach(t=>t.stop());recordStream=null;if(recordURL)URL.revokeObjectURL(recordURL);recordURL='';$('recording').pause();$('recording').removeAttribute('src');$('recording').hidden=true;$('record').textContent='開始錄音';$('record-status').textContent='';if(dictAudio){dictAudio.pause();dictAudio=null;}cancelSpeech();}
function navigate(next){if(next!=='review'){cleanupAudio();session=null;current=null;}clearNotice();stopFluency();blendToken++;setFocus(['lesson','chat','reading','ear','phonics'].includes(next),next);tab=next;document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!==next);const navTab=['lesson','chat','reading','ear','phonics'].includes(next)?'home':next==='add'?'library':next;document.querySelectorAll('nav [data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===navTab);if(b.dataset.tab===navTab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});if(next==='home')renderHome();if(next==='library'){visibleCount=60;renderLibrary();}if(next==='dict')renderDict();if(next==='settings'){$('plan-cue').value=state.settings.plan||'';$('daily-limit').value=state.settings.newPerDay;$('speed-select').value=state.settings.speed;populateVoices();renderAISettings();}window.scrollTo(0,0);}
function renderHome(){
 {const hero=document.querySelector('#home .hero');if(hero)hero.hidden=Object.keys(state.cards).length>0||K.passedCount(state.course)>0;}
 renderCourseCard();const s=C.stats(words(),state),q=C.queue(words(),state);$('today-label').textContent=new Intl.DateTimeFormat('zh-Hant-HK',{month:'long',day:'numeric',weekday:'short'}).format(new Date());
 const items=[[s.streak,'連續學習（日）'],[s.due,'到期重溫'],[s.seen,'學過嘅字'],[s.learned,'熟習 ≥21日']];$('stats').replaceChildren(...items.map(([n,label])=>{const d=el('div',undefined,'stat');d.append(el('strong',String(n)),el('span',label));return d;}));
 $('study-title').textContent=q.length?'今日，繼續進步。':'今日份量完成喇！';$('study-summary').textContent=`今日已答 ${s.today} 次 · 新字 ${s.newToday}/${state.settings.newPerDay} · 而家有 ${q.length} 張待學`;
 $('category-grid').replaceChildren(...C.CATEGORIES.map((cat,i)=>{const b=button('',()=>{$('category-filter').value=cat;$('search').value='';$('source-filter').value='';navigate('library');},'category-card');b.append(el('span',icons[i],'emoji'),el('strong',cat),el('small',`${words().filter(w=>w.category===cat).length} 個生活字`));return b;}));
}
function startReview(mode){cleanupAudio();session={mode,ids:C.queue(words(),state).map(w=>w.id),index:0,answered:0,correct:0};navigate('review');renderCard();}
function renderCard(){
 cleanupAudio();graded=false;revealed=false;$('spell-feedback').replaceChildren();$('spelling').value='';$('next-spell').hidden=true;$('ratings').hidden=true;$('card-back').hidden=true;$('card-front').querySelector('.fine').hidden=false;$('spell-form').hidden=true;$('flashcard').setAttribute('aria-expanded','false');$('record-panel').open=false;
 if(!session||session.index>=session.ids.length){endSession();return;}
 current=words().find(w=>w.id===session.ids[session.index]);if(!current){session.index++;renderCard();return;}
 $('review-content').hidden=false;$('session-end').hidden=true;$('session-count').textContent=`${session.index+1} / ${session.ids.length}`;
 $('review-mode').textContent=session.practice?'PRONUNCIATION PRACTICE · 唔計重溫':session.mode==='spell'?'LISTEN & SPELL · 聽音串字':'FLIP & REMEMBER · 揭卡記字';$('card-category').textContent=current.category;
 $('card-word').textContent=current.word;$('card-word').lang='en';$('card-ipa').textContent=[current.ipa,current.pos].filter(Boolean).join(' · ');$('card-meaning').textContent=current.meaning;
 $('card-example').textContent=current.example||'你可以喺生字簿編輯，加入自己嘅例句。';$('card-translation').textContent=current.translation;$('card-definition').textContent=current.definition||'';renderPhonics(current,$('card-phonics'),false);$('card-phonics-details').open=false;
 $('card-front').hidden=session.mode==='spell';$('spell-front').hidden=session.mode!=='spell';$('spell-hint').textContent=current.meaning;$('spell-form').hidden=session.mode!=='spell';
 $('flashcard').setAttribute('role',session.mode==='spell'?'group':'button');$('flashcard').setAttribute('aria-label',session.mode==='spell'?'聽音串字提示':'揭開生字卡');$('flashcard').tabIndex=session.mode==='spell'?-1:0;
 if(session.mode==='spell'){$('spelling').focus();speak(current,false);}else $('flashcard').focus();
 for(const b of document.querySelectorAll('[data-grade]')){const next=C.schedule(state.cards[current.id],b.dataset.grade);b.querySelector('small').textContent=b.dataset.grade==='again'?'1 分鐘':`${next.interval} 日`;}
}
function reveal(){if(!current||!session||session.mode!=='flash'||revealed)return;revealed=true;$('card-back').hidden=false;$('ratings').hidden=!!session.practice;$('flashcard').setAttribute('role','group');$('flashcard').tabIndex=-1;$('card-front').querySelector('.fine').hidden=true;$('flashcard').setAttribute('aria-expanded','true');}
function recordGrade(grade){if(!current||graded)return;state.cards[current.id]=C.schedule(state.cards[current.id],grade);const day=C.dayKey();state.activity[day]=(state.activity[day]||0)+1;graded=true;session.answered++;save();}
function endSession(){current=null;$('review-content').hidden=true;$('session-end').hidden=false;$('session-count').textContent='';const pending=words().map(w=>state.cards[w.id]).filter(c=>c&&c.due>Date.now()).sort((a,b)=>a.due-b.due);const soon=pending[0]&&pending[0].due-Date.now()<3600000?` 最快約 ${Math.max(1,Math.ceil((pending[0].due-Date.now())/60000))} 分鐘後有字再到期。`:'';$('end-summary').textContent=session?.answered?`今次完成 ${session.answered} 次練習。${session.mode==='spell'?`串啱 ${session.correct} 個。`:''}${soon}`:`暫時冇到期字或可學新字。${soon} 你可以去生字簿聽發音，或者聽日再學。`;}
function spellSubmit(e){e.preventDefault();if(!current||graded||session.mode!=='spell')return;const actual=$('spelling').value;if(!actual.trim()){tell('請先打出你聽到嘅字。');return;}const correct=C.key(current.word)===C.key(actual);recordGrade(correct?'good':'again');if(correct)session.correct++;
 const box=$('spell-feedback');box.replaceChildren(el('strong',correct?'✓ 串啱喇！已計「記得」。':'再試吓，已計「唔記得」，1 分鐘後再溫。',correct?'success':'error'));
 if(!correct){box.append(el('p',`正確：${current.word}`));const d=el('div',undefined,'diff');d.setAttribute('aria-label',`正確答案 ${current.word}；你輸入 ${actual}`);for(const part of C.diff(current.word,actual)){const s=el('span',part.expected||part.actual,part.type==='equal'?'':part.type==='missing'?'missing':'wrong');if(part.type==='replace')s.append(el('del',part.actual));if(part.type==='extra')s.append(el('del','多咗'));d.append(s);}box.append(d,el('p','綠：啱 · 黃：漏咗 · 紅：錯咗／多咗；細字係你原本輸入。','fine'));}
 $('card-word').parentElement.hidden=false;$('card-front').querySelector('.fine').hidden=true;$('card-back').hidden=false;$('spell-front').hidden=true;$('spell-form').hidden=true;$('next-spell').hidden=false;
}
function voices(){return window.speechSynthesis?window.speechSynthesis.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang)):[];}
function populateVoices(){const select=$('voice-select');select.replaceChildren(el('option','自動（優先加拿大／美式英文）'));select.firstChild.value='';for(const v of voices()){const o=el('option',`${v.name} · ${v.lang}${v.localService?' · 本機':''}`);o.value=v.voiceURI;select.append(o);}select.value=state.settings.voice;if(select.selectedIndex<0)select.value='';}
function phonicsFor(w){return w.phonics||P.draft(w.word,w.ipa);}
function stopSpeech(){speechToken++;clearTimeout(speechTimer);if(speechResolve){const fn=speechResolve;speechResolve=null;fn(false);}if(dictAudio){dictAudio.pause();dictAudio=null;}cancelSpeech();document.querySelectorAll('.speaking-syllable').forEach(n=>n.classList.remove('speaking-syllable'));}
function stopRecognition(){recognitionToken++;clearTimeout(recognitionTimer);if(recognizer){recognizer.onresult=recognizer.onerror=recognizer.onend=null;try{recognizer.abort();}catch(e){}recognizer=null;}if(recognitionHost){recognitionHost.querySelector('.practice-status').textContent='已停止辨識。';recognitionHost.querySelector('.practice-start').textContent='🎙 練習讀音';recognitionHost=null;}}
function chooseVoice(){const v=voices();return v.find(x=>x.voiceURI===state.settings.voice)||v.find(x=>/^en-CA$/i.test(x.lang))||v.find(x=>/^en-US$/i.test(x.lang))||v[0];}
function utter(text,speed,token,voice){return new Promise(resolve=>{
 if(token!==speechToken)return resolve(false);const finish=ok=>{if(speechResolve===finish){speechResolve=null;clearTimeout(speechTimer);}resolve(ok);};speechResolve=finish;
 try{const u=new SpeechSynthesisUtterance(text),chosen=voice||chooseVoice();if(chosen)u.voice=chosen;u.lang=chosen?.lang||'en-US';u.rate=P.rate(speed,P.isIOS(navigator));u.onend=()=>finish(token===speechToken);u.onerror=e=>{if(token===speechToken&&!['interrupted','canceled'].includes(e.error))tell('發音未能完成，可以換聲線或者再撳一次。');finish(false);};speechTimer=setTimeout(()=>{if(token===speechToken){cancelSpeech();tell('聲線冇回應，已停止。請再試或換聲線。');}finish(false);},30000);const go=()=>{if(token===speechToken&&speechResolve===finish)window.speechSynthesis.speak(u);};const gap=P.needsSpeechGap(navigator)?Math.max(0,SPEECH_GAP-(Date.now()-lastCancel)):0;if(gap)setTimeout(go,gap);else go();
 }catch(e){finish(false);tell('發音未能啟動，請再撳一次。');}
 });}
function pauseSpeech(ms,token){return new Promise(resolve=>{if(token!==speechToken)return resolve(false);const finish=ok=>{if(speechResolve===finish){speechResolve=null;clearTimeout(speechTimer);}resolve(ok);};speechResolve=finish;speechTimer=setTimeout(()=>finish(token===speechToken),ms);});}
async function speakSequence(steps){$('recording').pause();stopRecognition();stopSpeech();if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){tell('呢個瀏覽器冇系統發音功能，請用 Safari 或換聲線。');return;}const token=speechToken;
 for(const step of steps){if(token!==speechToken)break;document.querySelectorAll('.speaking-syllable').forEach(n=>n.classList.remove('speaking-syllable'));if(step.index!==undefined)document.querySelectorAll(`[data-syll-index="${step.index}"]`).forEach(n=>n.classList.add('speaking-syllable'));if(!await utter(step.text,step.speed||'slow',token,step.voice))break;if(step.pause&&!await pauseSpeech(step.pause,token))break;}
 if(token===speechToken)document.querySelectorAll('.speaking-syllable').forEach(n=>n.classList.remove('speaking-syllable'));
}
function speakTTS(text,speed='normal'){return speakSequence([{text,speed:speed===true?(state.settings.speed==='slower'?'slower':'slow'):speed===false?'normal':speed}]);}
function speak(w,speed=state.settings.speed){if(!w)return;const mode=speed===true?(state.settings.speed==='slower'?'slower':'slow'):speed===false?'normal':speed;stopRecognition();stopSpeech();if(w.audio&&mode==='normal'){try{const audio=new Audio(w.audio);dictAudio=audio;let failed=false;const fallback=()=>{if(!failed&&dictAudio===audio){failed=true;speakTTS(w.word,mode);}};audio.onerror=fallback;audio.play()?.catch(fallback);}catch(e){speakTTS(w.word,mode);}}else speakTTS(w.word,mode);}
function syllableSequence(w,index){const sy=phonicsFor(w).syllables;const selected=index===undefined?sy:sy.slice(index,index+1);const steps=selected.map((s,i)=>({text:s.cue||s.text,speed:state.settings.speed==='slower'?'slower':'slow',pause:index===undefined?650:0,index:index===undefined?i:index}));if(index===undefined)steps.push({text:w.word,speed:state.settings.speed});return speakSequence(steps);}
function spellOut(w){return speakSequence([...P.splitLetters(w.word).map(text=>({text,speed:state.settings.speed==='slower'?'slower':'slow',pause:330})),{text:w.word,speed:state.settings.speed}]);}
function recordPractice(w){stopRecognition();stopSpeech();if($('word-dialog').open||$('word-dialog').hasAttribute('open')){closeDialog();session={mode:'flash',ids:[w.id],index:0,answered:0,correct:0,practice:true};navigate('review');renderCard();reveal();}$('record-panel').open=true;$('record-panel').scrollIntoView?.({behavior:'smooth',block:'center'});tell('先聽原音，再撳「開始錄音」比較。錄音只喺本機暫存。');}
function beginRecognition(w,host){
 if(recognizer){stopRecognition();return;}const status=host.querySelector('.practice-status'),start=host.querySelector('.practice-start');const fallback=message=>{status.textContent=message+' 可以用「錄音比較」自行聽返，唔會影響學習進度。';};const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Engine||!window.isSecureContext){fallback('呢個環境唔支援語音辨識。');return;}if(navigator.onLine===false){fallback('而家離線，呢個辨識功能未必可以用。');return;}
 if(!confirm('語音辨識可能將你嘅咪音訊傳送到瀏覽器供應商（例如 Apple／Google）處理。只會核對辨識文字，唔會評分或改學習進度。要開始？'))return;
 if(recorder?.state==='recording'){fallback('請先停止錄音，再做辨識。');return;}$('recording').pause();stopSpeech();stopRecognition();const token=++recognitionToken;let gotResult=false;
 try{const rec=new Engine();recognizer=rec;recognitionHost=host;rec.lang='en-US';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;start.textContent='■ 停止辨識';status.textContent='聽緊…請讀個字。';
 const done=()=>{clearTimeout(recognitionTimer);if(recognizer===rec){recognizer=null;recognitionHost=null;}start.textContent='🎙 練習讀音';};
 rec.onresult=e=>{if(token!==recognitionToken)return;gotResult=true;const heard=e.results?.[0]?.[0]?.transcript||'';status.textContent=P.matchSpeech(w.word,heard)?`✓ 辨識文字吻合：「${heard}」。唔代表發音完全準確，亦唔係評分。`:`今次辨識成「${heard||'未有結果'}」，同目標「${w.word}」唔吻合。可能受口音、咪或背景聲影響，唔代表你一定讀錯。`;try{rec.stop();}catch(e){}done();};
 rec.onerror=e=>{if(token!==recognitionToken)return;gotResult=true;fallback(e.error==='not-allowed'||e.error==='service-not-allowed'?'未有咪／辨識權限。':e.error==='no-speech'?'暫時聽唔到聲。':'辨識服務暫時用唔到（'+e.error+'）。');done();};
 rec.onend=()=>{if(token!==recognitionToken)return;if(!gotResult)fallback('今次未取得辨識文字。');done();};
 recognitionTimer=setTimeout(()=>{if(token!==recognitionToken)return;rec.onresult=rec.onerror=rec.onend=null;try{rec.abort();}catch(e){}fallback('等咗太耐，已停止辨識。');done();},15000);rec.start();
 }catch(e){stopRecognition();fallback('無法啟動語音辨識。');}
}
function renderPhonics(w,host,expanded=true){
 host.replaceChildren();host.classList.add('phonics-panel');const p=phonicsFor(w);const title=el('div',undefined,'pronounce-heading');title.append(el('span','HOW TO PRONOUNCE','eyebrow'),el('span',p.source==='curated'?'北美 US / CA':'⚠ 自動估計／自訂','phonics-badge'));host.append(title);
 const line=el('div',undefined,'syllable-line');p.syllables.forEach((s,i)=>{if(i){line.append(el('span',s.before||'·','syllable-divider'));}const b=button(s.text,()=>syllableSequence(w,i),'syllable stress-'+s.stress);b.dataset.syllIndex=String(i);b.lang='en';b.setAttribute('aria-label',`${s.text}，${s.stress===1?'主重音':s.stress===2?'次重音':'非重讀'}，${s.ipa}，聽近似音節示意`);line.append(b);});host.append(line,el('p',w.ipa?`US/CA 參考 ${w.ipa}`:'整詞 IPA 未填寫','phonics-ipa'));
 const controls=el('div',undefined,'pronounce-controls');controls.append(button('▶ 播放',()=>speak(w,state.settings.speed),'primary pronounce-play'),button('🐢 慢',()=>speak(w,'slow')),button('好慢',()=>speak(w,'slower')));const selector=el('select');selector.setAttribute('aria-label','拼讀播放速度');for(const [value,label]of [['normal','正常'],['slow','慢'],['slower','好慢']]){const o=el('option',label);o.value=value;selector.append(o);}selector.value=state.settings.speed;selector.onchange=()=>{state.settings.speed=selector.value;save();$('speed-select').value=selector.value;document.querySelectorAll('.pronounce-controls select').forEach(n=>n.value=selector.value);};controls.append(selector);host.append(controls);
 const more=el('div',undefined,'phonics-actions');const spb=button('🔤 自然拼讀拆字',()=>openSpell(w.word),'secondary spell-open');more.append(spb,button('逐音節 → 全字',()=>syllableSequence(w)),button('A–Z 逐字母 → 全字',()=>spellOut(w)));host.append(more,el('p','點音節可以聽示意。注意：音節用裝置 TTS 英文近似提示，唔係真人逐節錄音，亦唔支援直接讀 IPA；部分短節可能讀得唔準。以整詞發音同 IPA 為準，唔好將近似拼音當正式拼法。','phonics-caution'));
 const details=el('details',undefined,'sound-mapping');details.open=expanded;details.append(el('summary','字母組點樣變成聲音？'));
 for(const s of p.syllables){const item=el('div',undefined,'sound-syllable');item.append(el('h3',`${s.text}  /${s.ipa}/ ${s.stress===1?'主重音':s.stress===2?'次重音':'非重讀'}`));for(const g of s.groups){const row=el('div',undefined,'grapheme-row');const label=el('span',`${g.letters} → ${g.ipa?'/'+g.ipa+'/':g.kind==='shared'?'共用音（∅）':'唔獨立讀（∅）'}`,'grapheme-label');if(g.kind!=='sound')label.classList.add('silent-letter');row.append(label,el('p',g.rule));item.append(row);}details.append(item);}details.append(el('p',p.note,'fine'));host.append(details);
 const practice=el('div',undefined,'pronounce-practice');practice.append(button('🎙 練習讀音',()=>beginRecognition(w,practice),'secondary practice-start'),button('錄音比較',()=>recordPractice(w)));practice.append(el('p','練習只比較辨識文字，唔係準確度評分；可能需要網絡、咪權限，音訊可能傳送去瀏覽器供應商。錄音比較則只喺本機。','fine'),el('p','','practice-status'));practice.querySelector('.practice-status').setAttribute('role','status');practice.querySelector('.practice-status').setAttribute('aria-live','polite');if(w.id)host.append(practice);
 host.onclick=e=>e.stopPropagation();
}
function generateEditorPhonics(){const word=$('word-input').value.trim();if(!word){tell('請先輸入英文生字。');return;}const p=P.draft(word,$('ipa-input').value.trim());$('phonics-input').value=JSON.stringify(p,null,2);renderPhonics({word,ipa:$('ipa-input').value,phonics:p},$('editor-phonics-preview'),false);}
function editorPhonics(){if(!$('phonics-input').value.trim())return P.draft($('word-input').value.trim(),$('ipa-input').value.trim());try{const p=JSON.parse($('phonics-input').value);p.source='edited';return P.validate(p,$('word-input').value.trim());}catch(e){throw Error('拼讀 JSON 未能儲存：'+e.message+'。如果改咗英文生字，可以撳「重新估計」。');}}

async function toggleRecord(){
 if(recorder?.state==='recording'){recorder.stop();return;}
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){tell('呢個環境未支援錄音。請用 HTTPS 嘅 Safari 開啟；其他學習功能照用。');return;}
 stopRecognition();stopSpeech();const token=++recordToken;$('record').disabled=true;$('record-status').textContent='等緊咪權限…';
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(token!==recordToken){stream.getTracks().forEach(t=>t.stop());return;}recordStream=stream;
 const candidates=['audio/mp4','audio/webm;codecs=opus','audio/webm'];const mime=candidates.find(t=>MediaRecorder.isTypeSupported?.(t));const r=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);recorder=r;const chunks=[];
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onerror=()=>{tell('錄音失敗，請再試一次。');cleanupAudio();};
 r.onstop=()=>{clearTimeout(recordTimer);stream.getTracks().forEach(t=>t.stop());if(recordStream===stream)recordStream=null;if(token!==recordToken)return;if(recordURL)URL.revokeObjectURL(recordURL);recordURL=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||'audio/mp4'}));$('recording').src=recordURL;$('recording').hidden=false;$('record').textContent='重新錄音';$('record-status').textContent='錄好喇，撳播放聽自己把聲。';recorder=null;};
 cancelSpeech();if(dictAudio)dictAudio.pause();$('recording').pause();r.start();$('record').textContent='■ 停止錄音';$('record-status').textContent='錄音中…（最多 30 秒）';recordTimer=setTimeout(()=>{if(r.state==='recording')r.stop();},30000);
 }catch(e){recordStream?.getTracks().forEach(t=>t.stop());recordStream=null;$('record-status').textContent='';tell(e.name==='NotAllowedError'?'未有咪權限。你可以喺 Safari 網站設定允許咪，或者淨係聽發音。':'未能開始錄音，請檢查部機有冇咪同瀏覽器支援。');}finally{$('record').disabled=false;}
}
function renderLibrary(){const query=C.key($('search').value),cat=$('category-filter').value,source=$('source-filter').value;const list=words().filter(w=>(!cat||w.category===cat)&&(!query||C.key(w.word+' '+w.meaning).includes(query))&&(!source||(source==='own'&&w.id.startsWith('u'))||(source==='seen'&&state.cards[w.id])||(source==='due'&&state.cards[w.id]?.due<=Date.now())));
 $('word-count').textContent=`共 ${list.length} 個字 · 已顯示 ${Math.min(visibleCount,list.length)} 個`;$('word-list').replaceChildren(...list.slice(0,visibleCount).map(w=>{const b=button('',()=>showWord(w),'word-item'),d=el('div');d.append(el('strong',w.word),el('small',w.meaning));const tag=el('span',w.id.startsWith('u')?'自己加':w.category,'tag');b.append(d,tag);return b;}));if(!list.length)$('word-list').append(el('p','暫時搵唔到。試吓其他關鍵字，或者自己加個字。'));$('load-more').hidden=list.length<=visibleCount;
}
function closeDialog(){const d=$('word-dialog');if(typeof d.close==='function')d.close();else{d.removeAttribute('open');cleanupAudio();}}
function showWord(w){const content=$('dialog-content');content.replaceChildren(el('span',w.category,'tag'),el('h1',w.word),el('p',[w.ipa,w.pos].filter(Boolean).join(' · '),'ipa'),el('h2',w.meaning));const example=el('div',undefined,'example');const english=el('p',w.example);english.lang='en';example.append(english,el('p',w.translation));content.append(example);if(w.definition)content.append(el('p',w.definition));const row=el('div',undefined,'audio-buttons');row.append(button('🔊 聽發音',()=>speak(w)),button('🐢 慢速',()=>speak(w,true)));const phonics=el('div');renderPhonics(w,phonics,true);content.append(phonics);const c=state.cards[w.id];content.append(el('p',c?`練過 ${c.reviews} 次 · 間隔 ${c.interval} 日 · 下次：${new Date(c.due).toLocaleString('zh-Hant-HK')}`:'未開始重溫；喺每日練習出現後先計進度。','fine'));
 if(w.id.startsWith('u')){content.append(button('編輯',()=>{closeDialog();editWord(w);}),button('刪除',()=>{if(!confirm(`刪除「${w.word}」同佢嘅學習進度？`))return;state.own=state.own.filter(x=>x.id!==w.id);delete state.cards[w.id];save();closeDialog();renderLibrary();}));}
 if(typeof $('word-dialog').showModal==='function')$('word-dialog').showModal();else{$('word-dialog').setAttribute('open','');tell('呢個瀏覽器嘅彈出視窗支援有限，請用關閉掣返回。');}
}
const fieldMap={word:'word-input',ipa:'ipa-input',pos:'pos-input',meaning:'meaning-input',example:'example-input',translation:'translation-input',category:'category-input',definition:'definition-input',audio:'audio-input'};
function resetEditor(){editorEpoch++;lookupController?.abort();$('word-form').reset();$('edit-id').value='';$('editor-title').textContent='加入你想學嘅字';$('lookup-status').textContent='';$('phonics-input').value='';$('editor-phonics-preview').replaceChildren();}
function editWord(w){resetEditor();for(const[f,id]of Object.entries(fieldMap))$(id).value=w[f]||'';$('phonics-input').value=JSON.stringify(phonicsFor(w),null,2);renderPhonics(w,$('editor-phonics-preview'),false);$('edit-id').value=w.id;$('editor-title').textContent='編輯自己嘅生字';navigate('add');}
function saveWord(e){e.preventDefault();const own={id:$('edit-id').value||'u'+(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2))};for(const[f,id]of Object.entries(fieldMap))own[f]=$(id).value.trim();let w;try{own.phonics=editorPhonics();w=C.cleanWord(own,true);}catch(e){tell(e.message);return;}if(words().some(x=>x.id!==w.id&&C.key(x.word)===C.key(w.word))){tell('呢個字已經喺生字簿，唔使重複加。');return;}if(!state.own.find(x=>x.id===w.id)&&state.own.length>=5000){tell('自加字上限係 5,000 個，請先匯出備份同整理。');return;}const old=state.own.find(x=>x.id===w.id);if(old&&C.key(old.word)!==C.key(w.word)&&state.cards[w.id]){if(!confirm('你改咗英文生字，會重設呢個字嘅學習進度。繼續？'))return;delete state.cards[w.id];}const i=state.own.findIndex(x=>x.id===w.id);if(i<0)state.own.push(w);else state.own[i]=w;save();resetEditor();$('search').value=w.word;$('category-filter').value='';$('source-filter').value='';navigate('library');tell('已儲存生字。新字會按每日上限加入練習。');}
async function getJSON(url,signal){const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('API '+r.status);return r.json();}
async function translate(text,signal){if(new TextEncoder().encode(text).length>500)throw Error('翻譯字數超過限制');const data=await getJSON('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:text,langpair:'en|zh-TW'}),signal);if(Number(data.responseStatus)!==200||!data.responseData?.translatedText)throw Error('翻譯暫時不可用');const decoder=document.createElement('textarea');decoder.innerHTML=data.responseData.translatedText;return decoder.value;}
async function autofill(){const query=$('word-input').value.trim();if(!query||query.length>100){tell('請先輸入英文生字（最多 100 字元）。');return;}if(navigator.onLine===false){tell('而家離線，可以直接自己填解釋同例句。');return;}lookupController?.abort();const controller=new AbortController();lookupController=controller;const epoch=editorEpoch;const before=Object.fromEntries(Object.entries(fieldMap).map(([f,id])=>[f,$(id).value]));$('autofill').disabled=true;$('lookup-status').textContent='搵緊解釋…（最多約 15 秒）';const timer=setTimeout(()=>controller.abort(),15000);
 const safeSet=(f,value)=>{const id=fieldMap[f];if(value&&$(id).value===before[f]&&!before[f].trim())$(id).value=value;};
 try{const [dictResult,meaningResult]=await Promise.allSettled([getJSON('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(query),controller.signal),translate(query,controller.signal)]);if(epoch!==editorEpoch||C.key($('word-input').value)!==C.key(query))return;let successes=[],notes=[];
 if(dictResult.status==='fulfilled'&&Array.isArray(dictResult.value)&&dictResult.value[0]){const d=dictResult.value[0],m=d.meanings?.[0],defs=m?.definitions||[],ex=defs.find(x=>x.example)?.example||'';const ph=C.pickPhonetics(dictResult.value);safeSet('ipa',ph.ipa);safeSet('pos',m?.partOfSpeech||'');safeSet('definition',defs[0]?.definition||'');safeSet('example',ex);if(ph.audio)safeSet('audio',ph.audio);successes.push('英文資料');
 const accentName={US:'美式',CA:'加拿大',UK:'英式',AU:'澳洲',IE:'愛爾蘭',NZ:'紐西蘭',IN:'印度',SCO:'蘇格蘭'};if(ph.ipa)notes.push(ph.ipaAccent==='US'||ph.ipaAccent==='CA'?`IPA 係${accentName[ph.ipaAccent]}`:'IPA 字典冇標口音，請核對係咪北美讀法');else if(ph.otherIpa)notes.push(`字典只有${accentName[ph.otherIpaAccent]||'非北美'} IPA ${ph.otherIpa}，冇自動填入（呢個 app 用北美發音）`);if(ph.audio)notes.push(ph.audioAccent==='US'||ph.audioAccent==='CA'?`錄音係${accentName[ph.audioAccent]}`:'錄音口音未標明');else if(ph.skippedAudio.length)notes.push(`字典只有${ph.skippedAudio.map(a=>accentName[a]||a).join('／')}錄音，已略過，會用部機北美語音`);
 if(ex&&!before.translation.trim()){try{const t=await translate(ex,controller.signal);if(epoch===editorEpoch&&C.key($('word-input').value)===C.key(query))safeSet('translation',C.usableTranslation(ex,t));}catch(e){/* Manual translation is always available. */}}
 }
 if(epoch!==editorEpoch||C.key($('word-input').value)!==C.key(query))return;if(meaningResult.status==='fulfilled'){const zh=C.usableTranslation(query,meaningResult.value);if(zh){safeSet('meaning',zh);successes.push('中文翻譯');}else notes.push('翻譯服務冇俾到中文（只係原字照返），中文解釋留空，請自己填');}
 const extra=notes.length?' '+notes.join('；')+'。':'';$('lookup-status').textContent=successes.length?`搵到${successes.join('、')}。只填原本留空嘅欄位，請核對詞義、詞性同例句；未有嘅資料可以自己填。${extra}`:`暫時搵唔到可用資料（可能限額、冇網或字典冇呢個字）。你可以全部手動輸入。${extra}`;
 }catch(e){if(epoch===editorEpoch)$('lookup-status').textContent='查詢未完成，可以手動填寫。';}finally{clearTimeout(timer);if(lookupController===controller){$('autofill').disabled=false;lookupController=null;}}
}

const DICT_LANG_KEY='vocab-dict-lang',DICT_RECENT_KEY='vocab-dict-recent';
function dictLang(){try{return localStorage.getItem(DICT_LANG_KEY)==='en'?'en':'zh';}catch(e){return 'zh';}}
function markDictLang(){const mode=dictLang();document.querySelectorAll('[data-dict-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-dict-lang')===mode)));}
function setDictLang(mode){const v=mode==='en'?'en':'zh';try{localStorage.setItem(DICT_LANG_KEY,v);}catch(e){}markDictLang();if(!dictEntry)return;renderDictResult();if(v==='zh'&&!dictEntry.zhTried)loadDictChinese();}
function readRecent(){try{const raw=JSON.parse(localStorage.getItem(DICT_RECENT_KEY)||'[]');if(!Array.isArray(raw))return [];return raw.map(x=>typeof x==='string'?x:(x&&x.word)||'').map(s=>String(s).trim()).filter(Boolean).slice(0,12);}catch(e){return [];}}
function pushRecent(word){const list=[word,...readRecent().filter(w=>C.key(w)!==C.key(word))].slice(0,12);try{localStorage.setItem(DICT_RECENT_KEY,JSON.stringify(list));}catch(e){}}
function clearRecent(){try{localStorage.removeItem(DICT_RECENT_KEY);}catch(e){}renderRecent();}
function alreadySaved(word){return words().some(w=>C.key(w.word)===C.key(word));}
function setDictStatus(text,isError=false){const n=$('dict-status');n.textContent=text||'';n.classList.toggle('is-error',!!isError);}
function renderDict(){markDictLang();renderRecent();if(dictEntry)renderDictResult();}
function renderRecent(){const host=$('dict-recent-list'),items=readRecent();host.replaceChildren();$('dict-recent-empty').hidden=!!items.length;$('dict-clear-recent').hidden=!items.length;for(const word of items){const li=el('li'),b=button(word,()=>{$('dict-query').value=word;lookupDict();},'secondary');b.lang='en';b.setAttribute('aria-label','再查 '+word);li.append(b);host.append(li);}}
function firstExample(entry){for(const m of entry.meanings){for(const d of m.definitions){if(d.example)return d;}}return null;}
function renderDictResult(){
 const host=$('dict-result'),entry=dictEntry,zh=dictLang()==='zh';host.hidden=!entry;if(!entry)return;host.replaceChildren();
 const card=el('article',undefined,'dict-entry');const title=el('h2',entry.word);title.lang='en';card.append(title);
 card.append(el('p',[entry.phonetics.ipa,entry.meanings[0]&&entry.meanings[0].pos].filter(Boolean).join(' · '),'ipa'));
 if(zh&&entry.zhHead)card.append(el('p',entry.zhHead,'dict-meaning'));
 else if(zh&&entry.zhTried&&!entry.zhHead)card.append(el('p','暫時未有中文解釋（翻譯服務可能限額或失敗）。','fine'));
 const audio=el('div',undefined,'audio-buttons');audio.append(button('🔊 聽發音',()=>speakDict(false),'secondary'),button('🐢 慢速',()=>speakDict(true),'secondary'));const dsp=button('🔤 拆字同規則',()=>openSpell(entry.word),'secondary');dsp.id='dict-spell';audio.append(dsp);card.append(audio);
 const cap=zh?3:4;
 for(const m of entry.meanings){const block=el('div',undefined,'dict-pos');if(m.pos)block.append(el('h3',m.pos));for(const d of m.definitions.slice(0,cap)){const item=el('div',undefined,'dict-def');const en=el('p',d.definition);en.lang='en';item.append(en);if(zh&&d.zh)item.append(el('p',d.zh,'dict-zh-line'));if(d.example){const ex=el('div',undefined,'example');const ep=el('p','“'+d.example+'”');ep.lang='en';ex.append(ep);if(zh&&d.zhExample)ex.append(el('p',d.zhExample));item.append(ex);}block.append(item);}card.append(block);}
 const actions=el('div',undefined,'dict-actions');const saved=alreadySaved(entry.word);const saveBtn=button(saved?'已 save':'Save 生字',saved?()=>{$('search').value=entry.word;$('category-filter').value='';$('source-filter').value='';navigate('library');}:saveDictWord,saved?'secondary':'primary');saveBtn.id='dict-save';if(saved)saveBtn.setAttribute('aria-label','已喺生字簿，去睇呢個字');actions.append(saveBtn);card.append(actions);
 card.append(el('p','英文解釋來自 Free Dictionary API（dictionaryapi.dev）。中文係 MyMemory 機器翻譯（en→zh-TW），可能唔準；Save 前請核對。查字典需要網絡。有字典音訊就播錄音，否則用部機發音。','fine'));
 host.append(card);
}
function speakDict(slow){if(!dictEntry)return;speak({word:dictEntry.word,audio:dictEntry.phonetics.audio||''},slow);}
async function enrichChinese(entry,signal){
 if(entry.zhTried)return entry;
 const firstDef=entry.meanings[0]&&entry.meanings[0].definitions[0];
 const firstEx=firstExample(entry);
 const jobs=[];
 jobs.push(translate(entry.word,signal).then(t=>{entry.zhHead=C.usableTranslation(entry.word,t);}).catch(()=>{}));
 if(firstDef&&firstDef.definition)jobs.push(translate(firstDef.definition,signal).then(t=>{firstDef.zh=C.usableTranslation(firstDef.definition,t);}).catch(()=>{}));
 if(firstEx&&firstEx.example)jobs.push(translate(firstEx.example,signal).then(t=>{firstEx.zhExample=C.usableTranslation(firstEx.example,t);}).catch(()=>{}));
 await Promise.all(jobs);entry.zhTried=true;return entry;
}
async function loadDictChinese(){
 if(!dictEntry||dictEntry.zhTried)return;
 const entry=dictEntry,epoch=dictEpoch;
 const controller=new AbortController();dictController=controller;
 const timer=setTimeout(()=>controller.abort(),15000);
 setDictStatus('翻譯緊中文…');
 try{await enrichChinese(entry,controller.signal);if(epoch!==dictEpoch||dictEntry!==entry)return;renderDictResult();setDictStatus(entry.zhHead?'':'中文翻譯暫時用唔到（服務限額或網絡），而家淨顯示英文。',!entry.zhHead);}
 catch(e){if(epoch===dictEpoch&&dictEntry===entry)setDictStatus('中文翻譯暫時用唔到，而家淨顯示英文。',true);}
 finally{clearTimeout(timer);if(dictController===controller)dictController=null;}
}
async function lookupDict(e){
 e&&e.preventDefault&&e.preventDefault();
 const query=$('dict-query').value.trim();
 if(!query||query.length>100){setDictStatus('請輸入英文生字（最多 100 字元）。',true);return;}
 if(navigator.onLine===false){setDictStatus('而家離線，查唔到網上字典。有網絡再試；你仍然可以去「加生字」自己填。',true);$('dict-result').hidden=true;dictEntry=null;return;}
 dictController?.abort();const controller=new AbortController();dictController=controller;const epoch=++dictEpoch;
 dictEntry=null;$('dict-result').hidden=true;$('dict-search').disabled=true;setDictStatus('查緊字典…');
 const timer=setTimeout(()=>controller.abort(),15000);
 try{
  const r=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(query),{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  let data=null;try{data=await r.json();}catch(err){}
  if(epoch!==dictEpoch)return;
  if(!r.ok){setDictStatus(r.status===404||(data&&data.title==='No Definitions Found')?'搵唔到「'+query+'」呢個字。試吓檢查串法，或者用單數／原形再查。':'字典服務暫時用唔到（'+r.status+'）。請稍後再試。',true);return;}
  const entry=C.parseDictionary(data,query);
  if(!entry){setDictStatus('搵唔到「'+query+'」呢個字。試吓檢查串法，或者用單數／原形再查。',true);return;}
  clearTimeout(timer);
  pushRecent(entry.word);renderRecent();dictEntry=entry;renderDictResult();setDictStatus('');
  if(dictLang()==='zh')await loadDictChinese();
 }catch(err){if(epoch!==dictEpoch)return;setDictStatus(err.name==='AbortError'?'查詢逾時或已取消，請再試一次。':'而家連唔到字典（可能冇網）。請檢查網絡再試。',true);}
 finally{clearTimeout(timer);if(epoch===dictEpoch)$('dict-search').disabled=false;if(dictController===controller)dictController=null;}
}
async function saveDictWord(){
 if(!dictEntry)return;
 if(alreadySaved(dictEntry.word)){renderDictResult();tell('呢個字已經喺生字簿。');return;}
 if(state.own.length>=5000){tell('自加字上限係 5,000 個，請先匯出備份同整理。');return;}
 if(!dictEntry.zhTried&&navigator.onLine!==false){try{await loadDictChinese();}catch(e){}}
 if(alreadySaved(dictEntry.word)){renderDictResult();return;}
 const first=(dictEntry.meanings[0]&&dictEntry.meanings[0].definitions[0])||{};
 const ex=firstExample(dictEntry)||{};
 const clip=s=>String(s||'');
 const own={id:'u'+(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),word:clip(dictEntry.word).slice(0,100),ipa:clip(dictEntry.phonetics.ipa).slice(0,150),pos:clip(dictEntry.meanings[0]&&dictEntry.meanings[0].pos).slice(0,80),meaning:clip(dictEntry.zhHead||first.definition||dictEntry.word).slice(0,500),example:clip(ex.example||first.example).slice(0,1000),translation:clip(ex.zhExample).slice(0,1000),definition:clip(first.definition).slice(0,1500),audio:clip(dictEntry.phonetics.audio).slice(0,2000),category:'自己收藏'};
 let w;try{w=C.cleanWord(own,true);}catch(e){tell(e.message);return;}
 if(alreadySaved(w.word)){renderDictResult();tell('呢個字已經喺生字簿，唔使重複加。');return;}
 state.own.push(w);save();renderDictResult();
 tell(dictEntry.zhHead?'已 save 落生字簿。新字會按每日上限加入練習。':'已 save。未有中文解釋，已用英文定義暫代；你可以之後喺生字簿編輯。');
}

function exportBackup(){try{const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=`everyday-english-${C.dayKey()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);$('backup-status').textContent='已開始下載備份。iPhone 可喺「下載項目／檔案」搵返，請確認有儲存成功。';}catch(e){tell('匯出失敗，請再試一次。');}}
async function importBackup(e){const file=e.target.files?.[0];if(!file)return;try{if(file.size>10*1024*1024)throw Error('備份大過 10 MB');const text=await file.text();const restored=C.validateState(JSON.parse(text),bank());if(!confirm(`匯入 ${restored.own.length} 個自加字、${Object.keys(restored.cards).length} 個字嘅進度？呢個操作會取代現有資料。建議先匯出備份。`))return;state=restored;save();resetEditor();$('daily-limit').value=state.settings.newPerDay;$('speed-select').value=state.settings.speed;populateVoices();$('backup-status').textContent='已匯入，現有資料已取代。';}catch(err){$('backup-status').textContent='未匯入：'+(err instanceof SyntaxError?'檔案唔係有效 JSON。':err.message);}finally{e.target.value='';}}
async function setupSW(){if(!('serviceWorker'in navigator))return;try{const reg=await navigator.serviceWorker.register('./sw.js');let reloading=false,requested=false;navigator.serviceWorker.addEventListener?.('controllerchange',()=>{if(requested&&!reloading){reloading=true;location.reload();}});$('apply-update').onclick=()=>{const w=reg.waiting;if(!w){$('update-bar').hidden=true;return;}requested=true;$('apply-update').disabled=true;$('apply-update').textContent='更新緊…';w.postMessage({type:'SKIP_WAITING'});};const ready=()=>{if(reg.waiting){$('update-bar').hidden=false;$('apply-update').disabled=false;$('apply-update').textContent='立即更新';}};ready();reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'){if(navigator.serviceWorker.controller)ready();else tell('離線資源已儲存好；下次冇網都可以開。');}});});$('check-update').onclick=async()=>{const btn=$('check-update');btn.disabled=true;tell('檢查緊更新…',true);try{await reg.update();const w=reg.installing;if(w&&!reg.waiting)await new Promise(res=>{const t=setTimeout(res,20000);const done=()=>{if(['installed','activated','redundant'].includes(w.state)){clearTimeout(t);res();}};w.addEventListener('statechange',done);done();});ready();tell(reg.waiting?'新版已準備好，撳下面「立即更新」就會換新版（進度唔會受影響）。':'已檢查：而家已經係最新版本。');}catch(e){tell('而家檢查唔到更新，可以有網時再試。');}finally{btn.disabled=false;}};}catch(e){tell('離線資源未能安裝。線上照用，進度仍儲存喺本機；請稍後用 HTTPS 再開。');}}
/* ===== v1.4 懶人課程 + 閱讀 + AI 對話（選用） ===== */
const LSTEPS=[{key:'review',zh:'溫舊卡',min:3},{key:'listen',zh:'聽對話',min:2},{key:'chunks',zh:'學新句子',min:2},{key:'grammar',zh:'文法一點',min:1},{key:'speak',zh:'跟讀同開口',min:2},{key:'quiz',zh:'小測',min:1}];
const REVIEW_MAX=15;
function bank(){return [...builtins,...courseWords];}
function lessonOf(day){return course&&course.lessons[day-1];}
function readingOf(day){return reading&&reading.lessons.find(r=>r.day===day);}
function speakLines(lines,speed,pause=350){return speakSequence(lines.map((text,index)=>({text,speed,pause,index})));}
function playBtn(text,label='▶',speed='normal',cls='secondary icon-btn'){const b=button(label,()=>speakTTS(text,speed),cls);b.setAttribute('aria-label',(speed==='normal'?'播放：':'慢速播放：')+text);return b;}
function dueAll(){const now=Date.now();return words().filter(w=>state.cards[w.id]&&state.cards[w.id].due<=now).sort((a,b)=>(Number(b.id.startsWith('c'))-Number(a.id.startsWith('c')))||state.cards[a.id].due-state.cards[b.id].due);}
function dueCards(n){return dueAll().slice(0,n);}
function setFocus(on,view){document.body.classList.toggle('focus-mode',!!on);for(const [id,v] of [['lesson-foot','lesson'],['reading-foot','reading'],['ear-foot','ear'],['phonics-foot','phonics']]){const f=$(id);if(!f)continue;if(f.parentElement!==document.body)document.body.append(f);/* fixed footers live on <body> so no animated ancestor traps position:fixed */if(v!==view)f.hidden=true;else if(v==='reading')f.hidden=false;}}
function renderCourseCard(){const host=$('course-card');if(!course){host.hidden=true;return;}host.hidden=false;host.replaceChildren();
 const total=course.lessons.length,cur=K.current(state.course,total),doneToday=K.passedToday(state.course,C.dayKey()),passed=K.passedCount(state.course),s=C.stats(words(),state);
 const top=el('div',undefined,'course-top');top.append(el('span',`Day ${cur===null?total:cur} / ${total} · 約 10 分鐘`,'eyebrow course-eyebrow'),el('span',`${passed}/${total}`,'fine'));host.append(top);
 const bar=el('div',undefined,'course-progress');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','課程進度');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(total));bar.setAttribute('aria-valuenow',String(passed));const fill=el('span');fill.style.width=`${passed/total*100}%`;bar.append(fill);host.append(bar);
 if(cur===null){host.append(el('h2','28 課全部完成！🎉'),el('p','繼續用 Flashcard 溫習，或者喺下面揀任何一課、任何一篇閱讀再練。','fine'));}
 else{const l=lessonOf(cur);
  if(doneToday){host.append(el('p','今日完成咗 ✓','eyebrow success-text'),el('h2','好嘢，聽日見！'),el('p',`下一課：Day ${cur}「${l.zh}」。`,'fine'));const b=button(`想再學多一課：Day ${cur} →`,()=>startLesson(cur),'secondary full');b.id='course-start';host.append(b);}
  else{host.append(el('h2',l.zh+(l.review?' · 週複習':'')),el('p',l.en,'fine course-en'),el('p',l.goal));const b=button('開始今日課堂 →',()=>startLesson(cur),'primary full');b.id='course-start';host.append(b);
   if(state.course.attempts[cur])host.append(el('p','上次小測未過關，再做一次就得。','fine'));}}
 const wk=D.weekDays(state.activity,state.course,C.dayKey());const meta=el('p',`今日要溫 ${s.due} 張卡 · 本週 ${wk}/7 日${s.streak>1?` · 連續 ${s.streak} 日`:''}`,'fine course-meta');meta.id='course-due';host.append(meta);
 if(state.settings.plan){const pl=el('p',`📍 你嘅計劃：${state.settings.plan}`,'fine plan-line');pl.id='plan-line';host.append(pl);}else{const pb=button('📍 定一個「幾時做」嘅計劃 →',()=>{navigate('settings');setTimeout(()=>$('plan-panel')?.scrollIntoView({block:'start'}),50);},'text-button plan-line');pb.id='plan-set';host.append(pb);}
 const lastRead=[...Object.keys(state.course.passed)].map(Number).sort((a,b)=>b-a).find(d=>readingOf(d)&&!state.course.read[d]);
 if(lastRead){const rb=button(`📖 選做閱讀：Day ${lastRead}「${readingOf(lastRead).zh}」`,()=>openReading(lastRead),'secondary full');rb.id='home-reading';host.append(rb);}
 const list=el('details',undefined,'course-days');list.append(el('summary','所有課堂同閱讀'));const ol=el('ol');
 for(const l of course.lessons){const open=K.unlocked(state.course,l.day),done=!!state.course.passed[l.day],li=el('li',undefined,'day-row');
  const b=button(`${done?'✓':open?'▶':'🔒'}  Day ${l.day} · ${l.zh}`,()=>{if(!K.unlocked(state.course,l.day)){const why=li.querySelector('.lock-why');if(why)why.hidden=!why.hidden;return;}startLesson(l.day);},'day-item'+(done?' done':open?'':' locked'));b.dataset.day=String(l.day);if(!open)b.setAttribute('aria-disabled','true');li.append(b);
  if(open&&readingOf(l.day)){const rb=button(state.course.read[l.day]?'📖✓':'📖',()=>openReading(l.day),'secondary read-btn');rb.dataset.readDay=String(l.day);rb.setAttribute('aria-label',`Day ${l.day} 閱讀：${readingOf(l.day).zh}`);li.append(rb);}
  if(!open){const why=el('p',`完成 Day ${l.day-1} 嘅小測先會解鎖。`,'fine lock-why');why.hidden=l.day!==cur+1;li.append(why);}
  ol.append(li);}
 list.append(ol);host.append(list);
 const ear=button('👂 練耳 1 分鐘：分辨 th／v／l／r 等音（選做）',openEar,'secondary full');ear.id='open-ear';host.append(ear);
 const nx=S.phonicsNext(state.course.phonics||{},C.dayKey());const phb=button(nx?`🔤 自然拼讀 2 分鐘：${nx.review?'溫 ':''}${nx.lesson.title}（選做）`:'🔤 自然拼讀 12 課完成 ✓ 揀一課再練',()=>openPhonics(nx?.lesson.id),'secondary full');phb.id='open-phonics';host.append(phb);}
function startLesson(day){if(!course||!K.unlocked(state.course,day))return;const due=dueAll();lessonRun={day,lesson:lessonOf(day),step:0,review:due.slice(0,REVIEW_MAX),moreDue:Math.max(0,due.length-REVIEW_MAX),ri:0,revealed:false,showZh:false,showAnswer:false,quiz:null,resp:[],qi:0,result:null};navigate('lesson');renderLesson();}
function goStep(n){stopSpeech();lessonRun.step=Math.max(0,Math.min(LSTEPS.length-1,n));renderLesson();window.scrollTo(0,0);}
function renderLesson(){const r=lessonRun;if(!r){navigate('home');return;}const s=LSTEPS[r.step],host=$('lesson-body'),foot=$('lesson-foot');host.replaceChildren();foot.replaceChildren();
 $('lesson-title').textContent=`Day ${r.day} · ${r.lesson.zh}`;$('lesson-step').textContent=`第 ${r.step+1}/${LSTEPS.length} 步 · ${s.zh}`;
 const bar=el('div',undefined,'lesson-steps');bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','1');bar.setAttribute('aria-valuemax',String(LSTEPS.length));bar.setAttribute('aria-valuenow',String(r.step+1));bar.setAttribute('aria-label','課堂步驟');
 LSTEPS.forEach((x,i)=>bar.append(el('span',undefined,i<r.step?'done':i===r.step?'now':'')));host.append(bar,el('p',`${s.zh} · 約 ${s.min} 分鐘`,'eyebrow'));
 ({review:stepReview,listen:stepListen,chunks:stepChunks,grammar:stepGrammar,speak:stepSpeak,quiz:stepQuiz})[s.key](host,r,foot);
 if(s.key!=='quiz'){if(r.step>0)foot.append(button('←',()=>goStep(r.step-1),'secondary back-btn'));const next=button(r.step===LSTEPS.length-2?'去小測 →':'下一步 →',()=>goStep(r.step+1),'primary');next.id='lesson-next';foot.append(next);}
 $('lesson-foot').hidden=!foot.childElementCount;}
function stepReview(host,r){host.append(el('h2','先溫到期卡'),el('p','課堂句子：睇中文，自己打返英文出嚟（由腦諗出嚟記得最實）。生字：先諗，再揭答案。','fine'));
 if(!r.review.length){host.append(el('div','而家冇到期卡 ✓ 直接去下一步。','lesson-card ok'));return;}
 if(r.ri>=r.review.length){host.append(el('div',`溫完 ${r.review.length} 張 ✓`,'lesson-card ok'));if(r.moreDue)host.append(el('p',`仲有 ${r.moreDue} 張到期，上完堂可以喺主頁用 Flashcard 慢慢溫。`,'fine'));return;}
 const w=r.review[r.ri],card=el('div',undefined,'lesson-card');card.append(el('span',`${r.ri+1} / ${r.review.length}${r.moreDue?`（另有 ${r.moreDue} 張留俾 Flashcard）`:''}`,'fine review-count'));
 if(w.id.startsWith('c')){card.append(el('span','中文 → 英文：打出嚟','tag recall-tag'));recallCard(card,w,r);host.append(card);return;}const h=el('h3',w.word);h.lang='en';card.append(h);const row=el('div',undefined,'btn-row');row.append(button('🔊',()=>speak(w,'normal'),'secondary icon-btn'),button('🐢',()=>speak(w,'slow'),'secondary icon-btn'));card.append(row);
 if(!r.revealed)card.append(button('揭開答案',()=>{r.revealed=true;renderLesson();},'primary full'));
 else{card.append(el('p',w.meaning,'lesson-zh'));if(w.example){const ex=el('p',w.example,'lesson-en');ex.lang='en';card.append(ex,el('p',w.translation||'','fine'));}
  const g=el('div',undefined,'grade-row');for(const [grade,label]of [['again','唔記得'],['good','記得'],['easy','好容易']])g.append(button(label,()=>{state.cards[w.id]=C.schedule(state.cards[w.id],grade);const d=C.dayKey();state.activity[d]=(state.activity[d]||0)+1;save();r.ri++;r.revealed=false;renderLesson();},grade==='again'?'secondary':'primary'));card.append(g);}
 host.append(card);}
function stepListen(host,r){const l=r.lesson;host.append(el('h2','聽一段對話'),el('p',r.heard?'聽完喇，可以撳「顯示中文」對吓明唔明。撳任何一句可以單獨再聽。':'第一次淨係聽，唔好睇中文。撳任何一句可以單獨再聽。','fine'));
 const row=el('div',undefined,'btn-row');row.append(button('▶ 播放全段',async()=>{await speakLines(l.dialogue.map(d=>d.en),'normal');if(lessonRun===r&&!r.heard){r.heard=true;const tip=host.querySelector('p.fine');if(tip)tip.textContent='聽完喇，可以撳「顯示中文」對吓明唔明。撳任何一句可以單獨再聽。';}},'primary'),button('🐢 慢速',()=>speakLines(l.dialogue.map(d=>d.en),'slow')),button(r.showZh?'隱藏中文':'顯示中文',()=>{r.showZh=!r.showZh;renderLesson();}));host.append(row);
 const box=el('div',undefined,'dialogue');l.dialogue.forEach((d,i)=>{const b=el('button',undefined,'dlg-line '+(d.s==='Y'?'you':'them'));b.type='button';b.dataset.syllIndex=String(i);b.onclick=()=>speakSequence([{text:d.en,speed:'normal',index:i}]);b.append(el('span',(d.s==='Y'?'你':'對方')+' 🔈','dlg-who'));const en=el('span',d.en,'dlg-en');en.lang='en';b.append(en);if(r.showZh)b.append(el('span',d.zh,'dlg-zh'));box.append(b);});host.append(box);csNotesCard(host,r);dictationCard(host,r);}
function stepChunks(host,r){const added=K.introduce(state.cards,r.lesson,Date.now(),C.dayKey());if(added.length)save();
 host.append(el('h2','今日嘅句子'),el('p','每句聽一次、慢速聽一次，再大聲讀出嚟。呢啲句子已經自動加入你嘅生字卡。','fine'));
 r.lesson.chunks.forEach(c=>{const card=el('div',undefined,'chunk-card');const en=el('strong',c.en);en.lang='en';const row=el('div',undefined,'btn-row');row.append(playBtn(c.en,'▶'),playBtn(c.en,'🐢','slow'));const sp=button('🔤',()=>openSpell(c.en),'secondary icon-btn spell-open');sp.setAttribute('aria-label','拆字：'+c.en);row.append(sp);card.append(en,el('span',c.zh,'lesson-zh'),row);host.append(card);});}
function stepGrammar(host,r){const g=r.lesson.grammar;host.append(el('h2',g.title),el('p',g.zh,'lesson-explain'));for(const e of g.ex){const card=el('div',undefined,'chunk-card');const en=el('strong',e.en);en.lang='en';card.append(en,el('span',e.zh,'lesson-zh'));const row=el('div',undefined,'btn-row');row.append(playBtn(e.en,'▶'));card.append(row);host.append(card);}}
function stepSpeak(host,r){const l=r.lesson;host.append(el('h2','跟讀，然後開口'));
 const sh=el('div',undefined,'lesson-card');sh.append(el('h3','① Shadowing 跟讀'),el('p','撳掣之後，每句慢速讀一次，中間會停幾秒，你即刻跟住讀出聲。唔使完美，重點係節奏同字尾。','fine'));sh.append(button('▶ 開始逐句跟讀',()=>speakSequence(l.chunks.map(c=>({text:c.en,speed:'slow',pause:2600}))),'primary full'));host.append(sh);
 const sp=el('div',undefined,'lesson-card');sp.append(el('h3','② 你會點答？'));const them=el('p',`對方：“${l.speak.them}”`,'lesson-en');them.lang='en';const row=el('div',undefined,'btn-row');row.append(playBtn(l.speak.them,'▶ 聽對方講'));sp.append(them,row,el('p','先自己大聲講你嘅答案，再揭建議講法。','fine'));
 if(!r.showAnswer)sp.append(button('揭建議講法',()=>{r.showAnswer=true;renderLesson();},'secondary full'));else{const a=el('p',l.speak.answer,'lesson-en strong');a.lang='en';const row2=el('div',undefined,'btn-row');row2.append(playBtn(l.speak.answer,'▶'),playBtn(l.speak.answer,'🐢','slow'));sp.append(a,el('p',l.speak.zh,'lesson-zh'),row2);}host.append(sp);
 fluencyCard(host,r);
 const ai=el('div',undefined,'lesson-card');ai.append(el('h3','④ 同 AI 練呢個情境（選用）'),el('p',A.loadConfig(localStorage)?'AI 會扮演對方，同你傾幾句，之後俾你一兩點更自然嘅講法。':'要喺設定貼上你自己嘅 Groq／Gemini key 先用到。冇 key 唔影響完成今日課堂。','fine'));const b=button('🤖 同 AI 練',()=>openChat(r.day),'secondary full');b.id='open-chat';ai.append(b);host.append(ai);}
/* Quiz: one question per page, instant feedback, final score. Gate (≥80%) + retry unchanged. */
function quizLegend(it){return it.type==='listen'?'🎧 '+it.prompt:it.type==='zh2en'?'邊句係「'+it.prompt+'」？':it.type==='cloze'?'填返個字':'文法';}
function quizAnswered(r,i){const v=r.resp[i];return v!==null&&v!==undefined&&!(typeof v==='string');}
function stepQuiz(host,r,foot){const needed=K.passNeeded(5,course.passMark||K.PASS);
 if(!r.quiz){r.quiz=K.buildQuiz(course,r.lesson);r.resp=new Array(r.quiz.length).fill(null);r.checked=new Array(r.quiz.length).fill(false);r.qi=0;r.result=null;}
 if(r.result){renderQuizResult(host,r,foot);return;}
 const i=r.qi,it=r.quiz[i],checked=r.checked[i];host.append(el('h2','小測'),el('p',`答啱 ${needed}/${r.quiz.length} 題先算完成今日。答錯嘅句子會自動放入生字卡。`,'fine'));
 const dots=el('div',undefined,'quiz-dots');r.quiz.forEach((q,k)=>{const d=el('span',String(k+1),k===i?'now':r.checked[k]?(K.gradeItem(q,r.resp[k])?'right':'wrong'):'');dots.append(d);});dots.setAttribute('aria-label',`第 ${i+1} 題，共 ${r.quiz.length} 題`);host.append(dots);
 const box=el('div',undefined,'quiz-item');box.id='quiz-item';box.dataset.type=it.type;const ok=checked&&K.gradeItem(it,r.resp[i]);if(checked)box.classList.add(ok?'right':'wrong');
 box.append(el('p',`${i+1}. ${quizLegend(it)}`,'quiz-q'));
 if(it.type==='listen'){const row=el('div',undefined,'btn-row');row.append(button('▶ 聽',()=>speakTTS(it.audio,'normal'),'secondary icon-btn'),button('🐢',()=>speakTTS(it.audio,'slow'),'secondary icon-btn'));box.append(row);}
 if(it.type==='grammar'){const p=el('p',it.prompt,'lesson-en');p.lang='en';box.append(p);}
 if(it.type==='cloze'){const p=el('p',it.prompt,'lesson-en');p.lang='en';const inp=el('input');inp.id='quiz-input';inp.type='text';inp.autocomplete='off';inp.setAttribute('autocapitalize','none');inp.setAttribute('autocorrect','off');inp.spellcheck=false;inp.setAttribute('enterkeyhint','done');inp.setAttribute('aria-label',`第 ${i+1} 題答案`);inp.value=typeof r.resp[i]==='string'?r.resp[i]:(r.resp[i]?.text||'');inp.disabled=checked;inp.oninput=()=>{r.resp[i]=inp.value;const c=$('quiz-check');if(c)c.disabled=!inp.value.trim();};inp.onkeydown=e=>{if(e.key==='Enter'&&inp.value.trim()){e.preventDefault();checkQuiz();}};box.append(p,el('p',it.hint,'fine'),inp);}
 else{const opts=el('div',undefined,'quiz-options');it.options.forEach((o,j)=>{const b=button(o,()=>{if(r.checked[i])return;r.resp[i]=j;checkQuiz();},'quiz-option');b.setAttribute('aria-pressed',String(r.resp[i]===j));if(it.type!=='listen')b.lang='en';if(checked){b.disabled=true;if(j===it.answer)b.classList.add('is-answer');else if(j===r.resp[i])b.classList.add('is-wrong');}opts.append(b);});box.append(opts);}
 if(checked)box.append(el('p',ok?'✓ 啱！':`✗ 正確答案：${it.type==='cloze'?it.full:it.options[it.answer]}`,ok?'quiz-feedback ok':'quiz-feedback no'));
 host.append(box);
 if(!checked&&it.type==='cloze'){const c=button('檢查',()=>checkQuiz(),'primary');c.id='quiz-check';c.disabled=!(typeof r.resp[i]==='string'&&r.resp[i].trim());foot.append(c);}
 else if(checked){const last=i===r.quiz.length-1;const n=button(last?'睇結果 →':'下一題 →',()=>{if(last){finishQuiz();}else{r.qi++;renderLesson();}},'primary');n.id='quiz-next';foot.append(n);}
 else foot.append(el('p','揀一個答案','fine foot-hint'));}
function checkQuiz(){const r=lessonRun,i=r.qi,it=r.quiz[i];if(it.type==='cloze'&&!(typeof r.resp[i]==='string'&&r.resp[i].trim()))return;r.checked[i]=true;renderLesson();if(!K.gradeItem(it,r.resp[i])&&it.audio)speakTTS(it.audio,'normal');}
function finishQuiz(){const r=lessonRun;const res=K.grade(r.quiz,r.resp,course.passMark||K.PASS);const now=Date.now(),today=C.dayKey();
 for(const id of res.missedIds){if(!state.cards[id])state.cards[id]=K.newCard(now,today);state.cards[id]=C.schedule(state.cards[id],'again',now);}
 K.record(state.course,r.day,res,today);state.activity[today]=(state.activity[today]||0)+1;save();r.result=res;renderLesson();window.scrollTo(0,0);}
function renderQuizResult(host,r,foot){const res=r.result,panel=el('div',undefined,'lesson-card '+(res.passed?'ok':'warn'));panel.id='quiz-result';
 const list=el('ol',undefined,'quiz-summary');r.quiz.forEach((it,i)=>{const li=el('li',`${res.results[i]?'✓':'✗'} ${it.type==='cloze'?it.full:it.type==='grammar'?it.options[it.answer]:it.type==='listen'?it.audio:it.options[it.answer]}`);li.lang='en';list.append(li);});
 host.append(el('h2','小測結果'));
 if(res.passed){panel.append(el('h3',`過關！${res.correct}/${res.total} ✓`),el('p',`Day ${r.day} 完成。${r.day<course.lessons.length?`Day ${r.day+1} 已經解鎖，聽日再嚟就得。`:'全部 28 課完成！'}`));const rd=readingOf(r.day);if(rd){const rb=button(`📖 選做：今日閱讀「${rd.zh}」`,()=>openReading(r.day),'secondary full');rb.id='quiz-reading';panel.append(rb,el('p','閱讀唔係必做，唔影響進度。','fine'));}
  host.append(panel,list);const home=button('返首頁',()=>{lessonRun=null;navigate('home');},'primary');home.id='quiz-home';foot.append(home);}
 else{panel.append(el('h3',`今次 ${res.correct}/${res.total}，要 ${res.needed} 題先過關`),el('p','唔緊要，錯咗嘅已經放入生字卡。可以即刻再試（會出新題目），或者返去再聽多次對話。','fine'));panel.append(button('← 返去聽對話',()=>{r.quiz=null;r.result=null;goStep(1);},'secondary full'));host.append(panel,list);
  const again=button('再試一次（新題目）',()=>{r.quiz=null;r.result=null;renderLesson();},'primary');again.id='quiz-retry';foot.append(again);}}
/* --- Reading (optional, not a gate) --- */
function wordToks(s){return s.split(/([A-Za-z]+(?:['’][A-Za-z]+)*)/);}
function wordBase(w){const out=[w];for(const suf of ["'s",'ies','es','s','ed','ing','ly'])if(w.endsWith(suf)&&w.length-suf.length>=3){out.push(w.slice(0,-suf.length));if(suf==='ies')out.push(w.slice(0,-3)+'y');if(suf==='ed'||suf==='ing')out.push(w.slice(0,-suf.length)+'e');}return out;}
function lookupLocal(word,rd){const w=word.toLowerCase().replace(/’/g,"'");for(const b of wordBase(w)){if(rd?.gloss?.[b])return {meaning:rd.gloss[b],src:'今篇註解'};}
 for(const b of wordBase(w)){const hit=[...state.own,...builtins].find(x=>C.key(x.word)===b);if(hit)return {meaning:hit.meaning,src:'生字庫'};}return null;}
function openReading(day){const rd=readingOf(day);if(!rd||!K.unlocked(state.course,day))return;const rng=Math.random;readRun={day,rd,showZh:false,picked:null,answers:new Array(rd.questions.length).fill(null),qs:rd.questions.map(q=>{const correct=q.options[q.answer];const opts=K.shuffle(q.options,rng);return {...q,options:opts,answer:opts.indexOf(correct)};})};navigate('reading');renderReading();}
function leaveReading(){readRun=null;if(lessonRun&&lessonRun.result){navigate('lesson');renderLesson();}else navigate('home');}
function renderReading(){const r=readRun;if(!r){navigate('home');return;}const rd=r.rd,host=$('reading-body'),foot=$('reading-foot');host.replaceChildren();foot.replaceChildren();$('reading-title').textContent=`Day ${r.day} · 閱讀（選做）`;
 host.append(el('span',rd.kind,'tag'));const h=el('h2',rd.title);h.lang='en';host.append(h,el('p',`${rd.zh} · 約 ${rd.words} 字 · 撳任何一個字可以查同加入生字卡`,'fine'));
 const row=el('div',undefined,'btn-row');row.append(button('▶ 跟住聽',()=>speakSequence(rd.sentences.map((s,index)=>({text:s.en,speed:'normal',pause:250,index}))),'primary'),button('🐢 慢速',()=>speakSequence(rd.sentences.map((s,index)=>({text:s.en,speed:'slow',pause:400,index})))),button('■',()=>stopSpeech(),'secondary icon-btn'),button(r.showZh?'隱藏中文':'顯示中文',()=>{r.showZh=!r.showZh;renderReading();}));row.lastChild.id='read-zh';row.children[2].setAttribute('aria-label','停止');host.append(row);
 const text=el('div',undefined,'read-text');text.id='read-text';rd.sentences.forEach((s,i)=>{const p=el('p',undefined,'read-sent');p.dataset.syllIndex=String(i);const en=el('span',undefined,'read-en');en.lang='en';
  for(const part of wordToks(s.en)){if(/^[A-Za-z]/.test(part)){const w=el('span',part,'w'+(lookupLocal(part,rd)?.src==='今篇註解'?' glossed':''));w.tabIndex=0;w.setAttribute('role','button');w.dataset.word=part;w.dataset.sent=String(i);en.append(w);}else en.append(document.createTextNode(part));}
  p.append(en);if(r.showZh)p.append(el('span',s.zh,'read-zh'));text.append(p);});
 text.onclick=e=>{let w=e.target.closest('.w');if(!w){const s=e.target.closest('.read-sent');if(s)w=nearestWord(s,e.clientX,e.clientY);}if(w)pickWord(w.dataset.word,Number(w.dataset.sent));};text.onkeydown=e=>{const w=e.target.closest('.w');if(w&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pickWord(w.dataset.word,Number(w.dataset.sent));}};host.append(text);
 if(r.picked)host.append(wordSheet(r));
 const qbox=el('div',undefined,'read-questions');qbox.append(el('h3','理解題'));r.qs.forEach((q,qi)=>{const box=el('div',undefined,'quiz-item');const qq=el('p',`${qi+1}. ${q.q}`,'quiz-q');qq.lang='en';box.append(qq,el('p',q.zh,'fine'));const done=r.answers[qi]!==null;
  const opts=el('div',undefined,'quiz-options');q.options.forEach((o,j)=>{const b=button(o,()=>{if(r.answers[qi]!==null)return;r.answers[qi]=j;if(r.answers.every(a=>a!==null)){state.course.read[r.day]=C.dayKey();save();}renderReading();},'quiz-option read-opt');b.lang='en';if(done){b.disabled=true;if(j===q.answer)b.classList.add('is-answer');else if(j===r.answers[qi])b.classList.add('is-wrong');}opts.append(b);});box.append(opts);
  if(done){const ok=r.answers[qi]===q.answer;box.classList.add(ok?'right':'wrong');box.append(el('p',ok?'✓ 啱！':`✗ 答案：${q.options[q.answer]}`,ok?'quiz-feedback ok':'quiz-feedback no'));}qbox.append(box);});host.append(qbox);
 if(r.answers.every(a=>a!==null)){const n=r.answers.filter((a,i)=>a===r.qs[i].answer).length;const fin=el('div',undefined,'lesson-card ok');fin.id='read-done';fin.append(el('h3',`閱讀完成 ✓ ${n}/${r.qs.length}`),el('p','好嘢！閱讀係選做，唔影響課程進度。','fine'));host.append(fin);}
 const back=button(lessonRun&&lessonRun.result?'← 返課堂結果':'← 返首頁',leaveReading,'primary');back.id='read-back';foot.append(back);}
function pickWord(word,sent){readRun.picked={word,sent};renderReading();const s=$('word-sheet');s?.scrollIntoView?.({block:'nearest'});}
function wordSheet(r){const {word,sent}=r.picked,rd=r.rd,info=lookupLocal(word,rd),sheet=el('div',undefined,'word-sheet');sheet.id='word-sheet';sheet.setAttribute('role','region');sheet.setAttribute('aria-label','生字：'+word);
 const head=el('div',undefined,'word-sheet-head');const h=el('strong',word);h.lang='en';head.append(h,playBtn(word,'🔊'),button('✕',()=>{r.picked=null;renderReading();},'secondary icon-btn'));head.lastChild.setAttribute('aria-label','關閉');sheet.append(head);
 sheet.append(el('p',info?info.meaning:'呢個字未有中文註解，可以去字典查。','lesson-zh'));if(info)sheet.append(el('p','來源：'+info.src,'fine'));
 const row=el('div',undefined,'btn-row');const save1=lowerWord(word,sent,rd);
 if(alreadySaved(save1)){const b=button('已喺生字簿 ✓',()=>{},'secondary');b.disabled=true;row.append(b);}
 else if(info){const b=button('＋ 加入生字卡',()=>saveReadWord(save1,info.meaning,rd.sentences[sent]),'primary');b.id='save-read-word';row.append(b);}
 const sp=button('🔤 拆字',()=>openSpell(word),'secondary');sp.id='read-spell';row.append(sp);const d=button('去字典查',()=>{const q=save1;readRun.picked=null;navigate('dict');$('dict-query').value=q;lookupDict();},'secondary');d.id='read-dict';row.append(d);sheet.append(row);return sheet;}
function lowerWord(word,sent,rd){const first=rd.sentences[sent].en.trim().startsWith(word);return /^[A-Z][a-z]/.test(word)&&!first?word:word.toLowerCase().replace(/’/g,"'");}
function saveReadWord(word,meaning,sentence){if(alreadySaved(word)){tell('呢個字已經喺生字簿。');renderReading();return;}if(state.own.length>=5000){tell('自加字上限係 5,000 個。','warn');return;}
 let w;try{w=C.cleanWord({id:'u'+(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),word,meaning:String(meaning).slice(0,500),pos:'',example:sentence.en.slice(0,1000),translation:sentence.zh.slice(0,1000),category:'自己收藏'},true);}catch(e){tell(e.message,'warn');return;}
 state.own.push(w);save();tell('已加入生字卡 ✓');renderReading();}
/* --- AI chat --- */
function openChat(day){const lesson=lessonOf(day);if(!lesson)return;chat={day,lesson,msgs:[{role:'assistant',content:lesson.role.opener}],busy:false,userTurns:0,error:''};navigate('chat');renderChat();if(A.loadConfig(localStorage))speakTTS(lesson.role.opener,'normal');}
function leaveChat(){stopHold();chat=null;if(lessonRun){navigate('lesson');renderLesson();}else navigate('home');}
function saveSentence(en,zh){const text=String(en||'').trim();if(!text)return;if(text.length>100){tell('句子太長（最多 100 個字元），可以揀短啲嘅句子。','warn');return;}if(alreadySaved(text)){tell('呢句已經喺生字簿。');return;}if(state.own.length>=5000){tell('自加字上限係 5,000 個。','warn');return;}
 let w;try{w=C.cleanWord({id:'u'+(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),word:text,meaning:(zh||'（AI 對話句子）').slice(0,500),pos:'phrase',example:text,translation:zh||'',category:'自己收藏'},true);}catch(e){tell(e.message,'warn');return;}
 state.own.push(w);save();tell('已加入生字卡 ✓');renderChat();}
function coachBox(m){const box=el('div',undefined,'coach-note');box.append(el('strong','💡 教練筆記'));
 if(m.notes===null){box.classList.add('coach-fail');box.append(el('p','今次教練筆記出唔到（AI 回覆格式唔啱）。可以撳「完結 ＋ 教練筆記」再試。','fine'));return box;}
 if(!m.notes.length)box.append(el('p','今次冇特別要改，講得唔錯！','fine'));
 for(const n of m.notes){const item=el('div',undefined,'coach-item');if(n.you){const y=el('p','你講：'+n.you,'fine');y.lang='en';item.append(y);}const b=el('p',n.better,'lesson-en strong');b.lang='en';item.append(b);if(n.zh)item.append(el('p',n.zh,'lesson-zh'));const row=el('div',undefined,'btn-row mini-row');row.append(playBtn(n.better,'▶','normal','mini-btn'),playBtn(n.better,'🐢','slow','mini-btn'),button('＋ 加入生字卡',()=>saveSentence(n.better,n.zh),'mini-btn save-sentence wide'));item.append(row);box.append(item);}return box;}
function renderChat(){if(!chat){navigate('home');return;}const host=$('chat-body'),l=chat.lesson,cfg=A.loadConfig(localStorage);host.replaceChildren();$('chat-title').textContent=`Day ${chat.day} · ${l.zh}`;
 const sc=el('div',undefined,'lesson-card');sc.append(el('span','AI 角色扮演 · 選用','tag'),el('p',l.goal),el('p','試吓用：','fine'));const hints=el('ul',undefined,'chat-hints');for(const c of l.chunks){const li=el('li',c.en);li.lang='en';hints.append(li);}sc.append(hints);host.append(sc);
 if(!cfg){const p=el('div',undefined,'lesson-card warn');p.id='chat-nokey';p.append(el('h3','未設定 AI key'),el('p','呢個功能要用你自己嘅 API key（Groq 有免費額度）。Key 只會儲存喺呢部機。冇 key 都可以照常完成每日課堂同小測。'),button('去設定 →',()=>{navigate('settings');setTimeout(()=>$('ai-panel')?.scrollIntoView({block:'start'}),50);},'primary full'));host.append(p);return;}
 const log=el('div',undefined,'chat-log');log.id='chat-log';log.setAttribute('aria-live','polite');
 const lastAI=chat.msgs.map(m=>m.role).lastIndexOf('assistant');
 chat.msgs.forEach((m,idx)=>{if(m.role==='coach'){const box=coachBox(m);const prev=log.lastElementChild;if(prev&&prev.classList.contains('ai')&&prev.previousElementSibling?.classList.contains('me'))log.insertBefore(box,prev);else log.append(box);return;}
  const msg=el('div',undefined,'chat-msg '+(m.role==='user'?'me':'ai'));const t=el('p',m.content);t.lang='en';msg.append(t);
  if(m.role==='assistant'){const show=idx===lastAI||m.open;if(idx!==lastAI){msg.classList.add('tappable');msg.tabIndex=0;msg.setAttribute('role','button');msg.setAttribute('aria-expanded',String(!!m.open));msg.onclick=e=>{if(e.target.closest('button'))return;m.open=!m.open;renderChat();};}
   if(show){const row=el('div',undefined,'btn-row mini-row');row.append(playBtn(m.content,'🔊','normal','mini-btn'),playBtn(m.content,'🐢','slow','mini-btn'),button('＋ 卡',()=>saveSentence(m.content,''),'mini-btn save-sentence'));msg.append(row);}}
  log.append(msg);});
 if(chat.busy)log.append(el('div','…','chat-msg ai typing'));if(chat.error)log.append(el('p',chat.error,'chat-error'));host.append(log);
 const form=el('form',undefined,'chat-form');form.onsubmit=e=>{e.preventDefault();sendChat();};const ta=el('textarea');ta.id='chat-input';ta.rows=2;ta.maxLength=500;ta.lang='en';ta.placeholder='用英文回覆…（可以撳鍵盤上個咪講）';ta.setAttribute('enterkeyhint','send');ta.setAttribute('aria-label','你嘅回覆');ta.disabled=chat.busy;
 const row=el('div',undefined,'btn-row');if(window.SpeechRecognition||window.webkitSpeechRecognition){const hold=el('button','🎙 按住講','secondary hold-btn');hold.type='button';hold.id='hold-talk';hold.addEventListener('pointerdown',startHold);for(const ev of ['pointerup','pointerleave','pointercancel'])hold.addEventListener(ev,stopHold);hold.oncontextmenu=e=>e.preventDefault();row.append(hold);}
 const send=el('button','傳送','primary');send.type='submit';send.id='chat-send';send.disabled=chat.busy;row.append(send);form.append(ta,row);host.append(form);
 const end=button('完結 ＋ 教練筆記',()=>coachChat(),'secondary full');end.id='chat-coach';end.disabled=chat.busy||!chat.userTurns;host.append(end);
 host.append(el('p',`對話會傳送去 ${A.PROVIDERS[cfg.provider].label}，用量同收費由佢哋決定。唔好講真實密碼、PIN 或卡號。iPhone 網頁語音辨識有時唔穩，用鍵盤上個咪（系統聽寫）通常最穩陣。`,'fine'));
 log.lastElementChild?.scrollIntoView?.({block:'nearest'});}
async function sendChat(){const ta=$('chat-input');const text=(ta?.value||'').trim();if(!text||!chat||chat.busy)return;const cfg=A.loadConfig(localStorage);if(!cfg){renderChat();return;}stopHold();
 chat.msgs.push({role:'user',content:text.slice(0,500)});chat.userTurns++;chat.busy=true;chat.error='';renderChat();
 try{const reply=await A.complete(cfg,[{role:'system',content:A.rolePrompt(chat.lesson)},...A.history(chat.msgs)],{maxTokens:300});if(!chat)return;chat.msgs.push({role:'assistant',content:reply});chat.busy=false;renderChat();speakTTS(reply,'normal');if(chat.userTurns%3===0)await coachChat();}
 catch(e){if(!chat)return;chat.busy=false;chat.error=A.errorText(e);renderChat();}}
async function coachChat(){if(!chat||chat.busy||!chat.userTurns)return;const cfg=A.loadConfig(localStorage);if(!cfg)return;chat.busy=true;chat.error='';renderChat();
 try{const text=await A.complete(cfg,[{role:'system',content:A.coachPrompt(chat.lesson)},{role:'user',content:A.transcript(chat.msgs,chat.lesson.who)}],{maxTokens:500,temperature:0.3});if(!chat)return;chat.msgs.push({role:'coach',notes:A.parseCoach(text)});}
 catch(e){if(chat)chat.error=A.errorText(e);}finally{if(chat){chat.busy=false;renderChat();}}}
function startHold(e){e.preventDefault();if(holdRec)return;const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Engine){tell('呢部機唔支援網頁語音辨識，請用鍵盤上個咪。');return;}stopSpeech();
 try{const rec=new Engine(),ta=$('chat-input'),base=(ta.value||'').trim();rec.lang='en-US';rec.interimResults=true;rec.continuous=true;
  rec.onresult=ev=>{let t='';for(const x of ev.results)t+=x[0].transcript;ta.value=(base?base+' ':'')+t.trim();};
  rec.onerror=ev=>{if(!['aborted','no-speech'].includes(ev.error))tell('語音辨識用唔到（'+ev.error+'）。可以改用鍵盤上個咪或者打字。');};
  rec.onend=()=>{if(holdRec===rec)holdRec=null;const b=$('hold-talk');if(b)b.textContent='🎙 按住講';};holdRec=rec;rec.start();e.currentTarget.textContent='🎙 聽緊…放手停';}
 catch(err){holdRec=null;tell('語音辨識啟動唔到，可以改用鍵盤上個咪。');}}
function stopHold(){const r=holdRec;if(r){try{r.stop();}catch(e){}}}
function renderAISettings(){const cfg=A.loadConfig(localStorage);$('ai-provider').value=cfg?.provider||'groq';$('ai-key').value='';$('ai-key').placeholder=cfg?'已儲存（為安全唔顯示）':'貼上你嘅 API key';$('ai-model').value=cfg?.model||'';$('ai-model').placeholder='預設：'+A.PROVIDERS[$('ai-provider').value].model;$('ai-status').textContent=cfg?`已設定：${A.PROVIDERS[cfg.provider].label}`:'未設定（AI 對話係選用功能）';}
function setupAISettings(){$('ai-provider').onchange=()=>{$('ai-model').placeholder='預設：'+A.PROVIDERS[$('ai-provider').value].model;};
 $('ai-save').onclick=()=>{const old=A.loadConfig(localStorage),key=$('ai-key').value.trim()||(old&&old.provider===$('ai-provider').value?old.key:'');try{A.saveConfig(localStorage,{provider:$('ai-provider').value,key,model:$('ai-model').value});renderAISettings();tell('已儲存 AI 設定（只喺呢部機）。');}catch(e){$('ai-status').textContent=e.message;}};
 $('ai-clear').onclick=()=>{A.clearConfig(localStorage);renderAISettings();tell('已刪除 AI key。');};
 $('ai-test').onclick=async()=>{const cfg=A.loadConfig(localStorage);if(!cfg){$('ai-status').textContent='請先儲存 key。';return;}$('ai-test').disabled=true;$('ai-status').textContent='測試緊…';try{await A.complete(cfg,[{role:'user',content:'Reply with just: OK'}],{maxTokens:20,temperature:0});$('ai-status').textContent='✓ 連線成功：'+A.PROVIDERS[cfg.provider].label+' · '+A.modelOf(cfg);}catch(e){$('ai-status').textContent=A.errorText(e);}finally{$('ai-test').disabled=false;}};}
/* ===== v1.5: typed recall, dictation + connected speech, 3-round fluency, ear drill, plan/week ===== */
function recallCard(card,w,r){const isCourse=w.id.startsWith('c');card.append(el('p',w.meaning,'lesson-zh recall-prompt'));const hn=el('p',D.hint(w.word),'recall-hint');hn.lang='en';card.append(hn);
 if(!r.recall){const f=el('form',undefined,'recall-form');f.onsubmit=e=>{e.preventDefault();const v=$('recall-input').value;r.recall={typed:v,...D.recallCheck(w.word,v)};renderLesson();};
  const inp=el('input');inp.id='recall-input';inp.type='text';inp.lang='en';inp.autocomplete='off';inp.setAttribute('autocapitalize','none');inp.setAttribute('autocorrect','off');inp.spellcheck=false;inp.setAttribute('enterkeyhint','done');inp.setAttribute('aria-label','用英文打出嚟');inp.placeholder='用英文打出嚟…';
  const row=el('div',undefined,'btn-row');const chk=el('button','對答案','primary');chk.type='submit';chk.id='recall-check';row.append(chk,button('唔記得，睇答案',()=>{r.recall={typed:'',result:'skip',grade:'again'};renderLesson();},'secondary'));f.append(inp,row);card.append(f);setTimeout(()=>inp.focus({preventScroll:true}),0);return;}
 const rc=r.recall,ok=rc.result==='exact',close=rc.result==='close';
 card.append(el('p',ok?'✓ 完全啱！':close?'差少少 ✓ 照計記得（有啲難）':rc.result==='skip'?'冇問題，記住佢，等陣會再出。':'未啱，睇吓正確講法：','quiz-feedback '+(ok||close?'ok':'no')));
 const ans=el('p',w.word,'lesson-en strong');ans.lang='en';card.append(ans);if(rc.typed&&!ok){const y=el('p','你打：'+rc.typed,'fine');card.append(y);}
 const row=el('div',undefined,'btn-row');row.append(playBtn(w.word,'🔊'),playBtn(w.word,'🐢','slow'),button('🔤',()=>openSpell(w.word),'secondary icon-btn spell-open'));card.append(row);
 const g=el('div',undefined,'grade-row');const apply=grade=>{state.cards[w.id]=C.schedule(state.cards[w.id],grade);const d=C.dayKey();state.activity[d]=(state.activity[d]||0)+1;save();r.ri++;r.revealed=false;r.recall=null;renderLesson();};
 const nb=button('下一張 →',()=>apply(rc.grade),'primary');nb.id='recall-next';g.append(nb);if(!ok&&rc.result!=='skip')g.append(button('其實我識（記得）',()=>apply('good'),'secondary'));card.append(g);
 speakTTS(w.word,'normal');}
function dictationCard(host,r){const l=r.lesson,pick=D.dictationLine(l.dialogue);if(!pick)return;const card=el('div',undefined,'lesson-card dictation');card.id='dictation';
 card.append(el('h3','✍️ 聽寫一句（選做，約 1 分鐘）'),el('p','真人講快會連埋、吞音。聽一句（正常速度），打你聽到嘅字。','fine'));
 const row=el('div',undefined,'btn-row');row.append(button('▶ 播放',()=>speakTTS(pick.line.en,'normal'),'secondary'),button('🐢',()=>speakTTS(pick.line.en,'slow'),'secondary icon-btn'));card.append(row);
 if(!r.dict){const f=el('form',undefined,'recall-form');f.onsubmit=e=>{e.preventDefault();r.dict={typed:$('dict-input').value,...D.diffWords(pick.line.en,$('dict-input').value)};renderLesson();};const inp=el('input');inp.id='dict-input';inp.type='text';inp.lang='en';inp.autocomplete='off';inp.setAttribute('autocapitalize','none');inp.setAttribute('autocorrect','off');inp.spellcheck=false;inp.placeholder='打你聽到嘅…';inp.setAttribute('aria-label','聽寫');const b=el('button','對答案','primary');b.type='submit';b.id='dict-check';f.append(inp,b);card.append(f);}
 else{const d=r.dict,out=el('p',undefined,'dict-diff');out.lang='en';d.words.forEach((x,i)=>{if(i)out.append(' ');out.append(el('span',x.w,x.ok?'hit':'miss'));});card.append(el('p',`聽到 ${d.hit} / ${d.total} 個字${d.ratio>=.8?' 👍':''}`,'quiz-feedback '+(d.ratio>=.8?'ok':'no')),out,el('p','紅色係漏咗或者錯咗嘅字。對住下面「講快會變」再聽一次。','fine'));card.append(button('再試一次',()=>{r.dict=null;renderLesson();},'secondary'));}
 host.append(card);}
function csNotesCard(host,r){const seen=new Set(),items=[];for(const d of r.lesson.dialogue)for(const n of D.notes(d.en)){const k=n.phrase;if(seen.has(k))continue;seen.add(k);items.push({...n,line:d.en});}
 if(!items.length)return;const det=el('details',undefined,'lesson-card cs-notes');det.id='cs-notes';if(r.heard||r.dict)det.open=true;det.append(el('summary',`🔗 講快會變（${Math.min(items.length,6)} 個）`));const ul=el('ul',undefined,'cs-list');
 for(const n of items.slice(0,6)){const li=el('li');const top=el('div',undefined,'cs-top');const ph=el('span',n.phrase,'cs-phrase');ph.lang='en';const so=el('span','→ '+n.sound,'cs-sound');so.lang='en';top.append(ph,so,playBtn(n.phrase,'🔊','normal','mini-btn'));li.append(top,el('p',n.zh,'fine'));ul.append(li);}
 det.append(ul);host.append(det);}
const FLUENCY=[60,45,30];
function stopFluency(){if(fluencyTimer){clearInterval(fluencyTimer);fluencyTimer=null;}}
function fluencyCard(host,r){const l=r.lesson,f=r.flu||(r.flu={round:0,left:0,running:false});const card=el('div',undefined,'lesson-card fluency');card.id='fluency';
 card.append(el('h3','③ 講三次，一次快過一次（選做）'),el('p',`用今日啲句子，講你自己嘅版本：${l.goal}`,'fine'),el('p','同一段嘢講三次：60 → 45 → 30 秒。唔使完美，唔好停，講唔到就跳過。','fine'));
 const dots=el('div',undefined,'quiz-dots');FLUENCY.forEach((s,i)=>dots.append(el('span',`${s}s`,i<f.round?'right':i===f.round&&f.running?'now':'')));card.append(dots);
 if(f.round>=FLUENCY.length){card.append(el('p','講完三次 ✓ 第三次通常最順，因為你已經用熟啲句子。','quiz-feedback ok'));host.append(card);return;}
 const clock=el('p',f.running?`${f.left}`:`${FLUENCY[f.round]}`,'fluency-clock');clock.id='fluency-clock';clock.setAttribute('aria-live','off');card.append(clock);
 const b=button(f.running?'停':`開始第 ${f.round+1} 次（${FLUENCY[f.round]} 秒）`,()=>{if(f.running){stopFluency();f.running=false;f.round++;renderLesson();return;}f.running=true;f.left=FLUENCY[f.round];stopFluency();fluencyTimer=setInterval(()=>{if(lessonRun!==r||!f.running){stopFluency();return;}f.left--;const c=$('fluency-clock');if(c)c.textContent=String(f.left);if(f.left<=0){stopFluency();f.running=false;f.round++;renderLesson();}},1000);renderLesson();},f.running?'secondary full':'primary full');b.id='fluency-go';card.append(b);host.append(card);}
/* Ear drill: minimal pairs, rotating voices (HVPT-style). Optional, never a gate. */
function earVoices(){const v=voices(),pref=v.filter(x=>/^en-(CA|US)$/i.test(x.lang)),pool=(pref.length>=2?pref:v);const seen=new Set(),out=[];for(const x of pool){if(seen.has(x.name))continue;seen.add(x.name);out.push(x);if(out.length>=4)break;}return out;}
function openEar(){earRun={items:D.earRound(10),i:0,resp:[],vi:0};navigate('ear');renderEar();setTimeout(()=>playEar(),250);}
function playEar(slow){const r=earRun;if(!r||r.i>=r.items.length)return;const vs=earVoices(),v=vs.length?vs[(r.i)%vs.length]:null;speakSequence([{text:r.items[r.i].target,speed:slow?'slow':'normal',voice:v}]);}
function renderEar(){const r=earRun;if(!r){navigate('home');return;}const host=$('ear-body'),foot=$('ear-foot');host.replaceChildren();foot.replaceChildren();
 if(r.i>=r.items.length){const right=r.resp.filter(Boolean).length;host.append(el('h2',`${right} / ${r.items.length} 啱`),el('p',right>=8?'耳仔好醒 👍':'多練幾次就會聽到分別，研究顯示聽得清，講都會跟住準啲。','fine'));
  const bySet={};r.items.forEach((it,k)=>{const s=bySet[it.set]||(bySet[it.set]={n:0,ok:0});s.n++;if(r.resp[k])s.ok++;});const ul=el('ul',undefined,'quiz-summary');for(const [id,s] of Object.entries(bySet)){const ps=D.PAIRS.find(p=>p.id===id);ul.append(el('li',`${ps.zh}：${s.ok}/${s.n}${s.ok<s.n?' · '+ps.hint:''}`));}host.append(ul);
  const again=button('再練 10 題',openEar,'primary');again.id='ear-again';foot.append(button('返首頁',()=>{earRun=null;navigate('home');},'secondary'),again);foot.hidden=false;return;}
 const it=r.items[r.i],ps=D.PAIRS.find(p=>p.id===it.set),answered=r.resp.length>r.i;
 const dots=el('div',undefined,'quiz-dots');r.items.forEach((_,k)=>dots.append(el('span',String(k+1),k<r.resp.length?(r.resp[k]?'right':'wrong'):k===r.i?'now':'')));host.append(dots);
 host.append(el('p',ps.zh,'tag'),el('h2','你聽到邊個字？'));const row=el('div',undefined,'btn-row');const pb=button('🔊 再聽',()=>playEar(),'secondary');pb.id='ear-play';row.append(pb,button('🐢',()=>playEar(true),'secondary icon-btn'));host.append(row);
 const opts=el('div',undefined,'ear-options');it.options.forEach((w,k)=>{const b=el('button',w,'quiz-option ear-opt');b.type='button';b.lang='en';b.dataset.k=String(k);if(answered){b.disabled=true;if(k===it.answer)b.classList.add('is-answer');else if(r.pick===k)b.classList.add('is-wrong');}else b.onclick=()=>{r.pick=k;r.resp.push(k===it.answer);renderEar();};opts.append(b);});host.append(opts);
 if(answered){const ok=r.resp[r.i];host.append(el('p',ok?'✓ 啱':'✗ 係「'+it.target+'」',`quiz-feedback ${ok?'ok':'no'}`),el('p',ps.hint,'fine'));const cmp=el('div',undefined,'btn-row');it.options.forEach(w=>cmp.append(playBtn(w,'🔊 '+w,'normal','secondary')));host.append(cmp);
  const nx=button(r.i+1>=r.items.length?'睇結果 →':'下一題 →',()=>{r.i++;r.pick=null;if(r.i>=r.items.length){const today=C.dayKey();state.activity[today]=(state.activity[today]||0)+1;save();}renderEar();if(r.i<r.items.length)setTimeout(()=>playEar(),150);},'primary');nx.id='ear-next';foot.append(nx);}
 else foot.append(el('p','聽完揀一個','fine foot-hint'));foot.hidden=false;}
function leaveEar(){cancelSpeech();earRun=null;navigate('home');}
function nearestWord(sent,x,y){let best=null,bd=1e9;for(const w of sent.querySelectorAll('.w'))for(const rc of w.getClientRects()){const dx=Math.max(rc.left-x,0,x-rc.right),dy=Math.max(rc.top-y,0,y-rc.bottom),d=Math.hypot(dx,dy);if(d<bd){bd=d;best=w;}}return bd<=28?best:null;}
/* ===== v1.6: phonics breakdown for any word + 12-lesson phonics track ===== */
let pronMap=null,pronLoading=null,pronRev=null,spellState=null,phRun=null,blendToken=0;
function loadPron(){if(pronMap)return Promise.resolve(pronMap);if(!pronLoading)pronLoading=fetch('./data/pron.txt').then(r=>{if(!r.ok)throw Error('pron');return r.text();}).then(t=>{pronMap=S.parsePron(t);return pronMap;}).catch(e=>{pronLoading=null;throw e;});return pronLoading;}
/* Real word with exactly these sounds (stress ignored) → much more reliable for TTS than a made-up respelling. */
function syllableSay(s){if(!pronRev){pronRev=new Map();for(const [w,ph] of pronMap){if(w.length<2)continue;const k=ph.replace(/[012]/g,'');const old=pronRev.get(k);if(!old||w.length<old.length)pronRev.set(k,w);}}const k=s.ph.map(p=>p.p).join(' ');return pronRev.get(k)||s.cue||s.text;}
function spellWords(text){return [...new Set((String(text||'').match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g)||[]))];}
const STOP=new Set(['a','an','the','to','of','i','is','it','in','on','at','and','or','for','my','me','you','your','be','do']);
async function openSpell(text,pick){const words=spellWords(text);if(!words.length)return;const sel=pick&&words.includes(pick)?pick:(words.find(w=>!STOP.has(w.toLowerCase().split(/['’]/)[0])&&w.length>2)||words[0]);spellState={words,sel,detail:null};
 const d=$('spell-dialog');$('spell-content').replaceChildren(el('p','載入讀音字典…','fine'));if(!d.open)d.showModal();
 try{await loadPron();}catch(e){$('spell-content').replaceChildren(el('p','讀音字典載入唔到。開過一次有網嘅 app 之後就可以離線用。','chat-error'));return;}renderSpell();}
function closeSpell(){blendToken++;cancelSpeech();spellState=null;const d=$('spell-dialog');if(d.open)d.close();}
function analyzeWord(word){const base=word.split(/['’]/)[0],an=S.analyze(base,pronMap);if(an&&word!==base)an.contraction=word.slice(base.length);return an;}
function tilesFor(an,prefix,onTap){const box=el('div',undefined,'spell-tiles');box.lang='en';an.syllables.forEach((s,k)=>{const g=el('span',undefined,'spell-syl'+(s.stress===1?' strong':'')+(s.schwa?' weak':''));g.dataset.syllIndex=prefix+k;
  s.chunks.forEach(c=>{const ci=an.chunks.indexOf(c);const b=el('button',undefined,'spell-tile'+(c.ph.length?'':' silent')+(c.irregular||c.unk?' odd':'')+(c.rule&&!['silent','uncertain'].includes(c.rule)?' ruled':''));b.type='button';b.dataset.ci=String(ci);
   b.append(el('span',c.letters,'t-letters'),el('span',c.ph.length?'/'+S.ipaOf(c.ph)+'/':c.shared?'＝':'∅','t-ipa'));b.setAttribute('aria-label',`${c.letters}：${c.ph.length?'/'+S.ipaOf(c.ph)+'/':'唔發音'}`);if(onTap)b.onclick=()=>onTap(c,ci);g.append(b);});box.append(g);});return box;}
function sayChunk(c){if(!c.ph.length){speakTTS(spellState?.sel||c.letters,'slow');return;}if(c.ph.length===1){const s=S.SOUNDS[S.soundKey(c.ph[0])];if(s){speakSequence([{text:s[1],speed:'slow'}]);return;}}const lab=S.optionLabel(c.ph.map(p=>p.p).join(' '));speakSequence([{text:lab.anchor||c.letters,speed:'slow'}]);}
function chunkInfo(c){if(!c.ph.length)return {ipa:c.shared?'同前一個字母一齊讀':'唔發音',anchor:'',hint:c.shared?'雙寫字母只讀一次。':'呢個字母喺呢個字唔讀。'};if(c.ph.length===1){const s=S.SOUNDS[S.soundKey(c.ph[0])];return {ipa:'/'+s[0]+'/',anchor:s[1],hint:s[2]};}const parts=c.ph.map(p=>S.SOUNDS[S.soundKey(p)]);return {ipa:'/'+S.ipaOf(c.ph)+'/',anchor:S.optionLabel(c.ph.map(p=>p.p).join(' ')).anchor,hint:parts.map(x=>x[0]+'：'+x[2]).join('；')};}
/* Blend: tiles light up in order (visual), then each syllable slow, then the whole word slow → normal. */
async function blend(an,root,prefix){const my=++blendToken;const tiles=[...root.querySelectorAll('.spell-tile')];tiles.forEach(t=>t.classList.remove('lit'));
 for(const t of tiles){if(my!==blendToken)return;t.classList.add('lit');await new Promise(r=>setTimeout(r,320));}
 if(my!==blendToken)return;const steps=[];if(an.syllables.length>1)an.syllables.forEach((s,k)=>steps.push({text:syllableSay(s),speed:'slow',pause:180,index:prefix+k}));steps.push({text:an.word,speed:'slow',pause:350,index:prefix+'w'},{text:an.word,speed:'normal',index:prefix+'w'});
 await speakSequence(steps);if(my===blendToken)tiles.forEach(t=>t.classList.remove('lit'));}
function renderSpell(){const st=spellState;if(!st)return;const host=$('spell-content');host.replaceChildren();
 if(st.words.length>1){const chips=el('div',undefined,'spell-chips');for(const w of st.words){const b=button(w,()=>{st.sel=w;st.detail=null;renderSpell();},'chip'+(w===st.sel?' active':''));b.lang='en';b.setAttribute('aria-pressed',String(w===st.sel));chips.append(b);}host.append(chips);}
 const an=analyzeWord(st.sel);const head=el('div',undefined,'spell-head');const h=el('h2',st.sel);h.lang='en';h.dataset.syllIndex='spw';head.append(h);host.append(head);
 if(!an||an.source==='none'||!an.syllables.length){host.append(el('p','讀音字典未有呢個字（可能係人名、縮寫或者好少用嘅字），唔會亂估拆法。','fine'));const row=el('div',undefined,'btn-row');row.append(playBtn(st.sel,'🔊'),playBtn(st.sel,'🐢','slow'));host.append(row);return;}
 host.append(el('p',`/${an.ipa}/ · ${an.syllables.length} 個音節`+(an.variant?' · 用美式串法查讀音':''),'phonics-ipa'));
 if(an.irregular)host.append(el('p','⚠ 例外字：有部份唔跟一般規則，要直接記住佢點讀。','spell-flag'));if(an.uncertain)host.append(el('p','⚠ 有部份字母對唔到字典讀音（標咗橙色），請以成個字嘅讀音為準。','spell-flag'));
 if(an.contraction)host.append(el('p',`「${an.contraction}」係縮寫（例如 's = is／has，'m = am），讀得好輕。`,'fine'));
 host.append(el('p','撳任何一格聽個音（用一個例字示範），粗體係重音音節。','fine'));
 const tiles=tilesFor(an,'sp',(c,ci)=>{st.detail=ci;renderSpell();sayChunk(c);});host.append(tiles);
 if(st.detail!=null){const c=an.chunks[st.detail];if(c){tiles.querySelector(`[data-ci="${st.detail}"]`)?.classList.add('picked');const info=chunkInfo(c),box=el('div',undefined,'spell-detail');box.id='spell-detail';const t=el('strong',`${c.letters} → ${info.ipa}`);box.append(t);if(info.anchor){const a=el('p',`好似 ${info.anchor} 入面嘅音`,'fine');a.lang='en';box.append(a);}box.append(el('p',info.hint));const r=c.rule&&S.RULES[c.rule];if(r)box.append(el('p','規則：'+r[0]+' — '+r[1],'fine'));if(c.irregular)box.append(el('p','呢個讀法較少見（例外）。','spell-flag'));host.append(box);}}
 const ctr=el('div',undefined,'btn-row');const bl=button('▶ 拼埋一齊',()=>blend(an,tiles,'sp'),'primary');bl.id='spell-blend';ctr.append(bl,playBtn(st.sel,'🔊'),playBtn(st.sel,'🐢','slow'));host.append(ctr);
 const types=el('p',an.syllables.map(s=>`${s.text}：${S.TYPE_ZH[s.type]||s.type}${s.stress===1?'（重）':s.schwa?'（弱讀 ə）':''}`).join(' · '),'fine spell-types');types.lang='en';host.append(types);
 const rules=an.rules.filter(r=>S.RULES[r]);if(rules.length){const ul=el('ul',undefined,'spell-rules');ul.id='spell-rules';for(const r of rules){const li=el('li');li.append(el('strong',S.RULES[r][0]),el('span',' — '+S.RULES[r][1]));ul.append(li);}host.append(el('h3','用到嘅規則'),ul);}
 host.append(el('p','讀音：CMU Pronouncing Dictionary（美式，同加拿大好接近；有兩個讀法嘅只顯示一個）。單獨音素用例字示範，因為手機發音讀唔到單獨嘅音。','phonics-caution'));}
/* Phonics track */
function phProg(){return state.course.phonics||(state.course.phonics={});}
function openPhonics(id){const pick=id?S.TRACK.find(l=>l.id===id):S.phonicsNext(phProg(),C.dayKey())?.lesson||S.TRACK[0];phRun={lesson:pick,step:0,qi:0,resp:[],pick:null,done:false};loadPron().then(()=>{navigate('phonics');renderPhonicsLesson();}).catch(()=>tell('讀音字典載入唔到，請連網再試。','warn'));}
function leavePhonics(){blendToken++;cancelSpeech();phRun=null;navigate('home');}
const PH_STEPS=['規則','例字','拼讀','小測'];
function renderPhonicsLesson(){const r=phRun;if(!r){navigate('home');return;}const l=r.lesson,host=$('phonics-body'),foot=$('phonics-foot');host.replaceChildren();foot.replaceChildren();
 const idx=S.TRACK.indexOf(l);host.append(el('p',`自然拼讀 ${idx+1} / ${S.TRACK.length} · 約 2–3 分鐘 · 選做`,'eyebrow'));const h=el('h2',l.title);host.append(h);
 const bar=el('div',undefined,'lesson-steps ph-steps');PH_STEPS.forEach((_,k)=>bar.append(el('span',undefined,k<r.step||r.done?'done':k===r.step?'now':'')));host.append(bar);
 const next=(label,fn)=>{const b=button(label,fn,'primary');b.id='ph-next';foot.append(b);};
 if(r.done){phResult(host,foot);foot.hidden=false;return;}
 if(r.step===0){host.append(el('p',l.zh,'lesson-explain'));const grid=el('div',undefined,'ph-focus');const seen=new Set();
  for(const w of l.words){const an=S.analyze(w,pronMap);if(!an)continue;for(const c of an.chunks){if(!l.focus.includes(c.letters)||!c.ph.length)continue;const k=c.letters+':'+c.ph.map(p=>p.p).join(' ');if(seen.has(k))continue;seen.add(k);const info=chunkInfo(c);const b=el('button',undefined,'ph-sound');b.type='button';b.append(el('span',c.letters,'t-letters'),el('span',info.ipa,'t-ipa'),el('span','好似 '+w,'fine'));b.lang='en';b.onclick=()=>speakSequence([{text:w,speed:'slow'}]);grid.append(b);if(seen.size>=6)break;}if(seen.size>=6)break;}
  host.append(grid,el('p','撳每格聽例字。手機讀唔到單獨嘅音，所以用例字示範；留意個字入面嗰部份。','fine'));next('下一步 →',()=>{r.step=1;renderPhonicsLesson();});}
 else if(r.step===1){host.append(el('p','每個字已經拆好。撳 🔤 睇詳細，撳一格聽嗰個音。','fine'));for(const w of l.words){const an=S.analyze(w,pronMap);if(!an||!an.syllables.length)continue;const row=el('div',undefined,'ph-word');row.append(tilesFor(an,'pw'+w+'-',c=>sayChunk(c)));const btns=el('div',undefined,'btn-row');btns.append(playBtn(w,'🔊'),button('🔤',()=>openSpell(w),'secondary icon-btn'));btns.lastChild.setAttribute('aria-label','拆字：'+w);row.append(btns);host.append(row);}
  next('下一步 →',()=>{r.step=2;renderPhonicsLesson();});}
 else if(r.step===2){host.append(el('p','連住讀：先睇字母組逐個亮起，再聽音節，最後慢速同正常速讀成個字。','fine'));
  l.words.slice(0,3).forEach((w,k)=>{const an=S.analyze(w,pronMap);if(!an)return;const row=el('div',undefined,'ph-word');const word=el('strong',w,'ph-blend-word');word.lang='en';word.dataset.syllIndex='pb'+k+'w';const tiles=tilesFor(an,'pb'+k,c=>sayChunk(c));row.append(word,tiles);const b=button('▶ 拼埋一齊',()=>blend(an,tiles,'pb'+k),'secondary');b.className='secondary ph-blend';row.append(b);host.append(row);});
  if(l.pairs&&l.pairs.length){host.append(el('h3','對比聽'));const pr=el('div',undefined,'ph-pairs');for(const [a,b] of l.pairs){const row=el('div',undefined,'btn-row');row.append(playBtn(a,'🔊 '+a,'normal','secondary'),el('span','↔','fine'),playBtn(b,'🔊 '+b,'normal','secondary'));pr.append(row);}host.append(pr);}
  next('去小測 →',()=>{r.step=3;r.qi=0;r.resp=[];r.pick=null;renderPhonicsLesson();});}
 else phQuiz(host,foot,next);
 foot.hidden=false;}
function phItem(c){const an=S.analyze(c.word,pronMap);if(c.type==='stress'){const opts=an.syllables.map(s=>s.text);return {...c,an,labels:opts,answer:an.syllables.findIndex(s=>s.stress===1)};}
 const order=c._order||(c._order=K.shuffle([0,1,2],Math.random));const labels=order.map(k=>c.options[k]);return {...c,an,labels,answer:order.indexOf(0)};}
function phQuiz(host,foot,next){const r=phRun,l=r.lesson,c=phItem(l.check[r.qi]),answered=r.resp.length>r.qi;
 const dots=el('div',undefined,'quiz-dots');l.check.forEach((_,k)=>dots.append(el('span',String(k+1),k<r.resp.length?(r.resp[k]?'right':'wrong'):k===r.qi?'now':'')));host.append(dots);
 const q=el('div',undefined,'quiz-item');q.id='ph-item';
 if(c.type==='sound'){const p=el('p',undefined,'quiz-q');p.append('「');const w=el('span',undefined,'ph-qword');w.lang='en';const i=c.word.indexOf(c.letters);w.append(c.word.slice(0,i),el('mark',c.letters),c.word.slice(i+c.letters.length));p.append(w,`」入面嘅 ${c.letters} 讀咩音？`);q.append(p);}
 else if(c.type==='spell')q.append(el('p','聽個字，揀正確串法：','quiz-q'));else q.append(el('p',`「${c.word}」邊個音節讀最重？`,'quiz-q'));
 const pl=button('🔊 聽個字',()=>speakTTS(c.word,'normal'),'secondary');pl.id='ph-play';q.append(pl);
 const opts=el('div',undefined,'quiz-options');c.labels.forEach((lab,k)=>{let text=lab;if(c.type==='sound'){const o=S.optionLabel(lab);text=`/${o.ipa}/ 好似 ${o.anchor}`;}const b=el('button',text,'quiz-option ph-opt');b.type='button';b.lang='en';b.dataset.k=String(k);
  if(answered){b.disabled=true;if(k===c.answer)b.classList.add('is-answer');else if(r.pick===k)b.classList.add('is-wrong');}else b.onclick=()=>{r.pick=k;r.resp.push(k===c.answer);renderPhonicsLesson();};opts.append(b);});q.append(opts);
 if(answered){const ok=r.resp[r.qi];q.append(el('p',ok?'✓ 啱':'✗ 再睇吓：','quiz-feedback '+(ok?'ok':'no')));if(c.an&&c.an.syllables.length){q.append(tilesFor(c.an,'pq',ch=>sayChunk(ch)));}}
 host.append(q);
 if(answered)next(r.qi+1>=l.check.length?'睇結果 →':'下一題 →',()=>{r.qi++;r.pick=null;if(r.qi>=l.check.length){const sc=r.resp.filter(Boolean).length;state.course.phonics=S.phonicsRecord(phProg(),l.id,sc,l.check.length,C.dayKey());const d=C.dayKey();state.activity[d]=(state.activity[d]||0)+1;save();r.done=true;}renderPhonicsLesson();});
 else if(!foot.childElementCount)foot.append(el('p','揀一個答案','fine foot-hint'));
 if(c.type==='spell'&&!answered&&!r.autoplayed?.[r.qi]){(r.autoplayed||(r.autoplayed={}))[r.qi]=true;setTimeout(()=>speakTTS(c.word,'normal'),200);}}
function phResult(host,foot){const r=phRun,l=r.lesson,sc=r.resp.filter(Boolean).length,total=l.check.length;host.append(el('p',`${sc} / ${total} 啱`,'quiz-score'),el('p',sc>=3?'好嘢！呢課會喺 1、3、7、21 日後提你溫。':'冇問題，聽日會再提你溫呢課。拼讀唔擋你嘅每日課堂。','fine'));
 const list=el('details',undefined,'lesson-card ph-list');list.append(el('summary','所有拼讀課'));const ol=el('ol');const prog=phProg();for(const x of S.TRACK){const li=el('li');const b=button(`${prog[x.id]?'✓ ':''}${x.title}`,()=>openPhonics(x.id),'text-button');b.dataset.ph=x.id;li.append(b);ol.append(li);}list.append(ol);host.append(list);
 const nx=S.phonicsNext(prog,C.dayKey());foot.append(button('返首頁',leavePhonics,'secondary'));if(nx&&nx.lesson.id!==l.id&&!nx.review){const b=button(`下一課 →`,()=>openPhonics(nx.lesson.id),'primary');b.id='ph-nextlesson';foot.append(b);}}
window.__vocabDebug={lesson:()=>lessonRun,chat:()=>chat,reading:()=>readRun,ear:()=>earRun,phonics:()=>phRun,spell:()=>spellState,state:()=>state};

async function init(){network();window.addEventListener('online',network);window.addEventListener('offline',network);
 try{const response=await fetch('./data/words.json');if(!response.ok)throw Error('word bank');const data=await response.json();if(!Array.isArray(data)||!data.length)throw Error('empty bank');builtins=data.map(w=>C.cleanWord(w));}catch(e){tell('未能載入生字庫。第一次開需要網絡，請重新載入。',true);$('start-flash').disabled=true;$('start-spell').disabled=true;return;}
 try{const r=await fetch('./data/course.json');if(!r.ok)throw Error('course');const data=await r.json();if(!Array.isArray(data?.lessons)||!data.lessons.length)throw Error('empty course');course=data;courseWords=K.chunkWords(course).map(w=>C.cleanWord(w));}catch(e){course=null;courseWords=[];tell('未能載入課程，Flashcard 同字典照用得。第一次開需要網絡。',true);}
 try{const r=await fetch('./data/reading.json');if(r.ok){const d=await r.json();if(Array.isArray(d?.lessons))reading=d;}}catch(e){reading=null;}
 try{const raw=localStorage.getItem(STORE);if(raw)state=C.validateState(JSON.parse(raw),bank());}catch(e){tell('讀取本機進度有問題，今次由預設開始。原資料未即時覆寫；如有 JSON 備份可喺設定匯入。',true);}
 for(const cat of [...C.CATEGORIES,'自己收藏']){for(const id of ['category-filter','category-input']){const o=el('option',cat);o.value=cat;$(id).append(o);}}
 {const o=el('option','課程句子');o.value='課程句子';$('category-filter').append(o);}
 $('leave-lesson').onclick=()=>{lessonRun=null;navigate('home');};$('leave-reading').onclick=leaveReading;$('leave-ear').onclick=leaveEar;$('leave-phonics').onclick=leavePhonics;$('close-spell').onclick=closeSpell;$('spell-dialog').addEventListener('close',()=>{blendToken++;spellState=null;});$('spell-dialog').addEventListener('click',e=>{if(e.target===$('spell-dialog'))closeSpell();});$('save-plan').onclick=()=>{state.settings.plan=D.cleanPlan($('plan-cue').value);save();tell(state.settings.plan?'已記低你嘅計劃。':'已清除計劃。');};document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{$('plan-cue').value=b.dataset.plan;});$('leave-chat').onclick=leaveChat;setupAISettings();
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(b.dataset.tab==='add'&&tab!=='add')resetEditor();navigate(b.dataset.tab);});
 $('start-flash').onclick=()=>startReview('flash');$('start-spell').onclick=()=>startReview('spell');$('restart-review').onclick=()=>startReview(session?.mode||'flash');$('leave-review').onclick=()=>navigate('home');
 $('flashcard').onclick=reveal;$('flashcard').onkeydown=e=>{if(e.target!==$('flashcard'))return;if(['Enter',' '].includes(e.key)){e.preventDefault();reveal();}};
 for(const b of document.querySelectorAll('[data-grade]'))b.onclick=()=>{if(!revealed||graded||!current||session.practice)return;recordGrade(b.dataset.grade);session.index++;$('card-front').querySelector('.fine').hidden=false;renderCard();};
 $('spell-form').onsubmit=spellSubmit;$('next-spell').onclick=()=>{session.index++;renderCard();};$('speak').onclick=()=>speak(current,state.settings.speed);$('speak-slow').onclick=()=>speak(current,true);$('record').onclick=toggleRecord;$('generate-phonics').onclick=generateEditorPhonics;$('speed-select').onchange=()=>{state.settings.speed=$('speed-select').value;save();};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSpeech();stopRecognition();if(recorder?.state==='recording')recorder.stop();cancelSpeech();}else if(tab==='home')renderHome();});window.addEventListener('pagehide',cleanupAudio);
 for(const id of ['search','category-filter','source-filter'])$(id).addEventListener(id==='search'?'input':'change',()=>{visibleCount=60;renderLibrary();});$('load-more').onclick=()=>{visibleCount+=60;renderLibrary();};
 $('close-dialog').onclick=closeDialog;$('word-dialog').addEventListener('close',cleanupAudio);
 $('word-form').onsubmit=saveWord;$('cancel-edit').onclick=resetEditor;$('autofill').onclick=autofill;$('dict-form').onsubmit=lookupDict;$('dict-clear-recent').onclick=clearRecent;document.querySelectorAll('[data-dict-lang]').forEach(b=>b.onclick=()=>setDictLang(b.getAttribute('data-dict-lang')));markDictLang();
 $('save-settings').onclick=()=>{const value=Number($('daily-limit').value);if(!Number.isInteger(value)||value<1||value>50){tell('每日新字請填 1–50 之間嘅整數。');return;}state.settings.newPerDay=value;save();tell('已儲存每日新字上限。');};
 $('voice-select').onchange=()=>{state.settings.voice=$('voice-select').value;save();};$('test-voice').onclick=()=>speakTTS('Hello! A little practice every day goes a long way.',state.settings.speed);window.speechSynthesis?.addEventListener('voiceschanged',populateVoices);
 $('export').onclick=exportBackup;$('import-file').onchange=importBackup;$('check-update').onclick=()=>tell('呢個環境未啟用 Service Worker；部署到 HTTPS 後可以再試。');
 window.addEventListener('storage',e=>{if(e.key===STORE&&e.newValue){try{const newState=C.validateState(JSON.parse(e.newValue),bank());state=newState;navigate('home');tell('另一個視窗更新咗進度，已載入最新資料。');}catch(err){tell('另一個視窗嘅資料有問題，暫時保留今頁進度。');}}});
 navigate('home');populateVoices();await setupSW();window.vocabAppReady=true;document.dispatchEvent(new Event('vocab-ready'));
}
init().catch(e=>{console.error(e);tell('啟動未完成，請重新載入；如仍然有問題，先保留你嘅備份。',true);});
})();
