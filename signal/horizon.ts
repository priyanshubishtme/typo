import {dice,surface} from './landscape'
import {cleanups} from './state'

// The scenery is rasterized once, independent of device pixel ratio.
export function horizon(canvas:HTMLCanvasElement,motion:boolean){
 const w=768,h=324,random=dice(243),base=surface(w,h)
 canvas.width=w;canvas.height=h
 let c=base
 function box(x:number,y:number,a:number,b:number,color:string){
   c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))
 }
 function glow(x:number,y:number,r:number,color:string){
   const gradient=c.createRadialGradient(x,y,0,x,y,r)
   gradient.addColorStop(0,color);gradient.addColorStop(1,color.slice(0,7)+'00')
   c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(x:number,y:number,r:number,color:string){
   box(x-r,y,r*2+1,1,color);box(x,y-r-1,1,2*r+3,color)
   if(r>=2)box(x-1,y-1,3,3,color)
   glow(x,y,4*r,color+'66')
 }
 function stroke(x:number,y:number,u:number,v:number,color:string,size=1){
   const d=Math.max(1,Math.abs(u-x),Math.abs(v-y))
   for(let i=0;i<=d;i++)box(x+(u-x)*i/d,y+(v-y)*i/d,size,size,color)
 }
 function oval(x:number,y:number,rx:number,ry:number,col:string){
   for(let j=-ry;j<=ry;j++){
     const d=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)))
     box(x-d,y+j,d*2+1,1,col)
   }
 }
 const sky=c.createLinearGradient(0,0,0,226)
 ;['#0d1132','#25205c','#563585','#aa528d','#fa817b','#ffd093'].forEach((v,i)=>sky.addColorStop(i/5,v))
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 glow(548,112,206,'#fa6ea440');glow(444,215,137,'#ffb267bc')
 for(let i=0;i<1700;i++){
   const x=random()*w,y=random()*201
   box(x,y,1,1,['#c5b9ff66','#fdd7ab99','#e4d2fd55','#b384ec99'][i%4])
 }
 for(let i=0;i<29;i++)star(random()*w,random()*147,1,i%3?'#ffe3ba':'#b6dffd')
 for(const [x,y] of [[391,44],[607,51],[728,34],[427,136],[81,30],[670,124],[352,111]])star(x,y,2,'#ffeacf')
 // A ringed planet with a stepped terminator and light through the near rings.
 const px=524,py=93,rad=58
 glow(px,py,127,'#ff897e74')
 function rings(front:boolean){
   for(let i=0;i<13;i++){
     if([3,8,9].includes(i))continue
     const tint=front?['#f59292','#ffcc99','#ffdfab','#ffb790'][i%4]:'#c77297'
     for(let k=0;k<=620;k++){
       const a=Math.PI*k/620+(front?0:Math.PI)
       const x=Math.cos(a)*(103+i*2),y=Math.sin(a)*(14+i*.35)
       box(px+x,py+y-.32*x,1,1,tint)
     }
   }
 }
 rings(false)
 const shades=['#fff1ba','#ffda98','#ffaf7c','#ff8776','#ee697f','#c05186','#984784','#663c83','#553176']
 for(let j=-rad;j<=rad;j++){
   const width=Math.round(Math.sqrt(rad*rad-j*j))
   for(let i=-width;i<=width;i++){
     const f=(j-i*.3+rad)*.063
     const band=f+.68*Math.sin(f*2.3)+.31*Math.sin(f*7)+.11*Math.sin(f*21)
     const edge=Math.hypot(i,j)
     const shadow=(i*.6+j*.28)-.46*Math.sqrt(Math.max(0,rad*rad-edge*edge))
     const n=Math.min(8,Math.max(0,Math.floor(band+(shadow>5?2:shadow>0?1:0)+random()*.31)))
     box(px+i,py+j,1,1,edge>rad-2&&shadow<-5?'#ffe9b3':shades[n])
   }
 }
 rings(true)
 glow(483,60,51,'#fff7a139')
 // Wind-swept clouds, stacked ridges, then the lake and its broken reflection.
 for(let j=0;j<34;j++){
   const x=280+random()*500,y=117+random()*80
   const r=random()*37+10
   const shade=y<154?'#784484':'#ca5981'
   for(let i=0;i<10;i++){
     const o=random()*2-1,d=1+Math.floor(random()*r*(1-Math.abs(o))*.55)
     box(x+o*r,y-d,r*.76,d,shade)
     box(x+o*r,y-d,r*.56,1,y<154?'#af548f':'#fa827e')
   }
   box(x-r*1.5,y,r*3.4,2,shade);box(x-r*.6,y+5,r*2,1,'#ffab8666')
 }
 const hills=(points:number[],y:number,x:number)=>{
   const v=x/(w+1)*(points.length-1),i=Math.floor(v),q=v-i
   return Math.round(y+points[i]*(1-q)+points[i+1]*q+Math.sin(x*.133)*2+Math.sin(x*.34)+random()*2)
 }
 const ridge=(points:number[],base:number,shade:string,lit:string,high=0)=>{
   for(let x=0;x<w;x++){
     const y=hills(points,base,x)
     box(x,y,1,h-y,shade)
     if(high&&random()<.65)pine(x,y+3,Math.round(high*(.2+.8*random())),shade)
     if(!high&&random()<.7)box(x,y,1,random()*4,lit)
   }
 }
 function pine(x:number,y:number,r:number,tint:string){
   box(x,y-r,r>40?3:1,r,tint)
   for(let i=1;i<r*.89;i++){
     const d=(i%Math.ceil(r/5))/r*.28+.08+random()*.14
     box(x-i*d,y-r+i,2*i*d+1,1,tint)
   }
 }
 ridge([0,0,-7,1,9,0,-1,9,0,-28,-5,-17,5,-8,-26,-9,-52,-28],206,'#995380','#e47682')
 ridge([0,0,-8,8,6,-7,-20,-15,0,-14,5,11,-5,-16,6,-29,-25,-32],211,'#643e78','#a45984')
 box(0,224,w,100,'#784b83')
 for(let i=0;i<2400;i++){
   const x=random()*w,y=224+random()*60
   const lit=Math.abs(x-469)<(y-224)*.83+random()*35
   box(x,y,1+random()*15,1,lit?'#ffaa85':'#d76f9244')
 }
 ridge([0,-13,2,-33,4,-27,-37,-27,-10,7,16,26,48,37,9,-16,-3,-25,-14],229,'#3a2b62','',7)
 ridge([0,20,-10,-37,-47,-23,-32,-5,2,10,27,40,63,38,9,-6,-10,-42],248,'#211f46','',13)
 for(let j=0;j<280;j++){
   const x=343+random()*195,y=250+random()*14
   if((x<426||x>492)&&random()>.7)box(x,y,1,1,'#ffb275')
 }
 // Foreground basalt ledge, broken highlights and alpine foliage.
 for(let i=0;i<20;i++)pine(691+random()*105,236,20+random()*79,'#151634')
 for(let x=542;x<w;x++){
   const d=x-542
   const y=Math.round(229+Math.max(0,16-d*.54)+4*Math.sin(x*.066)+Math.sin(x*.16)*2+random()*2)
   box(x,y,1,h-y,'#10112a')
   box(x,y,1,2+random()*4,'#864362')
   if(random()<.71)box(x,y,1,1,'#fb9773')
   if(x<565)box(x,y,1,66-(x-542)*2,'#40234b')
 }
 for(let j=0;j<170;j++){
   const x=530+random()*235,y=240+random()*70
   const d=4+random()*18
   for(let k=0;k<d;k++)box(x+k*.56,y+k,d-k*.4,1,k===0?'#6e3d65':j%2?'#1c193a':'#12132d')
 }
 for(let i=0;i<34;i++)pine(696+random()*85,256,40+random()*94,'#0b0e24')
 for(let i=0;i<150;i++){
   const x=657+random()*111,y=238+random()*17
   stroke(x,y,x+random()*9-3,y-5-random()*14,'#0c1028',2)
   if(i%6===0)box(x,y-8,2,2,'#fc9c78')
 }
 for(let i=0;i<70;i++)pine(random()*376,334,13+random()*83,'#0b0e24')
 for(let i=0;i<46;i++)pine(265+random()*302,360,25+random()*48,'#0b0e24')
 // Astronaut perched on the cliff, facing the lake.
 const ink='#16162f',cream='#fff1cc',ice='#b9aed3',steel='#635584',rust='#ef654d',gold='#ffbd80'
 const suit=(x:number,y:number,a:number,b:number)=>{
   box(x-2,y-2,a+4,b+4,ink);box(x,y,a,b,steel);box(x,y,a-4,b-3,ice)
   box(x,y,a-7,4,cream);box(x,y,2,b-4,gold)
 }
 c.save();c.translate(591,218)
 suit(15,-41,20,44);box(23,-35,11,14,ink);box(25,-33,6,3,rust)
 for(let i=0;i<3;i++)box(26,-18+i*4,8,2,ink)
 box(29,-65,2,23,ink);box(29,-66,2,2,gold)
 suit(-22,-40,42,45);box(-21,-13,41,7,ink)
 suit(-42,-4,54,15);suit(-49,0,13,25)
 box(-52,19,19,10,ink);box(-58,24,16,6,ink);box(-57,23,8,2,ice)
 suit(-40,4,19,26);suit(-35,0,43,15)
 box(-42,24,23,12,ink);box(-47,30,13,6,ink);box(-45,29,9,2,ice)
 box(-40,13,15,5,rust);box(-40,15,5,2,gold)
 suit(-9,-34,19,30);box(-9,-23,15,5,rust);box(-7,-32,6,5,cream)
 suit(-21,-10,24,10);oval(-24,-5,6,6,ink)
 box(-23,-44,41,8,ink);box(-21,-42,37,6,rust);box(-21,-42,30,2,gold)
 oval(-6,-62,28,25,ink);oval(-6,-63,26,23,steel)
 oval(-9,-65,23,21,ice);oval(-11,-69,20,17,cream)
 oval(-17,-62,18,17,ink);oval(-18,-63,16,14,'#292549')
 oval(-19,-64,13,11,'#111733');box(-31,-57,22,3,'#d05268')
 box(-29,-54,18,3,'#fc9760');box(-27,-51,14,2,gold)
 box(-30,-66,2,8,'#ffd8b2');box(-28,-69,3,4,cream);box(-24,-71,5,2,cream)
 oval(6,-60,8,10,ink);oval(6,-60,6,8,ice);box(3,-65,5,10,steel);box(3,-64,3,7,cream)
 box(14,-54,5,3,ink);box(8,-46,5,2,rust)
 // Dot, the station cat.
 oval(56,-2,9,14,ink);oval(53,-14,10,8,ink)
 for(let i=0;i<7;i++){box(44,-25+i,i+1,1,ink);box(61-i,-25+i,i+1,1,ink)}
 box(45,-15,2,3,gold);box(51,-15,2,3,gold);box(47,-8,13,2,rust)
 c.restore()
 c=canvas.getContext('2d')!
 function draw(t:number){
   c.drawImage(base.canvas,0,0)
   for(let j=0;j<18;j++){
     const x=310+j*201%451,y=8+j*89%133
     if(Math.sin(t*2+j*7)>.72)star(x,y,1,'#ffeecc')
   }
   for(let i=0;i<3;i++){
     const v=(t*.17+i*.37+.08)%1
     if(v<.33){
       const x=491+i*108-v*323,y=10+v*151
       for(let k=0;k<48;k++)box(x+k,y-k*.47,1,1,k<4?'#fff5cd':k<19?'#ffab9a':'#ff99b066')
     }
   }
   for(let j=0;j<52;j++){
     const y=176-j*.31+Math.sin(j*.18-t*4)*j*.093
     box(604+j,y,1,7-j*.078,'#a13253');box(604+j,y,1,4-j*.046,rust)
     box(604+j,y,1,1,'#ff9561')
   }
   for(let j=0;j<21;j++)box(651+j,224-j*.55+Math.sin(t*2+j/5)*j*.24,3,3,ink)
   if(Math.sin(t*2)>.3)glow(621,152,7,'#ff7959a1')
 }
 let frame=0,last=0,visible=true
 function tick(ms:number){
   if(ms-last>65){draw(ms/1000);last=ms}
   frame=requestAnimationFrame(tick)
 }
 function run(){
   cancelAnimationFrame(frame)
   if(visible&&motion&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()})
 observer.observe(canvas)
 document.addEventListener('visibilitychange',run)
 draw(0)
 cleanups.add(()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',run)})
 return ()=>{motion=!motion;run();return motion}
}
