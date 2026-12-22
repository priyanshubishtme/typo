import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const base=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 const shot=name=>p.screenshot({path:'.tmp/flight-'+name+'.png'})
 const click=s=>p.locator(s).first().click()
 const save=()=>p.evaluate(()=>JSON.parse(localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]))
 await p.addInitScript(()=>{localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'2D',mute:true,motion:false})})
 p.setDefaultTimeout(6500)
 await p.goto(base+'#progress')
 await p.waitForSelector('.noTrend')
 await p.evaluate(()=>document.fonts.ready)
 await shot('empty')
 await p.goto(base+'#course')
 await click('#continue')
 await p.waitForTimeout(150)
 await click('#watch')
 await p.waitForTimeout(280)
 await click('#watch')
 await click('#guide')
 await p.keyboard.type('a')
 await p.waitForTimeout(180)
 await click('#pause')
 await p.waitForTimeout(380)
 await click('#restart')
 const first=Object.values((await save()).log)[0]
 assert.ok(first.learning>150&&first.incomplete>=170&&first.incomplete<500)
 await p.keyboard.type(await p.textContent('#line'))
 await click('#next')
 await p.keyboard.type('x'.repeat((await p.textContent('#line')).length))
 await click('#back')
 const second=Object.values((await save()).log)[0]
 assert.equal(second.incomplete,first.incomplete)
 assert.ok(second.passed&&second.failed&&second.runs===2)
 await p.goto(base+'#progress')
 await p.waitForSelector('.plot')
 assert.equal(await p.locator('.timeRing circle').count(),5)
 await p.selectOption('#timeScope','1')
 await shot('today')
 // Dense data stays in the disposable browser profile.
 await p.evaluate(()=>{
   const slot='typo.radio.1'+new URL('.',location.href).pathname.slice(1)
   const d=JSON.parse(localStorage[slot])
   const now=new Date()
   const keys="abcdefghijklmnopqrstuvwxyz1234567890,./;'[]"
   for(let i=0;i<25;i++){
     const date=new Date(now.getFullYear(),now.getMonth()-i,1)
     const k=[date.getFullYear(),date.getMonth()+1,1].map(n=>String(n).padStart(2,'0')).join('-')
     const passed=Math.round(850000*(1+.7*Math.sin(i*4)))
     const failed=67000
     d.log[k]={passed,failed,learning:45000,incomplete:32000,earlier:0,runs:12,hits:2000,errors:80+i*4,weighted:(passed+failed)*(65-i+4*Math.cos(i)),keys:keys.slice(0,41-Math.floor(i/3)*2)}
   }
   for(const [i,k] of [...keys].entries())d.stats[k]={hits:120,errors:i%7*i%11,pairs:{a:[900+i*70,10],b:[2800,10]}}
   localStorage[slot]=JSON.stringify(d)
 })
 await p.reload()
 await p.waitForSelector('.plot')
 await p.evaluate(()=>document.fonts.ready)
 await shot('overall')
 await click('#past')
 assert.ok(await p.isDisabled('#past'))
 await click('#future')
 await click('.layers button')
 assert.equal(await p.locator('.plot rect').count(),0)
 await click('.layers button')
 await p.locator('.plot button').first().focus()
 await p.keyboard.press('ArrowRight')
 assert.ok(await p.locator('.plot button').nth(1).evaluate(el=>el===document.activeElement))
 await p.selectOption('#period',{index:0})
 assert.equal(await p.locator('.plot button').count(),7)
 await p.selectOption('#period',{index:3})
 await p.locator('#timePanels section').last().evaluate(el=>el.scrollIntoView())
 await shot('trends')
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>scrollTo(0,0))
 await shot('mobile')
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('Flight log time, restart, pause, drill outcomes, chart paging, switches and responsive layout passed')
}finally{await browser.close()}
