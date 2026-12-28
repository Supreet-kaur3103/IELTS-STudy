window.Coach=(()=>{
const names=['Listening','Reading','Writing','Speaking','Grammar','Vocabulary','Spelling'],levels=['Foundations','Supported','Independent','Stretch','Challenge']
const tips=['Listen for corrections such as “actually”. Write the final choice.','Underline the claim. Find the evidence before deciding.','Use one point per paragraph. Explain why, then give a specific example.','Answer directly, add a reason and tell a short story. Record a second take.','Circle the subject, mark the time and check the verb ending.','Learn a phrase with the word. Use it in a new sentence.','Say each chunk, cover the word, write it and check the doubled letters.']
const today=()=>dayNo(), state=()=>db.adaptiveV1??={start:today(),days:{},cards:{},reviews:{},base:0,goals:[8,7,7,7,7.5]}
const log=()=>state().days[today()]??={items:{},work:{}}
const date=t=>{let x=new Date(t);return Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())/86400000}
const btn=(t,f,c='')=>'<button class="'+c+'" onclick="Coach.'+f+'">'+t+'</button>'
const pack=v=>v.map(x=>({yes:x.filter(Boolean).length,n:x.length,p:x.length?Math.round(100*x.filter(Boolean).length/x.length):null}))
function scores(a,b){
 let v=names.map(()=>[])
 for(let n=a;n<=b;n++){
  for(let [id,ok] of Object.entries(db.journal?.[n]?.first||{})){
   let k=id.split('-')[1]||'',i=id.startsWith('grammar-')?4:({0:6,1:1,2:1,3:0,4:4})[k]??(k.startsWith('word')?5:-1)
   if(i>=0)v[i].push(ok)
  }
  for(let item of Object.values(state().days[n]?.items||{}))v[item.i].push(item.ok)
 }
 for(let j=0;j<63;j++){
  let z=db[j]?.test;if(!z?.done||date(z.done)<a||date(z.done)>b)continue
  let i=0;for(let block of paper(j).blocks)for(let q of block.qs)v[block.title.startsWith("Recall")?5:+!block.audio].push(validAns(z.ans[i++],q[1]))
 }
 for(let r of db.runs||[])if(r.done&&!r.early&&date(r.done)>=a&&date(r.done)<=b)
  for(let k of [0,1])if(Number.isFinite(r.score?.[k]))for(let i=0;i<40;i++)v[k].push(i<r.score[k])
 return pack(v)
}
function difficulty(end){
 let lv=names.map(()=>state().base),start=state().start
 for(let n=start;n<=end&&n<start+366;n++){
  scores(n,n).forEach(({p,n:count},i)=>{
   if(count>=3)lv[i]=p<50?0:p<65?Math.max(0,lv[i]-1):Math.min(4,lv[i]+(p>=90?2:p>=80?1:0))
  })
 }
 return lv
}
const pct=x=>x.n?x.p+'% · '+x.yes+'/'+x.n:'No checks'
function plan(n){
 const recent=scores(n-6,n),lv=difficulty(n),order=names.map((_,i)=>i).sort((i,j)=>(recent[i].p??55)-(recent[j].p??55))
 return order.map((i,j)=>({i,minutes:[15,10,10,10,5,5,5][j],level:lv[i]}))
}
function preset(i){
 const a=state();a.goals=i?[9,8.5,7.5,8,8.5]:[8,7,7,7,7.5];a.base=i?2:0;a.setup=true
 db.style=i?'Advanced English, aiming for Band 8':'Simple English and Hinglish';activity();view()
}
function goals(){
 state().goals=Array.from(document.querySelectorAll('.goalInput'),e=>Number(e.value));state().setup=true;activity();view()
}
function due(){return Object.values(state().cards).filter(c=>c.next<=today()).sort((a,b)=>a.next-b.next)}
function card(word,hint,correct=false){
 let key=normal(word);if(!key||key.length>80||Object.hasOwn(Object.prototype,key))return
 let all=state().cards,c=all[key]
 if(!correct)all[key]={word:key,hint,stage:0,next:today()+1,miss:(c?.miss||0)+1}
 else if(c&&c.next<=today()){c.stage++;c.next=today()+[0,3,7,30][Math.min(c.stage,3)]}
}
function collect(){
 for(let i=0;i<63;i++)for(let w of db[i]?.miss||[])if(!Object.hasOwn(state().cards,normal(w)))card(w,'Previous spelling error')
}
function summary(n){
 let z=scores(n-6,n),old=scores(n-13,n-7)
 return names.map((name,i)=>name+' '+pct(z[i])+' vs '+pct(old[i])+' last week').join('; ')
}
function evidence(n){
 return [0,1].map(i=>{
 let r=(db.runs||[]).filter(a=>a.done&&!a.early&&date(a.done)<=n&&Number.isFinite(a.score?.[i])).at(-1)
 if(!r)return names[i]+' · no complete section'
 return names[i]+' · '+r.score[i]+'/40 on '+stamp(date(r.done))+' · '+(r.score[i]>=[30,35][i]?'at or above':'below')+' rough Band 7 reference'
 }).join('\n')
}
function trend(n){
 let result='<details open><summary>Seven-day trend · objective accuracy</summary>'
 for(let t=n-6;t<=n;t++){
 let z=scores(t,t).filter((_,i)=>i!==2&&i!==3),num=z.reduce((s,x)=>s+x.n,0),total=z.reduce((s,x)=>s+x.yes,0),p=num?Math.round(100*total/num):0
 result+='<div style="display:grid;grid-template-columns:105px 1fr 52px;align-items:center;gap:8px;margin:6px 0"><span>'+stamp(t)+'</span><progress style="width:100%;accent-color:#4c3ac5" max=100 value='+p+'></progress><b>'+(num?p+'%':'—')+'</b></div>'
 }
 let times=Object.values(state().days[n]?.items||{}).filter(x=>x.i===1&&x.ms).map(x=>x.ms)
 return result+(times.length?'Coach reading · '+Math.round(times.reduce((s,v)=>s+v,0)/1000/times.length)+' seconds per question, including pauses.':'')+'</details>'
}
function view(n=today()){
 if(!ready)return
 const fresh=!db.adaptiveV1;prepMock();collect();if(fresh)save();let a=state(),now=today(),z=scores(n,n),old=scores(n-1,n-1),lv=difficulty(n-1),next=difficulty(n),p=plan(n),weak=p[0].i
 let hist=[...new Set([now,...Object.keys(a.days).map(Number),...Object.keys(db.journal||{}).map(Number),...(db.runs||[]).filter(x=>x.done).map(x=>date(x.done)),...Array.from({length:63},(_,i)=>db[i]?.test?.done).filter(Boolean).map(date)])].sort((a,b)=>b-a)
 let cards=Object.values(a.cards),st=a.days[n],words=wc(st?.work?.[2]),past=n!==now
 let delta=(x,y)=>x.p==null||y.p==null?'':(x.p>=y.p?'+':'')+(x.p-y.p)+' pp'
 main.innerHTML='<div class="adapt"><article><small>PERSONAL COACH　 /　'+stamp(n)+'</small><h1>'+(!a.setup?'Choose your starting point':'Your next steps')+'</h1><p>'+Math.max(0,Date.UTC(2027,2,1)/86400000-now)+' days until 1 March · '+xp()+' XP · '+streak()+' day streak</p>'+btn('Start today’s practice','practice('+plan(now-1)[0].i+')','on')+' '+btn('Full mock exams','mocks()')+'</article>'+
 '<details '+(!a.setup?'open':'')+'><summary>My targets · overall '+esc(a.goals[4])+'</summary><p>Choose once on your own account. Presets set your starting difficulty and tutor language. Your work stays saved.</p>'+btn('Foundations · Hinglish','preset(0)')+' '+btn('Independent · English','preset(1)')+'<div class=skillgrid>'+[...names.slice(0,4),'Overall'].map((s,i)=>'<label>'+s+'<select class=goalInput>'+Array.from({length:17},(_,j)=>'<option '+(a.goals[i]==j/2+1?'selected':'')+'>'+(j/2+1)+'</option>').join('')+'</select></label>').join('')+'</div>'+btn('Save targets','goals()','go')+'</details>'+
 '<section><div class=row><h2>Daily report</h2><select aria-label="Report date" onchange="Coach.view(+this.value)">'+hist.map(t=>'<option value='+t+' '+(n===t?'selected':'')+'>'+stamp(t)+'</option>').join('')+'</select></div><p>First attempts · pp = percentage points since yesterday. Writing and speaking use four self-checks each. Practice scores are not bands.</p><div class=skillgrid>'+
 z.map((x,i)=>'<div class=skill><b>'+names[i]+'</b> '+(i===2||i===3?'· self':'')+'<div>'+pct(x)+' <strong>'+delta(x,old[i])+'</strong></div><progress max=100 value='+(x.p||0)+'></progress><small>'+levels[lv[i]]+(next[i]!=lv[i]?' → '+levels[next[i]]:'')+'</small></div>').join('')+'</div>'+
 '<p>'+words+' words in coach draft · '+esc(st?.seconds||0)+' seconds recorded · '+Object.keys(db.journal?.[n]?.fixed||{}).length+' course errors fixed</p>'+
 trend(n)+'<aside>'+esc(evidence(n))+'</aside><p>Next focus · '+names[weak]+'. '+tips[weak]+'</p>'+
 '<details><summary>How difficulty changes</summary>At least three checks per skill per day. Under 50% returns to basics. 50–64% steps down one level. 65–79% holds. 80–89% moves up one. 90%+ moves up two, capped at Challenge. Changes apply to coach activities tomorrow. Full mocks stay fixed. Unassessed skills get practice time too.</details></section>'+
 '<section><h2>'+(past?'Following day':'Tomorrow')+' · 60 minutes</h2>'+p.map(({i,minutes,level})=>'<p><b>'+minutes+' min · '+names[i]+'</b> · '+levels[level]+'<br>'+tips[i]+'</p>').join('')+'<small>The mock is extra. Buttons below open today’s level.</small></section>'+
 '<section><h2>Today’s practice</h2><div class=skillgrid>'+plan(now-1).map(({i,minutes,level})=>btn(names[i]+' · '+minutes+' min<br>'+levels[level],'practice('+i+')')).join('')+'</div><h3>Spelling memory</h3>'+due().length+' due · '+cards.filter(c=>c.stage>=3).length+' retained · '+cards.length+' tracked<p>'+btn('Review due words','practice(6)','go')+'</p><details><summary>Revision calendar</summary>'+cards.map(c=>esc(c.word)+' · '+c.miss+' misses · '+Math.min(3,c.stage)+'/3 · '+stamp(c.next)).join('\n')+'</details></section>'+
 '<section><h2>Weekly review</h2><p>Last seven days compared with the previous seven</p>'+summary(n).split('; ').map(x=>'<p>'+x+'</p>').join('')+'<p>Target overall '+esc(a.goals[4])+'. A reliable overall estimate needs assessed writing and speaking as well as complete listening and reading.</p>'+
 '<small id=balance>Checking allowance…</small><p>Optional AI reviews use your scores, goals, recurring errors and study activity. Saved per account. No background API calls.</p>'+
 (past?'':btn('Daily feedback','review(1)')+' '+btn('Weekly teacher review','review(7)')+' '+btn('Generate a drill','review(0)'))+
 '<div id=coachStatus role=status></div>'+Object.entries(a.reviews).reverse().slice(0,30).map(([k,v])=>'<details><summary>'+esc(v.title)+'</summary><aside id="aiCoach'+esc(k.replace(/\D/g,''))+'">'+esc(v.text)+'</aside></details>').join('')+'</section></div>'
 balance()
}
async function balance(){
 const el=$('#balance');try{const {data,error}=await client.rpc('study_budget',{units:0});if(error||!Number.isInteger(data)||data<0)throw Error()
 el.textContent=data+' / 200 study credits remaining · text 1–2 · audio 5 · no automatic refill. Credits are not your OpenAI balance.'}catch{el.textContent='Allowance unavailable. Finish the two server steps before using AI.'}
}
let skill,level,questions=[],topic,idx,clip,recorder,stopAt,started,sourceURL
function drills(i,l){
 const day=(today()-state().start+6300)%63,count=3+l
 let out=[],list=[...vocab[day]].sort((a,b)=>a[0].length-b[0].length)
 if(i===6||i===5){
  let cards=i===6?due().slice(0,8).map(c=>[c.word,c.hint]):[]
  for(let [a,h] of [...cards,...list.slice(l),...list]){
   if(out.length>=Math.max(count,cards.length)||out.some(x=>x.a===a))continue
   const memory=normal(a)==='necessary'?'One collar and two sleeves · one c and two s.':a.replace(/(.)\1/g,'[$1$1]').split(/(?=[aeiou][^aeiou])/i).join(' · ')
   let choices=i===5&&l<=2?[...new Set([a,...list.map(v=>v[0]).filter(x=>x!==a).slice(0,l+2)])].sort().join(' / '):''
   out.push({a,h,q:i===6?'Listen and spell the word.':'Which word means “'+h+'”? '+choices,voice:i===6?a:null,help:i===6?memory+' · '+h:'Use “'+a+'” in a sentence about your life. '+h,clue:l<3&&!cards.some(c=>c[0]===a)?a.slice(0,Math.max(1,2-l))+'… · '+a.length+' letters':''})
  }
 }else if(i===4){
  for(let j=0;j<count;j++){
   let [name,example,rule,q,a]=grammarBank[([ [0,1,4,8,12,14,20], [0,1,2,4,5,8,12,13,14,18], [2,3,5,6,9,13,15,16,18,19], [3,6,7,9,10,11,15,16,17,19], [3,6,7,10,11,15,16,17,19,20] ][l])[(day*2+j)%[7,10,10,10,10][l]]]
   out.push({q,a,h:name,help:example+' '+rule,clue:l<2?rule:l===2?name:''})
  }
 }else{
  const places=['library','studio','café','theatre','gallery','museum','workshop','greenhouse','warehouse','gym'],days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
  for(let j=0;j<count;j++){
   let t=day*7+j,place=places[t%10],alt=places[(t+3)%10],when=days[(day+j)%7],later=days[(day+j+1)%7],fee=5+t%17,age=12+t%6
   let x=(t+day+(i===1?3:0))%7,details=[
    ['Where will the group meet? One word.',place,'Meet at the '+place+'.','The '+alt+' was our first choice, but the group will now gather at the '+place+'.'],
    ['What is the final day to apply?',when,'Apply by '+when+'.','Interviews are on '+later+'. Applications close the previous day, '+when+'.'],
    ['What does a member pay? Number only.',String(fee),'Members pay £'+fee+'.','Guests pay £'+(fee+5)+'. For members the reduced rate is £'+fee+'.'],
    ['Minimum age to attend alone? Number only.',String(age),'You can come alone from age '+age+'.','Younger visitors need an adult until their '+age+'th birthday.'],
    ['Where are tickets collected? One word.',alt,'Collect tickets from the '+alt+'.','Tickets for the '+place+' are issued only at the '+alt+'.'],
    ['Which day is the session now?',later,'The class is on '+later+'.','The session originally listed for '+when+' has been put back to '+later+'.'],
    ['Refund per cancelled booking? Number only.',String(fee),'The refund is £'+fee+'.','The deposit is £'+(fee+3)+'. After administration costs you get £'+fee+' back.']
   ][x]
   let [q,a,simple,complex]=details,passage=(l>=3?'Please keep your reference number until the end of the programme. ':'')+(l<2?simple:complex)+(l===4?' The new arrangements replace last month’s notice, which still appears in the printed guide.':'')
   if(i===1&&l>=2&&j%2===0){
    const claim=['The arrangements apply to overseas visitors only.',simple,simple.replace(a,a===when?later:a===later?when:a===place?alt:a===alt?place:String(Number(a)+1))][t%3]
    q='True, False or Not Given? '+claim;a=['Not Given','True','False'][t%3]
   }
   out.push({a,h:'Notice '+(j+1),q,voice:i===0?passage:null,read:i===1?passage:null,help:passage+' '+(a==='Not Given'?'No restriction by country is stated.':simple),clue:l===0?'Look for '+(['a place','a day','a price','an age','a place','a day','a price'][x]):''})
  }
 }
 return out
}
function practice(i){
 prepMock();skill=i;level=difficulty(today()-1)[i];idx=0;log()
 if(i===2||i===3)return compose()
 questions=drills(i,level);ask()
}
function top(){
 return '<div class=adapt>'+btn('← My coach','view()')+'<article><small>'+levels[level]+'</small><h1>'+names[skill]+'</h1>'+tips[skill]+'</article>'
}
function ask(){
 let x=questions[idx];if(!x){activity();return view()}
 main.innerHTML=top()+'<section><small>ROUND '+(idx+1)+' / '+questions.length+'</small><h2 data-ink>'+esc(x.q)+'</h2>'+(x.read?'<aside data-ink>'+esc(x.read)+'</aside>':'')+(x.voice?btn('▶ Listen','hear()','go'):'')+' <p>'+esc(x.clue)+'</p><form id=attempt><input aria-label="Your answer" id=answer placeholder="Your answer" autocomplete=off spellcheck=false required><button class=on>Check answer</button></form><div id=why role=status></div></section></div>'
 $('#attempt').onsubmit=e=>{
  e.preventDefault();let value=normal($('#answer').value);if(!value)return
  let ok=validAns(value,x.a)||({t:'true',f:'false',ng:'not given'})[value]===normal(x.a),id=skill+'-'+(skill===6?x.a:idx),items=log().items
  if(!Object.hasOwn(items,id)){
   items[id]={i:skill,ok,label:x.h,ms:Date.now()-started};if(skill===6)card(x.a,x.h,ok)
   activity()
  }
  $('#why').innerHTML='<aside><b>'+(ok?'Correct!':'Answer · '+esc(x.a))+'</b>\n'+esc(x.help)+'</aside>'+btn(idx+1===questions.length?'See report':'Next →','next()','go')
  if(ok)$('#attempt').hidden=true;else $('#answer').select()
 }
 started=Date.now()
}
function hear(){say(questions[idx].voice,[.76,.85,.94,1,1.07][level])}
function next(){idx++;ask()}
function writing(){
 const k=(today()-state().start+6300)%63,t=topics[k%21],letter=level<2||(level===2&&k%2===0)||(level===4&&k%2===0)
 const target=[40,85,letter?150:180,250,letter?150:250][level]
 return {target,letter,prompt:letter?'Write to '+t[1]+' about '+t[0].toLowerCase()+'. '+t.slice(2,5).join(' • ')+'.':t[5]+'. To what extent do you agree or disagree? Give reasons and examples.',
 hints:letter?['Opening · state why you are writing.',...t.slice(2,5).map((v,i)=>'Paragraph '+(i+1)+' · '+v+'. '+['Add a concrete detail.','Explain the effect on you.','Suggest a practical next step.'][i]),'Close politely in the same tone.']:['Introduce your position in your own words.','Develop this idea with an example · '+t[6],'Consider another perspective · '+t[7]+'. Explain your judgement.','Conclude by restating your position.'],
 vocab:t.slice(8,11).map(x=>x.split('=').join(' · '))}
}
function compose(){
 const w=writing(),speak=skill===3,k=(today()-state().start+6300)%63,x=log(),goal=[15,25,45,90,120][level]
 topic=speak?['Give two details about ','Explain why you remember ','Describe the setting, people and outcome of ','Describe and reflect on ','Describe, then discuss a wider social issue connected to '][level]+speakTopics[k%speakTopics.length]:w.prompt
 const checks=speak?['I kept going without long pauses.','I used specific words and paraphrased.','I used accurate verbs and linked clauses.','I replayed it and could understand each phrase.']:['I covered the task and developed the main ideas.','My paragraphs follow a clear order.','I used precise words and checked spelling.','I checked verbs, articles and punctuation.']
 main.innerHTML=top()+'<section><h2 data-ink>'+esc(topic)+'</h2><p>'+(speak?'Aim for '+goal+' seconds. Record a 25-second sample for feedback or time the longer answer yourself.':'Aim for '+w.target+' words · '+(w.target<(w.letter?150:250)?'guided practice':'full task'))+'</p>'+
 (speak?'<p>Try “I remember … because … For instance … Looking back …”</p><button id=recordClip class=go>Record sample</button><div id=playClip></div><div id=mic role=status></div>':'<details '+(level<3?'open':'')+'><summary>Paragraph guide & vocabulary</summary>'+[...w.hints,...w.vocab].map(esc).join('\n')+'</details>')+
 '<label>'+(speak?'Speaking notes or transcript':'Your draft')+'<textarea id=coachDraft maxlength=4200>'+esc(x.work[skill])+'</textarea></label><p id=draftInfo></p>'+
 btn(speak?'Review transcript':'Review writing','review(2)')+'<div id=coachStatus role=status></div></section><section><h3>Self-check · tick what you achieved</h3>'+checks.map((q,i)=>'<label><input style="width:auto" type=checkbox class=rubric '+(x.items[skill+'-'+i]?.ok?'checked':'')+'> '+q+'</label>').join('<br>')+'<p>Only your first submitted checklist today changes the level. Tick honestly after practising.</p>'+btn('Save self-check','assess()','on')+'</section></div>'
 const area=$('#coachDraft'),update=()=>{let text=area.value.trim();$('#draftInfo').textContent=wc(text)+' words · '+text.split(/\n\s*\n/).filter(Boolean).length+' paragraphs. '+(!text?'':/^[a-z]/.test(text)?'Start with a capital letter.':/\b(\w+)\s+\1\b/i.test(text)?'Check repeated words.':!/[.!?]$/.test(text)?'Check final punctuation.':'Check subject and verb agreement.')}
 area.oninput=()=>{x.work[skill]=area.value;update();save()};update()
 if(speak)$('#recordClip').onclick=record
}
function assess(){
 if(!$('#coachDraft').value.trim()&&!(skill===3&&log().seconds))return alert('Write a draft, record a clip or enter speaking notes first.')
 document.querySelectorAll('.rubric').forEach((e,i)=>log().items[skill+'-'+i]??={i:skill,ok:e.checked,label:e.parentElement.textContent})
 activity();view()
}
function clearClip(){
 clearTimeout(stopAt)
 if(recorder?.state==='recording')recorder.stop()
 recorder?.stream.getTracks().forEach(t=>t.stop())
 if(sourceURL)URL.revokeObjectURL(sourceURL)
 clip=null
}
async function record(){
 let button=$('#recordClip'),area=$('#playClip'),mic=$('#mic')
 if(recorder?.state==='recording'){recorder.stop();return}
 clearClip();area.replaceChildren();button.disabled=true
 let stream
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(!button.isConnected){stream.getTracks().forEach(t=>t.stop());return}
  let r=recorder=new MediaRecorder(stream),chunks=[]
  r.ondataavailable=e=>chunks.push(e.data)
  r.onstop=async()=>{
   clearTimeout(stopAt);stream.getTracks().forEach(t=>t.stop());if(!button.isConnected)return
   button.disabled=true;button.textContent='Record sample';mic.textContent='Preparing playback…'
   try{
    let blob=new Blob(chunks,{type:r.mimeType}),ctx=new OfflineAudioContext(1,1,16000),audio=await ctx.decodeAudioData(await blob.arrayBuffer())
    if(!button.isConnected)return
    let channel=audio.getChannelData(0).subarray(0,400000)
    if(channel.length<32000)throw Error()
    let raw=''
    for(let f of channel){let n=Math.round(Math.min(1,Math.max(-1,f))*32767);raw+=String.fromCharCode(n&255,(n>>8)&255)}
    clip=btoa(raw);log().seconds=Math.round(channel.length/16000);activity()
    sourceURL=URL.createObjectURL(blob)
    area.innerHTML='<audio controls style="max-width:100%"></audio><p>Audio stays here unless you send it. Only feedback and duration sync.</p>'+btn('Send audio · 5 credits','review(3)')
    area.firstChild.src=sourceURL;mic.textContent=log().seconds+' seconds · listen for long pauses.'
   }catch{mic.textContent='Record at least 2 seconds in Chrome or use notes.'}
   finally{button.disabled=false}
  }
  r.start();button.textContent='Stop recording';mic.textContent='Recording · stops after 25 seconds';stopAt=setTimeout(()=>{if(r.state==='recording')r.stop()},25000)
  new MutationObserver((_,obs)=>{if(!button.isConnected){obs.disconnect();if(r===recorder)clearClip()}}).observe(main,{childList:true})
 }catch{stream?.getTracks().forEach(t=>t.stop());mic.textContent='Allow microphone access or use speaking notes.'}
 finally{button.disabled=false}
}
async function review(kind){
 let el=$('#coachStatus'),a=state(),day=today(),title=({0:'Targeted drill',1:'Daily feedback',2:names[skill]+' feedback',3:'Audio feedback',7:'Weekly review'})[kind],key=day+'-'+kind+(kind===2?skill:'')
 if(coachBusy)return
 if(a.reviews[key]&&![2,3].includes(kind)){el.innerHTML='<aside id=aiCached></aside>';el.firstChild.textContent=a.reviews[key].text;return}
 let audio=kind===3,text=$('#coachDraft')?.value.trim()
 if(kind===2&&!text)return el.textContent='Enter a draft first.'
 if(audio&&(!clip||!confirm('Send this short recording via Supabase to OpenAI for speech feedback? Uses 5 credits. Avoid personal information.')))return
 let issues={}
 for(let j=day-6;j<=day;j++)for(let item of Object.values(a.days[j]?.items||{}))if(!item.ok)issues[item.label]=(issues[item.label]||0)+1
 let context='Targets for L/R/W/S/overall: '+a.goals.join('/')+'. Days to test: '+(Date.UTC(2027,2,1)/86400000-day)+'. Today: '+scores(day,day).map((x,i)=>names[i]+' '+pct(x)).join(', ')+'. Weekly: '+summary(day)+'. Writing and speaking are self-checks only. '+evidence(day)+'. Misses: '+JSON.stringify(issues).slice(0,500)+'. Spelling: '+Object.values(a.cards).sort((a,b)=>b.miss-a.miss).slice(0,5).map(c=>c.word+' x'+c.miss).join(', ')
 let q=kind===2?'Review this '+names[skill]+' text for IELTS. '+topic+'\n'+text:kind===3?'Speaking sample. '+topic:context+'\n'+(kind===0?'Teach my weakest area and generate three targeted exercises. Place solutions with reasons last.':kind===7?'Weekly teacher review. Explain progress, recurring errors, gaps in evidence, target readiness and a seven-day plan.':'Give one improvement, one weakness and a short plan for tomorrow. No invented data.')
 coachBusy=true;el.textContent='Reviewing…'
 try{
  let response=await post('/coach',{q,pcm:audio?clip:undefined})
  a.reviews[key]={title:title+' · '+stamp(day),text:response}
  let keys=Object.keys(a.reviews);while(keys.length>90)delete a.reviews[keys.shift()]
  el.replaceChildren();let box=document.createElement('aside');box.id='aiFeedbackNow';box.textContent=response;el.append(box);activity()
 }catch(e){el.textContent=e.message}
 finally{coachBusy=false;if($('#balance'))balance()}
}
function bonus(){return Object.values(db.adaptiveV1?.days||{}).reduce((s,x)=>s+Object.values(x.items).filter(z=>z.ok).length*2,0)}
return {view,preset,goals,practice,hear,next,assess,review,card,bonus,mocks:()=>centre(),scores,difficulty,drills,summary}
})()
