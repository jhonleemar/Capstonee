/* CSDO-OMS | Stipends: system recommendations, standard questionnaire, coach-encoded grades, coach approval */
const STIP_ST={Approved:['Approved','ok'],Revoked:['Revoked','bad']};
const CST={Recommended:'ok',Eligible:'',Incomplete:'cr','Not eligible':'bad'};
const ST_ACTIVE=x=>x.st==='Approved';

/* The system's check for one student: grades (coach-encoded), attendance (from records), questionnaire */
function cand(s){
 const g=DB.grades.find(x=>x.sid==s.id&&x.period===P),q=DB.qs.find(x=>x.sid==s.id&&x.period===P),a=rate(x=>x.sid==s.id),hard=[],miss=[];
 if(!g)miss.push('Grades not encoded');else{if(g.gwa>GWA_MAX)hard.push('GWA above '+GWA_MAX.toFixed(2));if(!g.clear)hard.push('Failing or incomplete grade')}
 if(a===null)miss.push('No attendance record');else if(a<ATT_MIN)hard.push('Attendance below '+ATT_MIN+'%');
 if(!q)miss.push('Questionnaire not done');
 const score=g&&q&&a!==null?Math.round(.5*q.pct+.3*((5-g.gwa)/4*100)+.2*a):null;
 const st=hard.length?'Not eligible':miss.length?'Incomplete':score>=REC_MIN?'Recommended':'Eligible';
 return{g,q,a,score,st,why:[...hard,...miss],ok:st==='Recommended'||st==='Eligible'};
}

function stip(m){
 const staff=can('mem'),coach=me.role==='Coach / Adviser',isS=me.role==='Student',S=id=>DB.students.find(x=>x.id==id);
 const mine=s=>!coach||orgOf(s.oid).coach==me.cid;
 const recs=DB.stip.filter(x=>{const s=S(x.sid);return s&&(isS?x.sid==me.sid:mine(s))}).sort((a,b)=>b.id-a.id);
 if(isS){const s=S(me.sid),c=cand(s),r=recs[0],step=(ok,t)=>`<div><span>${ok?'✓':'○'} ${t}</span><span class="pill ${ok?'ok':'cr'}" style="align-self:center">${ok?'Done':'Waiting'}</span></div>`;
  m.innerHTML=head('Stipends','How students are picked.')+`<div class="panel"><h3>Your status, ${P}</h3><div class="kv"><div><span>Stipend</span><b>${r?STIP_ST[r.st][0]:'Not approved yet'}</b></div><div><span>Amount</span><b>${peso(STIP_AMT)}</b></div></div>${r&&r.reason?`<p style="margin:12px 0 0">${esc(r.reason)}</p>`:''}</div>
  <div class="panel"><h3>What the system checks</h3><div class="list">${step(!!c.g,'Your coach encoded your grades')}${step(!!c.q,'Your coach completed the standard questionnaire')}${step(c.a!==null,'You have attendance records')}</div><p style="color:var(--mute);margin:14px 0 0">The system recommends students using grades, attendance, and the same questionnaire for everyone. Your coach approves the eligible students from that list.</p></div>`;return}
 const pool=DB.students.filter(s=>s.oid&&mine(s)).map(s=>({s,c:cand(s)})).sort((a,b)=>(b.c.score??-1)-(a.c.score??-1));
 const active=sid=>DB.stip.find(x=>x.sid==sid&&x.period===P&&ST_ACTIVE(x));
 m.innerHTML=head('Stipends',coach?'Encode grades, complete the questionnaire, then approve eligible students from the system’s recommendations.':'The system recommends, and coaches approve the eligible students.')+
 `<div class="stats"><div class="stat"><span>Recommended now</span><b>${pool.filter(p=>p.c.st==='Recommended'&&!active(p.s.id)).length}</b></div><div class="stat"><span>Approved</span><b>${recs.filter(x=>x.st==='Approved').length}</b></div></div>
 <div class="panel"><h3>Recommended nominees, ${P}</h3><p style="margin:-6px 0 12px;color:var(--mute);font-size:14px">Requirements: GWA ${GWA_MAX.toFixed(2)} or better, no failing or incomplete grades, attendance ${ATT_MIN}% or higher, and the questionnaire completed. Score is 50% questionnaire, 30% grades, 20% attendance.</p><div class="tw">${pool.length?`<table><tr><th>Student</th><th>Group</th><th>GWA</th><th>Attendance</th><th>Questionnaire</th><th>Score</th><th>Status</th><th></th></tr>${pool.map(({s,c})=>{const act=active(s.id);return`<tr><td>${pl('s',s.id,s.name)}</td><td>${esc(orgName(s.oid))}</td><td>${c.g?c.g.gwa.toFixed(2):'–'}</td><td>${c.a===null?'–':c.a+'%'}</td><td>${c.q?c.q.pct+'%':'–'}</td><td><b>${c.score??'–'}</b></td><td><span class="pill ${CST[c.st]}">${c.st}</span>${c.why.length?`<br><small>${esc(c.why.join(', '))}</small>`:''}</td><td><div class="act">${coach?`<button class="btn soft sm" data-gr="${s.id}">Grades</button><button class="btn soft sm" data-qq="${s.id}">Questionnaire</button>${act?`<span class="pill">${act.st}</span>`:c.ok?`<button class="btn sm" data-nm="${s.id}">Approve</button>`:''}`:act?`<span class="pill">${act.st}</span>`:''}</div></td></tr>`}).join('')}</table>`:empty('No students yet','Students in your groups will be listed here.')}</div></div>
 <div class="panel"><h3>Stipend approvals</h3><div class="tw">${recs.length?`<table><tr><th>Student</th><th>Group</th><th>Period</th><th>Approved by</th><th>Status</th><th></th></tr>${recs.map(x=>{const s=S(x.sid),[t,c]=STIP_ST[x.st];return`<tr><td>${pl('s',s.id,s.name)}</td><td>${esc(orgName(s.oid))}</td><td>${esc(x.period)}<br><small>${peso(x.amt)}</small></td><td>${esc(x.by)}</td><td><span class="pill ${c}">${t}</span>${x.reason?`<br><small>${esc(x.reason)}</small>`:''}</td><td><div class="act">${coach&&x.st==='Approved'?`<button class="btn danger sm" data-rv="${x.id}">Revoke</button>`:''}${can('del')?`<button class="btn ghost sm" data-d="${x.id}">Delete</button>`:''}</div></td></tr>`}).join('')}</table>`:empty('No approved students yet',coach?'Approve an eligible student from the list above.':'Coaches’ approvals will appear here.')}</div></div>`;
 m.querySelectorAll('[data-gr]').forEach(b=>b.onclick=()=>{const s=S(b.dataset.gr),g=DB.grades.find(x=>x.sid==s.id&&x.period===P);
  form('Encode grades, '+s.name,[{k:'g',l:'GWA (1.00 is highest, 5.00 is lowest)',t:'number',v:g?g.gwa:''},{k:'c',l:'Grade standing',opts:['No failing or incomplete grades','Has failing or incomplete grades'],v:g&&!g.clear?'Has failing or incomplete grades':'No failing or incomplete grades'}],v=>{
   const e=req(v,['g']);if(e)return e;const n=parseFloat(v.g);
   if(!(n>=1&&n<=5))return{fields:{g:'Enter a GWA from 1.00 to 5.00.'}};
   DB.grades=DB.grades.filter(x=>!(x.sid==s.id&&x.period===P));DB.grades.push({id:nid(),sid:s.id,period:P,gwa:n,clear:v.c.startsWith('No')?1:0,by:me.name});
   log('Encoded grades: '+s.name);return{ok:'Grades saved.'}},'Save')});
 m.querySelectorAll('[data-qq]').forEach(b=>b.onclick=()=>{const s=S(b.dataset.qq),old=DB.qs.find(x=>x.sid==s.id&&x.period===P),d=$('#dlg');
  d.innerHTML=`<form novalidate><h3>Questionnaire, ${esc(s.name)}</h3><div class="alert" style="background:var(--skyl);color:var(--ink)">Rate only what you have seen. These same questions apply to every student. Don’t let friendship, gender, background, or personal feelings affect the rating.</div><div id="fe" class="alert hide" role="alert"></div>${STIP_Q.map((q,i)=>`<fieldset style="border:0;padding:0;margin:0 0 14px"><legend style="font-weight:600;margin-bottom:4px">${i+1}. ${q.t}</legend>${q.o.map((t,j)=>`<label class="qopt"><input type="radio" name="q${i}" value="${j+1}" ${old&&old.ans[i]==j+1?'checked':''}><span><b>${j+1}</b> ${t}</span></label>`).join('')}</fieldset>`).join('')}<div class="row"><button type="button" class="btn ghost" id="cx">Cancel</button><button class="btn">Save</button></div></form>`;
  d.querySelector('#cx').onclick=()=>d.close();
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const ans=STIP_Q.map((q,i)=>+((d.querySelector(`input[name=q${i}]:checked`)||{}).value||0)),fe=d.querySelector('#fe');
   if(ans.includes(0)){fe.textContent='Answer all five questions.';fe.classList.remove('hide');return}
   DB.qs=DB.qs.filter(x=>!(x.sid==s.id&&x.period===P));DB.qs.push({id:nid(),sid:s.id,period:P,ans,pct:Math.round(ans.reduce((a,x)=>a+x,0)/(STIP_Q.length*4)*100),by:me.name});
   log('Completed stipend questionnaire: '+s.name);d.close();toast('Questionnaire saved.');render()};
  d.showModal()});
 m.querySelectorAll('[data-nm]').forEach(b=>b.onclick=()=>{const s=S(b.dataset.nm),c=cand(s);if(!c.ok)return toast('This student doesn’t meet the requirements yet.',1);if(active(s.id))return toast('This student is already approved.',1);DB.stip.push({id:nid(),sid:s.id,period:P,amt:STIP_AMT,st:'Approved',by:me.name});notify('s:'+s.id,`You are approved for the stipend (${peso(STIP_AMT)}, ${P}).`,'ok','Approved');log('Approved stipend: '+s.name);toast('Approved. The student has been notified.');render()});
 m.querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>{const x=DB.stip.find(y=>y.id==b.dataset.rv),nm=stuName(x.sid);
  form('Revoke approval, '+nm,[{k:'r',l:'Reason for revoking'}],v=>{const e=req(v,['r']);if(e)return e;
   x.st='Revoked';x.reason='Revoked by '+me.name+': '+v.r;notify('s:'+x.sid,`Your stipend approval (${peso(x.amt)}, ${x.period}) was revoked. Reason: ${v.r}`,'bad','Revoked');log('Revoked stipend approval: '+nm);return{ok:'Approval revoked. The student can see your reason.'}},'Revoke')});
 m.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>confirmDel('Delete this stipend record?',()=>{DB.stip=DB.stip.filter(x=>x.id!=b.dataset.d);log('Deleted a stipend record');toast('Record deleted.')}));
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{STIP_ST, CST, ST_ACTIVE, cand, stip});
