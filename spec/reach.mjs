import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto((process.env.TYPO_URL||'http://127.0.0.1:5297/')+'#course')
 await p.waitForSelector('body.immersive')
 await p.click('#place')
 await p.waitForTimeout(1800)
 for(const [prefix,hint,name] of [['','R Shift','capital'],['Ask','Space','space'],[' ','L Shift','other'],['Mira to send ','5','number']]){
   await p.keyboard.type(prefix)
   await p.waitForTimeout(950)
   const report=await p.innerText('#hint')
   console.log(name,report)
   assert.ok(report.includes(hint))
   await p.screenshot({path:'.tmp/reach-'+name+'.png'})
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
