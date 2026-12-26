import {type PixelStage} from './paint'

export const reef:PixelStage=({sky,circle,r,sparks,label},f)=>{
 sky('#194568','#0e7684','#0b203e')
 const x=38+402*f.progress,y=57+7*Math.sin(f.t*2.5)
 for(let i=0;i<46;i++){
   const a=(i*53+480-(f.t*12)%480)%480
   const b=89+9*Math.sin(i*4.3)
   r(a,b,6,35,i%2?'#12466c':'#0d3154')
   if(i%4===0){
     r(a,b-13,3,19,'#ff8469');r(a-4,b-8,6,3,'#ff8469')
     circle(a,90-(f.t*12+i*17)%84,1.4,'#89e8dd')
   }
 }
 for(let i=0;i<6;i++){
   const a=38+(i+1)*67
   if(a<=x){
     r(a-1,68,2,23,'#60cebf')
     const ray=5+3*Math.sin(f.t*4-i)
     r(a-1,47-ray,2,ray,'#fff5ac')
   }
   circle(a,62,6,a<=x?'#62ecbe':'#0c2e47')
   circle(a,62,3,a<=x?'#e9fcac':'#8396ae')
 }
 for(let k=0;k<4;k++){
   const drift=(f.t*17+k*120)%580
   const fx=drift-20,fy=33+Math.sin(k*2+drift*.05)*7
   r(fx,fy,9,4,'#5ecac9');r(fx-3,fy-1,3,6,'#459ca9');r(fx+6,fy,1,1,'#0a3848')
 }
 r(x-19,y-5,8,11,'#ff784a')
 r(x-13,y-1,10,3,'#ffd873')
 circle(x,y,10,'#ffbe54');circle(x+5,y,6,'#153255');circle(x+6,y-1,4,'#8adaec')
 r(x-3,y-15,3,8,'#ffbe54');r(x-3,y-15,7,3,'#ffbe54')
 sparks(x-15,y,f.burst,'#75eee4')
 label('DEPTH '+Math.round(f.progress*900)+' m',420,100,'#b7fff3',10)
}
export const garden:PixelStage=({sky,r,circle,sparks,label},f)=>{
 sky('#302555','#b65b84','#ffae72')
 circle(428,30,19,'#ffe7ac')
 for(let j=0;j<23;j++)circle(j*24,90+Math.cos(j*2)*9,29,'#343264')
 r(0,86,480,25,'#152940')
 const count=Math.floor(f.progress*12)
 for(let k=0;k<18;k++){
   const px=(k*103+f.t*8)%480,py=20+k%6*10+7*Math.sin(f.t*1.2+k)
   r(px,py,2,2,k<count?'#fff19a':'#ffffff60')
 }
 for(let i=0;i<12;i++){
   const a=20+i*40,b=78-(i<count?24+Math.sin(i*2)*9:0)
   r(a-1,b,3,92-b,'#73c9a8');r(a-7,b+6,7,3,'#73c9a8')
   if(i===count-1)sparks(a,b,f.burst,'#fff6ac')
   if(i<count){
     for(let j=0;j<5;j++)circle(a+7*Math.sin(j*1.257),b+7*Math.cos(j*1.257),5,i%2?'#f9abc9':'#ffe6af')
     circle(a,b,4,'#ee7944')
   }
 }
 const x=20+40*Math.min(count,11),y=39+4*Math.sin(f.t*5)
 circle(x-3,y-6,4,'#fff8ed');circle(x+3,y-7,4,'#bbe6ff')
 r(x-7,y-4,14,8,'#ffbf48');r(x-3,y-4,3,8,'#352645');r(x+4,y-2,2,2,'#352645')
 sparks(x,y,f.burst,'#ffe988')
 label(count+' / 12 BLOOMS',238,101,'#ffe7da',10)
}
