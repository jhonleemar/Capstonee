/* CSDO-OMS | Facility reservations with approvals */
function res(m){
 const staff=can('mem'),rows=DB.res.filter(r=>staff||r.st==='approved'||r.who===me.user).sort((a,b)=>(a.date+a.s).localeCompare(b.date+b.s)),pend=DB.res.filter(r=>r.st==='pending').length;
 const mine=staff?DB.orgs:me.role==='Student'?myOrgs():DB.orgs.filter(o=>o.coach==me.cid);
 const conflict=(r,id)=>DB.res.find(x=>x.id!==id&&x.st==='approved'&&x.fac===r.fac&&x.date===r.date&&r.s<x.e&&r.e>x.s);
 m.innerHTML=head('Reservations',staff?`Facility bookings and requests${pend?`, ${pend} waiting for review`:''}.`:'Request a facility. Staff will approve or decline.',`<button class="btn" id="add">${staff?'Reserve facility':'Request facility'}</button>`)+
 `<div class="panel"><div class="tw">${rows.length?`<table><tr><th>Facility</th><th>Date</th><th>Time</th><th>Group</th><th>Requested by</th><th>Status</th><th></th></tr>${rows.map(r=>`<tr><td><b>${esc(r.fac)}</b></td><td>${r.date}</td><td>${r.s}–${r.e}</td><td>${esc(r.by)}</td><td>${esc(r.req)}</td><td><span class="pill ${r.st==='approved'?'ok':r.st==='pending'?'cr':'bad'}">${r.st[0].toUpperCase()+r.st.slice(1)}</span>${r.reason?`<br><small>${esc(r.reason)}</small>`:''}</td><td><div class="act">${staff&&r.st==='pending'?`<button class="btn sm" data-ok="${r.id}">Approve</button><button class="btn danger sm" data-no="${r.id}">Decline</button>`:''}${staff&&r.st==='approved'?`<button class="btn danger sm" data-d="${r.id}">Cancel</button>`:''}${!staff&&r.who===me.user&&r.st==='pending'?`<button class="btn ghost sm" data-d="${r.id}">Withdraw</button>`:''}</div></td></tr>`).join('')}</table>`:empty('No reservations','Request a facility to get started.')}</div></div>`;
 m.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{const r=DB.res.find(x=>x.id==b.dataset.ok),c=conflict(r,r.id);if(c)return toast(`Can’t approve: ${c.fac} is booked by ${c.by}, ${c.s} to ${c.e}.`,1);r.st='approved';notify(reqKey(r.who),`Your request for ${r.fac} on ${r.date}, ${r.s} to ${r.e}, is approved.`,'ok','Approved');log(`Approved reservation: ${r.fac}, ${r.date}`);toast('Request approved.');render()});
 m.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{const r=DB.res.find(x=>x.id==b.dataset.no);form('Decline request',[{k:'r',l:'Reason for declining'}],v=>{const e=req(v,['r']);if(e)return e;r.st='declined';r.reason=v.r;notify(reqKey(r.who),`Your request for ${r.fac} on ${r.date} was declined. Reason: ${v.r}`,'bad','Declined');log(`Declined reservation request: ${r.fac}, ${r.date}`);return{ok:'Request declined.'}},'Decline')});
 m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>confirmDel(staff?'Cancel this reservation?':'Withdraw this request?',()=>{DB.res=DB.res.filter(r=>r.id!=b.dataset.d);log('Removed a reservation');toast('Done.')}));
 m.querySelector('#add').onclick=()=>{
  if(!mine.length)return toast('You need a group before you can request a facility.',1);
  form(staff?'Reserve facility':'Request facility',[{k:'fac',l:'Facility',opts:FACS},{k:'date',l:'Date',t:'date',v:TODAY},{k:'s',l:'Start',t:'time',v:'08:00'},{k:'e',l:'End',t:'time',v:'10:00'},{k:'by',l:'Group',opts:mine.map(o=>o.name)}],v=>{
   const e=req(v,['date','s','e']);if(e)return e;
   if(v.date<TODAY)return{fields:{date:'Pick today or a later date.'}};
   if(v.e<=v.s)return{fields:{e:'End time must be after the start time.'}};
   const c=conflict({fac:v.fac,date:v.date,s:v.s,e:v.e},0);
   if(c)return{form:`Conflict: ${c.fac} is already booked by ${c.by} from ${c.s} to ${c.e}.`};
   DB.res.push({id:nid(),fac:v.fac,date:v.date,s:v.s,e:v.e,by:v.by,who:me.user,req:me.name,st:staff?'approved':'pending'});log(`${staff?'Reserved':'Requested'} ${v.fac} on ${v.date}`);return{ok:staff?'Facility reserved.':'Request sent for approval.'}},staff?'Reserve':'Send request')};
}
