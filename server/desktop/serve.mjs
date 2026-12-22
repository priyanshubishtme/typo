import {createServer} from 'node:http'
import {readFileSync,createReadStream} from 'node:fs'
import {join} from 'node:path'
import {accounts} from './access.mjs'
const root=import.meta.dirname
const spec=JSON.parse(readFileSync(join(root,'policy.json'),'utf8'))
const users=accounts(process.env.STATE_DB||join(root,'progress.sqlite'),spec.hashes,spec.answers)
const local=!process.env.RENDER&&!process.env.CONTAINER
const host=local?'127.0.0.1':'0.0.0.0'
const port=Number(process.env.PORT||4391)
const attempts=new Map()
setInterval(()=>attempts.clear(),60000).unref()
const server=createServer(async (req,res)=>{
 const path=req.url
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Permissions-Policy','camera=(self), microphone=(self), geolocation=()')
 res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
 const answer=(code,body='',type='text/plain')=>{
   res.writeHead(code,{'Content-Type':type+'; charset=utf-8'})
   res.end(body)
 }
 const send=file=>createReadStream(join(root,file)).on('error',()=>{if(!res.headersSent)answer(404);else res.end()}).pipe(res)
 if(local&&req.headers.host!=='127.0.0.1:'+port)return answer(403)
 if(!['GET','POST'].includes(req.method))return answer(405)
 if(path==='/healthz')return answer(200,'ready')
 if(path==='/'){
   res.setHeader('Content-Type','text/html; charset=utf-8')
   return send('index.html')
 }
 if(path==='/first-build.webm'){
   res.setHeader('Content-Type','video/webm')
   return send('first-build.webm')
 }
 const match=/^\/(seat|Focus|Board|Sketch|Calculator|Keys|Soundscape)-(0[1-6])\.bin$/.exec(path)
 if(!match&&!['/status','/submit'].includes(path))return answer(404,'<!doctype html><title>Veyra</title><h1>Workspace not found</h1><a href="/">Return to Veyra</a>','text/html')
 const ip=req.socket.remoteAddress
 if((attempts.get(ip)||0)>=40)return answer(429)
 const user=users.auth(req.headers.authorization)
 if(!user){attempts.set(ip,(attempts.get(ip)||0)+1);return answer(401)}
 if(match){
   const [,app,id]=match
   if(user.id!==id||app!=='seat'&&!users.can(user,app))return answer(403)
   res.setHeader('Content-Type','application/octet-stream')
   return send(app+'-'+id+'.bin')
 }
 if(path==='/submit'){
   if(req.method!=='POST'||req.headers['content-type']!=='application/json')return answer(405)
   try{
     const chunks=[]
     let total=0
     for await(const chunk of req){
       total+=chunk.length
       if(total>64000)return answer(413)
       chunks.push(chunk)
     }
     const {index,result}=JSON.parse(Buffer.concat(chunks).toString())
     if(!users.submit(user,index,result))return answer(403)
   }catch{return answer(400)}
 }
 answer(200,JSON.stringify(users.status(user)),'application/json')
})
server.requestTimeout=12000
server.headersTimeout=10000
server.listen(port,host,()=>console.log('Managed desktop ready on port '+port))
