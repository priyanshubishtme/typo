import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const url=process.env.TYPO_URL||'https://priyanshubishtme.github.io/typo/nightshift/'
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await browser.newPage({viewport:{width:1240,height:760}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{
   const key='typo.radio.1'
   localStorage[key]??=JSON.stringify({chapter:7,lesson:7})
   const slot=key+new URL('.',location.href).pathname.slice(1)
   localStorage[slot]??=JSON.stringify({graphics:'2D',mute:true,motion:false})
 })
 await p.goto(url+'#home')
 await p.waitForSelector('.hero')
 const title=await p.textContent('.repairs')
 assert.ok(title.includes('0/7'))
 await p.click('nav a[href="#test"]')
 await p.locator('.mode').last().click()
 await p.fill('textarea','a walk along the coast')
 await p.click('#begin')
 await p.keyboard.type('a walk along the coast',{delay:120})
 await p.waitForSelector('.mailLink')
 await p.click('.mailLink')
 await p.waitForSelector('.letters')
 await p.reload()
 await p.waitForSelector('.letters')
 assert.ok((await p.textContent('.letters')).includes('Ground control'))
 await p.screenshot({path:'.tmp/published-mail.png'})
 const state=await p.evaluate(()=>[localStorage['typo.radio.1'],JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)])])
 assert.equal(state[0],JSON.stringify({chapter:7,lesson:7}))
 assert.equal(state[1].history.length,1)
 assert.equal(state[1].history[0].correct,22)
 assert.equal(state[1].chapter,0)
 assert.deepEqual(errors,[])
 console.log('Independent save slot, custom test, Earth inbox and reload passed')
}finally{await browser.close()}
