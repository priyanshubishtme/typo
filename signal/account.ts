import {challenge} from './arrival'
import {main,$,data,fresh,repairCases,save,link,esc} from './state'
import {unlock,user,logout} from './vault'
export function account(){
 const signup=location.hash.endsWith('/signup')
 if(user){
   const {days,done}=challenge()
   main.innerHTML=`<section class="panel signForm"><small>${user.token?'CLOUD PROFILE':'LOCAL PROFILE'}</small><h2>${esc(user.name)}</h2><p>Your results and course progress are encrypted ${user.token?'and synced to the server':'in this browser'}. Kept media files use separate, unencrypted device storage. Reloading signs you out.</p>
   <a href="#routine" class="accountPlan"><small>30-DAY CHALLENGE</small>
   <b>${days.length} of 30 days complete</b>
   <progress max="30" value="${days.length}" aria-label="Active days"></progress>
   <span>${days.length===30?'Review the plan':done?'View today’s results':'Open today’s practice'} →</span></a>
   <div class="actions">${link('insights','Insights')}<button class="btn hot" id="logout">Sign out</button></div></section>`
   $('#logout').onclick=logout
   return
 }
 main.innerHTML=`<dialog class="access" aria-labelledby="accountTitle"><button id="dismissAccount" aria-label="Close">×</button><form class="panel signForm">
 <h2 id="accountTitle">${signup?'Sign up':'Sign in'}</h2>
 <div class="accountSwitch">${signup?'Already have an account?':'New to Typo?'} ${link(signup?'account/login':'account/signup',signup?'Sign in':'Create an account','')}</div>
 <label hidden id="cloudChoice">${signup?'Save progress':'Profile'}<select id="location"><option value="device">This browser</option><option value="cloud">Cloud · across devices</option></select></label>
 <label>Username<input id="handle" autocomplete="username" autocapitalize="none" spellcheck="false" required pattern="[a-zA-Z0-9_\\-]{3,24}" maxlength="24" placeholder="3–24 characters" title="Use letters, numbers, _ or -"></label>
 <label for="pass">Password</label>
 <div class="secretField"><input id="pass" type="password" required autocomplete="${signup?'new':'current'}-password" minlength="12" maxlength="128" placeholder="12+ characters"><button type="button" id="showPass" aria-controls="pass">Show</button></div>
 ${signup?'<label class="carryProgress"><input id="carry" type="checkbox"> Copy guest progress and settings. Media stays separate.</label>':''}
 <p id="privacy"></p>
 <p role="status" id="authStatus"></p>
 <div class="actions"><button type="submit" class="btn hot">${signup?'Create profile':'Sign in'}</button>
 ${link('home','Continue as guest','btn asGuest')}</div>
 </form></dialog>`
 const modal=$<HTMLDialogElement>('.access')
 const close=()=>$('#goBack').click()
 const switchMode=$<HTMLAnchorElement>('.accountSwitch a')
 switchMode.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   history.replaceState(history.state,'',switchMode.hash)
   modal.close()
   account()
 }
 modal.oncancel=e=>{e.preventDefault();close()}
 $('#dismissAccount').onclick=close
 modal.showModal()
 const form=$<HTMLFormElement>('.signForm'),status=$('#authStatus')
 const pass=$<HTMLInputElement>('#pass'),show=$('#showPass')
 show.onclick=()=>{
   pass.type=pass.type==='password'?'text':'password'
   show.textContent=pass.type==='password'?'Show':'Hide'
   pass.focus()
 }
 const place=$<HTMLSelectElement>('#location'),info=$('#privacy')
 const preference='typo.profile.location.'+location.pathname
 const describe=()=>{
   const storage=place.value==='cloud'?'Progress syncs across devices.':'Clearing this browser’s data removes local profiles.'
   info.textContent=storage+' Reloading signs you out.'+(signup?' No password reset.':'')
 }
 describe()
 place.onchange=()=>{describe();status.textContent=''}
 if(location.pathname==='/')void fetch('/api/ready').then(r=>r.ok?r.json():null).then(r=>{
   if(!r?.profiles||!form.isConnected||form.ariaBusy==='true')return
   $('#cloudChoice').hidden=false
   // Never switch where credentials go once the user has started typing.
   if(!pass.value&&!$<HTMLInputElement>('#handle').value&&!form.matches(':focus-within')){
     try{if(localStorage.getItem(preference)==='cloud')place.value='cloud'}catch{}
   }
   describe()
 }).catch(()=>{})
 form.onsubmit=async e=>{
   e.preventDefault()
   const button=$<HTMLButtonElement>('.signForm [type=submit]')
   if(button.disabled)return
   form.ariaBusy='true'
   button.disabled=place.disabled=true
   status.textContent=signup?'Creating profile…':'Signing in…'
   try{
     const profile=await unlock($<HTMLInputElement>('#handle').value.toLowerCase(),$<HTMLInputElement>('#pass').value,signup,signup&&$<HTMLInputElement>('#carry').checked?structuredClone(data):fresh(),place.value==='cloud',()=>form.isConnected)
     try{localStorage.setItem(preference,place.value)}catch{}
     Object.assign(data,fresh(),profile);repairCases();save()
     location.replace('#home')
   }catch(err){status.textContent=err instanceof Error?err.message:'Storage unavailable.';form.ariaBusy='false';button.disabled=place.disabled=false}
 }
}
