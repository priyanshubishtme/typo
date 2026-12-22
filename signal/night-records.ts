import type {Track} from './library'
import {stamp} from './captions'

// Original practice copy. Keep it distinct from artist lyrics and accessibility captions.
const text={
 fiesta:['una voz en la plaza','canta conmigo','la guitarra suena','un paso a la vez','la fiesta comienza','bajo la luna','palmas al ritmo','otra vez juntos'],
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
 const aligned=['binbataye','binfilm','bhagwan','beti','shaadi','vivah','haldi','ball','shenandoah'].includes(id)
 const credit=license===pd?'Public domain':license.includes('/zero/')?'CC0 1.0':'CC '+license.split('/').slice(-3,-1).join(' ').toUpperCase()
 if(aligned){
   const key=id==='binfilm'?'binbataye':id
   archive.push({id,title,artist,genre,source:commons+file,license,video,
     record:video?'./films/'+id+'.mp4':'./vocals/'+id+'.mp3',
     cueFile:'./vocals/'+key+'.json',kind:'Synced lyrics'})
   const script=theme!=='hindi'?'':key==='binbataye'?' Roman Hindi.':' Regional folk performance in Roman script. Dialect spelling varies.'
   notices.set(id,credit+' · Transcoded for browser playback. Lead vocal transcribed by ear with approximate line starts.'+script+' The same source terms apply to the transcription.')
   return
 }
 const n=Math.max(6,Math.floor(seconds/6))
 const lines=Array.from({length:n},(_,i)=>{
   const j=(i+Math.floor(i/pool.length)*5)%pool.length
   const phrase=pool[j]+(i%3===2?' '+pool[(j+3)%pool.length]:'')
   return '['+stamp(i*seconds/n)+'] '+phrase
 }).join('\n')
 archive.push({id,title,artist,genre,source:file.startsWith('https:')?file:commons+file,license,
   record:video?'./films/'+id+'.mp4':'./vocals/'+id+'.mp3',lines,video,kind:'Timed drill'})
 notices.set(id,credit+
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

const sa='https://creativecommons.org/licenses/by-sa/3.0/'
add('kirtana','Kirtana in Hindi','Hauz Khas singers · Subhashish Panigrahi','Hindi','Kirtana_in_Hindi.ogg',sa,88,'hindi')
add('vande','Vande Mataram','Pt. Chandrashekhar Vaze · All India Radio','Sanskrit / Bengali','Vande_Mataram_by_Pt._Chandrashekhar_Vaze.ogg','https://creativecommons.org/publicdomain/zero/1.0/',202,'hindi')
add('veena','Vande Mataram · Mohan Veena','Pt. Vishwa Mohan Bhatt · Suyash Dwivedi','Instrumentals','Vande_Mataram_on_Mohan_Veena.ogg','https://creativecommons.org/licenses/by-sa/4.0/',145,'hindi')
add('mananitas','Las Mañanitas · Opening','Elisa · Kenmayer / Educational Options','Spanish','Las_Mananitas.ogg',sa,35,'fiesta')
add('cucaracha','La Cucaracha · Chorus','Elisa · Sean Buss · Kenmayer / Educational Options','Spanish','La_Cucaracha.ogg',sa,43,'fiesta')
add('shenandoah','Shenandoah','US Air Force Singing Sergeants · arr. Floyd Werle and Michael Davis','English','Shenandoah.ogg',pd,131,'meadow')
add('maria','Ave Maria','Anton Bruckner · U.S. Navy Band','Classical','Ave_Maria_(USNB).ogg',pd,193,'choir')
add('bells','Jingle Bells · 90 BPM','Kevin MacLeod (incompetech.com)','Instrumentals','Jingle_Bells_(90bpm)_(Kevin_MacLeod)_(ISRC_USUAN1100187).oga','https://creativecommons.org/licenses/by/3.0/',142,'winter')
add('bhagwan','Bhagwan Ka Geet','अनुश्री साव','Hindi','भगवान_का_गीत.webm','https://creativecommons.org/publicdomain/zero/1.0/',55,'hindi')
add('beti','Beti Ka Geet','अनुश्री साव','Hindi','बेटी_का_गीत.webm','https://creativecommons.org/publicdomain/zero/1.0/',83,'hindi')
add('shaadi','Bete Ke Shaadi Geet','Gayatri2612','Hindi','बेटे_के_शादी_गीत.webm','https://creativecommons.org/publicdomain/zero/1.0/',103,'hindi')
add('vivah','Vivah Geet','Gayatri2612','Hindi','विवाह_गीत.webm','https://creativecommons.org/publicdomain/zero/1.0/',95,'hindi')
add('haldi','Haldi Geet','Gayatri2612','Hindi','लड़की_की_शादी_की_हल्दी_गीत.webm','https://creativecommons.org/licenses/by-sa/4.0/',84,'hindi')
add('binfilm','Binbataye · Music video','Gadadharadas','Video','Binbataye_Hindi_pop_video.webm','https://creativecommons.org/licenses/by-sa/3.0/',156,'hindi')
