/* CSDO-OMS | Login form handling and sign out */
/* ---------- login ---------- */
function setErr(id,m){const f=$('#'+id);f.classList.toggle('err',!!m);f.querySelector('.msg').textContent=m||''}
$('#lf').onsubmit=e=>{
 e.preventDefault();const u=$('#u').value.trim().toLowerCase(),p=$('#p').value,er=$('#lerr');er.classList.add('hide');
 setErr('fu',u?'':'Enter your username.');setErr('fp',p?'':'Enter your password.');if(!u||!p)return;
 if(Date.now()<locked){er.textContent='Too many failed attempts. Try again in '+Math.ceil((locked-Date.now())/1000)+' seconds.';er.classList.remove('hide');return}
 const a=USERS[u];
 if(!a||a.pw!==p){tries++;if(tries>=3){locked=Date.now()+30000;tries=0;er.textContent='Account locked for 30 seconds after 3 failed attempts.'}else er.textContent='Incorrect username or password. '+(3-tries)+' attempt'+(3-tries>1?'s':'')+' left.';er.classList.remove('hide');return}
 tries=0;me={...a,user:u};view='dash';$('#login').classList.add('hide');$('#app').classList.remove('hide');$('#p').value='';
 $('#mn').textContent=me.name;$('#mr').textContent=me.role;log('Signed in');buildNav();render();const un=unread();if(un)setTimeout(()=>toast('You have '+un+' new notification'+(un>1?'s':'')),400);
};

function signout(){log('Signed out');me=null;$('#app').classList.add('hide');$('#login').classList.remove('hide');$('#u').value=''}
