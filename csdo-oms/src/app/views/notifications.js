/* CSDO-OMS | Notifications for students and coaches */
const noteKey=()=>me.role==='Student'?'s:'+me.sid:me.role==='Coach / Adviser'?'c:'+me.cid:null;
const unread=()=>{const k=noteKey();return k?DB.notes.filter(n=>n.to===k&&!n.read).length:0};
const reqKey=w=>{const u=USERS[w]||{};return u.sid?'s:'+u.sid:u.cid?'c:'+u.cid:null};
function notify(to,text,kind,tag){if(!to)return;kind=kind||'info';DB.notes.unshift({id:nid(),to,text,kind,tag:tag||{bad:'Declined',ok:'Approved',info:'Update'}[kind],date:TODAY,read:0})}
const pillK=n=>n.kind==='bad'?'bad':n.kind==='ok'?'ok':'';
function noteBanner(){const k=noteKey();if(!k)return'';const u=DB.notes.filter(n=>n.to===k&&!n.read);if(!u.length)return'';
 return `<div class="panel" style="border-color:var(--mid)"><div class="top" style="margin-bottom:10px"><h3 style="margin:0">New notifications (${u.length})</h3><button class="btn soft sm" data-b="note">Open</button></div><div class="list">${u.slice(0,3).map(n=>`<div><span>${esc(n.text)}</span><span class="pill ${pillK(n)}" style="align-self:center">${esc(n.tag)}</span></div>`).join('')}</div></div>`}
function note(m){
 const k=noteKey(),ns=DB.notes.filter(n=>n.to===k).sort((a,b)=>b.id-a.id);
 m.innerHTML=head('Notifications','Updates on your requests and stipend.')+`<div class="panel">${ns.length?`<div class="list">${ns.map(n=>`<div style="${n.read?'':'border-left:3px solid var(--mid);padding-left:10px'}"><span>${esc(n.text)}<br><small>${n.date}</small></span><span class="pill ${pillK(n)}" style="align-self:center">${esc(n.tag)}</span></div>`).join('')}</div>`:empty('No notifications','Updates will appear here.')}</div>`;
 ns.forEach(n=>n.read=1);buildNav();
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{noteKey, unread, reqKey, notify, pillK, noteBanner, note});
