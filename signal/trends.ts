import {categories,day,offset,series,totals} from './analytics'
import {$,data,pad,link} from './state'
import {createElement,ChartSpline,Clock3,ChevronLeft,ChevronRight} from 'lucide'

const icon=(shape:typeof Clock3)=>createElement(shape).outerHTML
const parts=['Passed attempts','Incomplete','Failed attempts','Learning time','Earlier sessions']
const palette=['#fbc05c','#f8e6c3','#f07864','#c28d6b','#988678']
const metrics=['Practice time','Speed','Accuracy','Coverage']
const ink=['#896ecf','#ffbb63','#75dfeb','#e99ed9']
const fields=['time','wpm','accuracy','coverage'] as const
const ranges=[{n:7,months:false},{n:14,months:false},{n:12,months:true},{n:24,months:true},{n:30,months:false},{n:7,months:true}]
export function duration(ms:number,long=false){
 const seconds=Math.floor(ms/1000)
 const h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60,s=seconds%60
 if(long)return [h,m,s].map(pad).join(':')
 if(h)return h+'h '+pad(m)+'m'
 if(m)return m+'m '+pad(s)+'s'
 return ms>0&&!s?'<1s':s+'s'
}
const value=(n:number|null,suffix:string)=>n==null?'—':+n.toFixed(1)+suffix
const stat=(v:string,label:string)=>`<div><b>${v}</b>${label}</div>`
function overview(){
 const scope=$<HTMLSelectElement>('#timeScope')
 const now=new Date()
 const sum=totals(data.log,scope.value?day(offset(now,1-Number(scope.value))):'',day(now))
 let progress=0
 const segments=categories.map((c,i)=>{
   if(!sum[c])return ''
   const size=100*sum[c]/sum.time
   const start=progress
   progress+=size
   return `<circle pathLength="100" cx="60" cy="60" r="50" stroke="${palette[i]}"
    stroke-dasharray="${size===100?100:size-Math.min(.5,size/5)} 100" stroke-dashoffset="-${start}">
    <title>${parts[i]} · ${duration(sum[c],true)} · ${value(size,'%')}</title></circle>`
 }).join('')
 $('#timeSummary').innerHTML=`<div class="timeTotal">${stat(duration(sum.time),'Total time spent')}</div>
 <div class="timeParts">${categories.map((c,i)=>c==='earlier'&&!sum[c]?'':`<div style="--swatch:${palette[i]}" title="${duration(sum[c],true)} · ${value(sum.time?100*sum[c]/sum.time:0,'%')}">${stat(duration(sum[c]),parts[i])}</div>`).join('')}</div>
 <div class="timeRing"><svg viewBox="0 0 120 120" fill="none" stroke-width="18" aria-hidden="true">
 <circle cx="60" cy="60" r="50" stroke="#443531"/>${segments}</svg><time>${duration(sum.time,true)}</time></div>`
 $('#periodStats').innerHTML=stat(sum.runs.toLocaleString(),'Finished runs')+stat(value(sum.wpm,''),'Average WPM')+
   stat(value(sum.accuracy,'%'),'Accuracy')+stat(value(sum.coverage,'%'),'Key coverage')
 $('#scopeNote').textContent=(sum.earlier?'Earlier sessions include saved scores without outcome or key coverage. ':'')+
   'Incomplete runs and lesson demos count toward time only. Coverage counts distinct keys typed correctly out of 48.'
}
export function timeCharts(){
 $('#timePanels').innerHTML=`<section class="panel">
 <div class="logRow"><h3>${icon(Clock3)} Time spent overview</h3>
 <select aria-label="Time spent range" id="timeScope"><option value="">Overall</option><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="365">Last 365 days</option></select></div>
 <div id="timeSummary" aria-live="polite"></div><div id="periodStats"></div>
 <p class="logNote" id="scopeNote"></p></section>
 <section class="panel">
 <div class="logRow"><h3>${icon(ChartSpline)} Practice trends</h3>
 <select id="period" aria-label="Chart range"><option>7 days</option><option>14 days</option><option>12 months</option><option>24 months</option><option>30 days</option><option>7 years</option></select></div>
 <div class="logRow trendControls"><div class="dateControl">
 <button aria-label="Previous period" id="past">${icon(ChevronLeft)}</button>
 <span id="windowLabel"></span>
 <button aria-label="Next period" id="future">${icon(ChevronRight)}</button></div>
 <div class="layers">${metrics.map((m,i)=>`<button style="--swatch:${ink[i]}" aria-pressed="true">${m}<i></i></button>`).join('')}</div></div>
 <div id="chartArea"></div><div id="reading" aria-live="polite"></div></section>`
 $('#timeScope').onchange=overview
 overview()
 const period=$<HTMLSelectElement>('#period')
 const now=new Date()
 let page=0
 const days=Object.keys(data.log).sort()
 const toggles=[...document.querySelectorAll<HTMLButtonElement>('.layers button')]
 const active=()=>toggles.map(t=>t.ariaPressed==='true')
 period.selectedIndex=days.length&&days[0]<day(offset(now,-13))?3:1
 function render(){
   const {n,months}=ranges[period.selectedIndex]
   const years=period.selectedIndex===5
   const list=years?Array.from({length:n},(_,i)=>{
     const y=now.getFullYear()+i+1-n*(page+1)
     return {date:new Date(y,0,1),...totals(data.log,y+'-01-01',y+'-12-31')}
   }):series(data.log,now,n,months,page)
   const visible=active()
   const fmt=(d:Date,axis=false)=>years?String(d.getFullYear()):d.toLocaleDateString('en-US',months?
     {month:'short',year:axis?'2-digit':'numeric'}:{month:'short',day:'numeric',year:axis?undefined:'numeric'})
   const first=list[0].date,last=list[n-1].date
   $('#windowLabel').textContent=fmt(first,!months&&first.getFullYear()===last.getFullYear())+' – '+fmt(last)
   $<HTMLButtonElement>('#past').disabled=!days.length||day(first)<=days[0]
   $<HTMLButtonElement>('#future').disabled=!page
   const area=$('#chartArea')
   const read=$('#reading')
   read.replaceChildren()
   const longest=Math.max(...list.map(d=>d.time))
   const ticks=[1,5,15,30,60,300,900,1800,3600,7200,14400,28800]
   const tick=ticks.find(seconds=>4000*seconds>=longest)??Math.ceil(longest/14400000)*3600
   const maximum=[tick*4000,
     Math.max(100,Math.ceil(Math.max(...list.map(d=>d.wpm||0))/20)*20),100,100]
   const scale=(j:number)=>[4,3,2,1,0].map(step=>{
     const v=step*maximum[j]/4
     return `<span>${j===0?duration(v).replace(/ 00[ms]$/,''):v+(j===2?'%':'')}</span>`
   }).join('')
   const step=1000/n
   const x=(i:number)=>step*(i+.5)
   const y=(v:number,j:number)=>240-240*v/maximum[j]
   const bars=visible[0]?list.map((d,i)=>{
     const h=d.time?Math.max(2,240-y(d.time,0)):0
     return `<rect x="${x(i)-step*.32}" y="${240-h}" width="${step*.64}" height="${h}" rx="4" fill="${ink[0]}" opacity=".87"/>`
   }).join(''):''
   const lines=fields.map((key,j)=>{
     if(!j||!visible[j])return ''
     let path='',dots='',command='M'
     list.forEach((d,i)=>{
       const v=d[key]
       if(v===null){command='M';return}
       path+=command+x(i)+' '+y(v,j)
       command='L'
       dots+=`<circle cx="${x(i)}" cy="${y(v,j)}" r="4.5"/>`
     })
     return `<g fill="${ink[j]}"><path d="${path}" fill="none" stroke="${ink[j]}" stroke-linejoin="round" stroke-width="3" vector-effect="non-scaling-stroke"/>${dots}</g>`
   }).join('')
   const label=(i:number)=>{
     const d=list[i]
     return [duration(d.time),value(d.wpm,' WPM'),value(d.accuracy,'%'),value(d.coverage,'%')]
   }
   area.innerHTML=`<div class="plotScroll"><div class="plot" style="min-width:${n*34+100}px">
    <div class="yTime">${visible[0]?scale(0):''}</div>
    <div class="yRate">${visible[1]?`<div style="color:${ink[1]}">${scale(1)}</div>`:''}
    ${visible[2]||visible[3]?`<div>${scale(2)}</div>`:''}</div>
    <div class="plotGrid"><svg viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
    ${bars}${lines}</svg>
    ${list.map((d,i)=>`<button aria-label="${fmt(d.date)} · ${label(i).map((v,j)=>visible[j]?metrics[j]+' '+v:'').filter(Boolean).join(', ')}"><span>${fmt(d.date,true)}</span></button>`).join('')}
    </div></div></div>
    ${longest?'':`<div class="noTrend">${days.length?'No practice in this period.':'Your first session will start this chart.'}${link('test','Take a typing test →')}</div>`}`
   const buttons=[...area.querySelectorAll('button')]
   if(!longest){
     buttons.forEach(b=>b.disabled=true)
     $('.plotScroll').scrollLeft=$('.plotScroll').scrollWidth
     return
   }
   const set=(i:number)=>{
     buttons.forEach((b,j)=>b.classList.toggle('current',i===j))
     read.innerHTML=`<b>${fmt(list[i].date)}</b>`+label(i).map((v,j)=>visible[j]?`<span style="--swatch:${ink[j]}">${metrics[j]} <b>${v}</b></span>`:'').join('')
   }
   buttons.forEach((b,i)=>{
     b.onpointerenter=b.onfocus=b.onclick=()=>set(i)
     b.onkeydown=e=>{
       if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
         e.preventDefault()
         buttons[i+(e.key==='ArrowLeft'?-1:1)]?.focus()
       }
     }
   })
   const lastActive=list.map(d=>!!d.time).lastIndexOf(true)
   set(lastActive)
   $('.plotScroll').scrollLeft=buttons[lastActive].offsetLeft-area.clientWidth/2
 }
 toggles.forEach(t=>t.onclick=()=>{
   t.ariaPressed=String(t.ariaPressed!=='true')
   toggles.forEach(b=>b.disabled=b.ariaPressed==='true'&&active().filter(Boolean).length===1)
   render()
 })
 $('#past').onclick=()=>{page++;render()}
 $('#future').onclick=()=>{page--;render()}
 period.onchange=()=>{page=0;render()}
 render()
}
