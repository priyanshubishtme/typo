import {BoxGeometry,Mesh,MeshStandardMaterial,Group,SphereGeometry,CylinderGeometry,TorusGeometry,PointLight} from 'threepipe'
import type {StationScene} from '../legacy/src/three/station'
import {face} from './face'
import {moodAt,poses,pulse,type Mood} from './performance'
import {data} from './state'

// Parts are parented to joints. All measurements use model units before desk scaling.
const ink='#211a2a',cream='#fff0d4',navy='#273657',orange='#fa713d'
function part(parent:Group,shape:BoxGeometry|SphereGeometry|CylinderGeometry|TorusGeometry,color:string,x:number,y:number,z:number,lit=false){
 const mat=new MeshStandardMaterial({color,roughness:.68,emissive:lit?color:'#000000',emissiveIntensity:lit?.65:0})
 const mesh=new Mesh(shape,mat)
 mesh.position.set(x,y,z)
 parent.add(mesh)
 return mesh
}
function ball(parent:Group,color:string,x:number,y:number,z:number,w:number,h:number,d:number,lit=false){
 const obj=part(parent,new SphereGeometry(1,20,14),color,x,y,z,lit)
 obj.scale.set(w,h,d)
 return obj
}
function box(parent:Group,color:string,x:number,y:number,z:number,w:number,h:number,d:number,lit=false){
 return part(parent,new BoxGeometry(w,h,d),color,x,y,z,lit)
}
function joint(parent:Group,x:number,y:number,z=0){
 const g=new Group()
 g.position.set(x,y,z)
 parent.add(g)
 return g
}
function actor(parent:Group,name:string,x:number){
 const engineer=name==='Norman',mira=name==='Mira',cook=name==='Cook'
 const dark=mira?'#291b26':ink
 const skin=cook?'#bf6943':mira?'#bf704c':'#cc8053'
 const coat=engineer?'#b85932':mira?'#e5eaf4':cook?'#cd4939':'#f4dcbf'
 const root=joint(parent,x,0)
 const torso=joint(root,0,.57)
 const head=joint(torso,0,.91,.01)
 const arms:{shoulder:Group,elbow:Group,wrist:Group,s:number}[]=[]
 const suit=mira?.19:.15
 for(const s of [-1,1]){
   ball(root,mira?cream:navy,s*.165,.37,0,suit,.37,.16)
   ball(root,ink,s*.17,.105,.045,.17,.112,.23)
   const arm=joint(torso,s*.345,.55)
   const elbow=joint(arm,0,-.265)
   const wrist=joint(elbow,0,-.229)
   arms.push({shoulder:arm,elbow,wrist,s})
   ball(arm,coat,0,-.128,0,.126,.224,.139)
   ball(elbow,coat,0,-.064,0,.113,.17,.123)
   ball(elbow,mira?orange:coat,0,-.148,.005,.125,.055,.129)
   const glove=mira?navy:skin
   ball(wrist,glove,0,-.049,.02,.097,.118,.099)
   ball(wrist,glove,-s*.073,-.018,.086,.046,.082,.05).rotation.z=-s*.42
   ball(head,skin,s*.396,-.025,.01,.078,.106,.063)
 }
 part(torso,new CylinderGeometry(.305,.355,.58,16),coat,0,.31,0)
 ball(torso,coat,0,.58,0,.34,.125,.29)
 const expression=face(head,name,skin,dark)
 ball(head,dark,0,engineer?.257:.233,-.076,.465,.284,.446)
 if(!engineer){
   for(let j=0;j<5;j++){
     const lock=ball(head,dark,(j-2)*(mira?.119:.145),.296+.034*Math.cos(j*1.7),.243,.163,.099,.155)
     lock.rotation.z=(j-2)*.22+(mira?.41:0)
   }
 }
 if(mira){
   for(const side of [-1,1]){
     ball(head,dark,side*.328,-.018,.267,.054,.181,.055)
     ball(head,dark,side*.34,.146,.187,.082,.184,.12)
   }
   ball(head,navy,.284,-.214,.313,.145,.02,.02).rotation.z=.39
   ball(head,orange,.165,-.263,.326,.043,.036,.042,true)
   // Open-faced pressure helmet, segmented comms units, backpack and harness.
   ball(head,cream,0,.02,-.164,.601,.621,.49)
   part(head,new TorusGeometry(.517,.077,10,40),navy,0,.027,.12)
   part(head,new TorusGeometry(.573,.041,10,40),cream,0,.027,.117)
   for(const s of [-1,1]){
     box(head,navy,s*.571,.004,.041,.146,.317,.31)
     box(head,orange,s*.592,.01,.206,.079,.18,.023,true)
     box(torso,navy,s*.18,.42,.285,.067,.42,.07)
   }
   for(const s of [-1,1]){
     const ear=part(head,new CylinderGeometry(.132,.132,.082,22),cream,s*.646,.004,.041)
     ear.rotation.z=Math.PI/2
     for(let j=0;j<3;j++)box(head,navy,s*.59,.049-j*.043,.222,.046,.013,.012)
   }
   part(torso,new CylinderGeometry(.334,.338,.08,36),navy,0,.598,0)
   part(torso,new CylinderGeometry(.328,.334,.041,36),orange,0,.65,0)
   box(torso,navy,0,.43,-.309,.82,.72,.34)
   box(torso,navy,0,.28,.331,.43,.26,.095)
   for(let j=0;j<3;j++)box(torso,[orange,'#37ffb4',cream][j],(j-1)*.112,.31,.385,.063,.062,.018,true)
 }else if(engineer){
   ball(head,orange,0,.358,-.045,.477,.228,.469)
   part(head,new CylinderGeometry(.461,.476,.183,36),orange,0,.352,0)
   box(head,navy,0,.368,.46,.22,.126,.024)
   box(head,cream,0,.368,.478,.124,.032,.01)
   ball(head,orange,0,.25,.246,.503,.041,.319)
   for(const s of [-1,1]){
     ball(head,ink,s*.428,0,.026,.093,.166,.129)
     ball(head,ink,s*.077,-.115,.39,.089,.03,.033).rotation.z=-s*.22
   }
   ball(head,navy,.31,-.18,.305,.154,.022,.022).rotation.z=.44
   ball(head,ink,.174,-.24,.32,.047,.037,.043)
   // Piped seam, collar, shoulder webbing and brass zip on Norman’s flight jacket.
   part(torso,new CylinderGeometry(.303,.319,.087,24),navy,0,.653,0)
   box(torso,'#582c28',0,.319,.334,.042,.601,.06)
   box(torso,'#ffca74',0,.502,.365,.025,.069,.018)
   for(const s of [-1,1]){
     box(torso,'#663839',s*.212,.375,.239,.087,.53,.082).rotation.y=s*.62
     box(torso,'#ffca74',s*.216,.432,.28,.081,.038,.058).rotation.y=s*.62
   }
   box(torso,navy,.105,.347,.325,.127,.071,.019)
   box(torso,cream,.105,.354,.34,.091,.016,.013)
 }else if(cook){
   for(const s of [-1,1])ball(head,ink,s*.072,-.124,.388,.104,.04,.03).rotation.z=-s*.29
   part(head,new CylinderGeometry(.43,.408,.26,24),cream,0,.416,0)
   for(let j=-1;j<2;j++)ball(head,cream,j*.239,.574,0,.244,.192,.39)
   box(torso,cream,0,.24,.308,.46,.46,.05)
 }else{
   box(torso,navy,0,.335,.329,.095,.52,.041)
   box(torso,navy,0,.556,.329,.114,.114,.09).rotation.z=.78
   box(torso,'#47629c',.197,.417,.277,.135,.099,.051)
   for(const s of [-1,1]){
     part(head,new TorusGeometry(.123,.011,6,24),ink,s*.153,-.015,.409)
     ball(head,dark,s*.38,.134,.11,.06,.154,.088)
   }
   box(head,ink,0,.001,.412,.077,.02,.018)
 }
 let emphasis=0,turn=0,tilt=0
 const side=x<0?1:-1
 return {name,root,update(t:number,dt:number,age:number,mood:Mood,focus:boolean,talking:boolean){
   const blend=1-Math.exp(-dt*8)
   const beat=focus?pulse(age,.09,.32,.86)+.72*pulse(age,1.86,.21,.8):0
   const uncertain=mood==='regret'||mood==='doubt'
   const nod=pulse(age,.5,.21,.31)-.4*pulse(age,.81,.25,.44)
   const [,,,roll,lean]=poses[mood]
   emphasis+=(Number(focus)-emphasis)*blend
   turn+=(side*(focus?.17:.63)-turn)*blend
   tilt+=((focus?roll:side*.035)-tilt)*blend
   const breath=Math.sin(t*2.15+x)
   torso.position.y=.57+.011*breath+.015*beat
   torso.rotation.x=lean*emphasis*.42
   torso.rotation.z=side*(.04+.033*beat)*emphasis
   head.rotation.y=turn+.037*Math.sin(t*1.74)+side*beat*(uncertain?-.16:.1)
   head.rotation.z=tilt+.015*breath
   head.rotation.x=.012*breath+(talking?.02*Math.sin(t*8):0)+emphasis*(.083*nod+(uncertain?.11:-.053))
   expression(t,dt,age,mood,focus,talking,side)
   for(const {shoulder,elbow,wrist,s} of arms){
     const radio=mira&&focus&&s===1&&(mood==='alarm'||mood==='resolve')
     if(radio){
       // From the shoulder to the comms cup. Keep the forearm outside the helmet.
       shoulder.rotation.z+=(1.88+.09*beat-shoulder.rotation.z)*blend
       shoulder.rotation.x+=(.45-shoulder.rotation.x)*blend
       elbow.rotation.z+=(1.04+.08*beat-elbow.rotation.z)*blend
       elbow.rotation.x+=(-.42-elbow.rotation.x)*blend
       wrist.rotation.z+=(-.34-wrist.rotation.z)*blend
       continue
     }
     const active=s===side
     const amount=active?emphasis:emphasis*.23
     const gesture=amount*(.52+.48*beat)
     const close=engineer&&uncertain
     shoulder.rotation.z+=(s*(.19+gesture*(close?.12:.87))-shoulder.rotation.z)*blend
     shoulder.rotation.x+=(-.09-gesture*(close?.74:.47)-shoulder.rotation.x)*blend
     elbow.rotation.x+=(-.24-amount*(close?1.51:1.02)-.47*gesture-elbow.rotation.x)*blend
     elbow.rotation.z+=(-s*gesture*(close?1.02:.46)-elbow.rotation.z)*blend
     wrist.rotation.z+=(s*(gesture*.64+.16*breath)-wrist.rotation.z)*blend
   }
 }}
}
export function cast(station:StationScene){
 const group=new Group()
 group.position.set(.008,.685,.365)
 group.scale.setScalar(.347)
 station.viewer.scene.addObject(group)
 const actors=[actor(group,'Kabir',-2.26),actor(group,'Mira',2.26),actor(group,'Cook',2.26),actor(group,'Norman',-2.26)]
 const cat=joint(group,-1.5,.015,-.01)
 ball(cat,ink,0,.2,0,.26,.18,.16)
 ball(cat,ink,.126,.399,0,.175,.158,.164)
 const tail=joint(cat,-.215,.17)
 ball(tail,ink,-.05,.128,0,.042,.192,.047)
 for(const s of [-1,1]){
   part(cat,new CylinderGeometry(.001,.079,.16,4),ink,.126+s*.116,.535,0)
   ball(cat,'#ffb948',.126+s*.071,.405,.148,.021,.031,.017,true)
 }
 // The projector feet sit on the real desk. The light rings mark the current speaker.
 for(const side of [-1,1]){
   part(group,new CylinderGeometry(.56,.6,.19,32),ink,side*2.26,-.095,0)
   part(group,new CylinderGeometry(.57,.58,.045,32),'#a47757',side*2.26,-.14,0)
 }
 for(const s of [-1,1])ball(cat,ink,s*.12,.055,.04,.07,.09,.09)
 const glow=new PointLight('#ffd8bb',.31,2)
 glow.position.set(0,.98,.73)
 group.add(glow)
 const pads=[-1,1].map(s=>part(group,new CylinderGeometry(.53,.56,.045,32),s<0?'#ffa05a':'#44ffcc',s*2.26,.017,0,true))
 let speaker='',chapter=-1,speaking=false,focus='',line=0
 let last=0,start=0,left='Kabir'
 function frame(name:string,index:number,wide:boolean){
   if(name!==focus||index!==line)start=performance.now()
   focus=name
   if(name==='Norman'||name==='Kabir')left=name
   line=index
   const sign=name==='Mira'||name==='Cook'?1:-1
   if(wide||name==='Vela'||innerWidth<850){
     station.clearLookFrom()
   }else{
     // Room for the other character's eyeline and the caption at the bottom.
     station.lookFrom([sign*.39,1.22,1.87],[sign*.524,1.215,.39],38)
   }
 }
 group.visible=false
 function animate(){
   if(!group.visible)return
   const now=performance.now()
   const t=data.motion?now/1000:1
   const dt=last&&data.motion?Math.min(.075,(now-last)/1000):1
   const age=data.motion?(now-start)/1000:10
   last=now
   const mood=moodAt(chapter,line)
   for(const a of actors){
     a.root.visible=a.name===left||(chapter===3?a.name==='Cook':a.name==='Mira')
     if(a.root.visible)a.update(t,dt,age,mood,focus===a.name,speaking&&speaker===a.name&&data.motion)
   }
   station.setVelaSpeaking(speaking&&speaker==='Vela')
   tail.rotation.z=.44+.45*Math.sin(t*2.5)
   pads.forEach((pad,i)=>pad.material.emissiveIntensity=(speaker==='Kabir'||speaker==='Norman'?i===0:i===1)?1.1:.06)
 }
 station.viewer.addEventListener('preFrame' as never,animate as never)
 return {
   frame,
   replay(){start=performance.now()},
   show(i:number){chapter=i;left=i===6||i===7?'Norman':'Kabir';last=0;focus='';group.visible=i>=0;animate()},
   speak(name:string,on:boolean){speaker=name;speaking=on;station.setVelaSpeaking(name==='Vela'&&on)}
 }
}
