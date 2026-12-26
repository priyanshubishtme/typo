import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader'],executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const p=await b.newPage({viewport:{width:1366,height:850}})
const errors=[]
p.setDefaultTimeout(process.env.TYPO_URL?30000:8000)
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/youtu(be|\.be)/i.test(r.url()))errors.push('Unexpected external player')})
const base=process.env.TYPO_URL||'http://127.0.0.1:4297/'
const video=p.locator('#movie')
const click=s=>p.locator(s).click()
const shelf=name=>p.locator('.shelves button').filter({hasText:name}).click()
const ready=()=>p.waitForFunction(()=>document.querySelector('#movie')?.duration>0&&!document.querySelector('#playMusic').disabled)
const playing=()=>p.waitForFunction(()=>!document.querySelector('#movie').paused&&document.querySelector('#movie').currentTime>0)
try{
 await p.goto(base+'#music')
 await ready()
 await p.waitForSelector('#stereo canvas')
 await shelf('Videos')
 await p.locator('.libPick').first().click()
 await ready()
 await click('#wideTV')
 await click('#playMusic')
 await playing()
 await p.waitForFunction(()=>document.querySelector('#movie').videoWidth>0)
 await p.waitForSelector('#nowLine .caret')
 await p.keyboard.type((await p.textContent('#nowLine')).slice(0,2))
 assert.equal(await p.innerText('#score'),'100.0%')
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('.cinema').count(),0)
 assert.ok(await p.isVisible('#stereo canvas'))
 assert.deepEqual(errors,[])
 console.log('3D TV playback, captions, scoring and Escape passed')
}finally{await b.close()}