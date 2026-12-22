type Chapter={
 objective:string,name:string,game:number,text:string,clue:string,lines:string[],place:string,
 puzzle?:[string,string[],number,string]
}
export const chapters:Chapter[]=[
 {
   objective:'Answer the distress call. Clear static so Mira can hear you.',
   name:'After hours',place:'Records office',game:0,text:'flash a flag',clue:'Caller · Mira',
   lines:[
     'Kabir|I used to be the last one out of the office. First week running the night desk in orbit, and I still have to turn off the lights.',
     'Vela|You didn’t turn them off, Kabir. Seven station systems just failed. There’s a call on the maintenance line.',
     'Mira|Kabir? My capsule lost its engines. You have to answer before I pass behind the moon.',
     'Kabir|Mira? Vela, that’s my sister. Give me the old keyboard. It runs on batteries.'
   ]
 },
 {
   objective:'Prove you are the real Kabir with a secret knock.',
   name:'Two knocks',place:'Radio desk',game:3,text:'two taps then wait',clue:'Pattern · Two taps',
   lines:[
     'Kabir|Dot, get off the receiver. Wait. Listen to that. Two knocks against the glass.',
     'Mira|Just like our bedrooms. Two knocks meant you were still awake. I’ve got two copies of your station on my display.',
     'Vela|One is an echo. We can separate them with a route only the two of you know. Start with the last night you spent on Earth.'
   ],
   puzzle:['Which pattern will Mira recognise?',['One long tone','Two short taps','Three taps'],1,'Think of the wall between your bedrooms.']
 },
 {
   objective:'Trace the last bus to recover the escape route.',
   name:'Last bus',place:'Stop 09',game:1,text:'take the last bus east',clue:'Route · East',
   lines:[
     'Mira|You were soaked through. You held your briefcase over that stray cat like an umbrella.',
     'Kabir|You said we could keep him if the last bus came. Then you waved the driver down.',
     'Mira|He took us past the end of the line to the Night Owl. What did the sign at the stop say?'
   ],
   puzzle:['Recover the route from the bus stop.',['09 East','04 North','90 West'],0,'The sign reads 09 E.']
 },
 {
   objective:'Decode the cook’s drawing to find a landing beacon.',
   name:'One more cup',place:'Night Owl diner',game:0,text:'Two cups, one road.',clue:'Beacon · Lighthouse',
   lines:[
     'Cook|Two coffees. A saucer of milk. And a very important message from the tall one in the flight suit.',
     'Kabir|You’re on the emergency channel too? Is she calling everyone on the island?',
     'Cook|She left a drawing under your cup that night. Red stripes, big lamp. Said you’d forget the way home without it.'
   ],
   puzzle:['Which landmark did Mira draw?',['The inland tower','The diner sign','The lighthouse'],2,'Look for stripes and a beam over the sea.']
 },
 {
   objective:'Calculate sunrise and send the docking coordinates.',
   name:'First light',place:'Island relay',game:4,text:'06:00, 200 km.',clue:'Time · 06:00',
   lines:[
     'Vela|The lighthouse sees the capsule once a day, at dawn. I can send a rescue command from there if you give me a time.',
     'Mira|The clock on your old office wall was twelve hours fast. You kept promising to fix it.',
     'Kabir|It read eighteen hundred when we watched the sun come up. I never did fix it.'
   ],
   puzzle:['Set the lighthouse clock to dawn.',['18:00','00:00','06:00'],2,'Subtract twelve hours from 18:00.']
 },
 {
   objective:'Separate Mira’s reply from the instant echo.',
   name:'The echo',place:'Far orbit',game:3,text:'link #2 @ 100%',clue:'Carrier · Channel 2',
   lines:[
     'Mira|I’m almost out of sunlight. I can see two signals. Same shape, same voice. How do I tell which one to follow?',
     'Kabir|I’m going to knock on the desk. Don’t answer right away. Make me wait like you used to.',
     'Vela|Channel one repeats us instantly. Channel two waited three seconds. Now I hear the two taps.'
   ],
   puzzle:['Pick the live channel.',['Channel 1','Channel 2'],1,'The echo repeats immediately. Mira waited.']
 },
 {
   objective:'Combine the clues and guide the capsule home.',
   name:'Leave a light on',place:'East coast',game:2,text:'Follow the light to the coast road. I am here.',clue:'Rescue · Home',
   lines:[
     'Vela|The capsule is over the island. One command left. Where should I point the rescue beam?',
     'Kabir|Dot, you can sit on the radio in a minute. First we bring her home.'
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
