import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const host='http://127.0.0.1:4389/'
const code=readFileSync(join(process.env.LOCALAPPDATA,'Typo-Veyra','Linux Lab.html'),'utf8').match(/#([\w-]+)/)[1]
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const p=await b.newPage()
try{
 await p.goto(host)
 await p.fill('input','invalid')
 await p.press('input','Enter')
 await p.waitForFunction(()=>document.querySelector('#note').textContent.includes('Check'))
 await p.selectOption('#tool','inventory')
 await p.fill('input',code)
 await p.press('input','Enter')
 const wait=s=>p.waitForFunction(s=>document.querySelector('.xterm-rows')?.textContent.includes(s),s,{timeout:26000})
 await wait('~ $')
 await p.click('#run')
 await wait('Drive explorer |')
 await p.getByText('python3 hello.py',{exact:true}).click()
 await wait('Welcome, Kabir!')
 await p.getByText('python3 server.py',{exact:true}).click()
 await wait('Hello from the Linux server!')
 await p.getByText('python3 redis_lab.py',{exact:true}).click()
 await wait('5 wire checks passed')
 await p.getByText('python3 shell_lab.py',{exact:true}).click()
 await wait('mini $')
 await p.keyboard.type('echo orbit | upper')
 await p.keyboard.press('Enter')
 await wait('ORBIT')
 await p.keyboard.type('exit')
 await p.keyboard.press('Enter')
 await p.keyboard.type('id; free -m',{delay:40})
 await p.keyboard.press('Enter')
 await wait('uid=1000')
 assert.equal(await p.title(),'Veyra • Linux lab')
 console.log('Login, real Linux shell, Python, local HTTP and non-root session passed')
}finally{
 console.log((await p.locator('.xterm-rows').allTextContents()).join('').slice(-610))
 await p.screenshot({path:'.tmp/linux/check.png'})
 await b.close()
}


