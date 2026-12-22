import type {Track} from './library'
import {stamp} from './captions'

// Original practice copy. Keep it distinct from artist lyrics and accessibility captions.
const text={
 hindi:['raat ki aakhri gaadi','ek nayi dhun','dheere se suno','shehar ki roshni','saath chalo','taaron ke neeche','baarish ki boondein','chhoti si khushi','sur aur taal','nadi ke kinaare','kal phir milenge','dhun yaad rakhna','safar abhi baaki hai','ghar ki ore','dil se gaao','aaj ka din'],
 choir:['voices in the hall','keep an even tempo','a breath between notes','hear the harmony','a single voice','listen for the echo','the next refrain','a quiet interval','the old recording','follow the melody','one beat at a time','the final chord'],
 park:['first pitch','a crowd in the stands','keep your eye on the ball','sun over the field','a long fly ball','a double play','catch at the fence','round third base','slide into home','the dugout erupts','one last inning','score the winning run'],
 winter:['remember the year','a winter evening','call an old friend','the last night in town','a bright brass melody','lights in the square','the midnight bell','another year begins','raise a glass','a new calendar','time to celebrate','a song for old friends'],
 meadow:['sun on the meadow','mist over the valley','the soft morning light','wildflowers in bloom','a gentle breeze','a tree on the hill','listen for the wind','follow the footprints','a rustle in the leaves','a shadow passes','light as a feather','a quiet clearing','look up at the sky','a bright patch of grass','among the branches','an unexpected visitor']
}
const commons='https://commons.wikimedia.org/wiki/File:'
const pd='https://creativecommons.org/publicdomain/mark/1.0/'
export const archive:Track[]=[]
export const notices=new Map<string,string>()
function add(id:string,title:string,artist:string,genre:string,file:string,license:string,seconds:number,theme:keyof typeof text){
 const video=genre==='Video',pool=text[theme]
 const n=Math.floor(seconds/6)
 const lines=Array.from({length:n},(_,i)=>{
   const j=(i+Math.floor(i/pool.length)*5)%pool.length
   const phrase=pool[j]+(i%3===2?' '+pool[(j+3)%pool.length]:'')
   return '['+stamp(i*seconds/n)+'] '+phrase
 }).join('\n')
 archive.push({id,title,artist,genre,source:file.startsWith('https:')?file:commons+file,license,
   record:video?'./films/'+id+'.mp4':'./vocals/'+id+'.mp3',lines,video,kind:'Timed drill'})
 notices.set(id,(license===pd?'Public domain':'Creative Commons · '+(id==='binbataye'?'BY-SA 3.0':'BY 3.0'))+
   ' · Transcoded for browser playback. Original Typo practice phrases, independent of the recording.'+
   (id==='bunny'?' © 2008 Blender Foundation / www.bigbuckbunny.org':''))
}
add('binbataye','Binbataye','Gadadharadas','Hindi','Binbataye_Hindi_pop.oga','https://creativecommons.org/licenses/by-sa/3.0/',155,'hindi')
add('honge','Honge Kaamyab','NCERT Official','Hindi','Honge_Kaamyab_Hindi_-_Aao_Milkar_Gaayein.opus','https://creativecommons.org/licenses/by/3.0/',193,'hindi')
add('ball','Take Me Out to the Ball Game','Edward Meeker','English','MeekerBallGame.ogg',pd,129,'park')
add('grace','Amazing Grace','Sacred Harp Singing Society · Alan and John Lomax','English','Amazing_Grace_-_Sacred_Harp_Singing_Society.ogg',pd,218,'choir')
add('auld','Auld Lang Syne','U.S. Navy Band','English','Auld_Lang_Syne_-_U.S._Navy_Band.ogg',pd,64,'winter')
add('bunny','Big Buck Bunny','Blender Foundation','Video','https://peach.blender.org/about/','https://creativecommons.org/licenses/by/3.0/',596,'meadow')
add('navy','Auld Lang Syne · Live','U.S. Navy Band','Video','United_States_Navy_Band_-_Auld_Lang_Syne.webm',pd,163,'winter')
