import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const page=await b.newPage({viewport:{width:1366,height:850}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
const base=process.env.TYPO_URL||'http://127.0.0.1:4297/'
const media=page.locator('video')
const shelf=name=>page.locator('.shelves button').filter({hasText:name}).click()
const count=async n=>assert.equal(await page.locator('.libPick').count(),n)
try{
 await page.addInitScript(()=>{
   if(location.protocol.startsWith('http')&&window===window.top){
     localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',mute:true})
   }
 })
 // Simulate an unavailable provider without requiring any account.
 await page.route('https://www.youtube-nocookie.com/**',r=>r.abort())
 await page.route('https://www.youtube.com/iframe_api',r=>r.abort())
 await page.goto(base+'#music')
 await page.waitForSelector('.libPick')
 await count(111)
 await page.selectOption('.libSearch select','Hindi')
 await count(11)
 await page.fill('.libSearch input','Kesariya')
 await count(1)
 await page.click('.libStar')
 await shelf('Videos')
 await count(20)
 await page.selectOption('.libSearch select','Comedy')
 await count(10)
 await page.reload()
 await shelf('Saved')
 await count(1)
 await page.click('.libPick')
 await page.waitForFunction(()=>document.querySelector('#ytHint').textContent.includes('unavailable'))
 await page.setInputFiles('#copy','dist/first-flight.webm')
 await page.waitForFunction(()=>document.querySelector('video').videoWidth>0)
 await page.waitForFunction(()=>document.querySelector('#nowLine').textContent==='Kesariya')
 assert.equal(await page.locator('#ytBox iframe').count(),0)
 await shelf('Records')
 await count(5)
 const lengths=[125,137,205,67,94]
 for(const [i,n] of lengths.entries()){
   await page.locator('.libPick').nth(i).click()
   await page.waitForFunction(n=>Math.abs(document.querySelector('video').duration-n)<3,n,{timeout:45000})
   await page.click('#playMusic')
   await page.waitForFunction(()=>document.querySelector('video').currentTime>0.2)
   const name=await page.innerText('#nowLine')
   await page.keyboard.type(name.slice(0,4))
   assert.match(await page.innerText('#score'),/100.0%/)
   console.log(name,Math.round(await media.evaluate(v=>v.duration))+'s')
   await page.keyboard.press('Escape')
 }
 await page.setViewportSize({width:375,height:800})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.locator('.airHead a').click()
 await page.waitForSelector('#mode')
 assert.deepEqual(errors,[])
 console.log('Search, saved picks, pairing, disk playback, typing, phone width and cleanup passed')
}finally{await b.close()}
