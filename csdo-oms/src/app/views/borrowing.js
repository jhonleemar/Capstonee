/* CSDO-OMS | Borrowing: staff approve requests and set the start and end date and time; cancellations need staff approval; due reminders */
const itm=id=>DB.items.find(i=>i.id==id);
const holder=it=>DB.loans.find(l=>l.item==it.id&&(l.st==='pending'||l.st==='out'||l.st==='cancel_requested'));
const lWhen=l=>!l.due?'Set by staff on approval':`${fmtD(l.sd)} ${l.s} to ${fmtD(l.due)} ${l.e}`;
const lKey=l=>l.sid?'s:'+l.sid:'c:'+l.cid;
const mkLoan=(it,sid,cid,who,purpose,st,sd,s,due,e)=>({id:nid(),item:it.id,sid,cid,who,purpose,sd,s,due,e,st});
const chkPeriod=v=>{if(!v.sd||!v.s||!v.due||!v.e)return{fields:{sd:'Set the start and end date and time.'}};if(v.sd<TODAY)return{fields:{sd:'Start can’t be before today.'}};if(v.due+'T'+v.e<=v.sd+'T'+v.s)return{fields:{due:'End must be after the start.'}};return null};

/* Due reminders for the borrower (runs at sign-in) */
function loanReminders(){
 const k=noteKey();if(!k)return;
 DB.loans.filter(l=>lKey(l)===k&&l.st==='out').forEach(l=>{const i=itm(l.item);
  if(l.due===addDays(TODAY,1)&&!l.n1){l.n1=1;notify(k,`Reminder: ${i.name} (${i.tag}) is due tomorrow, ${fmtD(l.due)}, at ${l.e}.`,'info','Reminder')}
  if(l.due===TODAY&&!l.n2){l.n2=1;notify(k,`${i.name} (${i.tag}) is due today by ${l.e}. Please return it to the CSDO office.`,'info','Due today')}
  if(l.due<TODAY&&!l.n3){l.n3=1;notify(k,`${i.name} (${i.tag}) was due on ${fmtD(l.due)} at ${l.e} and is now overdue. Please return it as soon as possible.`,'info','Overdue')}
 })}

function bor(m){
 const staff=can('mem'),ord={pending:0,cancel_requested:1,out:2,returned:3,cancelled:4,declined:5};
 const loans=DB.loans.filter(l=>staff||(me.role==='Student'?l.sid==me.sid:l.cid==me.cid)).sort((a,b)=>ord[a.st]-ord[b.st]||b.id-a.id);
 const lab=l=>({pending:['Pending approval','cr'],declined:['Declined','bad'],out:l.due<TODAY?['Overdue','bad']:['Borrowed',''],cancel_requested:['Cancellation requested','cr'],returned:['Returned','ok'],cancelled:['Cancelled','bad']})[l.st];
 const free=DB.items.filter(i=>!holder(i)),lbl=i=>`${i.name}, ${i.tag} (${i.cond})`;
 m.innerHTML=head('Borrowing',staff?'Approve requests and set each start and end date and time. You also approve cancellations.':'Pick a specific item. Staff approve it and set your start and return date and time.',`<button class="btn" id="add">${staff?'New loan':'Request an item'}</button>`)+
 `<div class="panel"><h3>Items</h3><p style="margin:-6px 0 12px;color:var(--mute);font-size:14px">Suggested borrow periods when approving: ${Object.entries(LOAN_DAYS).map(([k,v])=>`${k.toLowerCase()} ${v} days`).join(', ')}. Staff can change them.</p><div class="tw"><table><tr><th>Item</th><th>Tag</th><th>Condition</th><th>Status</th>${staff?'<th>Held by</th>':''}</tr>${[...DB.items].sort((a,b)=>a.name.localeCompare(b.name)||a.tag.localeCompare(b.tag)).map(i=>{const h=holder(i);return`<tr><td><b>${esc(i.name)}</b></td><td>${esc(i.tag)}</td><td>${i.cond}</td><td><span class="pill ${h?(h.st==='pending'?'cr':''):'ok'}">${h?(h.st==='pending'?'Requested':'Borrowed'):'Available'}</span></td>${staff?`<td>${h?esc(h.who):''}</td>`:''}</tr>`}).join('')}</table></div></div>
 <div class="panel"><h3>${staff?'Loans':'My loans'}</h3><div class="tw">${loans.length?`<table><tr><th>Item</th><th>Borrower</th><th>Purpose</th><th style="min-width:170px">Borrow period</th><th>Status</th><th></th></tr>${loans.map(l=>{const[t,c]=lab(l),i=itm(l.item),own=!staff;const notes=[l.reason&&l.reason,l.cancelReason&&'Cancellation reason: '+l.cancelReason,l.keepNote&&'Cancellation not approved: '+l.keepNote].filter(Boolean).map(x=>`<br><small>${esc(x)}</small>`).join('');return`<tr><td><b>${esc(i.name)}</b><br><small>${esc(i.tag)}</small></td><td>${esc(l.who)}</td><td>${esc(l.purpose)}</td><td>${esc(lWhen(l))}</td><td><span class="pill ${c}">${t}</span>${notes}</td><td><div class="act">${staff&&l.st==='pending'?`<button class="btn sm" data-ok="${l.id}">Approve</button><button class="btn danger sm" data-no="${l.id}">Decline</button>`:''}${own&&l.st==='pending'?`<button class="btn ghost sm" data-w="${l.id}">Withdraw</button>`:''}${staff&&l.st==='out'?`<button class="btn soft sm" data-r="${l.id}">Mark returned</button>`:''}${staff&&l.st==='cancel_requested'?`<button class="btn sm" data-ac="${l.id}">Approve cancellation</button><button class="btn ghost sm" data-kc="${l.id}">Keep</button>`:''}${own&&l.st==='out'?`<button class="btn ghost sm" data-rc="${l.id}">Request cancellation</button>`:''}</div></td></tr>`}).join('')}</table>`:empty('No loans yet',staff?'Requests and loans will appear here.':'Use “Request an item” to get started.')}</div></div>`;
 const L=id=>DB.loans.find(x=>x.id==id);
 const ask=(title,label,fn,ok)=>form(title,[{k:'r',l:label}],v=>{const e=req(v,['r']);if(e)return e;return fn(v.r)},ok);
 const per=(it,sd,s,due,e)=>[{k:'sd',l:'Start date',t:'date',v:sd},{k:'s',l:'Start time',t:'time',v:s},{k:'due',l:'End date',t:'date',v:due},{k:'e',l:'End time',t:'time',v:e}];
 m.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.ok),i=itm(l.item),t=nowTime();
  form('Approve and set the borrow period',per(i,TODAY,t,dueFor(i),t),v=>{const bad=chkPeriod(v);if(bad)return bad;
   Object.assign(l,{sd:v.sd,s:v.s,due:v.due,e:v.e,st:'out'});notify(lKey(l),`Approved: ${i.name} (${i.tag}). Borrow period: ${lWhen(l)}. Please return it on time.`,'ok','Approved');log(`Approved loan: ${i.tag} for ${l.who}, ${lWhen(l)}`);return{ok:'Approved. The borrower has been notified.'}},'Approve')});
 m.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.no),i=itm(l.item);ask('Decline request','Reason for declining',x=>{l.st='declined';l.reason='Declined: '+x;log(`Declined loan request: ${i.tag} for ${l.who}`);return{ok:'Request declined.'}},'Decline')});
 m.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.w);ask('Withdraw request','Why are you withdrawing?',x=>{l.st='cancelled';l.reason='Withdrawn: '+x;log(`Withdrew loan request: ${itm(l.item).tag}`);return{ok:'Request withdrawn.'}},'Withdraw')});
 m.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.r);l.st='returned';log(`Returned: ${itm(l.item).tag} by ${l.who}`);toast('Marked as returned.');render()});
 m.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.rc);ask('Request cancellation','Why do you want to cancel?',x=>{l.st='cancel_requested';l.cancelReason=x;log(`Requested cancellation of loan: ${itm(l.item).tag}`);return{ok:'Cancellation requested. CSDO staff will review it.'}},'Send request')});
 m.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.ac),i=itm(l.item);l.st='cancelled';notify(lKey(l),`Your cancellation of ${i.name} (${i.tag}) was approved.`,'ok','Cancelled');log(`Approved loan cancellation: ${i.tag}`);toast('Cancellation approved.');render()});
 m.querySelectorAll('[data-kc]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.kc),i=itm(l.item);ask('Keep loan','Reason for not approving the cancellation',x=>{l.st='out';l.keepNote=x;l.cancelReason='';notify(lKey(l),`Your cancellation of ${i.name} (${i.tag}) was not approved. Reason: ${x}`,'bad','Not cancelled');log(`Declined loan cancellation: ${i.tag}`);return{ok:'The loan stays. The borrower has been notified.'}},'Keep loan')});
 m.querySelector('#add').onclick=()=>{
  if(!free.length)return toast('Every item is borrowed or requested right now.',1);
  if(staff&&!DB.students.length)return toast('Add a student first.',1);
  const t=nowTime(),fs=[{k:'i',l:'Item (specific tag)',opts:free.map(lbl)}];
  if(staff)fs.push({k:'b',l:'Borrower',opts:DB.students.map(s=>s.name)});
  fs.push({k:'p',l:'Purpose'});
  if(staff)fs.push(...per(null,TODAY,t,addDays(TODAY,3),t));
  form(staff?'New loan':'Request an item',fs,v=>{
   const e=req(v,['p']);if(e)return e;
   const it=free.find(x=>lbl(x)===v.i);
   if(holder(it))return{form:'This item was just requested by someone else. Pick another one.'};
   if(staff){const bad=chkPeriod(v);if(bad)return bad;const s=DB.students.find(x=>x.name===v.b),ln=mkLoan(it,s.id,0,s.name,v.p,'out',v.sd,v.s,v.due,v.e);
    DB.loans.unshift(ln);notify(lKey(ln),`Approved: ${it.name} (${it.tag}). Borrow period: ${lWhen(ln)}. Please return it on time.`,'ok','Approved');log(`Loan recorded: ${it.tag} for ${ln.who}, ${lWhen(ln)}`);return{ok:'Loan recorded. The borrower has been notified.'}}
   const ln=me.role==='Student'?mkLoan(it,me.sid,0,me.name,v.p,'pending'):mkLoan(it,0,me.cid,me.name,v.p,'pending');
   DB.loans.unshift(ln);log(`Loan requested: ${it.tag} by ${ln.who}`);return{ok:'Request sent. Staff will approve it and set your start and return time.'}},staff?'Save':'Send request')};
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{itm, holder, lWhen, lKey, mkLoan, chkPeriod, loanReminders, bor});
