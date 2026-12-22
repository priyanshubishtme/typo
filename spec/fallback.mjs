import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-webgl']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const base=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 const click=selector=>p.locator(selector).first().click()
 const enter=async()=>p.keyboard.type(await p.locator('#line').textContent())
 const save=()=>p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]))
 const snap=name=>p.screenshot({path:'.tmp/'+name+'.png'})
 await p.addInitScript(()=>{localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'High',mute:true,motion:false})})
 p.setDefaultTimeout(25000)

 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(base+'#home')
 await p.waitForSelector('.fallbackVista')
 await p.waitForTimeout(2300)
 assert.equal(await p.locator('body.immersive').count(),0)
 await snap('no-webgl')
 await click('nav a[href="#story"]')
 await p.waitForSelector('.monitor canvas')
 await snap('no-webgl-story')
 await p.keyboard.press('Space')
 await p.waitForSelector('[data-speaker="Vela"]')
 await click('#log')
 await p.waitForSelector('dialog[open]')
 await p.keyboard.press('Escape')
 await p.reload()
 await p.waitForSelector('[data-speaker="Vela"]')
 await click('nav a[href="#course"]')
 await click('#continue')
 await click('#guide')
 await enter()
 await click('#next')
 await enter()
 await p.waitForSelector('.restored')
 await snap('flat-repaired')
 await click('.brand')
 await p.setViewportSize({width:390,height:844})
 await snap('phone')
 for(const hash of ['story','map','course','games','progress','test','settings','credits','systems/1']){
   await p.goto(base+'#'+hash)
   await p.waitForSelector('[data-page="'+hash.split('/')[0]+'"]')
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),hash)
   await snap('phone-'+hash.split('/')[0])
 }
 console.log('No WebGL, transcript, reload, reduced motion, and narrow layouts passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
