// Exercise actual rendering while typing, with no simulated clocks or page reloads.
import {chromium} from 'playwright-core'
import {mkdirSync,appendFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const base=process.env.TYPO_URL||'http://127.0.0.1:4297/'
const tag=process.env.RUN||'immersive'
const report='.tmp/'+tag+'.jsonl'
writeFileSync(report,'')
const log=measure=>appendFileSync(report,JSON.stringify({date:new Date().toISOString(),...measure})+'\n')
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.setDefaultTimeout(45000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);log({error:e.message})})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());log({error:m.text()})}})
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({mute:true,graphics:'High'}))
 await p.goto(base+'#home')
 const click=s=>p.locator(s).first().click()
 const wait=s=>p.waitForSelector(s)
 const shot=async name=>{
   await p.waitForTimeout(2200)
   await p.screenshot({path:'.tmp/'+tag+'-'+name+'.png'})
   log({name})
 }
 const enter=async(ms=172)=>{
   const passage=await p.textContent('#line')
   await p.keyboard.type(passage,{delay:ms})
 }
 await wait('body.immersive')
 await shot('home')
 await click('nav a[href="#course"]')
 await click('#place')
 await enter()
 await click('#next')
 for(let i=0;i<7;i++){
   await shot('demo'+i)
   await click('#guide')
   await shot('guide'+i)
   await enter()
   await click('#next')
   await enter()
   await wait('#next')
   await shot('system'+i)
   await click('#next')
 }
 await click('nav a[href="#story"]')
 for(let i=0;i<7;i++){
   for(let j=0;j<[4,3,3,3,3,3,2][i];j++){
     await p.waitForTimeout(3200)
     if(j===1)await shot('story'+i)
     await click('#advance')
   }
   if(i!==0){
     await p.waitForTimeout(1300)
     await p.locator('[data-answer]').nth([0,1,0,2,2,1,1][i]).click()
   }
   await shot('mission'+i)
   await enter(200)
   await wait('#next')
   await click('#next')
 }
 await shot('ending')
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]))
 assert.equal((await state()).chapter,7)
 assert.equal((await state()).lesson,7)
 for(const [i,sec] of [15,60,180,300].entries()){
   const profile=['High','Medium','Low','High'][i]
   await click('a[href="#settings"]')
   await p.selectOption('select',profile)
   await click('nav a[href="#test"]')
   await p.selectOption('#mode',{index:i})
   await p.selectOption('#duration',{index:[0,2,4,5][i]})
   await click('#begin')
   await shot('test'+sec)
   const timings=await p.evaluate(async()=>{
     const latencies=[],frames=[]
     let n=0
     for(;;){
       const ch=document.querySelector('#line strong')?.textContent
       if(!ch)break
       const t=performance.now()
       window.dispatchEvent(new KeyboardEvent('keydown',{key:ch}))
       latencies.push(performance.now()-t)
       requestAnimationFrame(()=>frames.push(performance.now()-t))
       n++
       await new Promise(r=>setTimeout(r,130))
     }
     const p95=a=>a.sort((x,y)=>x-y)[Math.floor(a.length*.95)]
     return {n,keyMs:p95(latencies),frameMs:p95(frames)}
   })
   const r=(await state()).history[0]
   log({profile,sec,...timings,correct:r.correct,accuracy:r.accuracy,wpm:r.wpm,raw:r.raw})
   assert.equal(r.ms,1000*sec)
   assert.ok(Math.abs(r.correct-timings.n)<=1)
   assert.equal(r.accuracy,100)
   await shot('result'+sec)
 }
 assert.deepEqual(errors,[])
 log({finished:true})
}finally{await b.close()}
