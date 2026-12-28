// One origin-local profile per handle. Keys stay in memory until reload.
type Envelope={salt:Uint8Array<ArrayBuffer>,iv:Uint8Array<ArrayBuffer>,cipher:ArrayBuffer,revision:number}
const enc=new TextEncoder()
type User={token?:string,name:string,key:CryptoKey,salt:Envelope['salt'],revision:number,extras:Record<string,string>}
export let user:User|undefined
let pending=Promise.resolve(),failed=false
function database(){
 return new Promise<IDBDatabase>((resolve,reject)=>{
   const req=indexedDB.open('typo.vault.'+location.pathname,1)
   req.onupgradeneeded=()=>req.result.createObjectStore('profiles')
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>resolve(req.result)
 })
}
async function exchange(name:string,value?:Envelope){
 const db=await database()
 try{
   return await new Promise<Envelope|undefined>((resolve,reject)=>{
     const tx=db.transaction('profiles',value?'readwrite':'readonly')
     const store=tx.objectStore('profiles')
     const read=store.get(name)
     read.onsuccess=()=>{
       if(!value)return
       if((read.result?.revision??0)!==value.revision-1){tx.abort();return}
       store.put(value,name)
     }
     tx.onabort=()=>reject(Error('Profile changed elsewhere. Reload to use the latest version.'))
     tx.oncomplete=()=>resolve(read.result)
   })
 }finally{db.close()}
}
async function request(action:string,body:object,token?:string){
 const response=await fetch('/api/'+action,{method:'POST',redirect:'error',cache:'no-store',
  headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)})
 if(!response.ok)throw Error(response.status===429?'Too many attempts. Try again later.':response.status===409?'Profile already exists or changed on another device.':'Check your credentials and connection.')
 return await response.json()
}
function encode(bytes:ArrayBuffer|Uint8Array){
 const src=new Uint8Array(bytes),parts:string[]=[]
 for(let n=0;n<src.length;n+=16384)parts.push(String.fromCharCode(...src.subarray(n,n+16384)))
 return btoa(parts.join(''))
}
function unpack(e:Record<string,string>):Envelope{
 const bytes=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 return {salt:bytes(e.salt),iv:bytes(e.iv),cipher:bytes(e.cipher).buffer,revision:Number(e.revision)}
}
async function write(u:User,json:string,password?:string){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const revision=u.revision+1
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(u.name+'/'+revision)},u.key,enc.encode(json))
 if(password||u.token){
   const envelope={iv:encode(iv),cipher:encode(cipher),salt:encode(u.salt),revision}
   if(password)u.token=(await request('signup',{name:u.name,password,envelope})).token
   else await request('save',{envelope},u.token)
 }else await exchange(u.name,{iv,cipher,salt:u.salt,revision})
 u.revision=revision
}
export async function unlock(name:string,password:string,signup:boolean,initial:object,cloud=false,active=()=>true){
 if(!/^[a-z0-9_-]{3,24}$/.test(name)||password.length<12||password.length>128)throw Error('Use a valid name and a password of 12–128 characters.')
 const remote=cloud&&!signup?await request('login',{name,password}):null
 const old=cloud?(remote?unpack(remote.envelope):undefined):await exchange(name)
 if(signup&&old)throw Error('This name already exists in this browser.')
 const salt=old?.salt??crypto.getRandomValues(new Uint8Array(16))
 const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const u:User={token:remote?.token,name,key,salt,revision:old?.revision||0,extras:{}}
 let profile=initial
 if(signup)await write(u,JSON.stringify({profile,extras:{}}),cloud?password:undefined)
 else{
   try{
     if(!old)throw Error()
     const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:old.iv,additionalData:enc.encode(name+'/'+old.revision)},key,old.cipher)
     const record=JSON.parse(new TextDecoder().decode(bytes))
     profile=record.profile;u.extras=record.extras
   }catch{throw Error('Check your name and password, and use the browser where you signed up.')}
 }
 // Switching to guest or leaving the form cancels a slow sign-in.
 if(!active()){
   if(u.token)void request('logout',{},u.token).catch(()=>{})
   throw Error('Sign-in cancelled.')
 }
 user=u
 return profile
}
let snapshot:object
export function persist(profile:object){
 const current=user
 if(!current)return
 snapshot=profile
 const json=JSON.stringify({profile,extras:current.extras})
 pending=pending.then(()=>write(current,json)).then(()=>{failed=false}).catch(()=>{
   failed=true
   const notice=document.querySelector('#unsaved')||document.body.appendChild(document.createElement('div'))
   notice.id='unsaved';notice.role='alert';notice.textContent='Save failed. Check your connection and sign in again before continuing.'
   document.body.dataset.saveError='true'
 })
}
export const storage={
 getItem(k:string){return user?user.extras[k]:localStorage.getItem(k)},
 setItem(k:string,s:string){if(user){user.extras[k]=s;persist(snapshot)}else localStorage.setItem(k,s)},
 removeItem(k:string){if(user){delete user.extras[k];persist(snapshot)}else localStorage.removeItem(k)}
}
export async function logout(){
 await pending
 if(failed&&!confirm('The last save failed. Discard unsaved changes?'))return
 if(user?.token)await request('logout',{},user.token).catch(()=>{})
 location.replace(location.pathname+location.search+'#welcome')
 location.reload()
}
