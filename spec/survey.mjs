import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await browser.newPage({viewport:{width:390,height:740},reducedMotion:'reduce'})
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({graphics:'2D',mute:true}))
 const base=process.env.TYPO_URL||'http://127.0.0.1:4488/'
 await p.goto(base+'#home')
 await p.click('a[href="#orbit"]')
 await p.waitForSelector('.spaceView canvas')
 for(const b of await p.locator('.planetList button').all()){
   await b.click()
   await p.click('#scanWorld')
 }
 await p.reload()
 await p.waitForSelector('#survey')
 assert.match(await p.innerText('#survey'),/8.8/)
 await p.click('#goBack')
 await p.waitForURL('**/#home')
 await p.goto(base+'#music')
 await p.click('#findPicks')
 await p.selectOption('.libSearch select','studio')
 assert.equal(await p.locator('.libPick').count(),3)
 await p.locator('.libPick').first().click()
 await p.click('#playMusic:enabled')
 await p.waitForFunction(()=>!document.querySelector('#movie').paused)
 await p.click('#seekNext')
 assert.ok(await p.locator('#movie').evaluate(v=>v.currentTime>=15))
 await p.click('#findPicks')
 await p.locator('.shelves button').nth(1).click()
 await p.locator('.libPick').filter({hasText:'Apricot Line'}).click()
 await p.waitForFunction(()=>document.querySelector('#movie').videoWidth===1280)
 await p.click('#wideTV')
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('.cinema').count(),0)
 await p.goto(base+'#titan')
 await p.click('[data-app="6"]')
 const log=p.locator('.osWindow[aria-label="Records"]')
 await log.locator('select').first().selectOption('North')
 assert.equal(await log.locator('tbody tr').count(),2)
 for(const id of ['R00','R17','R31','R36','R40','R47','R49']){
   await log.locator('input').fill(id)
   await log.locator('form button').click()
 }
 await p.reload()
 await p.click('[data-app="6"]')
 assert.match(await log.innerText(),/6.6/)
 console.log('Survey, history, studio media and Titan Records passed')
 await p.goto(base+'#map')
 await p.click('#resumeStory')
 for(let i=1;i<=7;i++){
   await p.waitForURL('**/#story/'+i)
   await p.waitForSelector('#advance')
   await p.evaluate(()=>{
     for(let line=0;line<60&&document.querySelector('#advance');line++)document.querySelector('#advance').click()
     for(const b of document.querySelectorAll('[data-answer]'))if(b.isConnected)b.click()
   })
   await p.waitForSelector('#playfield')
   const text=await p.textContent('#line')
   await p.keyboard.type(text)
   await p.click('#next')
   console.log('Rescue',i)
 }
 await p.waitForURL('**/#story/8')
 await p.waitForSelector('#advance')
 await p.click('#log')
 await p.waitForSelector('dialog[open] article p')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
