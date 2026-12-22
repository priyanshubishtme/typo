import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>localStorage.setItem('typo.radio.1'+new URL('.',location.href).pathname.slice(1),JSON.stringify({graphics:'2D',mute:true})))
 const go=hash=>page.goto((process.env.TYPO_URL||'http://127.0.0.1:5297/')+'#'+hash)
 const shot=async name=>page.screenshot({path:'.tmp/'+name+'.png'})
 await go('test')
 await page.selectOption('#mode','Custom')
 await page.fill('textarea','mira can you hear me')
 await page.click('#begin')
 await page.keyboard.type('mira can you hear me',{delay:65})
 await page.waitForSelector('.numbers')
 await shot('transmission')
 await go('progress')
 await page.locator('#history details').waitFor()
 await page.selectOption('[aria-label="Filter results"]',{index:1})
 await page.click('#history summary')
 await page.locator('.graph').waitFor()
 await shot('dashboard')
 console.log('Transmission OK')
 const count=Number(process.argv[2]||0)
 if(count)await go('games')
 for(let i=0;i<count;i++){
   await page.locator('.cartridge').nth(i).click()
   await page.waitForSelector('#playfield')
   await page.keyboard.type('x')
   await page.click('#restart')
   await page.keyboard.type((await page.textContent('#line')).slice(0,5))
   await shot('emergency'+i)
   await page.click('.exit')
 }
 assert.deepEqual(errors,[])
 console.log(count,'emergencies, no errors')
}finally{await browser.close()}
