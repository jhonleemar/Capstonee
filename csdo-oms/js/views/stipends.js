/* CSDO-OMS | Stipend nomination, Registrar grade check and selection */
const SL={Nominated:['Nominated','cr'],'Awaiting registrar':['Awaiting registrar','cr'],Verified:['Grades verified',''],Approved:['Selected','ok'],Declined:['Not selected','bad'],Released:['Released','ok']};
function stip(m){
 const staff=can('mem'),reg=me.role==='Registrar',isS=me.role==='Student',sees=staff||reg||isS;
 const vis=x=>{const s=who('s',x.sid);return s&&(staff||(reg?x.st!=='Nominated':isS?x.sid==me.sid:orgOf(s.oid).coach==me.cid))};
 const rows=DB.stip.filter(vis).sort((a,b)=>b.id-a.id),rel=rows.filter(x=>x.st==='Released').reduce((a,x)=>a+x.amt,0);
 const info=x=>({Nominated:`Nominated by ${x.by}. Waiting for CSDO review.`,'Awaiting registrar':'Waiting for the Registrar to confirm grades.',Verified:sees&&x.gwa!==undefined?(x.elig?`Eligible, GWA ${x.gwa.toFixed(2)}.`:`Not eligible, GWA ${x.gwa.toFixed(2)}${x.clear?'':', failing or incomplete grade'}.`)+(x.regnote?' '+x.regnote:''):'Grades checked. Waiting for the final decision.',Approved:isS?'You are picked for this stipend.':'Picked for the stipend.',Declined:x.reason||'',Released:'Released on '+x.date+'.'})[x.st];
 m.innerHTML=head('Stipends',reg?'Confirm grades requested by CSDO.':isS?'Track your stipend nomination.':'Nominate, verify grades with the Registrar, then select.',can('nom')?'<button class="btn" id="add">Nominate student</button>':'')+
 `<div class="stats"><div class="stat hi"><span>Released</span><b>${peso(rel)}</b></div><div class="stat"><span>In progress</span><b>${rows.filter(x=>['Nominated','Awaiting registrar','Verified'].includes(x.st)).length}</b></div><div class="stat"><span>Selected</span><b>${rows.filter(x=>x.st==='Approved').length}</b></div></div>
 <div class="panel"><div class="tw">${rows.length?`<table><tr><th>Student</th><th>Group</th><th>Period</th><th>Progress</th><th></th></tr>${rows.map(x=>{const s=who('s',x.sid),[t,c]=SL[x.st],a=[];
  if(staff&&x.st==='Nominated')a.push(`<button class="btn sm" data-rq="${x.id}">Request grades</button>`);
  if(reg&&x.st==='Awaiting registrar')a.push(`<button class="btn sm" data-sg="${x.id}">Submit grades</button>`);
  if(staff&&x.st==='Verified')a.push(`<button class="btn sm" data-ap="${x.id}" ${x.elig?'':'disabled title="The Registrar marked this student not eligible"'}>Select</button>`);
  if(staff&&['Nominated','Awaiting registrar','Verified'].includes(x.st))a.push(`<button class="btn danger sm" data-no="${x.id}">Decline</button>`);
  if(staff&&x.st==='Approved')a.push(`<button class="btn soft sm" data-rl="${x.id}">Mark released</button>`);
  if(can('del'))a.push(`<button class="btn ghost sm" data-d="${x.id}">Delete</button>`);
  return`<tr><td>${reg?'<b>'+esc(s.name)+'</b>':pl('s',s.id,s.name)}</td><td>${esc(orgName(s.oid))}</td><td>${esc(x.period)}<br><small>${peso(x.amt)}</small></td><td><span class="pill ${c}">${t}</span><br><small>${esc(info(x))}</small></td><td><div class="act">${a.join('')}</div></td></tr>`}).join('')}</table>`:empty('No stipend records',can('nom')?'Nominate a student to start.':'Updates will appear here.')}</div></div>`;
 const X=id=>DB.stip.find(y=>y.id==id);
 m.querySelector('#add')?.addEventListener('click',()=>{
  const pool=staff?DB.students:DB.students.filter(s=>orgOf(s.oid).coach==me.cid);
  if(!pool.length)return toast('You have no students to nominate yet.',1);
  form('Nominate student',[{k:'s',l:'Student',opts:pool.map(s=>s.name)},{k:'period',l:'Period',v:P},{k:'amt',l:'Amount (₱)',t:'number',v:3000,min:1}],v=>{
   const e=req(v,['period','amt']);if(e)return e;const s=pool.find(x=>x.name===v.s);
   if(!(+v.amt>0&&+v.amt<=50000))return{fields:{amt:'Enter an amount from ₱1 to ₱50,000.'}};
   if(DB.stip.some(x=>x.sid==s.id&&x.period.toLowerCase()===v.period.toLowerCase()&&x.st!=='Declined'))return{fields:{s:'This student already has a stipend record for that period.'}};
   DB.stip.push({id:nid(),sid:s.id,period:v.period,amt:+v.amt,st:'Nominated',by:me.name});
   notify('s:'+s.id,`${me.name} nominated you for the stipend (${peso(v.amt)}, ${v.period}). CSDO will review your nomination.`,'ok','Nominated');
   log('Nominated for stipend: '+s.name);return{ok:'Student nominated. They have been notified.'}},'Nominate')});
 m.querySelectorAll('[data-rq]').forEach(b=>b.onclick=()=>{const x=X(b.dataset.rq);x.st='Awaiting registrar';notify('s:'+x.sid,'CSDO asked the Registrar to confirm your grades for the stipend.','info','Update');log('Requested grades from Registrar: '+stuName(x.sid));toast('Grade request sent to the Registrar.');render()});
 m.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const x=X(b.dataset.sg);
  form('Submit grades, '+stuName(x.sid),[{k:'g',l:'GWA (1.00 is highest, 5.00 is lowest)',t:'number',v:''},{k:'c',l:'Grade standing',opts:['No failing or incomplete grades','Has failing or incomplete grades']},{k:'n',l:'Remarks (optional)'}],v=>{
   const e=req(v,['g']);if(e)return e;const g=parseFloat(v.g);
   if(!(g>=1&&g<=5))return{fields:{g:'Enter a GWA from 1.00 to 5.00.'}};
   x.gwa=g;x.clear=v.c.startsWith('No')?1:0;x.elig=g<=2.5&&x.clear?1:0;x.regnote=v.n;x.st='Verified';
   notify('s:'+x.sid,'The Registrar confirmed your grades. CSDO will make the final decision.','info','Update');log('Grades submitted for '+stuName(x.sid));return{ok:'Grades sent to CSDO.'}},'Submit')});
 m.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>{const x=X(b.dataset.ap);if(x.st!=='Verified'||!x.elig)return toast('The Registrar must verify the grades first, and the student must be eligible.',1);x.st='Approved';notify('s:'+x.sid,`Congratulations! You are picked for the stipend (${peso(x.amt)}, ${x.period}).`,'ok','Selected');log('Selected for stipend: '+stuName(x.sid));toast('Student selected and notified.');render()});
 m.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{const x=X(b.dataset.no);form('Decline stipend',[{k:'r',l:'Reason'}],v=>{const e=req(v,['r']);if(e)return e;x.st='Declined';x.reason=v.r;notify('s:'+x.sid,`You were not selected for the stipend (${x.period}). Reason: ${v.r}`,'bad','Not selected');log('Declined stipend: '+stuName(x.sid));return{ok:'Declined. The student has been notified.'}},'Decline')});
 m.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>{const x=X(b.dataset.rl);x.st='Released';x.date=TODAY;notify('s:'+x.sid,`Your stipend (${peso(x.amt)}) has been released.`,'ok','Released');log('Released stipend: '+stuName(x.sid));toast('Marked as released.');render()});
 m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>confirmDel('Delete this stipend record?',()=>{DB.stip=DB.stip.filter(x=>x.id!=b.dataset.d);log('Deleted a stipend record');toast('Record deleted.')}));
}
