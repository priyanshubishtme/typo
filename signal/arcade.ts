// Pixel-art fields for the Typo Arcade. Every scene draws on one 480x140 canvas
// with plain rectangles and discs, so it stays sharp and needs no images.
import {Run} from './engine'

export type Ctx=CanvasRenderingContext2D
export const FIELD_W=480, FIELD_H=140

export type Scene={t:number,dt:number,now:number,elapsed:number,run:Run,lvl:number,limit:number,mission:boolean,required:number}
export type Field={draw:(g:Ctx,s:Scene)=>void,stop?:(s:Scene)=>boolean}
export type Board={grid:number[][],blanks:number[],text:string}

const R=(g:Ctx,x:number,y:number,w:number,h:number,c:string)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function disc(g:Ctx,cx:number,cy:number,r:number,c:string){
 g.fillStyle=c
 for(let y=-r;y<=r;y++){const w=Math.sqrt(r*r-y*y);g.fillRect(Math.round(cx-w),Math.round(cy+y),Math.round(w*2)+1,1)}
}
function oval(g:Ctx,cx:number,cy:number,rx:number,ry:number,c:string){
 g.fillStyle=c
 for(let y=-ry;y<=ry;y++){const w=rx*Math.sqrt(1-(y*y)/(ry*ry));g.fillRect(Math.round(cx-w),Math.round(cy+y),Math.round(w*2)+1,1)}
}
function ring(g:Ctx,cx:number,cy:number,r:number,bg:string,c:string,thick=2){disc(g,cx,cy,r,c);if(bg)disc(g,cx,cy,r-thick,bg);else{for(let y=-(r-thick);y<=r-thick;y++){const w=Math.sqrt((r-thick)*(r-thick)-y*y);g.clearRect(Math.round(cx-w),Math.round(cy+y),Math.round(w*2)+1,1)}}}
function sprite(g:Ctx,rows:string[],x:number,y:number,s:number,pal:Record<string,string>){
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=pal[row[i]];if(c)R(g,x+i*s,y+j*s,s,s,c)}})
}
function pix(g:Ctx,text:string,x:number,y:number,c:string,size=9,align:'left'|'center'|'right'='left'){
 g.fillStyle=c;g.font=`bold ${size}px monospace`;g.textAlign=align;g.fillText(text,Math.round(x),Math.round(y))
}
function sky(g:Ctx,bands:string[]){
 const h=FIELD_H/bands.length
 bands.forEach((c,i)=>R(g,0,i*h,FIELD_W,h+1,c))
}
function starfield(g:Ctx,t:number,seed:number,n:number,top:number,bottom:number){
 let x=seed
 for(let i=0;i<n;i++){
   x=(x*9301+49297)%233280
   const sx=x/233280*FIELD_W
   x=(x*9301+49297)%233280
   const sy=top+x/233280*(bottom-top)
   x=(x*9301+49297)%233280
   const tw=(Math.sin(t*2+i)+1)/2
   if(x/233280>.35+tw*.4)R(g,sx,sy,1+(i%2),1+(i%2),i%5?'#a8b8ff':'#fff1d9')
 }
}
const spaces=(text:string,pos:number)=>{let n=0;for(let i=0;i<pos&&i<text.length;i++)if(text[i]===' ')n++;return n}
const nextWord=(text:string,pos:number)=>text.slice(pos).split(' ')[0]||''

const KABIR={H:'#2c2340',S:'#cf8457',F:'#2c2340',C:'#f1dcb9',N:'#26395c',O:'#ff9761',E:'#fff1d9'}
const COOK={H:'#fff1d9',S:'#c2714a',F:'#3a2630',C:'#f6ead6',N:'#b94b3a',E:'#fff1d9'}

/* 0 — Static Swarm: eight round static creatures sit on the line. Each clear word pops one. */
function swarm():Field{
 const skins=['#fdac6c','#81efdc','#b296fe','#f389bc','#fce382','#7fd0ff','#ff8f7a','#9cf08a']
 let cleared=-1,stamp=0
 return {draw(g,s){
   sky(g,['#1d1230','#271a3d','#2f2049'])
   starfield(g,s.t,7,26,0,58)
   R(g,0,100,FIELD_W,40,'#3a2550');R(g,0,100,FIELD_W,2,'#6f4b8a')
   const done=spaces(s.run.target,s.run.input.length)
   if(done!==cleared){cleared=done;stamp=s.now}
   for(let j=0;j<8;j++){
     if(j<done)continue
     const cx=38+j*58, cy=86+Math.sin(s.t*3+j)*3, col=skins[j%skins.length]
     R(g,cx-16,100,32,3,'#160d22')
     disc(g,cx,cy,15,col)
     disc(g,cx-8,cy-5,5,'#fff6e6');disc(g,cx+8,cy-5,5,'#fff6e6')
     const look=j===done?-1:Math.sin(s.t*.9+j)*1.6
     disc(g,cx-8+look,cy-4,2.4,'#1c1224');disc(g,cx+8+look,cy-4,2.4,'#1c1224')
     R(g,cx-4,cy+6,8,2,'#1c1224')
     R(g,cx-10,cy+14,5,3,'#1c1224');R(g,cx+5,cy+14,5,3,'#1c1224')
     if(j===done)for(const [ox,oy] of [[-18,-12],[16,-14]] as const)R(g,cx+ox,cy+oy+Math.sin(s.t*6)*2,3,3,col)
   }
   if(cleared>=0&&cleared<8&&s.now-stamp<320){
     const f=(s.now-stamp)/320, cx=38+Math.min(cleared,7)*58, cy=86
     ring(g,cx,cy,10+f*24,'','#fff1d9',1)
   }
   pix(g,'STATIC LEFT '+(8-done),10,14,'#fff1d9')
   pix(g,s.mission?'CLEAR THE LINE':'ACCURACY '+s.run.result(Math.max(1,s.elapsed*1000)).accuracy.toFixed(0)+'%',470,14,'#72f8ca',9,'right')
   R(g,10,124,460,6,'#160d22');R(g,10,124,460*Math.min(1,done/8),6,'#72f8ca')
 }}
}

/* 1 — Static Panda: a big panda made of keys. Correct keys push it down; misses let it rise. */
function panda():Field{
 let disp=.04,lastLen=0,hitAt=-999
 return {draw(g,s){
   if(s.run.input.length>lastLen){lastLen=s.run.input.length;hitAt=s.now}
   sky(g,['#101a33','#142342','#1a2d52'])
   starfield(g,s.t,11,30,0,70)
   R(g,0,118,FIELD_W,22,'#0a1226');R(g,0,118,FIELD_W,2,'#3e5f95')
   for(let i=0;i<12;i++)R(g,20+i*40,126,22,2,'#1d3260')
   const pos=s.run.input.length, len=s.run.target.length
   const eff=Math.max(0,Math.min(1,pos/len-s.run.errors*.055))
   disp+=(eff-disp)*.16
   const py=36+72*disp
   sprite(g,['  HHHH  ',' HHHHHH ',' HSSSSH ',' HSFSFH ',' HSSSSH ','  SSSS  ','  CCCCC ',' CCOOCC ',' C C C C ','  NNNN  '],34,66,2.4,KABIR)
   R(g,26,95,58,3,'#3e5f95');R(g,34,98,4,20,'#1d3260');R(g,72,98,4,20,'#1d3260')
   for(let i=0;i<7;i++){
     const f=((s.t*1.6+i/7)%1), bx=72+(300-72)*f, by=80+(py-80)*f
     R(g,bx,by+Math.sin(s.t*8+i)*1.5,5,3,i%2?'#72f8ca':'#fff1d9')
   }
   disc(g,378,py,36,'#15121f')
   disc(g,348,py-30,11,'#15121f');disc(g,408,py-30,11,'#15121f')
   disc(g,378,py,32,'#fff6e6')
   oval(g,378,py+14,21,15,'#e9dec8')
   for(const sd of [-1,1]){
     oval(g,378+sd*14,py-6,9,11,'#15121f')
     disc(g,378+sd*14+Math.sin(s.t*1.7)*1.5,py-7,3,'#fff6e6')
     disc(g,378+sd*14+Math.sin(s.t*1.7)*1.5,py-7,1.4,'#15121f')
   }
   disc(g,378,py+3,4,'#15121f')
   R(g,368,py+14,20,3,'#15121f')
   if(s.run.errors>4)R(g,366,py+11,4,6,'#15121f')
   disc(g,378-34,py+6,10,'#15121f');disc(g,378+34,py+6,10,'#15121f')
   for(let j=0;j<6;j++)R(g,360+(j%3)*12,py+20+Math.floor(j/3)*7,10,5,['#ff9761','#72f8ca','#c7a6ff'][(j+s.run.errors)%3])
   if(s.now-hitAt<150)for(let i=0;i<4;i++)R(g,340+i*22,py-18-(i%2)*8,4,4,'#fff1d9')
   R(g,150,10,180,9,'#0a1226');R(g,151,11,178*Math.max(0,1-eff),7,eff>.5?'#72f8ca':eff>.22?'#ffcf61':'#ff6a89')
   pix(g,'PANDA SIGNAL',150,8,'#b9c9f2',7)
   pix(g,'RIGHT KEYS PUSH IT DOWN  ·  MISSES LET IT RISE',240,134,'#b9c9f2',8,'center')
   pix(g,'MISSES '+s.run.errors+'/8',470,24,'#ff9761',9,'right')
 },stop:s=>s.run.errors>=8}
}

/* 2 — Balloon Post: cross the bay on three balloons. A wrong key or a late word pops one. */
function balloon(text:string,lv:number):Field{
 let wordStart=0,lastPos=-1,lastWords=0,dipUntil=0
 const pace=(lv<=3?2.5:lv<=6?2.0:1.6)
 return {draw(g,s){
   sky(g,['#141b3f','#1d2a58','#34407a','#5a5590','#8a6a94'])
   starfield(g,s.t,19,34,0,58)
   disc(g,300,24,13,'#fff1d9');disc(g,306,20,11,'#202a58')
   R(g,0,104,FIELD_W,36,'#123b52')
   for(let i=0;i<6;i++)R(g,(i*90+Math.sin(s.t*1.5+i)*10)%520-30,110+i*5,34,2,'#2a6d7e')
   oval(g,22,108,54,26,'#2f7a56');oval(g,10,100,30,16,'#3f9968')
   oval(g,470,110,48,34,'#6a4a6b');oval(g,484,98,40,22,'#8a5f7a')
   for(let j=0;j<5;j++){const a=Math.sin(s.t*2+j*.3)*.5;R(g,446+j*13,64,10,26,'#fff1d9');R(g,443+j*13-4*a,58,16,5,'#e3503e');R(g,447+j*13,60,8,4,'#ffd26b')}
   ring(g,470,80,19,'','#ffd26b',2);R(g,469,62,2,18,'#e9c15a')
   const pos=s.run.input.length, len=s.run.target.length
   const words=spaces(text,pos)
   if(pos!==lastPos){if(words!==lastWords){lastWords=words;wordStart=s.now}lastPos=pos}
   if(!wordStart)wordStart=s.now
   const word=nextWord(text,pos)
   const deadline=(pace+.24*Math.max(1,word.length))*1000
   const left=word?(deadline-(s.now-wordStart))/deadline:1
   if(word&&left<=0){s.run.miss(s.now);wordStart=s.now;dipUntil=s.now+420}
   const dip=Math.max(0,1-(s.now-dipUntil)/420)
   const prog=len?pos/len:0
   const bx=56+372*prog, by=76-Math.sin(s.t*2.2)*4+dip*16+Math.sin(s.t*9)*dip*2
   R(g,bx-2,by+14,2,10,'#fff1d9');R(g,bx-8,by+24,16,10,'#b9683f');R(g,bx-9,by+24,18,3,'#e9a15f')
   disc(g,bx,by-2,22,'#ff9761')
   g.save();g.beginPath();g.arc(bx,by-2,22,0,Math.PI*2);g.clip()
   R(g,bx-9,by-26,7,48,'#fff1d9');R(g,bx+3,by-26,7,48,'#72f8ca');g.restore()
   R(g,bx-3,by+12,6,4,'#e9c15a')
   // Dot the cat rides in the basket
   sprite(g,['D   D','DDDDD','DYDYD','DDPDD',' DDD '],bx-5,by+25,1.8,{D:'#2a2433',Y:'#ffc861',P:'#ff9761'})
   if(word){
     R(g,bx-24,by+42,48,5,'#0d1230');R(g,bx-24,by+42,48*Math.max(0,Math.min(1,left)),5,left>.5?'#72f8ca':left>.25?'#ffcf61':'#ff6a89')
   }
   const left3=Math.max(0,3-s.run.errors)
   for(let j=0;j<3;j++){
     const hx=420+j*22
     if(j<left3){disc(g,hx,16,8,'#ff9761');R(g,hx-2,24,4,4,'#e9c15a')}
     else pix(g,'x',hx,22,'#6c6f9a',10,'center')
   }
   pix(g,'BALLOONS LEFT '+left3,10,30,'#fff1d9',9)
   pix(g,'BALLOON POST',10,14,'#fff1d9')
 },stop:s=>s.run.errors>=3}
}

/* 3 — Night Express: race the last bus east before the clock runs out. */
function express():Field{
 return {draw(g,s){
   sky(g,['#0b1030','#141a46','#1e2458'])
   starfield(g,s.t,23,36,0,64)
   disc(g,410,24,12,'#fff1d9');disc(g,416,20,10,'#141a46')
   for(let i=0;i<20;i++){
     const w=18+(i*37)%30, h=26+(i*53)%44, x=i*26-8, y=100-h
     R(g,x,y,w,h,i%3?'#1a1f4a':'#232b63')
     for(let wy=y+5;wy<y+h-4;wy+=8)for(let wx=x+3;wx<x+w-3;wx+=7)R(g,wx,wy,3,4,(i*7+wx+wy)%5===0?'#ffd26b':'#2f3a7a')
   }
   R(g,0,100,FIELD_W,40,'#0d0f24');R(g,0,100,FIELD_W,2,'#4a4f9e')
   const off=(s.t*90)%40
   for(let i=-1;i<14;i++)R(g,i*40-off+80,111,22,2,'#8f8fcf')
   const prog=s.run.target.length?s.run.input.length/s.run.target.length:0
   const bus=18+350*prog, by=84+Math.sin(s.t*11)*.8
   R(g,432,74,38,26,'#2b2f66');R(g,440,82,22,10,'#ffd26b');pix(g,'DEPOT',451,96,'#fff1d9',7,'center')
   g.fillStyle='#ffd26b30';g.beginPath();g.moveTo(bus+56,by+18);g.lineTo(bus+140,by+6);g.lineTo(bus+140,by+32);g.closePath();g.fill()
   R(g,bus-2,by,60,26,'#161a3a');R(g,bus,by+2,56,22,'#ff9761');R(g,bus,by+2,56,6,'#ffd26b');R(g,bus,by+18,56,6,'#e06a3e')
   for(let j=0;j<4;j++)R(g,bus+5+j*13,by+8,10,8,'#bfe9ff')
   R(g,bus+52,by+10,4,6,'#fff1d9');R(g,bus+39,by+2,15,7,'#141a46');pix(g,'9',bus+46,by+8,'#fff1d9',7,'center')
   disc(g,bus+11,by+26,6,'#0b0d1e');disc(g,bus+11,by+26,2.5,'#8f8fcf')
   disc(g,bus+45,by+26,6,'#0b0d1e');disc(g,bus+45,by+26,2.5,'#8f8fcf')
   R(g,bus+6,by+25,48,3,'#e06a3e')
   const left=Math.max(0,s.limit-s.elapsed)
   R(g,10,14,150,7,'#141a46');R(g,10,14,150*(s.limit?Math.min(1,left/s.limit):0),7,left<8?'#ff6a89':'#72f8ca')
   pix(g,left.toFixed(1)+' s',168,21,'#fff1d9')
   pix(g,'LAST BUS 9 · EAST',470,21,'#ffd26b',9,'right')
   pix(g,'NIGHT EXPRESS',10,38,'#b9c9f2',8)
 }}
}

/* 4 — Diner Rush: keep the griddle hot through the breakfast rush. */
function diner():Field{
 return {draw(g,s){
   R(g,0,0,FIELD_W,FIELD_H,'#2f1c2e');R(g,0,78,FIELD_W,62,'#3a2338')
   for(let i=0;i<14;i++)R(g,i*36,0,2,78,'#3a2338')
   R(g,26,16,120,50,'#141b3f');R(g,28,18,116,46,'#1b2a58');disc(g,120,32,9,'#fff1d9')
   for(let i=0;i<18;i++)R(g,32+(i*37)%104,22+(i*29)%36,2,2,'#c7d4ff')
   R(g,84,16,4,50,'#3a2338');R(g,26,39,120,3,'#3a2338')
   pix(g,'DINER',360,36,'#ff9761',22,'center');pix(g,'OPEN 24H',360,50,'#72f8ca',8,'center')
   for(let j=0;j<5;j++){const c=['#72f8ca','#fff1d9','#ffcf61'][j%3];R(g,258+j*18,24,11,11,c);R(g,270+j*18,27,3,5,c)}
   const bob=Math.sin(s.t*3)*2
   sprite(g,['  HHHHH  ',' HHHHHHH ','  SSSSS  ','  SFEFS  ','  SSSSS  ',' CCCCCCC ',' CCCCCCC ','CCCNNNCC '],300,34+bob,2.6,COOK)
   R(g,0,96,FIELD_W,6,'#e9a15f');R(g,0,102,FIELD_W,12,'#9c3f36');R(g,0,114,FIELD_W,3,'#63262a')
   for(let j=0;j<7;j++)R(g,20+j*66,104,26,2,'#7a2f2c')
   R(g,150,84,128,12,'#3a3a4a');R(g,152,82,124,4,'#6c6c85')
   for(let j=0;j<3;j++){const fx=170+j*34, fy=80+Math.sin(s.t*2+j)*1;oval(g,fx,fy,12,6,'#fff6e6');disc(g,fx,fy,4,'#ffb52e')}
   const acc=s.run.result(Math.max(1,s.elapsed*1000)).accuracy
   for(let j=0;j<4;j++){const life=((s.t*.55+j*.25)%1),sx=166+j*30+Math.sin(s.t*3+j)*5,sy=76-life*44;if(acc>=90)R(g,sx,sy,3+life*4,2+life*3,'#ffd9c2')}
   for(let j=0;j<3;j++){oval(g,60+j*44,94,14,3,'#fff1d9');oval(g,60+j*44,93,9,2,'#ffd26b')}
   R(g,396,86,22,10,'#fff1d9');R(g,418,88,5,6,'#fff1d9');R(g,398,84,18,3,'#7a4a32')
   const heat=Math.max(0,Math.min(1,s.run.result(Math.max(1,s.elapsed*1000)).correct/s.required))
   R(g,10,12,210,9,'#1b1020');R(g,11,13,208*heat,7,heat>.5?'#ffb04e':'#ff7a4e')
   pix(g,'GRIDDLE HEAT '+s.run.result(Math.max(1,s.elapsed*1000)).correct+' / '+s.required+'  ·  ACC '+acc.toFixed(0)+'%',10,36,'#fff1d9',9)
   pix(g,'DINER RUSH',470,24,'#ffcf61',9,'right')
 }}
}

/* 5 — Key Keeper: the keeper hops along the keys you keep missing. */
function keeper(text:string):Field{
 return {draw(g,s){
   sky(g,['#1d1230','#241736','#2b1c40'])
   starfield(g,s.t,29,22,0,60)
   R(g,0,106,FIELD_W,34,'#3a2550');R(g,0,106,FIELD_W,2,'#6f4b8a')
   const pos=s.run.input.length
   const rest=text.slice(pos).replaceAll(' ','')
   const done=Math.min(9,Math.floor(pos/Math.max(1,text.length)*9))
   for(let j=0;j<9;j++){
     const x=24+j*49, y=92
     const cleared=j<done, cur=j===done
     const col=cleared?'#72f8ca':cur?'#ff9761':'#e9dccb'
     R(g,x,y+3,42,26,'#1b1024');R(g,x,y,42,26,col);R(g,x+3,y+3,36,17,cleared?'#a8ffe0':cur?'#ffc594':'#fff6ea')
     const ch=rest[j]||''
     if(ch)pix(g,ch.toUpperCase(),x+21,y+17,cleared?'#134a3f':'#2a1c33',12,'center')
     if(cur)pix(g,'^',x+21,y-8+Math.sin(s.t*6)*2,'#ff9761',10,'center')
   }
   const kx=43+Math.min(done,8)*49, ky=54+Math.abs(Math.sin(s.t*5))*-9
   R(g,kx,ky+22,4,10,'#2a1c33');R(g,kx+18,ky+22,4,10,'#2a1c33')
   R(g,kx-4,ky-4,28,28,'#1b1024');R(g,kx-2,ky-6,24,24,'#ffcf61');R(g,kx+1,ky-3,18,15,'#fff1d9')
   disc(g,kx+7,ky+3,2.4,'#2a1c33');disc(g,kx+15,ky+3,2.4,'#2a1c33')
   R(g,kx+8,ky+8,6,2,'#2a1c33')
   pix(g,'NEXT: '+rest.slice(0,6).toUpperCase(),10,16,'#fff1d9')
   pix(g,'KEY KEEPER',470,16,'#ffcf61',9,'right')
 }}
}

/* 6 — Orbit Lock: fly the rescue capsule to the docking ring on the planet. */
function orbit(text:string):Field{
 return {draw(g,s){
   R(g,0,0,FIELD_W,FIELD_H,'#090b1e')
   starfield(g,s.t,31,60,0,140)
   oval(g,404,74,72,20,'#6e4a9c');disc(g,404,74,46,'#8a5fc0');disc(g,392,60,30,'#a678dc')
   g.save();g.beginPath();g.ellipse(404,74,66,18,-.32,0,Math.PI*2);g.strokeStyle='#ff9f7e';g.lineWidth=2;g.stroke();g.restore()
   ring(g,404,74,24,'#8a5fc0','#72f8ca',2);ring(g,404,74,13,'#8a5fc0','#72f8ca',2)
   const rest=text.slice(s.run.input.length)
   for(let j=0;j<Math.min(rest.length,14);j++){
     const a=s.t*.8+j*.62, r=20+((j*7)%14)
     const sx=404+Math.cos(a)*r, sy=74+Math.sin(a)*r*.5
     if(rest[j]===' ')continue
     pix(g,rest[j],sx,sy+4,'#fff1d9',10,'center')
   }
   const prog=s.run.target.length?s.run.input.length/s.run.target.length:0
   const cx=40+300*prog, cy=84+Math.sin(s.t*2.4)*10
   R(g,cx-3,cy-24,6,8,'#ff9761');oval(g,cx,cy,12,20,'#fff1d9');disc(g,cx,cy-4,6,'#72f8ca');disc(g,cx,cy-4,3,'#1b2a58')
   R(g,cx-14,cy+6,8,4,'#ff9761');R(g,cx+6,cy+6,8,4,'#ff9761')
   for(let j=1;j<4;j++)R(g,cx-6,cy+20+j*5,12,8-j*2,j%2?'#ffcf61':'#ff9761')
   for(let j=0;j<3;j++){
     const hx=16+j*20
     if(j<3-s.run.errors)disc(g,hx,18,8,'#72f8ca');else ring(g,hx,18,8,'','#ff6a89',2)
   }
   pix(g,'MISSES LEFT '+Math.max(0,3-s.run.errors),470,24,'#fff1d9',9,'right')
   pix(g,'ORBIT LOCK',10,44,'#b9c9f2',8)
 },stop:s=>s.run.errors>=3}
}

/* 7 — Grid Lock: a 4x4 number grid with missing cells. Type each digit in reading order. */
export function makeGrid(lv:number,random:()=>number=Math.random):Board{
 const blanksCount=lv>=6?6:5
 for(let attempt=0;attempt<300;attempt++){
   const digits=[1,2,3,4]
   for(let i=3;i>0;i--){const j=Math.floor(random()*(i+1));[digits[i],digits[j]]=[digits[j],digits[i]]}
   const base=[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]].map(r=>r.map(d=>digits[d-1]))
   const rowOrder=[0,1,2,3]
   if(random()<.5)[rowOrder[0],rowOrder[1]]=[rowOrder[1],rowOrder[0]]
   if(random()<.5)[rowOrder[2],rowOrder[3]]=[rowOrder[3],rowOrder[2]]
   if(random()<.5){rowOrder.unshift(rowOrder[2],rowOrder[3]);rowOrder.length=4}
   const colOrder=[0,1,2,3]
   if(random()<.5)[colOrder[0],colOrder[1]]=[colOrder[1],colOrder[0]]
   if(random()<.5)[colOrder[2],colOrder[3]]=[colOrder[3],colOrder[2]]
   if(random()<.5){colOrder.unshift(colOrder[2],colOrder[3]);colOrder.length=4}
   const sol=rowOrder.map(r=>colOrder.map(c=>base[r][c]))
   const cells=[...Array(16).keys()].sort(()=>random()-.5).slice(0,blanksCount).sort((a,b)=>a-b)
   const work=sol.map(r=>[...r])
   for(const i of cells)work[Math.floor(i/4)][i%4]=0
   const count=(i:number):number=>{
     if(i===cells.length)return 1
     const idx=cells[i], r=Math.floor(idx/4), c=idx%4
     const br=Math.floor(r/2)*2, bc=Math.floor(c/2)*2
     let n=0
     for(let d=1;d<=4;d++){
       if(work[r].includes(d))continue
       if(work.some(row=>row[c]===d))continue
       let box=false
       for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(work[br+a][bc+b]===d)box=true
       if(box)continue
       work[r][c]=d;n+=count(i+1);work[r][c]=0
     }
     return n
   }
   if(count(0)!==1)continue
   return {grid:sol,blanks:cells,text:cells.map(i=>String(sol[Math.floor(i/4)][i%4])).join('')}
 }
 const grid=[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]],blanks=[5,7,8,10,15]
 return {grid,blanks,text:blanks.map(i=>String(grid[Math.floor(i/4)][i%4])).join('')}
}
function gridLock(board:Board):Field{
 return {draw(g,s){
   R(g,0,0,FIELD_W,FIELD_H,'#101425')
   starfield(g,s.t,37,26,0,140)
   const pos=s.run.input.length, len=board.text.length
   const cell=24, gx=176, gy=16
   pix(g,'GRID LOCK',18,26,'#ffcf61',13)
   pix(g,'Each row, column and 2x2',18,46,'#d2d9f2',9)
   pix(g,'box uses 1-4 once.',18,59,'#d2d9f2',9)
   pix(g,'Type the missing digits',18,72,'#d2d9f2',9)
   pix(g,'in reading order.',18,85,'#d2d9f2',9)
   pix(g,'MISSES LEFT '+Math.max(0,3-s.run.errors),18,110,'#72f8ca',9)
   for(let r=0;r<4;r++)for(let c=0;c<4;c++){
     const x=gx+c*cell, y=gy+r*cell, blank=board.blanks.indexOf(r*4+c)
     R(g,x,y,cell-2,cell-2,blank<0?'#1b2438':blank<pos?'#1f6b5c':blank===pos?'#ff9761':'#2a3552')
     if(blank<0)pix(g,String(board.grid[r][c]),x+11,y+17,'#fff1d9',14,'center')
     else if(blank<pos)pix(g,board.text[blank],x+11,y+17,'#a8ffe0',14,'center')
     else if(blank===pos)pix(g,'?',x+11,y+17,'#2a1c33',14,'center')
   }
   for(const k of [0,2,4]){
     R(g,gx+k*cell-2,gy-2,3,4*cell+1,'#7d8fc4')
     R(g,gx-2,gy+k*cell-2,4*cell+1,3,'#7d8fc4')
   }
   R(g,300,40,160,26,'#1b2438');pix(g,'CELL '+(pos+1)+' OF '+len,380,57,'#fff1d9',10,'center')
   R(g,300,74,160,7,'#1b2438');R(g,300,74,160*Math.min(1,pos/Math.max(1,len)),7,'#72f8ca')
   pix(g,'DOT BELIEVES IN YOU.',300,98,'#b9c9f2',8)
   pix(g,'GRID LOCK',470,18,'#b9c9f2',8,'right')
 },stop:s=>s.run.errors>=3}
}

export function createField(id:number,text:string,lv:number,board?:Board):Field{
 switch(id){
   case 0:return swarm()
   case 1:return panda()
   case 2:return balloon(text,lv)
   case 3:return express()
   case 4:return diner()
   case 5:return keeper(text)
   case 6:return orbit(text)
   default:return gridLock(board??makeGrid(lv))
 }
}

export const SAMPLES=[
 'ask a lad; add salad; a flask falls',
 'you were quiet; the sky was dark',
 'take the last bus east',
 'two eggs and toast and a warm bun',
 'fjdk fjdk sad lad',
 'link #2 @ 100% (steady)',
 '2 3 3 1 2'
]

export function drawPreview(g:Ctx,id:number,random:()=>number=Math.random){
 g.clearRect(0,0,FIELD_W,FIELD_H)
 const board=id===7?makeGrid(2,random):undefined
 const text=board?board.text:SAMPLES[id]
 const run=new Run(text)
 run.input=text.slice(0,Math.max(1,Math.floor(text.length*.55)))
 run.errors=id===6?1:0
 const required=id===4?18:text.length
 const field=createField(id,text,2,board)
 field.draw(g,{t:1.4,dt:0,now:1500,elapsed:4,run,lvl:2,limit:id===3?30:0,mission:false,required})
}
