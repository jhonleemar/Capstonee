/* CSDO-OMS | Demo data, roles and permissions. Replace with API calls when a backend exists */
const TODAY='2026-10-24';
const USERS={admin:{pw:'admin123',role:'Administrator',name:'Admin CSDO'},staff:{pw:'staff123',role:'CSDO Staff',name:'Staff Member'},coach:{pw:'coach123',role:'Coach / Adviser',name:'Coach Reyes',cid:1},registrar:{pw:'registrar123',role:'Registrar',name:'Registrar Office'},student:{pw:'student123',role:'Student',name:'Ana Dela Cruz',sid:1}};
const PERM={
 'Administrator':{mods:['dash','stu','org','att','stip','fb','bor','res','aud'],w:1,del:1,mem:1,nom:1},
 'CSDO Staff':{mods:['dash','stu','org','att','stip','fb','bor','res'],w:1,del:0,mem:1,nom:1},
 'Coach / Adviser':{mods:['dash','stu','org','att','stip','bor','res','note'],w:1,del:0,mem:0,nom:1},
 'Student':{mods:['dash','stu','org','att','stip','fb','bor','res','note'],w:0,del:0,mem:0,nom:0},
 'Registrar':{mods:['dash','stip'],w:0,del:0,mem:0,nom:0}};
const MODS={dash:'Home',stu:'Profiles',org:'Organization',att:'Attendance',stip:'Stipends',fb:'Feedback',note:'Notifications',bor:'Borrowing',res:'Reservation',aud:'Audit Trail'};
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
 awards:[{id:1,k:'s',ref:1,title:'Best Player, Women’s Basketball',year:2026,level:'Regional'},{id:2,k:'s',ref:2,title:'Champion, Intramurals Volleyball',year:2025,level:'University'},{id:3,k:'s',ref:3,title:'Gold, Cultural Dance Festival',year:2026,level:'Regional'},{id:4,k:'c',ref:1,title:'Coach of the Year',year:2025,level:'University'},{id:5,k:'s',ref:5,title:'Silver, 200m Freestyle',year:2026,level:'Regional'}],
 att:[{id:1,sid:1,oid:1,date:'2026-10-20',act:'Practice',p:1},{id:2,sid:6,oid:1,date:'2026-10-20',act:'Practice',p:0},{id:3,sid:7,oid:1,date:'2026-10-20',act:'Practice',p:1},{id:4,sid:2,oid:2,date:'2026-10-20',act:'Training',p:1},{id:5,sid:3,oid:4,date:'2026-10-21',act:'Rehearsal',p:0},{id:6,sid:1,oid:1,date:'2026-10-22',act:'Scrimmage',p:1},{id:7,sid:4,oid:5,date:'2026-10-22',act:'Rehearsal',p:1}],
 items:[{id:1,tag:'BB-01',name:'Basketball',type:'Equipment',cond:'Good'},{id:2,tag:'BB-02',name:'Basketball',type:'Equipment',cond:'Good'},{id:3,tag:'BB-03',name:'Basketball',type:'Equipment',cond:'Fair'},{id:4,tag:'VN-01',name:'Volleyball net',type:'Equipment',cond:'Good'},{id:5,tag:'VN-02',name:'Volleyball net',type:'Equipment',cond:'Fair'},{id:6,tag:'BAR-S1',name:'Barong costume, size S',type:'Costume',cond:'Good'},{id:7,tag:'BAR-M1',name:'Barong costume, size M',type:'Costume',cond:'Good'},{id:8,tag:'BAR-L1',name:'Barong costume, size L',type:'Costume',cond:'Good'},{id:9,tag:'LAN-01',name:'Lantern prop',type:'Prop',cond:'Good'},{id:10,tag:'LAN-02',name:'Lantern prop',type:'Prop',cond:'Fair'}],
 loans:[{id:1,item:1,sid:2,who:'Marco Villanueva',purpose:'Practice',due:'2026-10-26',st:'out'},{id:2,item:7,sid:3,who:'Liza Montero',purpose:'Dance rehearsal',due:'2026-10-21',st:'out'},{id:3,item:2,sid:1,who:'Ana Dela Cruz',purpose:'Extra shooting practice',due:'2026-10-30',st:'pending'}],
 res:[{id:1,fac:'Gymnasium',date:'2026-10-27',s:'08:00',e:'10:00',by:'Basketball (Women)',who:'staff',req:'CSDO Staff',st:'approved'},{id:2,fac:'Gymnasium',date:'2026-10-27',s:'13:00',e:'15:00',by:'Volleyball',who:'staff',req:'CSDO Staff',st:'approved'},{id:3,fac:'Cultural Hall',date:'2026-10-28',s:'09:00',e:'12:00',by:'Dance Troupe',who:'staff',req:'CSDO Staff',st:'approved'},{id:4,fac:'Gymnasium',date:'2026-10-29',s:'14:00',e:'16:00',by:'Basketball (Women)',who:'student',req:'Ana Dela Cruz',st:'pending'}],
 events:[{id:1,title:'Intramurals Opening Ceremony',date:'2026-10-27',time:'08:00',oid:0},{id:2,title:'Varsity Volleyball Tryouts',date:'2026-10-28',time:'15:00',oid:2},{id:3,title:'Cultural Night Rehearsal',date:'2026-10-30',time:'17:00',oid:4},{id:4,title:'Stipend Release Day',date:'2026-11-05',time:'09:00',oid:0},{id:5,title:'Regional Sports Meet',date:'2026-11-12',time:'07:00',oid:1}],
 stip:[{id:1,sid:1,period:'1st Semester 2026-2027',amt:3000,st:'Released',by:'Coach Reyes',gwa:1.75,clear:1,elig:1,date:'2026-10-15'},{id:2,sid:2,period:'1st Semester 2026-2027',amt:3000,st:'Released',by:'Coach Tan',gwa:2.0,clear:1,elig:1,date:'2026-10-15'},{id:3,sid:5,period:'1st Semester 2026-2027',amt:3000,st:'Nominated',by:'Coach Tan'},{id:4,sid:6,period:'1st Semester 2026-2027',amt:3000,st:'Awaiting registrar',by:'Coach Reyes'},{id:5,sid:7,period:'1st Semester 2026-2027',amt:3000,st:'Verified',by:'Coach Reyes',gwa:1.9,clear:1,elig:1}],
 fb:[{id:1,sid:2,coach:2,period:'1st Semester 2026-2027',r:'Good',text:'Always on time and fair to everyone.',date:'2026-10-10'},{id:2,sid:3,coach:3,period:'1st Semester 2026-2027',r:'Good',text:'',date:'2026-10-11'},{id:3,sid:4,coach:3,period:'1st Semester 2026-2027',r:'Bad',text:'Rehearsals often end late.',date:'2026-10-12'},{id:4,sid:6,coach:1,period:'1st Semester 2026-2027',r:'Good',text:'Explains drills clearly.',date:'2026-10-12'},{id:5,sid:7,coach:1,period:'1st Semester 2026-2027',r:'Good',text:'',date:'2026-10-13'},{id:6,sid:5,coach:2,period:'1st Semester 2026-2027',r:'Good',text:'Helps us improve every week.',date:'2026-10-14'}],
 notes:[{id:1,to:'s:1',kind:'ok',tag:'Released',text:'Your stipend (₱3,000) has been released.',date:'2026-10-15',read:0}],
 aud:[]};
const FACS=['Gymnasium','Cultural Hall','Swimming Pool','Track Oval'];
let me=null,view='dash',arg=null,tries=0,locked=0;
const P='1st Semester 2026-2027';
