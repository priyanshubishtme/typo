import type {Track} from './library'
import {user} from './vault'
import {captions} from './captions'

// Files are opt-in browser storage, separate from the encrypted score vault.
// Never persist stream URLs, HTML, source links or a whole runtime Track object.
type Entry={id:string,file:File,lines?:string,offset?:number}
type Action='read'|'put'|'delete'
export async function localRecords(action:Action,track?:Track){
 const owner=user?'profile/'+user.name:'guest'
 const db=await new Promise<IDBDatabase>((resolve,reject)=>{
   const open=indexedDB.open('typo.files.'+location.pathname,1)
   open.onupgradeneeded=()=>open.result.createObjectStore('media')
   open.onerror=()=>reject(open.error)
   open.onsuccess=()=>resolve(open.result)
 })
 try{
   return await new Promise<Track[]>((resolve,reject)=>{
     const tx=db.transaction('media',action==='read'?'readonly':'readwrite')
     const store=tx.objectStore('media')
     let items:Track[]=[]
     tx.onabort=()=>reject(tx.error)
     tx.oncomplete=()=>resolve(items)
     if(action==='read'){
       const req=store.getAll(IDBKeyRange.bound([owner,''],[owner,'\uffff']))
       req.onsuccess=()=>{
         for(const entry of req.result as Entry[]){
           if(!entry||!(entry.file instanceof File)||typeof entry.id!=='string'||!/^[0-9a-f-]{36}$/.test(entry.id))continue
           const {id,file}=entry
           const lines=typeof entry.lines==='string'?entry.lines.slice(0,250000):''
           const video=file.type.startsWith('video/')||/\.(webm|mov|mp4)$/i.test(file.name)
           items.push({file,id,video,lines,title:file.name,artist:'On device',genre:video?'Video':'Audio',
             kind:lines?captions(lines,Infinity).length?'Imported lyrics':'Estimated timing':undefined,
             offset:Math.abs(entry.offset??Infinity)<=300?entry.offset:0})
         }
       }
     }else if(track?.file){
       const key=[owner,track.id]
       if(action==='put')store.put({id:track.id,file:track.file,lines:track.lines,offset:track.offset},key)
       else store.delete(key)
     }
   })
 }finally{db.close()}
}
