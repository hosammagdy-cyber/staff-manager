/* Package 02 fictional adapters: no network, persistent storage, or production mutation. */
(function(g){'use strict';
const screens={accommodation:['Accommodation','السكن'],tasks:['Tasks','المهام'],assistant:['Assistant','المساعد'],inventory:['Inventory','المخازن']};
const bedStates={late:['Overdue return','عودة متأخرة'],departed:['Departed, bed still assigned','غادر وما زال له سرير'],empty:['Empty beds','أسرّة فارغة'],leave:['On leave','في إجازة'],occupied:['Occupied','مشغولة'],single:['Single room allocation','مخصصة لغرفة فردية'],all:['Total','الإجمالي']};
const taskStates={overdue:['Overdue','متأخرة'],today:['Due today','مستحقة اليوم'],upcoming:['Upcoming','قادمة'],done:['Done','مكتملة'],all:['All tasks','كل المهام']};
const stockStates={out:['Out of stock','نافد'],critical:['Critical','حرج'],low:['Low stock','رصيد منخفض'],healthy:['Healthy','متوفر'],all:['All items','كل الأصناف']};
const permitted={accommodation:['owner','pm','acc'],tasks:['owner','pm','lead','planner','employee'],store:['owner','pm','division','keeper','controller'],materials:['owner','pm','division','materials','controller']};
const stateKeys=['ready','loading','empty','error','denied']; const text=(v)=>typeof v==='string'?v:'';
function projects(s,f){return f.project?s.actor.projects.filter(x=>x===f.project):s.actor.projects.slice()}
function access(s,screen,kind){return s?.fictional===true&&!!s.actor&&(screen==='assistant'||(permitted[screen==='inventory'?kind:screen]||[]).includes(s.actor.role));}
function base(s,screen,f){if(!access(s,screen,f.kind)||!projects(s,f).length)return 'denied';const k=screen==='inventory'?f.kind:screen;return stateKeys.includes(s.sources[k]?.state)?s.sources[k].state:'error';}
const matching=(q,...a)=>!q||a.filter(v=>v!==undefined).join(' ').toLocaleLowerCase().includes(q.trim().toLocaleLowerCase());
function read(s,screen,f){const state=base(s,screen,f);if(state!=='ready')return{state,rows:[],cards:[],projects:projects(s,f)};const P=projects(s,f),a=s.actor,role=a.role,q=f.query,stamp=s.sources[screen==='inventory'?f.kind:screen]?.updated;
 if(typeof stamp!=='string'||!stamp)return {state:'error',rows:[],cards:[],projects:P};let rows=[],cards=[],extra={};
 if(screen==='accommodation'){
  const beds=s.beds.filter(b=>P.includes(b.project)); const full=role==='owner'||role==='acc';
  if(P.some(k=>!Number.isSafeInteger(s.capacity[k])||s.capacity[k]<0))return{state:'error',rows:[],cards:[],projects:P};
  const registered=P.reduce((n,k)=>n+s.capacity[k],0);extra={registered,listed:beds.length,delta:registered-beds.length,full};
  rows=beds.filter(b=>full||['late','departed','empty','leave'].includes(b.status)).filter(b=>full?matching(q,b.project,b.id,b.building,b.number,b.name):matching(q,b.project,b.status)).map((b,i)=>full?({key:b.id,id:b.id,project:b.project,status:b.status,name:b.name,number:b.number,building:b.building,room:b.room,returnDate:b.returnDate}):({key:`exception-${i+1}`,project:b.project,status:b.status}));cards=['late','departed','empty','leave','all'];
 }
 if(screen==='tasks'){
  rows=s.tasks.filter(r=>P.includes(r.project)).filter(r=>role==='employee'?r.assignee===a.id:role==='lead'?r.team===a.team:true).filter(r=>matching(q,r.id,r.title,r.name,r.assignee,r.project)).map(r=>({key:r.id,id:r.id,project:r.project,state:r.state,status:r.state==='done'?'done':r.due<s.day?'overdue':r.due===s.day?'today':'upcoming',title:r.title,assignee:r.assignee,name:r.name,team:r.team,creator:r.creator,due:r.due,priority:r.priority,...((role==='owner'||r.assignee===a.id||r.creator===a.id||(role==='lead'&&r.team===a.team))?{note:r.note,fileLabel:r.fileLabel}:{})}));
  rows.sort((x,y)=>{const a=['overdue','today','upcoming','done'];return a.indexOf(x.status)-a.indexOf(y.status)||x.due.localeCompare(y.due)});cards=['overdue','today','upcoming','done','all'];
 }
 if(screen==='inventory'){
  rows=s.stock.filter(r=>P.includes(r.project)&&r.kind===f.kind).filter(r=>matching(q,r.id,r.label,r.project)).map(r=>({key:r.project+'|'+r.id,id:r.id,project:r.project,status:r.qty===0?'out':r.qty<=r.critical?'critical':r.qty<=r.low?'low':'healthy',label:r.label,qty:r.qty,kind:r.kind}));rows.sort((x,y)=>['out','critical','low','healthy'].indexOf(x.status)-['out','critical','low','healthy'].indexOf(y.status)||x.label.localeCompare(y.label));cards=['out','critical','low','healthy','all'];extra={movement:canMove(a,f.kind)};
 }
 if(screen==='assistant')return {state:'ready',rows:[],cards:[],projects:P,stamp};
 const k=f.status||'all';const selected=k==='all'?rows:rows.filter(r=>r.status===k);return {state:selected.length?'ready':'empty',rows:selected,counts:Object.fromEntries(cards.map(c=>[c,c==='all'?rows.length:rows.filter(x=>x.status===c).length])),cards,projects:P,stamp,...extra};}
function canMove(a,kind){return a.role==='owner'||a.role==='controller'||(a.role==='keeper'&&kind==='store')||(a.role==='materials'&&kind==='materials');}
function assistant(s,f,topic){if(base(s,'assistant',f)!=='ready')return{state:'error',rows:[]};if(!['my_tasks','my_due','my_overdue'].includes(topic))return{state:'denied',rows:[]};const P=projects(s,f),q=s.tasks.filter(x=>x.assignee===s.actor.id&&P.includes(x.project)&&x.state!=='done'&&(topic==='my_tasks'||(topic==='my_due'?x.due===s.day:x.due<s.day)));return {state:q.length?'ready':'empty',rows:q.map(({id,title,due,project})=>({id,title,due,project}))};}
function taskAction(s,task){const a=s.actor;return{create:['owner','lead','planner'].includes(a.role),status:!!task&&a.projects.includes(task.project)&&(a.role==='owner'||(a.role==='lead'&&task.team===a.team)||task.creator===a.id),detail:!!task?.note};}
function movement(s,f,entry){const a=s.actor;if(base(s,'inventory',f)!=='ready'||!canMove(a,f.kind)||!Number.isSafeInteger(entry.qty)||entry.qty<1||!['receive','issue','transfer'].includes(entry.action)||!a.projects.includes(entry.from))return null;
 const x=s.stock.find(r=>r.kind===f.kind&&r.project===entry.from&&r.id===entry.id);if(!x||(entry.action!=='receive'&&x.qty<entry.qty))return null;if(entry.action==='transfer'&&(entry.to===entry.from||!s.actor.projects.includes(entry.to)||!s.stock.some(r=>r.kind===f.kind&&r.project===entry.to&&r.id===entry.id)))return null;
 return{kind:f.kind,action:entry.action,id:x.id,from:x.project,to:entry.action==='transfer'?entry.to:null,qty:entry.qty,before:x.qty,after:x.qty+(entry.action==='receive'?entry.qty:-entry.qty),requester:a.id,state:entry.action==='transfer'?'independent-review':'fixture-confirmation'};}
function confirmFixture(s,p,reviewer=null){if(!p||s.fictional!==true)return null;const stock=s.stock.map(x=>({...x}));const a=s.actor,x=stock.find(r=>r.kind===p.kind&&r.id===p.id&&r.project===p.from);if(!x||x.qty!==p.before||a.id!==p.requester||!canMove(a,p.kind))return null;let y=null;
 if(p.action==='transfer'){if(!reviewer||reviewer.id===p.requester||!['owner','controller'].includes(reviewer.role)||!reviewer.projects.includes(p.from)||!reviewer.projects.includes(p.to))return null;y=stock.find(r=>r.kind===p.kind&&r.id===p.id&&r.project===p.to);if(!y)return null;}
 x.qty=p.after;if(y)y.qty+=p.qty;return{stock,event:{...p,state:'fictional-recorded',reviewer:reviewer?.id||null}};}
function reverseFixture(s,event,reviewer,ledger){if(s.fictional!==true||event?.action!=='transfer'||!event.ref||ledger.some(e=>e.reverses===event.ref))return null;
 const a=s.actor;if(!reviewer||reviewer.id===a.id||!['owner','controller'].includes(a.role)||!['owner','controller'].includes(reviewer.role)||![event.from,event.to].every(k=>a.projects.includes(k)&&reviewer.projects.includes(k)))return null;
 const stock=s.stock.map(x=>({...x})),source=stock.find(r=>r.kind===event.kind&&r.id===event.id&&r.project===event.from),dest=stock.find(r=>r.kind===event.kind&&r.id===event.id&&r.project===event.to);if(!source||!dest||dest.qty<event.qty)return null;
 source.qty+=event.qty;dest.qty-=event.qty;return{stock,event:{...event,action:'reversal',from:event.to,to:event.from,reverses:event.ref,reviewer:reviewer.id,requester:a.id,state:'fictional-recorded'}};}
Object.defineProperty(g,'HRP02Model' ,{value:Object.freeze({screens,bedStates,taskStates,stockStates,read,access,assistant,taskAction,movement,confirmFixture,reverseFixture})});})(globalThis);
