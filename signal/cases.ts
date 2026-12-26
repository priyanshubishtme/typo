import {investigations} from './investigations'
export const cases=[
 {title:'The black box',who:'Mira',
 message:'Kabir, my flight recorder says Norman cut my engine. He says he never touched it. Find the recorder that was actually on my ship.',
 file:'Launch ledger',evidence:['T-14  ·  Training deck','T-41  ·  Mira / launch 06:14','T-44  ·  Norman / ground control'],
 question:'Enter Mira’s recorder ID.',answer:'T-41',hint:'Read the launch ledger in Files. Include the dash.',
 command:'mount T-41 as read only',result:'A shutdown packet was signed with Norman’s key. Check its timestamp.'},
 {title:'A borrowed voice',who:'Norman',
 message:'I recorded that order during a drill. Listen to the receiver. My real call ends with two knocks. The copy drops the second one.',
 file:'Receiver notes',evidence:['Select Radio. Tune each frequency.','The archive repeats a single knock.','Live pilots send two.'],
 question:'Which frequency is live? Enter the number in MHz.',answer:'108.4',hint:'Listen or read the caption on each radio preset. Look for two knocks.',
 command:'isolate 108.4 MHz and trace source',result:'The second signal came from a simulator called Titan.'},
 {title:'Six minutes missing',who:'Mira',
 message:'Norman’s voice is on the recording, but he was talking before I even launched. Find the delay between the two orders.',
 file:'Titan event history',evidence:['06:08  ·  Drill order stored','06:14  ·  Mira lifted off','06:20  ·  Same order sent again'],
 question:'Minutes from the original order to its replay?',answer:'12',hint:'Subtract 08 from 20. Ignore the launch time.',
 command:'reject packets older than 12 minutes',result:'The simulator was still forwarding drills to flight control.'},
 {title:'One way home',who:'Norman',
 message:'I wired the simulator to the wrong antenna. I can pull the cable, but we need a safe backup for Mira first. Find the only relay that can reach her.',
 file:'Relay status',evidence:['WEST   ·  simulator only','NORTH  ·  no power','EAST   ·  live, isolated'],
 question:'Which relay can carry the rescue signal?',answer:'east',hint:'Find the live relay in Files.',
 command:'switch to EAST, disconnect Titan, restore thrust.',result:'The rescue channel is clear. Mira has control again.'}
,
 {title:'The extra seat',who:'Mira',
 message:'There’s a passenger on the return manifest. I flew alone. Before they quarantine my ship, check which employee number appears on two different decks.',
 file:'Crew registry',evidence:['E17  | Mira   | cockpit','E31  | Norman | ground','E17  | Mira   | simulator','E09  | Vela   | bridge'],
 question:'Which employee ID is duplicated?',answer:'E17',hint:'Compare the first column of the four records.',
 command:'select id from crew group by id having count(*) > 1;',result:'The duplicate row is a copy of Mira from the simulator. Its last update came from a service account.'},
 {title:'The silent join',who:'Vela',
 message:'The service log is intact. Its names are gone. The directory survived on the emergency battery. Join the two tables by ID.',
 file:'Directory and log',evidence:['ID   | account','17   | nightwatch','31   | mirror','09   | archive','-------------------','06:19 | 09 | read','06:20 | 31 | copy','06:21 | 17 | read'],
 question:'Name the account that performed the copy.',answer:'mirror',hint:'Find copy, then match its number in the directory.',
 command:'select name from users join log on users.id = log.id;',result:'Mirror ran one minute before the watchman arrived. Its schedule is still active.'},
 {title:'A day that repeats',who:'Norman',
 message:'Mirror copies the last good flight to the simulator. Someone reversed the direction. I need to know which job is sending data back into real ships.',
 file:'Copy jobs',evidence:['job 11 | flight -> simulator','job 29 | simulator -> flight','job 41 | flight -> archive'],
 question:'Which job number writes simulation data to flight?',answer:'29',hint:'Read the arrows from left to right.',
 command:'pause job 29 and preserve its last run',result:'The last run contains a note from a pilot on a ship that never left the ground.'},
 {title:'The empty hangar',who:'Mira',
 message:'The note is mine. I typed it at sixteen, learning emergency landings. My ship in the lesson had a name, not a number. Match the date to the hangar log.',
 file:'Student logbook',evidence:['Note saved 14 July, 18:20','12 July | East Wind','14 July | Paper Moon','17 July | Gull'],
 question:'What did Mira call her training ship?',answer:'paper moon',hint:'Read the log for 14 July.',
 command:'move Paper Moon to archive and close the flight link',result:'Mira’s first flight is safe in the museum. No training job can reach a ship.'},
 ...investigations
]
export const totalCases=cases.length
// A progress counter alone cannot prove an old command was completed.
export function restoreCases(log:{name:string,passed?:boolean,date:number}[],saved:number[]){
 const ledger:number[]=[]
 for(const [i,c] of cases.entries()){
   const at=saved[i]||log.find(h=>h.passed&&h.name==='Titan Hunt · '+c.title)?.date
   if(!at||!Number.isSafeInteger(at)||at<1)break
   ledger.push(at)
 }
 return ledger
}
