import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.env.TYPO_URL||'http://127.0.0.1:4500/'
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1360,height:820}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
const click=s=>p.locator(s).first().click()
const go=page=>p.goto(base+'#'+page)
try{
 await go('welcome')
 await p.waitForSelector('#quickText')
 assert.equal(await p.locator('#quickText option').count(),19)
 const input=p.locator('.testDrive input')
 for(const width of [320,390,768,1440]){
   await p.setViewportSize({width,height:800})
   await p.selectOption('#quickText','17')
   await p.selectOption('#quickEffect','Pop')
   assert.ok(await input.evaluate(el=>document.activeElement===el))
   const prompt=await p.textContent('#quickPrompt')
   await input.pressSequentially(prompt.slice(0,3))
   assert.ok(await p.locator('.miniLine .hit').last().evaluate(s=>s.getAnimations().length>0))
   await p.selectOption('#quickEffect','Off')
   await input.fill(prompt.slice(0,-1))
   assert.equal(await p.locator('.miniLine').evaluate(s=>s.getAnimations({subtree:true}).length),0)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.ok(await p.locator('.miniLine .aim').evaluate(e=>{
     const rect=e.getBoundingClientRect(),area=e.closest('.miniLine').getBoundingClientRect()
     return rect.bottom<=area.bottom+1&&rect.top>=area.top-1
   }))
   await input.fill(prompt)
   assert.match(await p.innerText('.demoHelp'),/Line complete/)
   await click('#quickNext')
   assert.equal(await p.inputValue('#quickText'),'18')
   assert.equal(await input.inputValue(),'')
   await click('#quickNext')
   assert.equal(await p.inputValue('#quickText'),'0')
   console.log(width,'px passed')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
