import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const base=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 const click=selector=>p.locator(selector).first().click()
 const enter=async()=>p.keyboard.type(await p.locator('#line').textContent())
 const save=()=>p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]))
 const snap=name=>p.screenshot({path:'.tmp/'+name+'.png'})
 await p.addInitScript(()=>{localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({lesson:7,graphics:'Medium',mute:true,motion:false})})
 p.setDefaultTimeout(45000)

 await p.goto(base+'#home')
 await p.waitForSelector('body.immersive')
 await click('.repairs div a')
 for(let i=1;i<=7;i++){
   await p.waitForSelector('.inspection')
   if(i>1)await p.locator('.switches a').nth(i-1).click()
   await p.waitForTimeout(1200)
   assert.ok((await p.innerText('.inspection')).includes('ONLINE'))
   await snap('tour'+i)
   console.log(i,'checked')
 }
 await click('.inspection .hot')
 await p.waitForSelector('.syllabus')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
