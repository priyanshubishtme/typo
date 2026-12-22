import {chromium} from 'playwright-core'
import {appendFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const page=await browser.newPage({viewport:{width:1240,height:800}})
const start=Date.now()
function log(item){appendFileSync('.tmp/endurance.jsonl',JSON.stringify({at:new Date().toISOString(),...item})+'\n')}
page.on('pageerror',e=>log({error:e.message}))
page.on('console',m=>{if(m.type()==='error')log({error:m.text()})})
await page.addInitScript(()=>{
  const slot='typo.radio.1'+new URL('.',location.href).pathname.slice(1)
  const prev=JSON.parse(localStorage.getItem(slot)||'{}')
  localStorage.setItem(slot,JSON.stringify({...prev,mute:true,graphics:'2D',motion:false}))
})
try{
 for(let cycle=Number(process.env.START_CYCLE||0);cycle<24;cycle++){
   const interval=[220,170,120,95][cycle%4]
   try{
     await page.goto('http://127.0.0.1:4297/?round='+cycle+'#test')
     await page.selectOption('#mode',{index:cycle%4})
     await page.selectOption('#duration','5 minutes')
     await page.click('#begin')
     log({cycle,interval,version:await page.title()})
     const res=await page.evaluate(async interval=>{
       const t=performance.now()
       const costs=[]
       let total=0
       const send=key=>window.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true}))
       while(performance.now()-t<302000){
         const char=document.querySelector('#line strong')?.textContent
         if(!char)break
         const a=performance.now()
         if(total%37===0){
           send(char==='x'?'z':'x')
           send('Backspace')
         }
         send(char)
         total++
         costs.push(performance.now()-a)
         await new Promise(resolve=>setTimeout(resolve,interval))
       }
       costs.sort((a,b)=>a-b)
       const entry=JSON.parse(localStorage.getItem('typo.radio.1'+new URL('.',location.href).pathname.slice(1))).history[0]
       return {total,p95:costs[Math.floor(.95*costs.length)],ms:entry.ms,correct:entry.correct,errors:entry.errors,accuracy:entry.accuracy,wpm:entry.wpm,raw:entry.raw}
     },interval)
     log({cycle,...res})
     assert.equal(res.ms,300000)
     assert.ok(Math.abs(res.total-res.correct)<=1)
     assert.equal(res.errors,Math.ceil(res.correct/37))
     assert.equal(res.raw,(res.correct+res.errors)/25)
     await page.screenshot({path:'.tmp/soak-'+cycle+'.png'})
   }catch(e){log({cycle,failure:e.message});await page.waitForTimeout(2000)}
 }
 log({runtime:(Date.now()-start)/1000})
}finally{await browser.close()}
