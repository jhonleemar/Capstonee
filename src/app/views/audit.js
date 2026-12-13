/* CSDO-OMS | Audit trail */
function aud(m){
 m.innerHTML=head('Audit trail','Every change, with who made it.')+`<div class="panel"><div class="tw">${DB.aud.length?`<table><tr><th>When</th><th>User</th><th>Action</th></tr>${DB.aud.map(a=>`<tr><td>${esc(a.t)}</td><td>${esc(a.u)}</td><td>${esc(a.a)}</td></tr>`).join('')}</table>`:empty('Nothing logged','Actions will appear here.')}</div></div>`;
}

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{aud});
