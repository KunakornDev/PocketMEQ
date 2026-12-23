// One interface over three voices: Claude's voice, the device's own Thai voice for viewers who are not offered it, or silent timing.
// speak(lines,{rate}) resolves when the lines end; events: state(name), line(id), position(id, ms, share of the line read, if known), kind(name).
const Voice=(()=>{
const on={state(){},line(){},position(){},sound(){},kind(){}},MS=88; // MS = spoken milliseconds per unit of wt(), a first guess
// rough speaking weight of a text: Thai vowel and tone marks take no time, digits and capitals take more
const wt=t=>{let n=0;for(const c of t)n+=/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(c)?.15:/[\u0E00-\u0E7F]/.test(c)?1:/[0-9]/.test(c)?3:/[A-Z]/.test(c)?1.9:/[a-z]/.test(c)?.8:.5;return n};
const S=self.speechSynthesis,U=self.SpeechSynthesisUtterance,now=()=>performance.now(),nap=ms=>new Promise(r=>setTimeout(r,ms));
let impl=null,kind='wait',why='',swap=null,done;const ready=new Promise(r=>done=r);
const set=(k,i,w='')=>{const was=kind;kind=k;impl=i;why=w;done();if(was!=='wait')on.kind(k)}; // kind() tells of later changes only, ready of the first
// ---------- silent: the arrow walks at reading speed ----------
const timer=()=>{let job=null,rate=1,tk=0;
 const end=why=>{const j=job;job=null;clearInterval(tk);on.state('idle');if(j)why?j.no({code:'stopped',reason:why}):j.ok()};
 const next=()=>{const j=job,l=j&&j.L[j.i++];if(!j)return;if(!l)return end();j.ms=0;j.id=l.id;j.need=Math.max(900,wt(l.text)*MS);on.line(l.id);on.state(j.held?'paused':'speaking')};
 return{speak(L,o){if(job)end('replaced');rate=o.rate||1;return new Promise((ok,no)=>{const j=job={L,i:0,ok,no};tk=setInterval(()=>{if(j.held||job!==j)return;j.ms+=100*rate;on.position(j.id,j.ms/rate,Math.min(1,j.ms/j.need));if(j.ms>=j.need)next()},100);next()})},
  pause(){if(job){job.held=true;on.state('paused')}},resume(){if(job){job.held=false;on.state('speaking')}},stop(){if(job)end('stopped')},setRate(r){rate=r}}};
// ---------- the device's Thai voice ----------
const all=()=>{try{return S?[...S.getVoices()]:[]}catch(e){return[]}},isThai=v=>/^th([-_]|$)/i.test(v.lang||''),good=v=>/natural|neural|premium|enhanced|siri/i.test(v.name)?1:0;
const thai=()=>all().filter(isThai).sort((a,b)=>good(b)-good(a))[0]||null;
// Long texts are cut off by some browsers and a paused one cannot be resumed on Android, so a paragraph is read in short pieces, broken between Thai words.
const cut=t=>{const T=t.match(/\S+\s*/g)||[],C=[];let b='',at=0;
 const put=()=>{if(b.trim()){const w=wt(b);C.push({t:b.trim(),w,at});at+=w}b=''};
 T.forEach((w,i)=>{b+=w;const n=T[i+1];if(n&&(b.length>75&&/[\u0E00-\u0E7F]\s*$/.test(b)&&/^[\u0E00-\u0E7F]/.test(n)||b.length>170))put()});put();C.w=at||1;return C};
const device=()=>{let job=null,rate=1,per=MS,tk=0,voice=null,empty=0;
 const quiet=()=>{try{S.cancel()}catch(e){}};
 const end=(code,reason)=>{const j=job;if(!j)return;job=null;clearInterval(tk);clearTimeout(j.t);quiet();if(code==='novoice')set('silent',timer(),'novoice');on.state('idle');code?j.no({code,reason}):j.ok()};
 const later=(f,ms)=>{const j=job;clearTimeout(j.t);j.t=setTimeout(()=>job===j&&!j.held&&f(),ms)};
 const next=()=>{const j=job,l=j.L[j.i++];if(!l)return end();j.id=l.id;j.C=cut(l.text);j.k=0;j.heard=0;j.tries=0;voice=thai()||voice;
  const go=()=>{on.line(l.id);on.state('speaking');talk()};j.go=go;j.i>1&&l.gapBeforeMs?later(go,l.gapBeforeMs/rate):go()};
 const talk=()=>{const j=job,c=j.C[j.k];j.go=talk;if(!c)return next();const u=j.u=new U(c.t),n=++j.n,mine=()=>job===j&&j.n===n&&!j.held; // j.u keeps the utterance alive: a collected one never reports its end
  u.lang='th-TH';if(voice)u.voice=voice;u.rate=rate;j.live=false;j.from=now();j.gone=0;
  u.onstart=()=>{if(mine()&&!j.live){j.live=true;j.from=now()}};u.onend=()=>mine()&&over();
  u.onerror=e=>{if(!mine())return;const x=e.error;if(x==='not-allowed')end('no_gesture');else if(x==='interrupted'||x==='canceled')hold();else again()};
  try{if(S.paused)S.resume();S.speak(u)}catch(e){again()}};
 const again=()=>{const j=job;j.n++;quiet();++j.tries>2?end('novoice'):later(talk,250)};
 const over=()=>{const j=job,c=j.C[j.k],ms=now()-j.from,want=c.w*per/rate;j.n++;
  if(want>1200&&ms<want*.12){if(++empty>2)return end('novoice')}else{empty=0;j.tries=0;if(j.live&&c.w>25)per=Math.min(220,Math.max(40,per*.6+ms*rate/c.w*.4))}
  j.heard+=ms;j.k++;j.go=talk;talk()};
 const hold=()=>{const j=job;if(!j||j.held)return;j.held=true;j.n++;clearTimeout(j.t);quiet();on.state('paused')};
 const beat=()=>{const j=job;if(!j||j.held||!j.C[j.k]||!j.u||j.go!==talk)return;const c=j.C[j.k],ms=now()-j.from,want=c.w*per/rate;
  if(!j.live){if(S.speaking&&ms>1500){j.live=true;j.from=now()}else if(ms>5000)again();return}
  if(!S.speaking&&!S.pending){if(++j.gone>8)return over()}else j.gone=0;
  if(ms>want*3+8000){quiet();return over()}
  on.position(j.id,j.heard+ms,(c.at+c.w*Math.min(1,ms/want))/j.C.w)};
 return{speak(L,o){const busy=!!job;if(busy)end('stopped','replaced');rate=o.rate||1;return new Promise((ok,no)=>{job={L,i:0,n:0,k:0,C:[],ok,no,held:false};tk=setInterval(beat,100);on.state('speaking');busy?later(next,80):next()})},
  pause:hold,resume(){const j=job;if(j?.held){j.held=false;on.state('speaking');later(j.go||next,60)}},stop(){end('stopped','stopped')},
  setRate(r){rate=r;const j=job;if(j&&!j.held&&j.u&&j.go===talk){j.n++;quiet();later(talk,80)}}}};
// Phones let a page speak only from a tap, and a chapter may still be loading then: the first tap opens the device's voice with an empty phrase.
let primed=false;const prime=()=>{if(primed||!S||!U||kind!=='wait'&&kind!=='device')return;primed=true;try{const u=new U(' ');u.lang='th-TH';u.volume=0;S.speak(u)}catch(e){}};
addEventListener('click',prime,true);addEventListener('keydown',prime,true);
const own=async()=>{if(!S||!U)return set('silent',timer(),'novoice');
 S.addEventListener?.('voiceschanged',()=>{if(kind==='silent'&&why==='novoice'&&!on.busy?.()&&thai())set('device',device())});
 for(let i=0;i<20&&!thai();i++)await nap(100);
 if(kind==='claude')return;set(...(thai()||!all().length?['device',device()]:['silent',timer(),'novoice']))};
// ---------- Claude's voice ----------
const claudeVoice=t=>{t.onState(e=>impl?.raw===t&&on.state(e.state==='starting'?'speaking':e.state));t.onLine(e=>on.line(e.id));t.onPosition?.(e=>on.position(e.id,e.ms));
 const q=p=>p?.catch?.(()=>{});return{speak:(L,o)=>t.speak(L.map(l=>({...l,text:l.text.slice(0,1990),language:'th'})),o),pause:()=>q(t.pause()),resume:()=>q(t.resume()),stop:()=>q(t.stop()),setRate:r=>q(t.setRate?.(r)),raw:t}};
(async()=>{if(self.claude?.use){let t;const ask=claude.use('tts').catch(()=>null);t=await Promise.race([ask,nap(5000)]);if(t)return set('claude',claudeVoice(t));
  if(t===undefined)ask.then(t=>{if(t){swap=claudeVoice(t);if(!on.busy?.())turn()}})}
 own()})();
const turn=()=>{if(swap){const s=swap;swap=null;if(why!=='off')set('claude',s)}};
return{on,ready,MS,wt,get kind(){return kind},get why(){return why},off(){impl?.stop();set('silent',timer(),'off')},speak:(L,o)=>{turn();return impl.speak(L,o)},pause:()=>impl?.pause(),resume:()=>impl?.resume(),stop:()=>impl?.stop(),setRate:r=>impl?.setRate(r),
 async button(slot){const t=impl?.raw;if(!t?.soundButton)return false;try{const own=!!(await t.soundButton(slot,{tone:'dark'}));if(own)t.onSound?.(e=>on.sound(e.on));return own}catch(e){return false}}}})();
