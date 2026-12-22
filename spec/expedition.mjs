import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('.tmp',{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>localStorage['typo.radio.1'+new URL('.',location.href).pathname.slice(1)]??=JSON.stringify({graphics:'Medium',motion:false,mute:true}))
 const url=process.env.TYPO_URL||'http://127.0.0.1:5297/'
 await p.goto(url+'#map')
 await p.waitForSelector('.mode3')
 await p.click('#huntTab')
 const pin='.island [data-id="0"]'
 const x=(await p.locator(pin).boundingBox()).x
 await p.click('#rightTurn')
 await p.waitForFunction(pos=>document.querySelector('.island button').getBoundingClientRect().x!==pos,x)
 await p.click('#resetView')
 await p.click(pin)
 assert.match(await p.innerText('#missionGoal'),/is quiet/)
 await p.screenshot({path:'.tmp/treasure.png'})
 assert.equal(await p.locator('#mapMode').count(),0)
 await p.goto(url+'#home')
 await p.click('#flatMode')
 await p.goto(url+'#map/hunt')
 await p.waitForSelector('.relief',{state:'detached'})
 await p.click('.island [data-id="2"]')
 await p.keyboard.type(await p.textContent('#line'))
 await p.click('#next')
 assert.match(await p.innerText('#huntTab'),/1\/7/)
 await p.goto(url+'#home')
 await p.click('#flatMode')
 await p.goto(url+'#map')
 await p.click('#huntTab')
 for(const i of [3,4,1,0,5,6]){
   await p.click('.board [data-id="'+i+'"]')
   await p.keyboard.type(await p.textContent('#line'))
   await p.click('#next')
 }
 await p.reload()
 await p.click('#huntTab')
 await p.getByText('The keeper’s journal').waitFor()
 assert.equal(await p.locator('.board .found').count(),7)
 await p.click('#routeTab')
 await p.waitForSelector('.board .here')
 assert.equal(await p.locator('.board button:enabled').count(),1)
 assert.deepEqual(errors,[])
 console.log('3D map, 2D switch, all seven caches, saved reward and independent story gates passed')
}finally{await b.close()}
