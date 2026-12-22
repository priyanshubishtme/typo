import {closeSync,copyFileSync,existsSync,appendFileSync,ftruncateSync,mkdirSync,mkdtempSync,openSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {gzipSync} from 'node:zlib'
import {join,resolve} from 'node:path'

const max=Math.min(512,Number(process.env.LAB_MAX_RAM||256))
const storage=process.env.LAB_STORAGE
export const limits={
 ram:[192,256,384,512].filter(x=>x<=max),
 disk:storage?[0,128,512,1024]:[0],
 bytes:8*1024*1024
}
export function allowed({ram,disk,size}){
 return limits.ram.includes(ram)&&limits.disk.includes(disk)&&Number.isInteger(size)&&size>=0&&size<=limits.bytes
}

// Only one fixed file name enters the guest. Host paths never come from the upload.
function entry(name,bytes,ino){
 const fields=[ino,0o100755,0,0,1,0,bytes.length,0,0,0,0,name.length+1,0]
 const header=Buffer.from('070701'+fields.map(n=>n.toString(16).padStart(8,'0')).join('')+name+'\0')
 const pad=n=>Buffer.alloc((4-n%4)%4)
 return Buffer.concat([header,pad(header.length),bytes,pad(bytes.length)])
}
export function machine(image,options,payload){
 if(!allowed(options)||payload.length!==options.size)throw Error('Invalid machine')
 const {ram,disk}=options
 let initrd=join(image,'root.gz'),flags='',folder
 const drives=[]
 if(disk){
   const home=resolve(storage)
   mkdirSync(home,{recursive:true,mode:0o700})
   const path=join(home,'work-'+disk+'.raw')
   flags=' workspace'
   if(!existsSync(path)){
     const fd=openSync(path,'wx',0o600)
     try{ftruncateSync(fd,disk*1024*1024)}finally{closeSync(fd)}
     flags+=' fresh'
   }
   drives.push('-drive','file='+path.replaceAll(',',',,')+',format=raw,if=virtio,cache=writethrough')
 }
 function cleanup(){
   if(folder){
     if(existsSync(initrd))unlinkSync(initrd)
     rmdirSync(folder)
     folder=undefined
   }
 }
 if(payload.length){
   folder=mkdtempSync(join(tmpdir(),'veyra-'))
   const root=initrd
   initrd=join(folder,'import.gz')
   try{
     copyFileSync(root,initrd)
     appendFileSync(initrd,gzipSync(Buffer.concat([entry('incoming',payload,77001),entry('TRAILER!!!',Buffer.alloc(0),0)]),{level:1}))
   }catch(e){cleanup();throw e}
 }
 return {initrd,flags,drives,cleanup,ram,disk}
}
