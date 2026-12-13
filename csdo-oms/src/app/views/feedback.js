/* CSDO-OMS | Anonymous coach ratings (students) and results (admin, staff) */
function fb(m){
 if(me.role==='Student'){
  const s=DB.students.find(x=>x.id==me.sid),o=orgOf(s.oid),c=coachOf(o.coach),mine=c&&DB.fb.find(f=>f.sid==s.id&&f.coach==c.id&&f.period===P);
  m.innerHTML=head('Rate your coach','Your answer is anonymous. Coaches can’t see it.')+`<div class="panel">${c?`<div class="phead" style="margin:0"><div class="avatar">${ini(c.name)}</div><div style="flex:1"><h3>${esc(c.name)}</h3><span style="color:var(--mute)">${esc(o.name)}, ${P}</span>${mine&&mine.text?`<p style="margin:8px 0 0">${esc(mine.text)}</p>`:''}</div>${mine?`<span class="pill ${mine.r==='Good'?'ok':'bad'}">You rated: ${mine.r}</span>`:'<button class="btn" id="rate">Rate coach</button>'}</div>`:empty('No coach assigned','Your group has no coach yet.')}</div>`;
  m.querySelector('#rate')?.addEventListener('click',()=>form('Rate '+c.name,[{k:'r',l:'How is your coach?',opts:['Good','Bad']},{k:'t',l:'Comment (required if Bad)'}],v=>{
   if(v.r==='Bad'&&!v.t)return{fields:{t:'Tell us what went wrong.'}};
   if(v.t.length>300)return{fields:{t:'Keep it under 300 characters.'}};
   if(DB.fb.some(f=>f.sid==s.id&&f.coach==c.id&&f.period===P))return{form:'You already rated this coach this semester.'};
   DB.fb.push({id:nid(),sid:s.id,coach:c.id,period:P,r:v.r,text:v.t,date:TODAY});return{ok:'Thanks. Your anonymous feedback was sent.'}},'Submit'));
  return}
 if(!can('mem'))return go('dash');
 const rows=DB.coaches.map(c=>{const f=DB.fb.filter(x=>x.coach==c.id),g=f.filter(x=>x.r==='Good').length;return{c,n:f.length,g,b:f.length-g}}),cm=DB.fb.filter(x=>x.text).sort((a,b)=>b.id-a.id);
 m.innerHTML=head('Coach feedback','Anonymous student ratings, '+P+'. Coaches can’t see these.')+
 `<div class="panel"><div class="tw"><table><tr><th>Coach</th><th>Responses</th><th>Good</th><th>Bad</th><th style="min-width:140px">Rated good</th></tr>${rows.map(r=>`<tr><td>${pl('c',r.c.id,r.c.name)}</td><td>${r.n}</td><td>${r.g}</td><td>${r.b}</td><td>${r.n?Math.round(r.g/r.n*100)+'%':'No ratings'}<div class="bar"><i style="width:${r.n?r.g/r.n*100:0}%"></i></div></td></tr>`).join('')}</table></div></div>
 <div class="panel"><h3>Comments</h3>${cm.length?`<div class="list">${cm.map(f=>`<div><span>${esc(f.text)}<br><small>${esc(coachOf(f.coach).name)}, ${f.date}</small></span><span class="pill ${f.r==='Good'?'ok':'bad'}" style="align-self:center">${f.r}</span></div>`).join('')}</div>`:empty('No comments yet','Written comments will appear here.')}</div>`;
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{fb});
