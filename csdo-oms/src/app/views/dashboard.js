/* CSDO-OMS | Home: stat cards, calendar and upcoming events */
function calItems(){return[...DB.events.map(e=>({id:e.id,date:e.date,time:e.time,title:e.title,tag:e.oid?orgName(e.oid):'University-wide',type:'Event'})),...DB.res.filter(r=>r.st==='approved'||r.st==='cancel_requested').flatMap(r=>datesBetween(r.sd,r.ed).map(d=>({date:d,time:r.s,title:r.fac+', '+r.by,tag:'Facility booking',type:'Booking'})))]}
function calHTML(){
 const c=window._cm||{y:YEAR,m:+TODAY.slice(5,7)-1},days=new Date(c.y,c.m+1,0).getDate(),pad=new Date(c.y,c.m,1).getDay(),it=calItems(),sel=window._cd||'';
 const key=d=>`${c.y}-${String(c.m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
 let cells='SMTWTFS'.split('').map(x=>`<span>${x}</span>`).join('')+'<span></span>'.repeat(pad);
 for(let d=1;d<=days;d++){const k=key(d),n=it.filter(x=>x.date===k).length;cells+=`<button class="day ${k===TODAY?'today':''} ${k===sel?'sel':''}" data-cd="${k}" aria-label="${k}, ${n} items">${d}${n?'<i></i>':''}</button>`}
 const day=sel?it.filter(x=>x.date===sel).sort((a,b)=>a.time.localeCompare(b.time)):[];
 return `<div class="panel"><div class="cnav"><button class="btn ghost sm" data-cm="-1" aria-label="Previous month">←</button><h3 style="margin:0">${new Date(c.y,c.m,1).toLocaleDateString('en-PH',{month:'long',year:'numeric'})}</h3><button class="btn ghost sm" data-cm="1" aria-label="Next month">→</button></div><div class="cal">${cells}</div>${sel?`<div class="list" style="margin-top:14px"><b>${fmtD(sel)}</b>${day.length?day.map(x=>`<div><span>${esc(x.title)}<br><small>${x.time}, ${esc(x.tag)}</small></span>${x.type==='Event'&&can('mem')?`<button class="btn danger sm" data-de="${x.id}">Remove</button>`:`<span class="pill">${x.type}</span>`}</div>`).join(''):'<small>Nothing scheduled.</small>'}</div>`:''}</div>`}
function bindCal(m){
 m.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{const c=window._cm||{y:YEAR,m:+TODAY.slice(5,7)-1};let n=c.m+ +b.dataset.cm,y=c.y;if(n<0){n=11;y--}if(n>11){n=0;y++}window._cm={y,m:n};render()});
 m.querySelectorAll('[data-cd]').forEach(b=>b.onclick=()=>{window._cd=window._cd===b.dataset.cd?'':b.dataset.cd;render()});
 m.querySelectorAll('[data-de]').forEach(b=>b.onclick=()=>confirmDel('Remove this event from the calendar?',()=>{DB.events=DB.events.filter(e=>e.id!=b.dataset.de);log('Removed an event');toast('Event removed.')}));
 m.querySelector('#ae')?.addEventListener('click',()=>form('Add event',[{k:'title',l:'Event title'},{k:'date',l:'Date',t:'date',v:TODAY},{k:'time',l:'Time',t:'time',v:'09:00'},{k:'g',l:'For',opts:['University-wide',...DB.orgs.map(o=>o.name)]}],v=>{
  const e=req(v,['title','date','time']);if(e)return e;
  if(v.date<TODAY)return{fields:{date:'Pick today or a later date.'}};
  if(DB.events.some(x=>x.date===v.date&&x.title.toLowerCase()===v.title.toLowerCase()))return{fields:{title:'This event is already on the calendar for that date.'}};
  const o=DB.orgs.find(x=>x.name===v.g);DB.events.push({id:nid(),title:v.title,date:v.date,time:v.time,oid:o?o.id:0});log('Added event: '+v.title);window._cd=v.date;window._cm={y:+v.date.slice(0,4),m:+v.date.slice(5,7)-1};return{ok:'Event added.'}}))}

function dash(m){
 const staff=can('mem'),r=rate(a=>me.role==='Student'?a.sid==me.sid:true);let stats,btn='';
 if(me.role==='Student'){const s=DB.students.find(x=>x.id==me.sid),open=DB.loans.filter(l=>l.sid==s.id&&(l.st==='pending'||l.st==='cancel_requested')).length+DB.res.filter(x=>x.who===me.user&&x.st==='pending').length;
  btn='<button class="btn" id="mp">View my profile</button>';
  stats=`<div class="stat hi"><span>Attendance Rate</span><b>${r===null?'–':r+'%'}</b></div><div class="stat"><span>Your group</span><b style="font-size:20px;margin-top:10px">${esc(orgName(s.oid))}</b></div><div class="stat"><span>Awards</span><b>${DB.awards.filter(a=>a.k==='s'&&a.ref==s.id).length}</b></div><div class="stat"><span>Requests waiting</span><b>${open}</b></div>`}
 else{const od=DB.loans.filter(l=>l.st==='out'&&l.due<TODAY).length,ap=DB.loans.filter(l=>l.st==='pending'||l.st==='cancel_requested').length+DB.res.filter(x=>x.st==='pending'||x.st==='cancel_requested').length;
  stats=`<div class="stat hi"><span>Student Profiles</span><b>${DB.students.length}</b></div><div class="stat"><span>Attendance Rate</span><b>${r===null?'–':r+'%'}</b><div class="bar"><i style="width:${r||0}%"></i></div></div><div class="stat"><span>${staff?'Awaiting Approval':'Organizations'}</span><b>${staff?ap:DB.orgs.length}</b></div><div class="stat"><span>Overdue Returns</span><b style="color:${od?'var(--bad)':'var(--ok)'}">${od}</b></div>`}
 const up=calItems().filter(x=>x.date>=TODAY).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,6);
 m.innerHTML=head(me.role==='Student'?'Welcome, '+esc(me.name.split(' ')[0])+'!':'Welcome, '+esc(me.name)+'!','Today is '+new Date(TODAY+'T00:00').toLocaleDateString('en-PH',{weekday:'long',month:'long',day:'numeric'})+'.',btn)+`<div class="stats">${stats}</div>
 ${noteBanner()}<div class="grid2">${calHTML()}<div class="panel"><div class="top" style="margin-bottom:12px"><h3 style="margin:0">Upcoming Events</h3>${staff?'<button class="btn soft sm" id="ae">Add event</button>':''}</div>${up.length?`<div class="list">${up.map(x=>`<div><span><b>${esc(x.title)}</b><br><small>${fmtD(x.date)}, ${x.time}, ${esc(x.tag)}</small></span><span class="pill ${x.type==='Event'?'cr':''}" style="align-self:center">${x.type}</span></div>`).join('')}</div>`:empty('Nothing coming up','Events and approved bookings will show here.')}</div></div>`;
 m.querySelector('#mp')?.addEventListener('click',()=>go('sp',me.sid));bindCal(m);
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{calItems, calHTML, bindCal, dash});
