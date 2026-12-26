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
 await go('test')
 await click('#begin')
 await p.waitForSelector('body.immersive .console')
 await p.waitForTimeout(1700)
 const box=await p.locator('.console').boundingBox()
 const press=async offset=>p.mouse.click(box.x+box.width*(1-offset*.767/1.21),box.y+box.height*1.063)
 for(const [offset,selector,label] of [[.194,'#soundRound','Mute'],[.314,'#pause','Resume (Esc)'],[.314,'#pause','Pause (Esc)']]){
   await press(offset)
   await p.waitForSelector(selector+'[title="'+label+'"]',{timeout:4000})
 }
 assert.deepEqual(errors,[])
 console.log('Desk controls toggle speaker and pause/resume')
}finally{await browser.close()}
