/* CSDO-OMS | Demo data, roles and permissions. Replace with API calls when a backend exists */
/* The system uses the real date from the device. Sample records below are placed relative to today. */
const TODAY=(()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')})();
const YEAR=+TODAY.slice(0,4);
const rel=n=>addDays(TODAY,n);
const USERS={admin:{pw:'admin123',role:'Administrator',name:'Admin CSDO'},staff:{pw:'staff123',role:'CSDO Staff',name:'Staff Member'},coach:{pw:'coach123',role:'Coach / Adviser',name:'Coach Reyes',cid:1},student:{pw:'student123',role:'Student',name:'Ana Dela Cruz',sid:1}};
const PERM={
 'Administrator':{mods:['dash','stu','org','att','stip','fb','bor','res','aud'],w:1,del:1,mem:1,nom:1},
 'CSDO Staff':{mods:['dash','stu','org','att','stip','fb','bor','res'],w:1,del:0,mem:1,nom:1},
 'Coach / Adviser':{mods:['dash','stu','org','att','stip','bor','res','note'],w:1,del:0,mem:0,nom:1},
 'Student':{mods:['dash','stu','org','att','stip','fb','bor','res','note'],w:0,del:0,mem:0,nom:0}};
const MODS={dash:'Home',stu:'Profiles',org:'Organization',att:'Attendance',stip:'Stipends',fb:'Feedback',note:'Notifications',bor:'Borrowing',res:'Reservation',aud:'Audit Trail'};
const LOAN_DAYS={Equipment:3,Costume:2,Prop:3};
const GWA_MAX=2.5,ATT_MIN=80,REC_MIN=75,STIP_AMT=3000;
const STIP_Q=[
 {t:'Discipline and conduct',o:['Often breaks rules or needs repeated warnings','Needs occasional reminders','Follows the rules consistently','Sets a good example for others']},
 {t:'Commitment to training or rehearsal',o:['Rarely gives full effort','Gives effort when reminded','Gives steady effort every session','Goes beyond what is asked']},
 {t:'Contribution to the team or group',o:['Rarely contributes','Contributes sometimes','Contributes regularly','Is among the top contributors']},
 {t:'Teamwork and leadership',o:['Often causes conflict','Works with others when assigned','Works well with everyone','Guides and supports teammates']},
 {t:'Representing the university',o:['Has not taken part in events','Took part in one event','Took part in several events','Led or excelled in events']}];
const GRAD_TERM='2nd Semester 2026-2027';
const DB={
 coaches:[{id:1,name:'Coach Reyes',email:'reyes@msunaawan.edu.ph',since:2019},{id:2,name:'Coach Tan',email:'tan@msunaawan.edu.ph',since:2021},{id:3,name:'Ms. Alvarez',email:'alvarez@msunaawan.edu.ph',since:2018}],
 students:[
  {id:1,sn:'2024-0112',name:'Ana Dela Cruz',course:'BS Information Technology',oid:1,yr:3},
  {id:2,sn:'2023-0458',name:'Marco Villanueva',course:'BS Business Administration',oid:2,yr:4,grad:{term:GRAD_TERM,at:1,sign:0}},
  {id:3,sn:'2025-0033',name:'Liza Montero',course:'BS Marine Biology',oid:4,yr:2},
  {id:4,sn:'2024-0291',name:'Paolo Ramirez',course:'BS Information Technology',oid:5,yr:3},
  {id:5,sn:'2022-0877',name:'Jia Lim',course:'BS Fisheries',oid:3,yr:4,grad:{term:GRAD_TERM,at:2,sign:0}},
  {id:6,sn:'2025-0101',name:'Mika Santos',course:'BS Education',oid:1,yr:2},
  {id:7,sn:'2023-0345',name:'Kyla Bautista',course:'BS Information Technology',oid:1,yr:4,grad:{term:GRAD_TERM,at:3,sign:0}},
  {id:8,sn:'2026-0007',name:'Rico Navarro',course:'BS Education',oid:0,yr:1}],
 orgs:[
  {id:1,name:'Basketball (Women)',kind:'Sports',coach:1,rules:['Attend at least 80% of practices each semester.','Keep a passing grade in all subjects to stay on the roster.','Wear the official uniform at games and tournaments.','Return borrowed equipment on the same day.'],chart:[{role:'Head Coach',k:'c',ref:1,l:0},{role:'Team Captain',k:'s',ref:1,l:1},{role:'Assistant Captain',k:'s',ref:7,l:2}]},
  {id:2,name:'Volleyball',kind:'Sports',coach:2,rules:['Be on time for every training session.','Inform the coach 24 hours before any absence.'],chart:[{role:'Head Coach',k:'c',ref:2,l:0},{role:'Team Captain',k:'s',ref:2,l:1}]},
  {id:3,name:'Swimming',kind:'Sports',coach:2,rules:['Complete the medical clearance before training.','Follow pool safety rules at all times.'],chart:[{role:'Head Coach',k:'c',ref:2,l:0},{role:'Team Captain',k:'s',ref:5,l:1}]},
  {id:4,name:'Dance Troupe',kind:'Cultural',coach:3,rules:['Attend all scheduled rehearsals.','Take care of borrowed costumes and props.','Represent the university with respect during performances.'],chart:[{role:'Adviser',k:'c',ref:3,l:0},{role:'Troupe Head',k:'s',ref:3,l:1}]},
  {id:5,name:'Chorale',kind:'Cultural',coach:3,rules:['Attend weekly vocal rehearsals.','Wear the official attire during performances.'],chart:[{role:'Adviser',k:'c',ref:3,l:0},{role:'Chorale Head',k:'s',ref:4,l:1}]}],
 awards:[{id:1,k:'s',ref:1,title:'Best Player, Women’s Basketball',year:YEAR,level:'Regional'},{id:2,k:'s',ref:2,title:'Champion, Intramurals Volleyball',year:YEAR-1,level:'University'},{id:3,k:'s',ref:3,title:'Gold, Cultural Dance Festival',year:YEAR,level:'Regional'},{id:4,k:'c',ref:1,title:'Coach of the Year',year:YEAR-1,level:'University'},{id:5,k:'s',ref:5,title:'Silver, 200m Freestyle',year:YEAR,level:'Regional'}],
 att:[{id:1,sid:1,oid:1,date:rel(-4),act:'Practice',p:1},{id:2,sid:6,oid:1,date:rel(-4),act:'Practice',p:1},{id:3,sid:7,oid:1,date:rel(-4),act:'Practice',p:1},{id:4,sid:2,oid:2,date:rel(-4),act:'Training',p:1},{id:5,sid:3,oid:4,date:rel(-3),act:'Rehearsal',p:0},{id:6,sid:1,oid:1,date:rel(-2),act:'Scrimmage',p:1},{id:7,sid:4,oid:5,date:rel(-2),act:'Rehearsal',p:1},{id:8,sid:5,oid:3,date:rel(-3),act:'Training',p:1}],
 items:[{id:1,tag:'BB-01',name:'Basketball',type:'Equipment',cond:'Good'},{id:2,tag:'BB-02',name:'Basketball',type:'Equipment',cond:'Good'},{id:3,tag:'BB-03',name:'Basketball',type:'Equipment',cond:'Fair'},{id:4,tag:'VN-01',name:'Volleyball net',type:'Equipment',cond:'Good'},{id:5,tag:'VN-02',name:'Volleyball net',type:'Equipment',cond:'Fair'},{id:6,tag:'BAR-S1',name:'Barong costume, size S',type:'Costume',cond:'Good'},{id:7,tag:'BAR-M1',name:'Barong costume, size M',type:'Costume',cond:'Good'},{id:8,tag:'BAR-L1',name:'Barong costume, size L',type:'Costume',cond:'Good'},{id:9,tag:'LAN-01',name:'Lantern prop',type:'Prop',cond:'Good'},{id:10,tag:'LAN-02',name:'Lantern prop',type:'Prop',cond:'Fair'}],
 loans:[{id:1,item:1,sid:2,cid:0,who:'Marco Villanueva',purpose:'Practice',sd:rel(-1),s:'09:00',due:rel(2),e:'09:00',st:'out'},{id:2,item:7,sid:3,cid:0,who:'Liza Montero',purpose:'Dance rehearsal',sd:rel(-5),s:'10:00',due:rel(-3),e:'10:00',st:'out'},{id:3,item:2,sid:1,cid:0,who:'Ana Dela Cruz',purpose:'Extra shooting practice',sd:rel(-2),s:'08:00',due:rel(1),e:'08:00',st:'out'},{id:4,item:4,sid:1,cid:0,who:'Ana Dela Cruz',purpose:'Volleyball cross-training',sd:null,s:null,due:null,e:null,st:'pending'}],
 res:[{id:1,fac:'Gymnasium',sd:rel(0),s:'14:00',ed:rel(0),e:'16:00',by:'Basketball (Women)',who:'coach',req:'Coach Reyes',st:'approved',file:{name:'Basketball practice approval.pdf',size:96000,type:'application/pdf'}},
 {id:2,fac:'Gymnasium',sd:rel(3),s:'13:00',ed:rel(3),e:'15:00',by:'Volleyball',who:'staff',req:'CSDO Staff',st:'approved',file:null},
 {id:3,fac:'Cultural Hall',sd:rel(4),s:'09:00',ed:rel(6),e:'12:00',by:'Dance Troupe',who:'staff',req:'CSDO Staff',st:'approved',file:null},
 {id:4,fac:'Gymnasium',sd:rel(5),s:'14:00',ed:rel(5),e:'16:00',by:'Basketball (Women)',who:'student',req:'Ana Dela Cruz',st:'pending',file:{name:'Request letter.pdf',size:72000,type:'application/pdf'}},
 {id:5,fac:'Gymnasium',sd:rel(-2),s:'08:00',ed:rel(-2),e:'10:00',by:'Basketball (Women)',who:'coach',req:'Coach Reyes',st:'approved',file:{name:'Practice permit.pdf',size:64000,type:'application/pdf'}},
 {id:6,fac:'Track Oval',sd:rel(1),s:'06:00',ed:rel(1),e:'08:00',by:'Basketball (Women)',who:'student',req:'Ana Dela Cruz',st:'approved',file:{name:'Conditioning permit.pdf',size:58000,type:'application/pdf'}}],
 events:[{id:1,title:'Intramurals Opening Ceremony',date:rel(3),time:'08:00',oid:0},{id:2,title:'Varsity Volleyball Tryouts',date:rel(4),time:'15:00',oid:2},{id:3,title:'Cultural Night Rehearsal',date:rel(6),time:'17:00',oid:4},{id:4,title:'Stipend Release Day',date:rel(12),time:'09:00',oid:0},{id:5,title:'Regional Sports Meet',date:rel(19),time:'07:00',oid:1}],
 stip:[{id:1,sid:1,period:'1st Semester 2026-2027',amt:3000,st:'Approved',by:'Coach Reyes'},{id:2,sid:2,period:'1st Semester 2026-2027',amt:3000,st:'Approved',by:'Coach Tan'},{id:3,sid:5,period:'1st Semester 2026-2027',amt:3000,st:'Approved',by:'Coach Tan'}],
 grades:[{id:1,sid:1,period:'1st Semester 2026-2027',gwa:1.75,clear:1,by:'Coach Reyes'},{id:2,sid:2,period:'1st Semester 2026-2027',gwa:2.0,clear:1,by:'Coach Tan'},{id:3,sid:3,period:'1st Semester 2026-2027',gwa:2.3,clear:1,by:'Ms. Alvarez'},{id:4,sid:4,period:'1st Semester 2026-2027',gwa:2.7,clear:1,by:'Ms. Alvarez'},{id:5,sid:5,period:'1st Semester 2026-2027',gwa:1.9,clear:1,by:'Coach Tan'},{id:6,sid:6,period:'1st Semester 2026-2027',gwa:2.1,clear:1,by:'Coach Reyes'},{id:7,sid:7,period:'1st Semester 2026-2027',gwa:1.9,clear:1,by:'Coach Reyes'}],
 qs:[{id:1,sid:1,period:'1st Semester 2026-2027',ans:[4, 3, 4, 3, 3],pct:85,by:'Coach Reyes'},{id:2,sid:2,period:'1st Semester 2026-2027',ans:[3, 3, 3, 4, 3],pct:80,by:'Coach Tan'},{id:3,sid:4,period:'1st Semester 2026-2027',ans:[3, 3, 3, 3, 3],pct:75,by:'Ms. Alvarez'},{id:4,sid:5,period:'1st Semester 2026-2027',ans:[4, 4, 3, 3, 3],pct:85,by:'Coach Tan'},{id:5,sid:6,period:'1st Semester 2026-2027',ans:[3, 3, 4, 3, 3],pct:80,by:'Coach Reyes'},{id:6,sid:7,period:'1st Semester 2026-2027',ans:[4, 3, 3, 4, 3],pct:85,by:'Coach Reyes'}],
 fb:[{id:1,sid:2,coach:2,period:'1st Semester 2026-2027',r:'Good',text:'Always on time and fair to everyone.',date:rel(-14)},{id:2,sid:3,coach:3,period:'1st Semester 2026-2027',r:'Good',text:'',date:rel(-13)},{id:3,sid:4,coach:3,period:'1st Semester 2026-2027',r:'Bad',text:'Rehearsals often end late.',date:rel(-12)},{id:4,sid:6,coach:1,period:'1st Semester 2026-2027',r:'Good',text:'Explains drills clearly.',date:rel(-12)},{id:5,sid:7,coach:1,period:'1st Semester 2026-2027',r:'Good',text:'',date:rel(-11)},{id:6,sid:5,coach:2,period:'1st Semester 2026-2027',r:'Good',text:'Helps us improve every week.',date:rel(-10)}],
 notes:[],
 aud:[]};
const FACS=['Gymnasium','Cultural Hall','Swimming Pool','Track Oval'];
/* Shared screen state. These live on globalThis so every script can read and change them. */
Object.assign(globalThis,{me:null,view:'dash',arg:null,tries:0,locked:0});
const P='1st Semester 2026-2027';

/* Share this file's names with the other scripts (see README, "How the scripts connect"). */
Object.assign(globalThis,{TODAY, YEAR, rel, USERS, PERM, MODS, LOAN_DAYS, GWA_MAX, ATT_MIN, REC_MIN, STIP_AMT, STIP_Q, GRAD_TERM, DB, FACS, P});
