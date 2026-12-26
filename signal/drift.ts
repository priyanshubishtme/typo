// The second rescue can be played independently of the seven island locations.
export const drift=[
 {name:'The bell below',place:'South pier',objective:'Locate a distress call under the harbour.',
 lines:[
 'Mira|At low tide my kitchen floor rings like a bell. Tonight it rang three times. Then someone waited for an answer.',
 'Norman|The harbour repeater is off. All I have is a microphone under the south pier.',
 'Mira|Play it slowly. That scrape between bells is a diving suit dragging a boot.',
 'Vela|The pier channel heard it at 01:12. The open sea buoy heard it six seconds later.',
 'Norman|We can lower one listening line. Put it closest to the first sound.'
 ],question:'Where should the line go?',answers:['The buoy','The south pier','The kitchen'],right:1,
 hint:'Sound reaches the nearest receiver first.',text:'Lower the line at the south pier. Tap the rail twice and wait for an answer.',
 result:'Two taps come back. A little brass key rises on the line, stamped B12.'},
 {name:'A name in pencil',place:'Harbour office',objective:'Find the diver who borrowed key B12.',
 lines:[
 'Norman|B12 opens the old diving lockers. They were cleared out after the breakwater fell.',
 'Mira|Someone has been here. There is a circle of dry dust where a helmet used to sit.',
 'Vela|Three names on the ledger. Jo returned B11. Inez signed out B12. Kit took B13.',
 'Norman|There is a second page. Kit and Jo both signed back in at midnight.',
 'Mira|The tide is turning. Call the missing diver by name so they know we heard.'
 ],question:'Who is still below?',answers:['Jo','Kit','Inez'],right:2,
 hint:'Match the number on the brass key.',text:'Inez, this is Mira at the pier. We have your key. Knock once for yes and twice for no.',
 result:'One knock. Then a voice comes through the copper line. Inez is safe inside a wreck, but she is not alone.'},
 {name:'Three breaths',place:'Pump house',objective:'Choose an air supply for the trapped crew.',
 lines:[
 'Mira|Inez found two people inside the survey boat. The cabin is dry but the air is running out.',
 'Norman|I can feed them from the pump house. Every person needs four units before we open the hatch.',
 'Vela|Blue holds eight units. Amber holds twelve. White holds sixteen, but the seal is broken.',
 'Mira|The white tank is leaking faster than we can pump. We get one hose.'
 ],question:'Which sealed tank covers all three people?',answers:['Amber','White','Blue'],right:0,
 hint:'Three people need twelve units in total.',text:'Open the amber tank slowly. Check the pressure at the cabin before closing the valve.',
 result:'Three steady breaths. Inez sends a sketch of two tunnels and a warning about the tide.'},
 {name:'The backward river',place:'Flood tunnels',objective:'Send a rescue drone through the current.',
 lines:[
 'Norman|We used to race paper boats through these tunnels. Mine always vanished under the road.',
 'Mira|Your mother kept them. I found a whole fleet in a biscuit tin.',
 'Vela|On a rising tide the east tunnel flows toward the wreck. The west tunnel flows back to shore.',
 'Norman|The drone lost its motor on the way down. The tide is rising now.',
 'Mira|Then let the water carry it. Like your paper boats.'
 ],question:'Which route carries the drone to Inez?',answers:['West tunnel','East tunnel','Wait for low tide'],right:1,
 hint:'Follow the flow toward the wreck.',text:'Release the drone into the east tunnel. Keep the guide rope loose until the cabin comes into view.',
 result:'The camera finds the cabin. A heavy anchor chain pins the escape hatch shut.'},
 {name:'A borrowed moon',place:'Survey wreck',objective:'Move the chain without tipping the boat.',
 lines:[
 'Mira|The drone lights make the cabin look like a little moon. I can see three faces at the glass.',
 'Norman|Each lift bag can raise ten kilos. The chain weighs twenty five.',
 'Vela|The brackets will break above thirty kilos. The bags inflate all the way or not at all.',
 'Mira|No guessing. We need enough lift to clear the chain and leave the brackets intact.'
 ],question:'How many bags should inflate?',answers:['Two','Four','Three'],right:2,
 hint:'Stay between twenty five and thirty kilos.',text:'Inflate three bags together. Once the chain clears the hatch, secure it to the port rail.',
 result:'The hatch opens. Inside, a second radio is still sending a distress call from somewhere deeper.'},
 {name:'The echo test',place:'Sonar cabin',objective:'Decide whether the second signal is a person.',
 lines:[
 'Norman|We have three people on the rope. Do we send Inez back for a fourth?',
 'Mira|I can hear my own breathing on that other radio. Try a sound nobody could predict.',
 'Vela|Sending a short tap, a pause and a long tap. The second channel copied all three exactly two seconds later.',
 'Mira|Now cut our microphone.',
 'Norman|Silence after two seconds. Turn it back on and there is my voice again.'
 ],question:'What explains the second call?',answers:['A delayed echo','A second boat','A broken battery'],right:0,
 hint:'The other signal stops whenever the crew goes quiet.',text:'Close the repeating channel. Bring all three survivors along the guide rope to the south pier.',
 result:'Three helmets break the surface. The harbour lights go out before the crew can see the ladder.'},
 {name:'A fleet of paper',place:'South pier',objective:'Light the safe ladder for the returning divers.',
 lines:[
 'Mira|I found the biscuit tin. Seven paper boats, each with a tiny candle inside.',
 'Norman|I made those for the blackout. Mum said a lamp on the wrong ladder was worse than no lamp at all.',
 'Vela|North ladder is broken. South ladder is clear. The safe signal is two lights, a gap, then one.',
 'Mira|Inez is looking up. She knows the old harbour code.',
 'Norman|Let me light them this time.'
 ],question:'Which signal brings them home safely?',answers:['Three together at south','Two, gap, one at south','Two, gap, one at north'],right:1,
 hint:'Check both the ladder and the spacing.',text:'Two lights, a gap, then one. Follow the paper boats to the south ladder. We are here to take your hands.',
 result:'At breakfast Inez folds a new boat from the diving ledger. Norman writes three names inside. This time every name has a return time.'}
]
