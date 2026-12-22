import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
const base=process.env.TYPO_URL||'http://127.0.0.1:4297/'
try{
 for(const [graphics,motion,titan] of [['Medium',true,4],['Low',false,0],['2D',true,4]]){
   const p=await browser.newPage({viewport:{width:1366,height:768}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await p.addInitScript(s=>{
     localStorage.setItem('typo.radio.1'+new URL('.',location.href).pathname.slice(1),JSON.stringify(s))
   },{chapter:7,mute:true,graphics,motion,titan})
   await p.goto(base+'#story')
   const capture=async key=>{
     await p.waitForTimeout(motion?1200:550)
     return p.screenshot({path:'.tmp/finale-'+graphics+'-'+key+'.png'})
   }
   if(graphics!=='2D')await p.waitForSelector('body.immersive[data-view=story]')
   await p.waitForSelector('[data-speaker="Norman"]')
   await capture('Norman')
   await p.click('#stopVoice')
   assert.match(await p.innerText('#words'),/signed the report/)
   await p.click('#repeat')
   if(graphics!=='2D'){
     await p.click('#shot')
     assert.equal(await p.getAttribute('#shot','aria-pressed'),'true')
     await capture('wide')
     await p.click('#shot')
   }
   await p.click('#advance')
   await p.waitForSelector('[data-speaker="Mira"]')
   assert.match(await p.getAttribute('#words','aria-label'),titan===4?/brought the Titan/:/still on Titan/)
   await capture('Mira')
   await p.click('#advance')
   await p.click('#advance')
   await capture('smile')
   await p.click('#log')
   assert.match(await p.innerText('dialog'),/Coffee first/)
   await p.keyboard.press('Escape')
   await p.click('#advance')
   await p.waitForSelector('.hero')
   if(await p.locator('.studioLink').count()){
     await p.click('.studioLink')
     await p.waitForSelector('#invite')
     await p.click('a[href="../#home"]')
     await p.waitForSelector('.hero')
   }
   assert.deepEqual(errors,[])
   console.log(graphics,'finale, camera, replay, transcript and navigation passed')
   await p.close()
 }
}finally{await browser.close()}
