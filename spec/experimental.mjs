import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({
 executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 args:['--enable-unsafe-swiftshader']
})
const base=process.env.TYPO_URL||'http://127.0.0.1:4542/'
const blocked=['missions','titan','lab','lab/1','sky','nightline','night','walk','eva','systems','systems/1','insights/3','insights/15']
const errors=[]
try{
 const p=await browser.newPage({viewport:{width:390,height:780},reducedMotion:'reduce'})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>errors.push(e.message))
 const go=async(path,selector)=>{
   await p.goto(base+'#'+path)
   await p.waitForSelector(selector)
 }
 await go('home','.stationPractice')
 for(const route of ['music','test','map','course','games']){
   assert.ok(await p.isVisible('main [href="#'+route+'"]:visible'),route)
 }
 for(const route of blocked)assert.equal(await p.locator('a[href="#'+route+'"]').count(),0)
 await go('insights','.journeys')
 assert.equal(await p.locator('.labReport,[href="#insights/3"],[href="#insights/15"]').count(),0)
 await p.waitForSelector('[href="#insights/5"]')
 for(const path of blocked){
   await go(path,'.lockedExperiment')
   await p.waitForURL('**/#'+path)
   assert.equal(await p.locator('.terminalOS,.flightPad,.nightHub,.skyWatch,.labPage').count(),0)
 }
 await p.click('.lockedExperiment [href="#settings"]')
 assert.equal(await p.isChecked('#experimental'),false)
 assert.equal(await p.isVisible('#openExperiments'),false)
 await p.check('#experimental')
 await p.click('#openExperiments')
 await p.waitForSelector('.nightHub')
 await p.reload()
 for(const route of ['titan','lab','nightline','sky'])assert.ok(await p.isVisible('.nightHub a[href="#'+route+'"]'))
 assert.equal(await p.locator('.nightHub a[href="#eva"]').count(),0)
 await p.click('.nightHub a[href="#titan"]')
 await p.waitForSelector('.terminalOS')
 await go('settings','#experimental')
 await p.uncheck('#experimental')
 await p.goBack()
 await p.waitForSelector('.lockedExperiment')
 await p.reload()
 await p.waitForSelector('.lockedExperiment')
 await go('home','.stationPractice')
 await p.click('header .drawer summary')
 await p.click('.drawer a[href="#account"]')
 await p.click('.accountSwitch a')
 await p.waitForSelector('#carry')
 await p.fill('#pass','a password example')
 await p.click('#showPass')
 assert.equal(await p.getAttribute('#pass','type'),'text')
 await p.keyboard.press('Escape')
 await p.waitForSelector('.stationPractice')
 await p.click('.stationPractice a[href="#test"]')
 await p.click('#begin')
 await p.click('#soundRound')
 assert.equal(await p.getAttribute('#mute','aria-pressed'),'false')
 await p.evaluate(()=>document.querySelector('#mute').click())
 assert.match(await p.getAttribute('#soundRound','title'),/^Mute/)
 assert.deepEqual(errors,[])
 console.log('Core navigation, experiment gates, opt-in, reload, Back, password visibility and sound sync passed')
}finally{await browser.close()}
