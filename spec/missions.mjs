import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader']
})
try{
 const p=await browser.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:0.8,reducedMotion:'reduce'})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.TYPO_URL||'http://127.0.0.1:4530/'
 const go=async path=>{await p.goto(url+'#'+path)}
 const click=s=>p.locator(s).first().click()


 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({experimental:true,graphics:'2D',mute:true,motion:false}))
 p.on('pageerror',e=>console.log('error',e.message))



 await go('home')
 assert.equal(await p.locator('header a[href="#insights"], #goBack, a[href="#diner"]').count(),0)
 await go('course')
 await click('.plans a[href="#routine"]')
 await p.waitForSelector('#routine')
 await click('#goBack')
 await p.waitForSelector('.plans')
 await click('.plans a[href="#course/plan"]')
 await p.waitForSelector('.century')
 await go('after/1')
 await p.waitForSelector('.actTabs')
 assert.equal(await p.locator('.actTabs a').count(),1)
 await go('nightline')
 const paths=[[10,11,6,7,8,13,14],[5,6,11,16,17,18,13,8,9],[15,16,11,6,1,2,3,8,7,12,13,14]]
 for(const [chapter,path] of paths.entries()){
   await click('#sendTrain')
   assert.match(await p.innerText('#railStatus'),/breaks|entrance/)
   for(const [i,pos] of path.entries()){
     const turns=(4-(i+chapter)%3)%4
     for(let n=0;n<turns;n++)await p.locator('.railGrid button').nth(pos).click()
   }
   assert.match(await p.innerText('#railStatus'),/connected/)
   await click('#sendTrain')
   await p.fill('.departure input','wrong order')
   await click('.departure button')
   assert.match(await p.innerText('#railStatus'),/Check your order/)
   await p.fill('.departure input',await p.innerText('.departure b'))
   await click('.departure button')
   await click('#sendTrain:enabled')
 }
 await p.waitForSelector('.skyWatch')
 await p.reload()
 await p.waitForSelector('.skyWatch')
 await go('insights/15')
 assert.match(await p.innerText('.singleJourney'),/3 . 3 train journeys complete/)
 await go('home')
 await p.waitForSelector('.flatDispatch')
 assert.equal(await p.isVisible('.deskPlay'),false)
 assert.equal(await p.isVisible('#resetRoom'),false)
 await click('.deskTools [href="#missions"]')
 await click('.nightHub [href="#sky"]')
 await p.waitForSelector('#pulse')
 for(const [i,path] of [[1,2,4],[3,2,4,6,7],[1,3,5,4,2,6,7]].entries()){
   await p.locator('.skyWatch .actions:last-child button').nth(i).click()
   await click('#pulse')
   await p.waitForSelector('.starChart button:enabled')
   if(i===0)await p.keyboard.type(path.join(''))
   else for(const star of path)await click('[aria-label="Star '+star+'"]')
   assert.match(await p.innerText('.skyWatch small'),new RegExp((i+1)+'/3 LIT'))
 }
 await p.reload()
 await p.waitForSelector('.skyWatch')
 assert.match(await p.innerText('.skyWatch small'),/3.3 LIT/)

 assert.deepEqual(errors,[])
 console.log('Course entry, story locks, typed departures, keyboard and touch beacons passed')
}finally{await browser.close()}
