import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {data} from './state'
export function room(el:HTMLElement,frame:number){
 const gl=document.createElement('canvas').getContext('webgl2',{antialias:data.graphics==='High'})
 if(!gl)return ()=>{}
 const renderer=new T.WebGLRenderer({canvas:gl.canvas as HTMLCanvasElement,context:gl})
 const scene=new T.Scene()
 scene.background=new T.Color('#100c21')
 const camera=new T.PerspectiveCamera(35,2,.1,100)
 const resize=new ResizeObserver(()=>{
   const w=el.clientWidth,h=el.clientHeight
   camera.aspect=w/h
   camera.updateProjectionMatrix()
   renderer.setSize(w,h)
 })
 resize.observe(el)
 renderer.setPixelRatio(data.graphics==='High'?Math.min(devicePixelRatio,2):data.graphics==='Medium'?1:.75)
 const lamp=new T.PointLight('#ff9c56',48,15)
 lamp.position.set(-3,3,4)
 const rim=new T.PointLight('#9076ff',38,16)
 rim.position.set(5,2,2)
 scene.add(lamp,rim,new T.HemisphereLight('#fff4ef','#b4728e',1.3))
 function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,r=.05){
   const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),new T.MeshStandardMaterial({color:c}))
   mesh.position.set(x,y,z)
   scene.add(mesh)
   return mesh
 }
 box(0,-2.07,0,22,.4,9,'#8e4e36')
 box(0,-1.67,0,5,.4,2,'#473040')
 box(0,0,-.3,6.9,3.24,2,'#dfaf82',.21)
 box(-.36,.06,.71,5.72,2.79,.21,'#382136',.12)
 const tex=new T.TextureLoader().load(frame<0?'./cabin.png':'./world.png')
 tex.colorSpace=T.SRGBColorSpace
 tex.magFilter=T.NearestFilter
 if(frame>=0){
   tex.repeat.set(.49,.295)
   tex.offset.set(frame%2*.5+.005,[.688,.382,.025][Math.floor(frame/2)])
 }else{
   tex.repeat.set(.65,.77)
   tex.offset.set(.35,.1)
 }
 const screen=new T.Mesh(new T.PlaneGeometry(5.48,2.54),new T.MeshBasicMaterial({map:tex}))
 screen.position.set(-.36,.06,.823)
 scene.add(screen)
 for(let i=0;i<9;i++)box(2.94,1.23-i*.1,.71,.62,.046,.04,'#211527')
 for(let i=0;i<2;i++){
   const knob=new T.Mesh(new T.CylinderGeometry(.23,.23,.2,32),new T.MeshStandardMaterial({color:'#342841'}))
   knob.rotation.x=Math.PI/2
   knob.position.set(2.95,-i*.64,.82)
   scene.add(knob)
   box(2.95,.1-i*.64,.93,.04,.16,.03,'#eeeecc')
 }
 const led=box(2.95,-1.2,.72,.4,.09,.05,'#6afac3')
 led.material.emissive.set('#33da91')
 for(const side of [-1,1]){
   box(side*5.9,.8,-2.6,.26,9,.6,'#643d48')
   for(let i=0;i<4;i++)box(side*4.45,-1.72+i*.26,.1,1.52,.23,1.7,['#663a53','#91664d','#393658','#82433b'][i]).rotation.y=i*.1
 }
 const planet=new T.Mesh(new T.SphereGeometry(7,48,32),new T.MeshStandardMaterial({color:'#a05ec0',emissive:'#482150'}))
 planet.position.set(-10,-4,-9)
 scene.add(planet)
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1800},()=>Math.random()*40-20),3))
 const sky=new T.Points(stars,new T.PointsMaterial({size:.065,color:'#ffe1a7'}))
 sky.position.z=-25
 scene.add(sky)
 let x=0,y=0
 el.onpointermove=e=>{
   const b=el.getBoundingClientRect()
   x=(e.clientX-b.left)/b.width-.5
   y=(e.clientY-b.top)/b.height-.5
 }
 let live=true
 const start=performance.now()
 tex.onUpdate=()=>{if(live&&!el.firstChild)el.append(renderer.domElement)}
 renderer.setAnimationLoop(()=>{
   const t=data.motion?(performance.now()-start)/1000:10
   const intro=Math.max(0,1-t/1.2)**3
   const z=7.35*Math.max(1,1.82/camera.aspect)
   camera.position.lerp(new T.Vector3(data.motion?x*.95:0,.32+(data.motion?y*.6:0),z),.09)
   if(camera.position.z<z)camera.position.z=z
   camera.position.x+=intro*.13
   camera.position.z+=intro*.44
   camera.lookAt(0,-.07,0)
   sky.rotation.z=t*.008
   led.material.emissiveIntensity=.8+.4*Math.sin(t*4)
   renderer.render(scene,camera)
 })
 return ()=>{
   live=false
   resize.disconnect()
   renderer.setAnimationLoop(null)
   scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Points){o.geometry.dispose();o.material.dispose()}})
   tex.dispose()
   renderer.dispose()
   renderer.forceContextLoss()
 }
}
