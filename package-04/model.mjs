// Package 04 fixture model. This module has no network, persistence, or device APIs.
const freeze = x => Object.freeze(x);
const roster=freeze({e1:['Lina Hart','970001','A'],e2:['Omar Field','970002','A'],e3:['Nora Vale','970003','B'],px:['Mira Stone','970099','A']});
const projects=freeze({A:'Harbor Works',B:'Dune Extension'});
const roles=freeze(Object.fromEntries(Object.entries({owner:['o','*'],backup:['o','*'],pm:['pm','A'],planner:['po','A'],lead:['tl','A'],pay:['pay','A'],fin:['fa','A'],delegate:['de','A'],employee:['e1','A'],employee2:['e3','B'],admin:['adm','A']}).map(([k,v])=>[k,freeze(v)])));
const updated='2026-12-17T15:00:00+03:00';
const who=k=>Object.hasOwn(roles,k)?roles[k][0]:'';
const owner=k=>who(k)==='o';
const employee=k=>['employee','employee2'].includes(k);
const allowed=(k,p)=>Object.hasOwn(projects,p)&&(owner(k)||roles[k]?.[1]===p);
const scope=(k,p,e)=>allowed(k,p)&&(e!=='px'||owner(k))&&(!employee(k)||who(k)===e);
const payAmount=k=>owner(k)||['pay','fin'].includes(k);
const canReport=(k,report)=>report==='leave'?(owner(k)||k==='pm'||employee(k)):report==='payroll'&&(payAmount(k)||k==='pm');
const canPlan=k=>!!who(k)&&!['admin','pay','fin'].includes(k);
const canAudit=k=>owner(k)||employee(k)||['pm','lead','pay','fin'].includes(k);
const rr=(id,e,p,period,status,inSnapshot=true,amount=null)=>freeze({id,e,p,period,status,inSnapshot,amount});
const sources=freeze({leave:freeze([rr('LV-431','e1','A','dec','ready'),rr('LV-432','e2','A','dec','review'),rr('LV-433','e1','A','dec','waiting',false),rr('LV-434','e3','B','dec','ready'),rr('LV-436','e1','A','nov','ready'),rr('LV-438','px','A','dec','ready')]),payroll:freeze([rr('PR-581','e1','A','dec','ready',true,810000),rr('PR-582','e2','A','dec','review',true,735000),rr('PR-583','e1','A','dec','waiting',true,827000),rr('PR-584','e3','B','dec','ready',true,692000),rr('PR-585','px','A','dec','ready',true,914000),rr('PR-586','e1','A','nov','ready',true,790000)])});
const states=freeze(['review','waiting','ready']);
const names=freeze({leave:'Leave Readiness Report',payroll:'Payroll Readiness Report'});
const dateOK=d=>/^2026-(11|12)-\d\d$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const fixText=x=>typeof x==='string'?x.trim().slice(0,160):'';
const person=e=>Object.hasOwn(roster,e)?`${roster[e][0]} (${roster[e][1]})`:'';
const planTable=()=>new Map([
 ['PL-101',{kind:'plan',title:'North Jetty Staffing Plan',p:'A',e:'e1',author:'o',lead:'o',status:'review',due:'2026-12-23',impact:true,delegated:true}],
 ['PL-103',{kind:'plan',title:'Harbor Training Plan',p:'A',e:'e1',author:'e1',lead:'e1',status:'approved',due:'2026-12-26',impact:true}],
 ['PL-104',{kind:'plan',title:'Project Readiness Coordination',p:'A',multi:['A','B'],e:'e1',author:'tl',lead:'tl',status:'review',due:'2026-12-28',impact:true}],
 ['PL-102',{kind:'plan',title:'Dune Yard Readiness Plan',p:'B',e:'e3',author:'o',lead:'o',status:'draft',due:'2026-12-30',impact:true}],
 ['TK-211',{kind:'task',title:'Check Shift Coverage',p:'A',e:'e1',author:'tl',lead:'tl',status:'blocked',due:'2026-12-18',impact:false}],
 ['TK-212',{kind:'task',title:'Review Shift Handover',p:'A',e:'e2',author:'e2',lead:'e2',status:'active',due:'2026-12-20',impact:false}]
].map(([id,r])=>[id,{...r,id,original:freeze({due:r.due,status:r.status}),revisions:[],history:[]} ]));
const settingsGroups=freeze(['account','app','system','backup','security','quality']);
const backupSample=freeze({lastAttempt:freeze({time:'2026-12-17T14:00:00+03:00',result:'Failed integrity check'}), lastConfirmedSuccess:freeze({time:'2026-12-16T14:00:00+03:00',scope:'Fictional database, roles/grants, audit events and stored files'}), restoreTest:freeze({time:'2026-12-15T10:00:00+03:00',result:'Passed isolated fixture restore',scope:'Database, permissions, audit samples, file checksums'}), excelIsFullBackup:false});
export function makeFixture(clock=()=>new Date().toISOString()){
 const plans=planTable(), audit=[], approvals=new Map();
 function append(type,domain,role,r,note='',link='',sensitive=''){
  const event=freeze({id:`AU-${audit.length+1}`,type,domain,p:r.p,e:r.e||'',period:r.period||(r.due?.includes('-11-')?'nov':'dec'),actor:who(role),record:r.id,at:clock(),note,link,sensitive});audit.push(event);return event.id;
 }
 append('correction','leave','employee',{p:'A',e:'e1',id:'LV-431'},'Corrected reference date; original retained.');
 append('review','payroll','pay',{p:'A',e:'e2',id:'PR-582'},'Reviewed a payroll exception.','','735.000 KWD');
 function reports(role,{report='leave',p='A',period='dec',status='all',q=''}={}){
  if(!canReport(role,report)||!allowed(role,p)||!['dec','nov'].includes(period)||!['all',...states].includes(status))return null;
  const amountAllowed=report==='payroll'&&payAmount(role),countsOnly=report==='payroll'&&role==='pm',query=fixText(q).toLowerCase();
  const rows=sources[report].filter(r=>r.p===p&&r.period===period&&scope(role,p,r.e)&&(!query||(countsOnly?[r.status,names[report],projects[p]]:[r.id,r.status,person(r.e)]).some(x=>x.toLowerCase().includes(query))));
  const snapshot=rows.filter(x=>x.inSnapshot),active=(status==='all'?snapshot:snapshot.filter(x=>x.status===status));
  return {name:names[report],report,p,period,updated,countsOnly,status, snapshotTotal:snapshot.length,sourceTotal:rows.length,discrepancy:rows.length-snapshot.length,reconciled:rows.length===snapshot.length,counts:states.map(s=>({status:s,count:snapshot.filter(x=>x.status===s).length})),rows:countsOnly?[]:active.map(x=>({id:x.id,employee:person(x.e),status:x.status,...(amountAllowed?{amount:x.amount}:{} )})),sourceMissing:countsOnly?[]:rows.filter(x=>!x.inSnapshot).map(x=>x.id)};
 }
 function selection(role,criteria,method,fields){
  const r=reports(role,criteria);if(!r||!r.reconciled||!['csv','print','share'].includes(method)||(!owner(role)&&role!=='pm'&&!payAmount(role)))return null;
  if(!Array.isArray(fields)||!fields.length||new Set(fields).size!==fields.length)return null;
  const gated=fields.includes('amount');const permitted=r.countsOnly?['status','count']:r.report==='payroll'&&payAmount(role)?['id','employee','status','amount']:['id','employee','status'];
  if(fields.some(f=>!permitted.includes(f))||(r.countsOnly&&method==='csv'&&!owner(role))||(method==='share'&&fields.includes('employee'))||(!gated&&!owner(role)&&role!=='pm')||(gated&&!payAmount(role)))return null;
  const values=(r.countsOnly?r.counts.filter(x=>r.status==='all'||x.status===r.status):r.rows).map(x=>fields.map(f=>x[f]));if(!values.length)return null;
  const signature=JSON.stringify([who(role),method,r.report,r.p,r.period,r.status,fixText(criteria.q),r.updated,fields,values]);
  return {r,values,signature,gated,fields:[...fields]};
 }
 function requestOutput(role,criteria,method,fields){
  const s=selection(role,criteria,method,fields);
  if(!s?.gated||[...approvals.values()].some(a=>a.signature===s.signature&&a.state!=='used'))return null;
  const id=`PAY-${approvals.size+1}`;const a={id,requester:who(role),p:s.r.p,period:s.r.period,method,fields:[...s.fields],snapshot:s.r.updated,signature:s.signature,state:'pending'};approvals.set(id,a);
  append('request','payroll',role,a,`${method}; fields: ${s.fields.join(', ')}`);return id;
 }
 function reviewQueue(role){return [...approvals.values()].filter(a=>allowed(role,a.p)&&(owner(role)||role==='fin'||who(role)===a.requester)).map(({signature,...a})=>({...a,fields:[...a.fields]}));}
 function approveOutput(role,id){
  const a=approvals.get(id);if(!a||a.state!=='pending'||!allowed(role,a.p)||a.requester===who(role)||(!owner(role)&&role!=='fin'))return false;
  a.state='approved';a.approvedBy=who(role);append('approval','payroll',role,a,'Independent one-time sample output approval.');return true;
 }
 function prepareOutput(role,criteria,method,fields,id){
  const s=selection(role,criteria,method,fields);if(!s)return null;
  if(s.gated){const a=approvals.get(id);if(!a||a.state!=='approved'||a.signature!==s.signature||a.approvedBy===who(role))return null;a.state='used';}
  const trace=append('output',s.r.report,role,{id:s.r.name,p:s.r.p,period:s.r.period},`${method}; fields: ${s.fields.join(', ')}`,s.gated?id:'');
  return {fixture:true,name:s.r.name,p:s.r.p,period:s.r.period,source:s.r.name,updated:s.r.updated,method,fields:s.fields,values:s.values,trace};
 }
 function planScope(role,r){return !!r&&canPlan(role)&&scope(role,r.p,r.e)&&(r.multi||[r.p]).every(p=>allowed(role,p))&&(!employee(role)||r.kind==='task'||r.author===who(role));}
 function reviewer(role,r){return planScope(role,r)&&r.kind==='plan'&&r.status==='review'&&![r.author,r.lead,r.revisions.at(-1)?.by].includes(who(role))&&(r.author==='o'?r.delegated===true&&role==='delegate':r.multi?owner(role):role==='pm');}
 const canCorrect=(role,r)=>planScope(role,r)&&(r.kind==='task'?r.lead===who(role):r.author===who(role)||(role==='lead'&&r.e==='e1'));
 function planRows(role,{p='A',period='dec'}={}){return [...plans.values()].filter(r=>r.p===p&&(r.due.includes('-11-')?'nov':'dec')===period&&planScope(role,r)).map(r=>({...structuredClone(r),canCorrect:canCorrect(role,r),canReview:reviewer(role,r),executable:r.kind==='task'||r.status==='approved'}));}
 function draftOptions(role,p){
  if(!allowed(role,p)||!canPlan(role)||(!owner(role)&&!['pm','lead','employee','employee2'].includes(role)))return [];
  return Object.entries(roster).filter(([e,r])=>r[2]===p&&e!=='px'&&(!employee(role)||e===who(role))).map(([e])=>({e,label:person(e)}));
 }
 function createDraft(role,{p,e,title,due,reason}){
  const name=fixText(title),note=fixText(reason);if(!draftOptions(role,p).some(x=>x.e===e)||!dateOK(due)||!name||!note)return null;
  const id=`PL-${210+plans.size}`,r={id,kind:'plan',title:name,p,e,author:who(role),lead:who(role),due,impact:true,status:'draft',original:freeze({due,status:'draft'}),revisions:[],history:[]};
  plans.set(id,r);r.history.push(append('draft','planning',role,r,note));return id;
 }
 function submitDraft(role,id,reason){
  const r=plans.get(id),note=fixText(reason);if(!planScope(role,r)||r.kind!=='plan'||r.author!==who(role)||r.status!=='draft'||!note)return false;
  r.status='review';r.history.push(append('request','planning',role,r,note,r.history.at(-1)||''));return true;
 }
 function correct(role,id,due,reason){
  const r=plans.get(id),note=fixText(reason);if(!canCorrect(role,r)||!dateOK(due)||!note||due===(r.revisions.at(-1)?.due??r.due))return false;
  const link=append('correction','planning',role,r,note,r.history.at(-1)||'');r.history.push(link);
  if(r.kind==='plan'){r.revisions.push(freeze({due,by:who(role),link}));if(r.status!=='draft')r.status='review';}else r.due=due;return true;
 }
 function approvePlan(role,id,reason){
  const r=plans.get(id),note=fixText(reason);if(!reviewer(role,r)||!note)return false;
  r.history.push(append('approval','planning',role,r,note,r.history.at(-1)||''));r.due=r.revisions.at(-1)?.due||r.due;r.status='approved';return true;
 }
 function activity(role,{p='A',period='dec'}={}){
  if(!canAudit(role)||!allowed(role,p))return [];
  return audit.filter(x=>x.p===p&&x.period===period&&scope(role,p,x.e)&&(!plans.has(x.record)||planScope(role,plans.get(x.record)))&&(x.domain!=='payroll'||payAmount(role))).map(({sensitive,note,...x})=>({...x,...(!employee(role)?{note}:{}),...(sensitive&&payAmount(role)?{sensitive}:{})}));
 }
 function lastUpdate(role,module,{p,period,report}={}){
  if(module==='reports')return reports(role,{p,period,report})?.updated||'';
  if(!allowed(role,p))return '';
  const events=module==='planning'?audit.filter(x=>x.domain==='planning'&&x.p===p&&x.period===period&&planScope(role,plans.get(x.record))):module==='activity'?activity(role,{p,period}):[];
  return [updated,...events.map(x=>x.at)].sort((a,b)=>Date.parse(b)-Date.parse(a))[0];
 }
 const groups=role=>!who(role)?[]:owner(role)?[...settingsGroups]:['account','app'];
 const backup=role=>owner(role)?structuredClone(backupSample):null;
 const retention=role=>canAudit(role)?{minimumDesignYears:2,policyVerified:false,mutable:false}:null;
 const modules=role=>!who(role)?[]:[...(canReport(role,'leave')||canReport(role,'payroll')?['reports']:[]),...(canPlan(role)?['planning']:[]),...(canAudit(role)?['activity']:[])];
 return freeze({reports,requestOutput,reviewQueue,approveOutput,prepareOutput,planRows,draftOptions,createDraft,submitDraft,correct,approvePlan,activity,lastUpdate,groups,backup,retention,modules});
}
export {roles,projects,person,states,canReport};
