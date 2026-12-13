/* CSDO-OMS | Attendance per organization or sport */
function att(m){
 const os=myOrgs();
 if(!os.length){m.innerHTML=head('Attendance','Recorded per organization or sport.')+`<div class="panel">${empty('No organizations or sports yet','An administrator needs to add one first.')}</div>`;return}
 if(!os.some(o=>o.id==window._o))window._o=os[0].id;
 const o=orgOf(window._o);let rows=DB.att.filter(a=>a.oid==o.id);if(me.role==='Student')rows=rows.filter(a=>a.sid==me.sid);
 rows.sort((a,b)=>b.date.localeCompare(a.date));
 const pr=rows.filter(a=>a.p).length,ses=new Set(rows.map(a=>a.date+a.act)).size;
 m.innerHTML=head('Attendance','Recorded per organization or sport.',can('w')&&canE(o)?'<button class="btn" id="add">Record session</button>':'')+
 `<div class="tabs">${os.map(x=>`<button class="tab ${x.id==o.id?'on':''}" data-o2="${x.id}">${esc(x.name)}</button>`).join('')}</div>
 <div class="stats"><div class="stat hi"><span>Attendance rate, ${esc(o.name)}</span><b>${rows.length?Math.round(pr/rows.length*100)+'%':'–'}</b></div><div class="stat"><span>Sessions logged</span><b>${ses}</b></div><div class="stat"><span>Members</span><b>${DB.students.filter(s=>s.oid==o.id).length}</b></div></div>
 <div class="panel"><div class="tw">${rows.length?`<table><tr><th>Date</th><th>Student</th><th>Activity</th><th>Status</th><th></th></tr>${rows.map(a=>`<tr><td>${a.date}</td><td>${pl('s',a.sid,stuName(a.sid))}</td><td>${esc(a.act)}</td><td><span class="pill ${a.p?'ok':'bad'}">${a.p?'Present':'Absent'}</span></td><td><div class="act">${can('del')?`<button class="btn danger sm" data-d="${a.id}">Delete</button>`:''}</div></td></tr>`).join('')}</table>`:empty('No attendance yet','Record the first session for '+esc(o.name)+'.')}</div></div>`;
 m.querySelectorAll('[data-o2]').forEach(b=>b.onclick=()=>{window._o=+b.dataset.o2;render()});
 m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>confirmDel('Delete this attendance record?',()=>{DB.att=DB.att.filter(a=>a.id!=b.dataset.d);log('Deleted an attendance record');toast('Record deleted.')}));
 m.querySelector('#add')?.addEventListener('click',()=>{
  const mem=DB.students.filter(s=>s.oid==o.id);
  if(!mem.length)return toast('This group has no members yet. Add a student first.',1);
  const d=$('#dlg');
  d.innerHTML=`<form novalidate><h3>Record session, ${esc(o.name)}</h3><div id="fe" class="alert hide" role="alert"></div><div class="two"><div class="f" id="g_date"><label for="i_date">Date</label><input id="i_date" type="date" value="${TODAY}"><div class="msg"></div></div><div class="f" id="g_act"><label for="i_act">Activity</label><input id="i_act" placeholder="Practice"><div class="msg"></div></div></div><label>Check everyone who was present</label><div class="list" style="max-height:200px;overflow:auto;margin-top:8px">${mem.map(s=>`<label style="display:flex;gap:10px;font-weight:500;margin:0"><input type="checkbox" style="width:auto;padding:0" data-s="${s.id}" checked> ${esc(s.name)}</label>`).join('')}</div><div class="row"><button type="button" class="btn ghost" id="cx">Cancel</button><button class="btn">Save session</button></div></form>`;
  d.querySelector('#cx').onclick=()=>d.close();
  d.querySelector('form').onsubmit=e=>{e.preventDefault();
   const date=d.querySelector('#i_date').value,act=d.querySelector('#i_act').value.trim(),fe=d.querySelector('#fe');let bad=0;fe.classList.add('hide');
   [['date',date?'':'Choose a date.'],['act',act?'':'Enter the activity.']].forEach(([k,msg])=>{const g=d.querySelector('#g_'+k);g.classList.toggle('err',!!msg);g.querySelector('.msg').textContent=msg;if(msg)bad=1});
   if(bad)return;
   const er=date>TODAY?'Date can’t be in the future.':DB.att.some(a=>a.oid==o.id&&a.date===date&&a.act.toLowerCase()===act.toLowerCase())?'This session is already recorded for that date.':'';
   if(er){fe.textContent=er;fe.classList.remove('hide');return}
   d.querySelectorAll('[data-s]').forEach(c=>DB.att.push({id:nid(),sid:+c.dataset.s,oid:o.id,date,act,p:c.checked?1:0}));
   log(`Recorded session: ${o.name}, ${act}`);d.close();toast('Session recorded.');render()};
  d.showModal()});
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{att});
