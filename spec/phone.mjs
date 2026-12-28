import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader']
})
try{
 const p=await browser.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:0.8,reducedMotion:'reduce'})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const url=process.env.TYPO_URL||'http://127.0.0.1:4530/'
 const go=async path=>{await p.goto(url+'#'+path)}
 const tap=s=>p.locator(s).first().tap()


 await p.addInitScript(()=>localStorage['typo.radio.1']??=JSON.stringify({experimental:true,graphics:'2D',mute:true,motion:false}))
 p.on('pageerror',e=>console.log('error',e.message))


 const saved=()=>p.evaluate(()=>JSON.parse(localStorage['typo.radio.1']))
 const onScreen=async selector=>{
   const box=await p.locator(selector).first().boundingBox()
   const {width,height}=p.viewportSize()
   assert.ok(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1,selector+' '+JSON.stringify(box))
 }
 await go('')
 await tap('#firstTour')
 await tap('#nextTour')
 assert.equal(await p.isDisabled('#nextTour'),true)
 for(let i=0;i<5;i++)await tap('#tourKeys .now')
 await tap('#nextTour')
 assert.equal((await saved()).extra.guideStep,2)
 await tap('#skip')
 await go('home')
 assert.equal(await p.locator('header a[href="#insights"], #goBack').count(),0)
 await tap('#firstTour')
 await tap('#skip')
 await go('progress')
 await tap('.reportTabs a[href="#insights"]')
 await p.waitForURL('**/#insights')
 await go('systems/3')
 assert.ok(await p.isDisabled('#quizStart'))
 await go('lab/6')
 await p.waitForURL('**/#lab/1')
 assert.equal(await p.locator('.labTabs a').count(),1)
 await go('course/path/3/4')
 await p.waitForURL('**/#course/path/1')
 assert.equal(await p.locator('a.pathRow').count(),1)
 await go('course/plan')
 assert.equal(await p.locator('.century div button').count(),100)
 await tap('.century .hot')
 let keys=0
 while(await p.locator('#line').count()&&keys++<120)await tap('#desk kbd.lit')
 await tap('#next')
 assert.equal((await saved()).extra.studyDays,1)
 await p.reload()
 await p.waitForSelector('.century')
 assert.equal(await p.locator('.century div button:enabled').count(),1)
 await tap('.century .hot')
 await p.keyboard.type(await p.textContent('#line'))
 await tap('#back')
 await p.waitForSelector('.century')
 assert.equal((await saved()).extra.studyDays,1)
 await p.evaluate(()=>{const id='typo.radio.1',d=JSON.parse(localStorage[id]);d.extra.studyDate--;localStorage[id]=JSON.stringify(d)})
 await p.reload()
 await p.waitForSelector('.century')
 assert.equal(await p.locator('.century div button:enabled').count(),2)
 await go('settings')
 await p.locator('#band').fill('0')
 assert.equal((await saved()).radio,2)
 await tap('.mixPresets button')
 assert.deepEqual((await saved()).volume,[16,0,0,0])
 await go('titan')
 await tap('#zoomTitan')
 await tap('[data-app="4"]')
 assert.equal(await p.locator('.osWindow:visible').count(),1)
 await onScreen('.osWindow:visible')
 await tap('#zoomTitan')
 await go('test')
 await tap('#begin')
 const key=k=>tap('#desk [data-code="'+k+'"]')
 await key('ShiftLeft')
 await key('a')
 assert.equal((await p.textContent('#line span')).length,1)
 await key('Backspace')
 assert.equal(await p.textContent('#line span'),'')
 await tap('.phoneInput')
 await p.keyboard.insertText('b')
 assert.equal((await p.textContent('#line span')).length,1)
 await p.keyboard.press('Backspace')
 await p.keyboard.press('c')
 assert.equal((await p.textContent('#line span')).length,1)
 await tap('.exit')
 console.log('Touch tour, gates, daily save and rollover, radio, Titan and edits passed')
 for(const [width,height] of [[320,568],[390,780],[667,375],[778,700]]){
   await p.setViewportSize({width,height})
   for(const route of ['home','missions','course','course/basics','course/plan','music','games','map','story/1','test','settings','progress','insights','account/signup','lab','titan','nightline','sky']){
     await go(route)
     await p.waitForTimeout(85)
     if(route==='test')await tap('#begin')
     if(route==='games'){
       assert.equal(await p.locator('#level option:disabled').count(),8)
       await tap('#launch')
     }
     if(route==='games'||route==='test'){
       await onScreen('.exit')
       await onScreen('[data-code=Backspace]')
       await tap('.exit')
     }
     const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
     assert.ok(overflow<=1,route+' '+width+' overflow '+overflow)
     assert.equal(await p.locator('main [role=alert]:visible:not(:empty)').count(),0,route)
   }
   console.log('Checked 18 pages at',width,height)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
