export const rows = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./", " "]
const shifted = '~!@#$%^&*()_+{}|:"<>?'
const plain = "`1234567890-=[]\\;',./"
export function shiftKey(key:string){
  return shifted[plain.indexOf(key)]??key.toUpperCase()
}
export function base(key:string){
  return plain[shifted.indexOf(key)] ?? key.toLowerCase()
}
export const fingers = ['Left pinky','Left ring','Left middle','Left index','Thumbs','Right index','Right middle','Right ring','Right pinky']
export function finger(key:string){
  const c=base(key)
  const id=["`1qaz","2wsx","3edc","45rtfgvb"," ","67yuhjnm","8ik,","9ol."].findIndex(s=>s.includes(c))
  return id<0?8:id
}
export type Stats=Record<string,{hits:number,errors:number,attempts?:Record<string,[number,number]>,pairs:Record<string,[number,number]>}>
export function combine(to:Stats,from:Stats){
  for(const [key,s] of Object.entries(from)){
    const total=to[key]??={hits:0,errors:0,pairs:{}}
    total.hits+=s.hits
    total.errors+=s.errors
    for(const [before,[hits,errors]] of Object.entries(s.attempts||{})){
      const pair=(total.attempts??={})[before]??=[0,0]
      pair[0]+=hits;pair[1]+=errors
    }
    for(const [before,[ms,n]] of Object.entries(s.pairs)){
      const pair=total.pairs[before]??=[0,0]
      pair[0]+=ms
      pair[1]+=n
    }
  }
}
export function weakKeys(stats:Stats){
 return Object.keys(stats).filter(k=>stats[k].errors).sort((a,b)=>
    stats[b].errors/stats[b].hits-stats[a].errors/stats[a].hits)
}
export function analyze(stats:Stats){
  const speed=fingers.map(name=>({name,ms:0,count:0}))
  const pairs=[]
  for(const [key,s] of Object.entries(stats)){
    for(const [prev,[ms,n]] of Object.entries(s.pairs)){
      const f=speed[finger(key)]
      f.ms+=ms
      f.count+=n
      pairs.push({key:prev+key,time:Math.round(ms/n),n})
    }
  }
  const weak=weakKeys(stats)
  return {weak,pairs:pairs.sort((a,b)=>b.time-a.time),speed:speed.filter(f=>f.count)
    .map(f=>({...f,time:Math.round(f.ms/f.count)})).sort((a,b)=>a.time-b.time)}
}
export class Run {
  input=''
  missed=new Set<number>()
  repaired=new Set<number>()
  hits=0
  errors=0
  stats:Stats={}
  started:number|null=null
  bins:number[]=[]
  errorBins:number[]=[]
  private credits:number[]=[]
  private scored(){
    const {word,earned,clean}=this.prefix[this.input.length]
    return earned+(clean&&(!this.target[this.input.length]||this.target[this.input.length]===' ')?word:0)
  }
  // Prefix snapshots let corrections rewind the accepted text in constant time.
  private prefix=[{correct:0,earned:0,word:0,clean:true}]
  private push(k:string,ok:boolean){
    const i=this.input.length
    const prev=this.prefix[i]
    const space=this.target[i]===' '
    this.prefix[i+1]={
      correct:prev.correct+Number(ok),
      earned:prev.earned+(space&&prev.clean&&ok?prev.word+1:0),
      word:space?0:prev.word+1,
      clean:space||prev.clean&&ok
    }
    this.input+=k
  }
  last=-1
  target:string
  constructor(text:string){this.target=text}
  key(k:string,t:number,strict=false){
    if(k==='Backspace'){
      this.repaired.delete(this.input.length-1)
      this.input=this.input.slice(0,-1)
      if(this.started!==null)this.credits[Math.floor((t-this.started)/1000)]=this.scored()
      this.last=-1
      return false
    }
    const want=this.target[this.input.length]
    if(!want||k.length!==1)return false
    this.started??=t
    const bucket=Math.floor((t-this.started)/1000)
    this.bins[bucket]=(this.bins[bucket]||0)+1
    this.hits++
    const s=this.stats[base(want)]??={hits:0,errors:0,pairs:{}}
    s.hits++
    const prior=this.input.at(-1)
    if(prior&&this.last>=0){
      const entry:Stats[string]=s
      const attempts=(entry.attempts??={})[base(prior)]??=[0,0]
      attempts[0]++
      if(k!==want)attempts[1]++
    }
    if(k!==want){
      this.missed.add(this.input.length)
      this.errors++
      s.errors++
      this.last=-1
      this.errorBins[bucket]=(this.errorBins[bucket]||0)+1
      if(!strict)this.push(k,false)
      this.credits[bucket]=this.scored()
      return false
    }
    const before=this.input.at(-1)
    if(before && this.last>=0 && t>this.last && t-this.last<=2000){
      const pair=s.pairs[base(before)]??=[0,0]
      pair[0]+=t-this.last
      pair[1]++
    }
    this.last=t
    if(this.missed.has(this.input.length))this.repaired.add(this.input.length)
    this.push(k,true)
    this.credits[bucket]=this.scored()
    return true
  }
  live(ms:number){
    return {wpm:ms?12000*this.scored()/ms:0,accuracy:this.hits?100*(this.hits-this.errors)/this.hits:100}
  }
  result(ms:number){
    const {correct}=this.prefix[this.input.length]
    const earned=this.scored()
    const series=Array.from({length:Math.ceil(ms/1000)},(_,i)=>(this.bins[i]||0)*12)
    const samples=series.slice(0,Math.floor(ms/1000))
    const mean=samples.reduce((s,n)=>s+n,0)/samples.length
    const c=mean?Math.sqrt(samples.reduce((s,n)=>s+(n-mean)**2,0)/samples.length)/mean:0
    const rate=(n:number)=>ms>0?12000*n/ms:0
    const mistakes=Object.keys(this.errorBins).map(i=>[+i,this.errorBins[+i]])
    let amount=0
    const pace=series.map((_,i)=>{
      amount=this.credits[i]??amount
      return Math.round(12*amount/Math.max(.001,Math.min(i+1,ms/1000)))
    })
    return {pace,mistakes,corrections:this.repaired.size,correct,incorrect:this.input.length-correct,errors:this.errors,ms,series,
      accuracy:this.hits?100*(this.hits-this.errors)/this.hits:100,
      consistency:100*(1-Math.tanh(c+c**3/3+c**5/5)),wpm:rate(earned),raw:rate(this.hits)}
  }
}
export type Result=ReturnType<Run['result']>
