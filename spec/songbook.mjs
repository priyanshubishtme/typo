import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
const files=readdirSync('noncommercial').filter(n=>n.endsWith('.json'))
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await b.newPage({viewport:{width:1360,height:820}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(8500)
 await p.addInitScript(()=>localStorage['typo.radio.1']=JSON.stringify({graphics:'2D',mute:true}))
 await p.goto((process.env.TYPO_URL||'http://127.0.0.1:4391/')+'#music')
 assert.equal(await p.inputValue('.libSearch select'),'vocals')
 await p.selectOption('.libSearch select','english-synced')
 assert.equal(await p.locator('.libPick').count(),72)
 assert.equal(await p.locator('.libPick').filter({hasText:/timed drill/i}).count(),0)
 await p.selectOption('.libSearch select','vocals')
 const picks=p.locator('.libPick').filter({hasText:/CSD|Jonathan Coulton|Shearer|Joshua Morin|Steven Dunston|Silver Note|Wasteland Wailers|Madpix|LUNABLIND|Avercage|Jason Miller/i})
 assert.equal(await picks.count(),files.length)
 const seen=new Set()
 for(const pick of await picks.all()){
   await pick.click()
   await p.waitForFunction(()=>document.querySelector('#source').textContent==='Synced lyrics'&&!document.querySelector('#playMusic').disabled&&document.querySelector('video').duration>0)
   const [file,duration]=await p.locator('video').evaluate(v=>[v.currentSrc.split('/').pop().split(/[.-]/)[0],v.duration])
   const {cues}=JSON.parse(readFileSync('noncommercial/'+file+'.json','utf8'))
   assert(!seen.has(file))
   seen.add(file)
   assert(cues.every((c,i)=>c.text&&c.start<c.end&&c.end<=duration+.05&&(!i||c.start>=cues[i-1].end)),file)
   await p.locator('video').evaluate((v,t)=>v.currentTime=t,cues[0].start)
   await p.click('#playMusic')
   await p.waitForFunction(s=>!document.querySelector('video').paused&&document.querySelector('video').currentTime>s&&document.querySelector('#nowLine .caret')!==null,cues[0].start)
   assert.equal(await p.textContent('#nowLine'),cues[0].text)
   await p.keyboard.type(cues[0].text[0])
   assert.equal(await p.innerText('#score'),'100.0%')
   await p.keyboard.press('Escape')
 }
 assert.deepEqual(errors,[])
 console.log(seen.size,'unique recordings played with valid cue bounds and first-key scoring')
}finally{await b.close()}