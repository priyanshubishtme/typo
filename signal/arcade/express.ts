import {tileBackground,type PixelStage,type painter} from './paint'
import {dice,stars} from '../landscape'
const skyline=tileBackground(({c,r,circle,sky})=>{
 sky('#151334','#604167','#ee816d','#edb77d')
 stars(c,125,142)
 circle(346,23,16,'#ffb59150')
 circle(346,23,12,'#ffe5b1')
 const random=dice(321)
 for(let j=0;j<3;j++){
   for(let x=0;x<480;){
     const w=14+Math.floor(random()*31)
     const y=15+random()*34+j*11
     const ink=['#533654','#322e4a','#26223e'][j]
     r(x,y,w,72,ink)
     r(x+w-3,y+1,2,13,'#ffffff18')
     if(random()<.5){
       r(x+5,y-3,6,4,ink)
       r(x+6,y-11,1,9,ink)
       r(x+6,y-11,2,1,'#ff857a')
     }
     for(let a=x+3;a<x+w-4;a+=6)for(let b=y+3;b<66;b+=6){
       r(a,b,3,3,random()<.34?random()<.6?'#ffc37c':'#ea9363':'#ffffff0c')
     }
     x+=w+1
   }
 }
 r(0,60,480,48,'#362842')
 for(let j=0;j<3;j++){
   r(0,61+j*17,480,1,'#976071')
   r(0,63+j*17,480,1,'#17182f')
 }
 for(let i=0;i<500;i++)r(random()*480,65+random()*41,random()*10,1,random()<.5?'#100c2138':'#ffce6d17')
})
function vehicle(p:ReturnType<typeof painter>,x:number,y:number,paint:string,t:number){
 const {r,circle}=p
 const dark='#151528'
 r(x-1,y+14,53,3,'#190f2b8c')
 r(x,y+2,52,12,dark)
 r(x+2,y,47,14,dark)
 r(x+1,y+2,49,10,'#ffdda0')
 r(x+2,y+1,46,2,'#fff5cf')
 r(x+1,y+9,50,5,paint)
 r(x+1,y+11,50,1,'#ffffff68')
 for(let i=0;i<6;i++){
   r(x+3+i*6,y+3,5,5,'#3c3352')
   r(x+3+i*6,y+3,4,2,'#b6757b')
   r(x+3+i*6,y+3,2,4,'#fffcc78c')
 }
 r(x+40,y+3,4,10,dark)
 r(x+45,y+3,5,5,'#655071')
 r(x+47,y+4,3,2,'#fff0ad')
 for(const a of [x+10,x+41]){
   circle(a,y+14,3,dark)
   circle(a,y+14,1,'#c8adb1')
 }
 r(x,y+9,2,2,'#ff4935')
 r(x+49,y+10,3,2,'#fffcac')
 for(let i=0;i<4;i++)r(x+52+i*4,y+10-i,5,2+i*2,'#ffd68530')
 for(let i=0;i<4;i++)r(x-(t*36+i*3)%12,y+9+i,4,1,'#ffffcf65')
}
export const express:PixelStage=(p,f)=>{
 const {r,c,label,sparks}=p
 c.drawImage(skyline,0,0)
 for(let i=0;i<5;i++){
   const x=(510+i*102-f.t*24%510)-510
   const a=x< -12?x+510:x
   r(a,29,2,32,'#221b31')
   r(a,28,14,2,'#221b31')
   r(a+8,30,7,2,'#ffdfa3')
   for(let y=0;y<26;y++)r(a+10-y*.6,31+y,y*1.2,1,'#ffb65512')
   for(let j=0;j<102;j++)r(a+j,36+Math.sin(j*Math.PI/102)*7,1,1,'#21172e')
 }
 for(let i=0;i<25;i++)r(i*22-f.t*74%22,82,10,1,'#dc9685')
 // Bring the flag into the last stretch, then let the bumper cross it.
 const flag=450+Math.max(0,.94-f.clock)*530
 if(f.sprint&&flag<480)for(let i=0;i<10;i++)for(let j=0;j<2;j++)r(flag+j*4,65+i*4,4,4,(i+j)%2?'#f5d9a7':'#252238')
 for(let j=0;j<35;j++){
   const rx=(j*71+480-f.t*29%480)%480,ry=(j*39+f.t*88)%108
   r(rx,ry,1,3,'#edcacc50')
   if(ry>99)r(rx-2,ry,5,1,'#ffad8777')
 }
 const x=9+f.progress*394
 vehicle(p,9+394*f.clock,61,'#cd596d',f.t)
 vehicle(p,x,84,f.hurt<1?'#ef4f41':'#53c6ab',f.t)
 if(!f.showcase){
   sparks(x,93,f.burst,'#9beac6')
   label('YOU',x+21,83,'#bcffd8',9)
   r(12,6,98,16,'#100f24df')
   if(f.sprint){
     const {number,keys,target,remaining}=f.sprint
     const clear=keys>=target
     r(353,5,117,23,clear?'#163039':'#17142ee8')
     r(353,28,117*Math.min(1,keys/target),2,clear?'#a0ffe2':'#ffce88')
     label('SPRINT '+number+'   '+remaining+'s',411,15,'#ffdfa1',9)
     label(clear?'WIN +'+(keys-target):keys+'/'+target+' KEYS',411,25,clear?'#b9ffe7':'#fff',9)
     if(clear){
       for(let k=0;k<6;k++)r(x-(f.t*98+17*k)%64,87+k*3,6,1,'#8fffe6')
     }
   }
   label(f.progress>=f.clock?'ON SCHEDULE':'CATCH UP',60,17,'#ffe5aa',10)
 }
}
