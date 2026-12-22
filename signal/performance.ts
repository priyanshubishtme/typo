// The caption clock works with mute and browsers that don't send speech boundaries.
export type Mood='alarm'|'doubt'|'resolve'|'regret'|'warm'|'relief'
const beats:Mood[][]=[
 ['alarm','alarm','resolve','doubt'],
 ['doubt','warm','resolve'],
 ['regret','warm','warm'],
 ['doubt','alarm','resolve'],
 ['regret','resolve','doubt'],
 ['alarm','resolve','relief'],
 ['regret','relief'],
 ['regret','resolve','warm','relief']
]
export const moodAt=(chapter:number,line:number):Mood=>beats[chapter]?.[line]??(['doubt','alarm','resolve','warm','regret','resolve','alarm','relief'] as Mood[])[line%8]
// Brow slope, eye openness, mouth curvature, head tilt, forward lean.
export const poses:Record<Mood,number[]>={
 alarm:[-.39,1.13,-.017,-.07,.09],
 doubt:[.09,.83,-.008,.15,-.06],
 resolve:[.31,.89,.002,-.03,.13],
 regret:[-.33,.78,-.022,.09,.18],
 warm:[-.06,.93,.034,-.14,-.03],
 relief:[-.18,.96,.026,.07,-.09]
}
export const clamp=(v:number)=>Math.min(1,Math.max(0,v))
export const smooth=(v:number)=>clamp(v)**2*(3-2*clamp(v))
export const pulse=(t:number,start:number,rise:number,fall:number)=>
 smooth((t-start)/rise)*(1-smooth((t-start-rise)/fall))

// Mouth opening and width. Close lips on bilabials and hold at punctuation.
function vowel(ch:string){
 if(!ch||/[mbp.,!?:;\s]/i.test(ch))return [0,1]
 if(/[ouwq]/i.test(ch))return [.72,.64]
 if(/[eiys]/i.test(ch))return [.43,1.21]
 if(/[ah]/i.test(ch))return [1,1]
 return [.28,.96]
}
export class Delivery{
 private text=''
 private start=0
 private index=0
 private limit=0
 private done=true
 begin(text:string,now:number){
   this.text=text
   this.start=now
   this.index=0
   this.limit=text.length
   this.done=false
 }
 word(index:number,now:number){
   if(this.done||index<0||index>=this.text.length)return
   this.start=now
   this.index=index
   const end=this.text.indexOf(' ',index)
   this.limit=end<0?this.text.length:end
 }
 end(){this.done=true}
 sample(now:number){
   if(this.done)return [0,1]
   const position=this.index+Math.max(0,now-this.start)/68
   const i=Math.floor(position)
   if(i>=this.limit)return [0,1]
   const a=vowel(this.text[i]),b=vowel(i+1<this.limit?this.text[i+1]:'')
   const k=smooth(position-i)
   return [a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1])]
 }
}
export const delivery=new Delivery()
