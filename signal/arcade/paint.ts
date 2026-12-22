import {surface} from '../landscape'
export type Frame={
 delivery?:{total:number,chain:number,required:number},
 sprint?:{number:number,keys:number,target:number,remaining:number},tokens?:string[],step?:number,
 energy:number,text:string,at:number,misses:number,progress:number,clock:number,
 time:number,t:number,hurt:number,burst:number,showcase:boolean,level:number
}
export type PixelStage=(p:ReturnType<typeof painter>,f:Frame)=>void
export const width=480,height=108
export function painter(canvas=surface(width,height).canvas){
 canvas.width=width
 canvas.height=height
 const c=canvas.getContext('2d')!
 c.imageSmoothingEnabled=false
 function r(x:number,y:number,w:number,h:number,col:string){
   c.fillStyle=col
   c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function circle(x:number,y:number,rad:number,col:string){
   const size=Math.round(rad)
   for(let i=-size;i<=size;i++){
     const w=Math.round(Math.sqrt(size*size-i*i))
     r(x-w,y+i,w*2+1,1,col)
   }
 }
 function sprite(x:number,y:number,picture:string[],palette:Record<string,string>,scale=1,flip=false){
   for(const [j,row] of picture.entries())for(let i=0;i<row.length;i++){
     const color=palette[row[i]]
     if(color)r(x+(flip?row.length-i-1:i)*scale,y+j*scale,scale,scale,color)
   }
 }
 function label(s:string,x:number,y:number,col='#fff6de',size=11,max=460){
   c.font='bold '+size+'px monospace'
   c.textAlign='center'
   c.fillStyle='#0b0d1b'
   c.fillText(s,Math.round(x)+1,Math.round(y)+1,max)
   c.fillStyle=col
   c.fillText(s,Math.round(x),Math.round(y),max)
 }
 function sky(...cols:string[]){
   const g=c.createLinearGradient(0,0,0,height)
   cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
   c.fillStyle=g
   c.fillRect(0,0,width,height)
 }
 function sparks(x:number,y:number,t:number,col:string){
   if(t>=1)return
   for(let i=0;i<14;i++){
     const a=i*2.4,rad=8+t*(i%4+2)*7
     r(x+Math.cos(a)*rad,y+Math.sin(a)*rad+10*t*t,3-t*2,3-t*2,i%3?col:'#fff5c5')
   }
 }
 return {c,r,circle,sprite,label,sky,canvas,sparks}
}
export function tileBackground(paint:(p:ReturnType<typeof painter>)=>void){
 const panel=painter()
 paint(panel)
 return panel.canvas
}
