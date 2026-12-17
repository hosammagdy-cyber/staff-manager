
 window.__db={profiles:[{id:'u1',email:'owner@example.com',role:'owner',approved:true,disabled:false,emp_no:'1001'}],
  employees:[],leaves:[],leave_files:[],leave_balances:[],attendance:[],payroll:[],tasks:[],settings:[],task_messages:[],assignment_events:[]};
 window.__upl=[];window.__failNextUpload=false;
 (function(){
  function qb(table){let single=false,head=false,ins=null,del=false,eqs=[],rng=null;
   const b={select(c,o){if(o&&o.head)head=true;return b},order(){return b},range(a,c){rng=[a,c];return b},limit(){return b},
    eq(c,v){eqs.push([c,v]);return b},neq(){return b},not(){return b},in(){return b},gte(){return b},lte(){return b},lt(){return b},gt(){return b},or(){return b},is(){return b},contains(){return b},filter(){return b},match(){return b},
    single(){single=true;return b},maybeSingle(){single=true;return b},
    insert(rows){ins=Array.isArray(rows)?rows:[rows];window.__db[table]=(window.__db[table]||[]).concat(ins);return b},
    update(){return b},upsert(){return b},delete(){del=true;return b},
    then(res){let out;
     if(ins){out={data:ins,error:null}}
     else if(del){let rows=window.__db[table]||[];eqs.forEach(([c,v])=>{rows=rows.filter(r=>String(r[c])!==String(v))});window.__db[table]=rows;out={data:null,error:null}}
     else{let rows=(window.__db[table]||[]).slice();eqs.forEach(([c,v])=>{rows=rows.filter(r=>String(r[c])===String(v))});if(rng)rows=rows.slice(rng[0],rng[1]+1);
      out=head?{count:rows.length,data:null,error:null}:single?{data:rows[0]||null,error:null}:{data:rows,error:null,count:rows.length}}
     res(out);return {catch(){}}}}
   return b}
  const SES={user:{id:'u1',email:'owner@example.com'},access_token:'fake'};
  window.__mkFake=()=>({
   auth:{getSession:async()=>({data:{session:SES},error:null}),
    onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
    signInWithPassword:async()=>({data:{session:SES,user:SES.user},error:null}),
    signOut:async()=>({error:null}),updateUser:async()=>({data:{},error:null}),getUser:async()=>({data:{user:SES.user},error:null})},
   from:qb,
   rpc:async(n)=>{if(n==='lf_caps')return{data:{view:true,up:true,owner:false},error:null};if(n==='lf_usage')return{data:{bytes:0},error:null};return{data:null,error:null}},
   channel:()=>({on(){return this},subscribe(){return{}}}),
   removeChannel(){},removeAllChannels(){},
   storage:{from:()=>({upload:async(path,f,o)=>{if(window.__failNextUpload){window.__failNextUpload=false;return{error:{message:'emulated upload failure'}}}
     window.__upl.push({path,size:f.size,type:o&&o.contentType});return{error:null}},
    download:async()=>({data:null,error:{message:'not found'}}),remove:async()=>({error:null}),
    createSignedUrl:async()=>({data:{signedUrl:'about:blank'},error:null}),getPublicUrl:()=>({data:{publicUrl:''}})})}});
  Object.defineProperty(window,'supabase',{configurable:true,set(v){v.createClient=window.__mkFake;window.__supa=v},get(){return window.__supa}});
 })()