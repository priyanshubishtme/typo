// Estimate dispatch and animation scheduling separately. RAF is not a paint timestamp.
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
const tag=process.env.RUN||'frames'
const errors=[]
mkdirSync('.tmp',{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]=JSON.stringify({mute:true}))
 p.setDefaultTimeout(40000)
 await p.goto((process.env.TYPO_URL||'http://127.0.0.1:4297/')+'#settings')
 await p.waitForSelector('body.immersive')
 const samples=[]
 for(const preset of ['High','Low','Medium','High']){
   await p.selectOption('select',preset)
   await p.click('nav a[href="#test"]')
   await p.locator('.mode').last().click()
   await p.fill('textarea','0123456789 fjdk sala Reach for the moon. '.repeat(12))
   await p.click('#begin')
   await p.waitForTimeout(2500)
   const perf=await p.evaluate(async()=>{
     const dispatch=[],frame=[]
     for(let j=0;j<145;j++){
       const k=document.querySelector('#line strong').textContent
       const t=performance.now()
       window.dispatchEvent(new KeyboardEvent('keydown',{key:k}))
       const after=performance.now()
       requestAnimationFrame(()=>frame.push(performance.now()-t))
       dispatch.push(after-t)
       await new Promise(r=>setTimeout(r,89+Math.cos(j)*8))
     }
     await new Promise(requestAnimationFrame)
     const stats=a=>{
       a.sort((x,y)=>x-y)
       const at=i=>Math.round(a[Math.floor(i*a.length)]*10)/10
       return {median:at(.5),p95:at(.95)}
     }
     return {typed:Number(document.querySelector('#line').dataset.cursor),dispatch:stats(dispatch),raf:stats(frame)}
   })
   assert.equal(perf.typed,145)
   console.log(preset,JSON.stringify(perf))
   samples.push({preset,...perf})
   await p.screenshot({path:'.tmp/'+tag+'-'+preset+'.png'})
   await p.click('.exit')
   await p.click('a[href="#settings"]')
 }
 writeFileSync('.tmp/'+tag+'.json',JSON.stringify(samples))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
