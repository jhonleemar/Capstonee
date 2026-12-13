/* CSDO-OMS | Student and coach profiles, awards */
function stu(m){
 const t=window._t==='c'?'c':'s',q=(window._q||'').toLowerCase(),un=window._u||'All';
 const tabs=`<div class="tabs"><button class="tab ${t=='s'?'on':''}" data-t="s">Students</button><button class="tab ${t=='c'?'on':''}" data-t="c">Coaches and advisers</button></div>`;
 let body='',btn='',rows=[];
 if(t==='s'){
  rows=DB.students.filter(s=>{const o=orgOf(s.oid);return(un==='All'||o.kind===un)&&(s.name+s.sn+o.name).toLowerCase().includes(q)});
  if(can('mem'))btn='<button class="btn" id="add">Add student</button>';
  body=`${`<div class="tools"><input id="q" placeholder="Search name, ID, or group" value="${esc(window._q||'')}" aria-label="Search"><select id="un" aria-label="Type">${['All','Sports','Cultural'].map(o=>`<option ${o==un?'selected':''}>${o}</option>`).join('')}</select></div>`}<div class="tw">${rows.length?`<table><tr><th>Student ID</th><th>Name</th><th>Group</th><th>Year</th><th></th></tr>${rows.map(s=>{const o=orgOf(s.oid);return`<tr><td>${esc(s.sn)}</td><td>${pl('s',s.id,s.name)}</td><td><span class="pill ${o.kind=='Sports'?'':'cr'}">${esc(o.name)}</span></td><td>${s.yr}</td><td><div class="act">${can('mem')?`<button class="btn soft sm" data-e="${s.id}">Edit</button>`:''}${can('del')?`<button class="btn danger sm" data-d="${s.id}">Delete</button>`:''}</div></td></tr>`}).join('')}</table>`:empty('No students found','Try a different search or add a new student.')}</div>`;
 }else{
  if(can('del'))btn='<button class="btn" id="addc">Add coach</button>';
  body=`<div class="tw">${DB.coaches.length?`<table><tr><th>Name</th><th>Email</th><th>Handles</th><th>Awards</th></tr>${DB.coaches.map(c=>`<tr><td>${pl('c',c.id,c.name)}</td><td>${esc(c.email)}</td><td>${DB.orgs.filter(o=>o.coach==c.id).map(o=>esc(o.name)).join(', ')||'None yet'}</td><td>${DB.awards.filter(a=>a.k==='c'&&a.ref==c.id).length}</td></tr>`).join('')}</table>`:empty('No coaches yet','Administrators can add coaches and advisers.')}</div>`}
 m.innerHTML=head('Profiles','Open a profile to see details and awards.',btn)+tabs+`<div class="panel">${body}</div>`;
 m.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{window._t=b.dataset.t;render()});
 const qi=m.querySelector('#q');if(qi){qi.oninput=e=>{window._q=e.target.value;const p=e.target.selectionStart;render();const n=m.querySelector('#q');n.focus();n.setSelectionRange(p,p)};m.querySelector('#un').onchange=e=>{window._u=e.target.value;render()}}
 const f=s=>{if(!DB.orgs.length)return toast('Add an organization or sport first.',1);
  form(s?'Edit student':'Add student',[{k:'sn',l:'Student ID (YYYY-NNNN)',v:s?.sn},{k:'name',l:'Full name',v:s?.name},{k:'course',l:'Course',v:s?.course},{k:'g',l:'Organization or sport',opts:DB.orgs.map(o=>o.name),v:s?orgName(s.oid):''},{k:'yr',l:'Year level',t:'number',v:s?.yr||1,min:1}],v=>{
  const e=req(v,['sn','name','course','yr']);if(e)return e;
  if(!/^\d{4}-\d{4}$/.test(v.sn))return{fields:{sn:'Use the format 2024-0123.'}};
  if(DB.students.some(x=>x.sn===v.sn&&x.id!==s?.id))return{fields:{sn:'This student ID already has a profile.'}};
  if(!(v.yr>=1&&v.yr<=6))return{fields:{yr:'Year level must be 1 to 6.'}};
  const o=DB.orgs.find(x=>x.name===v.g),d={sn:v.sn,name:v.name,course:v.course,oid:o.id,yr:+v.yr};
  if(s){if(s.oid!==o.id)orgOf(s.oid).chart=orgOf(s.oid).chart.filter(p=>!(p.k==='s'&&p.ref==s.id));if(s.oid!==o.id)s.grad=null;Object.assign(s,d);log('Edited student: '+v.name)}else{DB.students.push({id:nid(),...d});log('Added student: '+v.name)}
  return{ok:'Student saved.'}})};
 m.querySelector('#add')?.addEventListener('click',()=>f());
 m.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>f(DB.students.find(s=>s.id==b.dataset.e)));
 m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const s=DB.students.find(x=>x.id==b.dataset.d);confirmDel(`Delete <b>${esc(s.name)}</b>, with their attendance and awards? This can’t be undone.`,()=>{DB.students=DB.students.filter(x=>x!==s);DB.att=DB.att.filter(a=>a.sid!=s.id);DB.stip=DB.stip.filter(x=>x.sid!=s.id);DB.grades=DB.grades.filter(x=>x.sid!=s.id);DB.qs=DB.qs.filter(x=>x.sid!=s.id);DB.fb=DB.fb.filter(x=>x.sid!=s.id);DB.loans=DB.loans.filter(l=>l.sid!=s.id);DB.awards=DB.awards.filter(a=>!(a.k==='s'&&a.ref==s.id));DB.orgs.forEach(o=>o.chart=o.chart.filter(p=>!(p.k==='s'&&p.ref==s.id)));log('Deleted student: '+s.name);toast('Student deleted.')})});
 m.querySelector('#addc')?.addEventListener('click',()=>form('Add coach or adviser',[{k:'name',l:'Full name'},{k:'email',l:'Email',t:'email'},{k:'since',l:'Coaching since (year)',t:'number',v:YEAR}],v=>{
  const e=req(v,['name','email','since']);if(e)return e;
  if(!/^\S+@\S+\.\S+$/.test(v.email))return{fields:{email:'Enter a valid email address.'}};
  if(DB.coaches.some(c=>c.email.toLowerCase()===v.email.toLowerCase()))return{fields:{email:'This email is already used.'}};
  if(!(v.since>=1980&&v.since<=YEAR))return{fields:{since:'Enter a year from 1980 to '+YEAR+'.'}};
  DB.coaches.push({id:nid(),name:v.name,email:v.email,since:+v.since});log('Added coach: '+v.name);return{ok:'Coach added.'}}));
}

function awardsHTML(k,ref){const aw=DB.awards.filter(a=>a.k===k&&a.ref==ref).sort((a,b)=>b.year-a.year);
 return `<div class="panel"><div class="top" style="margin-bottom:6px"><h3 style="margin:0">Awards</h3>${can('w')?'<button class="btn soft sm" id="aw">Add award</button>':''}</div>${aw.length?aw.map(a=>`<div class="award"><div class="medal">★</div><div style="flex:1"><b>${esc(a.title)}</b><br><small style="color:var(--mute)">${a.level}, ${a.year}</small></div>${can('del')?`<button class="btn danger sm" data-da="${a.id}">Remove</button>`:''}</div>`).join(''):empty('No awards yet','Awards will be listed here once recorded.')}</div>`}
function bindAwards(m,k,ref){
 m.querySelector('#aw')?.addEventListener('click',()=>form('Add award',[{k:'title',l:'Award title'},{k:'level',l:'Level',opts:['Local','University','Regional','National']},{k:'year',l:'Year',t:'number',v:YEAR}],v=>{
  const e=req(v,['title','year']);if(e)return e;
  if(!(v.year>=1990&&v.year<=YEAR))return{fields:{year:'Enter a year from 1990 to '+YEAR+'.'}};
  DB.awards.push({id:nid(),k,ref,title:v.title,level:v.level,year:+v.year});log('Added award: '+v.title);return{ok:'Award added.'}}));
 m.querySelectorAll('[data-da]').forEach(b=>b.onclick=()=>confirmDel('Remove this award?',()=>{DB.awards=DB.awards.filter(a=>a.id!=b.dataset.da);log('Removed an award');toast('Award removed.')}))}

function sp(m){
 const s=DB.students.find(x=>x.id==arg);if(!s)return go('stu');
 const own=me.role!=='Student'||s.id==me.sid,o=orgOf(s.oid),c=coachOf(o.coach),r=rate(a=>a.sid==s.id),pos=o.chart.find(p=>p.k==='s'&&p.ref==s.id),recs=DB.att.filter(a=>a.sid==s.id).sort((a,b)=>b.date.localeCompare(a.date));
 m.innerHTML=back('stu','All profiles')+`<div class="phead"><div class="avatar">${ini(s.name)}</div><div><h2>${esc(s.name)}</h2><p style="margin:2px 0 0;color:var(--mute)">${esc(s.course)}, year ${s.yr}${pos?', '+esc(pos.role):''}</p></div></div>
 <div class="panel"><div class="kv"><div><span>Student ID</span><b>${esc(s.sn)}</b></div><div><span>Type</span><b>${o.kind}</b></div><div><span>Organization or sport</span>${o.id?ol(o):'<b>No group</b>'}</div><div><span>Coach or adviser</span>${c?pl('c',c.id,c.name):'<b>Unassigned</b>'}</div>${s.grad?`<div><span>Graduating</span><b>${esc(s.grad.term)}</b></div>`:''}${own?`<div><span>Attendance rate</span><b>${r===null?'No sessions yet':r+'%'}</b></div>`:''}</div></div>
 <div class="grid2">${awardsHTML('s',s.id)}${!own?'':`<div class="panel"><h3>Attendance history</h3>${recs.length?`<div class="list">${recs.map(a=>`<div><span><b>${esc(a.act)}</b><br><small>${a.date}, ${esc(orgName(a.oid))}</small></span><span class="pill ${a.p?'ok':'bad'}" style="align-self:center">${a.p?'Present':'Absent'}</span></div>`).join('')}</div>`:empty('No attendance yet','Sessions will appear after the first one is recorded.')}</div>`}</div>`;
 bindAwards(m,'s',s.id);
}

function cp(m){
 const c=coachOf(arg);if(!c)return go('stu');const os=DB.orgs.filter(o=>o.coach==c.id);
 m.innerHTML=back('stu','All profiles')+`<div class="phead"><div class="avatar">${ini(c.name)}</div><div><h2>${esc(c.name)}</h2><p style="margin:2px 0 0;color:var(--mute)">Coach or adviser, since ${c.since}</p></div></div>
 <div class="panel"><div class="kv"><div><span>Email</span><b>${esc(c.email)}</b></div><div><span>Groups handled</span><b>${os.length}</b></div><div><span>Athletes and performers</span><b>${DB.students.filter(s=>os.some(o=>o.id==s.oid)).length}</b></div></div></div>
 <div class="grid2">${awardsHTML('c',c.id)}<div class="panel"><h3>Groups and members</h3>${os.length?os.map(o=>`<div style="margin-bottom:14px">${ol(o)} <span class="pill ${o.kind=='Sports'?'':'cr'}">${o.kind}</span><div style="margin-top:6px;display:flex;gap:6px 14px;flex-wrap:wrap">${DB.students.filter(s=>s.oid==o.id).map(s=>pl('s',s.id,s.name)).join('')||'<small style="color:var(--mute)">No members yet</small>'}</div></div>`).join(''):empty('No groups yet','This coach has not been assigned to a group.')}</div></div>`;
 bindAwards(m,'c',c.id);
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{stu, awardsHTML, bindAwards, sp, cp});
