/* CSDO-OMS | Routing, sidebar menu, link binding and the render dispatcher */
function go(v,a){view=v;arg=a??null;buildNav();render();window.scrollTo(0,0)}
function openP(k,id){window._t=k;go(k==='s'?'sp':'cp',id)}
function bindLinks(m){m.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const[k,i]=b.dataset.p.split(':');openP(k,+i)});m.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>go('od',+b.dataset.o));m.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>go(b.dataset.b))}
function buildNav(){const k={sp:'stu',cp:'stu',od:'org'}[view]||view;
 $('#nav').innerHTML=PERM[me.role].mods.map(m=>`<button class="nav ${m==k?'on':''}" data-m="${m}">${MODS[m]}${m==='note'&&unread()?`<span class="badge">${unread()}</span>`:''}</button>`).join('')+'<button class="nav out" data-m="out">Sign out</button>';
 document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>b.dataset.m==='out'?signout():go(b.dataset.m))}

function render(){const m=$('#main');({dash,stu,sp,cp,att,org,od,stip,fb,note,bor,res,aud})[view](m);bindLinks(m)}
