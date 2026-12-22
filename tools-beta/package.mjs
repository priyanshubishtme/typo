// Run from the beta checkout, after the standalone Typo production build.
import {build} from 'vite'
import {icons} from './icons.mjs'
import {randomBytes,createCipheriv} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync} from 'node:fs'
import {resolve,join,relative,isAbsolute} from 'node:path'
import {homedir} from 'node:os'
import {execFileSync} from 'node:child_process'

const home=join(process.env.LOCALAPPDATA||homedir(),'Typo-Veyra')
const folder=relative(process.cwd(),home)
if(!isAbsolute(folder)&&!folder.startsWith('..'))throw Error('Store private invitations outside the checkout')
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
if(git('branch','--show-current')!=='beta'||git('-C','studio','branch','--show-current')!=='beta')throw Error('Use the beta checkouts')
if(git('-C','studio','status','--porcelain'))throw Error('Commit the private workspace first')
const root=resolve('studio')
const output='dist/studio'
if(!existsSync('dist/index.html'))throw Error('Build Typo first')
const {tasks}=await import('../studio/course.ts')
const bodies=tasks.map(t=>'return ('+t.run.toString()+')(input);')
async function compile(owner){
const result=await build({root,configFile:false,publicDir:false,define:{__COMPLETE__:JSON.stringify(owner?bodies:[])},logLevel:'error',
 build:{lib:{entry:join(root,'main.ts'),formats:['es'],fileName:'workspace'},write:false,minify:true}})
const files=(Array.isArray(result)?result[0]:result).output
if(files.length!==1||files[0].type!=='chunk'||files[0].imports.length||files[0].dynamicImports.length)throw Error('Workspace must be self-contained')
return files[0].code
}
const script=await compile(false)
const owner=await compile(true)
mkdirSync(home,{recursive:true,mode:0o700})
const path=join(home,'keys.json')
const prev=join(home,'..','Typo-Luma','keys.json')
if(!existsSync(path)&&existsSync(prev))copyFileSync(prev,path)
if(!existsSync(path))writeFileSync(path,JSON.stringify(Array.from({length:6},()=>randomBytes(32).toString('base64url'))),{flag:'wx',mode:0o600})
const keys=JSON.parse(readFileSync(path,'utf8'))
if(keys.length!==6||new Set(keys).size!==6||!keys.every(k=>/^[A-Za-z0-9_-]{43}$/.test(k)))throw Error('Invalid key file')
const endpoint='https://priyanshubishtme.github.io/typo/nightshift/studio/'
mkdirSync(output,{recursive:true})
for(const file of ['index.html','sw.js','manifest.webmanifest'])copyFileSync('tools-beta/'+file,output+'/'+file)
icons(output)
const page=readFileSync('dist/index.html','utf8')
if(!page.includes('name="luma"'))writeFileSync('dist/index.html',page.replace('</head>','<meta name="luma" content="beta"></head>'))
const packs=['Focus','Board','Sketch','Calculator','Keys','Soundscape']
const links=keys.map((raw,i)=>{
 const id=String(i+1).padStart(2,'0')
 const iv=randomBytes(12)
 const encrypt=createCipheriv('aes-256-gcm',Buffer.from(raw,'base64url'),iv)
 const data=Buffer.concat([iv,encrypt.update(i===0?owner:script,'utf8'),encrypt.final(),encrypt.getAuthTag()])
 writeFileSync(output+'/seat-'+id+'.bin',data)
 for(const name of packs){
   const nonce=randomBytes(12)
   const box=createCipheriv('aes-256-gcm',Buffer.from(raw,'base64url'),nonce)
   box.setAAD(Buffer.from(name))
   const code=readFileSync(join(root,'packs',name+'.js'))
   writeFileSync(output+'/'+name+'-'+id+'.bin',Buffer.concat([nonce,box.update(code),box.final(),box.getAuthTag()]))
 }
 const href=endpoint+'#'+id+'.'+raw
 return `<p><a rel="noreferrer" href="${href}">${i===0?'Open my complete OS · 90 of 90':'Tester '+i} ↗</a><input aria-label="Invitation ${id}" onclick="this.select()" readonly value="${href}"></p>`
})
writeFileSync(join(home,'Invitations.html'),`<!doctype html><meta charset="utf-8"><title>Veyra invitations</title>
<meta name="referrer" content="no-referrer"><style>body{max-width:780px;margin:8vh auto;padding:24px;background:#f6f4ff;color:#272449;font:16px/1.6 system-ui}a{color:#5246ba;font-weight:600}input{width:100%;padding:10px;border:1px solid #ccc;border-radius:8px}</style>
<h1>Veyra · Private invitations</h1>Keep this page private. The first link is yours. Select and copy one full link per tester. Anyone with the link can open the beta. Each browser stores its own work.
${links.join('')}
<h2>First session</h2>Open Academy → Today. Read the linked reference, open Code, run the checks, then install. Use the Veyra menu to lock the workspace. Save a backup in Settings before changing devices.`,{mode:0o600})
writeFileSync(join(home,'Open Veyra.html'),`<!doctype html><meta charset="utf-8"><title>Open Veyra</title><meta name="referrer" content="no-referrer"><style>body{font:18px system-ui;padding:12vh;text-align:center;background:#efecff}</style><a href="${endpoint}#01.${keys[0]}">Open my complete Veyra desktop</a><script>location.replace(document.querySelector("a").href)</script>`,{mode:0o600})
git('-C','studio','bundle','create',join(home,'studio-'+git('-C','studio','rev-parse','--short','HEAD')+'.bundle'),'--all')
console.log('Six invitation packages. One download per tester, '+Buffer.byteLength(script)+' bytes. Private invitations and source backup in '+home)
