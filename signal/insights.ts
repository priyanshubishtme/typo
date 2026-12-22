import {main,data,link,esc,clock} from './state'
import {recent} from './media-session'
import {games} from './games'

type Sample={date:number,wpm:number|null,accuracy:number|null,ms:number,name:string,passed?:boolean,score?:number}
function timeline(title:string,route:string,list:Sample[],note:string){
 const runs=list.slice().sort((a,b)=>a.date-b.date)
 const scored=runs.filter(r=>r.wpm!=null)
 const peak=Math.max(1,...scored.map(r=>r.wpm!))
 const first=scored[0],last=scored.at(-1)
 const delta=last&&first?last.wpm!-first.wpm!:0
 const best=Math.max(0,...runs.map(r=>r.score??0))
 return `<article><div class="logRow"><h3>${title}</h3>${link(route,'Open ↗','openMode')}</div>
 <p>${note}</p>
 ${runs.length?`<small>${runs.length} runs · ${clock(Math.round(runs.reduce((t,r)=>t+r.ms,0)/1000))} active ${runs.some(r=>r.passed!==undefined)?' · '+runs.filter(r=>r.passed).length+' passed':''}</small>
 <div class="runChart" aria-label="Speed by session, oldest first">${scored.slice(-24).map(r=>`<i style="height:${Math.max(3,100*r.wpm!/peak)}%"></i>`).join('')}</div>
 ${last?`<b>${first.wpm!.toFixed(1)} → ${last.wpm!.toFixed(1)} WPM</b> · ${last.accuracy?.toFixed(1)}% accuracy
 <p>${scored.length>1?(delta>0?'+':'')+delta.toFixed(1)+' WPM since first run':'Finish another run to compare'} ${best?' · '+best+' best points':''}</p>`:'Dictation only'}
 <details><summary>Session details</summary>${runs.slice().reverse().map(r=>`<p>${new Date(r.date).toLocaleDateString()} · ${esc(r.name)} · ${r.wpm?.toFixed(1)??'—'} WPM · ${r.accuracy?.toFixed(1)??'—'}%</p>`).join('')}</details>`:'<small>No completed sessions yet</small>'}</article>`
}
export function insights(){
 const filters=[/^Test ·/,/^Chapter /,/^Titan Hunt ·/,/^Treasure ·/,/ · Lv /]
 const [test,story,titan,treasure]=filters.map(re=>data.history.filter(h=>re.test(h.name)))
 const course=data.history.filter(h=>!filters.some(re=>re.test(h.name)))
 main.innerHTML=`<section class="flight"><div class="logRow"><h2>Insights</h2>${link('progress','Keyboard stats ↗')}</div>
 <p>First to latest speed across your last 100 finished sessions and 30 media attempts. Bars show up to 24 scored runs per activity, oldest first. Compare similar durations and difficulties.</p>
 <div class="journeys">
 ${timeline('Typing tests','test',test,new Set(test.map(r=>r.name)).size+' different tests')}
 ${timeline('Course & practice','course',course,data.lesson+' / 7 systems restored')}
 ${timeline('The Last Signal','story',story,data.chapter+' / 7 chapters')}
 ${timeline('Titan Hunt','titan',titan,data.titan+' / 4 cases')}
 ${timeline('Treasure hunt','map/hunt',treasure,data.treasure+' / 7 caches')}
 ${timeline('Media','music',recent(),'Songs, video and dictation')}
 ${games.map(([title,skill],i)=>timeline(title,'games/'+i,data.history.filter(h=>h.name.startsWith(title+' · Lv ')),skill+' · Next level '+(data.arcade[title]?.next||1))).join('')}
 </div></section>`
}
