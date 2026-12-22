import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.env.TYPO_URL||'http://127.0.0.1:4391/'
assert.equal(new URL(base).hostname,'127.0.0.1')
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const handle='trial'+Date.now()
const password=crypto.randomUUID()
try{
 async function login(action,pass=password){
   const p=await b.newPage()
   p.setDefaultTimeout(9000)
   await p.goto(base+'#account/'+action)
   await p.selectOption('#location','cloud')
   await p.fill('#handle',handle)
   await p.fill('#pass',pass)
   await p.click('form.signForm button')
   return p
 }
 const a=await login('signup')
 await a.click('#flatMode')
 await a.goto(base+'#titan')
 await a.click('[data-app="4"]')
 await a.fill('.workspace textarea','synced clue')
 await a.keyboard.press('Tab')
 await a.goto(base+'#account')
 await a.click('#logout')
 await a.waitForSelector('.welcomeNav')
 const wrong=await login('login',crypto.randomUUID())
 await wrong.getByText(/Check your credentials/).waitFor()
 const second=await login('login')
 await second.waitForSelector('#flatMode[aria-pressed=true]')
 await second.goto(base+'#titan')
 await second.click('[data-app="4"]')
 assert.equal(await second.inputValue('.workspace textarea'),'synced clue')
 const result=await second.evaluate(()=>fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.status))
 assert.equal(result,401)
 console.log('Cloud registration, logout, rejection, isolated browser login, synced notes and unauthenticated write checks passed')
}finally{await b.close()}