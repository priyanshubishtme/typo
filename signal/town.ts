import {canDive,canInvestigate,data,main,pad} from './state'
import {drift} from './drift'
import {episodes} from './after'
import './voyage.css'

export function acts(active:number){
 const sections=[
   ['map','Island','Star Rescue',data.chapter,7,true],
   ['map/harbour','Harbour','Undertow',data.extra.undertow||0,7,canDive()],
   ['map/midnight','Old town','After Hours',data.afterHours,6,canInvestigate()]
 ] as const
 return `<div class="chapterTitle"><small>STORIES · ${data.chapter+(data.extra.undertow||0)+data.afterHours} / 20</small>
 <h2>${sections[active][2]}</h2></div>
 <nav class="actTabs" aria-label="Story locations">${sections.map(([route,area,title,n,total,open],i)=>{
   const inside=`<small>${area} <b>${i===0?'01–07':i===1?'08–14':'15–20'}</b></small><strong>${title}</strong><span>${open?n+' / '+total+' complete':'Finish '+sections[i-1][2]}</span>`
   return open?`<a href="#${route}" ${i===active?'aria-current="page"':''}>${inside}</a>`:`<div aria-disabled="true">${inside}</div>`
 }).join('')}</nav>`
}

// The skyline and illuminated route share the same coordinate system as the pins.
function waterfront(midnight:boolean,points:number[][]){
 const towers=Array.from({length:32},(_,i)=>{
   const h=20+(i*67%102),x=i*25
   return `<g transform="translate(${x} ${220-h})"><rect width="29" height="${h}" fill="${i%2?'#342c54':'#46345a'}"/>
    ${Array.from({length:Math.floor(h/14)},(_,j)=>`<path d="M5 ${j*14+7}h5m6 0h5" stroke="${(j+i)%3?'#ffbd7980':'#c5aff872'}" stroke-width="5"/>`).join('')}</g>`
 }).join('')
 const houses=points.map(([x,y],i)=>midnight?`<g transform="translate(${x},${y+24})">
 <path d="M-45 -9h90v68h-90z" fill="#272540" stroke="#15162e" stroke-width="6"/>
 <path d="M-40 46V15h80v31z" fill="${i%2?'#ea9783':'#a8d7e9'}"/>
 <path d="M-14 14v33M14 14v33M-43 32H43" stroke="#423559" stroke-width="4"/>
 <path d="M-42 -8H42L51 12H-51Z" fill="#dc536b"/>
 <path d="M-33 -8l-7 20M-13 -8l-3 20M13 -8l3 20M33 -8l7 20" stroke="#ffd9ad" stroke-width="9"/>
 <path d="M-52 59H52" stroke="#947091" stroke-width="6"/>
 </g>`:`<g transform="translate(${x},${y+26})">
 <path d="M-45 30h90v17h-90z" fill="#1b162d"/><path d="M-35 29v64m70 0V29" stroke="#171631" stroke-width="7"/>
 <rect x="-32" y="-7" width="64" height="40" fill="${i%2?'#994e5e':'#575276'}"/>
 <path d="M-39 0L0 -23L39 0" fill="#272341"/><path d="M-39 0L0 -23L39 0" fill="none" stroke="#e9816e" stroke-width="5"/>
 <path d="M-24 14h10m9 0H5m9 0h10" stroke="#ffcf88" stroke-width="12"/>
 <path d="M-17 61H17m-27 10h36m-40 11h12" stroke="#ffc77575" stroke-width="3"/></g>`).join('')
 return `<svg viewBox="0 0 800 430" aria-hidden="true"><defs><linearGradient id="evening" x2="0" y2="1">
 <stop stop-color="#121632"/><stop offset=".52" stop-color="${midnight?'#923f76':'#f28067'}"/><stop offset=".53" stop-color="#2a475e"/><stop offset="1" stop-color="#141b32"/></linearGradient></defs>
 <rect width="800" height="430" fill="url(#evening)"/><circle cx="645" cy="91" r="59" fill="#ffdea3"/>
 ${Array.from({length:40},(_,i)=>`<circle cx="${i*293%800}" cy="${i*47%110}" r="1.8" fill="#ffefda"/>`).join('')}
 ${towers}<path d="M0 220H800" stroke="#131529" stroke-width="22"/>
 ${Array.from({length:60},(_,i)=>`<path d="M${i*137%800} ${240+i*37%180}h${i%5*8+8}" stroke="#c4e9ff44" stroke-width="2"/>`).join('')}
 ${midnight?`<circle cx="623" cy="72" r="52" fill="#352447"/>
 <path d="M0 220H800V430H0Z" fill="#33263f"/>
 <path d="M0 352Q400 288 800 345" stroke="#16162d" stroke-width="90" fill="none"/>
 <path d="M0 352Q400 288 800 345" stroke="#f4be89" stroke-width="4" stroke-dasharray="20 12" fill="none"/>
 ${[133,270,396,532,667].map(x=>`<g transform="translate(${x} 300)">
 <path d="M0 0v-104" stroke="#141529" stroke-width="7"/><circle cy="-105" r="22" fill="#ffac7a22"/>
 <circle cy="-105" r="9" fill="#ffe096"/></g>`).join('')}`:''}
 <polyline points="${points.map(p=>p.join(',')).join(' ')}" stroke="#ffe7ac" stroke-width="4" stroke-dasharray="9 8" fill="none"/>
 ${houses}</svg>`
}
export function town(last:boolean){
 const series=last?episodes:drift
 const done=last?data.afterHours:data.extra.undertow||0
 const focus=Math.min(series.length-1,done)
 const offset=last?15:8
 const points=last?[[73,225],[202,133],[331,242],[467,167],[596,275],[724,189]]:
 [[65,254],[174,161],[288,216],[400,303],[513,212],[620,127],[736,226]]
 const item=(i:number,pin:boolean)=>{
   const label=pad(offset+i)+' · '+series[i].name
   const title=pin?pad(offset+i):label+(i<done?' ✓':'')
   const props=pin?`style="left:${points[i][0]/8}%;top:${points[i][1]/4.3}%"`:''
   return i<=done?`<a ${props} class="${i===focus?'here':''}" aria-label="${label}" href="#${last?'after':'undertow'}/${i+1}">${title}</a>`:`<span ${props} aria-disabled="true">${title}${pin?'':' · Locked'}</span>`
 }
 main.innerHTML=`${acts(last?2:1)}
 <section class="town"><div class="waterfront">${waterfront(last,points)}${series.map((_,i)=>item(i,true)).join('')}</div>
 <div class="townList"><small>${series[focus].place} · ${done===series.length?'Complete':'Next mission'}</small>
 <h3>${series[focus].name}</h3><p>${series[focus].objective}</p>
 ${series.map((_,i)=>item(i,false)).join('')}</div></section>`
}
