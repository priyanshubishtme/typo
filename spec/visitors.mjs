// Independent browser profiles exercise the same release at once.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const url=process.env.TYPO_URL||'http://127.0.0.1:4391/'
assert.equal(new URL(url).hostname,'127.0.0.1')
const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
})
try{
 const visitors=await Promise.allSettled(['spring','forest','summer','winter','island','harbor'].map(async(word,i)=>{
   const mobile=i%2===0
   const p=await browser.newPage({
     viewport:mobile?{width:390,height:780}:{width:1366,height:768},
     isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'
   })
   p.setDefaultTimeout(18000)
   const errors=[]
   p.on('pageerror',error=>errors.push(error.message))
   p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
   await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({graphics:'2D',mute:true,motion:false}))
   const press=s=>p.locator(s).first()[mobile?'tap':'click']()
   await p.goto(url)
   await press('header .signActions a[href="#home"]')
   await press('.stationPractice a[href="#test"]')
   await p.selectOption('#mode',{label:'Custom'})
   await p.fill('.testing textarea',word)
   await press('#begin')
   await p.waitForSelector('#line')
   if(mobile)await press('.phoneInput')
   const type=letter=>mobile?p.keyboard.insertText(letter):p.keyboard.type(letter)
   await type('x')
   await p.keyboard.press('Backspace')
   for(const letter of word){
     await type(letter)
     // A run must last at least one second to qualify for a certificate.
     await p.waitForTimeout(245)
   }
   await p.waitForSelector('.report')
   assert.ok(await p.locator('.award').isVisible(),await p.innerText('.report'))
   assert.match(await p.innerText('.award'),/85.7%/)
   assert.match(await p.innerText('.award'),/100.0%/)
   await p.fill('.award input',word)
   assert.equal(await p.textContent('.recipient'),word)
   if(i===1){
     const pdf=await p.pdf({printBackground:true,preferCSSPageSize:true})
     assert.equal(pdf.subarray(0,4).toString(),'%PDF')
     assert.ok(pdf.length>10000)
   }
   await p.goto(url+'#progress')
   await p.reload()
   await press('#history details summary')
   assert.equal(await p.locator('#history a[href^="#results/"]').count(),1)
   await press('#history a[href^="#results/"]')
   await p.waitForSelector('.award')
   assert.match(await p.innerText('.award'),/85.7%/)
   assert.deepEqual(errors,[])
   await p.close()
 }))
 const failures=visitors.filter(v=>v.status==='rejected').map(v=>v.reason)
 if(failures.length)throw new AggregateError(failures,'Visitor checks failed')
 console.log('Six simultaneous guest journeys passed including three touch profiles, corrections, certificate PDF and reopened reports')
}finally{await browser.close()}
