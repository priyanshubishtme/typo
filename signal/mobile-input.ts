// The physical keyboard already uses window.keydown. Mobile keyboards may send
// only input (or keyCode 229), so bridge committed edits to the same scorer.
export function phoneInput(desk:HTMLElement,press:(key:string)=>void){
 const field=document.createElement('input')
 field.className='phoneInput'
 field.type='text'
 field.inputMode='text'
 field.autocapitalize='off'
 field.autocomplete='off'
 field.spellcheck=false
 field.setAttribute('autocorrect','off')
 field.placeholder='Tap for phone keyboard'
 field.ariaLabel='Type with phone keyboard'
 desk.before(field)
 const reset=()=>{
   // Leave a deletable character for keyboards that ignore Backspace on empty inputs.
   field.value='​'
   field.setSelectionRange(1,1)
 }
 field.onfocus=reset
 field.onblur=()=>{field.value=''}
 field.ondrop=e=>e.preventDefault()
 field.onpaste=e=>e.preventDefault()
 let composing=false
 field.addEventListener('compositionstart',()=>{composing=true})
 field.addEventListener('compositionend',()=>{
   composing=false
   commit()
 })
 function commit(){
   const text=field.value
   reset()
   if(!text){press('Backspace');return}
   for(const char of text.replace(/​/g,'')){
     if(!field.isConnected)break
     press(char)
   }
 }
 field.onbeforeinput=e=>{
   if(e.inputType==='insertReplacementText'||e.inputType==='insertFromPaste')e.preventDefault()
 }
 field.oninput=()=>{if(!composing)commit()}
}
