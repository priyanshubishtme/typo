import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.env.TYPO_URL||'http://127.0.0.1:4297/'
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const p=await browser.newPage({viewport:{width:1366,height:860}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
try{
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',mute:true}))
 await p.goto(base+'#test')
 await p.selectOption('#duration','3 minutes')
 for(const mode of ['Python','Linux shell','HTML & CSS','Redis & gRPC']){
   await p.selectOption('#mode',mode)
   assert.ok(await p.isHidden('#mix'))
   assert.ok(await p.isEnabled('#begin'))
   const text=(await p.innerText('#sample')).slice(0,10)
   await p.click('#begin')
   await p.keyboard.type(text)
   assert.equal(await p.getAttribute('#line','data-cursor'),'10')
   await p.click('.exit')
   assert.equal(await p.inputValue('#mode'),mode)
   assert.equal(await p.inputValue('#duration'),'3 minutes')
 }
 await p.selectOption('#mode','Custom')
 await p.fill('textarea','q')
 await p.click('#begin')
 await p.keyboard.type('q')
 await p.waitForSelector('.report')
 assert.match(await p.innerText('.report'),/SHORT SAMPLE/)
 await p.click('#back')
 assert.equal(await p.inputValue('textarea'),'')
 assert.ok(await p.isEnabled('#begin'))
 assert.equal(await p.inputValue('#mode'),'Words')
 assert.deepEqual(errors,[])
 console.log('Four coding modes, timer, sample eligibility and custom text privacy passed')
}finally{await browser.close()}
