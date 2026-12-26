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
 await p.goto(base+'#home')
 await p.click('.districtLink')
 await p.click('a[href="#diner"]')
 await p.waitForSelector('#visit:enabled')
 await p.click('#owlGuide')
 await p.waitForSelector('.owlGuide[open]')
 await p.click('.owlGuide button')
 await p.screenshot({path:'.tmp/restaurant.png'})
 await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('#visit').textContent==='Choose destination')
 await p.keyboard.up('w')
 await p.click('.dinerBar>a')
 for(const answer of [1,0,2,2,1,0]){
   await p.waitForSelector('#position')
   for(let i=0;i<6;i++)await p.click('#advance')
   await p.locator('[data-answer]').nth(answer).click()
   await p.waitForSelector('#line')
   await p.keyboard.type(await p.textContent('#line'))
   await p.click('#next')
 }
 await p.waitForSelector('#diner')
 await p.reload()
 await p.getByText(/6\/6/).first().waitFor()
 assert.deepEqual(errors,[])
 console.log('Walk, exit proximity, six cases, dispatch typing and saved progress passed')
}finally{await browser.close()}