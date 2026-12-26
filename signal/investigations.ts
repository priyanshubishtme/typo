// Each row is a self-contained deduction. Keep answers separate from the evidence.
type Lead=[title:string,brief:string,clues:string,question:string,answer:string,hint:string,order:string]
const volumes:[string,Lead[]][]=[
 ['The missing ferry',[
 ['A ticket in the rain','A museum visitor left a ticket in Paper Moon. Find the pier before the ink runs.','Printed: R _ 7|Red pier: R47|Rock pier: R37|Middle digit is even','Which ticket code survived?','R47','Check the middle digit.','hold ferry R47 at Red pier'],
 ['A broken clock','The ferry clock runs seven minutes fast. A witness saw the gangway rise.','Clock at departure 21:03|Real time is earlier','What was the real time in HH:MM?','20:56','Cross the hour boundary.','log departure at 20:56'],
 ['One bag too many','A courier hid something in a case of spare rope.','Rope 8 kg per coil|A: 2 coils, 16 kg|B: 3 coils, 26 kg|C: 4 coils, 32 kg','Which case is overweight?','B','Multiply the number of coils by eight.','open case B on the quay'],
 ['The folded note','Inside the rope is a note written from the wrong side of a window.','The glass reads REIP TSAE|Read the whole line in reverse','Where should we meet?','east pier','Start with the final E.','meet the courier at east pier'],
 ['Twin lanterns','Two boats are signalling. Only one speaks our harbour code.','Red = short, white = long|Call: short long short|Pike: red white red|Finch: white red white','Name the right boat.','pike','Convert the call into colours.','flash the reply to Pike'],
 ['Under the deck','The deck plan is a grid. Start at B2 and follow the chalk arrows.','Letters increase to the right|Numbers increase downwards|Right, down, down, left','Which hatch?','B4','The horizontal steps cancel.','lift the hatch at B4'],
 ['Low water','We need a continuous twelve minutes to float the boat.','Open water 04:40 to 04:50|Open water 05:05 to 05:20','First possible launch time?','05:05','The first window is too short.','launch Pike at 05:05'],
 ['The ghost passenger','One passenger signed in twice under different names.','Nia: pass 18|Sol: pass 81|Vale: pass 18|Ash: pass 28','Which pass was reused?','18','Compare the numbers, not the names.','trace pass 18 to the mail train']
 ]],
 ['The mail train',[
 ['Lost mail','The conductor stamped every third envelope for express delivery.','Queue: pine, elm, oak, yew, ash, fir','Name the second express envelope.','fir','Count in groups of three.','send fir by express'],
 ['Between stations','A mailbag vanished during the longest uninterrupted leg.','Mill to Ford: 18 min|Ford to Cove: 24 min|Cove to Bay: 19 min','Where did that leg begin?','ford','Find the largest duration.','search the Ford platform'],
 ['The torn timetable','The last train follows a regular interval. One time is missing.','14:08, 14:21, --:--, 14:47','Fill the missing time.','14:34','Each departure is thirteen minutes later.','reserve the 14:34 departure'],
 ['No return address','A sender hid a word in the first letters of the lines.','Leave by morning|Ask the guard|Keep the key|Enter alone','What word is hidden?','lake','Read the left edge vertically.','send a scout to the lake'],
 ['Cold cargo','Only one locker stayed within the allowed range for the whole journey.','Required 2 to 6 degrees inclusive|L1: 1,4,6|L2: 3,6,4|L3: 4,7,2','Which locker ID?','L2','Check all three readings.','transfer the parcel from L2'],
 ['The wrong stamp','The parcel bears a date that never happened.','A: 29 Feb 2024|B: 31 Apr 2025|C: 30 Jun 2026','Which stamp is false?','B','April has thirty days.','flag stamp B for the inspector'],
 ['Guard change','Find who held the key when the parcel went missing.','Missing at 00:04|Tara 22:00 to 00:00|Omar 00:00 to 02:00','Who was on duty?','omar','The shift changed at midnight.','ask Omar for the handover log'],
 ['The last carriage','A coded message describes the last three cars.','Green follows blue immediately|Red comes before blue|Use the first letter of each colour','Enter the order as three letters.','RBG','Blue sits in the middle.','detach RBG at the observatory']
 ]],
 ['Glass mountain',[
 ['The cloudy lens','The observatory needs the sharpest usable lens.','A: 60x cracked|B: 35x intact|C: 50x intact','Highest intact lens letter?','C','Exclude damaged lenses.','fit lens C to the scope'],
 ['The blind spot','One direction is blocked by the roof.','Roof blocks 80 to 105 degrees|Vega 70|Deneb 94|Altair 126','Which target is hidden?','deneb','Look between the two limits.','rotate the roof towards Deneb'],
 ['A long exposure','A photo started at 23:58 and ran for five minutes.','The date rolled over|Use the 24 hour clock','When did it end?','00:03','Two minutes to midnight, then three.','archive exposure ending 00:03'],
 ['Stars on paper','A visitor numbered their favourite stars using the alphabet.','A=1, B=2, C=3|13 15 15 14','Decode the target.','moon','The middle two letters are O.','point the camera at the moon'],
 ['The comet trail','Each photo shows the comet moving twice as far as before.','Positions 2, 4, 8, 16','Predict the next position.','32','Double the last position.','aim for sector 32'],
 ['A stray reflection','A second light repeats a flash after a fixed delay.','Source 10, 16, 25 seconds|Reflection 14, 20, 29 seconds','Delay in seconds?','4','Compare each matching pair.','subtract a four second echo'],
 ['A false eclipse','One observation disagrees with both independent cameras.','North: bright|East: dark|South: bright','Which camera needs checking?','east','Find the minority report.','inspect the east camera'],
 ['Dawn coordinates','The last exposure shows a tower mirrored in the lake.','Invert the vertical coordinate only|Tower at x=7, y=-3','Enter x,y with no spaces.','7,3','Keep x positive and reverse the sign of y.','send the tower location 7,3']
 ]],
 ['The silent tower',[
 ['A quiet band','The tower can transmit only on a clear frequency.','88.5 music|92.3 clear|96.2 train|108.4 crew','Which frequency?','92.3','Exclude occupied channels.','call the tower on 92.3'],
 ['Rain on the wire','A storm erased every second letter. Restore the word for a warning sound.','S _ R _ N|Options: siren, sonar, storm','Which word fits?','siren','Check the third and fifth letters.','activate the test siren'],
 ['Power ration','The battery has 40 units. Keep 8 for the return trip.','A pulse costs 6 units|Partial pulses cannot be sent','Maximum whole pulses?','5','Divide the available 32 by six and round down.','send five beacon pulses'],
 ['The open circuit','Follow the only chain of connected cables.','A to D|D to F|B to C|F to H','Which port receives power from A at the end?','H','Follow D, then F.','route the lamp through H'],
 ['The keeper calls','Only the keeper repeats the second word first.','Challenge: stone bridge|A: stone bridge|B: bridge stone|C: bridge river','Which reply is genuine?','B','Swap the order of the two words.','accept reply B from the keeper'],
 ['A missing floor','The lift skips every floor divisible by four.','Start on floor 6|Ride up three stops','Which floor do we reach?','10','The first two stops are 7 and 9.','open the doors on floor ten'],
 ['Through the fog','One lamp can be seen from both hills.','West hill sees 2, 5, 9|East hill sees 1, 9, 6','Common lamp number?','9','Compare the two lists.','mark lamp nine as the rendezvous'],
 ['Last transmission','The keeper spells a destination with the last letter of each word.','music, radio, trail, red','Where is the supply locker?','cold','Take c, o, l and the last letter of red.','send the crew to locker COLD']
 ]],
 ['The seed vault',[
 ['A fragile delivery','The locker contains seeds that cannot freeze.','Boxes: iris -2, fern 4, moss -1|Temperatures in Celsius','Which box stayed above zero?','fern','Look for a positive temperature.','move fern to the nursery'],
 ['The water bill','Each tray uses two litres a day. One tray is empty.','Six trays installed|Five occupied|Three days until rain','Litres needed?','30','Only five trays need water.','reserve thirty litres'],
 ['A plant in shadow','The light moves one tray right each hour and wraps to the first.','Trays A B C D|Start on C at noon','Lit tray at 15:00?','B','Move through D and A.','turn on the lamp over B'],
 ['Missing label','One seed lot appeared in spring but was absent by autumn.','Spring: ash oak elm pine|Autumn: elm ash pine','Name the missing lot.','oak','Cross off matching names.','recover the oak label'],
 ['Night bloom','The flowers open two hours after sunset and close thirty minutes later.','Sunset 18:45','When do the flowers close?','21:15','Add 150 minutes.','take a photograph at 21:15'],
 ['A tiny footprint','Only one animal matches both clues.','Four toes and a long tail|Bird: three toes|Cat: four toes, long tail|Bear: five toes','Who visited the vault?','cat','Match both features.','leave water for the cat'],
 ['The pollen map','A bee visits the beds in alphabetical order.','Beds: rose, mint, basil, thyme','Which bed is third?','rose','Basil comes before mint.','sample the rose bed'],
 ['Green cargo','Load the maximum number of full crates without overloading the cart.','Limit 90 kg|Cart 18 kg|One crate 12 kg','How many crates?','6','Subtract the empty cart first.','load six crates for the summit']
 ]],
 ['The cloud race',[
 ['Kite colours','Mira can follow only a kite carrying both required stripes.','Look for gold and blue|A: red and blue|B: blue and gold|C: gold and red','Which kite?','B','Order does not matter.','follow kite B above the clouds'],
 ['Wind correction','The wind pushes every flight three tiles east.','Target column 12|East increases column number','Which column should we aim for?','9','Compensate by aiming west.','set the approach to column nine'],
 ['The broken compass','The dial points a quarter turn clockwise from the true heading.','It displays south|Clockwise order N E S W','Enter the true heading as a letter.','E','Undo one clockwise turn.','follow the eastern wind'],
 ['Two rivals','The winner has the shortest adjusted time.','Ira 41 + 5 penalty|Jun 44 + 0|Moe 39 + 7','Name the winner.','jun','Add penalties to each time.','award the pennant to Jun'],
 ['The narrow gate','Choose the widest wing that fits with one metre free on each side.','Gate width 10 m|Wings 6, 8, 9 m','Wing width in metres?','8','Reserve two metres in total.','fold the wing to eight metres'],
 ['The tail number','One character has faded. The digits sum to 15.','Tail code K-4_3','Enter the full tail code.','K-483','Subtract seven from fifteen.','clear K-483 for the ridge'],
 ['The cloud ceiling','Stay above the ridge and below the storm.','Ridge 1500 m, storm 1800 m|Routes 1400, 1650, 1900','Safe altitude?','1650','Only one value is between the limits.','hold altitude at 1650 metres'],
 ['A perfect landing','Only one runway is both dry and open.','01 wet open|02 dry closed|03 dry open','Two digit runway number?','03','Check the second column as well.','land on runway 03 at sunrise']
 ]],
 ['Return to Paper Moon',[
 ['The brass tag','Bell brings back a tag with a scratched number.','The number is odd and larger than 30|Options 27, 32, 37','Which tag?','37','Reject the even number.','return tag 37 to Bell'],
 ['A box of voices','Find the recording made closest to takeoff at 06:14.','A 06:10|B 06:15|C 06:17','Which recording?','B','Compare the absolute gaps.','play recording B in the hangar'],
 ['An old promise','Norman promised to visit on the second Saturday.','The month starts on a Friday','Day of the month?','9','The first Saturday is the second.','reserve the ninth for Norman'],
 ['A seat for Dot','The only free seat is between two occupied seats in the same row.','Row one: full free full|Row two: free free full|Seats numbered 1 to 3 per row','Enter row-seat.','1-2','Check the centre seat in each row.','save seat 1-2 for Dot'],
 ['Museum lights','Each switch flips the state of its own light.','All lights start off|Switches A B A C C','Which light stays on?','B','Pairs of flips cancel.','keep lamp B over the exhibit'],
 ['Two halves','The plaque was broken into pieces. Arrange them by timestamp.','12:02 MO|12:01 PER|12:03 ON|12:00 PA','Read the title as two words.','paper moon','Start with PA followed by PER.','mount the Paper Moon plaque'],
 ['The empty page','A date was erased from the museum register.','First opening 2014|Today marks the twelfth anniversary','Which year is it?','2026','Add twelve years.','seal the register for 2026'],
 ['A new pilot','Mira leaves the final decision to you. Choose the student who finished both checks.','Ari: map only|Bea: map and landing|Kai: landing only','Who gets the first flight?','bea','Both checks must be complete.','give Bea the controls of Paper Moon']
 ]]
]
export const investigations=volumes.flatMap(([arc,leads],v)=>leads.map(([title,message,clues,question,answer,hint,command],i)=>({
 title,who:(v+i)%2?'Mira':'Norman',message,file:arc+' / '+(i+1),evidence:clues.split('|'),
 question,answer,hint,command,result:leads[i+1]?'Evidence filed. Next lead: '+leads[i+1][0]+'.':volumes[v+1]?'New investigation: '+volumes[v+1][0]+'.':'Bea lands Paper Moon. Mira hands her the logbook.'
})))
