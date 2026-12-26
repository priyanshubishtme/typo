import {lrc,type Cue} from './captions'
export async function transcribe(file:File,signal:AbortSignal,status:(s:string)=>void,language="en"){
 if(file.size>180*1024*1024)throw Error('Use a shorter clip under 180 MiB or add a caption file.')
 status('Decoding the audio track…')
 const ctx=new OfflineAudioContext(1,1,16000)
 const decoded=await ctx.decodeAudioData(await file.arrayBuffer())
 signal.throwIfAborted()
 if(decoded.duration>600)throw Error('Use at most ten minutes of audio.')
 const mono=new Float32Array(decoded.length)
 for(let ch=0;ch<decoded.numberOfChannels;ch++){
   const samples=decoded.getChannelData(ch)
   for(let i=0;i<mono.length;i++)mono[i]+=samples[i]/decoded.numberOfChannels
 }
 let peak=0
 for(const sample of mono)peak=Math.max(peak,Math.abs(sample))
 if(peak<.0001)throw Error('No audible signal. Check the track or import timed captions.')
 if(peak<.25){
   const gain=Math.min(12,.75/peak)
   for(let i=0;i<mono.length;i++)mono[i]*=gain
 }
 status('Loading speech recognition…')
 return new Promise<string>((resolve,reject)=>{
   const worker=new Worker(new URL('./transcribe.mjs',document.baseURI),{type:'module'})
   const close=()=>{worker.terminate();signal.removeEventListener('abort',cancel)}
   const cancel=()=>{close();reject(new Error('Cancelled'))}
   signal.addEventListener('abort',cancel,{once:true})
   worker.onerror=()=>{close();reject(new Error('Speech worker unavailable.'))}
   worker.onmessage=({data})=>{
     if(data.status){status(data.status);return}
     close()
     if(data.error||!data.chunks?.length){reject(new Error(data.error||'No speech found.'));return}
     const lines:Cue[]=[]
     for(const part of data.chunks){
       const start=part.timestamp?.[0],word=part.text.trim().normalize('NFC')
       if(!Number.isFinite(start)||!word)continue
       const last=lines.at(-1)
       if(!last||language!=='en'||start-last.start>3.6||last.text.length+word.length>34||start-last.end>.85){
         lines.push({start,end:part.timestamp[1]??start,text:word})
       }else{
         last.text+=' '+word
         last.end=part.timestamp[1]??start
       }
     }
     if(lines.length)resolve(lrc(lines))
     else reject(new Error('No words detected.'))
   }
   worker.postMessage({audio:mono,language},[mono.buffer])
 })
}
