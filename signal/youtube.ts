// Use the official player for both the picture and sound. Never fetch stream URLs.
type Host={
 getCurrentTime():number
 getDuration():number
 getAvailablePlaybackRates():number[]
 setPlaybackRate(n:number):void
 playVideo():void
 pauseVideo():void
 mute():void
 unMute():void
 seekTo(seconds:number,allowSeekAhead:boolean):void
 destroy():void
}
type Api={Player:new(frame:HTMLIFrameElement,options:{events:{
 onReady:()=>void
 onStateChange:(e:{data:number})=>void
 onError:()=>void
 onAutoplayBlocked:()=>void
}})=>Host}
const page=window as Window&{YT?:Api,onYouTubeIframeAPIReady?:()=>void}
let pending:Promise<Api>|undefined
function load(){
 if(page.YT?.Player)return Promise.resolve(page.YT)
 if(!pending)pending=new Promise<Api>((resolve,reject)=>{
   const script=document.createElement('script')
   const timeout=setTimeout(fail,15000)
   function fail(){
     clearTimeout(timeout);pending=undefined;script.remove()
     reject(Error('Player unavailable'))
   }
   page.onYouTubeIframeAPIReady=()=>{
     clearTimeout(timeout)
     if(page.YT?.Player)resolve(page.YT)
     else fail()
   }
   script.onerror=fail
   script.src='https://www.youtube.com/iframe_api'
   document.head.append(script)
 })
 return pending
}

type Events={
 ready:(rates:number[])=>void
 state:(playing:boolean,ended:boolean)=>void
 notice:(text:string)=>void
}

export function youtube(container:HTMLElement,id:string,title:string,events:Events){
 const frame=document.createElement('iframe')
 frame.title=title+' on YouTube'
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
 frame.allowFullscreen=true
 frame.src='https://www.youtube-nocookie.com/embed/'+id+'?enablejsapi=1&playsinline=1&origin='+encodeURIComponent(location.origin)
 container.replaceChildren(frame)
 let api:Host|undefined,closed=false,ready=false,paused=true
 const failed=()=>{
   clearTimeout(timer)
   if(!closed){
     paused=true;events.state(false,false)
     events.notice('Playback unavailable here. Try another pick, open YouTube or import a local copy.')
   }
 }
 const timer=setTimeout(failed,25000)
 load().then(yt=>{
   if(closed)return
   api=new yt.Player(frame,{events:{
     onReady(){
       clearTimeout(timer)
       if(!closed&&api){
         ready=true
         events.ready(api.getAvailablePlaybackRates())
       }
     },
     onStateChange(e){
       if(closed||![0,1,2].includes(e.data))return
       paused=e.data!==1
       events.state(!paused,e.data===0)
     },
     onAutoplayBlocked(){if(!closed)events.notice('Press Play inside the YouTube player to start.')},
     onError:failed
   }})
 }).catch(failed)
 return {
   get paused(){return paused},
   get duration(){return ready?api?.getDuration()||0:0},
   get currentTime(){return ready?api?.getCurrentTime()||0:0},
   play(){if(ready)api?.playVideo();else events.notice('Use Play inside the YouTube player.')},
   pause(){if(ready)api?.pauseVideo()},
   rate(value:number){if(ready)api?.setPlaybackRate(value)},
   seek(s:number){if(ready)api?.seekTo(s,true)},
   mute(flag:boolean){if(ready){if(flag)api?.mute();else api?.unMute()}},
   close(){
     clearTimeout(timer);closed=true
     api?.destroy();container.replaceChildren()
   }
 }
}
