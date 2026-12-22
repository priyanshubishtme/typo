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

 await p.clock.install()
 await p.goto(base+'#games')
 await click('[data-game="2"]')
 await p.keyboard.type('the wind')
 await click('#pause')
 await p.clock.fastForward(18000)
 assert.equal(await p.textContent('#live'),'Paused')
 await click('#pause')
 await p.clock.fastForward(14000)
 assert.equal(await p.locator('#back').count(),0)
 await p.clock.fastForward(106000)
 await p.waitForSelector('#back')
 assert.ok((await p.innerText('body')).includes('Almost there'))
 await click('#restart')
 for(let sec=0;sec<120;sec++){
   if(await p.locator('#back').count())break
   const key=await p.textContent('#line strong')
   await p.keyboard.type(key)
   await p.clock.fastForward(1000)
 }
 await p.waitForSelector('#next')
 assert.equal((await save()).history[0].ms,120000)
 console.log('Fire capped, pause excluded, idle shift lost, steady shift passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
