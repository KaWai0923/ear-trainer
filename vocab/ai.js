/* Optional AI role-play partner. Bring-your-own key (Groq or Gemini), stored only in this browser. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VocabAI=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const STORE='everyday-ai-v1';
const PROVIDERS={
 groq:{label:'Groq',url:'https://api.groq.com/openai/v1/chat/completions',model:'openai/gpt-oss-20b',keys:'https://console.groq.com/keys'},
 gemini:{label:'Google Gemini',url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',model:'gemini-2.5-flash-lite',keys:'https://aistudio.google.com/apikey'}};
class AIError extends Error{constructor(kind,message,status=0){super(message);this.kind=kind;this.status=status;}}
function loadConfig(storage){try{const c=JSON.parse(storage.getItem(STORE)||'null');if(c&&PROVIDERS[c.provider]&&typeof c.key==='string'&&c.key)return {provider:c.provider,key:c.key,model:typeof c.model==='string'?c.model.trim().slice(0,100):''};}catch(e){}return null;}
function saveConfig(storage,cfg){const provider=PROVIDERS[cfg.provider]?cfg.provider:'groq',key=String(cfg.key||'').trim(),model=String(cfg.model||'').trim().slice(0,100);
 if(key.length<10||key.length>300||/\s/.test(key))throw new AIError('config','API key 格式唔啱（太短、太長或者有空格）。');if(model&&!/^[\w./:-]+$/.test(model))throw new AIError('config','模型名稱只可以用英文、數字同 . / : - _');
 const out={provider,key,model};storage.setItem(STORE,JSON.stringify(out));return out;}
function clearConfig(storage){storage.removeItem(STORE);}
function modelOf(cfg){return cfg.model||PROVIDERS[cfg.provider].model;}
function rolePrompt(lesson){return `You are role-playing as ${lesson.role.ai} in Toronto, Canada. The learner is Ka Wai, a Cantonese speaker from Hong Kong at about CEFR A2 level. He can order food, but phone calls and small talk are hard for him. His goal: ${lesson.role.you}.
Rules:
- Stay in character the whole time. Speak natural, friendly Canadian English with simple words.
- Keep every reply short: 1-2 sentences, under 30 words. End with something he can answer, unless the conversation is finished.
- Move the conversation forward. Never ask again for something he already answered; if he gave the information, react to it and go to the next step. When the task is done, wrap up politely in one sentence.
- Do not correct his English during the role play. If you don't understand, ask naturally (for example "Sorry, did you mean...?").
- Where it fits, use phrases from today's lesson: ${lesson.chunks.map(c=>`"${c.en}"`).join(', ')}.
- Never ask for real passwords, PINs or full card numbers. Plain text only: no lists, no emojis, no stage directions.`;}
function coachPrompt(lesson){return `You are a kind English coach for Ka Wai, a Cantonese speaker from Hong Kong (about CEFR A2) living in Toronto. He just did a role play: ${lesson.role.you}.
Look only at Ka Wai's lines. Pick at most 2 of his sentences that could be more natural or more correct. For each, give:
- "you": his original sentence,
- "better": a short, natural Canadian English version,
- "zh": a short explanation in Traditional Chinese, written in Hong Kong Cantonese style, under 40 characters. If a word is a common pronunciation trap for Cantonese speakers (final consonants, th, v/w, l/n, r, consonant clusters), you may mention it.
Prefer errors that are typical for Cantonese speakers: missing -s/-ed, a/the, wrong tense, "I very like", "Although…but…", "There have…", missing subject or "it". Only point out what really matters for being understood.
If all his sentences were fine, give 1 useful alternative phrase for this situation instead (use "you": "").
Be encouraging. Respond ONLY with JSON in this exact shape: {"notes":[{"you":"...","better":"...","zh":"..."}]}`;}
function transcript(msgs,who='Them'){return msgs.filter(m=>m.role==='user'||m.role==='assistant').map(m=>`${m.role==='user'?'Ka Wai':who}: ${m.content}`).join('\n');}
function history(msgs,max=16){return msgs.filter(m=>m.role==='user'||m.role==='assistant').slice(-max).map(m=>({role:m.role,content:String(m.content).slice(0,1200)}));}
async function complete(cfg,messages,opts={}){
 if(!cfg||!PROVIDERS[cfg.provider]||!cfg.key)throw new AIError('nokey','未設定 AI key。');
 const f=opts.fetch||globalThis.fetch,p=PROVIDERS[cfg.provider],model=modelOf(cfg);
 const body={model,messages,temperature:opts.temperature??0.7,max_tokens:opts.maxTokens||400};
 if(cfg.provider==='groq'&&/gpt-oss/.test(model))body.reasoning_effort='low';
 let r;try{r=await f(p.url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.key},body:JSON.stringify(body),signal:opts.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});}
 catch(e){if(e&&e.name==='AbortError')throw new AIError('abort','已取消。');throw new AIError('network','連唔到 AI 服務（要網絡）。');}
 if(!r.ok){let msg='';try{const j=await r.json();msg=(Array.isArray(j)?j[0]:j)?.error?.message||'';}catch(e){}
  const kind=r.status===401||r.status===403?'auth':r.status===429?'limit':r.status===400||r.status===404?'request':'server';throw new AIError(kind,msg||('HTTP '+r.status),r.status);}
 const data=await r.json();const text=data?.choices?.[0]?.message?.content;if(typeof text!=='string'||!text.trim())throw new AIError('empty','AI 冇回覆內容，請再試。');
 return text.replace(/<think>[\s\S]*?<\/think>/g,'').trim();}
function errorText(e){const k=e&&e.kind;return k==='nokey'?'未設定 AI key，可以去「設定 → AI 對話練習」貼上。':k==='auth'?'API key 用唔到（可能貼錯或者已失效），請去設定檢查。':k==='limit'?'已到供應商嘅免費／用量上限，請等一陣或者聽日再試。':k==='network'?'連唔到 AI 服務，請檢查網絡。':k==='request'?'供應商唔接受呢個請求，可能模型名稱唔啱：'+(e.message||'').slice(0,120):k==='abort'?'已取消。':'AI 服務暫時有問題，請稍後再試。';}
/* Returns null when the reply is not usable JSON, so the UI never shows praise for a parse failure. */
function parseCoach(text){const s=String(text||'');const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)return null;
 try{const j=JSON.parse(s.slice(a,b+1));const list=Array.isArray(j.notes)?j.notes:[];return list.filter(n=>n&&typeof n.better==='string'&&n.better.trim()).slice(0,2).map(n=>({you:typeof n.you==='string'?n.you.trim().slice(0,300):'',better:n.better.trim().slice(0,200),zh:typeof n.zh==='string'?n.zh.trim().slice(0,200):''}));}catch(e){return null;}}
return {STORE,PROVIDERS,AIError,loadConfig,saveConfig,clearConfig,modelOf,rolePrompt,coachPrompt,transcript,history,complete,errorText,parseCoach};
});
