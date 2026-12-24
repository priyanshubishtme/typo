import {Scene,Group,PerspectiveCamera,WebGLRenderer,Mesh,SphereGeometry,MeshStandardMaterial,DirectionalLight,AmbientLight,Points,PointsMaterial,BufferGeometry,Float32BufferAttribute,RingGeometry,MeshBasicMaterial,DoubleSide} from 'threepipe'
import {earth} from './earth'
import {main,$,cleanups,data,save} from './state'
import {dice} from './landscape'

// Sizes and distances are compressed so every destination fits a handheld display.
const worlds=[
 ['Mercury','#baa79a','The Sun rises twice in parts of the sky during one sunrise.'],
 ['Venus','#e9bb74','The cloud deck hides a rocky surface.'],
 ['Earth','#779bea','Look for the cloud layer moving over the oceans.'],
 ['Mars','#ca6046','Two tiny moons circle the red planet.'],
 ['Jupiter','#dfaa84','Bands of cloud flow in opposite directions.'],
 ['Saturn','#ffdb9b','The rings are made of countless pieces of ice and rock.'],
 ['Uranus','#70d9e1','Its axis is tilted almost onto its side.'],
 ['Neptune','#587fee','This is the outermost planet in our solar system.']
]
export function orbit(){
 document.title='Typo • Outside the station'
 main.innerHTML=`<section class="airlock">
 <div class="row"><a href="#home">← Return to studio</a><small id="survey"></small></div>
 <div class="spaceView"><canvas aria-label="Rotate the planet by dragging or use the controls below"></canvas>
 <div><h2></h2><p></p></div></div>
 <div class="actions"><button id="spinLeft" aria-label="Turn left">↶</button><button id="farther" aria-label="Zoom out">−</button><button class="btn hot" id="scanWorld">Scan planet</button><button id="closer" aria-label="Zoom in">+</button><button id="spinRight" aria-label="Turn right">↷</button></div>
 <div class="planetList">${worlds.map(([name])=>`<button>${name}</button>`).join('')}</div>
 <p id="reading" role="status"></p></section>`
 const canvas=$<HTMLCanvasElement>('.spaceView canvas')
 const scene=new Scene(),camera=new PerspectiveCamera(38,1,.1,90)
 const root=new Group(),home=new Group()
 scene.add(root);root.add(home)
 home.position.set(-1.04,-2.12,3.59)
 const turn=earth(home)
 const random=dice(703)
 const cloud=new BufferGeometry()
 const coords=Array.from({length:5400},()=>random()*38-19)
 cloud.setAttribute('position',new Float32BufferAttribute(coords,3))
 scene.add(new Points(cloud,new PointsMaterial({size:.021,color:0xd0e2ff})))
 const sun=new DirectionalLight(0xfff2d9,2.5)
 sun.position.set(-3,4,4)
 scene.add(sun,new AmbientLight(0xaabbff,.5))
 const ball=new Mesh(new SphereGeometry(.6,64,40),new MeshStandardMaterial())
 const rings=new Mesh(new RingGeometry(.74,1,96),new MeshBasicMaterial({color:0xf1c68a,side:DoubleSide,transparent:true,opacity:.72}))
 rings.rotation.x=1.29
 root.add(ball,rings)
 let i=2,zoom=2.65,frame=0,last=0
 const buttons=Array.from(main.querySelectorAll<HTMLButtonElement>('.planetList button'))
 let renderer:WebGLRenderer|undefined
 try{renderer=new WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))}
 catch{canvas.hidden=true}
 function draw(time=last){
   camera.position.z=zoom/Math.min(1,camera.aspect)
   turn(time/1000)
   renderer?.render(scene,camera)
 }
 function select(index:number){
   i=index
   const [name,color,fact]=worlds[i]
   home.visible=i===2;ball.visible=!home.visible;rings.visible=i===5
   ball.material.color.set(color);root.rotation.set(0,0,i===5?-.28:0)
   zoom=i===5?3.25:2.65
   $('.spaceView h2').textContent=name
   $('.spaceView p').textContent=fact
   $('.spaceView').style.background=renderer?'':`radial-gradient(circle at 50% 35%,${color},#141533 35%)`
   const count=worlds.filter((_,j)=>data.extra['planet'+j]).length
   $('#survey').textContent='SOLAR SURVEY · '+count+'/8'
   buttons.forEach((b,j)=>{
     b.ariaPressed=String(i===j)
     b.textContent=(data.extra['planet'+j]?'✓ ':'')+worlds[j][0]
   })
   const scanned=!!data.extra['planet'+i]
   $('#scanWorld').textContent=scanned?'Scanned ✓':'Scan '+name
   $<HTMLButtonElement>('#scanWorld').disabled=scanned
   $('#reading').textContent=count===8?'Survey complete. All eight signals are back at the studio.':'Scan all eight planets. Drag to rotate or scroll to zoom.'
   draw()
 }
 buttons.forEach((b,j)=>b.onclick=()=>select(j))
 $('#scanWorld').onclick=()=>{data.extra['planet'+i]=1;save();select(i)}
 function scale(d:number){zoom=Math.max(1.65,Math.min(6,zoom+d));draw()}
 $('#closer').onclick=()=>scale(-.35);$('#farther').onclick=()=>scale(.35)
 $('#spinLeft').onclick=()=>{root.rotation.y-=.4;draw()}
 $('#spinRight').onclick=()=>{root.rotation.y+=.4;draw()}
 let x=0,y=0
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY}
 canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   root.rotation.y+=(e.clientX-x)*.012
   root.rotation.x=Math.max(-1.3,Math.min(1.3,root.rotation.x+(e.clientY-y)*.012))
   x=e.clientX;y=e.clientY;draw()
 }
 canvas.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();scale(Math.sign(e.deltaY)*.2)}}
 const observer=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer?.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()
 })
 observer.observe(canvas)
 select(2)
 function animate(t:number){
   if(t-last>40){draw(t);last=t}
   frame=requestAnimationFrame(animate)
 }
 if(renderer&&data.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(animate)
 cleanups.add(()=>{
   cancelAnimationFrame(frame);observer.disconnect()
   scene.traverse(o=>{
     if(o instanceof Mesh||o instanceof Points){
       o.geometry.dispose();o.material.map?.dispose();o.material.dispose()
     }
   })
   renderer?.dispose()
 })
}
