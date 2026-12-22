import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await b.newPage({viewport:{width:1360,height:820}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(9000)
 await p.addInitScript(()=>localStorage['typo.radio.1']=JSON.stringify({graphics:'2D',mute:true}))
 await p.goto((process.env.TYPO_URL||'http://127.0.0.1:4391/')+'#music')
 const filter=p.locator('.libSearch select')
 await filter.selectOption('hindi-synced')
 const rows=p.locator('.libPick')
 assert.equal(await rows.count(),6)
 const ids=['binbataye','bhagwan','beti','shaadi','vivah','haldi','ball','shenandoah','binfilm']
 for(const [index,id] of ids.entries()){
   if(index===6)await filter.selectOption('English')
   if(index===8)await p.locator('.shelves button').filter({hasText:'Videos'}).click()
   const row=index<6?rows.nth(index):rows.filter({hasText:['Take Me Out','Shenandoah','Binbataye'][index-6]})
   await row.click()
   await p.waitForFunction(s=>{
     const v=document.querySelector('#movie')
     return v.currentSrc.includes('/'+s+'.')&&v.duration>0&&!document.querySelector('#playMusic').disabled
   },id)
   const duration=await p.locator('#movie').evaluate(v=>v.duration)
   const {cues}=JSON.parse(readFileSync('public/vocals/'+(id==='binfilm'?'binbataye':id)+'.json','utf8'))
   assert.ok(cues.every((c,i)=>c.text&&c.start<c.end&&c.end<=duration&&(!i||c.start>=cues[i-1].end)),id)
   assert.equal(await p.textContent('#source'),'Synced lyrics')
   await p.click('#playMusic')
   await p.waitForFunction(s=>document.querySelector('#nowLine').textContent===s&&!!document.querySelector('#nowLine .caret'),cues[0].text)
   await p.keyboard.type(cues[0].text[0])
   assert.equal(await p.innerText('#score'),'100.0%')
   await p.keyboard.press('Escape')
   await p.click('#credit')
   assert.match(await p.innerText('#creditText'),/transcribed by ear/)
   await p.click('#credits [data-close]')
 }
 assert.deepEqual(errors,[])
 console.log('Checked line bounds, playback, scoring and credits for eight transcriptions and the matching music video')
}finally{await b.close()}
