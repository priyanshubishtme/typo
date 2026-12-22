import type {Entry} from './state'
import type {MediaSummary} from './media-session'
import type {Stats} from './engine'
import {keys} from './analytics'

const positive=(value:unknown)=>typeof value==='number'&&Number.isFinite(value)&&value>=0
const samples=(xs:unknown)=>Array.isArray(xs)&&xs.length<=86400&&xs.every(positive)
const stamp=(date:number)=>Number.isSafeInteger(date)&&date>0&&date<=8640000000000000
const pair=(value:unknown)=>Array.isArray(value)&&value.length===2&&value.every(positive)

export function validEntry(h:Entry){
 return !!h&&typeof h.name==='string'&&stamp(h.date)&&
   [h.correct,h.incorrect,h.errors,h.wpm,h.raw,h.accuracy,h.consistency,h.ms].every(positive)&&
   (h.corrections===undefined||Number.isSafeInteger(h.corrections)&&h.corrections>=0&&h.corrections<=h.correct)&&h.accuracy<=100&&h.consistency<=100&&samples(h.series)&&
   (h.pace===undefined||samples(h.pace))&&
   (h.mistakes===undefined||Array.isArray(h.mistakes)&&h.mistakes.every(pair))&&
   (h.hits===undefined||positive(h.hits))&&(h.score===undefined||positive(h.score))
}
export function validMedia(x:MediaSummary){
 return !!x&&typeof x.name==='string'&&stamp(x.date)&&
   [x.ms,x.raw,x.hits].every(positive)&&[x.errors,x.wpm,x.accuracy].every(n=>n===null||positive(n))&&
   [x.lines,x.complete,x.matched,x.total].every(n=>n===undefined||positive(n))
}
function validPairs(pairs:Stats[string]['pairs']){
 return !!pairs&&typeof pairs==='object'&&!Array.isArray(pairs)&&
   Object.entries(pairs).every(([k,v])=>k.length===1&&keys.includes(k)&&pair(v))
}
export function cleanStats(stats:Stats){
 return Object.fromEntries(Object.entries(stats).filter(([k,s])=>
   k.length===1&&keys.includes(k)&&s&&positive(s.hits)&&positive(s.errors)&&
   validPairs(s.pairs)&&(!s.attempts||validPairs(s.attempts))))
}
