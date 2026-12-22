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
// The same chapter script drives voice, captions, portraits and the 3D cast.
const intercepts=[
 [
  'Mira|My cabin lights just went out. I can see the city upside down in the glass.',
  'Kabir|Count the lights on your recorder. I used to fix these when the night shift got quiet.',
  'Mira|Four amber. One white. There’s a strip of paper coming out of it.',
  'Kabir|Read the top line. Leave the time stamp until last.',
  'Mira|Flight T-41. Training copy. Signed at 06:08. Kabir, at eight past I was still on the ground.',
  'Norman|I ran the last drill at eight past. I pulled the plug myself.',
  'Vela|Ten seconds to lockout. Choose which flight to release.'
 ],
 [
  'Vela|A second ship just checked in with the same number. Both pilots know the family password.',
  'Kabir|The first one even said my name the way you used to when I’d broken something.',
  'Mira|You usually had. Remember that clock you made me for my birthday?',
  'Kabir|You kept it behind the wall because you hated the tick.',
  'Mira|It was the only thing that kept going when the lights went out.',
  'Norman|An old recording can repeat a password. It can’t wait for you to finish a new question.',
  'Kabir|Then let’s try the wall again. I’ll knock first.'
 ],
 [
  'Mira|Kabir, there’s a yellow line on my scope. It’s moving down the coast at thirty kilometres an hour.',
  'Vela|It stops every four hundred metres. The last stop is a field of antennas.',
  'Kabir|I can hear coins falling down a slot. That’s a ticket machine.',
  'Norman|Dispatch has two routes tonight. North is electric. East still uses a roof aerial.',
  'Kabir|I found an old ticket in my wallet. Dot chewed off the corner with the route number.',
  'Mira|Turn it over. You wrote the time we got him home.',
  'Kabir|And a little sun coming up over the sea. Now I remember.'
 ],
 [
  'Cook|Your driver’s here. He’s waving a ticket at me like it’s a warrant.',
  'Kabir|He’s got my radio. Keep him there. Do you still have a spare antenna on the roof?',
  'Cook|It rusted through last winter. I’ve got a length of copper and a grill that hasn’t worked since Tuesday.',
  'Norman|Run the wire up the exhaust pipe. Keep the grill off.',
  'Cook|I’m getting a voice. It’s a child asking for two coffees, one with extra milk.',
  'Mira|That was me. I recorded that in the simulator when I was sixteen. It’s playing my first landing.',
  'Kabir|So the old route ends at a runway that closed years ago. We’ll make a new one with the light.'
 ],
 [
  'Vela|The coast guard found a canvas tent beside the lighthouse. Someone’s been sleeping next to the relay.',
  'Norman|It’s mine. I’ve been watching a light come on at the wrong end of the day.',
  'Mira|How long have you known?',
  'Norman|Three nights. I thought I could fix it before anybody noticed.',
  'Kabir|I signed the maintenance slip you left in my tray. I didn’t read past the first page.',
  'Mira|We’ll read it together on the ground. Both pages. What does the real clock say?',
  'Vela|The keeper’s log is stamped at sunrise. The lamp burns for exactly one minute.'
 ],
 [
  'Norman|One more thing before you cut the line. The simulator is storing its own version of this call.',
  'Kabir|If we shut it down, do we lose the recording?',
  'Norman|We lose my signature on the drill. I’d rather you kept it.',
  'Mira|Then copy it now. The sea’s so close I can see the white tips of the waves.',
  'Vela|Copy complete. Both pilots are asking you to open the gate.',
  'Kabir|Only one waited for me. I’m going to close the other channel.',
  'Mira|If it goes quiet, count to three. I’ll still be here.'
 ],
 [
  'Vela|I’ve lost the return signal. There is one minute of fuel left.',
  'Kabir|One. Two. Three.',
  'Mira|Still here. I can see the striped tower but I can’t tell the lamp from its reflection.',
  'Cook|I’ve got every driver in town lined up on the coast road. Watch their headlights.',
  'Norman|They’re switching them on in sequence. Follow the light that moves.',
  'Mira|It looks like the yellow line from the bus. All the way home.',
  'Kabir|Dot’s asleep on the receiver. Talk softly when you land.',
  'Mira|Read me the coast, the time and the channel. Then you can let go.'
 ]
]
chapters.forEach((chapter,i)=>chapter.lines.push(...intercepts[i]))
chapters[0].puzzle=['Which ship is still in flight?',['T-14','T-41','The training copy'],1,'Read the paper that came from Mira’s recorder.']
export const earthMessages=[
 'Ground control heard two knocks. We’re keeping the channel clear.',
 'A driver at stop nine remembers you both. He asked about the cat.',
 'The cook has two clean cups waiting at the counter.',
 'The coast road is clear. Lighthouse crew are on the way.',
 'Search boats report first light on the water.',
 'We hear her on channel two. Bring her in, Kestrel.',
 'Message from Mira. Next time it’s my turn to buy the coffee.'
]
