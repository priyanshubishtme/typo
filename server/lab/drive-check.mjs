import {WebSocket} from 'ws'
import {randomBytes} from 'node:crypto'
import {mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

const password=randomBytes(24).toString('hex')
const storage=mkdtempSync(join(tmpdir(),'drive-check-'))
const env={...process.env,LAB_STORAGE:storage,PORT:'4398',LAB_PASSWORD:password}
const child=spawn(process.execPath,['server/lab/server.mjs'],{env,windowsHide:true,stdio:['ignore','pipe','inherit']})
const run=(ram,source,cmd,expected)=>new Promise((resolve,reject)=>{
 const ws=new WebSocket('ws://127.0.0.1:4398/console',{origin:'http://127.0.0.1:4398'})
 let log='',sent=false
 const timer=setTimeout(()=>ws.close(),30000)
 ws.on('open',()=>{
   ws.send(JSON.stringify({password,ram,disk:128,size:source.length}))
   if(source)ws.send(Buffer.from(source))
 })
 ws.on('message',data=>{
   log=(log+data.toString()).replace(/\r+/g,'\r')
   if(!sent&&log.includes('~ $')){
     sent=true
     setTimeout(()=>ws.send(cmd+'\r'),280)
   }
   if(log.includes('No such file')||log.includes('Disk offline')&&log.includes('~ $')||expected&&log.includes(expected))ws.close()
 })
 ws.on('close',code=>{
   clearTimeout(timer)
   if(!expected)return code===4006?resolve():reject(Error('Invalid size was not rejected'))
   if(!log.includes('Saved disk online')||!log.includes(expected))return reject(Error(log.slice(-900)))
   console.log('Guest verified',ram,expected)
   resolve()
 })
 ws.on('error',reject)
})
try{
 await once(child.stdout,'data')
 await run(8192,'','','')
 await run(256,'print(6*7)\n','cp imported Drive/tool; sync; python3 Drive/tool','42\r\n')
 await new Promise(r=>setTimeout(r,800))
 await run(192,'','python3 Drive/tool','42\r\n')
}finally{
 child.kill()
 await once(child,'exit')
 await new Promise(r=>setTimeout(r,700))
 try{unlinkSync(join(storage,'work-128.raw'));rmdirSync(storage)}catch{}
}
