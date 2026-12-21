import type {Stats,Result} from './engine'
export type Entry=Result & {name:string,date:number,score:number}
const defaults={
  storyLine:0,mail:[] as number[],arcade:{} as Record<string,{best:number,next:number}>,medals:{} as Record<string,number>,chapter:0,lesson:0,placement:'',stats:{} as Stats,history:[] as Entry[],best:{} as Record<string,number>,
  graphics:'High',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  hands:true,mute:false,volume:[28,38,12,75]
}
export const data={...defaults}
try{Object.assign(data,JSON.parse(localStorage.getItem('typo.radio.1')||'{}'))}catch{}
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
