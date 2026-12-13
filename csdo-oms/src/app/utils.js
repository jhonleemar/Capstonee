/* CSDO-OMS | Shared helpers: DOM, escaping, ids, logging, toasts, lookups, small renderers */
const addDays=(d,n)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const datesBetween=(a,b)=>{const o=[];for(let d=a,i=0;d<=b&&i<31;d=addDays(d,1),i++)o.push(d);return o};
const nowTime=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const dueFor=it=>addDays(TODAY,LOAN_DAYS[it.type]||3);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let uid=100;const nid=()=>++uid;
function log(a){DB.aud.unshift({t:new Date().toLocaleString('en-PH'),u:me.name,a})}
function toast(m,bad){const t=document.createElement('div');t.className='toast'+(bad?' bad':'');t.textContent=m;$('#toasts').append(t);setTimeout(()=>t.remove(),3600)}
const can=k=>PERM[me.role][k];
const stuName=id=>(DB.students.find(s=>s.id==id)||{name:'Unknown'}).name;
const NOGRP={id:0,name:'No group',kind:'None',coach:0,rules:[],chart:[]};const orgOf=id=>DB.orgs.find(o=>o.id==id)||NOGRP,orgName=id=>(orgOf(id)||{name:'No group'}).name,coachOf=id=>DB.coaches.find(c=>c.id==id);
const ini=n=>n.split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const rate=f=>{const a=DB.att.filter(f);return a.length?Math.round(a.filter(x=>x.p).length/a.length*100):null};
const who=(k,id)=>k==='c'?coachOf(id):DB.students.find(s=>s.id==id);
const pl=(k,id,t)=>`<button class="link" data-p="${k}:${id}">${esc(t)}</button>`;
const ol=o=>`<button class="link" data-o="${o.id}">${esc(o.name)}</button>`;
function head(t,s,btn){return `<div class="top"><div><h2>${t}</h2><p>${s}</p></div>${btn||''}</div>`}
const empty=(t,s)=>`<div class="empty"><b>${t}</b>${s}</div>`;
const back=(v,t)=>`<button class="crumb" data-b="${v}">← ${t}</button>`;
const myOrgs=()=>me.role==='Student'?DB.orgs.filter(o=>o.id==DB.students.find(s=>s.id==me.sid).oid):DB.orgs;
const canE=o=>can('w')&&(me.role!=='Coach / Adviser'||o.coach==me.cid);
const peso=n=>'₱'+Number(n).toLocaleString('en-PH');
const fmtD=d=>new Date(d+'T00:00').toLocaleDateString('en-PH',{month:'short',day:'numeric'});

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{addDays, datesBetween, nowTime, dueFor, $, esc, nid, log, toast, can, stuName, NOGRP, orgOf, orgName, coachOf, ini, rate, who, pl, ol, head, empty, back, myOrgs, canE, peso, fmtD});
