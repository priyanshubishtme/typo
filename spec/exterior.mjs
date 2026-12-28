import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader']
})
try{
 const p=await browser.newPage({viewport:{width:1030,height:700},deviceScaleFactor:0.55,reducedMotion:'reduce'})
 p.setDefaultTimeout(20000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.TYPO_URL||'http://127.0.0.1:4408/'
 const go=async path=>{await p.goto(url+'#'+path)}
 const click=s=>p.locator(s).first().click()

 p.on('pageerror',e=>console.log(e.message))
 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({experimental:true,graphics:'High',mute:true,motion:false}))

 await go('home')
 await click('.deskTools [href="#missions"]')
 await click('.nightHub [href="#eva"]')
 await p.waitForSelector('.flightBar')
 for(const [i,tool] of ['Weather camera','Rock drill','Particle counter','Wind gauge','Thermometer','Barometer','Radio antenna','Magnetometer'].entries()){
   await p.selectOption('#destination',String(i))
   await click('#approach')
   await p.waitForSelector('#probe:enabled')
   if(i===0)await p.screenshot({path:'.tmp/earth.png'})
   await click('#probe')
   const b=p.getByRole('button',{name:tool})
   if(i===0)await b.dragTo(p.locator('#slot'))
   else await b.click()
   assert.match(await p.innerText('#slot'),/surveyed/)
   await p.fill('#sendReading input',await p.innerText('#sendReading b'))
   await click('#sendReading button')
   assert.match(await p.innerText('#sendReading output'),/Delivered|Sky courier ready/)
   await click('#closeLab')
   console.log(tool,'deployed')
 }
 await go('night')
 await p.waitForSelector('#door')
 await click('#lift')
 for(const [word,name] of [['rain','Weather'],['track','Dispatch'],['lift','Fujiyasu']]){
   await p.keyboard.down('w')
   await p.waitForFunction(n=>document.querySelector('#door')?.innerText==='Decode '+n&&!document.querySelector('#door').disabled,name)
   await p.keyboard.up('w')
   await click('#door')
   console.log(name,p.url(),await p.innerText('#door'))
   await p.fill('dialog input',word)
   await click('dialog button')
   await p.waitForSelector('dialog',{state:'hidden'})
 }
 await click('#finalCall')
 await p.waitForSelector('#line')
 assert.match(await p.textContent('#line'),/golden kite/)
 await p.keyboard.type(await p.textContent('#line'))
 await click('#next')
 await p.waitForSelector('.nightHub')
 await go('night')
 await p.waitForSelector('#door')
 await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('#door').innerText.includes('Night Sky')&&!document.querySelector('#door').disabled)
 await p.keyboard.up('w')
 await click('#door')
 await p.fill('dialog input','luna')
 await click('dialog button')
 await p.waitForFunction(()=>document.querySelector('#door').innerText.includes('Enter'))
 await click('#door')
 await p.waitForSelector('.skyWatch')
 await go('course/basics')
 await p.waitForSelector('.primer')
 await p.screenshot({path:'.tmp/primer.png'})
 await p.keyboard.press('z')
 assert.match(await p.innerText('.primer output'),/Try again/)
 for(const text of ['fjfj','asdf','fdsa','jkl;','fjdksla;','asdf jkl;','sad ask dad','a sad lad asks dad']){
   await p.keyboard.type(text)
   await click('#forward')
 }
 await p.waitForSelector('#guide')
 await click('#guide')
 await p.waitForSelector('#line')
 await p.keyboard.type('asdf')
 await p.waitForTimeout(1200)
 await p.screenshot({path:'.tmp/learn.png'})
 assert.deepEqual(errors,[])
 console.log('Flight, district and home row passed')
}finally{await browser.close()}
