export const rows = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./", " "]
const shifted = '~!@#$%^&*()_+{}|:"<>?'
const plain = "`1234567890-=[]\\;',./"
export function base(key:string){
  return plain[shifted.indexOf(key)] ?? key.toLowerCase()
}
export const fingers = ['Left pinky','Left ring','Left middle','Left index','Thumbs','Right index','Right middle','Right ring','Right pinky']
export function finger(key:string){
  const c=base(key)
  const id=["`1qaz","2wsx","3edc","45rtfgvb"," ","67yuhjnm","8ik,","9ol."].findIndex(s=>s.includes(c))
  return id<0?8:id
}
export type Stats=Record<string,{hits:number,errors:number,pairs:Record<string,[number,number]>}>
export function combine(to:Stats,from:Stats){
  for(const [key,s] of Object.entries(from)){
    const total=to[key]??={hits:0,errors:0,pairs:{}}
    total.hits+=s.hits
    total.errors+=s.errors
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
  hits=0
  errors=0
  stats:Stats={}
  started:number|null=null
  bins:number[]=[]
  last=-1
  target:string
  constructor(text:string){this.target=text}
  key(k:string,t:number,strict=false){
    if(k==='Backspace'){
      this.input=this.input.slice(0,-1)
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
    if(k!==want){
      this.errors++
      s.errors++
      this.last=-1
      if(!strict)this.input+=k
      return false
    }
    const before=this.input.at(-1)
    if(before && this.last>=0 && t>this.last && t-this.last<=2000){
      const pair=s.pairs[base(before)]??=[0,0]
      pair[0]+=t-this.last
      pair[1]++
    }
    this.last=t
    this.input+=k
    return true
  }
  // A timed-out chance in a game counts like a wrong key, without adding text.
  miss(t:number){
    const want=this.target[this.input.length]
    if(!want)return false
    this.started??=t
    const bucket=Math.floor((t-this.started)/1000)
    this.bins[bucket]=(this.bins[bucket]||0)+1
    this.hits++
    this.errors++
    const s=this.stats[base(want)]??={hits:0,errors:0,pairs:{}}
    s.hits++
    s.errors++
    this.last=-1
    return false
  }
  result(ms:number){
    let correct=0,earned=0,word=0,clean=true
    for(let i=0;i<this.input.length;i++){
      const ok=this.input[i]===this.target[i]
      if(ok)correct++
      if(this.target[i]===' '){
        if(clean && ok)earned+=word+1
        word=0
        clean=true
      }else{
        clean &&= ok
        word++
      }
    }
    if(clean && (!this.target[this.input.length]||this.target[this.input.length]===' '))earned+=word
    const series=Array.from({length:Math.ceil(ms/1000)},(_,i)=>(this.bins[i]||0)*12)
    const samples=series.slice(0,Math.floor(ms/1000))
    const mean=samples.reduce((s,n)=>s+n,0)/samples.length
    const c=mean?Math.sqrt(samples.reduce((s,n)=>s+(n-mean)**2,0)/samples.length)/mean:0
    const rate=(n:number)=>ms>0?12000*n/ms:0
    return {correct,incorrect:this.input.length-correct,errors:this.errors,ms,series,
      accuracy:this.hits?100*(this.hits-this.errors)/this.hits:100,
      consistency:100*(1-Math.tanh(c+c**3/3+c**5/5)),wpm:rate(earned),raw:rate(this.hits)}
  }
}
export type Result=ReturnType<Run['result']>
