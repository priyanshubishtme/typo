import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const base=process.env.TYPO_URL||'http://127.0.0.1:5297/'
try{
 const p=await browser.newPage()
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',motion:false,mute:true}))
 await p.goto(base+'#home')
 await p.click('.huntLink')
 await p.click('[aria-label="Minimise Terminal"]')
 await p.click('[data-task="3"]')
 await p.fill('#command','T-14')
 await p.press('#command','Enter')
 await p.getByText(/Check the evidence/).waitFor()
 const solutions=['T-41','108.4','12','east']
 for(const [n,key] of solutions.entries()){
   if(n===2)await p.setViewportSize({width:390,height:844})
   await p.click('[data-app="0"]')
   await p.click('#evidence')
   if(n===1){
     await p.getByRole('button',{name:'108.4'}).click()
     assert.match(await p.innerText('#tuned'),/Knock.*Knock/)
   }
   await p.click('[data-app="3"]')
   await p.fill('#command',key)
   await p.press('#command','Enter')
   await p.waitForSelector('#line')
   await p.keyboard.type(await p.textContent('#line'))
   await p.click('#next')
   assert.match(await p.innerText('.osMenu'),new RegExp('0'+(n+1)+' / 04'))
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.reload()
 }
 await p.getByText('Manual control restored').waitFor()
 await p.goto(base+'#course')
 assert.equal(await p.locator('[data-block]').count(),42)
 await p.click('[data-block="38"]')
 await p.keyboard.type(await p.textContent('#line'))
 await p.click('#next')
 assert.ok(await p.locator('#continue').isVisible())
 assert.equal(await p.locator('.tile:disabled').count(),6)
 await p.goto(base+'#test')
 await p.check('#mix0')
 await p.check('#mix1')
 await p.check('#mix2')
 await p.click('[data-time="120"]')
 assert.match(await p.textContent('#line'),/(?=.*\d)(?=.*[A-Z])(?=.*[.,!?])/)
 await p.click('.exit')
 await p.selectOption('#mode','Blind typing')
 await p.click('#begin')
 await p.keyboard.type('ab')
 assert.equal(await p.textContent('#line span'),'••')
 assert.deepEqual(errors,[])
 console.log('Four desktop missions, reload, narrow layout, course protection, modifiers and blind mode passed')
}finally{await browser.close()}
