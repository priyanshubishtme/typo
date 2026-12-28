import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({experimental:true,graphics:'Medium',motion:false,mute:true}))
 const url=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 await p.goto(url+'#map')
 await p.waitForSelector('.mode3')
 assert.equal(await p.locator('.board button:disabled').count(),6)
 await p.goto(url+'#map/hunt')
 await p.waitForURL('**/#map')
 assert.equal(await p.locator('#huntTab').count(),0)
 await p.click('.board button:enabled')
 await p.waitForURL('**/#story/1')
 await p.goto(url+'#insights/4')
 await p.waitForURL('**/#insights')
 await p.goto(url+'#sky')
 await p.waitForSelector('#signalNote a')
 assert.equal(await p.locator('.starChart button:enabled').count(),0)
 await p.click('#signalNote a')
 await p.waitForSelector('.railGrid')
 assert.deepEqual(errors,[])
 console.log('Rescue, retired bookmarks and locked beacons passed')
}finally{await b.close()}
