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
 main.innerHTML=`<dialog class="access"><button id="dismissAccount" aria-label="Close">×</button><form class="panel signForm"><small>ACCOUNT</small><h2>${signup?'Sign up':'Sign in'}</h2>
 <label hidden id="cloudChoice">Save to<select id="location"><option value="device">This device</option><option value="cloud">Cloud account</option></select></label>
 <p id="privacy">${signup?'Create a profile on this device.':'Return to your private practice history.'} Saved only in this browser. Reloading signs you out. Clearing site data removes profiles. There is no password reset.</p>
 <label>Username<input id="handle" autocomplete="username" required pattern="[a-zA-Z0-9_\\-]{3,24}" maxlength="24" placeholder="3–24 characters" title="Use letters, numbers, _ or -"></label>
 <label>Password<input type="password" id="pass" required autocomplete="${signup?'new':'current'}-password" minlength="12" maxlength="128" placeholder="12+ characters"></label>
 ${signup?'<label class="carryProgress"><input id="carry" type="checkbox"> Copy guest results, settings, practice and mission progress. Guest data stays on this device. Media history and files are separate.</label>':''}
 <p role="status"  id="authStatus"></p>
 <div class="actions"><button class="btn hot">${signup?'Create profile':'Sign in'}</button>
 ${link('home','Continue as guest','btn asGuest')}</div>
 <div class="accountSwitch">${signup?'Already have an account?':'New to Typo?'} ${link(signup?'account/login':'account/signup',signup?'Sign in':'Create an account','')}</div></form></dialog>`
 const modal=$<HTMLDialogElement>('.access')
 modal.oncancel=e=>{e.preventDefault();$('#goBack').click()}
 $('#dismissAccount').onclick=()=>$('#goBack').click()
 modal.showModal()
 const form=$<HTMLFormElement>('.signForm'),status=$('#authStatus')
 const place=$<HTMLSelectElement>('#location'),info=$('#privacy'),local=info.textContent
 if(location.pathname==='/')void fetch('/api/ready').then(r=>r.ok?r.json():null).then(r=>{
   if(r?.profiles&&form.isConnected)$('#cloudChoice').hidden=false
 }).catch(()=>{})
 place.onchange=()=>{info.textContent=place.value==='cloud'?'Sign in on another device to resume. Progress syncs to this server. Kept recordings stay on this device. Reloading signs you out. No password reset.':local}
 form.onsubmit=async e=>{
   e.preventDefault()
   const button=form.querySelector('button')!
   if(button.disabled)return
   button.disabled=true;status.textContent='Opening profile…'
   try{
     const profile=await unlock($<HTMLInputElement>('#handle').value.toLowerCase(),$<HTMLInputElement>('#pass').value,signup,signup&&$<HTMLInputElement>('#carry').checked?structuredClone(data):fresh(),place.value==='cloud')
     Object.assign(data,fresh(),profile);repairCases();save()
     location.hash='home'
   }catch(err){status.textContent=err instanceof Error?err.message:'Storage unavailable.';button.disabled=false}
 }
}
