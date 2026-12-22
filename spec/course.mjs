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
 await p.addInitScript(()=>{localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',mute:true,motion:false})})
 p.setDefaultTimeout(8500)

 await p.goto(base+'#course/7')
 assert.equal(await p.locator('[data-l]:disabled').count(),6)
 await click('#continue')
 await click('#watch')
 await snap('demo-held')
 await click('#guide')
 await p.keyboard.press('x')
 assert.equal(await p.textContent('#line strong'),'a')
 await enter()
 await click('#next')
 await p.keyboard.type('x'.repeat((await p.textContent('#line')).length))
 await p.waitForSelector('#back')
 assert.equal((await save()).lesson,0)
 await click('#back')
 for(let i=1;i<=7;i++){
   await p.goto(base+'#course/'+i)
   await click('#continue')
   await click('[data-practice]')
   for(let j=0;j<3;j++){
     await enter()
     await click('#next')
   }
   await click('#guide')
   await enter()
   await click('#next')
   await enter()
   await p.waitForSelector('#back')
   assert.equal((await save()).lesson,i)
   await click('#back')
   console.log('System',i,'passed')
 }
 await p.reload()
 await p.waitForSelector('.tile')
 assert.equal(await p.locator('.tile:enabled').count(),7)
 assert.equal(Object.values((await save()).medals).reduce((a,b)=>a+b,0),63)
 await snap('full-course')
 await click('#review')
 await enter()
 await p.waitForSelector('#back')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
