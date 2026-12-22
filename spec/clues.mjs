import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{
   const key='typo.radio.1'+new URL('.',location.href).pathname.slice(1)
   localStorage[key]??=JSON.stringify({graphics:'2D',motion:false,mute:true})
 })
 const base=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 const chapter=()=>p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]).chapter)
 await p.goto(base+'#story')
 for(let i=0;i<4;i++)await p.click('#advance')
 const phrase=await p.textContent('#line')
 await p.keyboard.type('zzzz'+phrase)
 await p.waitForSelector('#restart')
 assert.equal(await chapter(),0)
 await p.click('#restart')
 await p.keyboard.type(phrase)
 await p.waitForSelector('#next')
 assert.equal(await chapter(),1,'Save a successful transmission before leaving the result')
 await p.reload()
 await p.getByText('Two knocks',{exact:true}).waitFor()
 await p.click('#map')
 await p.locator('.board button').first().click()
 for(let i=0;i<4;i++)await p.click('#advance')
 await p.keyboard.type(phrase)
 await p.waitForSelector('#next')
 assert.equal(await chapter(),1,'Replays do not advance the story twice')
 assert.deepEqual(errors,[])
 console.log('Retry, immediate save, resume and replay passed')
}finally{await b.close()}
