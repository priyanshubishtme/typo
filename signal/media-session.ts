import {validMedia} from './records'
import {storage} from './vault'
import {type Cue,lineScore,stamp} from './captions'

// Credit complete correct words and their spaces, including words after a typo.
function earned(text:string,input:string){
 let offset=0,credit=0
 for(const word of text.split(' ')){
   const end=offset+word.length
   if(end>input.length)break
   if(input.slice(offset,end)===word){
     if(end===text.length)credit+=word.length
     else if(input[end]===' ')credit+=word.length+1
   }
   offset=end+1
 }
 return credit
}
export class MediaSession {
 cues:Cue[]
 answers:string[]
 hits=0
 errors=0
 complete=0
 credited=0
 matched=0
 total:number
 elapsed=0
 running:number|null=null
 draft=''
 draftTime=0
 dictation:string[]=[]
 constructor(cues:Cue[]){
   this.cues=cues
   this.answers=cues.map(()=>'')
   this.total=cues.reduce((n,c)=>n+c.text.length,0)
 }
 get graded(){return this.cues.length>0}
 time(now=performance.now()){return this.elapsed+(this.running===null?0:now-this.running)}
 pause(now=performance.now()){this.elapsed=this.time(now);this.running=null}
 resume(now=performance.now()){if(this.hits&&this.running===null)this.running=now}
 update(i:number,next:string){
   const text=this.cues[i].text,old=this.answers[i]
   this.complete+=Number(next===text)-Number(old===text)
   this.credited+=earned(text,next)-earned(text,old)
   this.matched+=lineScore(text,next)-lineScore(text,old)
   this.answers[i]=next
 }
 key(i:number,key:string,position:number,now=performance.now()){
   if(!this.graded){
     if(key==='Enter'){this.commit();return}
     if(key==='Backspace'){this.draft=this.draft.slice(0,-1);return}
     if(!this.draft)this.draftTime=position
     this.draft+=key
     if(this.draft.length>=70)this.commit()
   }else{
     const cue=this.cues[i]
     if(!cue)return
     const typed=this.answers[i]
     if(key==='Backspace'){this.update(i,typed.slice(0,-1));return}
     if(typed.length>=cue.text.length||key==='Enter')return
     if(key!==cue.text[typed.length])this.errors++
     this.update(i,typed+key)
   }
   this.hits++
   this.resume(now)
 }
 commit(){
   if(this.draft.trim())this.dictation.push('['+stamp(this.draftTime)+'] '+this.draft.trim())
   this.draft=''
 }
 report(now=performance.now()){
   const ms=this.time(now),speed=(count:number)=>Math.round(12000*count/Math.max(1000,ms))
   return {ms,raw:speed(this.hits),hits:this.hits,wpm:this.graded?speed(this.credited):null,
     accuracy:this.graded&&this.hits?Math.round((this.hits-this.errors)*1000/this.hits)/10:null,
     errors:this.graded?this.errors:null,matched:this.matched,total:this.total,complete:this.complete,lines:this.cues.length}
 }
}
export type MediaSummary=ReturnType<MediaSession['report']>&{date:number,name:string,run:string}
export function historyKey(){return 'typo.media.1.'+location.pathname}
export function recent():MediaSummary[]{
 try{
   const list=JSON.parse(storage.getItem(historyKey())||'[]')
   return Array.isArray(list)?list.filter(validMedia).slice(0,30):[]
 }catch{return []}
}
export function saveRound(s:MediaSession,name:string,run:string){
 if(!s.hits)return true
 const summary={date:Date.now(),name,run,...s.report()}
 try{
   storage.setItem(historyKey(),JSON.stringify([summary,...recent().filter(x=>x.run!==run)].slice(0,30)))
   return true
 }catch{return false}
}
