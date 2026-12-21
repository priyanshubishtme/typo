import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto((process.env.TYPO_URL||'http://127.0.0.1:5297/')+'#home')
 await p.waitForSelector('body.immersive')
 await p.waitForTimeout(1500)
 await p.screenshot({path:'.tmp/station-final.png'})
 await p.click('nav a[href="#test"]')
 await p.click('#begin')
 await p.waitForTimeout(2600)
 const timing=await p.evaluate(async()=>{
   const durations=[],frames=[]
   for(let i=0;i<24;i++){
     const key=document.querySelector('#line strong').textContent
     const event=new KeyboardEvent('keydown',{key})
     const start=performance.now()
     window.dispatchEvent(event)
     durations.push(performance.now()-start)
     await new Promise(requestAnimationFrame)
     frames.push(performance.now()-start)
   }
   const stats=a=>a.sort((x,y)=>x-y).filter((_,i)=>i===12||i===22)
   return {processed:document.querySelector('#line span').textContent.length,handlerMs:stats(durations),nextFrameMs:stats(frames)}
 })
 console.log(timing)
 assert.ok(timing.processed>0)
 await p.screenshot({path:'.tmp/transmit-final.png'})
 assert.deepEqual(errors,[])
}finally{await b.close()}
