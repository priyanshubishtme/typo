// The course: seven units that match the seven station systems. Each unit has
// five practice lessons and one Repair run. Every text uses only the keys
// taught up to that unit (checked by spec/lessons.test.ts).

export type Lesson={
 index:number,unit:number,name:string,keys:string,demo:string,tip:string,text:string,repair:boolean
}

type UnitDef={
 name:string,short:string,keys:string,demo:string,tip:string,
 names:string[],patterns:string[],words:string[],phrases:string[],capstone:string
}

const RAW:UnitDef[]=[
 {
  name:'Home row',short:'Find your base',keys:'a s d f g h j k l ;',demo:'asdfg hjkl;',
  tip:'Feel the small bumps on F and J. Rest both index fingers there between every reach.',
  names:['Meet the home row','Home row words','More home row words','Home row phrases','Home row flow','Repair: Life Support'],
  patterns:['aa ss dd ff','jj kk ll ;;','fj fj dk dk','as df jk l;','a sad lad','a glad dad'],
  words:['a','as','ask','add','lad','had','has','gas','sad','dad','glad','flag','flash','flask','salad','hall','half','glass','dash','lash','slash','falls','asks','adds','gash','shall','lag','slag','hall','flash'],
  phrases:['a glad dad had a salad;','all lads ask; add a salad;','a flask falls; a hall glass;','ask a lad; add salad; all fall;'],
  capstone:'add salad; a glad lad had a flask; all fall; ask dad;'
 },
 {
  name:'Top row',short:'Reach up',keys:'q w e r t y u i o p',demo:'qwertyuiop',
  tip:'Reach up with one finger, then return it to the home row. Your wrists stay level.',
  names:['Reach the top row','Top row words','Mixed rows','Top row phrases','Top row flow','Repair: Comms Array'],
  patterns:['qw er ty ui op','q w e r t y u i o p','quiet water','power tower','type it out'],
  words:['quiet','water','tower','power','pretty','report','type','you','were','we','out','poem','upper','route','output','require','territory','property','writer','trout','tower','quiet','report','pretty','water','route','power','type'],
  phrases:['we type quiet words you were out','the water tower is pretty','report to the tower route','keep your quiet power write a report'],
  capstone:'you were quiet the water tower is pretty write your report'
 },
 {
  name:'Bottom row',short:'Curl down',keys:'z x c v b n m , . /',demo:'zxcv bnm',
  tip:'Curl your fingers toward your palms. Keep your wrists level and your thumbs light on Space.',
  names:['Find the bottom row','Bottom row words','All three rows','Bottom row phrases','All rows flow','Repair: Reactor Core'],
  patterns:['zx cv bn m','z x c v b n m','mix vex box','zoom back calm','come back'],
  words:['mix','vex','box','zoom','back','calm','cab','van','buzz','cube','exam','come','zone','brave','number','combine','cover','cabin','bounce','moving','canvas','vanish','bronze','maximum','examine','climb','drive','velvet','answer'],
  phrases:['mix velvet boxes zoom back calm','come back to the cabin calm your mind','the van can move boxes maximize calm','brave moving cables bounce and climb'],
  capstone:'mix velvet boxes zoom back calm come back to the cabin'
 },
 {
  name:'Capitals & punctuation',short:'Speak clearly',keys:'Shift a-z , . ? ! \' ; : -',demo:'Aa Jj , . ? !',
  tip:'Hold Shift with the hand opposite the letter. Let the punctuation land cleanly before you move on.',
  names:["Shift and capitals",'Comma, full stop, question','Speak in sentences','Marks and quotes','Punctuation flow','Repair: Shield Grid'],
  patterns:['Aa Bb Cc;','Shift and a gives A;','Mira, Kabir;','Wait? Yes!','Dot: the cat;'],
  words:['Mira','Kabir','Vela','Dot','East','Island','Home','Signal','The','Ask','Stay','Here'],
  phrases:['Mira, can you hear me?','Yes, Kabir! The bus never came.',"Don't rush. Wait for the beep.",'The cook gave me coffee; stay, Kabir.','Dot sleeps on the warm desk.','East coast, at dawn? No.'],
  capstone:'Mira, can you hear me? Yes! The bus never came. I am near the water. Stay, Kabir.'
 },
 {
  name:'Numbers',short:'Count the way home',keys:'0 1 2 3 4 5 6 7 8 9',demo:'12345 67890',
  tip:'Reach above each letter column. Use your index fingers for 4 through 7, then settle back on the home row.',
  names:['Numbers 1 to 0','Time and distance','Numbers in words','Long numbers','Number flow','Repair: Navigation'],
  patterns:['1 2 3 4 5','6 7 8 9 0','06:00 18:00','27 109 200','gate 27'],
  words:['06:00','18:00','06:12','27','109','200','600','845','100','1000','3.5','50','27','18','9','2'],
  phrases:['06:00. The relay is 200 km from the coast.','Bus 109 stops at gate 27 at 06:12.','The lighthouse flashes at 06:00 and 18:00.','3 miles to dock 845; 50 boats wait.','200 km east. 06:00. One way home.'],
  capstone:'06:00. The lighthouse flashes at 06:00. The relay is 200 km from the coast. Bus 109 stops at gate 27.'
 },
 {
  name:'Symbols',short:'Send the signal',keys:'! @ # $ % ^ & * ( ) _ + = [ ] { }',demo:'!@#$ %^&* ()',
  tip:'Hold Shift for the upper mark on each key. Symbols are fragile: look at the key before you press it.',
  names:['Shift for symbols','Marks that matter','Symbol phrases','Code marks','Symbol flow','Repair: Archive Core'],
  patterns:['@ # $ % ^','& * ( ) !','[ ] { }','= + _ -','#2 @ 100%'],
  words:['#2','@','50%','(a+b)','*','&','^3!','$2','=15','100%','(steady)','>','<','home_row','coast-road','x-ray'],
  phrases:['signal > clear < and alive; link #2 @ 100% (steady);','send #4 @ 50% (a+b) * $2 & ^3!','home_row = safe; coast-road = 200 km east.','5 * 3 = 15; (2 + 3) * 4 = 20.','Wait! Is it "home" or home? It is home.'],
  capstone:'link #2 @ 100% (steady); signal > clear < and alive; home_row = safe; 5 * 3 = 15.'
 },
 {
  name:'Speed & mixed',short:'Look ahead',keys:'Every key',demo:'light over the bay',
  tip:'Look one word ahead. Let a steady beat carry you through the spaces, and keep the accuracy high.',
  names:['Look ahead','Speed words','Mixed passages','Rhythm phrases','Full flow','Repair: Engine Room'],
  patterns:['light over the bay','keep a steady beat','every clean key','one word ahead','stay with me'],
  words:['light','steady','signal','harbor','lantern','morning','together','quietly','stronger','tomorrow','remember','distance','together','keepsake','brighten','straight','clearer','moment','listen','follow','island','coffee','window','hostel','narrow','shadow','silver','wooden','summer','silent'],
  phrases:['The last light over the bay is still on. I can hear your voice from here.','Mira is at the coast. The signal is clear now. You found me.','Dot walked across the warm desk and sat by the old radio.','Every clean key adds power to the signal. Keep a steady beat.'],
  capstone:'The bus never came, so Mira walked east to the coast. At 06:00 the lighthouse flashed, and the signal came through clear. Stay with me, Kabir.'
 }
]

export const UNIT_COUNT=RAW.length
export const LESSONS_PER_UNIT=6

export const UNITS=RAW.map((u,i)=>({index:i,name:u.name,short:u.short,keys:u.keys,demo:u.demo,tip:u.tip}))

function rng(seed:number){
 let s=seed%2147483647
 if(s<=0)s+=2147483646
 return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}
}
function pick(words:string[],count:number,seed:number,offset=0){
 const r=rng(seed),out:string[]=[]
 for(let i=0;i<count;i++)out.push(words[(Math.floor(r()*words.length)+offset+i)%words.length])
 return out.join(' ')
}

export const LESSONS:Lesson[]=RAW.flatMap((u,unit)=>{
 const id=unit*LESSONS_PER_UNIT
 const texts=[
  `${u.patterns[0]}; ${u.patterns[1]}; ${u.patterns[2]}; ${u.patterns[3]}; ${u.patterns[4]};`,
  `${pick(u.words,7,unit*31+3)}; ${pick(u.words,5,unit*17+9,4)};`,
  `${pick(u.words,6,unit*53+5,2)}; ${pick(u.words,6,unit*29+11,7)};`,
  `${u.phrases[0]} ${u.phrases[1]}`,
  `${u.phrases[2]??u.phrases[0]} ${pick(u.words,5,unit*41+1,3)}; ${u.patterns[4]};`
 ]
 return u.names.map((name,i)=>({
  index:id+i,unit,name:name,keys:u.keys,demo:u.demo,tip:u.tip,
  text:i===5?u.capstone:texts[i],repair:i===5
 }))
})

export const LESSON_COUNT=LESSONS.length

// Key sets taught at each unit for the safety test.
export const TAUGHT:Record<number,RegExp>={
 0:/^[asdfghjkl; ]+$/,
 1:/^[asdfghjkl;qwertyuiop ]+$/,
 2:/^[a-z; ]+$/,
 3:/^[A-Za-z.,?!':;\- ]+$/,
 4:/^[A-Za-z0-9.,?!':;\- ]+$/,
 5:/^[ -~]+$/,
 6:/^[ -~]+$/
}
