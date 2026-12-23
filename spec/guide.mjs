import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',lesson:7,mute:true}))
 const url=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 const click=s=>p.locator(s).first().click()
 p.setDefaultTimeout(12000)
 await p.goto(url+'#home')
 await click('#firstTour')
 await click('#nextTour')
 await p.keyboard.type('xfj jf')
 assert.equal(await p.locator('#tourKeys .complete').count(),5)
 await click('#nextTour')
 await click('.welcome a[href="#course"]')
 await click('[data-l="0"]')
 await p.selectOption('#tempo','270')
 await p.keyboard.type('a')
 assert.equal(await p.getAttribute('#line','data-cursor'),'1')
 await click('.exit')
 for(let i=0;i<7;i++){
   await click('[data-l="'+i+'"]')
   await click('#allDrills')
   await click('[data-block="'+(i*6+3)+'"]')
   for(let k=0;k<3;k++){
     await p.keyboard.type(await p.textContent('#line'))
     await click(k===2?'#back':'#next')
   }
   await click('.exercises a[href="#course"]')
 }
 const stats=await p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]))
 assert.equal(Object.keys(stats.extra).length,21)
 assert.equal(stats.intro,1)
 await p.goto(url+'#test')
 await p.selectOption('#mode',{index:2})
 await p.locator('.difficulty').last().click()
 await click('#begin')
 assert.equal(await p.locator('#transcript').count(),0)
 await click('#hideKeys')
 await click('#details')
 assert.ok(await p.isHidden('#rating'))
 await click('#details')
 await p.keyboard.type('xx')
 await p.waitForSelector('#rating b')
 await p.keyboard.press('Backspace')
 await p.keyboard.press('Backspace')
 for(let k=0;k<10;k++){
   await p.evaluate(()=>{
     for(let n=0;n<75;n++)window.dispatchEvent(new KeyboardEvent('keydown',{key:document.querySelector('#line strong').textContent}))
   })
   await p.waitForTimeout(50)
   const visible=await p.evaluate(()=>{
     const a=document.querySelector('#line').getBoundingClientRect(),b=document.querySelector('#line strong').getBoundingClientRect()
     return b.top>=a.top-1&&b.bottom<=a.bottom+1
   })
   assert.ok(visible,'caret at '+k)
 }
 assert.equal(await p.getAttribute('#line','data-cursor'),'750')
 await p.screenshot({path:'.tmp/wrap.png'})
 await click('.exit')
 await p.goto(url+'#home')
 await p.waitForSelector('#firstTour')
 assert.match(await p.textContent('#firstTour'),/Guide|How to play/)
 assert.deepEqual(errors,[])
 console.log('Onboarding, instant start, 21 additional exercises, live rating, accuracy and 750-character wrapping passed')
}finally{await b.close()}
