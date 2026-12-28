import {restoreCases} from './cases'
import {validEntry,cleanStats} from './records'
import {user,persist} from './vault'
import {migrate,type Log} from './analytics'
import type {Stats,Result} from './engine'
export type Entry=Result & {name:string,date:number,score:number,hits?:number,passed?:boolean}
const defaults={
  liveRating:true,largeText:false,arcadeFrame:true,scanlines:false,roundLength:120,radio:0,titan:0,caseNotes:{} as Record<number,string>,caseDates:[] as number[],investigation:1,log:{} as Log,treasure:0,intro:0,extra:{} as Record<string,number>,
  afterHours:0,storyLine:0,mail:[] as number[],arcade:{} as Record<string,{best:number,next:number}>,medals:{} as Record<string,number>,chapter:0,lesson:0,placement:'',stats:{} as Stats,history:[] as Entry[],best:{} as Record<string,number>,
  graphics:'High',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  experimental:false,hands:true,mute:false,volume:[28,38,12,75]
}
// GitHub Pages previews share an origin. Never read or write the other build's profile.
const slot='typo.radio.1'+new URL('.',location.href).pathname.slice(1)
export const fresh=()=>structuredClone(defaults)
export const data=fresh()
export let permanent=true
try{
 const prior=JSON.parse(localStorage.getItem(slot)||'{}')
 for(const key of Object.keys(defaults) as (keyof typeof defaults)[]){
   if(prior[key]!==null&&typeof prior[key]===typeof defaults[key]&&Array.isArray(prior[key])===Array.isArray(defaults[key])){
     Object.assign(data,{[key]:prior[key]})
   }
 }
 if(![0,1,2,3,4,5,6].includes(data.afterHours))data.afterHours=0
 if(![0,1,2].includes(data.radio))data.radio=0
 repairCases()
 data.history=data.history.filter(validEntry).slice(0,100)
 data.stats=cleanStats(data.stats)
 data.mail=data.mail.filter(i=>Number.isInteger(i)&&i>=0&&i<7)
 for(const key of ['medals','extra','best'] as const){
   data[key]=Object.fromEntries(Object.entries(data[key]).filter(([,n])=>Number.isFinite(n)&&n>=0&&(key!=='medals'||n<=3&&Number.isInteger(n))))
 }
 data.arcade=Object.fromEntries(Object.entries(data.arcade).filter(([,a])=>a&&Number.isFinite(a.best)&&Number.isInteger(a.next)&&a.next>=1&&a.next<=9))
 if(!prior.log)data.log=migrate(data.history)
 else data.log=Object.fromEntries(Object.entries(data.log).filter(([date,d])=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&d&&typeof d.keys==='string'&&[d.passed,d.incomplete,d.failed,d.learning,d.earlier,d.weighted,d.hits,d.errors,d.runs].every(Number.isFinite)))
 data.extra.undertow=Math.min(7,Math.floor(data.extra.undertow||0))
 if(data.graphics==='Low')data.graphics='Medium'
 if(!['High','Medium','2D'].includes(data.graphics))data.graphics=defaults.graphics
 for(const k of ['lesson','chapter','treasure'] as const)if(!Number.isInteger(data[k])||data[k]<0||data[k]>7)data[k]=0
 if(!Number.isInteger(data.storyLine)||data.storyLine<0)data.storyLine=0
 data.volume=defaults.volume.map((s,i)=>Number.isFinite(data.volume[i])?Math.max(0,Math.min(data.volume[i],100)):s)
 localStorage.setItem(slot,JSON.stringify(data))
}catch{permanent=false}
export function repairCases(){
 data.experimental=data.experimental===true
 data.caseDates=restoreCases(data.investigation===2?[]:data.history,data.caseDates)
 data.titan=data.caseDates.length
 data.investigation=2
}
export function save(){
  if(user){persist(data);return}
  try{localStorage.setItem(slot,JSON.stringify(data));permanent=true}
  catch{permanent=false;document.querySelector('header')!.title='Storage unavailable. This session is temporary.'}
}
export const $=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!
export const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export const main=$('main')
export const colors=['#83d7ff','#9ae1ac','#cd9df5','#ffdf8f','#deccef','#ffac80','#cd9df5','#9ae1ac','#83d7ff']
export const pad=(n:number)=>String(n).padStart(2,'0')
export const clock=(s:number)=>pad(Math.floor(s/60))+':'+pad(s%60)
export const link=(to:string,label:string,cls='btn')=>`<a href="#${to}" class="${cls}">${label}</a>`
export const cleanups=new Set<()=>void>()
export function clear(){
  for(const fn of cleanups)fn()
  cleanups.clear()
  main.replaceChildren()
  window.scrollTo(0,0)
}

// Retain access for players who started Act II before the routes were linked.
export const canDive=()=>data.chapter>=7||!!(data.extra.undertow||data.extra.underLine0)

export const canInvestigate=()=>!!(data.extra.undertow===7||data.afterHours)
