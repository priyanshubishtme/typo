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
 for(let i=0;i<9;i++){
   const seconds=[120,180,300][i%3]
   await p.selectOption('#length',String(seconds))
   await p.click('[data-game="'+i+'"]')
   assert.equal(await p.inputValue('#gameSelect'),String(i))
   if(i>=6)assert.ok((await p.innerText('.screenTitle')).includes(['NIGHT FREIGHT','DEEP DIVE','POLLINATION'][i-6]))
   await p.click('#launch')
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
 if(process.argv.includes('--levels')){
   await p.selectOption('#length','120')
   for(let i=0;i<9;i++){
     await p.selectOption('#gameSelect',String(i))
     await p.selectOption('#level','1')
     await p.click('#launch')
     for(let level=1;level<=9;level++){
       await p.waitForSelector('#playfield')
       const title=await p.textContent('.console small')
       assert.ok(title.includes('Lv 0'+level),title+' expected '+level)
       assert.ok(title.startsWith(['Static swarm','Night express','Camp relay','Key keeper','Orbit lock','Sky mail','Comet courier','Reef pilot','Moon garden'][i]),title)
       await round(p,120,55)
       await p.click('#next')
     }
     console.log('Game',i+1,'all nine levels passed')
   }
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
