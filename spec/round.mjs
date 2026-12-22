// Call after installing the Playwright clock. Advance in ten-second blocks.
export async function round(p,seconds=120,rate=44){
 for(let s=0;s<seconds;s+=10){
   await p.evaluate(n=>{
     for(let j=0;j<n;j++){
       const key=document.querySelector('#line strong')?.textContent
       if(!key)throw Error('Round ended early')
       window.dispatchEvent(new KeyboardEvent('keydown',{key}))
     }
   },rate)
   await p.clock.fastForward(10000)
 }
 await p.waitForSelector('#back')
}
