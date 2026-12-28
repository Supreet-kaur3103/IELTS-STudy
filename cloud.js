// Account, sync and tutor integration for One Round
let client,owner='',revision=0,dirty=false,blocked=false,busy=null,changes=0,ready=false,failed='',coachBusy=false
const cfg=window.ONE_ROUND||{}
function statusText(t,bad=false){$('#syncText').textContent=t;$('#syncText').style.color=bad?'#a63034':'#15635b';$('#syncAction').hidden=!bad}
function gate(h){document.body.classList.add('locked');main.innerHTML='<section class=signin><small>ONE ROUND　/　IELTS GENERAL TRAINING</small>'+h+'</section>'}
function loginPage(hint=''){
 gate('<h1>Your study space</h1><p>Sign in with your own account to continue your lessons and mock tests.</p><form id=enter><label>Email<input name=email autocomplete=username type=email required></label><label>Password<input name=password type=password autocomplete=current-password required></label><button class=go>Sign in →</button></form><p role=alert id=hint></p><small>Only the two enrolled accounts have access. Sign out on shared devices.</small>')
 $('#hint').textContent=hint
 $('#enter').onsubmit=async e=>{
  e.preventDefault();let f=e.target;f.querySelector('button').disabled=true
  try{
   const {data,error}=await client.auth.signInWithPassword({email:f.elements.email.value.trim(),password:f.elements.password.value})
   if(error)throw error
   await loadAccount(data.user)
  }catch(err){loginPage(err.message||'Could not connect.')}
 }
}
function queueCloud(){
 if(!ready||blocked)return
 db.day=d;db.step=s??0;dirty=true;changes++
 clearTimeout(slow);statusText('Saving…');slow=setTimeout(flush,450)
}
async function flush(){
 clearTimeout(slow)
 if(busy)return busy
 if(!ready||blocked||!dirty)return !dirty&&!blocked
 busy=(async()=>{
  try{
   while(dirty&&!blocked){
    const gen=changes, snapshot=JSON.parse(JSON.stringify(db))
    const {data,error}=await client.rpc('round_write',{expected_revision:revision,learner_data:snapshot})
    if(error)throw error
    if(data===-1){blocked=true;statusText('Another device saved newer work. Export this tab before reloading.',true);return false}
    if(!Number.isInteger(data)||data!==revision+1)throw Error('Save not confirmed')
    revision=data;dirty=gen!==changes
   }
   statusText('Saved to cloud · '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}));return true
  }catch(err){statusText('Unsaved. Check connection, retry or export. '+(err.message||''),true);return false}
 })()
 try{return await busy}finally{busy=null}
}
function recovery(){
 if(blocked){if(confirm('Export this tab’s progress and reload the latest cloud version? Importing the backup later would replace the cloud copy.')){backup();setTimeout(()=>location.reload(),700)}}
 else flush()
}
async function loadAccount(user){
 const {data,error}=await client.rpc('round_read')
 if(error)throw Error('Could not load this learner. Check enrolment and run 01-database.sql. '+error.message)
 if(!data||typeof data.data!=='object')throw Error('Could not read your study record.')
 owner=user.id;person='student';db=data.data;revision=data.revision;d=db.day||0;s=db.step||0;ready=true
 document.body.classList.remove('locked');$('#dash').hidden=$('#academy').hidden=$('#account').hidden=false
 $('#who').textContent=user.email
 $('#local').textContent='Private to this account. Export before importing a backup. Import replaces this account’s record.'
 statusText('Cloud loaded · version '+revision);mapView()
 if(!revision)main.insertAdjacentHTML('afterbegin','<aside>New learner · Start fresh or use Restore backup at the bottom to import your own previous progress. Verify your email above before importing.</aside>')
}
async function logout(){
 if(coachBusy)return alert('Wait for your tutor response before signing out.')
 if(!await flush())return alert('Save or export your unsaved work before signing out.')
 ready=false;await client.auth.signOut({scope:'local'});sessionStorage.removeItem('round-login');location.reload()
}
async function post(url,{q,pcm}){
 if(url!='/coach'||!ready)throw Error('Sign in to use the tutor.')
 if(!db.tutorConsent){
  if(!confirm('Send this exercise, the text you entered and relevant study context to OpenAI via your Supabase function? API calls may cost money. Use fictional examples. This choice applies to future AI requests on your account.'))throw Error('Tutor request cancelled.')
  db.tutorConsent=true;save()
 }
 const {data,error}=await client.auth.getSession()
 if(error||!data.session||data.session.user.id!==owner)throw Error('Please sign in again.')
 const a=await fetch(cfg.url+'/functions/v1/ielts-tutor',{method:'POST',headers:{apikey:cfg.publishableKey,Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({pcm,q:q+'\nPreferred explanation style: '+(db.style||'Simple English and Hinglish')})})
 const t=await a.text();if(!a.ok)throw Error(t.slice(0,220));return t
}
function tutor(){
 leave();let x=db.chats||[],issues=Object.keys(db.errors||{}).slice(0,8).map(id=>skills[metric(id)]),last=db.runs?.filter(a=>a.done).at(-1)
 main.innerHTML='<article><small>PERSONAL IELTS TUTOR</small><h1>Ask your tutor</h1>Day '+(d+1)+' · '+lessons[d][0]+'</article><section><label>Explanation style<select id=style>'+['Simple English and Hinglish','Clear English only','Advanced English, aiming for Band 8'].map(z=>'<option '+(db.style==z?'selected':'')+'>'+z+'</option>').join('')+'</select></label><div class=row><button onclick="suggest(0)">Teach today’s topic</button><button onclick="suggest(1)">Review my mistakes</button><button onclick="suggest(2)">Practise speaking</button></div><label>Question or answer<textarea id=ask maxlength=6500 placeholder="Ask a question or paste your answer…"></textarea></label><button id=sendCoach class=go>Ask tutor →</button><aside id=coachReply hidden></aside><small>Study allowance applies · 1–2 credits per text request. Up to 15 AI requests per learner per UTC day, including corrections. Sends your text, last exchange, topic, open skill categories and latest mock summary. Course recordings stay local. My coach can send a clip only with separate permission. The last 20 chat exchanges are stored.</small><p><button id=clearTutor>Clear chat</button> <button onclick="db.tutorConsent=false;save();alert(\'You will be asked before sending again.\')">Reset consent</button></p><div id=chatLog></div></section>'
 function history(){if($('#chatLog'))$('#chatLog').innerHTML=[...(db.chats||[])].reverse().map(c=>'<details><summary>'+esc(c.ask.slice(0,75))+'</summary>'+esc(c.ask)+'\n\n'+esc(c.reply)+'</details>').join('')}
 history()
 $('#style').onchange=e=>{db.style=e.target.value;save()}
 $('#clearTutor').onclick=()=>{if(!coachBusy&&confirm('Clear your saved tutor conversations?')){db.chats=[];save();tutor()}}
 $('#sendCoach').onclick=async e=>{
  let ask=$('#ask').value.trim(),el=$('#coachReply'),btn=e.target
  if(!ask||coachBusy)return
  coachBusy=true;btn.disabled=true;el.hidden=false;el.textContent='Thinking…'
  try{
   const context={day:d+1,lesson:lessons[d].slice(0,2),skillsToPractise:issues,latestMock:last?summaryRun(last):'No mock yet',previous:x.length?JSON.stringify(x.at(-1)).slice(-1400):''}
   let reply=await post('/coach',{q:'Use the learner profile only when helpful. '+JSON.stringify(context)+'\nLearner: '+ask})
   db.chats=[...x,{ask,reply}].slice(-20);x=db.chats;el.textContent=reply;save();history();if(el.isConnected)$('#ask').value=''
  }catch(err){el.textContent=err.message||'Check that ielts-tutor is deployed and try again.'}
  finally{btn.disabled=false;coachBusy=false}
 }
}
function suggest(n){$('#ask').value=['Explain today’s rule with two examples, then ask me one question and wait for my answer.','Look at my weak skills and mock summary. Identify a practice priority. Give one short exercise, then wait.','Act as my Speaking examiner. Ask a single Part 1 question, wait, and help me improve my answer.'][n];$('#ask').focus()}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)flush()})
window.addEventListener('online',()=>{if(dirty&&!blocked)flush()})
async function boot(){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url)||!/^sb_publishable_[\w-]{15,}$/.test(cfg.publishableKey)||!window.supabase)return gate('<h1>Connect your study space</h1><p>Complete the setup guide. Check config.js and supabase.js, then refresh this page. Only use the publishable key.</p>')
 client=supabase.createClient(cfg.url,cfg.publishableKey,{auth:{storage:sessionStorage,storageKey:'round-login',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}})
 gate('<h2>Loading your account…</h2>')
 try{let {data}=await client.auth.getSession();if(data.session)await loadAccount(data.session.user);else loginPage()}catch(e){loginPage(e.message)}
}
boot()
