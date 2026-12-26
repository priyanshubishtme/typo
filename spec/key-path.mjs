import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader']
})
try{
 const p=await browser.newPage({viewport:{width:1030,height:700},deviceScaleFactor:0.55,reducedMotion:'reduce'})
 p.setDefaultTimeout(20000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.TYPO_URL||'http://127.0.0.1:4408/'
 const go=async path=>{await p.goto(url+'#'+path)}
 const click=s=>p.locator(s).first().click()

 p.on('pageerror',e=>console.log(e.message))
 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({graphics:'2D',mute:true,motion:false}))


 await go('course')
 await click('.pathOpen')
 for(let group=1;group<=6;group++){
   await click('.pathRow')
   for(let stage=1;stage<=5;stage++){
     await p.waitForURL('**/#course/path/'+group+'/'+stage)
     await p.waitForSelector('#line')
     const target=await p.textContent('#line')
     if(group===1&&stage===1)await p.keyboard.press('z')
     await p.keyboard.type(target)
     await click('#next')
   }
   console.log('Guided track',group)
 }
 await p.waitForSelector('.pathOpen')
 await p.reload()
 await click('.pathOpen')
 assert.equal(await p.locator('.pathRow b').first().innerText(),'Best 93.8% →')
 await go('games')
 await click('#launch')
 await click('#theatre')
 await p.waitForSelector('.console.theatre')
 await click('#theatre')
 assert.equal(await p.locator('.console.theatre').count(),0)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
