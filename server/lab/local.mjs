// Launch a loopback-only lab and keep the secret outside the checkout.
import {randomBytes} from 'node:crypto'
import {join,resolve} from 'node:path'
import {existsSync,writeFileSync,mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
if(process.env.RENDER)throw Error('Use server.mjs on Render')
const dir=join(process.env.LOCALAPPDATA||homedir(),'Typo-Veyra')
mkdirSync(dir,{recursive:true})
const dist=resolve(import.meta.dirname,'../../.tmp/linux')
process.env.LAB_IMAGE??=dist
process.env.LAB_STORAGE??=join(dir,'drives')
process.env.LAB_MAX_RAM??='512'
if(existsSync(join(dist,'qemu/qemu-system-x86_64.exe'))){
 process.env.QEMU=join(dist,'qemu/qemu-system-x86_64.exe')
 process.env.QEMU_SHARE=join(dist,'qemu/share')
}
process.env.LAB_PASSWORD=randomBytes(32).toString('base64url')
const launch=join(dir,'Linux Lab.html')
const url='http://127.0.0.1:'+Number(process.env.PORT||4389)+'/#'+process.env.LAB_PASSWORD
await import('./server.mjs')
setImmediate(()=>writeFileSync(launch,'<!doctype html><meta name="referrer" content="no-referrer"><title>Veyra Linux</title><a href="'+url+'">Boot Linux</a><script>location.replace(document.querySelector("a").href)</script>',{mode:0o600}))
