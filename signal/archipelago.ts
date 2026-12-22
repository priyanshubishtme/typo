import {Scene,WebGLRenderer,OrthographicCamera,BoxGeometry,InstancedMesh,MeshLambertMaterial,
  Color,HemisphereLight,DirectionalLight,Vector3,Matrix4} from 'three'
import {dice} from './landscape'
import {data} from './state'
import {points} from './memories'

// All terrain, boats and buildings share one draw call. Render only on interaction.
export function islandModel(host:HTMLElement,onLost:()=>void){
 const canvas=document.createElement('canvas')
 if(!canvas.getContext('webgl2',{antialias:true}))throw Error('Use the printed chart')
 const renderer=new WebGLRenderer({canvas,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,data.graphics==='Low'?1:1.5))
 const scene=new Scene()
 scene.background=new Color('#21526c')
 const sun=new DirectionalLight('#ffdfac',2.4)
 sun.position.set(-8,15,6)
 scene.add(new HemisphereLight('#e9f9ff','#9588bc',1.82),sun)
 const camera=new OrthographicCamera(-10,10,6,-6,.1,100)
 const geometry=new BoxGeometry()
 const material=new MeshLambertMaterial()
 const blocks=new InstancedMesh(geometry,material,9500)
 const transform=new Matrix4(),hue=new Color()
 let n=0
 function block(x:number,y:number,z:number,w:number,h:number,d:number,color:string){
   transform.makeScale(w,h,d).setPosition(x,y+h/2,z)
   blocks.setMatrixAt(n,transform)
   blocks.setColorAt(n++,hue.set(color))
 }
 const random=dice(947)
 const sites=points.map(([u,v])=>new Vector3((u-50)*.192,0,(v-45)*.18))
 const pins=[...host.querySelectorAll<HTMLElement>('[data-id]')]
 const levels=[.67,1.03,.75,1.25,.87,1.04,1.4]
 const pine=(x:number,y:number,z:number,s:number)=>{
   block(x,y,z,.08,.25*s,.08,'#633f35')
   for(let i=0;i<3;i++)block(x,y+(.17+.21*i)*s,z,(.47-i*.11)*s,.28*s,(.47-i*.11)*s,['#134a47','#24735a','#46945c'][i])
 }
 for(let x=-43;x<=43;x++)for(let z=-25;z<=25;z++){
   const a=x*.23,b=z*.23
   const distances=sites.map(p=>Math.hypot(p.x-a,p.z-b))
   const d=Math.min(...distances),id=distances.indexOf(d)
   const coast=1.97-d+.22*Math.sin(x*.8)+.18*Math.cos(z*.9)+random()*.23
   if(coast<-.65){
     if(random()<.11)block(a,-.1,b,.26+random()*.31,.025,.045,'#39829a')
     continue
   }
   const top=coast<0?-.05:coast<.3?.05:Math.min(levels[id],.18+Math.floor(coast*4)*.135)
   const color=coast<-.3?'#2b879e':coast<0?'#5ebeb1':coast<.3?'#ffd78e':
     top>1?'#9cba65':random()<.18?'#87ad58':'#72a25c'
   block(a,-.25,b,.231,.25+top,.231,color)
   if(top>.24&&d>.86&&random()<.14)pine(a,top,b,.55+random()*.62)
 }
 const timber='#693d35',white='#fce6b9',red='#cb4331'
 function house(x:number,y:number,z:number,color:string,floors=1){
   const h=floors*.55
   block(x,y,z,1,h,.78,color)
   for(let i=0;i<floors;i++)for(let j=-1;j<=1;j++){
     block(x+j*.29,y+.17+i*.55,z+.399,.19,.23,.028,j===0&&i===0?timber:'#ffe277')
     block(x+.504,y+.17+i*.55,z+j*.24,.025,.23,.15,'#314960')
   }
   for(let l=0;l<5;l++)block(x,y+h+l*.095,z,1.22,.1,1-l*.19,red)
   block(x+.28,y+h+.21,z-.13,.16,.39,.16,timber)
 }
 sites.forEach(({x,z},i)=>{
   const y=levels[i]
   block(x,0,z,1.52,y,1.39,'#94b762')
   if(i<6){
     const next=sites[i+1]
     const distance=Math.hypot(x-next.x,z-next.z)
     const count=Math.floor(distance/.18)
     for(let j=0;j<count;j++){
       const f=j/count,a=x+(next.x-x)*f,b=z+(next.z-z)*f
       const h=y+f*(levels[i+1]-y)+.06+.19*Math.sin(f*Math.PI)
       block(a,h,b,.3,.06,.27,i<data.chapter?'#ffbf58':'#9b6645')
       if(j%4===0)block(a,0,b,.11,h,.11,timber)
     }
   }
   if(i===0||i===3)house(x,y,z,i?'#fad28f':'#e39e6b',i?1:2)
   if(i===1||i===5){
     for(let j=0;j<5;j++)block(x,y+j*.3,z,.49-.07*j,.3,.49-.07*j,j%2?white:red)
     block(x,y+1.5,z,.08,.55,.08,'#413548')
     block(x,y+2,z,.19,.19,.19,'#ff9951')
     for(let j=-1;j<=1;j++)block(x+j*.33,y+1.54,z,.29,.07,.08,white)
   }
   if(i===2){
     block(x,y,z,1.38,.45,.65,'#ed8734')
     block(x,y+.45,z,1.39,.12,.69,white)
     for(let j=-2;j<=2;j++)block(x+j*.25,y+.2,z+.33,.21,.18,.02,'#285174')
     for(const k of [-1,1])block(x+k*.45,y,z+.33,.23,.22,.09,'#28213b')
   }
   if(i===4){
     for(let j=0;j<7;j++)block(x,y+j*.12,z,1.48-j*.2,.125,.97,'#ff9a3f')
     block(x,y,z+.49,.36,.53,.05,timber)
   }
   if(i===6){
     for(let j=0;j<4;j++)block(x,y+j*.46,z,.77-j*.09,.46,.77-j*.09,j%2?red:white)
     block(x,y+1.84,z,.87,.12,.87,timber)
     block(x,y+1.96,z,.54,.45,.54,'#ffde65')
     block(x,y+2.41,z,.78,.14,.78,red)
     block(x,y+2.55,z,.36,.19,.36,red)
   }
 })
 for(const [x,z] of [[-6,-4],[6,3.6],[-1,6]]){
   block(x,0,z,1.35,.25,.48,timber)
   block(x,.25,z,.05,1.38,.05,timber)
   for(let j=0;j<8;j++)block(x-.32+j*.02,.41+j*.14,z,.58-j*.07,.14,.045,white)
 }
 blocks.count=n
 scene.add(blocks)
 const anchor=new Vector3()
 let angle=.16,tilt=.87,zoom=1,raf=0
 function draw(){
   raf=0
   const w=host.clientWidth,h=host.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   const half=Math.max(11.2,11.1*w/h*(.58+.42*Math.abs(Math.sin(angle)))*Math.sin(tilt))/zoom
   camera.left=-half;camera.right=half;camera.top=half*h/w;camera.bottom=-camera.top
   camera.position.set(26*Math.sin(angle)*Math.cos(tilt),26*Math.sin(tilt),26*Math.cos(angle)*Math.cos(tilt))
   camera.lookAt(0,.36,0)
   camera.updateProjectionMatrix()
   renderer.render(scene,camera)
   sites.forEach((p,i)=>{
     anchor.copy(p)
     anchor.y=levels[i]+[2,2.55,.99,1.67,1.23,2.55,3.2][i]
     anchor.project(camera)
     pins[i].style.left=100*Math.min(.96,Math.max(.04,.5+anchor.x*.5))+'%'
     pins[i].style.top=100*Math.min(.93,Math.max(.07,.5-anchor.y*.5))+'%'
   })
 }
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(draw)}
 const resize=new ResizeObserver(schedule)
 resize.observe(host)
 let px=0,py=0
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);px=e.clientX;py=e.clientY}
 canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   angle-=(e.clientX-px)*.009
   tilt=Math.min(1.45,Math.max(.51,tilt+(e.clientY-py)*.006))
   px=e.clientX;py=e.clientY;schedule()
 }
 canvas.addEventListener('webglcontextlost',onLost)
 canvas.className='relief'
 host.prepend(canvas)
 draw()
 return {
   turn(dir:number){
     if(!dir){angle=.16;tilt=.87;zoom=1}
     else if(Math.abs(dir)===1)angle+=dir*Math.PI/6
     else zoom=Math.max(.7,Math.min(1.45,zoom+Math.sign(dir)*.12))
     schedule()
   },
   dispose(){
     canvas.removeEventListener('webglcontextlost',onLost)
     resize.disconnect()
     cancelAnimationFrame(raf)
     blocks.dispose();geometry.dispose();material.dispose();renderer.dispose();renderer.forceContextLoss()
     canvas.remove()
   }
 }
}
