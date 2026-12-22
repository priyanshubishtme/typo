// One origin-local profile per handle. Keys stay in memory until reload.
type Envelope={salt:Uint8Array<ArrayBuffer>,iv:Uint8Array<ArrayBuffer>,cipher:ArrayBuffer,revision:number}
const enc=new TextEncoder()
type User={name:string,key:CryptoKey,salt:Envelope['salt'],revision:number,extras:Record<string,string>}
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
async function write(u:User,json:string){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const revision=u.revision+1
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(u.name+'/'+revision)},u.key,enc.encode(json))
 await exchange(u.name,{iv,cipher,salt:u.salt,revision})
 u.revision=revision
}
export async function unlock(name:string,password:string,signup:boolean,initial:object){
 if(!/^[a-z0-9_-]{3,24}$/.test(name)||password.length<12||password.length>128)throw Error('Use a valid name and a password of 12–128 characters.')
 const old=await exchange(name)
 if(signup&&old)throw Error('This name already exists in this browser.')
 const salt=old?.salt??crypto.getRandomValues(new Uint8Array(16))
 const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const u:User={name,key,salt,revision:old?.revision||0,extras:{}}
 let profile=initial
 if(signup)await write(u,JSON.stringify({profile,extras:{}}))
 else{
   try{
     if(!old)throw Error()
     const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:old.iv,additionalData:enc.encode(name+'/'+old.revision)},key,old.cipher)
     const record=JSON.parse(new TextDecoder().decode(bytes))
     profile=record.profile;u.extras=record.extras
   }catch{throw Error('Check your name and password, and use the browser where you signed up.')}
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
 location.replace(location.pathname+location.search+'#welcome')
 location.reload()
}
