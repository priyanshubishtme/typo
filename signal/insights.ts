import {main,data,link,esc,clock} from './state'
import {recent} from './media-session'
import {games} from './games'

type Sample={date:number,wpm:number|null,accuracy:number|null,ms:number,name:string,passed?:boolean,score?:number}
function timeline(title:string,route:string,list:Sample[],note:string,id:number,detail:boolean){
 const runs=list.slice().sort((a,b)=>a.date-b.date)
 const scored=runs.filter(r=>r.wpm!=null)
 const peak=Math.max(1,...scored.map(r=>r.wpm!))
 const first=scored[0],last=scored.at(-1)
 const delta=last&&first?last.wpm!-first.wpm!:0
 const best=Math.max(0,...runs.map(r=>r.score??0))
 if(!detail)return `<a class="summaryLink" href="#insights/${id}"><article><div class="logRow"><h3>${title}</h3>↗</div><p>${note}</p>
 <small>${runs.length} sessions</small>
 ${last?`<div class="runChart">${scored.slice(-24).map(r=>`<i style="height:${Math.max(3,100*r.wpm!/peak)}%"></i>`).join('')}</div><b>${first.wpm!.toFixed(1)} → ${last.wpm!.toFixed(1)} WPM</b>`:''}</article></a>`
 return `<article><div class="logRow"><h3>${title}</h3>${link(route,'Practise ↗','openMode')}</div>
 <p>${note}</p>
 ${runs.length?`<small>${runs.length} runs · ${clock(Math.round(runs.reduce((t,r)=>t+r.ms,0)/1000))} active ${runs.some(r=>r.passed!==undefined)?' · '+runs.filter(r=>r.passed).length+' passed':''}</small>
 <div class="runChart" aria-label="Speed by session, oldest first">${scored.slice(-24).map(r=>`<i style="height:${Math.max(3,100*r.wpm!/peak)}%"></i>`).join('')}</div>
 ${last?`<b>${first.wpm!.toFixed(1)} → ${last.wpm!.toFixed(1)} WPM</b> · ${last.accuracy?.toFixed(1)}% accuracy
 <p>${scored.length>1?(delta>0?'+':'')+delta.toFixed(1)+' WPM since first run':'Finish another run to compare'} ${best?' · '+best+' best points':''}</p>`:'Dictation only'}
 <h3>Session reports</h3>${runs.slice().reverse().map(r=>`<a class="sessionLink" href="#${id===5?'music/history':'results'}/${r.date}">${new Date(r.date).toLocaleDateString()} · ${esc(r.name)} · ${r.wpm?.toFixed(1)??'—'} WPM · ${r.accuracy?.toFixed(1)??'—'}% ↗</a>`).join('')}`:'<small>No completed sessions yet</small>'}</article>`
}
export function insights(){
 const filters=[/^Test ·/,/^Chapter /,/^Titan Hunt ·/,/^Treasure ·/,/ · Lv /]
 const [test,story,titan,treasure]=filters.map(re=>data.history.filter(h=>re.test(h.name)))
 const course=data.history.filter(h=>!filters.some(re=>re.test(h.name)))
 const index=Number(location.hash.split('/')[1])
 let n=0
 const detail=Number.isInteger(index)
 function card(t:string,r:string,s:Sample[],note:string){
   const id=n++
   return !detail||id===index?timeline(t,r,s,note,id,detail):''
 }
 main.innerHTML=`<section class="flight"><div class="logRow"><h2>Insights</h2>${detail?link('insights','← All activities'):''}${link('progress','Keyboard stats ↗')}</div>
 <p>First to latest speed across your last 100 finished sessions and 30 media attempts. Bars show up to 24 scored runs per activity, oldest first. Compare similar durations and difficulties.</p>
 <div class="${detail?'singleJourney':'journeys'}">
 ${card('Typing tests','test',test,new Set(test.map(r=>r.name)).size+' different tests')}
 ${card('Course & practice','course',course,data.lesson+' / 7 systems restored')}
 ${card('The Last Signal','story',story,data.chapter+' / 7 chapters')}
 ${card('Titan Hunt','titan',titan,data.titan+' / 4 cases')}
 ${card('Treasure hunt','map/hunt',treasure,data.treasure+' / 7 caches')}
 ${card('Media','music',recent(),'Songs, video and dictation')}
 ${games.map(([title,skill],i)=>card(title,'games/'+i,data.history.filter(h=>h.name.startsWith(title+' · Lv ')),skill+' · Next level '+(data.arcade[title]?.next||1))).join('')}
 </div></section>`
}
