import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
p.setDefaultTimeout(5000)
const go=async name=>{await p.goto('http://127.0.0.1:5187/#'+name);await p.waitForSelector('body[data-page="'+name+'"]')}
const click=s=>p.locator(s).first().click()
const type=s=>p.keyboard.type(s)
const check=async s=>p.getByText(s,{exact:false}).first().waitFor()
try{
 await go('home')
 await check('Start story')
 await go('course')
 await click('#place')
 await type('Ask Mira to send 5 short waves, then wait for a reply.')
 await click('#next')
 await p.waitForSelector('canvas')
 await p.waitForTimeout(1100)
 await p.screenshot({path:'.tmp/demo.png'})
 await click('#guide')
 await type('asdf jkl; asdf jkl;')
 await click('#next')
 await type('sad lad flask ask fall dad salad;')
 await check('Unlocked')
 await p.reload()
 await check('PASSED')
 console.log('Course OK')
 assert.deepEqual(errors,[])
}finally{console.log(errors);await browser.close()}
