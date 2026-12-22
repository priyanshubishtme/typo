import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const base=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 const click=selector=>p.locator(selector).first().click()
 const enter=async()=>p.keyboard.type(await p.locator('#line').textContent())
 const save=()=>p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]))
 const snap=name=>p.screenshot({path:'.tmp/'+name+'.png'})
 await p.addInitScript(()=>{localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',mute:false,motion:false})})
 p.setDefaultTimeout(8500)

 await p.addInitScript(()=>{
   const native=window.AudioContext
   window.sounding=[]
   window.gains=[]
   window.AudioContext=class extends native{
     createGain(){
       const node=super.createGain()
       gains.push(node)
       return node
     }
     createOscillator(){
       const node=super.createOscillator()
       const start=node.start.bind(node)
       node.start=(...args)=>{sounding.push(node.frequency.value);start(...args)}
       return node
     }
   }
   const talk=window.speechSynthesis?.speak.bind(window.speechSynthesis)
   window.speechEvents=[]
   if(talk)window.speechSynthesis.speak=u=>{
     speechEvents.push(u.text)
     u.addEventListener('start',()=>speechEvents.push('started'))
     u.addEventListener('end',()=>speechEvents.push('ended'))
     u.addEventListener('error',e=>speechEvents.push(e.error))
     talk(u)
   }
 })
 await p.goto(base+'#settings')
 await click('#preview')
 await p.waitForTimeout(6000)
 const signals=await p.evaluate(()=>({voices:speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.startsWith('en')).map(v=>v.name),speech:speechEvents,mixer:gains.slice(0,3).map(node=>node.gain.value),tones:sounding.length}))
 console.log(JSON.stringify(signals).slice(0,540))
 assert.ok(signals.speech[0].includes('Kabir'))
 assert.ok(signals.tones>6)
 await snap('mixer')
 await p.selectOption('#dial',{index:1})
 await p.click('#music')
 assert.equal(await p.locator('[type=range]').nth(2).inputValue(),'0')
 await p.click('#music')
 assert.notEqual(await p.locator('[type=range]').nth(2).inputValue(),'0')
 for(const range of await p.locator('input[type=range]').all())await range.fill('0')
 await p.waitForTimeout(450)
 assert.ok(await p.evaluate(()=>gains.slice(0,3).every(n=>n.gain.value<.0001)))
 await click('#preview')
 await p.waitForTimeout(400)
 assert.equal(await p.textContent('#voiceState'),'Voice muted')
 await p.locator('input[type=range]').nth(0).fill('50')
 await p.locator('input[type=range]').nth(1).fill('50')
 await p.goto(base+'#course')
 await click('#place')
 const sounds=()=>p.evaluate(()=>sounding.length)
 let count=await sounds()
 await p.keyboard.type('A')
 const ok=await sounds()-count
 count=await sounds()
 await p.keyboard.type('x')
 const miss=await sounds()-count
 assert.equal(ok,2)
 assert.equal(miss,4)
 await click('#soundRound')
 count=await sounds()
 await p.keyboard.type('test')
 assert.equal(await sounds(),count)
 console.log('Separate key and miss sounds, narration request and muting passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
