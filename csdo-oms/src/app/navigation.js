/* CSDO-OMS | Routing, sidebar menu, link binding and the render dispatcher */
/* Phone menu: the sidebar slides in over the page */
function menu(open){document.body.classList.toggle('menu-open',open);$('#menuBtn').setAttribute('aria-expanded',open);$('#menuBtn').setAttribute('aria-label',open?'Close menu':'Open menu')}
$('#menuBtn').onclick=()=>menu(!document.body.classList.contains('menu-open'));
$('#scrim').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
window.addEventListener('resize',()=>{if(innerWidth>900)menu(false)});
/* Tables turn into stacked cards on phones, so each cell needs its column name */
function labelTables(m){m.querySelectorAll('table').forEach(t=>{const h=[...t.querySelectorAll('tr:first-child th')].map(x=>x.textContent.trim());t.querySelectorAll('tr').forEach(r=>[...r.children].forEach((c,i)=>{if(c.tagName==='TD'&&h[i])c.dataset.label=h[i]}))})}
function go(v,a){view=v;arg=a??null;menu(false);buildNav();render();window.scrollTo(0,0)}
function openP(k,id){window._t=k;go(k==='s'?'sp':'cp',id)}
function bindLinks(m){m.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const[k,i]=b.dataset.p.split(':');openP(k,+i)});m.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>go('od',+b.dataset.o));m.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>go(b.dataset.b))}
function buildNav(){const k={sp:'stu',cp:'stu',od:'org'}[view]||view;
 $('#nav').innerHTML=PERM[me.role].mods.map(m=>`<button class="nav ${m==k?'on':''}" data-m="${m}">${MODS[m]}${m==='note'&&unread()?`<span class="badge">${unread()}</span>`:''}</button>`).join('')+'<button class="nav out" data-m="out">Sign out</button>';
 document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>b.dataset.m==='out'?signout():go(b.dataset.m));
 const t=$('#mTitle');if(t)t.textContent=MODS[k]||'CSDO-OMS';$('#menuBtn').classList.toggle('dot',!!unread())}

function render(){const m=$('#main');({dash,stu,sp,cp,att,org,od,stip,fb,note,bor,res,aud})[view](m);bindLinks(m);labelTables(m)}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{menu, labelTables, go, openP, bindLinks, buildNav, render});
