// The diner frequency is a separate mystery. Its saves never unlock a rescue chapter.
export const episodes=[
 {name:'The second till',place:'Booth 9',objective:'Find the source of a receipt from tomorrow.',
 lines:[
 'Mira|I ordered one coffee. The register just charged me for one hundred and six.',
 'Norman|That till has no paper. I pulled its plug in March.',
 'Mira|Then why is the receipt warm? Look at the date. Tomorrow at half past three.',
 'Vela|The paper carries a second impression. A drawing of a ship with a red cross.',
 'Norman|The old ferry office shared our phone line. Every emergency order printed twice.',
 'Mira|One hundred and six cups. One for every person on the night ferry. We need the manifest.'
 ],question:'Who else received the order?',answers:['The observatory','The ferry office','The radio shop'],right:1,
 hint:'Look for the shared phone line.',text:'Night Owl to ferry office. Confirm the passenger count and the time of the last crossing.',
 result:'A carbon copy arrives. Every name is crossed out except one.'},
 {name:'A seat for nobody',place:'Night Owl counter',objective:'Locate the last passenger before the tide turns.',
 lines:[
 'Vela|One hundred and five people boarded the replacement bus. The last name reads Bell.',
 'Mira|There is no first name. No fare either. Who gets to ride for free?',
 'Norman|Old Captain Sen used to give his dog a ticket. She would take it straight to the kitchen.',
 'Vela|The kitchen microphone picked up three taps at the loading door. Then silence.',
 'Mira|That door opens onto the slipway. Norman, the red light over the steps is out.',
 'Norman|The water is up to the landing. Switch on the low beam. The high one will blind her.'
 ],question:'Which signal belongs on the landing?',answers:['Low beam','High beam','No light'],right:0,
 hint:'Norman needs the steps lit below eye level.',text:'Switch on the low beam. Keep the gate open and carry a dry blanket to the landing.',
 result:'Bell comes in with a brass key tied to her collar.'},
 {name:'A table for 106',place:'Booth 9',objective:'Close the loop before the night shift ends.',
 lines:[
 'Norman|The key fits the emergency cabinet. There is a spool inside, marked Delay 24 hours.',
 'Mira|That explains tomorrow. Someone reset the clock but the orders kept their old dates.',
 'Vela|Playback restored. The captain ordered hot drinks before he sent everyone ashore.',
 'Mira|The bus is turning back. There are a hundred and five tired people outside.',
 'Norman|And one wet dog. What do I do with the last coffee?',
 'Mira|Swap it for water. Then we can finally close this tab.'
 ],question:'How long was the delay?',answers:['One hour','One week','One day'],right:2,
 hint:'Read the spool label again.',text:'Order filled. All passengers are safe at the Night Owl. One bowl of water by the door.',
 result:'At sunrise the last receipt prints. Total due, zero. Bell keeps the key.'}
]