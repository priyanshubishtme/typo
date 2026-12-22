export type Cue={start:number,end:number,text:string,words?:number[]}
function time(value:string){
 return value.replace(',','.').split(':').reduce((sec,v)=>sec*60+Number(v),0)
}
export function captions(input:string,duration:number):Cue[]{
 const rows=input.replace(/^\ufeff/,'').replace(/\r/g,'').trim().split('\n')
 const cues:Cue[]=[]
 for(let i=0;i<rows.length;i++){
   const line=rows[i].trim()
   const span=line.match(/^([\d:.,]+)\s*-->\s*([\d:.,]+)/)
   if(span){
     const parts=[]
     while(rows[i+1]?.trim()&&!rows[i+1].includes('-->'))parts.push(rows[++i])
     cues.push({start:time(span[1]),end:time(span[2]),text:parts.join(' ')})
   }else{
     const tags=[...line.matchAll(/\[(\d+:\d+(?:\.\d+)?)\]/g)]
     for(const t of tags)cues.push({start:time(t[1]),end:Infinity,text:line.slice(tags.at(-1)!.index!+tags.at(-1)![0].length)})
   }
 }
 if(!cues.length&&Number.isFinite(duration)&&duration>0){
   const lines=rows.map(s=>s.trim()).filter(Boolean)
   lines.forEach((text,i)=>cues.push({start:i*duration/lines.length,end:Infinity,text}))
 }
 const cleaned=cues.map(c=>({...c,text:c.text.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()}))
   .filter(c=>c.text&&Number.isFinite(c.start)&&c.start>=0&&c.end>c.start&&(!duration||c.start<duration))
   .sort((a,b)=>a.start-b.start)
 return cleaned.map((c,i)=>({...c,end:Math.min(c.end,cleaned[i+1]?.start??Infinity,duration||Infinity,c.start+60)}))
   .filter(c=>c.end>c.start)
}
export const stamp=(n:number)=>{
 const cs=Math.round(n*100)
 return String(Math.floor(cs/6000)).padStart(2,'0')+':'+(cs%6000/100).toFixed(2).padStart(5,'0')
}
export const lrc=(cues:Cue[])=>cues.map(c=>'['+stamp(c.start)+'] '+c.text).join('\n')
export function targetAt(cues:Cue[],time:number){
 let lo=0,hi=cues.length
 while(lo<hi){
   const mid=(lo+hi)>>1
   if(cues[mid].start<=time)lo=mid+1
   else hi=mid
 }
 return lo&&time<cues[lo-1].end?lo-1:-1
}
export function lineScore(text:string,typed:string){
 let hits=0
 for(let i=0;i<typed.length;i++)if(text[i]===typed[i])hits++
 return hits
}
