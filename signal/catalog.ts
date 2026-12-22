// Only the video shelf uses the external player. Songs use our licensed MP3 files.
export type PickItem={genre:string,id:string,title:string,artist:string,record?:string,source?:string,license?:string}
export const songs:PickItem[]=[
 ["1481500", "Feel (Stripped)", "Cortez", "English", "https://www.jamendo.com/track/1481500/feel-stripped", "https://creativecommons.org/licenses/by/3.0/"],
 ["1559614", "Is It Right?", "Lower Loveday", "English", "https://www.jamendo.com/track/1559614/is-it-right", "https://creativecommons.org/licenses/by-sa/3.0/"],
 ["1556580", "Bad Side", "Rxbyn", "English", "https://www.jamendo.com/track/1556580/bad-side", "https://creativecommons.org/licenses/by/3.0/"],
 ["1348566", "Esencia", "NANDOMALO", "Spanish", "https://www.jamendo.com/track/1348566/esencia/lyrics", "https://creativecommons.org/licenses/by-sa/3.0/"],
 ["1173749", "Christmas avec toi", "I'M FRESH! YOU'RE PRETTY!", "French", "https://www.jamendo.com/track/1173749/christmas-avec-toi/lyrics", "https://creativecommons.org/licenses/by/3.0/"],
 ["34276", "Freifliegen", "Durch Dick und Dünn", "German", "https://www.jamendo.com/track/34276/freifliegen/lyrics", "https://creativecommons.org/licenses/by-sa/2.5/"],
 ["1839762", "Le musée d'air contemporain", "KPTN", "French", "https://www.jamendo.com/track/1839762/le-musee-d-air-contemporain/lyrics", "https://creativecommons.org/licenses/by/3.0/"],
 ["1219578", "Keine Lust", "Jonny M", "German", "https://www.jamendo.com/track/1219578/keine-lust/lyrics", "https://creativecommons.org/licenses/by-sa/3.0/"],
 ["964535", "Les files d'attente", "LAW'", "French", "https://www.jamendo.com/track/964535/les-files-d-attente/lyrics", "https://creativecommons.org/licenses/by-sa/3.0/"],
 ["964542", "Mère nature", "LAW'", "French", "https://www.jamendo.com/track/964542/mere-nature/lyrics", "https://creativecommons.org/licenses/by-sa/3.0/"],
].map(([id,title,artist,genre,source,license])=>({id,title,artist,genre,source,license,record:'./vocals/'+id+'.mp3'}))
const entries=[
 ["Comedy","9LhLjpsstPY","The Exam","Mr Bean"],
 ["Comedy","Dd7FixvoKBw","Substitute Teacher - Key & Peele","Comedy Central"],
 ["Comedy","cVsQLlk-T0s","More Cowbell - SNL","Saturday Night Live"],
 ["Comedy","wQA68Oqr1qE","Cheating - Stand Up Comedy","Anubhav Singh Bassi"],
 ["Comedy","c7QYEedjb_o","Friends, Crime & the Cosmos","Abhishek Upmanyu"],
 ["Comedy","WLAq3JVJ6Ho","Substitute Teacher Pt. 2 - Key & Peele","Comedy Central"],
 ["Comedy","Uqa_CpD8kIY","Doorbells and More - Saturday Night Live","Saturday Night Live"],
 ["Comedy","K_bX_jX9O8w","The Curse of Mr Bean","Mr Bean"],
 ["Comedy","8S0FDjFBj8o","How to sound smart in your TEDx Talk","TEDx Talks"],
 ["Comedy","J---aiyznGQ","Keyboard Cat","Keyboard Cat!"],
 ["Talks","arj7oStGLkU","Inside the Mind of a Master Procrastinator","TED"],
 ["Talks","iG9CE55wbtY","Do schools kill creativity?","TED"],
 ["Talks","UF8uR6Z6KLc","Steve Jobs' 2005 Stanford Commencement Address","Stanford"],
 ["Talks","5MgBikgcWnY","The first 20 hours -- how to learn anything","TEDx Talks"],
 ["Talks","eIho2S0ZahI","How to Speak So That People Want to Listen","TED"],
 ["Explore","pTn6Ewhb27k","Why No One Has Measured The Speed Of Light","Veritasium"],
 ["Explore","LXb3EKWsInQ","Costa Rica in 4K","Jacob + Katie Schwarz"],
 ["Explore","jNQXAC9IVRw","Me at the zoo","jawed"],
 ["Explore","U4FNBMZsqrY","DOOM: Behind the Music","GDC Festival of Gaming"],
 ["Explore","6ZfuNTqbHE8","Avengers: Infinity War trailer","Marvel Entertainment"],
]
export const catalog:PickItem[]=entries.map(([genre,id,title,artist])=>({genre,id,title,artist}))
export const records:PickItem[]=[
 ['Monkeys Spinning Monkeys','USUAN1400011'],
 ['Sneaky Snitch','USUAN1100772'],
 ['Carefree','USUAN1400037'],
 ['Fluffing a Duck','USUAN1100768'],
 ['Investigations','USUAN1100646']
].map(([title,id])=>({title,id,artist:'Kevin MacLeod',genre:'Instrumentals',
 record:'./records/'+title.toLowerCase().replaceAll(' ','-')+'.mp3'}))
export function isVideo(item:PickItem){
 return ['Comedy','Talks','Explore'].includes(item.genre)
}
