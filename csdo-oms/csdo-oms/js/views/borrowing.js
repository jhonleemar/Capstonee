/* CSDO-OMS | Borrowing of specific items with approvals */
const itm=id=>DB.items.find(i=>i.id==id);
const holder=it=>DB.loans.find(l=>l.item==it.id&&(l.st==='out'||l.st==='pending'));
function bor(m){
 const staff=can('mem'),ord={pending:0,out:1,returned:2,declined:3};
 const loans=DB.loans.filter(l=>staff||(me.role==='Student'?l.sid==me.sid:l.cid==me.cid)).sort((a,b)=>ord[a.st]-ord[b.st]||b.id-a.id);
 const lab=l=>l.st==='out'?(l.due<TODAY?['Overdue','bad']:['Borrowed','']):{pending:['Pending approval','cr'],returned:['Returned','ok'],declined:['Declined','bad']}[l.st];
 const free=DB.items.filter(i=>!holder(i)),lbl=i=>`${i.name}, ${i.tag} (${i.cond})`;
 m.innerHTML=head('Borrowing',staff?'Review requests and track each item by tag.':'Pick a specific item. Staff will approve or decline.',`<button class="btn" id="add">${staff?'New loan':'Request to borrow'}</button>`)+
 `<div class="panel"><h3>Items</h3><div class="tw"><table><tr><th>Item</th><th>Tag</th><th>Condition</th><th>Status</th>${staff?'<th>Held by</th>':''}</tr>${[...DB.items].sort((a,b)=>a.name.localeCompare(b.name)||a.tag.localeCompare(b.tag)).map(i=>{const h=holder(i);return`<tr><td><b>${esc(i.name)}</b></td><td>${esc(i.tag)}</td><td>${i.cond}</td><td><span class="pill ${h?(h.st==='out'?'':'cr'):'ok'}">${h?(h.st==='out'?'Borrowed':'Requested'):'Available'}</span></td>${staff?`<td>${h?esc(h.who):''}</td>`:''}</tr>`}).join('')}</table></div></div>
 <div class="panel"><h3>${staff?'Requests and loans':'My requests'}</h3><div class="tw">${loans.length?`<table><tr><th>Item</th><th>Borrower</th><th>Purpose</th><th>Return by</th><th>Status</th><th></th></tr>${loans.map(l=>{const[t,c]=lab(l),i=itm(l.item);return`<tr><td><b>${esc(i.name)}</b><br><small>${esc(i.tag)}</small></td><td>${esc(l.who)}</td><td>${esc(l.purpose)}</td><td>${l.due}</td><td><span class="pill ${c}">${t}</span>${l.reason?`<br><small>${esc(l.reason)}</small>`:''}</td><td><div class="act">${staff&&l.st==='pending'?`<button class="btn sm" data-ok="${l.id}">Approve</button><button class="btn danger sm" data-no="${l.id}">Decline</button>`:''}${staff&&l.st==='out'?`<button class="btn soft sm" data-r="${l.id}">Mark returned</button>`:''}${!staff&&l.st==='pending'?`<button class="btn ghost sm" data-w="${l.id}">Withdraw</button>`:''}</div></td></tr>`}).join('')}</table>`:empty('No requests yet',staff?'Loans will appear here.':'Use “Request to borrow” to ask for an item.')}</div></div>`;
 const L=id=>DB.loans.find(x=>x.id==id);
 m.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.ok),i=itm(l.item);if(DB.loans.some(x=>x.item==l.item&&x.st==='out'))return toast(`Can’t approve: ${i.tag} is already borrowed.`,1);l.st='out';notify(l.sid?'s:'+l.sid:'c:'+l.cid,`Your request for ${i.name} (${i.tag}) is approved. Please return it by ${l.due}.`,'ok','Approved');log(`Approved loan: ${i.tag} for ${l.who}`);toast('Approved. The student has been notified.');render()});
 m.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.no),i=itm(l.item);form('Decline request',[{k:'r',l:'Reason for declining'}],v=>{const e=req(v,['r']);if(e)return e;l.st='declined';l.reason=v.r;notify(l.sid?'s:'+l.sid:'c:'+l.cid,`Your request for ${i.name} (${i.tag}) was declined. Reason: ${v.r}`,'bad','Declined');log(`Declined loan request: ${i.tag} for ${l.who}`);return{ok:'Declined. The student has been notified.'}},'Decline')});
 m.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const l=L(b.dataset.r);l.st='returned';log(`Returned: ${itm(l.item).tag} by ${l.who}`);toast('Marked as returned.');render()});
 m.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{DB.loans=DB.loans.filter(x=>x.id!=b.dataset.w);log('Withdrew a loan request');toast('Request withdrawn.');render()});
 m.querySelector('#add').onclick=()=>{
  if(!free.length)return toast('Every item is borrowed or requested right now.',1);
  if(staff&&!DB.students.length)return toast('Add a student first.',1);
  const fs=[{k:'i',l:'Item (specific tag)',opts:free.map(lbl)}];
  if(staff)fs.push({k:'b',l:'Borrower',opts:DB.students.map(s=>s.name)});
  fs.push({k:'p',l:'Purpose'},{k:'due',l:'Return by',t:'date',v:TODAY});
  form(staff?'New loan':'Request to borrow',fs,v=>{
   const e=req(v,['p','due']);if(e)return e;
   const it=free.find(x=>lbl(x)===v.i);
   if(holder(it))return{form:'Someone else just requested this item. Pick another one.'};
   if(v.due<TODAY)return{fields:{due:'Return date can’t be in the past.'}};
   const s=staff?DB.students.find(x=>x.name===v.b):me.role==='Student'?DB.students.find(x=>x.id==me.sid):{id:0,name:me.name};
   DB.loans.unshift({id:nid(),item:it.id,sid:s.id,cid:me.role==='Coach / Adviser'?me.cid:0,who:s.name,purpose:v.p,due:v.due,st:staff?'out':'pending'});
   log(`${staff?'Loan':'Loan request'}: ${it.tag} for ${s.name}`);return{ok:staff?'Loan recorded.':'Request sent for approval.'}},staff?'Save':'Send request')};
}
