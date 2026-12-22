import {tileBackground,type PixelStage} from './paint'
const sky=tileBackground(({sky,circle,r})=>{
 sky('#3377b8','#69cde3','#fcd59f')
 for(let i=0;i<6;i++){
   const x=i*101-15,y=16+(i*29)%40
   for(let j=0;j<6;j++)circle(x+j*7,y,8+Math.sin(j*.64)*8,'#b6e6f3')
 }
 for(let j=0;j<3;j++)for(let x=0;x<480;x++){
   const y=77+12*j+Math.sin(j*5+x/30)*6+Math.sin(x/17)*6
   r(x,y,1,60,['#619db7','#397694','#275170'][j])
 }
 for(let i=0;i<40;i++){
   const x=13*i,y=92+Math.sin(i)*8
   r(x,y,10,22,'#284369')
   r(x+2,y+2,2,4,'#ffdc99')
 }
})
export const balloons:PixelStage=({c,r,circle,label,sparks,sprite},f)=>{
 c.drawImage(sky,0,0)
 // Mail plane banks into the next lane with each delivered symbol.
 const lane=f.at%7
 const x=35+68*lane-(f.at>0?68*(1-Math.min(1,f.burst*2))**3:0)
 const y=97+2*Math.sin(f.t*6)
 for(let j=0;j<8;j++)r(x-20-j*6-f.t*30%6,y+Math.sin(j+f.t*6),4,1,'#ffffff77')
 sprite(x-17,y-8,[
   'r      ww        ',
   'rr    wbbb       ',
   'rrwwwrrrrrrrr    ',
   'wrrrrrrrrrrrrww  ',
   ' wwwwwwwwwwww    ',
   '     rrrr        ',
   '    rr           '
 ],{r:'#ff694b',w:'#fff6ce',b:'#29355c'},2)
 const span=3+Math.abs(Math.sin(f.t*20))*5
 r(x+14,y-span,2,span*2,'#fffaaa')
 if(!f.showcase)label('MAIL '+f.at,x>375?48:430,102,'#ffeb99',10)
 const start=f.at-f.at%7
 for(let i=0;i<7;i++){
   const x=35+68*i,active=i+start===f.at
   const y=41+11*Math.sin(f.t*1.9+i*1.7)
   if(i+start<f.at){
     if(i+start===f.at-1)sparks(x,y,f.burst,'#fff790')
     continue
   }
   if(active&&!f.showcase){
     // A trail of signal lights makes the next delivery legible above the plane.
     for(let j=0;j<5;j++){
       const lit=(f.t*5+j)%5
       r(x-1,y+41+(89-y-41)*j/5,2,2,lit<2?'#fffcb5':'#ffee9444')
     }
   }
   if(active)circle(x,y,27,f.hurt<1?'#ff524c':'#fffab1')
   for(const side of [-1,1])for(let j=0;j<22;j++)r(x+side*(16-j*.52),y+12+j,1,1,'#594363')
   r(x-6,y+33,13,7,'#714047')
   r(x-7,y+33,15,3,'#ffb865')
   circle(x,y,22,'#3b3762')
   circle(x,y-1,21,['#824fd0','#367ad0','#de8727','#dd4959','#08888b','#ba4291','#3d64bd'][i])
   circle(x-10,y-12,5,'#ffffff4a')
   circle(x-12,y-13,2,'#fff9cf')
   if(!active||f.showcase)label(f.text[start+i]||'',x,y+6,'#fffbe1',19)
   if(active){
     const pulse=2*Math.sin(f.t*5)
     for(const d of [-1,1])r(x+d*(29+pulse)-1,y-3,3,7,'#fffacd')
     label('▼',x,y-25,'#fffacd',12)
   }
 }
}
