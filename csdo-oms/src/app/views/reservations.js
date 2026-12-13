/* CSDO-OMS | Facility reservations: date range, approval letter, cancellation requests, rescheduling, reminders */
const RES_ST={pending:['Pending','cr'],approved:['Approved','ok'],declined:['Declined','bad'],cancel_requested:['Cancellation requested','cr'],cancelled:['Cancelled','bad']};
const OCC=r=>r.st==='approved'||r.st==='cancel_requested';
const rStart=r=>r.sd+'T'+r.s,rEnd=r=>r.ed+'T'+r.e;
const rWhen=r=>r.sd===r.ed?`${fmtD(r.sd)}, ${r.s} to ${r.e}`:`${fmtD(r.sd)} ${r.s} to ${fmtD(r.ed)} ${r.e}`;
const rConflict=(r,id)=>DB.res.find(x=>x.id!==id&&OCC(x)&&x.fac===r.fac&&rStart(r)<rEnd(x)&&rEnd(r)>rStart(x));
const myResOrgs=()=>can('mem')?DB.orgs:me.role==='Student'?myOrgs():DB.orgs.filter(o=>o.coach==me.cid);
const fmtSize=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const FILE_OK=/\.(pdf|jpe?g|png|docx?)$/i;

/* Time-in / time-out reminders for the person who reserved (runs at sign-in) */
function resReminders(){
 const k=noteKey();if(!k)return;
 DB.res.filter(r=>reqKey(r.who)===k&&r.st==='approved').forEach(r=>{
  if(r.sd===addDays(TODAY,1)&&!r.n1){r.n1=1;notify(k,`Reminder: your reservation for ${r.fac} starts tomorrow, ${fmtD(r.sd)}, at ${r.s}.`,'info','Reminder')}
  if(r.sd<=TODAY&&r.ed>=TODAY&&!r.n2){r.n2=1;notify(k,`Your reservation for ${r.fac} is today. Time in: ${r.s}. Time out: ${r.e}${r.ed!==r.sd?' on '+fmtD(r.ed):''}.`,'info','Today')}
  if(r.ed<TODAY&&!r.n3){r.n3=1;notify(k,`Your reservation for ${r.fac} (${rWhen(r)}) has ended. Please make sure the facility is left clean and clear.`,'info','Time is up')}
 })}

function res(m){
 const staff=can('mem'),R=id=>DB.res.find(x=>x.id==id);
 const rows=DB.res.filter(r=>staff||OCC(r)||r.who===me.user).sort((a,b)=>rStart(a).localeCompare(rStart(b)));
 const waiting=DB.res.filter(r=>r.st==='pending'||r.st==='cancel_requested').length;
 m.innerHTML=head('Reservation',staff?`Review requests, cancellations, and changes${waiting?`, ${waiting} waiting`:''}.`:'Request a facility with your approval letter. Requests without a file are declined automatically.',`<button class="btn" id="add">${staff?'Reserve facility':'Request facility'}</button>`)+
 `<div class="panel"><div class="tw">${rows.length?`<table><tr><th>Facility</th><th style="min-width:170px">When</th><th>Group</th><th>Requested by</th><th>Status</th><th>File</th><th></th></tr>${rows.map(r=>{
  const[t,c]=RES_ST[r.st],own=r.who===me.user,a=[];
  if(staff&&r.st==='pending')a.push(`<button class="btn sm" data-ok="${r.id}">Approve</button><button class="btn danger sm" data-no="${r.id}">Decline</button>`);
  if(staff&&(r.st==='pending'||r.st==='approved'))a.push(`<button class="btn soft sm" data-mv="${r.id}">Reschedule</button>`);
  if(staff&&r.st==='approved')a.push(`<button class="btn danger sm" data-cx="${r.id}">Cancel</button>`);
  if(staff&&r.st==='cancel_requested')a.push(`<button class="btn sm" data-ac="${r.id}">Approve cancellation</button><button class="btn ghost sm" data-kc="${r.id}">Keep</button>`);
  if(!staff&&own&&r.st==='pending')a.push(`<button class="btn ghost sm" data-wd="${r.id}">Withdraw</button>`);
  if(!staff&&own&&r.st==='approved')a.push(`<button class="btn ghost sm" data-rc="${r.id}">Request cancellation</button>`);
  const notes=[r.reason,r.cancelReason&&'Cancellation reason: '+r.cancelReason,r.keepNote&&'Cancellation not approved: '+r.keepNote,r.moved&&'Moved: '+r.moved].filter(Boolean).map(x=>`<br><small>${esc(x)}</small>`).join('');
  return`<tr><td><b>${esc(r.fac)}</b></td><td>${esc(rWhen(r))}</td><td>${esc(r.by)}</td><td>${esc(r.req)}</td><td><span class="pill ${c}">${t}</span>${notes}</td><td>${(staff||own)&&r.file?`<button class="link" data-vf="${r.id}">${esc(r.file.name)}</button>`:'<small>None</small>'}</td><td><div class="act">${a.join('')}</div></td></tr>`}).join('')}</table>`:empty('No reservations','Request a facility to get started.')}</div></div>`;
 const ask=(title,label,fn,ok)=>form(title,[{k:'r',l:label}],v=>{const e=req(v,['r']);if(e)return e;return fn(v.r)},ok);
 const tell=(r,text,kind,tag)=>notify(reqKey(r.who),text,kind,tag);
 m.querySelectorAll('[data-vf]').forEach(b=>b.onclick=()=>{const f=R(b.dataset.vf).file,d=$('#dlg');
  d.innerHTML=`<h3>Approval letter</h3><p><b>${esc(f.name)}</b><br><small>${fmtSize(f.size)}</small></p>${f.url&&(f.type||'').startsWith('image/')?`<img alt="Attachment preview" src="${f.url}" style="max-width:100%;border-radius:12px">`:''}${f.url?`<p><a class="link" href="${f.url}" download="${esc(f.name)}">Download file</a></p>`:'<p><small>Sample file. No preview in the demo.</small></p>'}<div class="row"><button class="btn ghost" id="cx">Close</button></div>`;
  d.querySelector('#cx').onclick=()=>d.close();d.showModal()});
 m.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.ok),c=rConflict(r,r.id);if(c)return toast(`Can’t approve: ${c.fac} is booked by ${c.by}, ${rWhen(c)}.`,1);r.st='approved';tell(r,`Your request for ${r.fac} (${rWhen(r)}) is approved. Time in: ${r.s}. Time out: ${r.e}.`,'ok','Approved');log(`Approved reservation: ${r.fac}, ${r.sd}`);toast('Approved. The requester has been notified.');render()});
 m.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.no);ask('Decline request','Reason for declining',x=>{r.st='declined';r.reason=x;log(`Declined reservation: ${r.fac}, ${r.sd}`);return{ok:'Declined. The requester has been notified.'}},'Decline')});
 m.querySelectorAll('[data-cx]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.cx);ask('Cancel reservation','Reason for cancelling',x=>{r.st='cancelled';r.reason='Cancelled by CSDO: '+x;tell(r,`Your reservation for ${r.fac} (${rWhen(r)}) was cancelled by CSDO. Reason: ${x}`,'bad','Cancelled');log(`Cancelled reservation: ${r.fac}, ${r.sd}`);return{ok:'Cancelled. The requester has been notified.'}},'Cancel reservation')});
 m.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.ac);r.st='cancelled';tell(r,`Your cancellation of ${r.fac} (${rWhen(r)}) was approved.`,'ok','Cancelled');log(`Approved cancellation: ${r.fac}, ${r.sd}`);toast('Cancellation approved.');render()});
 m.querySelectorAll('[data-kc]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.kc);ask('Keep reservation','Reason for not approving the cancellation',x=>{r.st='approved';r.keepNote=x;r.cancelReason='';tell(r,`Your cancellation request for ${r.fac} (${rWhen(r)}) was not approved. Reason: ${x}`,'bad','Not cancelled');log(`Declined cancellation: ${r.fac}, ${r.sd}`);return{ok:'The reservation stays. The requester has been notified.'}},'Keep reservation')});
 m.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.wd);ask('Withdraw request','Why are you withdrawing?',x=>{r.st='cancelled';r.reason='Withdrawn: '+x;log(`Withdrew reservation request: ${r.fac}, ${r.sd}`);return{ok:'Request withdrawn.'}},'Withdraw')});
 m.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.rc);ask('Request cancellation','Why do you need to cancel?',x=>{r.st='cancel_requested';r.cancelReason=x;log(`Requested cancellation: ${r.fac}, ${r.sd}`);return{ok:'Cancellation requested. CSDO staff will review it.'}},'Send request')});
 m.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const r=R(b.dataset.mv);
  form('Reschedule or move',[{k:'fac',l:'Facility',opts:FACS,v:r.fac},{k:'sd',l:'Start date',t:'date',v:r.sd},{k:'s',l:'Start time',t:'time',v:r.s},{k:'ed',l:'End date',t:'date',v:r.ed},{k:'e',l:'End time',t:'time',v:r.e},{k:'r',l:'Reason (priority event or person)'}],v=>{
   const e=req(v,['sd','s','ed','e','r']);if(e)return e;
   if(v.sd<TODAY)return{fields:{sd:'Pick today or a later date.'}};
   if(v.ed<v.sd)return{fields:{ed:'End date can’t be before the start date.'}};
   if(v.ed+'T'+v.e<=v.sd+'T'+v.s)return{fields:{e:'End must be after the start.'}};
   const n={fac:v.fac,sd:v.sd,s:v.s,ed:v.ed,e:v.e},c=rConflict(n,r.id);
   if(c)return{form:`Conflict: ${c.fac} is booked by ${c.by}, ${rWhen(c)}.`};
   const old=`${r.fac}, ${rWhen(r)}`;Object.assign(r,n,{moved:v.r,n1:0,n2:0,n3:0});
   tell(r,`Your reservation was moved because of a priority event or person: ${v.r}. It was ${old}. Now: ${r.fac}, ${rWhen(r)}.`,'info','Rescheduled');log(`Rescheduled reservation: ${old} to ${r.fac}, ${rWhen(r)}`);return{ok:'Moved. The requester has been notified with your reason.'}},'Save changes')});
 m.querySelector('#add').onclick=()=>{
  const mine=myResOrgs();if(!mine.length)return toast('You need a group before you can request a facility.',1);
  const d=$('#dlg'),fld=(k,l,inner)=>`<div class="f" id="g_${k}"><label for="i_${k}">${l}</label>${inner}<div class="msg"></div></div>`;
  d.innerHTML=`<form novalidate><h3>${staff?'Reserve facility':'Request facility'}</h3><div id="fe" class="alert hide" role="alert"></div>
  ${fld('fac','Facility',`<select id="i_fac">${FACS.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`)}
  ${fld('by','Group',`<select id="i_by">${mine.map(o=>`<option>${esc(o.name)}</option>`).join('')}</select>`)}
  <div class="two">${fld('sd','Start date',`<input id="i_sd" type="date" value="${TODAY}">`)}${fld('s','Start time',`<input id="i_s" type="time" value="08:00">`)}</div>
  <div class="two">${fld('ed','End date',`<input id="i_ed" type="date" value="${TODAY}">`)}${fld('e','End time',`<input id="i_e" type="time" value="10:00">`)}</div>
  ${fld('file','Approval letter or permit',`<input id="i_file" type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx">`)}
  <small style="color:var(--mute)">PDF, JPG, PNG, or Word, up to 2 MB. ${staff?'Optional for staff.':'Requests without a file are declined automatically.'}</small>
  <div class="row"><button type="button" class="btn ghost" id="cx">Cancel</button><button class="btn">${staff?'Reserve':'Send request'}</button></div></form>`;
  d.querySelector('#cx').onclick=()=>d.close();
  d.querySelector('form').onsubmit=e=>{e.preventDefault();
   const v={};['fac','by','sd','s','ed','e'].forEach(k=>v[k]=d.querySelector('#i_'+k).value);
   const fi=d.querySelector('#i_file').files[0],fe=d.querySelector('#fe'),bad={};
   d.querySelectorAll('.f').forEach(g=>{g.classList.remove('err');g.querySelector('.msg').textContent=''});fe.classList.add('hide');
   if(!v.sd)bad.sd='Choose a start date.';else if(v.sd<TODAY)bad.sd='Pick today or a later date.';
   if(!v.ed)bad.ed='Choose an end date.';else if(v.ed<v.sd)bad.ed='End date can’t be before the start date.';
   if(!v.s)bad.s='Set a start time.';if(!v.e)bad.e='Set an end time.';
   if(!Object.keys(bad).length&&v.ed+'T'+v.e<=v.sd+'T'+v.s)bad.e='End must be after the start.';
   if(fi){if(!FILE_OK.test(fi.name))bad.file='Use a PDF, JPG, PNG, or Word file.';else if(fi.size>2097152)bad.file='This file is larger than 2 MB.'}
   if(Object.keys(bad).length){for(const k in bad){const g=d.querySelector('#g_'+k);g.classList.add('err');g.querySelector('.msg').textContent=bad[k]}return}
   const c=rConflict(v,0);if(c){fe.textContent=`Conflict: ${c.fac} is already booked by ${c.by}, ${rWhen(c)}.`;fe.classList.remove('hide');return}
   const fin=file=>{const r={id:nid(),fac:v.fac,sd:v.sd,s:v.s,ed:v.ed,e:v.e,by:v.by,who:me.user,req:me.name,file:file||null,st:staff?'approved':'pending'};
    if(!staff&&!file){r.st='declined';r.reason='Declined automatically: no approval letter was attached.'}
    DB.res.push(r);log(`${staff?'Reserved':r.st==='declined'?'Auto-declined request for':'Requested'} ${r.fac}, ${r.sd}`);d.close();
    if(r.st==='declined'){toast('Declined automatically: attach your approval letter.',1)}
    else toast(staff?'Facility reserved.':'Request sent for approval.');
    render()};
   if(fi){const fr=new FileReader();fr.onload=()=>fin({name:fi.name,size:fi.size,type:fi.type,url:fr.result});fr.onerror=()=>{const g=d.querySelector('#g_file');g.classList.add('err');g.querySelector('.msg').textContent='Could not read this file. Try another.'};fr.readAsDataURL(fi)}else fin(null)};
  d.showModal()};
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{RES_ST, OCC, rStart, rEnd, rWhen, rConflict, myResOrgs, fmtSize, FILE_OK, resReminders, res});
