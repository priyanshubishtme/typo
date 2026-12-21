import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {rows,base,finger} from './engine'
import {colors,data} from './state'

export function desk(el:HTMLElement,gl:WebGL2RenderingContext){
  const renderer=new T.WebGLRenderer({canvas:gl.canvas as HTMLCanvasElement,context:gl,alpha:true})
  el.replaceChildren(renderer.domElement)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(34,1,.1,120)
  renderer.setPixelRatio(data.graphics==='High'?Math.min(devicePixelRatio,2):data.graphics==='Medium'?1:.75)
  const resize=new ResizeObserver(()=>{
    camera.aspect=el.clientWidth/el.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(el.clientWidth,el.clientHeight)
  })
  resize.observe(el)
  const light=new T.DirectionalLight(0xffd3ac,2.4)
  light.position.set(-6,10,-5)
  scene.add(light,new T.HemisphereLight(0xffefff,0x965198,1.65))
  function block(x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=.09){
    const obj=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),new T.MeshStandardMaterial({color}))
    obj.position.set(x,y,z)
    scene.add(obj)
    return obj
  }
  block(0,-.81,0,70,.5,28,'#261a2b')
  block(0,-.48,0,23,.13,8.2,'#111322')
  block(0,-.26,0,16.3,.6,5.95,'#14131c',.22)
  block(0,.04,0,16.18,.17,5.86,'#454251')
  block(0,.14,0,15.6,.09,5.23,'#0c0a13')
  block(0,-.09,2.97,14,.045,.04,'#ffa662')
  for(const side of [-1,1]){
    for(let i=0;i<9;i++)block(side*9,.03,i*.29-1.2,1.05,.16,.14,'#474251')
    for(let i=0;i<4;i++)block(side*9+i*.26-.4,.14,1.85,.16,.1,.16,i<2?'#4bdab1':'#fb8954')
  }
  const caps=new Map<string,ReturnType<typeof block>>()
  function makeCap(x:number,z:number,ch:string,w=1,dark=false){
    const accent=ch==='esc'||ch==='enter'
    const cap=block(x,.4,z,w-.055,.44,.945,accent?'#e76f43':dark?'#262634':'#c3bfc0')
    const top=block(0,0,0,w-.15,.145,.83,accent?'#ff9460':dark?'#393949':'#fffbef')
    cap.add(top)
    top.position.set(0,.19,-.025)
    caps.set(ch,cap)
    const c=document.createElement('canvas')
    c.width=128*w
    c.height=128
    const ctx=c.getContext('2d')!
    ctx.fillStyle=dark?'#fff8eb':'#171526'
    ctx.font=ch.length>1?'bold 36px monospace':'bold 62px monospace'
    ctx.textAlign='center'
    ctx.fillText(ch.toUpperCase(),64*w,78)
    if(ch.length===1){
      ctx.fillStyle=colors[finger(ch)]
      ctx.fillRect(64*w-24,99,48,11)
    }
    const tex=new T.CanvasTexture(c)
    tex.colorSpace=T.SRGBColorSpace
    const label=new T.Mesh(new T.PlaneGeometry(w-.16,.81),new T.MeshBasicMaterial({map:tex,transparent:true}))
    label.rotation.x=-Math.PI/2
    label.position.y=.265
    cap.add(label)
  }
  rows.slice(0,4).forEach((line,row)=>[...line].forEach((ch,col)=>
    makeCap(col+[-7,-5.75,-5.5,-5][row],row-2,ch,1,!row)))
  makeCap(6.5,-2,'delete',2,true)
  makeCap(-6.875,-1,'tab',1.25,true)
  makeCap(7.125,-1,'|',.75,true)
  makeCap(-6.75,0,'caps',1.5,true)
  makeCap(6.25,0,'enter',2.5,true)
  makeCap(-6.5,1,'shift',2,true)
  makeCap(6,1,'shift ',3,true)
  makeCap(0,2,' ',7)
  ;['esc','ctrl','alt','fn','←','↑','↓','→'].forEach((k,i)=>makeCap(i<4?i-7:i,2,k,1,true))
  const digits='asdf  jkl;'.split('').map((k,i)=>{
    const p=caps.get(k)!.position.clone()
    if(k===' ')p.x=i===4?-1.5:1.5
    const sign=i<5?-1:1
    const root=new T.Vector3(sign*3.15+(i%5-2)*.56,1.2,3.75)
    const hand=new T.Mesh(new T.CapsuleGeometry(.22,1,5,10),
     new T.MeshStandardMaterial({color:'#ffe4ce',transparent:true,opacity:.22,depthWrite:false}))
    hand.visible=data.hands
    scene.add(hand)
    return {hand,p,root,tip:p.clone(),id:i>4?i-1:i}
  })
  if(data.hands)for(const side of [-1,1]){
    const palm=block(side*3.15,1.15,4.68,3.3,.76,2.2,'#ffe0c9',.38)
    palm.material.transparent=true
    palm.material.opacity=.28
    block(side*3.15,1,6.6,3.55,1.1,2,'#38374f')
  }
  const axis=new T.Vector3(0,1,0),delta=new T.Vector3()
  let next='',pressed='',until=0
  const start=performance.now()
  renderer.setAnimationLoop(()=>{
    const t=performance.now()
    const intro=data.motion?Math.max(0,1-(t-start)/850)**3:0
    const zoom=Math.max(1,2.85/camera.aspect)
    camera.position.set(3*intro,(10.6+intro*3)*zoom,5.2*zoom)
    camera.lookAt(0,0,0)
    for(const [key,cap] of caps){
      const down=pressed===key&&until>t
      cap.position.y=down?.24:.43
      const light=down?'#ff9855':next===key?'#18b693':'#000000'
      cap.material.emissive.set(light)
      ;(cap.children[0] as typeof cap).material.emissive.set(light)
    }
    digits.forEach(({hand,p,tip,root,id},i)=>{
      const target=id===finger(next)&&i!==5&&next!==' '?caps.get(next)?.position:p
      tip.lerp(target??p,data.motion?.3:1)
      tip.y=until>t&&finger(pressed)===id?.72:1
      hand.position.lerpVectors(root,tip,.5)
      delta.subVectors(tip,root)
      hand.scale.y=delta.length()*.82
      hand.quaternion.setFromUnitVectors(axis,delta.normalize())
    })
    renderer.render(scene,camera)
  })
  return {
    update(k:string,ch:string){next=base(ch);pressed=base(k);until=performance.now()+135},
    dispose(){
      resize.disconnect()
      renderer.setAnimationLoop(null)
      scene.traverse(o=>{
        if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}
      })
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
