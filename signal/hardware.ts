import {
  CanvasTexture,SRGBColorSpace,Mesh,Group,MeshStandardMaterial,MeshBasicMaterial,
  CylinderGeometry,BoxGeometry,SphereGeometry,TorusGeometry,PlaneGeometry,
  TubeGeometry,CatmullRomCurve3,Vector3,DoubleSide
} from 'threepipe'
import type {StationScene} from '../legacy/src/three/station'
import {surface} from './landscape'
import {data} from './state'

const charcoal='#171c29',silver='#a0a3a3',ochre='#c9914e',red='#c74e32'
type Shape=CylinderGeometry|BoxGeometry|SphereGeometry|TorusGeometry|TubeGeometry
function piece(p:Group,geo:Shape,x:number,y:number,z:number,color:string){
 const m=new Mesh(geo,new MeshStandardMaterial({color,metalness:.29,roughness:.51}))
 m.position.set(x,y,z);p.add(m)
 return m
}
function plate(p:Group,x:number,y:number,z:number,w:number,h:number,d:number,color:string){
 return piece(p,new BoxGeometry(w,h,d),x,y,z,color)
}
function pipe(p:Group,paths:number[][],r:number,color:string){
 const curve=new CatmullRomCurve3(paths.map(([x,y,z])=>new Vector3(x,y,z)))
 return piece(p,new TubeGeometry(curve,30,r,8,false),0,0,0,color)
}
function drum(p:Group,x:number,y:number,z:number,r:number,h:number,color:string){
 return piece(p,new CylinderGeometry(r,r,h,27),x,y,z,color)
}
function band(p:Group,x:number,y:number,z:number,r:number,color:string){
 const rim=piece(p,new TorusGeometry(r,.023,6,48),x,y,z,color)
 rim.rotation.x=Math.PI/2
 return rim
}
function face(p:Group,x:number,y:number,z:number,w:number,h:number,c:CanvasRenderingContext2D){
 const map=new CanvasTexture(c.canvas)
 map.colorSpace=SRGBColorSpace
 const plane=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false,side:DoubleSide}))
 plane.position.set(x,y,z)
 p.add(plane)
 return plane
}
function label(p:Group,x:number,y:number,z:number,w:number,h:number,text:string,ink=charcoal,bg=ochre){
 const ctx=surface(256,64)
 ctx.fillStyle=bg;ctx.fillRect(0,0,256,64)
 ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='bold 44px monospace'
 ctx.fillText(text,128,47,237)
 return face(p,x,y,z,w,h,ctx)
}
export function hardware(station:StationScene){
 const get=(name:string)=>station.viewer.scene.getObjectByName('system-'+name) as Group
 const air=get('life'),reactor=get('reactor'),radio=get('comms'),nav=get('nav'),shield=get('shield'),tapes=get('archive'),engine=get('engine')
 // Dual scrubbers, pressure hoses and service manifold
 for(const [i,[x,z,h]] of [[-3.05,-3.6,.86],[-2.5,-3.95,.72]].entries()){
   drum(air,x,h*2.09,z,.079,.11,silver)
   drum(air,x,h*2.16,z,.086,.04,red)
   pipe(air,[[x,h*2.16,z],[x,h*2.39,z-.04],[x+.13,h*2.44,z-.24],[x+.14,.45,z-.38]],.035,ochre)
   for(const y of [.29,1.54])band(air,x,y*h,z,.26*h,charcoal)
   label(air,x,h*1.063,z+h*.262,.234,.09,'O2 0'+(i+1))
   for(let j=0;j<8;j++)plate(air,x-.064+j*.018,h*.63,z+h*.26,.009,.17,.014,j%2?charcoal:silver)
 }
 plate(air,-2.78,.249,-3,.56,.06,.4,ochre)
 label(air,-2.78,.14,-2.824,.33,.08,'GARDEN',silver,charcoal)
 for(let i=0;i<22;i++){
   const plant=piece(air,new SphereGeometry(1,10,8),-2.78+.215*Math.sin(i*2.7),.369,-2.99+.102*Math.cos(i),i%2?'#57af75':'#8dbe62')
   plant.scale.set(.052,.185,.04)
   plant.rotation.z=Math.cos(i*1.4)*1.12
 }
 // Dish collar, ribbing and matching solar wings
 const dish=radio.children.find(o=>o instanceof Group) as Group
 if(dish){
   for(const r of [.35,.63,.88,1.1])band(dish,0,.642-.58*Math.sqrt(1.69-r*r),0,r,'#627688')
   for(let j=0;j<16;j++){
     const a=j*Math.PI/8
     pipe(dish,[.16,.47,.79,1.05,1.22].map(r=>[Math.sin(a)*r,.646-.58*Math.sqrt(1.69-r*r),Math.cos(a)*r]),.012,silver)
   }
   drum(dish,0,.944,0,.22,.19,ochre)
 }
 for(const sign of [-1,1]){
   plate(radio,3+sign*1.15,3.1,-14.6,2.25,.09,.09,silver)
   plate(radio,3+sign*1.42,3.13,-14.6,1.65,1.14,.065,ochre)
   for(let i=0;i<6;i++)for(let j=0;j<4;j++)
     plate(radio,3+sign*(.75+i*.267),2.73+.267*j,-14.56,.245,.249,.02,i%2?'#264373':'#365184')
 }
 for(let j=0;j<7;j++)drum(radio,3,1.9+j*.092,-14.6,.14,.052,j%2?ochre:silver)
 // Drive core with access hatch, heat shielding and braided coolant lines
 for(let j=0;j<9;j++){
   const a=2*Math.PI*j/9
   const x=Math.cos(a)*.41,z=Math.sin(a)*.41
   drum(reactor,x,.67,z,.023,1.1,silver)
   drum(reactor,x,.15,z,.045,.082,ochre)
   drum(reactor,x,1.26,z,.045,.066,ochre)
 }
 for(const y of [.18,.32,.615,.712,1.08,1.17])band(reactor,0,y,0,.246,charcoal)
 for(const side of [-1,1]){
   pipe(reactor,[[0,1.24,0],[side*.22,1.44,-.12],[side*.52,1.37,-.24],[side*.61,.08,-.15]],.05,red)
   for(let j=0;j<7;j++)plate(reactor,side*.6,.3+j*.106,-.15,.145,.055,.14,silver)
 }
 label(reactor,0,.086,.49,.42,.095,'RX • 09')
 // Project a honeycomb onto the armored viewport
 const hex=surface(768,314)
 hex.strokeStyle='#d3a1ff';hex.lineWidth=2
 for(let j=0;j<17;j++)for(let i=0;i<35;i++){
   hex.beginPath()
   for(let k=0;k<=6;k++){
     const a=k*Math.PI/3
     hex.lineTo(i*27+18*Math.cos(a),j*31.18+(i%2)*15.59+18*Math.sin(a))
   }
   hex.stroke()
 }
 const veil=face(shield,0,2.35,-4.48,5.8,2.4,hex)
 // Navigation gyroscope and calibration tick marks
 drum(nav,0,-1.398,0,.188,1.1,charcoal)
 drum(nav,0,-1.91,0,.49,.09,ochre)
 for(let j=0;j<6;j++)band(nav,0,-1.12-j*.12,0,.23,silver)
 const dial=band(nav,0,0,0,.81,ochre)
 dial.rotation.x=.25
 for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   const tick=plate(nav,.81*Math.sin(a),.786*Math.cos(a),.2*Math.cos(a),.023,i%4?.045:.083,.02,i%4?silver:red)
   tick.rotation.z=-a
 }
 label(nav,0,-.955,.241,.31,.085,'AZIMUTH')
 // Archive reels and cartridge drives
 const reels:Group[]=[]
 for(const side of [-1,1]){
   for(let j=0;j<5;j++){
     const x=side*.246,y=-.75+j*.27
     plate(tapes,x,y,.31,.417,.115,.08,'#394359')
     plate(tapes,x,y,.354,.365,.033,.02,charcoal)
     label(tapes,x-.056,y+.033,.367,.154,.029,(side<0?'A-':'B-')+('00'+j).slice(-2),charcoal,'#e6d2a7')
     plate(tapes,x+.13,y-.02,.37,.051,.045,.027,j%2?red:ochre)
   }
   const reel=drum(tapes,side*.235,.682,.37,.205,.084,silver)
   reel.rotation.x=Math.PI/2
   const rotor=new Group()
   rotor.position.set(side*.235,.682,.422);tapes.add(rotor)
   for(let i=0;i<3;i++)drum(rotor,Math.sin(i*2.094)*.11,Math.cos(i*2.094)*.11,0,.069,.021,charcoal).rotation.x=Math.PI/2
   drum(rotor,0,0,.018,.04,.045,ochre).rotation.x=Math.PI/2
   reels.push(rotor)
 }
 label(tapes,0,.93,.326,.52,.084,'FLIGHT DATA')
 // Exhaust manifold, mounting rails and turbine fins
 for(let j=0;j<8;j++){
   const a=Math.PI*.25*j
   const panel=plate(engine,-.28,.58*Math.cos(a),.58*Math.sin(a),1.43,.093,.32,j%2?'#b9b6ad':'#67606b')
   panel.rotation.x=a
   const fin=plate(engine,.91,.581*Math.cos(a),.581*Math.sin(a),.68,.28,.14,charcoal)
   fin.rotation.x=a
 }
 for(const x of [-1.11,-.93,.24,.42,.7,1.24,1.34]){
   const ring=drum(engine,x,0,0,x>0?.66:.58,.09,x===.42||x===-.93?red:silver)
   ring.rotation.z=Math.PI/2
 }
 label(engine,-.355,0,.654,.83,.211,'K • 09')
 station.viewer.addEventListener('preFrame' as never,(()=>{
   if(station.getView()!=='window')return
   const t=data.motion?performance.now()/1000:0
   veil.material.opacity=data.lesson>3?.24+Math.sin(t*2)*.07:.02
   for(const reel of reels)reel.rotation.z=data.lesson>5?t*2:0
 }) as never)
}
