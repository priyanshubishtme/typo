import {PlaneGeometry,MeshBasicMaterial,CanvasTexture,Quaternion,BufferGeometry,BufferAttribute,Color,Group,Mesh,MeshStandardMaterial,Vector3,SphereGeometry} from 'threepipe'
import {surface} from './landscape'
import {FINGERS,shiftSideForChar,type FingerId} from '../legacy/src/engine/keyboard'
import {keyLocalPosition,KEY_TOP_Y} from '../legacy/src/three/keyboard3d'

// A continuous skin over a tapered palm and individual bent fingers.
// Coordinates are in keyboard space. Along +Z is towards the player.
type Ring=[number,number,number,number,number]
const circle=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])
function loft(parent:Group,n:number,material:MeshStandardMaterial,digit=false){
 const slices=circle.length
 const geo=new BufferGeometry()
 const attr=new BufferAttribute(new Float32Array(n*slices*3),3)
 const indices=[]
 for(let row=0;row<n-1;row++)for(let j=0;j<slices;j++){
   const a=row*slices+j,b=row*slices+(j+1)%slices
   indices.push(a,b,a+slices,b,b+slices,a+slices)
 }
 geo.setIndex(indices)
 geo.setAttribute('position',attr)
 const surface=new Mesh(geo,material)
 surface.frustumCulled=false
 parent.add(surface)
 return (rings:Ring[])=>{
   for(let row=0;row<n;row++){
     const [x,y,z,w,h]=rings[row]
     const before=rings[Math.max(0,row-1)],after=rings[Math.min(n-1,row+1)]
     // Transport each cross section along the finger, including the steep fingertip.
     const dx=after[0]-before[0],dz=after[2]-before[2],dy=digit?after[1]-before[1]:0
     const flat=Math.max(.00001,Math.hypot(dx,dz)),length=Math.hypot(flat,dy)
     const sx=dx/flat,cz=dz/flat,up=dy/length
     for(let i=0;i<slices;i++){
       const a=w*circle[i][0],b=h*circle[i][1]
       attr.setXYZ(row*slices+i,x+a*cz-b*sx*up,y+b*flat/length,z-a*sx-b*cz*up)
     }
   }
   attr.needsUpdate=true
   geo.computeVertexNormals()
 }
}
function shell(root:Group,color:string,rows:Ring[]){
 loft(root,rows.length,new MeshStandardMaterial({color,roughness:.81}))(rows)
}
const skin='#d49570'
const dims=[.04,.52,.82,.89,.91,.89,.96,1,.97,.99,1.05,1.07,1.12]
const axes=['x','y','z'] as const
function damp(point:Vector3,velocity:Vector3,target:Vector3,dt:number,omega:number){
 const decay=Math.exp(-omega*dt)
 for(const axis of axes){
   const d=point[axis]-target[axis]
   const slope=velocity[axis]+omega*d
   point[axis]=target[axis]+(d+slope*dt)*decay
   velocity[axis]=(velocity[axis]-slope*omega*dt)*decay
 }
}
function contactShadow(root:Group){
 const ctx=surface(64,64)
 const grad=ctx.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#2108089c')
 grad.addColorStop(.55,'#21080856')
 grad.addColorStop(1,'#21080800')
 ctx.fillStyle=grad
 ctx.fillRect(0,0,64,64)
 const m=new Mesh(new PlaneGeometry(.485,.374),new MeshBasicMaterial({
   map:new CanvasTexture(ctx.canvas),transparent:true,depthWrite:false,toneMapped:false
 }))
 m.rotation.x=-Math.PI/2
 root.add(m)
 return m
}
function digit(hand:Group,name:FingerId,home:string,x:number,y:number,z:number,width:number){
 const thumb=name==='th'
 const surface=new MeshStandardMaterial({color:skin,roughness:.9,transparent:false})
 const updateSkin=loft(hand,dims.length,surface,true)
 const tint=new Color(FINGERS[name].color)
 const nail=new Mesh(new SphereGeometry(1,18,12),new MeshStandardMaterial({color:'#efbe99',roughness:.55}))
 nail.scale.set(width*.59,.003,width*.68)
 hand.add(nail)
 const pos=keyLocalPosition(home)!
 const rest=new Vector3(thumb?x*.42:pos.x,.078,thumb ? .194:pos.z+.036)
 const tip=rest.clone()
 const start=new Vector3(x,y,z)
 const aim=rest.clone()
 const rings:Ring[]=dims.map(d=>[0,0,0,width*d,width*d*.88])
 const velocity=new Vector3()
 const origin=new Vector3()
 let curl=0
 const hit=new Vector3()
 let pressed=0,force=0,correct=true
 return {
   name,rest,hit,
   get pressing(){return pressed>0},
   reach:(goal:Vector3|null,dt:number,pivot:Vector3,offset:Vector3,inverse:Quaternion,guide:boolean)=>{
     const down=pressed>0
     pressed=Math.max(0,pressed-dt)
     force=Math.max(0,force-dt*6)
     const focus=down||!!goal
     // Active tips are pinned in keyboard space. Resting fingers follow the palm.
     if(focus){
       aim.copy(down?hit:goal!)
       aim.sub(offset).applyQuaternion(inverse).add(pivot)
     }else{
       origin.copy(rest).sub(offset).applyQuaternion(inverse).add(pivot)
       aim.copy(rest).lerp(origin,.29)
     }
     const phase=1-pressed/.104
     const contact=down?Math.sin(Math.PI*phase):0
     // Match the key travel, then lift on the return stroke.
     aim.y-=contact*.011
     damp(tip,velocity,aim,dt,down?98:39)
     const speed=Math.hypot(velocity.x,velocity.z)
     const distance=Math.hypot(start.x-tip.x,start.z-tip.z)
     const bend=Math.max(-.014,Math.min(.033,(.17-distance)*.32))
     curl+=((thumb?.011:.056+bend)+Math.min(.028,speed*.016)-contact*.009-curl)*(1-Math.exp(-dt*30))
     // Cubic profile with a steep distal phalanx and a relaxed knuckle at the palm.
     for(let i=0;i<rings.length;i++){
       const t=i/(rings.length-1),u=1-t
       const arch=3*t*u*(1.63*u+1.08*t)
       const path=thumb?t:t*(.35+t*(1.36-.71*t))
       const r=rings[i]
       r[0]=tip.x+(start.x-tip.x)*path+(thumb?(start.x>0?-1:1)*.013:0)*4*t*u
       r[1]=tip.y+(start.y-tip.y)*t+curl*arch
       r[2]=tip.z+(start.z-tip.z)*path
     }
     updateSkin(rings)
     const normalAngle=Math.atan2(rings[4][1]-rings[2][1],Math.hypot(rings[4][0]-rings[2][0],rings[4][2]-rings[2][2]))
     const heading=Math.atan2(start.x-tip.x,start.z-tip.z)
     const radius=width*.78
     const shift=Math.sin(normalAngle)*radius
     nail.position.set(rings[3][0]-Math.sin(heading)*shift,rings[3][1]+Math.cos(normalAngle)*radius,rings[3][2]-Math.cos(heading)*shift)
     nail.rotation.set(-normalAngle,heading,0,'YXZ')
     nail.material.color.set('#efa797')
     if(guide)nail.material.color.lerp(tint,focus?.86:.12)
     nail.material.emissive.copy(tint)
     nail.material.emissiveIntensity=focus?.47:0
     if(force>0){
       nail.material.emissive.set(correct?'#ffd569':'#ff3c38')
       nail.material.emissiveIntensity=force
     }

   },
   tap:(ok:boolean,x:number,z:number)=>{
     hit.set(thumb?rest.x:x,KEY_TOP_Y+.019,z+.014)
     pressed=.104
     force=1
     correct=ok
   }
 }
}
function model(parent:Group,side:number){
 const center=side<0?-.241:.232
 const pivot=new Vector3(center,.103,.327)
 const wrist=new Group(),body=new Group()
 wrist.position.copy(pivot)
 body.position.copy(pivot).negate()
 wrist.add(body)
 parent.add(wrist)
 const shadow=contactShadow(parent)
 const parts=side<0?['a','s','d','f']:['j','k','l',';']
 const names:FingerId[]=side<0?['l1','l2','l3','l4']:['r4','r3','r2','r1']
 shell(body,skin,[
   [center,.124,.139,0,0],
   [center,.123,.169,.114,.028],
   [center,.127,.201,.134,.041],
   [center,.121,.235,.137,.049],
   [center,.112,.27,.128,.052],
   [center+side*.009,.106,.317,.113,.052],
   [center+side*.016,.091,.368,.093,.051],
   [center+side*.024,.086,.439,.086,.05]
 ])
 shell(body,'#ede4d2',[
   [center+side*.014,.095,.329,.102,.056],
   [center+side*.016,.095,.34,.119,.069],
   [center+side*.022,.086,.402,.128,.072],
   [center+side*.028,.081,.41,.117,.065]
 ])
 shell(body,'#9e5b38',[
   [center+side*.018,.094,.35,.122,.071],
   [center+side*.019,.093,.356,.123,.072]
 ])
 shell(body,'#37372f',[
   [center+side*.025,.08,.39,.115,.061],
   [center+side*.035,.075,.419,.14,.075],
   [center+side*.056,.055,.49,.143,.086],
   [center+side*.15,.015,.79,.169,.105]
 ])
 const digits=parts.map((home,i)=>{
   const joint=side<0?i:3-i
   return digit(body,names[i],home,center+(i-1.5)*.064,.13,
     [.224,.195,.183,.198][joint],[.021,.024,.026,.025][joint])
 })
 digits.push(digit(body,'th','Space',center-side*.098,.097,.268,.034))
 return {wrist,digits,pivot,side,shadow,inverse:new Quaternion(),target:new Vector3(),velocity:new Vector3()}
}
export class Hands3D{
 readonly group=new Group()
 private hands=[model(this.group,-1),model(this.group,1)]
 private guide=true
 private active:FingerId|null=null
 private point=new Vector3()
 private assistant:FingerId|null=null
 private lastHand=0
 private modifier=new Vector3()
 private restTime=0
 private reduced=false
 setReduced(b:boolean){this.restTime=0;this.reduced=b}
 setExpectedFinger(k:FingerId|null,p?:{x:number,z:number}|null,ch=''){
   const shift=shiftSideForChar(ch)
   this.assistant=shift?(shift==='ShiftLeft'?'l1':'r1'):null
   const other=shift&&keyLocalPosition(shift)
   if(other)this.modifier.set(other.x,.067,other.z+.016)
   this.restTime=0
   this.active=k
   if(p)this.point.set(p.x,.071,p.z+.018)
 }
 tap(f:FingerId,ok:boolean,id?:string){
   const pos=id?keyLocalPosition(id):null
   if(!pos||this.reduced)return
   this.restTime=0
   for(const h of this.hands)for(const d of h.digits){
     if(d.name===f&&(f!=='th'||h.side<0)){d.tap(ok,pos.x,pos.z);this.lastHand=h.side}
   }
 }
 setVisible(b:boolean){this.group.visible=b}
 setGuide(b:boolean){this.guide=b}
 update(dt:number){
   if(!this.group.visible||this.restTime>1)return
   this.restTime+=this.reduced?2:Math.min(.05,dt)
   dt=this.reduced?1:Math.min(dt,.045)
   for(const h of this.hands){
     const assist=this.assistant?.startsWith(h.side<0?'l':'r')
     const active=assist?this.assistant:this.active
     const goal=assist?this.modifier:this.point
     const next=h.digits.find(d=>d.name===active&&(active!=='th'||h.side<0))
     const pressed=h.digits.find(d=>d.pressing)
     const digit=pressed??next
     const aim=pressed?.hit??(next?goal:undefined)
     const stretch=!!digit&&!!aim&&digit.name!=='th'
     const reach=stretch?Math.min(.061,(aim.z-digit.rest.z)*.74):0
     const dx=stretch?(aim.x-digit.rest.x)*.74:0
     const press=!!pressed&&this.lastHand===h.side
     const lift=-Math.min(0,reach)*.26+(press?-.009:0)
     h.target.copy(h.pivot)
     h.target.x+=dx+(digit?.name==='th'?-h.side*.012:0)
     h.target.y+=lift
     h.target.z+=reach
     damp(h.wrist.position,h.velocity,h.target,dt,30)
     const ease=1-Math.exp(-dt*15)
     const angles=h.wrist.rotation
     angles.x+=(-reach*.47-angles.x)*ease
     angles.y+=(-dx*.81-angles.y)*ease
     angles.z+=(-dx*.37-angles.z)*ease
     h.inverse.copy(h.wrist.quaternion).invert()
     h.shadow.position.set(h.wrist.position.x,KEY_TOP_Y+.003,h.wrist.position.z-.164)
     for(const d of h.digits)d.reach(d===next?(active==='th'?d.rest:goal):null,dt,h.pivot,h.wrist.position,h.inverse,this.guide)
   }
 }
}
