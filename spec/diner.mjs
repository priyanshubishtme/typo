import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.env.TYPO_URL||'http://127.0.0.1:5298/'
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(10000)
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'High',mute:true,motion:false}))
 await p.goto(base+'#diner')
 await p.waitForURL('**/#map')
 await p.evaluate(()=>{const id='typo.radio.1';localStorage[id]=JSON.stringify({...JSON.parse(localStorage[id]),chapter:7,extra:{undertow:7}})})
 await p.reload()
 await p.click('.actTabs a[href="#map/midnight"]')
 for(const town of ['harbour','midnight']){
   await p.click('.actTabs a[href="#map/'+town+'"]')
   await p.waitForSelector('.actTabs a[aria-current="page"][href="#map/'+town+'"]')
   await p.waitForSelector('.waterfront svg')
   const map=await p.locator('.waterfront svg').boundingBox()
   assert.ok(map.height>300 && Math.abs(map.width/map.height-800/430)<.01)
 }
 await p.click('.waterfront a')
 for(const answer of [1,0,2,2,1,0]){
   await p.waitForSelector('#position')
   for(let i=0;i<6;i++)await p.click('#advance')
   await p.locator('[data-answer]').nth(answer).click()
   await p.waitForSelector('#line')
   await p.keyboard.type(await p.textContent('#line'))
   await p.click('#next')
 }
 await p.waitForSelector('.townList')
 await p.reload()
 await p.waitForSelector('.townList')
 assert.equal(await p.locator('.townList a').count(),6)
 assert.deepEqual(errors,[])
 console.log('Old town lock, six cases, dispatch typing and saved progress passed')
}finally{await browser.close()}