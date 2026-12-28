import {deliveries,available} from './lab'
import {routes} from './parcel'
import {activity} from './activity'
import {main,data,link,esc} from './state'
import {recent} from './media-session'
import {games} from './games'

import {duration} from './trends'
import {totalCases,cases} from './cases'
import './reports.css'
type Sample={date:number,wpm:number|null,accuracy:number|null,ms:number,name:string,passed?:boolean,score?:number,errors?:number|null}
function timeline(title:string,_route:string,list:Sample[],note:string,id:number,detail:boolean){
 const runs=list.slice().sort((a,b)=>a.date-b.date)
 const scored=runs.filter(r=>r.wpm!=null)
 const peak=Math.max(1,...scored.map(r=>r.wpm!))
 const first=scored[0],last=scored.at(-1)
 const delta=last&&first?last.wpm!-first.wpm!:0
 const dailyCount=Object.values(data.log).filter(d=>d.runs>0).length
 const completion=({1:[data.lesson,7],2:[data.chapter+(data.extra.undertow||0),14],3:[data.titan,totalCases],14:[data.afterHours,6],12:[Math.min(30,dailyCount),30]} as Record<number,number[]>)[id]
 const track=completion?`<progress class="routeProgress" value="${completion[0]}" max="${completion[1]}" aria-label="${title} completion"></progress>`:''
 const best=Math.max(0,...runs.map(r=>r.score??0))
 if(!detail)return `<a class="summaryLink" href="#insights/${id}"><article><div class="logRow"><h3>${title}</h3>↗</div><p>${note}</p>${track}
 <small>${runs.length} sessions</small>
 ${last?`<div class="runChart">${scored.slice(-24).map(r=>`<i style="height:${Math.max(3,100*r.wpm!/peak)}%"></i>`).join('')}</div><b>${first.wpm!.toFixed(1)} → ${last.wpm!.toFixed(1)} WPM</b>`:''}</article></a>`
 const active=runs.reduce((t,r)=>t+r.ms,0)
 const passed=runs.filter(r=>r.passed).length
 const stat=(v:string,name:string)=>'<div><small>'+name+'</small><b>'+v+'</b></div>'
 const widgets=stat(String(runs.length),'Sessions')+stat(duration(active),'Time')+
   stat(last?last.wpm!.toFixed(1):'—','Latest WPM')+stat(last?.accuracy!=null?last.accuracy.toFixed(1)+'%':'—','Accuracy')+
   (id>=6&&id<12?stat(String(best),'Best score'):id===5?stat(String(scored.length),'Scored'):stat(String(passed),'Passed'))
 const chart=(label:string,key:'accuracy'|'wpm'|'ms'|'score',color:string)=>{
   const points=runs.filter(r=>r[key]!=null).slice(-24)
   const max=Math.max(key==='accuracy'?100:1,...points.map(r=>r[key]!))
   const val=(s:Sample)=>key==='ms'?duration(s.ms):+s[key]!.toFixed(1)+(key==='accuracy'?'%':'')
   return points.length?`<section><h4>${label}<b>${val(points.at(-1)!)}</b></h4>
    <div class="runChart">${points.map(r=>`<a style="height:${Math.max(3,r[key]!*100/max)}%;background:${color}" href="#${id===5?'music/history':'results'}/${r.date}" title="${new Date(r.date).toLocaleString()} · ${val(r)}" aria-label="${label} · ${val(r)}"></a>`).join('')}</div>
    <small>First ${val(points[0])} &nbsp; / &nbsp; ${key==='ms'?'Longest':'Best'} ${val(points.reduce((a,b)=>a[key]!>=b[key]!?a:b))}</small></section>`:''
 }
 const ledger=id===3?'<h3>Case files</h3>'+Array.from({length:Math.ceil(totalCases/8)},(_,arc)=>{
   const start=arc*8
   const name=arc?cases[start].file.split(' / ')[0]:'Paper Moon'
   return `<details ${Math.floor(Math.min(totalCases-1,data.titan)/8)===arc?'open':''}><summary>${esc(name)} · ${Math.min(8,Math.max(0,data.titan-start))}/8</summary>`+
     cases.slice(start,start+8).map((c,j)=>{
       const i=start+j
       return '<p>'+(data.caseDates[i]?'✓ '+new Date(data.caseDates[i]).toLocaleDateString():i===data.titan?'Open':'Locked')+' · '+esc(c.title)+'</p>'
     }).join('')+'</details>'
 }).join(''):''
 return `<article><h3>${title}</h3><p>${note}</p>${track}
 <div class="reportStats">${widgets}</div>
 ${runs.length?`<div class="reportGraphs">${chart('Speed · WPM','wpm','#ffbb75')}${chart('Accuracy','accuracy','#71d9d4')}${chart('Active time','ms','#b79aff')}${(id>=6&&id<12||id===13||id===16||id===17)?chart('Points','score','#ef94ad'):''}</div>
 <p>${scored.length>1?(delta>0?'+':'')+delta.toFixed(1)+' WPM across '+scored.length+' scored runs. ':''}Choose a bar for its report.</p>
 <h3>Session history</h3>${runs.slice().reverse().map(r=>`<a class="sessionLink" href="#${id===5?'music/history':'results'}/${r.date}"><span>${esc(r.name)} · ${new Date(r.date).toLocaleDateString()}</span><b>${duration(r.ms)} · ${r.wpm?.toFixed(1)??'—'} WPM · ${r.accuracy==null?'Dictation':r.accuracy.toFixed(1)+'%'} ↗</b></a>`).join('')}`:'<p>Finish a session here to start your timeline.</p>'}${ledger}</article>`
}
export function insights(){
 const [test,story,titan,course,daily]=[1,4,5,2,7].map(group=>data.history.filter(h=>activity(h.name)===group&&!h.name.startsWith('After hours ·')))
 const index=Number(location.hash.split('/')[1])
 let n=0
 const detail=Number.isInteger(index)
 const stops=Math.min(3,Math.floor(data.extra.nightLine||0))
 const railProgress=`<h3>Night Line</h3><p>${stops} / 3 train journeys complete</p><p>Night Sky · ${data.extra.beacons||0}/3 beacons lit</p><progress class="routeProgress" aria-label="Night Line chapters" value="${stops}" max="3"></progress>`
 const railReport=detail?index===15?`<article>${railProgress}<h4>Fewest turns per chapter</h4>
   ${['The empty train','The river underneath','Two cups at dawn'].map((title,i)=>`<p>${title} · ${data.extra['railTurns'+i]??(i===stops?'Ready':'Locked')}</p>`).join('')}
   <a class="btn" href="#nightline">Open the laptop ↗</a></article>`:''
   :`<a class="summaryLink" href="#insights/15"><article>${railProgress}<small>View best moves ↗</small></article></a>`
 // Preserve the existing daily-practice link at index 12.
 function gameCard(i:number){
   const [title,skill]=games[i]
   return card(title,'games/'+i,data.history.filter(h=>h.name.startsWith(title+' · Lv ')),skill+' · Next level '+(data.arcade[title]?.next||1))
 }
 function card(t:string,r:string,s:Sample[],note:string){
   if(n===4||n===15)n++ // Retired activity ID. Keep existing report links stable.
   const id=n++
   if(id===3&&!data.experimental)return ''
   return !detail||id===index?timeline(t,r,s,note,id,detail):''
 }
 main.innerHTML=`<section class="flight"><div class="logRow"><h2>Insights</h2>${detail?link('insights','← All activities'):''}</div>
 <p>${index===15?'Connect the rails in fewer moves to improve your record.':detail?'Last 24 runs per chart, oldest first.':'Choose an activity to see your progress and session history.'}</p>
 <div class="${detail?'singleJourney':'journeys'}">
 ${card('Typing tests','test',test,new Set(test.map(r=>r.name)).size+' different tests')}
 ${card('Course & practice','course',course,(data.extra.studyDays||0)+' / 100 study days · '+data.lesson+' / 7 systems · '+Object.keys(data.extra).filter(k=>/^path[0-5]_[0-4]$/.test(k)).length+' / 30 guided stages'+(data.experimental?' · '+Array.from({length:7},(_,i)=>data.extra['systemQuiz'+i]).filter(Boolean).length+' / 7 puzzles':''))}
 ${card('The Last Signal','story',story,(data.chapter+(data.extra.undertow||0))+' / 14 chapters')}
 ${card('Titan Hunt','titan',titan,data.titan+' / '+totalCases+' cases · '+(data.extra.manifest||0)+'/6 records')}
 ${card('Media','music',recent(),'Songs, video and dictation')}
 ${games.slice(0,6).map((_,i)=>gameCard(i)).join('')}
 ${card('Daily practice','routine',daily,Math.min(30,Object.values(data.log).filter(d=>d.runs>0).length)+' / 30 active days · Daily drill reports')}
 ${gameCard(6)}
 ${card('After Hours','map/midnight',data.history.filter(h=>h.name.startsWith('After hours ·')),data.afterHours+' / 6 mysteries'+(data.experimental?' · '+[0,1,2,3,4,5,6,7].filter(i=>data.extra['report'+i]).length+' / 8 planet reports · '+(data.extra.pilotGates||0)+' / 3 flight rings · '+['streetPower','cloudDeck'].reduce((sum,k)=>sum+[1,2,4].filter(b=>Number(data.extra[k])&b).length,0)+' / 6 signs':''))}
 ${data.experimental?railReport:''}${gameCard(7)}${gameCard(8)}
 ${detail||!data.experimental?'':`<article class="labReport"><h3>Drone lab · ${deliveries()}/6</h3><progress class="routeProgress" max="6" value="${deliveries()}" aria-label="Deliveries complete"></progress>
 ${routes.map((r,i)=>!available(i)?`<span class="sessionLink">${r.name} · Locked</span>`:link('lab/'+(i+1),r.name+' · '+(data.extra['parcel'+i]?data.extra['parcel'+i]+' steps':'Start')+' ↗','sessionLink')).join('')}</article>`}</div></section>`
}
