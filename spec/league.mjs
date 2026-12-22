// Real-time passage through the complete arcade. Use a disposable browser profile.
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const file='.tmp/league.jsonl'
writeFileSync(file,'')
function log(result){appendFileSync(file,JSON.stringify({utc:new Date().toISOString(),...result})+'\n')}
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
const base=process.env.TYPO_URL||'http://127.0.0.1:4297/'
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);log({error:e.message})})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());log({error:m.text()})}})
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',motion:true,mute:true}))
 await p.goto(base+'#games')
 for(const game of [0,1,4,3,2]){
   await p.locator('.cartridge').nth(game).click()
   for(let level=1;level<=9;level++){
     await p.waitForSelector('#playfield')
     const name=await p.textContent('.console small')
     assert.ok(name.includes('Lv 0'+level))
     const target=game===2?(30+level*10)*1000:0
     const interval=game===2?460:game===1?119:179
     const began=Date.now()
     const input=await p.evaluate(async({interval,game,target})=>{
       const start=performance.now()
       let total=0,misses=0
       const send=key=>window.dispatchEvent(new KeyboardEvent('keydown',{key}))
       while(document.querySelector('#line strong')){
         const char=document.querySelector('#line strong').textContent
         if(total===3&&game!==1&&game!==0){
           send(char==='x'?'c':'x')
           misses++
           await new Promise(r=>setTimeout(r,110))
         }
         send(char)
         total++
         await new Promise(r=>setTimeout(r,interval+Math.sin(total)*19))
         if(performance.now()-start>Math.max(target+9000,65000))throw new Error('Level did not end')
       }
       return {total,misses}
     },{interval,game,target})
     await p.waitForSelector('#back')
     const score=await p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]).history[0])
     const passed=await p.locator('#next').count()===1
     log({game,level,passed,elapsed:Date.now()-began,...input,correct:score.correct,errors:score.errors,ms:score.ms,score:score.score})
     if(level===9||!passed)await p.screenshot({path:'.tmp/finish-'+game+'.png'})
     assert.ok(passed,name)
     assert.equal(score.errors,input.misses)
     assert.ok(Math.abs(input.total-score.correct)<=1)
     if(target)assert.equal(score.ms,target)
     await p.click('#next')
   }
 }
 await p.waitForSelector('.cartridge')
 await p.reload()
 const d=await p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]))
 assert.equal(d.history.length,45)
 assert.equal(Object.keys(d.arcade).length,5)
 assert.deepEqual(errors,[])
 log({finished:true,levels:d.history.length})
}finally{await browser.close()}
