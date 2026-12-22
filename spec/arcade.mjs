import {round} from './round.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await b.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',motion:false,mute:true}))
 await p.clock.install()
 const url=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 await p.goto(url+'#games')
 p.setDefaultTimeout(9000)
 for(let i=0;i<6;i++){
   const seconds=[120,180,300][i%3]
   await p.selectOption('#length',String(seconds))
   await p.click('[data-game="'+i+'"]')
   await p.keyboard.type('~')
   await p.click('#pause')
   await p.clock.fastForward(65000)
   assert.equal(await p.textContent('#live'),'Paused')
   await p.click('#restart')
   await p.screenshot({path:'.tmp/round'+i+'.png'})
   await round(p,seconds,45)
   await p.waitForSelector('#next')
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]).history[0].ms),seconds*1000)
   await p.click('#back')
   console.log(i,seconds,'passed')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
