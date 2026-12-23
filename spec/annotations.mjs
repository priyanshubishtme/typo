import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader']
})
try{
 const p=await browser.newPage({viewport:{width:778,height:782},reducedMotion:'reduce'})
 p.setDefaultTimeout(9000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.TYPO_URL||'http://127.0.0.1:4492/'
 const go=async path=>{await p.goto(url+'#'+path)}
 const click=s=>p.locator(s).first().click()
 await go('')
 await p.waitForSelector('#radar')
 assert.equal(await p.locator('#routine,#radar aside,header details.drawer').count(),0)
 await go('progress')
 await p.waitForSelector('#dailyPanel[open] #routine')
 for(const target of ['fingerStats','slowPairs','history'])await click('[data-find="'+target+'"]')
 await go('home')
 await p.waitForSelector('body.immersive',{timeout:20000})
 await click('#openRadio')
 await click('[data-preset="2"]')
 await p.keyboard.press('Escape')
 await p.keyboard.type('flash')
 assert.equal(await p.innerText('#warmHint'),'Sent! Next message')
 await go('course')
 await click('#continue')
 const reach=await p.innerText('#reach')
 await click('#nextKey')
 assert.notEqual(await p.innerText('#reach'),reach)
 // This tap travels through the same handler as a 3D key hit.
 await p.evaluate(()=>window.dispatchEvent(new CustomEvent('deskkey',{detail:'a'})))
 await p.waitForSelector('.console')
 assert.match(await p.innerText('#hint'),/s$/i)
 await click('.exit')
 await p.waitForSelector('.syllabus')
 for(const mode of ['High','2D']){
   await go('settings')
   await p.selectOption('#graphics',mode)
   await go('games')
   for(let i=0;i<7;i++){
     await click('[data-game="'+i+'"]')
     assert.equal(await p.inputValue('#gameSelect'),String(i))
     assert.equal(await p.locator('.console').count(),0)
     await p.selectOption('#length','180')
     await click('#launch')
     await p.waitForSelector('.viewport.game'+i+' canvas')
     assert.equal(await p.locator('body.immersive').count(),Number(mode==='High'))
     const box=await p.locator('.exit').boundingBox()
     assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=778&&box.y+box.height<=782)
     await click('#pause')
     await click('#pause')
     await click('.exit')
     await p.waitForSelector('.machine')
     console.log(mode,'arcade',i+1)
   }
 }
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
   await click('#sendTrain:enabled')
 }
 await p.waitForSelector('#diner')
 await p.reload()
 await p.waitForSelector('#diner')
 await go('insights/15')
 assert.match(await p.innerText('.singleJourney'),/3 . 3 train journeys complete/)
 await go('map')
 assert.match(await p.innerText('.chartHeader'),/0.7 CLUES/)
 await p.setViewportSize({width:390,height:740})
 const rescue=await p.locator('#resumeStory').boundingBox()
 const island=await p.locator('.island').boundingBox()
 assert.ok(rescue.y<island.y)
 await click('#huntTab')
 await p.waitForSelector('#huntTab[aria-pressed=true]')
 assert.equal(await p.isVisible('#resumeStory'),false)
 assert.match(await p.innerText('#missionGoal'),/keeper/i)
 await go('home')
 for(const key of 'flash'){
   await p.getByRole('button',{name:key.toUpperCase(),exact:true}).click()
 }
 assert.equal(await p.innerText('#warmHint'),'Sent! Next message')
 await go('music')
 await click('#findPicks')
 await p.waitForSelector('#pickSheet[open] .libPick')
 await click('.libPick')
 await click('#playMusic:enabled')
 await p.waitForFunction(()=>!document.querySelector('#movie').paused)
 await p.waitForSelector('#nowLine .caret')
 await p.keyboard.type(await p.innerText('#nowLine'))
 assert.equal(await p.innerText('#score'),'100.0%')
 await click('#findPicks')
 await click('.shelves button:nth-child(3)')
 const chooser=p.waitForEvent('filechooser')
 await click('.addLocal')
 assert.equal(await (await chooser).element().getAttribute('id'),'tracks')
 assert.deepEqual(errors,[])
 console.log('Annotation checks passed')
}finally{await browser.close()}
