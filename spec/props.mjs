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
 await p.addInitScript(()=>{localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'Medium',mute:true,motion:true})})
 p.setDefaultTimeout(35000)

 await p.goto(base+'#home')
 await p.waitForSelector('.immersive')
 await p.waitForTimeout(1700)
 for(const [x,y,name,route] of [[930,345,'Titan Hunt','titan'],[846,556,'Typing test','test'],[569,475,'Radio tuner','tuner'],[1155,541,'Arcade break','games'],[1103,469,'Flight log','progress']]){
   await p.mouse.move(x,y)
   await p.waitForTimeout(400)
   const tip=await p.textContent('.hotspot')
   if(!tip.includes(name))await snap('look')
   assert.ok(tip.includes(name),name+' saw '+tip)
   await p.mouse.click(x,y)
   if(route==='tuner'){
     await p.waitForSelector('#dialPopup')
     await p.mouse.wheel(0,120)
     await p.waitForSelector('[data-preset="1"][aria-pressed=true]')
     assert.equal((await save()).radio,1)
     await click('#dialPopup [aria-label="Close tuner"]')
     continue
   }
   await p.waitForSelector('[data-page="'+route+'"]')
   console.log(name)
   await click('.brand')
   await p.waitForTimeout(2600)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
