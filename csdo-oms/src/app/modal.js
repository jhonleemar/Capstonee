/* CSDO-OMS | Modal form, delete confirmation and field validation helpers */
/* ---------- modal form helper ---------- */
function form(title,fields,submit,okLabel='Save'){
 const d=$('#dlg');
 d.innerHTML=`<form novalidate><h3>${title}</h3><div id="fe" class="alert hide" role="alert"></div>${fields.map(f=>`<div class="f" id="g_${f.k}"><label for="i_${f.k}">${f.l}</label>${f.opts?`<select id="i_${f.k}">${f.opts.map(o=>`<option ${o==f.v?'selected':''}>${esc(o)}</option>`).join('')}</select>`:`<input id="i_${f.k}" type="${f.t||'text'}" value="${esc(f.v??'')}" ${f.min?`min="${f.min}"`:''}>`}<div class="msg"></div></div>`).join('')}
 <div class="row"><button type="button" class="btn ghost" id="cx">Cancel</button><button class="btn">${okLabel}</button></div></form>`;
 d.querySelector('#cx').onclick=()=>d.close();
 d.querySelector('form').onsubmit=e=>{e.preventDefault();const v={},errs={};
  fields.forEach(f=>{v[f.k]=d.querySelector('#i_'+f.k).value.trim()});
  d.querySelectorAll('.f').forEach(g=>{g.classList.remove('err');g.querySelector('.msg').textContent=''});
  d.querySelector('#fe').classList.add('hide');
  const r=submit(v);if(!r)return;
  if(r.fields){for(const k in r.fields){const g=d.querySelector('#g_'+k);g.classList.add('err');g.querySelector('.msg').textContent=r.fields[k]}}
  if(r.form){const x=d.querySelector('#fe');x.textContent=r.form;x.classList.remove('hide')}
  if(r.ok){d.close();toast(r.ok);render()}};
 d.showModal();
}
function confirmDel(msg,fn){const d=$('#dlg');d.innerHTML=`<h3>Confirm delete</h3><p>${msg}</p><div class="row"><button class="btn ghost" id="n">Cancel</button><button class="btn danger" id="y">Delete</button></div>`;d.querySelector('#n').onclick=()=>d.close();d.querySelector('#y').onclick=()=>{fn();d.close();render()};d.showModal()}
const req=(v,keys)=>{const f={};keys.forEach(k=>{if(!v[k])f[k]='This field is required.'});return Object.keys(f).length?{fields:f}:null};

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{form, confirmDel, req});
