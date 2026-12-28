import {drift} from '../signal/drift.ts'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader']
})
try{
 const p=await browser.newPage({viewport:{width:1030,height:700},deviceScaleFactor:0.78,reducedMotion:'reduce'})
 p.setDefaultTimeout(20000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.TYPO_URL||'http://127.0.0.1:4408/'
 const go=async path=>{await p.goto(url+'#'+path)}
 const click=s=>p.locator(s).first().click()


 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({experimental:true,graphics:'High',mute:true,motion:false}))

 await go('night')
 await click('#labWalk')
 assert.equal(await p.locator('#stops option:disabled').count(),2)
 for(const [i,route] of [
 'east(4) north(4)',
 'south(3) east(4) south(1)',
 'west(1) north(4) west(3)',
 'east(3) south(2) west(1) south(2) west(2)',
 'south(1) west(1) south(1) west(1) south(1) west(1) south(1) west(1)',
 'north(4) east(4) south(2) west(2)'
].entries()){
   if(i===3)await click('#lift')
   await p.selectOption('#stops',String(i%3))
   await click('.labCard [data-answer="'+[1,0,2,1,0,2][i]+'"]')
   await p.fill('.labCard textarea',route.replaceAll(' ','\n'))
   await click('[data-run]')
   await p.waitForSelector('dialog.labCard',{state:'hidden'})
 }
 await go('insights')
 await p.waitForSelector('.labReport')
 assert.match(await p.innerText('.labReport'),/6\/6/)
 console.log('Street and cloud delivery progress recorded')
 await go('home')
 await click('#flatMode')
 for(const width of [778,390,1366]){
   await p.setViewportSize({width,height:780})
   assert.ok(await p.isVisible('header a[href="#music"]:visible'))
   assert.equal(await p.locator('.districtLink:visible,.flyOut:visible,.atlasLink:visible').count(),0)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 }
 await go('undertow/1')
 await p.waitForURL('**/#map')
 await p.waitForSelector('.actTabs')
 assert.equal(await p.locator('.actTabs [aria-disabled]').count(),2)
 await p.evaluate(()=>{const id='typo.radio.1';localStorage[id]=JSON.stringify({...JSON.parse(localStorage[id]),chapter:7})})
 await p.reload()
 await click('.actTabs a[href="#map/harbour"]')
 await p.waitForSelector('.townList')
 assert.equal(await p.locator('.townList a').count(),1)
 await click('.townList a')
 for(const [index,ch] of drift.entries()){
   await p.waitForURL('**/#undertow/'+(index+1))
   for(const line of ch.lines)await click('#advance')
   await p.locator('[data-answer]').nth(ch.right).click()
   await p.waitForSelector('.console #line')
   await p.keyboard.type(ch.text)
   await click('#next')
   console.log('Rescued',ch.name)
 }
 await p.waitForURL('**/#map/midnight')
 await p.reload()
 await p.waitForSelector('.townList')
 assert.equal(await p.locator('.townList a').count(),1)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage['typo.radio.1']).extra.undertow),7)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
