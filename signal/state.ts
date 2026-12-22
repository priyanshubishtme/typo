import type {Stats,Result} from './engine'
export type Entry=Result & {name:string,date:number,score:number}
const defaults={
  chapter:0,lesson:0,courses:[] as number[],courseStart:0,placement:'',stats:{} as Stats,history:[] as Entry[],best:{} as Record<string,number>,
  test:{mode:'Words',level:'Easy',seconds:60},
  graphics:'High',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  hands:true,mute:false,volume:[28,38,12,75]
}
export const data={...defaults}
try{Object.assign(data,JSON.parse(localStorage.getItem('typo.radio.1')||'{}'))}catch{}
// Older saves stored course progress only as a count of repaired units.
if(!Array.isArray(data.courses))data.courses=[]
if(!data.courses.length&&data.lesson>0){const n=data.lesson*6;for(let i=0;i<n;i++)data.courses.push(i)}
if(typeof data.courseStart!=='number')data.courseStart=0
export function save(){
  try{localStorage.setItem('typo.radio.1',JSON.stringify(data))}
  catch{document.querySelector('header')!.title='Storage unavailable. This session is temporary.'}
}
export const $=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!
export const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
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

