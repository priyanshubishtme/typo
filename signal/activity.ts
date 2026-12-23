// Classify legacy saved sessions in one place. Labels in both reports
// must agree even for profiles created before the daily calendar.
export const groups=['All sessions','Typing tests','Course & practice','Arcade','The Last Signal','Titan Hunt','Archived sessions','Daily practice']
export function activity(name:string){
 if(name.startsWith('Test ·'))return 1
 if(name.startsWith('Chapter '))return 4
 if(name.startsWith('Titan Hunt ·'))return 5
 if(name.startsWith('Treasure ·'))return 6
 if(name.startsWith('Daily ·'))return 7
 if(name.includes(' · Lv '))return 3
 return 2
}
