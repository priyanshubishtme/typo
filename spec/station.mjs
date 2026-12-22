import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1180,height:780}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>localStorage.setItem('typo.radio.1'+new URL('.',location.href).pathname.slice(1),JSON.stringify({chapter:7,graphics:'Low',mute:true,motion:false})))
 await p.goto((process.env.TYPO_URL||'http://127.0.0.1:5297/')+'#map')
 await p.waitForSelector('.island.mode3')
 for(let i=0;i<7;i++){
   await p.locator('.board button').nth(i).click()
   await p.waitForSelector('body.immersive[data-view=story]')
   await p.waitForTimeout(800)
   await p.screenshot({path:'.tmp/actor'+i+'.png'})
   await p.click('#advance')
   await p.click('#map')
   console.log('screen',i+1)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
