/* HRMgr: stage the published application document, never employee data or API responses. */
const CACHE='hrmgr-public-release-v1';
const base=new URL(self.registration.scope);
const documentUrl=new URL('index.html',base);
const paths=new Set([base.pathname,documentUrl.pathname]);
const stagedKey=new URL('index.html?hrmgr-staged-copy=1',base).href;
let currentCheck;
function newerVersion(text){return text.match(/<meta name="hrmgr-release" content="([0-9]+)">/)?.[1]||null}
async function fetchRelease(){
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),6500);
 try{
  const url=new URL(documentUrl);url.searchParams.set('hrmgr-release-check',String(Date.now()));
  const response=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  if(!response.ok||!/^text\/html\b/i.test(response.headers.get('Content-Type')||''))throw Error('release unavailable');
  const html=await response.clone().text();
  return {version:newerVersion(html),response};
 }finally{clearTimeout(timeout)}
}
async function stage(current){
 let cache;
 try{
  const {version,response}=await (currentCheck??=(fetchRelease().finally(()=>{currentCheck=null}))).then(x=>({version:x.version,response:x.response.clone()}));
  cache=await caches.open(CACHE);
  if(!version||Number(version)<=Number(current)){const old=await cache.match(stagedKey);if(old&&Number(old.headers.get('X-HRMgr-Release'))<=Number(current))await cache.delete(stagedKey);return {ready:false};}
  const headers=new Headers(response.headers);headers.set('X-HRMgr-Release',version);headers.delete('Content-Encoding');headers.delete('Content-Length');
  await cache.put(stagedKey,new Response(await response.arrayBuffer(),{status:200,headers}));
  return {ready:true,version};
 }catch(_){return {ready:false,unavailable:true}}
}
async function otherTabs(id){
 if(!id)return true;
 const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 return all.some(client=>{const u=new URL(client.url);return client.id!==id&&u.origin===base.origin&&u.pathname.startsWith(base.pathname)});
}
// Never take control of an open page. An installed worker is picked up by normal navigation.
self.addEventListener('message',event=>{
 const source=event.source, port=event.ports[0], data=event.data;
 if(!source||!port||!data)return;
 const url=new URL(source.url);
 if(url.origin!==base.origin||!paths.has(url.pathname))return;
 if(data.kind==='hrmgr-release-stage'&&/^\d{1,10}$/.test(String(data.current)))event.waitUntil(stage(data.current).then(x=>port.postMessage(x)));
 if(data.kind==='hrmgr-release-can-switch')event.waitUntil(otherTabs(source.id).then(blocked=>port.postMessage({blocked}),()=>port.postMessage({blocked:true})));
});
// Deliberate update navigation only. Ordinary reopens use live GitHub Pages, never a stale offline copy.
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.mode!=='navigate'||url.origin!==base.origin||!paths.has(url.pathname)||!url.searchParams.has('hrmgr-apply-release'))return;
 event.respondWith((async()=>{
  const wanted=url.searchParams.get('hrmgr-apply-release');
  if(!/^\d{1,10}$/.test(wanted))return fetch(event.request);
  try{
   // Revalidate at activation so a staged build cannot mask a rollback or superseding deployment.
   const {version,response}=await fetchRelease();
   if(version===wanted){const cache=await caches.open(CACHE),copy=await cache.match(stagedKey);
    if(copy&&copy.headers.get('X-HRMgr-Release')===wanted&&await copy.clone().text()===await response.clone().text())return copy;
   }
   return response;
  }catch(_){return fetch(event.request)}
 })());
});
