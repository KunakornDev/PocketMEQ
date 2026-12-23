// The picture box: a board of short answers, the examination figure, or an exam photo. point(stage,'view:part') moves the arrow.
const Stage=(()=>{
const E=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const LAY={Specific:'lsp',Supportive:'lsu',Monitoring:'lmo'};
const board=v=>`<div class="brd" style="--lc:${Math.max(5.6,...v.rows.flatMap(r=>String(r[0]).match(/[A-Za-z]+/g)||[]).map(w=>w.length/2))}em">${v.rows.map((r,i)=>`<div class="${LAY[r[0]]||''}${r[0]?'':' one'}" data-r="${i+1}">${r[0]?`<b>${E(r[0])}</b>`:''}<p>${r.slice(1).map((c,j)=>`<span data-k="${i+1}.${j+1} ${i+1}" ${c[0]==='★'?'class="st"':''}>${E(c.replace(/^★\s*/,''))}</span>`).join('')}</p></div>`).join('')}</div>`;
const photo=v=>`<svg viewBox="0 0 ${v.w} ${v.h}" role="img" aria-label="${E(v.title)}"><image href="img/${v.src}.jpg" width="${v.w}" height="${v.h}"/><path class="shade" data-box="M0 0H${v.w}V${v.h}H0Z"/>${Object.entries(v.hot).map(([k,h])=>`<path data-k="${k}" d="${el(h[1]*v.w/100,h[2]*v.h/100,h[3]*v.w/100,h[4]*v.h/100)}"/>`).join('')}</svg>`;
const el=(x,y,a,b)=>`M${(x-a).toFixed(1)} ${y.toFixed(1)}a${a.toFixed(1)} ${b.toFixed(1)} 0 1 0 ${(2*a).toFixed(1)} 0a${a.toFixed(1)} ${b.toFixed(1)} 0 1 0 ${(-2*a).toFixed(1)} 0Z`;
function build(st,V){
 st._v=V;const N=Object.keys(V);
 st.innerHTML=`<div class="vs ${N.some(n=>V[n].t!=='photo')?'tall':''}">${N.map(n=>{const v=V[n];return`<div class="view ${v.t}" data-n="${n}">${v.t==='board'?board(v):v.t==='body'?Draw.body(v.fig,v.items):photo(v)}</div>`}).join('')}<div class="ptr" aria-hidden="true"><span class="ring"></span><svg viewBox="0 0 34 42"><path d="M3 2L30 25L18 26L25 39L18 41L12 28L3 36Z" stroke-width="2.500" stroke-linejoin="round"/></svg></div></div><div class="cap">${N.length>1?`<div class="tabs">${N.map(n=>`<button data-v="${n}">${E(V[n].name)}</button>`).join('')}</div>`:''}<b></b><button class="ic fo" aria-label="ย่อหรือขยายภาพ"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button></div>`;
 st.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>point(st,b.dataset.v+':all'));
 st.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('click',()=>point(st,e.closest('.view').dataset.n+':'+e.dataset.k.split(' ')[0])));
 const fit=()=>st.querySelectorAll('.lb text').forEach(t=>{t.removeAttribute('textLength');if(t.getComputedTextLength()>111){t.setAttribute('textLength',111);t.setAttribute('lengthAdjust','spacingAndGlyphs')}});fit();document.fonts?.ready.then(fit);
 st.querySelectorAll('.view.board').forEach(e=>{e.tabIndex=0;e.setAttribute('role','group');e.setAttribute('aria-label',V[e.dataset.n].title||V[e.dataset.n].name)}); // a board taller than its box can be scrolled with the keyboard too
 point(st,N[0]+':all')}
function label(v,k){if(!k||k==='all')return v.title||v.name;if(v.t==='photo')return v.hot[k]?.[0]||v.title;if(v.t==='body')return(v.items.find(i=>i[0]===k)||v.items[+k.split('_')[1]]||[0,v.name])[1];const[r,c]=k.split('.').map(Number),R=v.rows[r-1];return R?(c?(R[0]?R[0]+': ':'')+R[c]:R[0]||v.name).replace('★ ','').replace('★',''):v.name}
function point(st,cue){
 const p=st.querySelector('.ptr');if(!cue)return;const i=cue.indexOf(':'),n=cue.slice(0,i),k=cue.slice(i+1);
 let w;st.querySelectorAll('.view').forEach(e=>{const m=e.dataset.n===n;e.classList.toggle('show',m);e.classList.remove('f');if(m)w=e});if(!w)return;
 st.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===n));
 const on=[];w.querySelectorAll('[data-k]').forEach(e=>{const m=e.dataset.k.split(' ').includes(k);e.classList.toggle('on',m);if(m)on.push(e)});
 st.querySelector('.cap b').textContent=label(st._v[n],k);if(!on.length){p.style.opacity=0;w.scrollTop=0;return}
 w.classList.add('f');const sh=w.querySelector('.shade');if(sh)sh.setAttribute('d',sh.dataset.box+on.map(e=>e.getAttribute('d')).join(''));
 if(w.classList.contains('board')){const a=on[0],y=a.offsetTop,h=on[on.length-1].offsetTop+on[on.length-1].offsetHeight-y;if(y<w.scrollTop+6||y+h>w.scrollTop+w.clientHeight-30)w.scrollTop=Math.max(0,y-w.clientHeight*.3)}
 const box=p.parentElement.getBoundingClientRect(),t=w.classList.contains('body')?(on[0].querySelector('circle')||on[0].querySelector('rect')):on[0],r=t.getBoundingClientRect();
 let x=r.left-box.left+(t.tagName==='circle'?r.width/2:Math.min(r.width*.7,150)),y=r.top-box.top+(t.tagName==='circle'?r.height/2:w.classList.contains('photo')?r.height*.55:r.height*.75);
 x=Math.min(x,box.width-30);y=Math.min(y,box.height-34);p.style.opacity=1;p.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
return{build,point}})();
