// Build only on the private source checkout. Never add the resulting directory to Git.
import {join,resolve} from 'node:path'
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {tasks} from '../../studio/course.ts'
import {digest,apps} from './access.mjs'
const home=join(process.env.LOCALAPPDATA||homedir(),'Typo-Veyra')
const dir=join(home,'service')
mkdirSync(dir,{recursive:true,mode:0o700})
const origin='http://127.0.0.1:4391/'
const keys=JSON.parse(readFileSync(join(home,'keys.json'),'utf8'))
const ids=keys.map((_,i)=>'0'+(i+1))
const tokens=keys.map((key,i)=>ids[i]+'.'+key)
const spec={hashes:tokens.map(digest),answers:tasks.map(t=>t.examples.map(x=>t.run(structuredClone(x))))}
writeFileSync(join(dir,'policy.json'),JSON.stringify(spec),{mode:0o600})
for(const id of ids){
 for(const name of ['seat',...Object.keys(apps)]){
   const file=name+'-'+id+'.bin'
   copyFileSync(resolve('dist/studio',file),join(dir,file))
 }
}
const page=readFileSync('dist/studio/index.html','utf8')
 .replace('<head>','<head><meta name="managed" content="1">')
 .replaceAll('../#home','https://priyanshubishtme.github.io/typo/nightshift/#home')
 .replace('<link rel="manifest" href="./manifest.webmanifest">','')
 .replace(/<a id="windows".*<\/a>/,'')
writeFileSync(join(dir,'index.html'),page)
copyFileSync('dist/studio/first-build.webm',join(dir,'first-build.webm'))
for(const file of ['access.mjs','serve.mjs','Dockerfile'])copyFileSync(join(import.meta.dirname,file),join(dir,file))
writeFileSync(join(home,'Veyra Server.html'),'<!doctype html><meta name="referrer" content="no-referrer"><title>Private Veyra</title><a href="'+origin+'#'+tokens[0]+'">Open Veyra Creator</a><script>location.replace(document.querySelector("a").href)</script>',{mode:0o600})
console.log('Prepared managed Veyra desktop in the private service directory')
