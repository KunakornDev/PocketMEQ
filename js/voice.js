// One interface over three voices: Claude's voice, the device's own Thai voice for viewers who are not offered it, or silent timing.
// speak(lines,{rate}) resolves when the lines end; events: state(name), line(id), position(id, ms, share of the line read, if known), kind(name).
const Voice=(()=>{
const on={state(){},line(){},position(){},sound(){},kind(){}},MS=88; // MS = spoken milliseconds per unit of wt(), a first guess
const wt=DeviceVoice.wt; // rough speaking weight of a text
const nap=ms=>new Promise(r=>setTimeout(r,ms));
let impl=null,kind='wait',why='',swap=null,done;const ready=new Promise(r=>done=r);
const set=(k,i,w='')=>{const was=kind;kind=k;impl=i;why=w;done();if(was!=='wait')on.kind(k)}; // kind() tells of later changes only, ready of the first
// ---------- silent: the arrow walks at reading speed ----------
const timer=()=>{let job=null,rate=1,tk=0;
 const end=why=>{const j=job;job=null;clearInterval(tk);on.state('idle');if(j)why?j.no({code:'stopped',reason:why}):j.ok()};
 const next=()=>{const j=job,l=j&&j.L[j.i++];if(!j)return;if(!l)return end();j.ms=0;j.id=l.id;j.need=Math.max(900,wt(l.text)*MS);on.line(l.id);on.state(j.held?'paused':'speaking')};
 return{speak(L,o){if(job)end('replaced');rate=o.rate||1;return new Promise((ok,no)=>{const j=job={L,i:0,ok,no};tk=setInterval(()=>{if(j.held||job!==j)return;j.ms+=100*rate;on.position(j.id,j.ms/rate,Math.min(1,j.ms/j.need));if(j.ms>=j.need)next()},100);next()})},
  pause(){if(job){job.held=true;on.state('paused')}},resume(){if(job){job.held=false;on.state('speaking')}},stop(){if(job)end('stopped')},setRate(r){rate=r}}};
// ---------- the device's Thai voice: js/device-voice.js ----------
const dev=DeviceVoice.can?DeviceVoice.make({state:n=>on.state(n),line:id=>on.line(id),position:(...a)=>on.position(...a)}):null;
const local=()=>DeviceVoice.usable('th')?set('device',dev):set('silent',timer(),'novoice');
const own=async()=>{await DeviceVoice.listed('th');if(kind!=='claude')local()};
// voices that arrive late, a sound test that worked, or a device that stays silent
DeviceVoice.watch(()=>{if(on.busy?.())return;if(kind==='silent'&&why==='novoice'&&DeviceVoice.usable('th')||kind==='device'&&!DeviceVoice.usable('th'))local()});
// ---------- Claude's voice ----------
const claudeVoice=t=>{t.onState(e=>impl?.raw===t&&on.state(e.state==='starting'?'speaking':e.state));t.onLine(e=>on.line(e.id));t.onPosition?.(e=>on.position(e.id,e.ms));
 const q=p=>p?.catch?.(()=>{});return{speak:(L,o)=>t.speak(L.map(l=>({...l,text:l.text.slice(0,1990),language:'th'})),o),pause:()=>q(t.pause()),resume:()=>q(t.resume()),stop:()=>q(t.stop()),setRate:r=>q(t.setRate?.(r)),raw:t}};
(async()=>{if(self.claude?.use){let t;const ask=claude.use('tts').catch(()=>null);t=await Promise.race([ask,nap(5000)]);if(t)return set('claude',claudeVoice(t));
  if(t===undefined)ask.then(t=>{if(t){swap=claudeVoice(t);if(!on.busy?.())turn()}})}
 own()})();
const turn=()=>{if(swap){const s=swap;swap=null;if(why!=='off')set('claude',s)}};
return{on,ready,MS,wt,get kind(){return kind},get why(){return why},off(){impl?.stop();set('silent',timer(),'off')},speak:(L,o)=>{turn();return impl.speak(L,o)},pause:()=>impl?.pause(),resume:()=>impl?.resume(),stop:()=>impl?.stop(),setRate:r=>impl?.setRate(r),
 async button(slot){const t=impl?.raw;if(!t?.soundButton)return false;try{const own=!!(await t.soundButton(slot,{tone:'dark'}));if(own)t.onSound?.(e=>on.sound(e.on));return own}catch(e){return false}}}})();
