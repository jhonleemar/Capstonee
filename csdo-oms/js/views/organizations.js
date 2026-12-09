/* CSDO-OMS | Organizations and sports: rules, org chart, members */
function org(m){
 const os=myOrgs();
 m.innerHTML=head('Organizations and sports','Rules, leadership, and members of each group.',can('del')?'<button class="btn" id="add">Add organization or sport</button>':'')+(os.length?`<div class="cards">${os.map(o=>`<button class="card" data-o="${o.id}"><span class="pill ${o.kind=='Sports'?'':'cr'}">${o.kind}</span><h3 style="margin:10px 0 4px">${esc(o.name)}</h3><span style="color:var(--mute)">Coach: ${esc(coachOf(o.coach)?.name||'Unassigned')}<br>${DB.students.filter(s=>s.oid==o.id).length} members, ${o.rules.length} rules${DB.students.filter(s=>s.oid==o.id&&s.grad).length?', '+DB.students.filter(s=>s.oid==o.id&&s.grad).length+' graduating':''}</span></button>`).join('')}</div>`:`<div class="panel">${empty('Nothing here yet','Add the first organization or sport.')}</div>`);
 m.querySelector('#add')?.addEventListener('click',()=>{
  if(!DB.coaches.length)return toast('Add a coach or adviser first, under Profiles.',1);
  form('Add organization or sport',[{k:'name',l:'Name'},{k:'kind',l:'Type',opts:['Sports','Cultural']},{k:'c',l:'Coach or adviser',opts:DB.coaches.map(c=>c.name)}],v=>{
   const e=req(v,['name']);if(e)return e;
   if(DB.orgs.some(o=>o.name.toLowerCase()===v.name.toLowerCase()))return{fields:{name:'A group with this name already exists.'}};
   const c=DB.coaches.find(x=>x.name===v.c);
   DB.orgs.push({id:nid(),name:v.name,kind:v.kind,coach:c.id,rules:[],chart:[{role:v.kind==='Sports'?'Head Coach':'Adviser',k:'c',ref:c.id,l:0}]});log('Added '+v.kind.toLowerCase()+' group: '+v.name);return{ok:'Group added. Open it to add rules and positions.'}})});
}

function od(m){
 const o=orgOf(arg);if(!o.id)return go('org');
 const c=coachOf(o.coach),mem=DB.students.filter(s=>s.oid==o.id),ed=canE(o),r=rate(a=>a.oid==o.id);
 const lv=[0,1,2].map(l=>o.chart.filter(p=>p.l===l)).filter(a=>a.length);
 m.innerHTML=back('org','All groups')+head(esc(o.name),o.kind+(c?', coached by '+esc(c.name):''))+
 `<div class="panel"><div class="kv"><div><span>Type</span><b>${o.kind}</b></div><div><span>Coach or adviser</span>${c?pl('c',c.id,c.name):'<b>Unassigned</b>'}</div><div><span>Members</span><b>${mem.length}</b></div><div><span>Attendance rate</span><b>${r===null?'–':r+'%'}</b></div></div></div>
 <div class="panel"><div class="top" style="margin-bottom:18px"><h3 style="margin:0">Organization chart</h3>${ed?'<button class="btn soft sm" id="ap">Add position</button>':''}</div><div class="chart">${lv.map(a=>`<div class="lvl">${a.map(p=>{const w=who(p.k,p.ref);return`<div class="nw"><button class="node ${p.l===0?'top':''}" data-p="${p.k}:${p.ref}"><b>${esc(w?w.name:'Vacant')}</b><small>${esc(p.role)}</small></button>${ed&&p.l>0?`<button class="x" data-rp="${o.chart.indexOf(p)}" aria-label="Remove ${esc(p.role)}">×</button>`:''}</div>`}).join('')}</div>`).join('')||empty('No positions yet','Add the coach, officers, and team leads.')}</div></div>
 <div class="grid2"><div class="panel"><div class="top" style="margin-bottom:12px"><h3 style="margin:0">Rules and regulations</h3>${ed?'<button class="btn soft sm" id="ar">Add rule</button>':''}</div>${o.rules.length?`<ol class="rules">${o.rules.map((x,i)=>`<li><span>${esc(x)}${ed?`<button class="btn danger sm" data-rr="${i}">Remove</button>`:''}</span></li>`).join('')}</ol>`:empty('No rules yet','Rules will be listed here.')}</div>
 <div class="panel"><div class="top" style="margin-bottom:12px"><h3 style="margin:0">Members</h3>${ed?'<button class="btn soft sm" id="am">Add member</button>':''}</div>${mem.length?`<div class="list">${mem.map(s=>{const p=o.chart.find(x=>x.k==='s'&&x.ref==s.id),a=rate(x=>x.sid==s.id);return`<div><span>${pl('s',s.id,s.name)}<br><small>${p?esc(p.role):'Member'}</small></span><span style="display:flex;gap:10px;align-items:center"><small>${me.role==='Student'||a===null?'':a+'% attendance'}</small>${ed?`<button class="btn danger sm" data-rm="${s.id}">Remove</button>`:''}</span></div>`}).join('')}</div>`:empty('No members yet','Assign students to this group from Profiles.')}</div></div>`;
 const gq=mem.filter(s=>s.grad).sort((a,b)=>a.grad.at-b.grad.at);
 const ck=s=>{const lo=DB.loans.filter(l=>l.sid==s.id&&(l.st==='out'||l.st==='pending')).length,sp=DB.stip.filter(x=>x.sid==s.id&&['Nominated','Awaiting registrar','Verified','Approved'].includes(x.st)).length;return{lo,sp,ok:!lo&&!sp&&s.grad.sign}};
 m.insertAdjacentHTML('beforeend',`<div class="panel"><div class="top" style="margin-bottom:12px"><div><h3 style="margin:0">Graduating students queue</h3><small style="color:var(--mute)">In the order they were added. Each student clears three checks.</small></div>${ed?'<button class="btn soft sm" id="gq">Add to queue</button>':''}</div>${gq.length?`<div class="tw"><table><tr><th>#</th><th>Student</th><th>Graduating</th><th>Items returned</th><th>Stipend settled</th><th>Coach sign-off</th><th>Status</th><th></th></tr>${gq.map((s,i)=>{const c=ck(s);return`<tr><td>${i+1}</td><td>${pl('s',s.id,s.name)}</td><td>${esc(s.grad.term)}</td><td><span class="pill ${c.lo?'bad':'ok'}">${c.lo?c.lo+' open':'Done'}</span></td><td><span class="pill ${c.sp?'cr':'ok'}">${c.sp?'In progress':'Done'}</span></td><td>${s.grad.sign?'<span class="pill ok">Signed</span>':ed?`<button class="btn soft sm" data-gs="${s.id}">Sign off</button>`:'<span class="pill cr">Waiting</span>'}</td><td><span class="pill ${c.ok?'ok':'cr'}">${c.ok?'Cleared':'Not yet'}</span></td><td><div class="act">${ed?`<button class="btn ghost sm" data-gr="${s.id}">Remove</button>`:''}</div></td></tr>`}).join('')}</table></div>`:empty('Queue is empty','Add members who are graduating so their clearance can be tracked.')}</div>`);
 bindLinks(m);
 m.querySelector('#gq')?.addEventListener('click',()=>{
  const cand=mem.filter(s=>!s.grad);
  if(!cand.length)return toast('Every member is already in the queue.',1);
  form('Add to graduating queue',[{k:'s',l:'Student',opts:cand.map(s=>s.name)},{k:'t',l:'Graduation term',v:GRAD_TERM}],v=>{
   const e=req(v,['t']);if(e)return e;const s=cand.find(x=>x.name===v.s);
   s.grad={term:v.t,at:nid(),sign:0};notify('s:'+s.id,`You were added to the graduating queue of ${o.name} (${v.t}). Return borrowed items and settle your stipend to clear.`,'info','Graduating');log(`Added to graduating queue: ${s.name}, ${o.name}`);return{ok:s.name+' added to the queue.'}},'Add')});
 m.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>{const s=DB.students.find(x=>x.id==b.dataset.gs);s.grad.sign=1;notify('s:'+s.id,`${me.name} signed off your clearance in ${o.name}.`,'ok','Signed off');log('Signed off clearance: '+s.name);toast('Signed off.');render()});
 m.querySelectorAll('[data-gr]').forEach(b=>b.onclick=()=>{const s=DB.students.find(x=>x.id==b.dataset.gr);confirmDel(`Remove <b>${esc(s.name)}</b> from the graduating queue?`,()=>{s.grad=null;log('Removed from graduating queue: '+s.name);toast('Removed from the queue.')})});
 m.querySelector('#am')?.addEventListener('click',()=>{
  const cand=DB.students.filter(s=>s.oid!=o.id&&(can('mem')||!s.oid)),lb=s=>`${s.name} (now in ${orgName(s.oid)})`;
  if(!cand.length)return toast(can('mem')?'Every student is already in this group. Add new students under Profiles.':'No students without a group right now. Ask CSDO staff to add or move a student.',1);
  form('Add member',[{k:'s',l:'Student',opts:cand.map(lb)}],v=>{const s=cand.find(x=>lb(x)===v.s),old=orgOf(s.oid);old.chart=old.chart.filter(p=>!(p.k==='s'&&p.ref==s.id));s.oid=o.id;s.grad=null;notify('s:'+s.id,`${me.name} added you to ${o.name}.`,'ok','Added');log(`Added ${s.name} to ${o.name}`);return{ok:s.name+' is now a member of '+o.name+'.'}},'Add member')});
 m.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const s=DB.students.find(x=>x.id==b.dataset.rm);confirmDel(`Remove <b>${esc(s.name)}</b> from ${esc(o.name)}? Their attendance history and awards stay on their profile.`,()=>{s.oid=0;s.grad=null;o.chart=o.chart.filter(p=>!(p.k==='s'&&p.ref==s.id));notify('s:'+s.id,`${me.name} removed you from ${o.name}.`,'info','Removed');log(`Removed ${s.name} from ${o.name}`);toast('Member removed.')})});
 m.querySelector('#ar')?.addEventListener('click',()=>form('Add rule',[{k:'r',l:'Rule'}],v=>{
  const e=req(v,['r']);if(e)return e;
  if(v.r.length>200)return{fields:{r:'Keep it under 200 characters.'}};
  if(o.rules.some(x=>x.toLowerCase()===v.r.toLowerCase()))return{fields:{r:'This rule is already listed.'}};
  o.rules.push(v.r);log(`Added rule to ${o.name}`);return{ok:'Rule added.'}}));
 m.querySelectorAll('[data-rr]').forEach(b=>b.onclick=()=>confirmDel('Remove this rule?',()=>{o.rules.splice(+b.dataset.rr,1);log(`Removed rule from ${o.name}`);toast('Rule removed.')}));
 m.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>confirmDel('Remove this position from the chart?',()=>{o.chart.splice(+b.dataset.rp,1);log(`Removed chart position in ${o.name}`);toast('Position removed.')}));
 m.querySelector('#ap')?.addEventListener('click',()=>{
  const ppl=[...mem.map(s=>({k:'s',ref:s.id,t:s.name})),...DB.coaches.filter(x=>x.id!=o.coach).map(x=>({k:'c',ref:x.id,t:x.name+' (coach)'}))];
  if(!ppl.length)return toast('No members to place. Add students to this group first.',1);
  form('Add position',[{k:'role',l:'Position title'},{k:'p',l:'Person',opts:ppl.map(x=>x.t)},{k:'lv',l:'Level',opts:['Officer','Support']}],v=>{
   const e=req(v,['role']);if(e)return e;const x=ppl.find(y=>y.t===v.p);
   if(o.chart.some(p=>p.k===x.k&&p.ref===x.ref))return{fields:{p:'This person already has a position.'}};
   o.chart.push({role:v.role,k:x.k,ref:x.ref,l:v.lv==='Officer'?1:2});log(`Added chart position in ${o.name}: ${v.role}`);return{ok:'Position added.'}})});
}
