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
 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({graphics:'High',mute:true,motion:false}))

 await go('account/signup')
 assert.equal(await p.locator('.signForm [href="#credits"]').count(),0)
 await click('.asGuest')
 await p.waitForSelector('.introText')
 await go('systems/1')
 await click('#quizStart')
 await click('#quizBoard button')
 assert.match(await p.innerText('#quizBoard'),/Multiply/)
 await p.locator('#quizBoard button').nth(1).click()
 await p.waitForSelector('#line')
 await p.keyboard.type('switch on the spare scrubber')
 await p.waitForSelector('#next')
 await go('home')
 await p.waitForSelector('.introText')
 await go('systems/1')
 await p.waitForSelector('#quizStart')
 assert.match(await p.innerText('#quizStart'),/Replay/)
 await go('home')
 await click('.flyOut')
 await click('#pilot')
 await p.waitForSelector('#aim:visible')
 await p.waitForFunction(()=>document.querySelector('#navPoint').textContent.includes('Ring'))
 await p.waitForTimeout(650)
 await p.screenshot({path:'.tmp/plane.png'})
 await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('.flightHelp').textContent.includes('Route lit'))
 await p.keyboard.up('w')
 await click('#downlink')
 await p.waitForSelector('#door:enabled')
 await click('#door')
 await p.fill('dialog input','owl')
 await click('dialog button')
 await p.waitForFunction(()=>document.querySelector('#door').textContent==='Enter Night Owl')
 await click('#door')
 await p.waitForSelector('#diner')
 await go('night')
 for(const [i,code] of [['1','RAIL'],['2','LUNA']]){
   await p.selectOption('#stops',i)
   await p.fill('dialog input',code)
   await click('dialog button')
 }
 await click('#finalCall')
 await p.waitForSelector('#line')
 assert.match(await p.textContent('#line'),/last bus/)
 await p.keyboard.type(await p.textContent('#line'))
 await click('#next')
 await p.waitForSelector('#position')
 await go('night')
 await click('#lift')
 await p.selectOption('#stops','2')
 await p.fill('dialog input','lift')
 await click('dialog button')
 await p.waitForFunction(()=>document.querySelector('#door').textContent==='Enter Night Owl')
 assert.deepEqual(errors,[])
 console.log('Guest, quiz, pilot, Night Owl and cloud navigation passed')
}finally{await browser.close()}
