type Line=[who:string,text:string]
export type Chapter={
 id:string,name:string,place:string,keys:string,scene:number,game:number,
 cast:string[],plot:string,lines:Line[],
 practice:{label:string,text:string,seconds?:number},
 mission:{text?:string,title:string,reward:string,rewardVoice:string,fail:string},
 clue:{label:string,value:string}
}

// Every practice line and mission text uses only keys taught up to that chapter.
export const CHAPTERS:Chapter[]=[
 {
  id:'overtime',name:'Overtime',place:'The office, 18:00',keys:'Home row · a s d f g h j k l ;',scene:0,game:0,
  cast:['Kabir','Vela','Mira'],
  plot:'Everyone in the office went home at five. At six, the old radio behind the filing cabinets clicked on by itself.',
  lines:[
   ['Kabir','Everyone in the office went home at five. Why is the printer still going?'],
   ['Vela','Kabir, listen. Someone is tapping on the emergency channel.'],
   ['Mira','K ... a ... Can you hear me? I can see your window. Please leave the light on.'],
   ['Kabir','I hear you. I only have the home row, but I can tap back.'],
   ['Vela','Each clean key boosts her signal. Clear the little creatures off the line.']
  ],
  practice:{label:'Home row',text:'ask a lad; add salad; a flask falls; alas; a glad dad; all fall; a glass hall; half a flask;'},
  mission:{title:'Static swarm',text:'a sad lad asks; a flask falls; a glass; all fall',reward:'The line clears. The old radio stays on.',rewardVoice:'The signal has a name: Mira.',fail:'The line breaks. Vela says: no rush. The signal is still there.'},
  clue:{label:'Call sign',value:'Mira'}
 },
 {
  id:'desk',name:'The listening desk',place:'Kestrel Station · the desk',keys:'Top row · q w e r t y u i o p',scene:-1,game:1,
  cast:['Kabir','Vela','Mira','Dot'],
  plot:'Kabir finds a radio behind the old filing cabinets. Dot the cat got there first. Mira can see water on three sides.',
  lines:[
   ['Kabir','Two taps, then a pause. My sister and I used to knock like that through the wall.'],
   ['Vela','Dot heard it too. Look where he put his paw. The island relay.'],
   ['Mira','I need the coordinates of our old stop. I can see water on three sides.'],
   ['Kabir','The top row now. I can reach higher.'],
   ['Vela','A big panda made of keys is sitting on the channel. Push it down with clean keys.']
  ],
  practice:{label:'Home row + top row',text:'you were quiet; the sky was dark; take the last route; we wait here; your radio is quiet; keep it steady;'},
  mission:{title:'Static panda',text:'you were quiet; the sky was dark; we wait here',reward:'The panda sinks below the line. Channel clear.',rewardVoice:'The island relay is awake.',fail:'The panda bounced back. Vela says: the island is patient.'},
  clue:{label:'Relay',value:'Island'}
 },
 {
  id:'bus',name:'The missing bus',place:'The bus stop, after dark',keys:'Bottom row · z x c v b n m',scene:1,game:3,
  cast:['Kabir','Mira','Vela'],
  plot:'Mira remembers the stop outside the office. The last bus east never came. So they walked to the diner instead.',
  lines:[
   ['Kabir','That stop outside the office. You drew it on the back of a receipt.'],
   ['Mira','The last eastbound bus never came. Remember where we walked instead?'],
   ['Kabir','The diner. Dot followed us all the way there.'],
   ['Mira','Mira. My name is Mira. Please tell me you can read this.'],
   ['Vela','The bottom row opens the map. Race the last bus east before the clock runs out.']
  ],
  practice:{label:'All three rows',text:'mira; my name is mira; the island is calm; the bus never came; the coast is cold; i can see the sea; come back to the coast;'},
  mission:{title:'Night express',text:'take the last bus east',reward:'The bus reaches the depot on time. A ticket glows on the wall: 9 EAST.',rewardVoice:'East. The road to the diner.',fail:'The bus left without you. Vela says: the diner will wait.'},
  clue:{label:'Direction',value:'East'}
 },
 {
  id:'diner',name:'Coffee for two',place:'The diner, late night',keys:'Capitals & punctuation · A a , . ? !',scene:2,game:4,
  cast:['Cook','Kabir','Mira','Vela'],
  plot:'A memory arrives from before the dark sky: a warm diner, a cook, two cups on the counter. Something about a mug matters.',
  lines:[
   ['Cook','Same order? Two coffees and a saucer of milk?'],
   ['Kabir','Just one tonight. Did Mira leave anything here?'],
   ['Cook','Her mug. Hold it up to the lamp. See the little lighthouse in the glaze?'],
   ['Mira','The cook said I could stay. Hot coffee. Then the bus. Then nothing.'],
   ['Vela','Capitals and marks make the memory fuller. Keep the griddle hot for the rush.']
  ],
  practice:{label:'Capitals and punctuation',text:'Mira, can you hear me? Yes! The bus never came. I am near the water. The diner is warm. The cook gave me coffee. Stay, Kabir.'},
  mission:{title:'Diner rush',text:'Two cups, one road. The diner is warm. Stay, Kabir.',reward:"The cook slides a mug across the counter. A lighthouse glows in the glaze.",rewardVoice:'Hot coffee. Take your time.',fail:'The memory blurs. Vela says: the diner will wait.'},
  clue:{label:'Landmark',value:'Lighthouse'}
 },
 {
  id:'first-light',name:'First light',place:'The island relay, dawn',keys:'Numbers · 0 1 2 3 4 5 6 7 8 9',scene:3,game:7,
  cast:['Vela','Mira','Kabir'],
  plot:'Numbers arrive with the sunrise: a time, a distance, a gate. The lighthouse is only one of two towers in range.',
  lines:[
   ['Vela','The island relay is 200 km from the capsule. Two towers are in range.'],
   ['Mira','My watch stopped at six. I could see the sunrise behind the tower.'],
   ['Kabir','The lighthouse flashes at dawn. The inland tower starts at midnight.'],
   ['Vela','Numbers give us time and distance. Fill the missing cells of the grid.'],
   ['Mira','06:00. Gate 27. Please hurry.']
  ],
  practice:{label:'Numbers',text:'06:00. The lighthouse flashes at 06:00. The relay is 200 km from the coast. I walked 3 miles to the dock. Bus 109 stops at gate 27.'},
  mission:{title:'Grid lock',reward:'Grid solved. The station clock blinks 06:00 and holds.',rewardVoice:'Six in the morning. Look east.',fail:'The clock slips. Vela says: numbers are patient too.'},
  clue:{label:'Time',value:'06:00'}
 },
 {
  id:'orbit',name:'A broken orbit',place:'Space · above the coast',keys:'Symbols · # @ % ( ) / * = _ > <',scene:4,game:6,
  cast:['Mira','Vela','Kabir'],
  plot:'The signal reaches space. Mira can see the coast road from her capsule. One channel is an echo. Another is a heartbeat.',
  lines:[
   ['Mira','I can see the coast road. My ship is passing over it now.'],
   ['Vela','Channel one is only an echo. Channel two carries a heartbeat.'],
   ['Kabir','I hear you, Mira. Hold on. I have to aim the rescue beam.'],
   ['Vela','Symbols are fragile. Be gentle with them. Lock the code into the docking ring.']
  ],
  practice:{label:'Symbols',text:'signal > clear < and alive; link #2 @ 100% (and steady); mira / coast / home; 5 * 3 = 15; home_row = safe;'},
  mission:{title:'Orbit lock',text:'link #2 @ 100% (steady)',reward:'The beam locks onto the planet. A heartbeat trace runs across the wall.',rewardVoice:'Channel two carries a heartbeat.',fail:'The marks blur. Vela says: take your time. The marks are still there.'},
  clue:{label:'Frequency',value:'Channel 2'}
 },
 {
  id:'road-home',name:'The road home',place:'The coast road, sunrise',keys:'Every key · final speed test',scene:5,game:2,
  cast:['Vela','Kabir','Mira','Cook'],
  plot:'One transmission is left. Tower, time and channel must fit together. Then the last message goes out across the bay.',
  lines:[
   ['Vela','One transmission left. Which tower, time and channel belong together?'],
   ['Kabir','The diner mug, the sunrise, the second heartbeat. I know where to send it.'],
   ['Mira','Coastal road. Under the road sign. I am here.'],
   ['Kabir','I can hear you now.'],
   ['Vela','Type the final message at your best speed. Then carry the signal across the bay.']
  ],
  practice:{label:'Final speed test · 2 minutes',text:'Mira is at the coast. The signal is clear now. You found me. 06:00, coastal road. I walked here. Stay with me. The bus never came. The cook gave me coffee. Kabir. Thank you.',seconds:120},
  mission:{title:'Balloon post',text:'Follow the light to the coast road. I am here.',reward:'The balloon lands by the lighthouse. The coast road is lit from end to end.',rewardVoice:'Signal is clear. You found her.',fail:'A balloon pops, but the coast is still there. Vela says: one more try.'},
  clue:{label:'Rescue',value:'Home'}
 }
]
export const CLUE_COUNT=CHAPTERS.length

const taught=[
 (t:string)=>t.split('').every(ch=>/[asdfghjkl; ]/.test(ch)),
 (t:string)=>t.split('').every(ch=>/[asdfghjkl;qwertyuiop ]/.test(ch)),
 (t:string)=>t.split('').every(ch=>/[a-z; ]/.test(ch)),
 (t:string)=>t.split('').every(ch=>/[A-Za-z.,?!':;\- ]/.test(ch)),
 (t:string)=>t.split('').every(ch=>/[A-Za-z0-9.,?!':;\- ]/.test(ch)),
 (t:string)=>t.split('').every(ch=>/[ -~]/.test(ch)),
 (t:string)=>t.split('').every(ch=>/[ -~]/.test(ch))
]
export function keyProblem(index:number,text:string){
 return taught[index](text)?'':'uses a key that is not taught yet'
}
