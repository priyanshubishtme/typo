// Exercises only a child server on loopback with a new, disposable SQLite database.
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {request} from 'node:http'
import {createServer} from 'node:net'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const directory=mkdtempSync(join(tmpdir(),'typo-capacity-'))
const listener=createServer().listen(0,'127.0.0.1')
await once(listener,'listening')
const {port}=listener.address()
await new Promise(resolve=>listener.close(resolve))
const origin='http://127.0.0.1:'+port
const database=join(directory,'test.sqlite')
let server
async function start(db=database){
 server=fork(join(root,'server/profiles/start.mjs'),[],{
   cwd:root,env:{...process.env,DATABASE_URL:'',RENDER:'false',PORT:String(port),TYPO_DB:db,TYPO_ORIGIN:origin},silent:true
 })
 server.stderr.pipe(process.stderr)
 await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Startup timeout')),20000)
   server.once('exit',code=>{clearTimeout(timer);reject(Error('Server exited '+code))})
   server.stdout.on('data',chunk=>{
     if(chunk.toString().includes('Typo accounts ready')){clearTimeout(timer);resolve()}
   })
 })
}
async function stop(){
 if(!server||server.exitCode!==null||server.signalCode)return
 const exited=once(server,'exit')
 server.kill()
 await exited
}
// Count bytes over the wire, including compressed bodies, without automatic decoding.
function get(path,headers={},method='GET'){
 return new Promise((resolve,reject)=>{
   const req=request(origin+path,{method,headers,signal:AbortSignal.timeout(10000)},res=>{
     let length=0
     res.on('data',buf=>{length+=buf.length})
     res.on('error',reject)
     res.on('end',()=>resolve({length,status:res.statusCode,headers:res.headers}))
   })
   req.on('error',reject)
   req.end()
 })
}
async function post(action,body,token){
 const response=await fetch(origin+'/api/'+action,{
   method:'POST',signal:AbortSignal.timeout(15000),
   headers:{Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   body:JSON.stringify(body)
 })
 return {status:response.status,body:await response.json(),retry:response.headers.get('retry-after')}
}
async function round(name,clients,loops,job,pace=0){
 const times=[],codes={}
 const start=performance.now()
 await Promise.all(Array.from({length:clients},async(_,client)=>{
   for(let step=0;step<loops;step++){
     if(pace)await delay(step?pace:client*pace/clients)
     const t=performance.now()
     const status=await job(client,step)
     times.push(performance.now()-t)
     codes[status]=(codes[status]||0)+1
   }
 }))
 const seconds=(performance.now()-start)/1000
 times.sort((a,b)=>a-b)
 const percentile=p=>+times[Math.ceil(p*times.length)-1].toFixed(1)
 console.log(JSON.stringify({name,clients,requests:times.length,codes,seconds:+seconds.toFixed(2),
   reqPerSec:Math.round(times.length/seconds),p50ms:percentile(.5),p95ms:percentile(.95),p99ms:percentile(.99)}))
 return codes
}
const html=readFileSync(join(root,'dist/index.html'),'utf8')
const assets=[...html.matchAll(/(?:href|src)="\.([^"]+\.(?:js|css))"/g)].map(m=>m[1])
assert.equal(assets.length,2)
const media='/films/bunny.mp4'
const compressed={'Accept-Encoding':'br, gzip'}
const fixture=revision=>({salt:randomBytes(16).toString('base64'),iv:randomBytes(12).toString('base64'),
 cipher:randomBytes(12288).toString('base64'),revision})
const profiles=Array.from({length:8},(_,i)=>({name:'check'+i,password:randomBytes(24).toString('hex'),envelope:fixture(1)}))
try{
 await start()
 let raw=0,wire=0
 for(const url of ['/',...assets]){
   raw+=(await get(url)).length
   wire+=(await get(url,compressed)).length
 }
 console.log({entryBytes:raw,compressedBytes:wire})
 assert.ok(wire<raw*.5)
 const bundle=await get(assets[0],compressed)
 assert.equal(bundle.headers['content-encoding'],'br')
 assert.match(bundle.headers['cache-control'],/immutable/)
 assert.equal((await get(assets[0],{...compressed,'If-None-Match':bundle.headers.etag})).status,304)
 const gzip=await get(assets[0],{'Accept-Encoding':'br;q=0, gzip'})
 assert.equal(gzip.headers['content-encoding'],'gzip')
 assert.notEqual(gzip.headers.etag,bundle.headers.etag)
 assert.equal((await get('/')).headers['cache-control'],'no-cache')
 assert.equal((await get('/api/ready')).headers['cache-control'],'no-store')
 const head=await get(media,{},'HEAD')
 const size=Number(head.headers['content-length'])
 assert.ok(size>65536)
 assert.equal(head.length,0)
 for(const [spec,first,last] of [['0-0',0,0],['-100',size-100,size-1],[size-10+'-',size-10,size-1],['45-48',45,48]]){
   const part=await get(media,{Range:'bytes='+spec})
   assert.equal(part.status,206)
   assert.equal(part.headers['content-range'],`bytes ${first}-${last}/${size}`)
   assert.equal(part.length,last-first+1)
 }
 assert.equal((await get(media,{Range:'bytes='+size+'-'})).status,416)
 console.log('Caching, compression, HEAD and byte ranges passed')
 const paths=['/',...assets,media,'/api/ready']
 for(const clients of [8,32,64]){
   await round('guest mix',clients,20,async(i,j)=>{
     const path=paths[(i+j)%paths.length]
     const isMedia=path===media
     const r=await get(path,isMedia?{Range:'bytes=0-65535'}:compressed)
     assert.equal(r.status,isMedia?206:200)
     assert.ok(isMedia?r.length===65536:r.length>0)
     return r.status
   })
 }
 if(process.argv.includes('--steady')){
   const cached=await Promise.all(paths.map(p=>get(p,compressed,'HEAD')))
   await round('paced visits',128,60,async(i,j)=>{
     const asset=(i+j)%paths.length
     const path=paths[asset]
     if(path===media){
       const offset=((i*60+j)*65536)%(size-65536)
       const part=await get(path,{Range:`bytes=${offset}-${offset+65535}`})
       assert.equal(part.length,65536)
       assert.equal(part.status,206)
       return part.status
     }
     const warm=path!=='/api/ready'&&j>=paths.length
     const r=await get(path,warm?{...compressed,'If-None-Match':cached[asset].headers.etag}:compressed)
     assert.equal(r.status,warm?304:200)
     return r.status
   },500)
 }
 const tokens=[]
 const counts=await round('signup',profiles.length,1,async i=>{
   const r=await post('signup',profiles[i])
   if(r.status===200)tokens[i]=r.body.token
   return r.status
 })
 assert.equal(counts[200],profiles.length)
 await round('save',profiles.length,30,async(i,j)=>{
   const envelope=fixture(j+2)
   const r=await post('save',{envelope},tokens[i])
   assert.equal(r.status,200)
   profiles[i].envelope=envelope
   return r.status
 })
 const snapshot=join(directory,'snapshot.sqlite')
 const db=new DatabaseSync(database)
 try{
   db.prepare('VACUUM INTO ?').run(snapshot)
 }finally{db.close()}
 const revisions=await Promise.all([0,1].map(()=>post('save',{envelope:fixture(32)},tokens[0])))
 assert.deepEqual(revisions.map(r=>r.status).sort(),[200,409])
 await stop()
 await start()
 const {name,password,envelope}=profiles[1]
 const result=await post('login',{name,password})
 assert.equal(result.status,200)
 assert.deepEqual(result.body.envelope,envelope)
 assert.equal((await post('save',{envelope:fixture(32)},tokens[1])).status,401)
 console.log('Conflict handling, restart persistence and expired sessions passed')
 const overflow=await round('login burst',12,1,async i=>{
   const {name,password}=profiles[i%profiles.length]
   const r=await post('login',{name,password})
   if(r.status===429)assert.ok(Number(r.retry)>0)
   else assert.equal(r.status,200)
   return r.status
 })
 assert.ok(overflow[200]>=8)
 assert.equal((await get('/api/ready')).status,200)
 await stop()
 await start(snapshot)
 const restored=await post('login',{name:profiles[0].name,password:profiles[0].password})
 assert.equal(restored.status,200)
 assert.deepEqual(restored.body.envelope,profiles[0].envelope)
 console.log('SQLite snapshot restored the pre-conflict revision in a fresh server')
}finally{
 await stop()
 rmSync(directory,{recursive:true,force:true})
}
