import {analyze,type Stats} from '../engine'
const clouds=[
 'star glow wave moon home sky dusk camp far path dawn rain boat bay cold glow air deep land rise sea light dark dust safe land clear',
 'north glass stars echo quick storm quiet night flash lamp blaze river heart south watch fires beach steam flare chart',
 'oxygen gravity orbit comet prism eclipse signal plasma magnet launch capsule pilot photon meteor rescue horizon impact'
]
const city=[
 'run fly go zip turn left ride fast stop here turn join rush pass skip road one way city bus',
 'take the bridge down the lane cross the tracks just before dawn catch the next express east past the blue gate',
 'transfer junction station platform midnight passenger terminal reroute boulevard schedule downtown departure'
]
const airways=[
 'rio lima oslo goa kyoto delhi rome agra pune doha muscat jaipur',
 'newark denver patna berlin london kochi tokyo dubai arusha mumbai',
 'chennai queensland glasgow nairobi singapore boston sydney seattle'
]
const campLines=[
 'the wind blows over our camp and we keep the fire alive until dawn',
 'after the rain we found a dry place under the old bridge to spend the night',
 'a silver line of smoke rose above the lake and the birds began to call',
 'wait at the edge of the trees while i bring the water and a light',
 'the path north follows a quiet stream between two hills of red stone',
 'behind the tent a fox watched the last few sparks fly into the dark',
 'a cloud passed over the moon and for a minute we could see the entire galaxy',
 'every log we carried up the trail gave the radio another hour of life'
]
const pick=(s:string)=>s[Math.floor(Math.random()*s.length)]
export function goalFor(i:number,level:number,seconds:number){
 const pace=[10,16,10,8,7,6,10,11,12][i]+(level-1)*[2,4,2,2,2,2,2,2,2][i]
 const quota=Math.ceil(pace*seconds/12)
 const accuracy=[95,88,90,90,88,88,90,91,90][i]+Math.floor((level-1)/3)*2
 return {pace,quota,accuracy,required:i===6?Math.ceil(quota/10):0}
}
export function challenge(i:number,level:number,seconds:number,stats:Stats){
 const {weak,pairs}=analyze(stats)
 const target=weak.filter(k=>k!==' ').slice(0,6).join('')||'fjdk'
 const slow=pairs.filter(p=>/^[a-z]{2}$/.test(p.key)&&[...p.key].some(k=>target.includes(k))).slice(0,4)
 const digits='0123456789'
 const bank=(i===1?city:clouds).slice(0,Math.ceil(level/3)).join(' ').split(' ')
 const destinations=airways.map(list=>list.split(' '))
 const chunks:string[]=[]
 let size=0
 // Reserve enough targets for an uninterrupted 300+ WPM run.
 while(size<seconds*30){
   const n=chunks.length
   const tier=Math.min(2,Math.floor((level-1)/3)+Math.floor(size/500))
   let s=''
   if(i>=7){
     const lists=i===7?['reef pool shell eel deep still','bubble current ripple lagoon pebble','pressure ballast compass jellyfish']:
       ['seed weed feed moon soon bloom','growing glowing sowing flowing','pollination rotation migration creation']
     const choices=lists[tier].split(' ')
     s=choices[Math.floor(Math.random()*choices.length)]
     if(s===chunks.at(-1))continue
   }else if(i<2){
     s=bank[Math.floor(Math.random()*bank.length)]
     if(n&&chunks.at(-1)===s)continue
     if(tier>0&&n%4===0)s=s[0].toUpperCase()+s.slice(1)
     if(tier===2&&n%3===0)s+=pick('.,!')
   }else if(i===2){
     s=campLines[Math.floor(Math.random()*campLines.length)]
     if(tier)s=s[0].toUpperCase()+s.slice(1)+'.'
     if(n&&chunks.at(-1)===s)continue
   }else if(i===3){
     const pair=slow.length?slow[Math.floor(n/2)%slow.length].key:undefined
     s=n%2&&pair?pair:target[n%target.length]+pick('aeiou')+pick(target)
     if(tier)s+=pick(target)
   }else if(i===4){
     const a=pick(digits)+pick(digits),b=pick(digits)
     s=a+pick(tier?'.,:/-':'.:')+b+(tier?pick(digits):'')+(tier>1?pick('%!?'):'')
   }else if(i===6){
     const codes=destinations[tier]
     const port=codes[Math.floor(Math.random()*codes.length)]
     s=port[0].toUpperCase()+port.slice(1)
     if(tier>0&&n%3===2)s+='-'+pick(digits)+(tier===2?pick(digits):'')
     if(chunks.at(-1)===s)continue
   }else s=pick(['.,;/[]1234567890','{}()!?<>:+_','~^$%#@&*|'][tier])
   chunks.push(s)
   size+=s.length
 }
 return {text:chunks.join(i===5?'':' '),...goalFor(i,level,seconds)}
}
