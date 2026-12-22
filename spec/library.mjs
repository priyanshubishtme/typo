import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const p=await b.newPage({viewport:{width:1366,height:850}})
const errors=[]
p.setDefaultTimeout(process.env.TYPO_URL?30000:8000)
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/youtu(be|\.be)/i.test(r.url()))errors.push('Unexpected external player')})
const base=process.env.TYPO_URL||'http://127.0.0.1:4297/'
const video=p.locator('#movie')
const click=s=>p.locator(s).click()
const shelf=name=>p.locator('.shelves button').filter({hasText:name}).click()
const ready=()=>p.waitForFunction(()=>document.querySelector('#movie')?.duration>0&&!document.querySelector('#playMusic').disabled)
const playing=()=>p.waitForFunction(()=>!document.querySelector('#movie').paused&&document.querySelector('#movie').currentTime>0)
try{
 await p.goto(base+'#music')
 await ready()
 await p.waitForSelector('#tape.depth')
 await p.hover('#tape',{position:{x:22,y:15}})
 assert.ok(await p.locator('#tape').evaluate(e=>e.style.getPropertyValue('--yaw')))
 await p.locator('.libStar').first().click()
 await shelf('Saved')
 assert.equal(await p.locator('.libPick').count(),1)
 await shelf('Songs')
 await p.selectOption('.libSearch select','English')
 assert.equal(await p.locator('.libPick').count(),3)
 await p.selectOption('.libSearch select','')
 for(const [group,count] of [['Songs',16],['Videos',3]]){
   await shelf(group)
   const picks=p.locator('.libPick')
   assert.equal(await picks.count(),count)
   for(let i=0;i<count;i++){
     await picks.nth(i).click()
     await ready()
     const source=await video.evaluate(v=>v.currentSrc)
     assert.ok(source.startsWith(base)||source.startsWith('blob:'))
     if((group==='Songs'&&i<10)||(group==='Videos'&&!i)){
       assert.match(await p.innerText('#source'),/synced/i)
       await click('#editText')
       const lines=(await p.inputValue('#lines')).trim().split('\n')
       assert.ok(lines.length>5)
       const times=lines.map(l=>l.match(/^\[(\d+):([\d.]+)\]/)).map(m=>Number(m[1])*60+Number(m[2]))
       const seconds=await video.evaluate(v=>v.duration)
       assert.ok(times.every((t,k)=>t<seconds&&(!k||t>times[k-1])),source)
       await click('#editor [data-close]')
     }
     await click('#playMusic')
     await playing()
     await p.keyboard.press('Escape')
   }
 }
 await shelf('Songs')
 await p.locator('.libPick').first().click()
 await ready()
 await click('#credit')
 assert.equal(await p.locator('#creditText a').count(),2)
 await click('#credits [data-close]')
 await p.setViewportSize({width:390,height:844})
 await p.screenshot({path:'.tmp/mobile21.png',fullPage:true})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.ok(await p.locator('.picks').evaluate(e=>e.scrollHeight>e.clientHeight))
 assert.deepEqual(errors,[])
 console.log('All 19 local sources, cue starts, 3D tilt, mobile width, favorites and credits passed')
}finally{await b.close()}
