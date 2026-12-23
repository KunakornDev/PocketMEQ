// Mock exam: one case from each of the five wards, shown part by part. The reader writes, opens the model answer and ticks what was there.
// Routes: #exam (the set of five), #exam-1 to #exam-5 (a case), #exam-sum (result). Cases come from exam/bank.js, loaded on first use.
const Exam=({$,$$,esc,WARD,mem,save,calm,root,find})=>{
const ORDER=['ob','sx','med','ped','ort'],LIMIT=1200;
let bank=null,clock=0,n=-1;
const load=()=>bank?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='exam/bank.js';s.onload=()=>{bank=window.BANK;bank?ok():no()};s.onerror=()=>{s.remove();no()};document.body.append(s)});
const by=id=>bank.find(c=>c.id===id),set=()=>mem.x&&mem.x.ids&&mem.x.ids.every((id,i)=>by(id)?.w===ORDER[i])?mem.x:null;
const opt=()=>mem.xo||(mem.xo={late:false,timed:true});
// ---------- drawing a set: cases not yet seen come first ----------
const deal=()=>{const seen=mem.xs||(mem.xs={}),old=set()?.ids||[];
 const ids=ORDER.map(w=>{const all=bank.filter(c=>c.w===w);let L=all.filter(c=>!seen[c.id]&&!old.includes(c.id));if(!L.length){all.forEach(c=>delete seen[c.id]);L=all.filter(c=>!old.includes(c.id))}return L[Math.floor(Math.random()*L.length)].id});
 mem.x={ids,c:ids.map(()=>({p:0,r:0,a:{},k:{},t:0,end:false}))};save()};
// ---------- points: ★ = 2, others = 1 ----------
const marks=(c,s)=>{let got=0,max=0,star=0,stars=0,miss=[];c.p.forEach((p,i)=>p.q.forEach((q,j)=>q.a.forEach((a,k)=>{if(typeof a==='string')return;const on=!!s.k[`${i}.${j}.${k}`];max+=a[0];if(on)got+=a[0];if(a[0]===2){stars++;if(on)star++;else miss.push(a[1])}})));return{got,max,star,stars,miss,pc:Math.round(got/max*100)}};
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const to=e=>e&&e.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});
const top=(t,where)=>{document.title=`${t} | Pocket MEQ`;const w=$('#where');w.hidden=!where;if(where){w.href='#exam';w.textContent='ชุดข้อสอบ'}$('#aa').hidden=!where;scrollTo({top:0,behavior:'instant'})};
const next=()=>{const s=set();return s?s.c.findIndex(c=>!c.end):-1};
// ---------- card on the home page ----------
const card=()=>{const s=mem.x,i=s?.c?s.c.findIndex(c=>!c.end):-1,on=s?.c&&s.c.some(c=>c.r||c.p||c.t>5);
 return`<a class="xcard" data-w="home" href="#exam"><div><h2>สุ่มข้อสอบ 5 ข้อ</h2><p>${on?(i<0?'ชุดล่าสุดทำครบแล้ว ดูผลหรือสุ่มชุดใหม่':`ทำค้างไว้ ข้อ ${i+1} ${WARD[ORDER[i]][0]}`):'obgyn, sx, med, ped, ortho อย่างละข้อ พร้อมเฉลยและคะแนน'}</p></div>${Draw.scene('exam')}</a>`};
// ---------- the set ----------
const paper=(i,s)=>{const w=ORDER[i],c=s&&by(s.ids[i]),st=s&&s.c[i],m=st&&st.end&&marks(c,st),go=st&&!st.end&&(st.p||st.r||st.t>5);
 const in_=`<b>${WARD[w][0]}</b><span>${c?esc(c.cc):'<i></i><i></i>'}</span>${m?`<em>${m.pc}%</em>`:go?'<em>ทำอยู่</em>':''}`;
 return`<li data-w="${w}" style="--i:${i}">${s?`<a class="paper" href="#exam-${i+1}">${in_}</a>`:`<div class="paper">${in_}</div>`}</li>`};
const radio=(k,t,L)=>`<fieldset><legend>${t}</legend>${L.map(([v,l])=>`<label><input type="radio" name="${k}" value="${v}" ${String(opt()[k])===String(v)?'checked':''}><span>${l}</span></label>`).join('')}</fieldset>`;
function home(dealt){
 const s=set(),i=next(),begun=s&&s.c.some(c=>c.r||c.p||c.t>5||c.end);
 $('#main').innerHTML=`<section class="xset"><div class="wrap"><h1>สุ่มข้อสอบ 5 ข้อ</h1><p>วอร์ดละข้อ จากคลัง ${bank.length} ข้อที่เรียบเรียงจากข้อสอบเก่า ข้อมูลเปิดทีละตอนเหมือนสอบจริง</p>
 <ol class="papers ${dealt?'deal':''}">${ORDER.map((w,i)=>paper(i,s)).join('')}</ol>
 <div class="acts">${s?`<a class="big" href="#exam-${i<0?'sum':i+1}">${i<0?'ดูผลรวม':begun?`ทำต่อ ข้อ ${i+1}`:'เริ่มข้อ 1'}</a>`:''}<button id="deal" class="${s?'alt':'big'}">${s?'สุ่มชุดใหม่':'สุ่มข้อสอบ'}</button></div>
 ${begun?'':`<div class="opts">${radio('late','เฉลย',[[false,'ดูทีละตอน'],[true,'ดูเมื่อจบข้อ']])}${radio('timed','เวลา',[[true,'ข้อละ 20 นาที'],[false,'ไม่จับเวลา']])}</div>`}</div></section>`;
 let sure=false;$('#deal').onclick=e=>{if(begun&&i>=0&&!sure){sure=true;e.target.textContent='ทิ้งชุดที่ทำค้าง แล้วสุ่มใหม่';return}deal();home(true)};
 $$('.opts input').forEach(e=>e.onchange=()=>{opt()[e.name]=e.value==='true';save()});
 if(!dealt)top('สุ่มข้อสอบ 5 ข้อ',false);else{$('.big').focus({preventScroll:true});scrollTo({top:0,behavior:calm?'auto':'smooth'})}
}
// ---------- one case ----------
const fig=([k,cap])=>`<figure><button class="pic" aria-label="ขยายภาพ ${esc(cap)}"><img src="img/${k}.jpg" alt="${esc(cap)}"></button><figcaption>${esc(cap)} (แตะภาพเพื่อขยาย)</figcaption></figure>`;
const check=(a,id,on)=>typeof a==='string'?`<h4>${esc(a)}</h4>`:`<label class="it"><input type="checkbox" data-k="${id}" ${on?'checked':''}><span>${a[0]===2?'<i class="st" role="img" aria-label="ข้อสำคัญ">★</i> ':''}${a[1]}${a[2]?` <small>(${a[2]})</small>`:''}</span></label>`;
const quest=(q,i,j,st,shown,lock)=>{const id=`${i}.${j}`,v=st.a[id]||'';return`<div class="q"><h3><span>${i+1}.${j+1}</span>${esc(q.t)}</h3>${
 shown?`${v.trim()?`<div class="mine"><b>คำตอบของคุณ</b>${esc(v)}</div>`:''}<div class="key">${q.d?`<p class="dx">${esc(q.d)}</p>`:''}${q.a.map((a,k)=>check(a,`${id}.${k}`,st.k[`${id}.${k}`])).join('')}</div>`
 :lock?`<div class="mine"><b>ส่งแล้ว</b>${esc(v)||'ไม่ได้พิมพ์คำตอบ'}</div>`:`<textarea data-a="${id}" rows="3" aria-label="คำตอบข้อ ${i+1}.${j+1}" placeholder="พิมพ์ตอบ หรือเขียนลงกระดาษ">${esc(v)}</textarea>`}</div>`};
const part=(c,st,i)=>{const p=c.p[i],shown=i<st.r;return`<section class="part" id="part${i}"><h2>ตอนที่ ${i+1}</h2>${p.s.map(s=>typeof s==='string'?`<p class="stem">${s}</p>`:fig(s)).join('')}${shown?'<p class="how">แตะข้อที่คุณตอบไว้ ข้อ ★ ได้ 2 คะแนน ข้ออื่น 1 คะแนน</p>':''}${p.q.map((q,j)=>quest(q,i,j,st,shown,i<st.p)).join('')}</section>`};
const total=(c,st)=>{const m=marks(c,st),i=n,nx=next(),l=find(`d${c.ch.replace('.','-')}`);return`<h2>จบข้อ ${i+1}</h2><p class="pts"><b>${m.got}</b> จาก ${m.max} คะแนน (${m.pc}%)</p><p>ข้อ ★ ได้ ${m.star} จาก ${m.stars} ข้อ${st.t>59?` ใช้เวลาตอบ ${Math.round(st.t/60)} นาที`:''}</p><p class="src">${c.src.startsWith('โจทย์แต่งใหม่')?esc(c.src):`ที่มา: ${esc(c.src)} ตัวเลขบางส่วนเติมเพื่อให้โจทย์ครบ`}</p>${l?`<a class="alt" href="#${l.c.id}-${l.s[0]}">ฟังบทเรียน ${esc(l.c.title)}</a>`:''}`};
function draw(){
 const s=set(),c=by(s.ids[n]),st=s.c[n],N=c.p.length;(mem.xs||(mem.xs={}))[c.id]=1;save();
 $('#main').innerHTML=`<header class="hd xh"><p class="crumb">ข้อ ${n+1} จาก 5 ${WARD[c.w][0]}</p><h1 tabindex="-1">${esc(c.cc)}</h1><div class="pg" role="img" aria-label="ตอนที่ ${st.p+1} จาก ${N}">${c.p.map((_,i)=>`<i class="${i<st.r||i<st.p?'ok':i===st.p?'now':''}"></i>`).join('')}</div></header>
 <article class="xc">${c.p.slice(0,st.p+1).map((_,i)=>part(c,st,i)).join('')}<section class="total" ${st.end?'':'hidden'}>${st.end?total(c,st):''}</section></article>
 <div class="xb"><p id="xt"></p><button id="xn"></button></div>`;
 $$('textarea').forEach(t=>{const fit=()=>{t.style.height='auto';t.style.height=t.scrollHeight+4+'px'};fit();t.oninput=()=>{st.a[t.dataset.a]=t.value;fit();save()}});
 $$('.it input').forEach(e=>e.onchange=()=>{if(e.checked)st.k[e.dataset.k]=1;else delete st.k[e.dataset.k];save();if(st.end)$('.total').innerHTML=total(c,st);bar()});
 $$('.pic').forEach(b=>b.onclick=()=>b.classList.toggle('zoom'));
 $('#xn').onclick=step;bar();
}
const bar=()=>{const s=set(),c=by(s.ids[n]),st=s.c[n],N=c.p.length,late=opt().late,open=st.p<st.r,t=$('#xt'),b=$('#xn');
 const nx=next();b.textContent=st.end?(nx<0?'ดูผลรวม':`ไปข้อ ${nx+1} ${WARD[ORDER[nx]][0]}`):open?(st.p<N-1&&!late?`ไปตอนที่ ${st.p+2}`:'จบข้อ รวมคะแนน'):late?(st.p<N-1?`ส่ง แล้วไปตอนที่ ${st.p+2}`:'ส่ง แล้วตรวจคำตอบ'):`ดูเฉลยตอนที่ ${st.p+1}`;
 if(open||st.end){const m=marks(c,st);t.className='';t.innerHTML=`<b>${m.got}</b> คะแนน`}else if(opt().timed){const left=LIMIT-st.t;t.className=left<0?'over':'';t.innerHTML=left<0?`เกิน <b>${mmss(-left)}</b>`:`เหลือ <b>${mmss(left)}</b>`}else{t.className='';t.textContent=`ตอนที่ ${st.p+1} จาก ${N}`}};
function step(){
 const s=set(),c=by(s.ids[n]),st=s.c[n],N=c.p.length,late=opt().late,open=st.p<st.r;let at='';
 if(st.end){const nx=next();location.hash=nx<0?'exam-sum':`exam-${nx+1}`;return}
 if(open){if(st.p<N-1&&!late){st.p++;at=`#part${st.p}`}else{st.end=true;at='.total'}}
 else if(late&&st.p<N-1){st.p++;at=`#part${st.p}`}
 else if(late){st.r=N;at='#part0'}
 else{st.r=st.p+1;at=`#part${st.p} .q`}
 save();draw();const e=$(at);if(e){e.tabIndex=-1;e.focus({preventScroll:true});to(e)}
}
// ---------- result ----------
function sum(){
 const s=set();if(!s||next()>=0){location.replace('#exam');return}
 const R=s.ids.map((id,i)=>({c:by(id),s:s.c[i],m:marks(by(id),s.c[i])})),got=R.reduce((a,r)=>a+r.m.pc,0)/5,t=R.reduce((a,r)=>a+r.s.t,0);
 $('#main').innerHTML=`<section class="xset"><div class="wrap"><h1>ผลรวม ${Math.round(got)}%</h1><p>เฉลี่ยจาก 5 ข้อ คะแนนเท่ากันทุกข้อ${t>59?` ใช้เวลาตอบรวม ${Math.round(t/60)} นาที`:''}</p>
 <ol class="bars">${R.map((r,i)=>`<li data-w="${r.c.w}"><a href="#exam-${i+1}"><b>${WARD[r.c.w][0]}</b><span class="tr"><i style="width:${Math.max(r.m.pc,2)}%"></i></span><em>${r.m.pc}%</em></a></li>`).join('')}</ol>
 <div class="acts"><button id="deal" class="big">สุ่มชุดใหม่</button></div></div></section>
 <section class="list wrap"><h2>ข้อ ★ ที่ยังขาด</h2><p class="lead">เรียงจากวอร์ดที่ได้คะแนนน้อย</p>${[...R].sort((a,b)=>a.m.pc-b.m.pc).map(r=>{const l=find(`d${r.c.ch.replace('.','-')}`);return`<details class="miss" data-w="${r.c.w}"><summary><b>${WARD[r.c.w][0]}</b><span>${esc(r.c.cc)}</span><em>${r.m.miss.length} ข้อ</em></summary>${r.m.miss.length?`<ul>${r.m.miss.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>ตอบข้อ ★ ครบทุกข้อ</p>'}${l?`<a class="alt" href="#${l.c.id}-${l.s[0]}">ฟังบทเรียน ${esc(l.c.title)}</a>`:''}</details>`}).join('')}</section>`;
 $('#deal').onclick=()=>{deal();location.replace('#exam')};top('ผลรวม',true);
}
const stop=()=>{clearInterval(clock);clock=0;n=-1;save()};
async function view(r,still){
 root.dataset.v='exam';root.dataset.w='home';
 if(!bank){$('#main').innerHTML='<p class="msg">กำลังเปิดข้อสอบ</p>';try{await load()}catch(e){if(still()){$('#main').innerHTML='<p class="msg">เปิดคลังข้อสอบไม่ได้ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง<button type="button">ลองอีกครั้ง</button></p>';$('.msg button').onclick=()=>view(r,still)}return}if(!still())return}
 const m=r.match(/^exam-([1-5])$/);if(r==='exam-sum')return sum();if(!m||!set())return home();
 n=m[1]-1;root.dataset.w=ORDER[n];draw();top(`ข้อ ${n+1} ${WARD[ORDER[n]][0]}`,true);
 clock=setInterval(()=>{if(document.hidden||n<0)return;const st=set().c[n];if(st.end||st.p<st.r)return;st.t++;if(st.t%5===0)save();bar()},1000);
}
return{view,card,stop};
};
