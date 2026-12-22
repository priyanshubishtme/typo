// Full browser regression for Typo. Runs the 2D path fast, then a 3D smoke check.
// Usage: TYPO_URL=http://127.0.0.1:5173/ node spec/e2e.mjs   (TYPO_SHOTS=1 saves screenshots)
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync} from 'node:fs'
const base=process.env.TYPO_URL||'http://127.0.0.1:5173/'
const shots=process.env.TYPO_SHOTS==='1'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader','--mute-audio']})
const errors=[]
let page
const step=async name=>{if(shots&&page)await page.screenshot({path:'.tmp/e2e-'+name+'.png'});console.log('ok ·',name)}
const go=async hash=>{await page.goto(base+'#'+hash);await page.waitForSelector('body[data-page="'+hash.split('/')[0]+'"]')}
const target=async()=>await page.getAttribute('#line','data-target')
const typeTarget=async()=>await page.keyboard.type(await target())
try{
 page=await browser.newPage({viewport:{width:1440,height:900}})
 page.on('pageerror',e=>errors.push('pageerror: '+e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())})
 page.setDefaultTimeout(20000)
 await page.addInitScript(()=>{if(!localStorage.getItem('typo.radio.1'))localStorage.setItem('typo.radio.1',JSON.stringify({graphics:'2D',mute:true,motion:false}))})

 // ---------- Home ----------
 await page.goto(base+'#home')
 await page.getByText('The Last').waitFor()
 await page.getByRole('link',{name:/Start story/}).waitFor()
 await step('home-2d')

 // ---------- Typing tests ----------
 await go('test')
 await page.waitForSelector('#begin')
 for(const m of ['Words','Sentences','Paragraphs','Quotes','Code']){
   await page.click('[data-m="'+m+'"]')
   await page.click('[data-lv="Hard"]')
   const sample=await page.textContent('#sample')
   assert.ok(sample.length>40,m+' sample too short')
   assert.equal(await page.isDisabled('#begin'),false,m+' begin disabled')
 }
 for(const d of ['15','30','60','180','300'])assert.equal(await page.locator('.times [data-s="'+d+'"]').count(),1)
 await step('test-setup')
 await page.click('[data-m="Custom"]')
 await page.fill('textarea','abc')
 assert.equal(await page.isDisabled('#begin'),true,'short custom text must disable start')
 await page.fill('textarea','Mira, can you hear me? Yes! The bus never came.')
 await page.click('#begin')
 await page.waitForSelector('#line')
 await page.keyboard.type('`')
 await page.keyboard.press('Backspace')
 await typeTarget()
 await page.waitForSelector('.numbers')
 assert.match(await page.textContent('.numbers'),/9[0-9]\.\dAccuracy/) // one wrong key is kept
 assert.match(await page.textContent('h2'),/Transmission sent/)
 assert.equal(await page.locator('#again').count(),0,'custom text has no New text button')
 await page.click('#restart')
 await page.waitForSelector('#line')
 await page.click('.exit')
 await page.waitForSelector('#begin')
 await step('test-result')
 // saved preset, New text, best table and a real 15 s clock
 await page.click('[data-m="Words"]')
 await page.click('[data-lv="Soft"]')
 await page.click('[data-s="15"]')
 await page.click('#begin')
 await page.waitForSelector('#line')
 assert.equal(await page.getAttribute('#line','data-target').then(t=>/[^a-z ]/.test(t)),false,'Soft words must be lowercase letters')
 await page.keyboard.type((await target()).split(' ').slice(0,2).join(' ')+' ')
 await page.click('#pause')
 assert.equal((await page.textContent('#pause')).trim(),'Resume')
 await page.click('#pause')
 await page.waitForSelector('.numbers',{timeout:19000})
 assert.match(await page.textContent('small'),/Test · Words · Soft · 15s/)
 await page.click('#again')
 await page.waitForSelector('#line')
 assert.equal(await page.textContent('#restart').then(t=>t.trim()),'Restart')
 await page.click('.exit')
 await page.waitForSelector('.bests',{state:'attached'})
 const saved=await page.evaluate(()=>JSON.parse(localStorage['typo.radio.1']).test)
 assert.deepEqual(saved,{mode:'Words',level:'Soft',seconds:15})
 await page.locator('details summary').nth(1).click()
 await page.waitForSelector('.bests')
 assert.match(await page.textContent('.bests'),/\d+\.\d/,'best table should hold a value')
 await step('test-best')

 // ---------- Course: placement, 42 lessons, repair run and unlock ----------
 await go('course')
 assert.equal(await page.locator('.lesson').count(),42,'42 lessons')
 assert.equal(await page.locator('.unit').count(),7,'7 units')
 await page.click('#place')
 await page.waitForSelector('#line')
 await typeTarget()
 await page.waitForSelector('#next')
 assert.match(await page.textContent('h3'),/WPM at/)
 await page.click('#back')
 await page.waitForSelector('.unit')
 for(let i=0;i<6;i++){
   await page.locator('.lesson[data-l="'+i+'"]').click()
   await page.waitForSelector('#guide')
   assert.match(await page.textContent('code'),/Space|·/)
   await page.click('#guide')
   await page.waitForSelector('#line')
   await typeTarget()
   await page.waitForSelector('#next')
   await page.click('#next')
   await page.waitForSelector('#line')
   if(i===1){ // challenge: five misses drop accuracy under 95, then retry passes
     await page.keyboard.type('`````')
     await typeTarget()
     await page.getByText('Almost there').waitFor()
     await page.getByText('Take your time').waitFor()
     assert.equal(await page.locator('#next').count(),0,'failed challenge offers no pass button')
     await page.click('#restart')
     await page.waitForSelector('#line')
   }
   await typeTarget()
   await page.waitForSelector('#next')
   await page.waitForSelector('h2')
   if(i===5)assert.match(await page.textContent('h2'),/online/,'repair run completes a station system')
   else assert.match(await page.textContent('h2'),/Transmission sent/)
   await page.click('#next')
   await page.waitForSelector('#guide')
 }
 await page.reload()
 await page.waitForSelector('.unit')
 assert.equal(await page.locator('.lesson.passed').count(),6,'unit one passed')
 await page.getByText('1/7 systems online').waitFor()
 assert.equal(await page.locator('.lesson[data-l="6"]:not([disabled])').count(),1,'next unit opens')
 await go('home')
 await page.getByText('6 systems down.').waitFor()

 // ---------- Arcade: eight games, win, next level, kind fails ----------
 await go('games')
 assert.equal(await page.locator('.cartridge').count(),8)
 const titles=['Static swarm','Static panda','Balloon post','Night express','Diner rush','Key keeper','Orbit lock','Grid lock']
 for(let i=0;i<8;i++){
   await go('games')
   await page.locator('.cartridge').nth(i).click()
   await page.waitForSelector('#playfield')
   await page.getByText(titles[i],{exact:false}).first().waitFor()
   if(shots)await page.screenshot({path:'.tmp/e2e-game-'+i+'.png'})
   if(i===2){ // Balloon Post: three wrong keys pop all three balloons
     await page.keyboard.type('```')
     await page.getByText('All three balloons popped').waitFor()
     assert.match(await page.textContent('h2'),/Almost there/)
     await page.click('#restart')
     await page.waitForSelector('#line')
   }
   if(i===1){ // Static Panda: eight misses let it rise again
     await page.keyboard.type('````````')
     await page.getByText('The panda bounced back').waitFor()
     await page.click('#restart')
     await page.waitForSelector('#line')
   }
   if(i===7){ // Grid Lock: three misses end the run
     const t=await target()
     await page.keyboard.type([...t].map(d=>d==='1'?'2':'1').join(''))
     await page.getByText('Three misses ends the grid').waitFor()
     await page.click('#restart')
     await page.waitForSelector('#line')
   }
   await typeTarget()
   await page.getByText('Transmission sent').waitFor()
   await page.click('#next')
   await page.waitForSelector('#playfield')
   await page.getByText('Lv 02').first().waitFor()
   await page.click('.exit')
   await page.getByText('Typo Arcade').waitFor()
 }
 await step('arcade')

 // ---------- Story: seven chapters with fail + retry, clue map and ending ----------
 await go('story')
 await page.waitForSelector('.dialogue')
 await step('story-dialogue')
 for(let ch=0;ch<7;ch++){
   await go('story')
   await page.waitForSelector('.dialogue')
   for(let k=0;k<8;k++){
     const label=await page.textContent('#advance')
     await page.click('#advance')
     if(label.includes('Open the channel'))break
   }
   await page.waitForSelector('#line')
   if(ch===0){
     await page.keyboard.type('`') // a wrong key waits; it does not end practice
     assert.equal(await page.locator('#next').count(),0)
   }
   await typeTarget()
   await page.waitForSelector('#next')
   if(ch===0)await step('story-practice')
   await page.click('#next')
   if(ch===6){
     await page.waitForSelector('.route-opt')
     await page.locator('.route-opt').nth(0).click()
     await page.getByText('Not that one').waitFor()
     await page.locator('.route-opt').nth(1).click()
   }
   await page.waitForSelector('#playfield')
   if(ch===0){
     await page.keyboard.type('``````')
     await typeTarget()
     await page.getByText('Almost there').waitFor()
     await page.getByText('The line breaks').waitFor()
     await page.click('#restart')
     await page.waitForSelector('#line')
   }
   await typeTarget()
   await page.waitForSelector('#next')
   await page.click('#next')
   await page.waitForSelector('.reward')
   const clue=await page.textContent('.reward .clue')
   assert.ok(clue.length>1,'reward shows the clue')
   if(ch===0)await step('story-reward')
   await page.click('#next')
 }
 await page.waitForSelector('.ending')
 const end=await page.textContent('main')
 assert.match(end,/Welcome home/)
 assert.match(end,/East coast/)
 assert.match(end,/Channel 2/)
 await step('story-ending')
 await go('map')
 await page.waitForSelector('.clues')
 assert.equal(await page.locator('.island button.done').count(),7)
 assert.match(await page.textContent('.board'),/Rescue · Home/)
 await step('story-map')

 // ---------- Settings: persistence, export, import, reset ----------
 await go('settings')
 await page.selectOption('select','Low')
 await page.click('#hands')
 await page.waitForTimeout(100)
 const [download]=await Promise.all([page.waitForEvent('download'),page.click('#export')])
 const savedJson=JSON.parse(readFileSync(await download.path(),'utf8'))
 assert.equal(savedJson.chapter,7)
 assert.equal(savedJson.lesson,1)
 assert.equal(savedJson.courses.length,6)
 await page.setInputFiles('#import',{name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({lesson:3,chapter:2,graphics:'2D',motion:false}))})
 await page.waitForFunction(()=>document.body.dataset.page==='settings'&&document.querySelector('#datamemo')?.textContent?.includes('imported')||JSON.parse(localStorage['typo.radio.1']).lesson===3)
 await page.waitForTimeout(900)
 await go('home')
 await page.getByText('4 systems down.').waitFor()
 await go('settings')
 page.once('dialog',d=>d.accept())
 await page.click('#reset')
 await page.waitForTimeout(300)
 await go('home')
 await page.getByText('7 systems down.').waitFor()
 await go('settings')
 await page.selectOption('select','2D')
 await page.click('#motion')
 await page.click('#preview')
 await page.click('#mute')
 await page.reload()
 await page.waitForSelector('select')
 assert.equal(await page.inputValue('select'),'2D')
 await go('credits')
 await page.getByText('Third-party license notices').waitFor()
 await step('credits')

 // ---------- Mobile widths: no sideways scrolling ----------
 await page.setViewportSize({width:390,height:844})
 for(const hash of ['home','story','map','course','test','games','progress','settings','credits']){
   await go(hash)
   await page.waitForTimeout(150)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),hash+' overflows at 390px')
 }
 await step('mobile')

 // ---------- 3D smoke check (High) ----------
 const ctx=await browser.newContext({viewport:{width:1280,height:800}})
 const p3=await ctx.newPage()
 p3.on('pageerror',e=>errors.push('3D pageerror: '+e.message))
 p3.on('console',m=>{if(m.type()==='error')errors.push('3D console: '+m.text())})
 await p3.addInitScript(()=>{if(!localStorage.getItem('typo.radio.1'))localStorage.setItem('typo.radio.1',JSON.stringify({graphics:'High',mute:true,motion:false}))})
 await p3.goto(base+'#home')
 await p3.waitForSelector('body.immersive #station',{timeout:30000})
 await p3.waitForTimeout(3500)
 if(shots)await p3.screenshot({path:'.tmp/e2e-3d-home.png'})
 await p3.goto(base+'#story')
 await p3.waitForSelector('body[data-view=story].immersive')
 await p3.waitForTimeout(2500)
 if(shots)await p3.screenshot({path:'.tmp/e2e-3d-story.png'})
 await p3.goto(base+'#test')
 await p3.waitForSelector('#begin')
 await p3.click('#begin')
 await p3.waitForSelector('#line')
 await p3.keyboard.type('hello there ')
 const typed=await p3.evaluate(()=>document.querySelector('#line span').textContent.length)
 assert.ok(typed>0,'typing works over the 3D scene')
 await p3.waitForTimeout(1200)
 if(shots)await p3.screenshot({path:'.tmp/e2e-3d-test.png'})
 console.log('ok · 3D home, story scene and typing over the canvas')
 await ctx.close()
 assert.deepEqual(errors,[])
 console.log('ALL BROWSER CHECKS PASSED')
}catch(e){
 console.log('FAILED:',e.message)
 console.log(errors.slice(0,10))
 process.exitCode=1
}finally{await browser.close()}
