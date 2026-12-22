type Chapter={
 objective:string,name:string,game:number,text:string,clue:string,lines:string[],place:string,
 puzzle?:[string,string[],number,string]
}
export const chapters:Chapter[]=[
 {
   objective:'Cancel the automatic shutdown. Type the override into Mira’s flight recorder.',
   name:'Grounded',place:'Records office',game:0,text:'cancel shutdown on flight T-41',clue:'Caller · Mira',
   lines:[
     'Mira|Kabir, I just heard Norman order my engines off. I’m still climbing. Why would he do that?',
     'Vela|The order has a valid signature. If we don’t interrupt it, the next packet locks the controls.',
     'Kabir|I used to file every launch at this desk. T-41 is my sister’s ship. Patch me through.',
     'Norman|I didn’t send that order. Check the Titan computer if you don’t believe me. First, get her out of automatic.'
   ]
 },
 {
   objective:'Authenticate the live pilot before the duplicate signal takes control.',
   name:'Two knocks',place:'Radio desk',game:3,text:'tap twice and hold for three',clue:'Pattern · Two taps',
   lines:[
     'Kabir|Two copies of Mira on the scope. Dot keeps batting at the one on the left. I need better evidence than that.',
     'Mira|Remember our bedrooms? When I couldn’t sleep, I’d knock twice on the wall.',
     'Norman|The simulator copies words. It can’t predict a reply. Ask her for your old signal.'
   ],
   puzzle:['Which pattern will Mira recognise?',['One long tone','Two short taps','Three taps'],1,'Think of the wall between your bedrooms.']
 },
 {
   objective:'Choose a ground relay outside the simulator network.',
   name:'Last bus',place:'Stop 09',game:1,text:'dispatch bus 09 to the east relay',clue:'Route · East',
   lines:[
     'Norman|The launch network is tied to my training rig. The old bus radios still run on their own line.',
     'Mira|Take the route we rode the night we found Dot. You held a briefcase over him all the way to the stop.',
     'Kabir|Nine east. You paid for three tickets. The driver said cats ride free, but you insisted.'
   ],
   puzzle:['Which relay is on the old bus line?',['09 East','04 North','90 West'],0,'The sign reads 09 E.']
 },
 {
   objective:'Turn the diner’s emergency radio into a landing beacon.',
   name:'Night Owl',place:'Night Owl diner',game:0,text:'Two coffees. Switch the beacon on.',clue:'Beacon · Lighthouse',
   lines:[
     'Cook|Night Owl diner. If this is another practice evacuation, Norman owes me a new window.',
     'Kabir|It’s real. Mira needs a light she can see from orbit. Can you reach the coast guard?',
     'Cook|They’re here for breakfast. I’ll send them to the striped tower with the big lamp.'
   ],
   puzzle:['Where should the crew go?',['The inland tower','The diner sign','The lighthouse'],2,'Look for stripes and a beam over the sea.']
 },
 {
   objective:'Correct the simulator clock to open a landing window.',
   name:'First light',place:'Island relay',game:4,text:'06:00, 200 km. Open gate #2.',clue:'Time · 06:00',
   lines:[
     'Norman|I left the training line connected after the drill. It replayed my shutdown command on your ship.',
     'Mira|Tell me how to get down first. You can explain the rest to me in person.',
     'Kabir|The lighthouse sees you at dawn. Titan says 18:00, but its clock is twelve hours ahead.'
   ],
   puzzle:['Set the lighthouse clock to dawn.',['18:00','00:00','06:00'],2,'Subtract twelve hours from 18:00.']
 },
 {
   objective:'Trace the delay and cut Titan out of the radio loop.',
   name:'The echo',place:'Far orbit',game:3,text:'link #2 @ 100%, isolate Titan',clue:'Carrier · Channel 2',
   lines:[
     'Mira|I can see the coast. Both signals are telling me to land, but one points straight into the sea.',
     'Kabir|I’m knocking twice. Wait three seconds before you answer.',
     'Vela|Channel one repeated instantly. Channel two waited three seconds. Two taps came back.'
   ],
   puzzle:['Pick the live channel.',['Channel 1','Channel 2'],1,'The echo repeats immediately. Mira waited.']
 },
 {
   objective:'Combine the clues and guide Mira down to the lighthouse.',
   name:'Final approach',place:'East coast',game:2,text:'East coast, channel two. Follow the light. I am here.',clue:'Rescue · Home',
   lines:[
     'Norman|Backup relay standing by. I won’t touch the controls unless you ask.',
     'Mira|Stay on the line, Norman. Kabir, give me a course. I’ve got fuel for one pass.'
   ],
   puzzle:['Which rescue route fits the clues?',['West hill · 06:00 · CH 2','East coast · 06:00 · CH 2','East coast · 00:00 · CH 1'],1,'The bus ran east. Use the sunrise and the channel that waited.']
 }
]
export const earthMessages=[
 'Ground control heard two knocks. We’re keeping the channel clear.',
 'A driver at stop nine remembers you both. He asked about the cat.',
 'The cook has two clean cups waiting at the counter.',
 'The coast road is clear. Lighthouse crew are on the way.',
 'Search boats report first light on the water.',
 'We hear her on channel two. Bring her in, Kestrel.',
 'Message from Mira. Next time it’s my turn to buy the coffee.'
]
