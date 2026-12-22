import {timingSafeEqual,createHash} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {isDeepStrictEqual as equal} from 'node:util'

export const apps={Focus:3,Board:10,Sketch:20,Calculator:30,Keys:40,Soundscape:50}
export const digest=s=>createHash('sha256').update(s).digest('hex')
const day=86400000
export function accounts(file,hashes,answers,clock=Date.now){
 if(hashes.length!==6||answers.length!==90)throw Error('Rebuild the private service data')
 const db=new DatabaseSync(file)
 db.exec('CREATE TABLE IF NOT EXISTS progress (account TEXT PRIMARY KEY, done INTEGER NOT NULL, next INTEGER NOT NULL)')
 const read=db.prepare('SELECT done,next FROM progress WHERE account=?')
 const update=db.prepare('INSERT OR REPLACE INTO progress(account,done,next) VALUES(?,?,?)')
 function auth(header){
   const match=/^Bearer ((0[1-6])\.[A-Za-z0-9_-]{43})$/.exec(header||'')
   if(!match)return null
   const key=hashes[Number(match[2])-1]
   if(!timingSafeEqual(Buffer.from(digest(match[1])),Buffer.from(key)))return null
   return {id:match[2],key}
 }
 function status(account){
   if(account.id==='01')return {done:90,next:0,available:90}
   const {done,next}=read.get(account.key)||{done:0,next:0}
   return {done,next,available:Math.min(90,done+Number(clock()>=next))}
 }
 function submit(account,index,result){
   const {done,available}=status(account)
   if(!Number.isInteger(index)||index<0||index>=available||!equal(result,answers[index]))return false
   if(index===done)update.run(account.key,done+1,(Math.floor(clock()/day)+1)*day)
   return true
 }
 return {auth,status,submit,can:(account,name)=>Object.hasOwn(apps,name)&&status(account).done>=apps[name]}
}
