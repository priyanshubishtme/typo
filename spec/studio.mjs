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


 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({graphics:'High',mute:true,motion:false}))

 await go('night')
 await click('#labWalk')
 for(const [floor,route] of ['east(4) north(4)','east(3) south(2) west(1) south(2) west(2)'].entries()){
   if(floor)await click('#lift')
   await p.selectOption('#stops','0')
   await click('.labCard [data-answer="1"]')
   await p.fill('.labCard textarea',route.replaceAll(' ','\n'))
   await click('[data-run]')
   await p.waitForSelector('dialog.labCard',{state:'hidden'})
 }
 await go('insights')
 await p.waitForSelector('.labReport')
 assert.match(await p.innerText('.labReport'),/2\/6/)
 console.log('Street and cloud delivery progress recorded')
 await go('home')
 await click('#flatMode')
 for(const width of [778,390,1366]){
   await p.setViewportSize({width,height:780})
   assert.ok(await p.isVisible('header a[href="#music"]:visible'))
   assert.equal(await p.locator('.districtLink:visible,.flyOut:visible,.atlasLink:visible').count(),0)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 }
 await go('map')
 await click('.undertow summary')
 await click('.undertow a')
 for(const [index,ch] of drift.entries()){
   await p.waitForURL('**/#undertow/'+(index+1))
   for(const line of ch.lines)await click('#advance')
   await p.locator('[data-answer]').nth(ch.right).click()
   await p.waitForSelector('.console #line')
   await p.keyboard.type(ch.text)
   await click('#next')
   console.log('Rescued',ch.name)
 }
 await p.waitForURL('**/#map')
 await p.reload()
 await p.waitForSelector('.undertow')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage['typo.radio.1']).extra.undertow),7)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
