import {rows, type Stats} from './engine'

export const keys=rows.join('')
export const categories=['passed','incomplete','failed','learning','earlier'] as const
export type Outcome=typeof categories[number]
function empty(){
 return {passed:0,incomplete:0,failed:0,learning:0,earlier:0,weighted:0,hits:0,errors:0,keys:'',runs:0}
}
type Daily=ReturnType<typeof empty>
export type Log=Record<string,Daily>
type Score={ms:number,wpm:number,raw:number,errors:number}
export function day(d:Date){
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
function union(a:string,b:string){
 return [...keys].filter(k=>a.includes(k)||b.includes(k)).join('')
}
// Time belongs to the local day the attempt ends. Only finished runs have scores.
export function record(log:Log,date:Date,outcome:Outcome,ms:number,result?:Score,stats?:Stats){
 if(ms<=0)return
 const d=log[day(date)]??=empty()
 d[outcome]+=ms
 if(!result)return
 d.runs++
 d.weighted+=result.wpm*ms
 d.hits+=Math.round(result.raw*ms/12000)
 d.errors+=result.errors
 if(stats)d.keys=union(d.keys,[...keys].filter(k=>stats[k]?.hits>stats[k]?.errors).join(''))
}
export function migrate(history:(Score & {date:number})[]){
 const log:Log={}
 for(const entry of history)record(log,new Date(entry.date),'earlier',entry.ms,entry)
 return log
}
export function totals(log:Log,start='',end='9999'){
 const total=empty()
 for(const [date,d] of Object.entries(log)){
   if(date<start||date>end)continue
   for(const c of categories)total[c]+=d[c]
   total.hits+=d.hits
   total.errors+=d.errors
   total.weighted+=d.weighted
   total.runs+=d.runs
   total.keys=union(total.keys,d.keys)
 }
 const scored=total.passed+total.failed+total.earlier
 return {...total,time:scored+total.incomplete+total.learning,
   wpm:scored?total.weighted/scored:null,
   accuracy:total.hits?100*(total.hits-total.errors)/total.hits:null,
   coverage:total.passed+total.failed?100*total.keys.length/keys.length:null}
}
export function offset(date:Date,n:number,months=false){
 return new Date(date.getFullYear(),date.getMonth()+(months?n:0),months?1:date.getDate()+n)
}
export function series(log:Log,now:Date,count:number,months:boolean,page:number){
 return Array.from({length:count},(_,i)=>{
   const date=offset(now,i+1-count*(page+1),months)
   const end=offset(offset(date,1,months),-1)
   return {date,...totals(log,day(date),day(end))}
 })
}

export function keyProfile(stats:Stats){
 return [...keys].map(key=>{
   const {hits=0,errors=0,pairs={}}=stats[key]||{}
   let sum=0,count=0
   for(const [ms,n] of Object.values(pairs)){sum+=ms;count+=n}
   return {key,hits,errors,count,time:count?sum/count:null,accuracy:hits?100*(hits-errors)/hits:null}
 })
}
export function ranked(profile:ReturnType<typeof keyProfile>){
 return profile.filter(k=>k.count>=3).sort((a,b)=>a.time!-b.time!)
}
