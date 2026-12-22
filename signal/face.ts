import {BufferGeometry,BufferAttribute,Color,DoubleSide,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry} from 'threepipe'
import {delivery,poses,pulse,type Mood} from './performance'

const sphere=new SphereGeometry(1,28,18)
function oval(parent:Group,col:string,x:number,y:number,z:number,w:number,h:number,d:number,shine=false){
 const material=new MeshStandardMaterial({color:col,roughness:shine?.24:.68})
 const obj=new Mesh(sphere,material)
 obj.position.set(x,y,z)
 obj.scale.set(w,h,d)
 parent.add(obj)
 return obj
}

// Four curved bands follow the cheek surface: upper lip, teeth, mouth and tongue.
function lips(head:Group){
 const shape=new BufferGeometry()
 const segments=20
 const xyz=new BufferAttribute(new Float32Array((segments+1)*8*3),3)
 const rgb=new BufferAttribute(new Float32Array(xyz.array.length),3)
 const indices:number[]=[]
 ;['#6a2d2a','#fff0de','#34131e','#d06969'].forEach((color,j)=>{
   const c=new Color(color)
   for(let i=0;i<=segments;i++){
     const p=2*(j*(segments+1)+i)
     rgb.setXYZ(p,c.r,c.g,c.b)
     rgb.setXYZ(p+1,c.r,c.g,c.b)
     if(i<segments)indices.push(p,p+1,p+2,p+1,p+2,p+3)
   }
 })
 shape.setIndex(indices)
 shape.setAttribute('position',xyz)
 shape.setAttribute('color',rgb)
 const mesh=new Mesh(shape,new MeshBasicMaterial({vertexColors:true,side:DoubleSide,toneMapped:false}))
 mesh.frustumCulled=false
 head.add(mesh)
 return (open:number,width:number,smile:number)=>{
   for(let i=0;i<=segments;i++){
     const u=i*2/segments-1
     const arc=Math.sqrt(1-u*u)
     const x=u*.101*width
     const y=-.169+smile*u*u+.016*open*arc
     const z=.382-x*x*1.24+smile*u*u*.4
     const h=open*.088*arc
     const edges=[.007*arc,-.007*arc,-.007*arc-h*.19,-.007*arc-h*.77,-.007*arc-h]
     for(let j=0;j<4;j++){
       const p=2*(j*(segments+1)+i)
       xyz.setXYZ(p,x,y+edges[j],z+edges[j]*.24)
       xyz.setXYZ(p+1,x,y+edges[j+1],z+edges[j+1]*.24)
     }
   }
   xyz.needsUpdate=true
 }
}

export function face(head:Group,name:string,skin:string,hair:string){
 const pilot=name==='Mira',tech=name==='Norman'
 const skull=oval(head,skin,0,0,0,.424,.44,.40)
 // Vertex tint gives the cheek and jaw a soft falloff under changing cabin light.
 const geo=skull.geometry=new SphereGeometry(1,36,28)
 const points=geo.getAttribute('position')
 const rgb=new BufferAttribute(new Float32Array(points.count*3),3)
 for(let i=0;i<points.count;i++){
   const x=Math.abs(points.getX(i)),y=points.getY(i)
   const flush=Math.exp(-((x-.56)**2+(y+.26)**2)*15)
   rgb.setXYZ(i,1,1-.34*flush,1-.22*flush)
 }
 geo.setAttribute('color',rgb)
 skull.material.vertexColors=true
 oval(head,skin,0,-.078,.392,tech?.062:.042,.036,.044)
 const mouth=lips(head)
 const eyes=[-1,1].map(s=>{
   const socket=new Group()
   socket.position.set(s*.157,-.021,.369)
   socket.rotation.y=s*.345
   head.add(socket)
   const lids=new Group()
   socket.add(lids)
   const iris=new Group()
   lids.add(iris)
   const w=pilot?.106:.094
   oval(lids,hair,0,.009,0,w+.005,.102,.034)
   oval(lids,'#fff4e6',0,0,.003,w,.099,.038)
   oval(iris,'#301a1a',0,0,.034,.062,.079,.02,true)
   oval(iris,pilot?'#99532a':'#81522a',0,-.008,.042,.055,.069,.017,true)
   oval(iris,'#1d1321',0,.004,.049,.043,.059,.017,true)
   oval(iris,'#fffaf0',-.021,.037,.066,.018,.019,.008).material.emissive.set('#fffaf0')
   oval(iris,'#ffdcad',.024,-.025,.064,.008,.009,.005)
   const brow=oval(socket,hair,0,.155,.002,.091,tech?.029:.018,.022)
   if(pilot){
     oval(lids,hair,s*.09,.056,.001,.033,.009,.01).rotation.z=s*.67
     for(let j=0;j<3;j++){
       const x=.203+.029*j,y=-.118+.01*(j%2)
       const z=.4*Math.sqrt(1-(x/.424)**2-(y/.44)**2)
       oval(head,'#8e4735',s*x,y,z,.009,.008,.009)
     }
   }
   return {lids,brow,iris,s}
 })
 let slope=0,aperture=1,curve=0,opening=0,width=1,glance=0
 return (t:number,dt:number,age:number,mood:Mood,focus:boolean,speaking:boolean,side:number)=>{
   const [brow,wide,smile]=poses[mood]
   const blend=1-Math.exp(-dt*9),fast=1-Math.exp(-dt*32)
   const beat=pulse(age,.14,.24,.6)+pulse(age,1.92,.19,.64)
   const [amount,spread]=speaking?delivery.sample(performance.now()):[0,1]
   const blink=1-.965*pulse((t+(pilot?.65:1.55))%4.4,3.65,.074,.118)
   const lookAway=tech&&mood==='regret'?pulse(age,.12,.48,1.8):0
   slope+=((focus?brow:-.09)-slope)*blend
   aperture+=((focus?wide:.95)-aperture)*blend
   curve+=((focus?smile:smile*.42)-curve)*blend
   opening+=(amount-opening)*fast
   width+=(spread-width)*fast
   glance+=(side*(focus?.005:.023)-glance)*fast
   for(const {lids,brow,iris,s} of eyes){
     const asymmetric=mood==='doubt'&&focus&&s===-1
     lids.scale.y=blink*(aperture+(asymmetric?.2:0))
     brow.rotation.z=s*slope
     brow.position.y=.144+(asymmetric?.04:0)+.017*beat+(aperture-1)*.1
     iris.position.x=glance-s*.006+.006*Math.sin(t*1.92)
     iris.position.y=.005*Math.sin(t*2.3)-.022*lookAway
   }
   mouth(opening,width,curve)
   skull.scale.y=.44+opening*.014
 }
}
