import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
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
 await p.addInitScript(()=>{localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'Low',mute:true,motion:false})})
 p.setDefaultTimeout(35000)

 await p.goto(base+'#games')
 await p.waitForSelector('.immersive')
 await click('[data-game="4"]')
 await p.waitForTimeout(1800)
 for(const [w,h] of [[1280,720],[1366,768],[1440,900],[1920,1080],[1024,768],[900,720]]){
   await p.setViewportSize({width:w,height:h})
   await p.waitForTimeout(800)
   const box=await p.locator('.viewport').boundingBox()
   const percent=(box.y+box.height)/h
   console.log(w,Math.round(percent*100)+'%')
   await snap('hud'+w)
   assert.ok(percent<.59,'HUD reaches '+percent)
 }
 await click('.exit')
 await p.setViewportSize({width:1280,height:720})
 await click('nav a[href="#course"]')
 await click('#continue')
 await p.waitForTimeout(1800)
 await snap('demo-fixed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
