// Original eight-bar practice loop. Write mono PCM directly to keep the sample offline.
export function demo(){
 const hz=16000,count=hz*24
 const buf=new ArrayBuffer(44+count*2),v=new DataView(buf)
 function label(at:number,s:string){for(const ch of s)v.setUint8(at++,ch.charCodeAt(0))}
 function u32(at:number,n:number){v.setUint32(at,n,true)}
 label(0,'RIFF');u32(4,buf.byteLength-8);label(8,'WAVEfmt ');u32(16,16)
 v.setUint16(20,1,true);v.setUint16(22,1,true);u32(24,hz);u32(28,2*hz)
 v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,'data');u32(40,count*2)
 const wave=(f:number,t:number)=>Math.sin(2*Math.PI*f*t)
 for(let i=0;i<count;i++){
   const t=i/hz,k=Math.floor(t/.375),u=t%.375,b=t%.75
   const root=[110,146.83,130.81,98,110,164.81,146.83,110][k>>3]
   const tone=root*[2,3,4,3,2.5,3,2,1.5][k%8]
   const bass=.28*wave(root,t%3)*Math.exp(-b*3)
   const keys=.31*(wave(tone,u)+.25*wave(2*tone,u))*Math.exp(-u*9)
   const kick=.22*wave(52+30*Math.exp(-b*25),b)*Math.exp(-b*14)
   v.setInt16(44+2*i,31000*(bass+keys+kick)*Math.min(1,u*250,(.375-u)*110),true)
 }
 const words=['night sky','take my hand','into orbit','count to ten','we drift','over oceans','one signal','leads us home']
 return {file:new File([buf],'Night orbit · instrumental.wav',{type:'audio/wav'}),lines:words.map((s,i)=>'[00:'+String(i*3).padStart(2,'0')+'] '+s).join('\n')}
}
