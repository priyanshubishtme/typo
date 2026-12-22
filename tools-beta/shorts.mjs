// Build three original pixel films with an additive synth score. Requires FFmpeg.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.BROWSER_EXE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
const p=await b.newPage()
await p.setContent('<canvas width="320" height="180"></canvas>')
try{
for(const [scene,id] of ['harbor','summit','midnight'].entries()){
 const fps=16,seconds=32,rate=22050
 const audio=Buffer.alloc(seconds*rate*2)
 const tune=[[0,7,12,14,15,7,12,3],[4,7,11,16,12,11,7,2],[5,9,12,17,14,12,9,7]][scene]
 for(let i=0;i<rate*seconds;i++){
   const t=i/rate,phase=t%.5
   const note=146.83*2**(tune[Math.floor(2*t)%8]/12)
   const bell=Math.sin(6.28318*note*t)+.22*Math.sin(12.56636*note*t)
   const bass=Math.sin(6.28318*(t%8<4?73.415:55)*t)
   audio.writeInt16LE(Math.round((5200*bell*Math.exp(-6*phase)*Math.min(1,phase*80)+1800*bass*Math.sin(Math.PI*(t%2)/2))*Math.min(1,seconds-t)),2*i)
 }
 writeFileSync('.tmp/score.raw',audio)
 const encoder=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-i','-','-f','s16le','-ar',String(rate),'-i','.tmp/score.raw','-vf','scale=960:540:flags=neighbor','-pix_fmt','yuv420p','-c:v','libx264','-crf','19','-preset','fast','-c:a','aac','-movflags','+faststart','public/films/'+id+'.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const end=once(encoder,'close')
 for(let i=0;i<seconds*fps;i++){
   const url=await p.evaluate(([n,t])=>{
     const c=document.querySelector('canvas'),ctx=c.getContext('2d')
     const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
     const disc=(x,y,r,color)=>{for(let j=-r;j<=r;j++){const k=Math.round(Math.sqrt(r*r-j*j));rect(x-k,y+j,2*k+1,1,color)}}
     const ink='#14142e',white='#fff3cf',gold='#ffbe77',red='#ec6863'
     const g=ctx.createLinearGradient(0,0,0,139)
     g.addColorStop(0,['#1c1742','#195873','#0b0f29'][n]);g.addColorStop(.7,['#c56985','#76cca9','#414575'][n]);g.addColorStop(1,['#ffb06c',white,'#f48398'][n])
     rect(0,0,320,180,g)
     for(let j=0;j<92;j++)rect((j*83+320-t*.6)%320,j*j%102,j%14?1:2,1,Math.sin(t+j)>.5?white:'#af94c8')
     disc(217,75-t*.6,24,white)
     for(let j=0;j<9;j++)rect((600+j*115-3*t)%400-60,42+(j*23)%65,30+j*3,2,'#fcdecc77')
     for(let d=0;d<3;d++)for(let j=0;j<320;j++){
       const x=j+t*(n===1?3+d*4:.15),y=103+15*d+Math.sin(x*.05+d*2)*8+Math.sin(x*.128)*3
       rect(j,y,1,81,['#735482','#42355d',ink][d])
     }
     if(n===0){
       rect(0,131,320,50,'#372f5c')
       for(let j=0;j<140;j++){const x=(j*137+t*4)%320;rect(x,133+j*13%47,3+j%7,1,Math.abs(x-212)<25?gold:'#76608e')}
       const x=265-t*7,y=136+Math.sin(t*2)
       rect(x,y,42,6,ink);rect(x+9,y-10,24,10,white);rect(x+5,y-12,31,2,red)
       for(let k=0;k<4;k++)rect(x+11+k*5,y-8,3,4,ink)
       rect(0,155,93,26,ink);rect(36,89,21,67,white);rect(36,108,21,13,red);rect(32,85,29,5,ink)
       rect(37,72,19,13,gold);rect(34,69,25,4,ink)
       for(let i=0;i<100;i++)rect(56+i,78+Math.sin(t*.7)*i*.35-i*.06,1,3+Math.floor(i*.12),'#ffed9855')
     }else if(n===1){
       for(let j=0;j<19;j++){
         const x=335-((j*32+t*28)%360),y=133+Math.sin(j)*12
         rect(x,y,4,60,ink)
         for(let k=0;k<13;k++)rect(x-k,y+2*k,2*k+3,3,ink)
       }
       const x=100+t*3,y=55+Math.sin(t*.8)*7
       disc(x,y,23,red);disc(x-4,y-4,17,'#ff945c')
       rect(x-9,y+20,18,5,'#a53950')
       for(const j of [-1,1])rect(x+j*7,y+24,1,14,ink)
       rect(x-8,y+36,17,9,'#653b42');rect(x-8,y+36,17,2,gold)
     }else{
       for(let j=0;j<35;j++){
         const x=340-((j*73+t*19)%390),y=64+j*11%61
         rect(x,y,30,100,'#242039')
         for(let k=0;k<12;k++)if((j+k)%4)rect(x+5+k%3*8,y+6+Math.floor(k/3)*12,4,6,k%3?gold:'#7374aa')
       }
       rect(0,150,320,33,ink)
       for(let j=0;j<8;j++)rect(330-(t*70+50*j)%390,168,23,3,white)
       const x=48+t*4,y=112+Math.round(Math.sin(t*6))
       rect(x,y,114,38,red);rect(x,y-2,114,4,white);rect(x,y+24,114,5,gold)
       for(let k=0;k<7;k++)rect(x+4+k*16,y+6,13,15,'#312343')
       for(const k of [19,92]){disc(x+k,y+38,9,ink);disc(x+k,y+38,5,'#656078')}
       rect(x+110,y+28,6,4,white)
     }
     return c.toDataURL().split(',')[1]
   },[scene,i/fps])
   if(!encoder.stdin.write(Buffer.from(url,'base64')))await once(encoder.stdin,'drain')
 }
 encoder.stdin.end()
 if((await end)[0])throw Error(id)
 console.log('Built '+id)
}
}finally{await b.close()}
