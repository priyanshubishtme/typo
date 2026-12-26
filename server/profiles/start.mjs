import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { dirname, relative, resolve, isAbsolute, sep } from 'node:path'
import { mkdirSync, realpathSync, existsSync } from 'node:fs'
import {assets} from './assets.mjs'

const port=Number(process.env.PORT||4391)
const origin=process.env.TYPO_ORIGIN||'http://127.0.0.1:'+port
const local=origin==='http://127.0.0.1:'+port
if(!local&&(!origin.startsWith('https://')||new URL(origin).origin!==origin||!process.env.TYPO_DB))
 throw Error('Set TYPO_ORIGIN to your HTTPS origin and TYPO_DB to a persistent file outside dist.')
const root=realpathSync(fileURLToPath(new URL('../../dist/',import.meta.url)))
const file=resolve(process.env.TYPO_DB||'.tmp/profiles.sqlite')
if(local&&!process.env.TYPO_DB)mkdirSync(dirname(file),{recursive:true,mode:0o700})
// Refuse to create the database under the public assets, including linked folders.
const parent=realpathSync(dirname(file))
for(const candidate of existsSync(file)?[parent,realpathSync(file)]:[parent]){
 const rel=relative(root,candidate)
 if(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep))throw Error('Keep TYPO_DB outside dist.')
}
const db=new DatabaseSync(file)
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS accounts (
 name TEXT PRIMARY KEY, salt BLOB NOT NULL, verifier BLOB NOT NULL,
 revision INTEGER NOT NULL, envelope TEXT NOT NULL
) STRICT`)
const site=assets(root)
const sessions=new Map(),attempts=new Map()
const derive=promisify(scrypt)
// scrypt uses substantial memory. Bound both running jobs and the waiting list.
const workingLimit=2,waitingLimit=6,waiting=[]
let busy=0,remaining=40
async function authenticate(job){
 if(busy>=workingLimit)await new Promise(resolve=>waiting.push(resolve))
 else busy++
 try{return await job()}
 finally{
   const next=waiting.shift()
   if(next)next()
   else busy--
 }
}
setInterval(()=>{
 remaining=40
 for(const [token,v] of sessions)if(v.until<=Date.now())sessions.delete(token)
 for(const [key,v] of attempts)if(v.until<=Date.now())attempts.delete(key)
},60000).unref()
function valid(e){
 if(!e||!Number.isSafeInteger(e.revision)||e.revision<1)return false
 for(const [key,length] of [['salt',16],['iv',12],['cipher',0]]){
   const raw=e[key]
   if(typeof raw!=='string')return false
   const bytes=Buffer.from(raw,'base64')
   if(bytes.toString('base64')!==raw||(length?bytes.length!==length:bytes.length<16))return false
 }
 return true
}
createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 const path=req.url.split('?')[0]
 if(!path.startsWith('/api/')){
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
   return site(req,res)
 }
 const reply=(status,value={})=>{
   res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
   res.end(JSON.stringify(value))
 }
 if(path==='/api/ready'&&req.method==='GET')return reply(200,{profiles:true})
 if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return reply(403)
 try{
   if(Number(req.headers['content-length'])>4*1024*1024)return reply(413)
   const chunks=[]
   let size=0
   for await(const chunk of req){
     size+=chunk.length
     if(size>4*1024*1024)return reply(413)
     chunks.push(chunk)
   }
   const body=JSON.parse(Buffer.concat(chunks).toString())
   if(!body||typeof body!=='object')return reply(400)
   const {name,password,envelope}=body
   if(path==='/api/signup'||path==='/api/login'){
     if(typeof name!=='string'||!/^[a-z0-9_-]{3,24}$/.test(name)||typeof password!=='string'||password.length<12||password.length>128)return reply(400)
     const signup=path==='/api/signup'
     if(signup&&(!valid(envelope)||envelope.revision!==1))return reply(400)
     const limit=attempts.get(name)||{count:0,until:Date.now()+300000}
     if(!remaining||limit.count>=8||waiting.length>=waitingLimit||sessions.size+busy+waiting.length>=1000){
       const retry=limit.count>=8?Math.ceil((limit.until-Date.now())/1000):remaining?5:60
       res.setHeader('Retry-After',Math.max(1,retry))
       return reply(429)
     }
     remaining--;limit.count++;attempts.set(name,limit)
     return await authenticate(async()=>{
       if(res.destroyed)return
       const row=db.prepare('SELECT * FROM accounts WHERE name=?').get(name)
       const salt=row?.salt||randomBytes(16)
       const verifier=await derive(password,salt,32,{N:131072,r:8,p:1,maxmem:192*1024*1024})
       if(res.destroyed)return
       if(signup){
         if(!db.prepare('INSERT OR IGNORE INTO accounts VALUES(?,?,?,1,?)').run(name,salt,verifier,JSON.stringify(envelope)).changes)return reply(409)
       }else if(!row||!timingSafeEqual(verifier,row.verifier))return reply(401)
       attempts.delete(name)
       const token=randomBytes(32).toString('hex')
       sessions.set(token,{name,until:Date.now()+8*3600000})
       return reply(200,{token,envelope:signup?undefined:JSON.parse(row.envelope)})
     })
   }
   const token=req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
   const session=sessions.get(token)
   if(!session||session.until<=Date.now())return reply(401)
   if(path==='/api/logout'){sessions.delete(token);return reply(200)}
   if(path!=='/api/save')return reply(404)
   if(!valid(envelope))return reply(400)
   const changed=db.prepare('UPDATE accounts SET revision=?,envelope=? WHERE name=? AND revision=?')
    .run(envelope.revision,JSON.stringify(envelope),session.name,envelope.revision-1)
   return reply(changed.changes?200:409)
 }catch(err){return reply(err instanceof SyntaxError?400:500)}
}).listen(port,local?'127.0.0.1':'0.0.0.0',()=>console.log('Typo accounts ready on',port))
