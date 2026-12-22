import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
// Optional integration test. Pass a trusted public .m3u8 fixture with CORS.
const url=process.env.HLS_SAMPLE
if(!url)throw Error('Set HLS_SAMPLE')
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto((process.env.TYPO_URL||'http://127.0.0.1:4297/')+'#music')
 await p.locator('video').evaluate(v=>v.muted=true)
 await p.click('.airplay summary')
 await p.fill('#stream',url)
 await p.click('#tune')
 await p.waitForFunction(()=>document.querySelector('video').currentTime>0.1||document.querySelector('#airNote').textContent.includes('Cannot'),null,{timeout:27000})
 assert.ok(await p.locator('video').evaluate(v=>v.currentTime>0.1),await p.innerText('#airNote'))
 assert.deepEqual(errors,[])
 console.log('HLS playlist attachment and playback verified')
}finally{await b.close()}
