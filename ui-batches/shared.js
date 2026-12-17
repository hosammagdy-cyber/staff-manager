/* Presentation only. Receives counts already reduced by each native screen. No data access. */
(function(root){'use strict';
 const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const attrs=new Set(['data-sf','data-ds','data-lst','data-hl','data-p04-metric']);
 const states={loading:['Loading','جارٍ التحميل'],empty:['No matching records','لا توجد نتائج مطابقة'],error:['Could not load this view','تعذّر تحميل العرض'],denied:['This view is not available to your role','هذا العرض غير متاح لدورك']};
 function metric({attr,key,label,count,pressed=false,cls='',caption='',unit='',noteId=''}){
  if(!attrs.has(attr)||!Number.isSafeInteger(count)||count<0)return '';
  return `<button type="button" class="hr-batch-metric ${safe(cls)}" ${attr}="${safe(key)}" aria-pressed="${!!pressed}"${noteId?' aria-describedby="'+safe(noteId)+'"':''}><span>${safe(label)}</span><b>${count}</b>${unit?'<small>'+safe(unit)+'</small>':''}${caption?'<small>'+safe(caption)+'</small>':''}</button>`;
 }
 const hint=(id,parts)=>`<p id="${safe(id)}" class="hr-batch-hint">${parts.filter(x=>typeof x==='string'&&x.trim()).map(safe).join(' · ')}</p>`;
 const state=(k,ar)=>Object.hasOwn(states,k)?`<p class="hr-batch-hint" role="${k==='error'?'alert':'status'}">${states[k][ar?1:0]}</p>`:'';
 Object.defineProperty(root,'HRBatchUI',{value:Object.freeze({metric,hint,state}),configurable:false,writable:false});
})(globalThis);
