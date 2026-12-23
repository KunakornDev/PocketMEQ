// Book.list(chapters) comes from chapters/list.js; Book.add(id, content) comes from each chapter's own file, loaded when it is opened.
const Book={parts:[],chapters:[],data:{},list(p){this.parts=p;this.chapters=p.flatMap(x=>x.chapters).filter(c=>c.sections);App.start()},add(id,d){this.data[id]=d}};
const App=(()=>{
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
// wards: the word students use, the full name, what one entry is called
const WARD={ob:['obgyn','Obstetrics and gynecology','โรค'],sx:['sx','Surgery, ENT, eye','โรค'],med:['med','Internal medicine, psych, derm','โรค'],ped:['ped','Pediatrics','โรค'],ort:['ortho','Orthopedics','โรค'],ebm:['ebm','Evidence-based medicine, ethics','หัวข้อ']};
const SHORT={why:'เข้าใจโรค',dx:'Dx',hx:'Hx และ PE',ix:'Ix',mx:'Mx',adv:'คำแนะนำ',q:'ทบทวน'},SIZE=[1,1.12,1.25],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,KEY='pocketmeq:v1';
const ICON={play:'<path d="M8 5l11 7-11 7z"/>',pause:'<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>'},tick='<span class="dot"><svg viewBox="0 0 24 24"><path d="M5 13l4 4 10-10"/></svg></span>';
let mem={done:{},last:'',at:0,rate:1,fs:0,fold:false};try{mem={...mem,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
// a saved value of the wrong shape (an old version, an interrupted save) goes back to its default, so it can never stop a page from opening
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),tidy=()=>{for(const k of['done','xs'])if(!obj(mem[k]))mem[k]={};if(typeof mem.last!=='string')mem.last='';if(!(mem.at>=0))mem.at=0;if(![.8,1,1.2,1.4].includes(mem.rate))mem.rate=1;if(![0,1,2].includes(mem.fs))mem.fs=0;
 if(!obj(mem.xo))delete mem.xo;const x=mem.x;if(!(obj(x)&&Array.isArray(x.ids)&&Array.isArray(x.c)&&x.ids.length===5&&x.c.length===5&&x.c.every(s=>obj(s)&&obj(s.a)&&obj(s.k)&&s.p>=0&&s.r>=0&&s.t>=0)))delete mem.x};tidy();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}};
let hurry=false,SG=[],route='',ch=null,sec=null,P=[],cur=-1,run=0,state='idle',own=false,sound=true,rate=mem.rate||1,mpc=Voice.MS/rate,heard=0,sub=0,tm=[],query='',spoke=false;
// the site open in two tabs: take over what the other tab saved, so that neither wipes the other's progress. A case being answered here keeps its own answers
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;const x=mem.x;try{Object.assign(mem,JSON.parse(e.newValue))}catch(e){return}if(/^exam-/.test(route)&&x)mem.x=x;tidy()});
// ---------- routes: #exam and its pages (js/exam.js), #home, #ob (a ward), #d1-1 (a disease), #d1-1-mx (one part of it) ----------
const secs=c=>c.sections,key=(c,s)=>`${c.id}-${s[0]}`,isDone=k=>!!mem.done[k];
const find=r=>{const i=r.lastIndexOf('-'),a=Book.chapters.some(c=>c.id===r)?r:r.slice(0,i),b=a===r?'':r.slice(i+1),c=Book.chapters.find(c=>c.id===a);if(!c)return null;return{c,s:secs(c).find(s=>s[0]===b)||secs(c)[0]}};
const near=d=>{const L=Book.chapters.flatMap(c=>secs(c).map(s=>({c,s}))),i=L.findIndex(x=>x.c===ch&&x.s===sec);return L[i+d]};
// r = the address asked for, k = the page it stands for. An address already in the bar is corrected in place, so the back button never returns to it
const addr=(r,k)=>{const h=location.hash.slice(1);if(h===k)return;if(h===r||!h)try{history.replaceState(null,'','#'+k);return}catch(e){}location.hash=k};
async function go(r,o={}){
 r=r||'home';document.querySelectorAll('dialog[open]').forEach(d=>d.close());const x=/^exam/.test(r),f=!x&&find(r),w=!f&&Object.hasOwn(WARD,r)?r:'';route=x?r:f?key(f.c,f.s):w||'home';addr(r,route);
 root.dataset.w=f?f.c.ward:w||'home';root.dataset.v=f?'topic':w?'ward':'home';if(f||w)tocW=root.dataset.w;
 halt();P=[];SG=[];cur=-1;hurry=false;Test.stop();toc(false);if(x){ch=sec=null;$('#bar').hidden=true;drawToc();await Test.view(r,()=>route===r);return}
 if(!f){ch=sec=null;w?ward(w):home();return}
 ch=f.c;sec=f.s;if(!Book.data[ch.id]){$('#main').innerHTML='<p class="msg">กำลังเปิดบทเรียน</p>';try{await load(ch)}catch(e){hurry=false;if(route===key(f.c,f.s)){$('#bar').hidden=true;$('#main').innerHTML='<p class="msg">เปิดบทนี้ไม่ได้ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง<button type="button">ลองอีกครั้ง</button></p>';$('.msg button').onclick=()=>go(route,o)}return}if(route!==key(f.c,f.s))return}
 topic(o);
}
const load=c=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=c.file;s.onload=()=>Book.data[c.id]?ok():no();s.onerror=no;document.body.append(s)});
addEventListener('hashchange',()=>{const r=location.hash.slice(1)||'home';if(r!==route)go(r)});
// ---------- contents ----------
const items=(c,q)=>secs(c).filter(s=>!q||s[1].toLowerCase().includes(q)||c.title.toLowerCase().includes(q)).map(s=>{const k=key(c,s);return`<li><a href="#${k}" class="${isDone(k)?'done':''}" ${k===route?'aria-current="page"':''}>${tick}<span>${esc(s[1])}</span></a></li>`}).join('');
const pct=c=>Math.round(secs(c).filter(s=>isDone(key(c,s))).length/secs(c).length*100);
let tocW='ob';
const drawToc=()=>{const t=$('#toc'),p=Book.parts.find(p=>p.id===tocW);t.dataset.w=tocW;t.innerHTML=`<div class="wsel" role="group" aria-label="เลือกวอร์ด">${Book.parts.map(p=>`<button data-w="${p.id}" aria-pressed="${p.id===tocW}">${WARD[p.id][0]}</button>`).join('')}</div>`+p.chapters.map(c=>`<details ${c===ch?'open':''}><summary>${c.no} ${esc(c.title)}</summary><ol class="secs">${items(c)}</ol></details>`).join('')+'<a class="allch" href="#exam">สุ่มข้อสอบ 5 ข้อ</a><a class="allch" href="#home">หน้าแรก</a>';
 $$('.wsel button',t).forEach(b=>b.onclick=()=>{tocW=b.dataset.w;drawToc();t.scrollTop=0;$(`.wsel [data-w=${tocW}]`).focus()});const a=t.querySelector('[aria-current]');if(a)t.scrollTop=Math.max(0,a.getBoundingClientRect().top-t.getBoundingClientRect().top+t.scrollTop-t.clientHeight*.4)};
const toc=o=>{const t=$('#toc'),was=t.classList.contains('open');t.classList.toggle('open',o);$('#veil').hidden=!o;$('#menu').setAttribute('aria-expanded',o);if(o)(t.querySelector('[aria-current]')||t.querySelector('summary'))?.focus();else if(was)$('#menu').focus()};
$('#menu').onclick=()=>toc(!$('#toc').classList.contains('open'));$('#veil').onclick=()=>toc(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#toc').classList.contains('open')){e.preventDefault();toc(false)}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();go(a.getAttribute('href').slice(1),{play:a.dataset.play!=null})});
// ---------- home and ward pages ----------
const mins=c=>Math.max(1,Math.round(c.sec/60)),PLAY=`<svg viewBox="0 0 24 24">${ICON.play}</svg>`;
const row=(c,q)=>{const li=items(c,q),p=pct(c);if(q&&!li)return'';return`<details class="chap" data-w="${c.ward}" ${q?'open':''}><summary><span class="face">${Draw.icon(c.pic)}</span><span><b>${esc(c.title)}</b><small>${c.x?`<span class="${c.x>3?'hot':''}">ออกสอบ ${c.x} ครั้ง</span>`:''}<span>${mins(c)} นาที</span>${p?`<span class="pct" role="img" aria-label="เรียนแล้ว ${p}%"><i style="width:${p}%"></i></span>`:''}</small></span></summary><ol class="secs">${li}</ol></details>`};
const GRP=[['ออกบ่อย 4 ครั้งขึ้นไป',c=>c.x>3],['ออก 2 ถึง 3 ครั้ง',c=>c.x>1&&c.x<4],['ออกครั้งเดียว',c=>c.x===1],['ความรู้เพิ่มเติม',c=>!c.x]];
const groups=L=>{const g=GRP.map(([t,f])=>[t,L.filter(f)]).filter(x=>x[1].length);return g.map(([t,l])=>(g.length>1?`<h3 class="grp">${t}</h3>`:'')+l.map(c=>row(c)).join('')).join('')};
const hits=(L,q)=>L.map(c=>row(c,q)).join('')||'<p class="msg">ไม่เจอคำนี้ ลองพิมพ์ชื่ออังกฤษหรือคำที่สั้นลง</p>';
const NOTE='<p class="note" id="note" hidden>แอปหรือเครื่องนี้ไม่มีเสียงไทย ให้เปิดลิงก์นี้ใน Safari (iPhone, iPad), Chrome (Android) หรือ Edge (Windows)</p>';
const finder=(L,all)=>{const i=$('.find'),show=()=>{$('#chaps').innerHTML=query?hits(L,query):all()};i.value=query;i.oninput=()=>{query=i.value.trim().toLowerCase();show()};show()};
const hours=L=>(L.reduce((a,c)=>a+c.sec,0)/3600).toFixed(1),share=L=>{const a=L.flatMap(c=>secs(c).map(s=>key(c,s)));return a.filter(isDone).length/a.length*100};
const shell=(t,where)=>{document.title=t;$('#bar').hidden=true;$('#aa').hidden=true;$('#where').hidden=!where;note();drawToc();scrollTo(0,0)};
// the whole book as one PDF, kept in files/. To change the file, replace it there and edit the size here
const BOOK=`<a class="dl" href="files/MEQ_Master_Review_NL3.pdf" download="MEQ_Master_Review_NL3.pdf"><svg class="bk" viewBox="0 0 60 76" aria-hidden="true"><rect x="9" y="6" width="47" height="66" rx="4" fill="#fff"/><path d="M9 68.5h45M9 65.5h45" stroke="#d9cdd2"/><rect x="5" y="3" width="49" height="62" rx="4" fill="#3a2b33"/><path d="M5 7a4 4 0 0 1 4-4h1.5v62H9a4 4 0 0 1-4-4z" fill="#1f151a"/><text x="15" y="23" font-size="16" fill="#ffe08a">MEQ</text><rect x="15" y="31" width="15" height="8.5" rx="2" fill="#f9b8cb"/><rect x="32" y="31" width="15" height="8.5" rx="2" fill="#8ed6c8"/><rect x="15" y="42" width="15" height="8.5" rx="2" fill="#a9c6fa"/><rect x="32" y="42" width="15" height="8.5" rx="2" fill="#ffd24a"/><rect x="15" y="53" width="15" height="8.5" rx="2" fill="#c8b6f5"/><rect x="32" y="53" width="15" height="8.5" rx="2" fill="#c4d3d9"/></svg><span><b>ดาวน์โหลด <span>MEQ Master Review</span></b><small>PDF 155 หน้า, 9&nbsp;MB</small></span><i aria-hidden="true"><svg viewBox="0 0 24 24"><g><path d="M12 3.5v11.5M7 10.2l5 5 5-5"/></g><path d="M4.5 20.2h15"/></svg></i></a>`;
function home(){
 const f=mem.last&&find(mem.last),c0=Book.chapters[0],N=Book.parts.reduce((a,p)=>a+p.n,0);query='';
 $('#main').innerHTML=`<section class="ask wrap"><h1>Pocket MEQ</h1><p>เสียงสอนทีละโรค ${N} โรคและหัวข้อ ราว ${hours(Book.chapters)} ชั่วโมง เลือกวอร์ดแล้วกดเล่นได้เลย</p><a class="go" data-play data-w="${f?f.c.ward:'home'}" href="#${f?mem.last:key(c0,secs(c0)[0])}">${PLAY}<span>${f?`ฟังต่อ ${esc(f.c.title)}`:'เริ่มโรคแรก'}</span></a>${BOOK}</section>
 ${Test.card()}
 <nav class="doors" aria-label="เลือกวอร์ด">${Book.parts.map(p=>`<a class="door" data-w="${p.id}" href="#${p.id}"><h2>${WARD[p.id][0]}</h2><small>${p.n} ${WARD[p.id][2]}, ${hours(p.chapters)} ชม.</small>${Draw.scene(p.id)}<i style="width:${share(p.chapters)}%"></i></a>`).join('')}</nav>
 <section class="list wrap">${NOTE}<input type="search" class="find" id="find" placeholder="ค้นหาโรค เช่น ectopic, DKA" aria-label="ค้นหาโรคทุกวอร์ด"><div id="chaps"></div></section>`;
 finder(Book.chapters,()=>'');shell('Pocket MEQ',false);
}
function ward(w){
 const p=Book.parts.find(p=>p.id===w),L=p.chapters,f=mem.last&&find(mem.last),mine=f&&f.c.ward===w,done=L.filter(c=>pct(c)===100).length;query='';
 $('#main').innerHTML=`<nav class="wnav" aria-label="เปลี่ยนวอร์ด">${Book.parts.map(q=>`<a data-w="${q.id}" href="#${q.id}" ${q===p?'aria-current="page"':''}>${WARD[q.id][0]}</a>`).join('')}</nav>
 <section class="ward"><div><div class="t"><h1>${WARD[w][0]}</h1><p>${WARD[w][1]}</p><p>${p.n} ${WARD[w][2]} ราว ${hours(L)} ชั่วโมง${done?` เรียนจบแล้ว ${done} จาก ${L.length} บท`:''}</p><a class="go" data-play href="#${mine?mem.last:key(L[0],secs(L[0])[0])}">${PLAY}<span>${mine?`ฟังต่อ ${esc(f.c.title)}`:`เริ่มฟัง ${esc(L[0].title)}`}</span></a></div>${Draw.scene(w,'sc')}</div></section>
 <section class="list wrap">${NOTE}<input type="search" class="find" id="find" placeholder="ค้นหาใน ${WARD[w][0]}" aria-label="ค้นหาใน ${WARD[w][0]}"><div id="chaps"></div></section>`;
 finder(L,()=>groups(L));const n=$('.wnav'),a=$('.wnav [aria-current]');n.scrollLeft=a.offsetLeft-n.clientWidth/2+a.offsetWidth/2;shell(`${WARD[w][0]} | Pocket MEQ`,false);
}
const Test=Exam({$,$$,esc,WARD,mem,save,calm,root,find});
const note=()=>{const e=$('#note');if(e)e.hidden=!(Voice.kind==='silent'&&Voice.why==='novoice')};
// ---------- one topic ----------
// lecture text: "{view:part|view:part}words spoken while pointing there{view:part}next words"
const pieces=t=>t.split(/(?=\{)/).map(s=>{const m=s.match(/^\{([^}]*)\}([\s\S]*)$/);return[m?m[1]:'',m?m[2]:s]}).filter(x=>x[1].trim()||x[0]);
const para=(k,t)=>{const L=pieces(t),li=L.length>3&&L.filter(x=>x[1].trim().length>13).length>=L.length*.7,lead=/^$|:all$|^bd:\d+$/.test(L[0]?.[0].split('|')[0]);return`<p class="${k}${li?' li':''}">${L.map(([c,x],i)=>`<span data-c="${c}"${li&&!i&&lead?' class="ld"':''}>${esc(x)}</span>`).join('')}</p>`};
function topic(o){
 if(hurry){o={...o,play:true};hurry=false}
 const D=Book.data[ch.id],T=D.topics[sec[0]]||{},n=secs(ch).indexOf(sec),pv=near(-1),nx=near(1);
 document.title=`${sec[1]} | Pocket MEQ`;const wh=$('#where');wh.hidden=false;wh.href='#'+ch.ward;wh.textContent=WARD[ch.ward][0];$('#aa').hidden=false;
 const text=(T.text||[]).map(([k,t])=>para(k,t)).join('');
 const link=(x,w,cl)=>x?`<a href="#${key(x.c,x.s)}" class="${cl}"><small>${w}</small>${x.c!==ch?`${x.c.no} ${esc(x.c.title)}`:esc(x.s[1])}</a>`:'';
 $('#main').innerHTML=`<header class="hd"><p class="crumb">${esc(ch.no)} ${esc(ch.title)}</p><h1>${esc(sec[1])}</h1><nav class="steps" aria-label="ตอนของโรคนี้">${secs(ch).map(s=>`<a href="#${key(ch,s)}" class="${isDone(key(ch,s))?'done':''}" ${s===sec?'aria-current="page"':''}>${esc(SHORT[s[0]]||s[1])}</a>`).join('')}</nav></header><article class="topic">
 ${T.views?`<div class="pics"><div class="stage ${mem.fold?'fold':''}" style="--r:${T.ratio||1.3}"></div><div class="lec">${text}</div></div>`:text?`<div class="lec" style="margin-top:22px">${text}</div>`:''}
 ${T.recall?`<div class="qa">${T.recall.map(([q,a])=>`<details><summary><span class="q">${esc(q)}</span></summary><p><span class="a">${esc(a)}</span></p></details>`).join('')}</div>`:''}${T.refs?`<h2 style="font-size:19px;margin-top:32px">อ่านเพิ่ม</h2><ul class="refs" style="margin-top:8px">${T.refs.map(([t,u])=>`<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>`:''}
 <nav class="turn" aria-label="เปลี่ยนหัวข้อ">${link(pv,'ก่อนหน้า','bk')}${link(nx,'ถัดไป','fw')||'<a href="#home" class="fw"><small>จบแล้ว</small>กลับหน้าแรก</a>'}</nav></article>`;
 if(T.views){Stage.build($('.stage'),T.views);$('.fo').onclick=()=>{mem.fold=$('.stage').classList.toggle('fold');save();if(cur>0)show(cur,sub)}}
 const sp=$('.steps'),ac=$('.steps [aria-current]');sp.scrollLeft=ac.offsetLeft-sp.clientWidth/2+ac.offsetWidth/2;
 const rc=!!T.recall;P=[$('.hd h1'),...$$('.lec p'),...$$('.qa .q,.qa .a')];SG=P.map(segs);P.forEach((p,i)=>{if(!p.closest('.qa'))p.onclick=()=>state==='idle'?mark(i,true):play(i)});
 const at=o.at??(route===mem.last?Math.min(mem.at||0,P.length-1):0);mem.last=route;mem.at=Math.max(0,at);save();
 $('#bar').hidden=!P.length;$('#seek').max=Math.max(1,P.length-1);$('#seek').value=0;cur=-1;$$('.hd h1,.lec p,.lec span,.qa span').forEach(e=>e.classList.remove('on'));scrollTo(0,0);drawToc();
 if(P.length){if(at>0&&!o.play){cur=at;$('#seek').value=at}tell();if(o.play)play(Math.max(0,at))}
}
$('#aa').onclick=()=>{mem.fs=(mem.fs+1)%3;save();size()};const size=()=>root.style.setProperty('--fs',SIZE[mem.fs]||1);size();
// ---------- player ----------
const say=i=>{if(i)return Speech.fix(P[i].textContent);const n=secs(ch).indexOf(sec);return Speech.fix(n?`ต่อไป ${sec[1]}`:`เรื่อง ${ch.say||ch.title} เริ่มจาก ${sec[1]}`)};
const stage=()=>$('.stage');
const wt=Voice.wt;
// every pointing step of a paragraph: which words, which part, and the share of the paragraph read before it
const segs=p=>{const L=[];let t=0;for(const s of p.matches('.lec p')?$$('span',p):[p]){const c=(s.dataset.c||'').split('|'),w=wt(Speech.fix(s.textContent));c.forEach((x,k)=>L.push({s,c:x,at:t+w*k/c.length}));t+=w}L.w=t||1;return L};
const show=(i,k)=>{sub=k;const g=SG[i]?.[k],s=stage();$$('.lec span.on').forEach(e=>e!==g?.s&&e.classList.remove('on'));if(!g)return;if(s)Stage.point(s,i?g.c:'');if(g.s.closest('.lec')){g.s.classList.add('on');keep(g.s)}}; // the picture first: a longer caption makes it taller, and keep() measures it
const WIDE=matchMedia('(min-width:860px),(orientation:landscape) and (max-height:500px) and (min-width:560px)'); // picture beside the words: same rule as in app.css
const keep=e=>{const s=stage(),wide=WIDE.matches,hd=getComputedStyle($('#top')).position==='sticky'?52:0,off=s&&!wide?hd+s.offsetHeight+10:hd+18,r=e.getBoundingClientRect(),low=innerHeight-$('#bar').offsetHeight-8,b=s&&wide&&s.getBoundingClientRect(),cut=b&&b.bottom>low+4&&b.top>hd+16; // cut: the player covers the foot of the picture
 if(r.top<off||r.bottom>low||cut){let y=r.top-off-10;if(cut&&r.top>=off)y=Math.min(y,b.top-hd-12);if(b)y=Math.max(Math.min(y,s.parentElement.getBoundingClientRect().bottom-s.offsetHeight-hd-14),Math.min(r.bottom-low+6,r.top-off-10));if(Math.abs(y)>4)scrollTo({top:scrollY+y,behavior:calm?'auto':'smooth'})}};
const opened=i=>{const d=P[i]?.closest('.qa details');if(d&&P[i].className.includes('a'))d.open=true};
const tell=m=>$('#now').textContent=m||(own&&!sound?'แตะรูปลำโพงเพื่อเปิดเสียง':Voice.kind==='silent'?(Voice.why==='novoice'?'เครื่องนี้ไม่มีเสียงไทย แตะรูปลำโพงเพื่อดูวิธีแก้':'ปิดเสียงอยู่ กดเล่นเพื่อดูลูกศรเดินตามข้อความ'):Voice.kind==='device'&&!spoke?'ถ้าไม่ได้ยิน แตะรูปลำโพง':sec?sec[1]:'');
function mark(i,quiet){
 tm.forEach(clearTimeout);tm=[];P.forEach((p,k)=>p.classList.toggle('on',k===i&&!p.closest('.lec')));cur=i;$('#seek').value=i;mem.at=i;mem.last=route;save();opened(i);
 if(!i){show(0,0);scrollTo({top:0,behavior:calm?'auto':'smooth'});return}
 show(i,0);if(P[i].closest('.qa'))keep(P[i]);
 if(quiet)SG[i].forEach((g,k)=>k&&tm.push(setTimeout(()=>show(i,k),k*1300)));
}
const icon=()=>{const p=state==='speaking';$('#pp svg').innerHTML=p?ICON.pause:ICON.play;$('#pp').setAttribute('aria-label',p?'หยุดชั่วคราว':'เล่น')};
function halt(){run++;tm.forEach(clearTimeout);if(state!=='idle')Voice.stop();state='idle';icon()}
const WHY={rate_limited:'ฟังไปเยอะแล้ว ระบบขอพักเสียงสักครู่ กดถัดไปเพื่อดูรูปต่อได้',busy:'ไมค์กำลังใช้งานอยู่ ปิดก่อนแล้วกดเล่นใหม่',no_gesture:'แตะเล่นอีกครั้ง',unavailable:'เสียงไม่ออก แตะรูปลำโพงเพื่อดูวิธีแก้',upstream_error:'เสียงสะดุด กดเล่นต่อได้'};
// a page still being opened has no lines yet: play pressed at that moment is remembered (hurry) and starts as soon as the page is there
async function play(i){
 if(!P.length){hurry=true;tell('กำลังเปิดบทเรียน');return}
 const my=++run,here=route;if(Voice.kind==='wait')tell('กำลังเตรียมเสียง');await Voice.ready;if(my!==run)return;
 const L=P.slice(i).map((p,k)=>({text:say(i+k),id:String(i+k),gapBeforeMs:p.classList.contains('a')?2000:p.classList.contains('q')?1000:i+k===1?600:i+k?420:0}));
 mark(i);tell();
 try{await Voice.speak(L,{rate});if(my!==run)return;mem.done[here]=1;mem.at=0;save();const n=near(1);if(n)await go(key(n.c,n.s),{play:true,at:0});else{drawToc();cur=-1;P.forEach(p=>p.classList.remove('on'));tell('จบครบทุกโรคแล้ว')}}
 catch(e){if(my!==run)return;state='idle';icon();const c=e?.code;if(c==='not_granted'){Voice.off();await Voice.ready;tell()}else{tell(own&&!sound?'':WHY[c]);if(c==='unavailable'&&Voice.kind!=='claude')DeviceVoice.help()}}
}
const step=d=>{if(!P.length)return;const i=Math.min(P.length-1,Math.max(0,cur<0?0:cur+d));state==='idle'?mark(i,true):play(i)};
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#pp').onclick=()=>state==='paused'?Voice.resume():state==='speaking'?Voice.pause():play(Math.max(0,cur));
$('#seek').onchange=e=>{if(!P.length)return;const i=+e.target.value;state==='idle'?mark(i,true):play(i)};
$('#sp').textContent=rate+'×';$('#sp').onclick=()=>{const r=[1,1.2,1.4,.8],o=rate;rate=r[(r.indexOf(rate)+1)%4];mpc*=o/rate;mem.rate=rate;save();$('#sp').textContent=rate+'×';Voice.setRate(rate)};
Voice.on.state=s=>{state=s;icon()};
Voice.on.line=id=>{const i=+id;if(i>=P.length)return;if(!spoke){spoke=true;tell()}if(cur>0&&cur!==i&&heard>1500&&!P[cur].closest('.qa'))mpc=(mpc+heard/SG[cur].w)/2;heard=0;mark(i)};
// a sentence that names several parts moves the arrow along by the time heard
Voice.on.position=(id,ms,share)=>{if(+id!==cur||!P[cur])return;heard=ms;const g=SG[cur],w=share==null?ms/mpc:share*g.w;let k=sub;while(k+1<g.length&&g[k+1].at<=w)k++;if(k>sub)show(cur,k)};
Voice.on.sound=v=>{sound=v;tell()};
Voice.on.busy=()=>state!=='idle';
const slot=async()=>{const s=$('#slot');s.hidden=false;own=await Voice.button(s);s.hidden=!own;if(own)sound=false;else if(Voice.kind!=='claude')DeviceVoice.button(s,{halt});note();if(sec&&state==='idle')tell()};
Voice.on.kind=slot;Voice.ready.then(slot);
return{start(){go(location.hash.slice(1)||'home')}}
})();
