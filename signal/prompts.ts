import {type PickItem} from './catalog'
import {stamp} from './captions'

// Original timed practice. Use a new order per selection, keeping the same text on replay.
const music=[
 'A red light blinks in the booth','The band is tuning up','Tap a steady beat','Feel the low notes','A drum cuts through the air',
 'The crowd takes a breath','The bass shakes the floor','Lights sweep over the balcony','Turn the dial slowly','Bring the vocals forward',
 'The stage fills with gold','A guitar rings out','Keep the rhythm even','Hands clap in time','The singer steps closer',
 'Someone lifts a phone','A record spins at midnight','Close your eyes for a bar','Follow the melody','Hear the echo fade',
 'A quiet chord returns','Four beats to the next verse','Loop the bridge once more','Leave space for the drums','A new voice joins in',
 'Two notes rise together','Watch the drummer count','The keys carry the tune','The lights slowly dim','Listen for the chorus']
export function practice(item:PickItem,duration:number){
 const pool=music
 const start=[item.title,item.artist].map(s=>s.replace(/’/g,"'"))
 const lines:string[]=[]
 let seed=Array.from(item.id).reduce((n,s)=>n+s.charCodeAt(0),0)
 let t=0
 while(t<duration&&lines.length<2500){
   seed=seed*16807%2147483647
   const n=lines.length%(pool.length+start.length)
   const text=start[n]||pool[(seed+n)%pool.length]
   if(!start[n]&&lines.at(-1)?.endsWith(text))continue
   lines.push('['+stamp(t)+'] '+text)
   t+=Math.max(5,Math.ceil(text.length/4))
 }
 return lines.join('\n')
}
