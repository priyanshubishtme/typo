// Compare cold starts and input dispatch on local production and GitHub Pages.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
const url=process.env.TYPO_URL||'http://127.0.0.1:4297/'
try{
 for(const mode of ['2D','High','Medium','Low']){
   const p=await b.newPage({viewport:{width:1366,height:768}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   p.setDefaultTimeout(45000)
   await p.addInitScript(graphics=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics,mute:true}),mode)
   await p.goto(url+'#home',{waitUntil:'domcontentloaded'})
   await p.waitForSelector('#firstTour')
   const ready=await p.evaluate(()=>Math.round(performance.now()))
   if(mode!=='2D')await p.waitForSelector('body.immersive')
   const loaded=await p.evaluate(()=>Math.round(performance.now()))
   await p.waitForTimeout(950)
   await p.screenshot({path:'.tmp/'+(process.env.RUN||'prod')+'-'+mode+'-home.png'})
   await p.click('nav a[href="#test"]')
   await p.selectOption('#mode',{index:2})
   await p.click('#begin')
   await p.waitForTimeout(1700)
   const perf=await p.evaluate(async()=>{
     const calls=[],frames=[]
     for(let i=0;i<72;i++){
       const key=document.querySelector('#line strong').textContent
       const t=performance.now()
       window.dispatchEvent(new KeyboardEvent('keydown',{key}))
       calls.push(performance.now()-t)
       requestAnimationFrame(()=>frames.push(performance.now()-t))
       await new Promise(r=>setTimeout(r,75))
     }
     await new Promise(requestAnimationFrame)
     const p95=values=>+values.sort((a,b)=>a-b)[Math.floor(values.length*.95)].toFixed(2)
     return {cursor:Number(document.querySelector('#line').dataset.cursor),keyMs95:p95(calls),rafMs95:p95(frames)}
   })
   assert.equal(perf.cursor,72)
   await p.screenshot({path:'.tmp/'+(process.env.RUN||'prod')+'-'+mode+'-reader.png'})
   await p.click('.exit')
   await p.click('nav a[href="#games"]')
   await p.click('[data-game="5"]')
   await p.waitForTimeout(1800)
   await p.screenshot({path:'.tmp/'+(process.env.RUN||'prod')+'-'+mode+'-arcade.png'})
   assert.deepEqual(errors,[])
   console.log(mode,JSON.stringify({ready,loaded,...perf}))
   await p.close()
 }
}finally{await b.close()}
