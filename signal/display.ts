// The origin is the centre of the active glass. All dimensions are in glass heights.
// Each renderer creates its native geometry and textures from this shared design.
type Surface={name:string,position:{z:number}}
type Part=Surface&{material:{emissive:{set:(value:string)=>unknown}}}
export function display<G,M extends Part>(parent:G,aspect:number,controls:[string,string][],withStand:boolean,parts:{
 group:(parent:G)=>G
 block:(parent:G,x:number,y:number,z:number,w:number,h:number,d:number,r:number,color:string,metal:number)=>M
 image:(parent:G,x:number,y:number,z:number,w:number,h:number,c:HTMLCanvasElement)=>Surface
}){
 const root=parts.group(parent)
 const block=(x:number,y:number,z:number,w:number,h:number,d:number,r:number,color:string,metal=.24,host=root)=>
   parts.block(host,x,y,z,w,h,d,r,color,metal)
 const ink='#211f1e',alloy='#d4c7b5'
 // Tapered back, a recessed edge seam and a brushed champagne front.
 block(0,-.035,-.085,aspect-.06,.98,.112,.045,'#514c48')
 block(0,-.04,-.053,aspect+.059,1.138,.075,.024,'#887f73')
 block(0,-.04,-.028,aspect+.06,1.14,.044,.018,alloy)
 block(0,0,-.006,aspect+.038,1.038,.009,.004,ink,0)
 block(0,0,-.002,aspect+.006,1.006,.003,.001,'#090908',0)
 const rail=-.563
 const foot=parts.group(root)
 if(withStand){
   block(0,-.716,-.089,.202,.32,.048,.018,'#a69985',.24,foot)
   block(0,-.871,-.077,.73,.033,.35,.016,alloy,.24,foot)
   block(0,-.89,-.077,.69,.01,.32,.005,'#35322f',.24,foot)
 }
 function panel(host:G,x:number,y:number,z:number,w:number,h:number,width:number,draw:(ctx:CanvasRenderingContext2D)=>void){
   const canvas=document.createElement('canvas')
   canvas.width=width;canvas.height=96
   draw(canvas.getContext('2d')!)
   return parts.image(host,x,y,z,w,h,canvas)
 }
 panel(root,-aspect/2+.106,rail,.004,.164,.044,360,c=>{
   c.fillStyle=ink;c.font='600 76px Arial';c.fillText('typo',6,69)
   ;['#df5927','#ea9d40','#988458','#56897c'].forEach((color,i)=>{
     c.fillStyle=color;c.fillRect(201+i*29,24,27,44)
   })
 })
 // A single perforation texture replaces hundreds of small meshes.
 const grille=(x:number,w:number)=>panel(root,x,rail,.004,w,.037,Math.round(w*2600),c=>{
   c.fillStyle='#655c51'
   for(let j=0;j<3;j++)for(let i=13;i<c.canvas.width;i+=33){
     c.beginPath();c.arc(i+j%2*16,16+j*32,10,0,Math.PI*2);c.fill()
   }
 })
 const tv=controls.length>3
 grille(-aspect/2+.24+(tv ? .063:.164),tv ? .126:.328)
 if(!tv)grille(aspect/2-.54,.24)
 const buttons=controls.map(([id,icon],i)=>{
   const x=tv?(i<5?(i-2)*.131:aspect/2-.205+(i-5)*.131):aspect/2-.314+i*.12
   const w=.105
   block(x,rail,-.002,w+.009,.068,.012,.006,'#655b50')
   const face=block(x,rail,.006,w,.059,.02,.009,icon==='▶'||icon==='Ⅱ'?'#ef8046':'#332f2c',.1)
   face.name=id
   const mark=panel(root,x,rail,.024,.067,.044,168,c=>{
     c.fillStyle='#fff7e7';c.font='bold 76px "Segoe UI Symbol",Arial';c.textAlign='center'
     c.fillText(icon,84,75)
   })
   mark.name=id
   return {face,mark}
 })
 const lights=Array.from({length:7},(_,i)=>block((tv?aspect/2-.46:0)+i*.022-.066,rail,0,.014,.011,.009,.003,'#403a33'))
 const status=block(aspect/2-.014,rail,0,.027,.011,.009,.003,'#675d50')
 let last=-1
 function update(level:number,on:boolean){
   if(last!==level){
     lights.forEach((m,i)=>m.material.emissive.set(i<level?'#ffb352':'#0c0906'))
     last=level
   }
   status.material.emissive.set(on?'#77f2ba':'#ff8041')
 }
 function press(id:string,down:boolean){
   const b=buttons.find(b=>b.face.name===id)
   if(!b)return
   b.face.position.z=down?0:.006
   b.mark.position.z=down ? .018:.024
   b.face.material.emissive.set(down?'#9d4724':'#000000')
 }
 return {root,foot,buttons,update,press}
}
