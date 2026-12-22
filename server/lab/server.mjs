import {createServer as serialServer} from 'node:net'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { timingSafeEqual } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { WebSocketServer, WebSocket } from 'ws'
import {machine,limits,allowed} from './machine.mjs'

const here=import.meta.dirname
const port=Number(process.env.PORT||4389)
const bind=process.env.RENDER||process.env.CONTAINER?'0.0.0.0':'127.0.0.1'
const password=Buffer.from(process.env.LAB_PASSWORD||'')
if(password.length<24)throw Error('Set a private LAB_PASSWORD of at least 24 bytes')
const image=resolve(process.env.LAB_IMAGE||join(here,'image'))
const binary=process.env.QEMU||'qemu-system-x86_64'
for(const name of ['vmlinuz-virt','root.gz'])if(!existsSync(join(image,name)))throw Error('Missing Linux image')
const assets=new Map([
 ['/', ['index.html','text/html; charset=utf-8']],
 ['/ui.js',['ui.js','text/javascript']],
 ['/xterm.js',['node_modules/@xterm/xterm/lib/xterm.js','text/javascript']],
 ['/xterm.css',['node_modules/@xterm/xterm/css/xterm.css','text/css']],
 ['/style.css',['style.css','text/css']],
 ['/license',['node_modules/@xterm/xterm/LICENSE','text/plain']],
 ['/ws-license',['node_modules/ws/LICENSE','text/plain']]
])
const server=createServer((req,res)=>{
 res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'self' https://priyanshubishtme.github.io http://127.0.0.1:4297; base-uri 'none'; form-action 'none'")
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/healthz')return res.end('ready')
 if(req.url==='/limits')return res.end(JSON.stringify(limits))
 const file=assets.get(req.url)
 if(!file){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file[1])
 res.end(readFileSync(join(here,file[0])))
})
const sockets=new WebSocketServer({noServer:true,maxPayload:8192,perMessageDeflate:false})
let current,attempts=0
setInterval(()=>attempts=0,60000).unref()
server.on('upgrade',(req,socket,head)=>{
 const protocol=process.env.RENDER?'https':'http'
 if(req.url!=='/console'||req.headers.origin!==protocol+'://'+req.headers.host||
   sockets.clients.size>=8||attempts>=30)return socket.destroy()
 attempts++
 sockets.handleUpgrade(req,socket,head,ws=>sockets.emit('connection',ws))
})
sockets.on('connection',ws=>{
 const send=s=>{if(ws.readyState===WebSocket.OPEN)ws.send(s)}
 const timer=setTimeout(()=>ws.close(4001,'Sign in again'),10000)
 ws.once('close',()=>clearTimeout(timer))
 ws.once('message',data=>{
   let config
   try{config=JSON.parse(data)}catch{}
   const supplied=Buffer.from(typeof config?.password==='string'?config.password:'')
   if(supplied.length!==password.length||!timingSafeEqual(supplied,password))return ws.close(4001,'Check the Linux lab password')
   if(!allowed(config))return ws.close(4006,'Unsupported resources')
   if(current)return ws.close(4002,'One user at a time. Close the other lab first.')
   current=ws
   ws.once('close',()=>{if(current===ws)current=undefined})
   const payload=Buffer.alloc(config.size)
   let received=0
   function chunk(data,binary){
     if(!binary||!data.length||received+data.length>payload.length)return ws.close(4006,'Invalid import')
     received+=data.copy(payload,received)
     if(received===payload.length){ws.off('message',chunk);boot(config,payload)}
   }
   if(config.size)ws.on('message',chunk)
   else boot(config,payload)
 })
 async function boot(config,payload){
   clearTimeout(timer)
   const bridge=serialServer()
   current=bridge
   bridge.once('error',()=>{current=undefined;ws.close(4004,'Serial connection failed')})
   await new Promise(resolve=>bridge.listen(0,'127.0.0.1',resolve))
   if(ws.readyState!==WebSocket.OPEN){bridge.close();current=undefined;return}
   const serial='tcp:127.0.0.1:'+bridge.address().port
   let spec
   try{spec=machine(image,config,payload)}catch{
     bridge.close();current=undefined;return ws.close(4004,'Cannot prepare disk or import')
   }
   const args=['-accel','tcg','-cpu','max','-smp','1','-m',spec.ram+'M',...spec.drives,'-nodefaults','-display','none',
     '-serial',serial,'-monitor','none','-nic','none','-no-reboot','-kernel',join(image,'vmlinuz-virt'),
     '-initrd',spec.initrd,'-append','console=ttyS0 quiet panic=1 random.trust_cpu=on'+spec.flags]
   if(process.env.QEMU_SHARE)args.push('-L',resolve(process.env.QEMU_SHARE))
   const vm=current=spawn(binary,args,{windowsHide:true,env:{PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,
       TEMP:process.env.TEMP,TMP:process.env.TMP,HOME:'/tmp'}})
   send('Booting Alpine Linux · '+spec.ram+' MiB RAM · '+(spec.disk?spec.disk+' MiB drive':'temporary session')+'\r\n')
   const idle=setTimeout(()=>ws.close(4003,'Idle timeout'),20*60000)
   const stop=()=>{
     clearTimeout(idle)
     if(bridge.listening)bridge.close()
     try{spec.cleanup()}catch{console.warn('Check temporary import directory')}
     if(current===vm)current=undefined
     ws.close(4004,'Session ended')
   }
   vm.once('error',stop)
   vm.once('close',stop)
   bridge.once('connection',stream=>{
   bridge.close()
   stream.on('error',()=>ws.close())
   stream.on('close',()=>ws.close())
   ws.once('close',()=>stream.destroy())
   vm.stderr.on('data',data=>console.error(data.toString().slice(0,180)))
   stream.on('data',data=>{
     if(ws.bufferedAmount>1024*1024)ws.close(4005,'Output limit')
     else send(data)
   })
   ws.on('message',data=>{
     idle.refresh()
     if(stream.writableLength>65536)return ws.close(4006,'Input limit')
     stream.write(data)
   })
   })
   ws.once('close',()=>{clearTimeout(idle);if(bridge.listening)bridge.close();vm.kill()})
 }
})
process.on('SIGTERM',()=>{current?.kill?.();server.close();process.exit(0)})
server.listen(port,bind,()=>console.log('Veyra Linux lab listening on '+bind+' port '+port))
