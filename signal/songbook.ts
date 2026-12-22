/// <reference types="vite/client" />
import type {Track} from './library'
import indie from './indie.json'
import karaoke from './karaoke.json'
import {notices} from './night-records'

// Only noncommercial builds package these files. Keep deployment rights explicit.
export const songbook:Track[]=[]
if(import.meta.env.MODE==='songbook'){
 const media=import.meta.glob('../noncommercial/*.mp3',{eager:true,query:'?url',import:'default'}) as Record<string,string>
 const timings=import.meta.glob('../noncommercial/*.json',{eager:true,query:'?url',import:'default'}) as Record<string,string>
 for(const [id,title,artist,genre,source,license] of indie){
   const stem='../noncommercial/'+id
   const record=media[stem+'.mp3'],cueFile=timings[stem+'.json']
   if(!record||!cueFile)throw Error('Missing indie recording '+id)
   songbook.push({id,title,artist,genre,source,license,record,cueFile,kind:'Synced lyrics'})
   notices.set(id,'Original MP3. JamendoLyrics word timings by Simon Durand, Daniel Stoller and Sebastian Ewert. Lines regrouped and timestamps rounded. Noncommercial use only.')
 }
 for(const [id,row] of Object.entries(karaoke)){
   const [name,artist,source,rights,converted]=row as [string,string,string,string,boolean]
   const stem='../noncommercial/'+id
   const record=media[stem+'.mp3'],cueFile=timings[stem+'.json']
   if(!record||!cueFile)throw Error('Missing karaoke file '+id)
   const title=name+(['us9','us28','us32'].includes(id)?' · Explicit':'')
   songbook.push({id,title,record,cueFile,genre:'English',kind:'Synced lyrics',artist,
     source,license:'https://creativecommons.org/licenses/'+rights})
   const credits=id==='us35'?'SqueakyBelle':Number(id.slice(2))<=25?'Julian W. (SKillMaster), with BlindGuard and Silverbeam':'UltraStar Deluxe contributors'
   notices.set(id,'Music by '+artist+'. '+(converted?'Audio converted to MP3. ':'Audio unchanged. ')+
     'Karaoke timing by '+credits+'. Converted from beats to seconds, grouped into lines and normalized for typing. CC '+rights.replaceAll('/',' ').toUpperCase().trim()+'. Check source for full credits.')
 }
 const titles:Record<string,string>={
  "1": "Alphabet Song",
  "2": "Angels We Have Heard on High",
  "4": "Bingo",
  "7": "Clementine",
  "12": "O Come All Ye Faithful",
  "14": "The First Noel",
  "16": "Grandfather’s Clock",
  "19": "O Holy Night",
  "21": "Jingle Bells",
  "22": "Joy to the World",
  "23": "Auld Lang Syne",
  "24": "Little Bo Peep",
  "26": "Little Robin Redbreast",
  "28": "London Bridge",
  "29": "Mary Had a Little Lamb",
  "30": "We Wish You a Merry Christmas",
  "31": "The Muffin Man",
  "33": "Home Sweet Home",
  "34": "One for Sorrow",
  "37": "Rock-a-bye Baby",
  "38": "Row Your Boat",
  "40": "Skip to My Lou",
  "41": "Itsy Bitsy Spider",
  "42": "Twinkle Twinkle Little Star",
  "44": "This Old Man",
  "45": "A Tisket A Tasket",
  "49": "I’ve Been Working on the Railroad",
  "50": "When You and I Were Young, Maggie"
}
 for(const [number,title] of Object.entries(titles)){
   const id='csd'+number,stem='../noncommercial/'+id
   const record=media[stem+'.mp3'],cueFile=timings[stem+'.json']
   if(!record||!cueFile)throw Error('Missing vocal file '+id)
   songbook.push({id,title,record,cueFile,genre:'English',kind:'Synced lyrics',artist:'CSD · Vocal',
     source:'https://doi.org/10.5281/zenodo.4785016',license:'https://creativecommons.org/licenses/by-nc-sa/4.0/'})
   notices.set(id,'Children’s Song Dataset • Soonbeom Choi, Wonil Kim, Saebyul Park, Sangeon Yong and Juhan Nam. Source en'+number.padStart(3,'0')+'a. Audio converted to MP3. Lyrics grouped by vocal phrase using the source syllable timings. CC BY-NC-SA 4.0 • Noncommercial use only.')
 }
}