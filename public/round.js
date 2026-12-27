import {bank,roles,skills,concepts} from './bank.js'
const $=s=>document.querySelector(s), page=$('article'), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const names=['Dashboard','Your Profile','Mock Interview','Coding Round','Technical Quiz','DSA Practice','Interview History','Performance Analytics']
const icons=['⌂','◇','◉','⌘','▤','#','◷','▥']
const descriptions=['Speak with a virtual interviewer.','Solve timed exercises and run tests.','Check your knowledge with explanations.','Practice coding problems by topic.','Review attempts and feedback.','Track your practice results.']
let state=JSON.parse(localStorage.roundOne||'{"name":"there","role":0,"goal":4,"log":[]}'),role=state.role,view=0,session,stream,recognizer,timer,epoch=0
delete state.dark
function save(){localStorage.roundOne=JSON.stringify(state)}
function button(label,action,cls=''){return `<button class="${cls}" data-do="${action}">${label}</button>`}
function select(id,title,options,index=0){return `<label>${title}<select id="${id}">${options.map((x,i)=>`<option ${i===index?'selected':''}>${x}</option>`).join('')}</select></label>`}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function chrome(){
$('aside').innerHTML=`<b><span class="logo">R¹</span>RoundOne</b><br><a href="/">← CareerHub</a><strong>Workspace</strong><nav>${names.map((n,i)=>button(`<span class="icon">${icons[i]}</span>${n}`,'go '+i,view===i?'selected':'')).join('')}</nav>`
$('header').innerHTML=`<b>${names[view]}</b><div>${button(window.careerTheme.get()==='dark'?'☀ Light':'☾ Dark','theme')} ${button(esc(state.name==='there'?'Profile':state.name),'go 1')}</div>`
}
function stop(){
if(session)session.closed=true
clearInterval(timer);silence()
stream?.getTracks().forEach(t=>t.stop());stream=null
}
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',e=>{
  if(e.persisted&&session?.closed){
    session=null
    go(view)
  }
})
function historyRows(list){
return list.map(x=>`<details><summary>${new Date(x.date).toLocaleDateString()} · ${names[x.type]} · ${roles[x.role]} · ${x.score}/${x.total} ${x.type===2?'answered':''}</summary><pre>${esc(x.details)}</pre></details>`).join('')||'No completed sessions yet.'
}
function go(i){
if(session&&!confirm('Leave this session? Unsaved work will be lost.'))return
stop();session=null;view=i;chrome();scrollTo(0,0)
let count=state.log.filter(x=>Date.now()-x.date<604800000).length
page.innerHTML=`<strong>RoundOne workspace</strong><h1>${names[i]}</h1>`
if(!i)page.innerHTML=`<section class="hero"><div class="planet" aria-hidden="true"></div><div class="intro"><strong>Your interview cockpit</strong><h1>Practice with purpose,<br>${esc(state.name)}.</h1><p>Target · ${roles[state.role]}</p>${button('Start Mock Interview →','go 2','primary')} ${button('Change role','go 1')}</div><div class="ring"><b>${count} / ${state.goal}</b><small>7-day goal</small></div></section><strong>Quick launch</strong><div class="grid">${descriptions.map((d,j)=>`<section><div class="row spread"><small>0${j+1}</small><span class="icon">${icons[j+2]}</span></div><h2>${names[j+2]}</h2><p>${d}</p>${button('Open →','go '+(j+2),'primary')}</section>`).join('')}</div><section><div class="row spread"><b>Recent activity</b>${button('View history','go 6')}</div>${historyRows(state.log.slice(0,3))}</section>`
if(i===1)page.innerHTML+=`<section><label>Name<input id="name" maxlength="35"></label>${select('target','Target role',roles,state.role)}<label>Weekly goal<input id="goal" type="number" min="1" max="100" value="${state.goal}"></label>${button('Save profile','save','primary')}<small>Profile and results stay in this browser.</small></section>`
if(i===1)$('#name').value=state.name==='there'?'':state.name
if(i>=2&&i<=4){
page.innerHTML+=`<p>Choose your role to get started.</p><div class="grid">${roles.map((r,j)=>button(r+'<small>'+skills[j]+'</small>','role '+j,'role '+(role===j?'selected':''))).join('')}</div><section>`+({
2:`<div class="grid">${select('lang','Interview language',['English','Hindi'])}${select('level','Difficulty',['Beginner','Intermediate','Advanced'],1)}</div><label><input type="checkbox" id="voice" checked> Prefer enhanced device voice when available</label><label><input type="checkbox" id="hands"> Hands-free answers · auto-submit after speech ends</label><label><input type="checkbox" id="ai"> Free AI coaching and follow-ups · share questions and answers with OpenRouter</label><p>${interviewLength} questions with Asha, a virtual interviewer with simulated motion. Camera preview stays local. Browser dictation may send audio to its speech service. You can also type.</p>${button('Enter interview room →','room','primary')}`,
3:`<div class="grid">${select('minutes','Duration',[40,50])}${select('count','Questions',[5,10,15],1)}</div><p>Minutes per round. Revealing a solution forfeits the point.</p>${button('Start timed round →','start','primary')}`,
4:`<h2>Eight-question quiz</h2><p>15 minutes · automatic marking and explanations</p>${button('Start quiz →','start','primary')}`
})[i]+'</section>'
}
if(i===5)catalog()
if(i===6)page.innerHTML+='<section>'+historyRows(state.log)+'</section>'
if(i===7)for(let j of [2,3,4,5]){
let rows=state.log.filter(x=>x.type===j),sum=k=>rows.reduce((n,x)=>n+x[k],0)
page.innerHTML+=`<section><b>${names[j]}</b><p>${rows.length} sessions · ${sum('score')} / ${sum('total')} ${j===2?'answered':'independent points'}</p><progress max="${sum('total')||1}" value="${sum('score')}"></progress></section>`
}
}
let topic='All',query='',offset=0
const topics=['All',...new Set(bank.map(x=>x.topic))]
function catalog(){
let matches=bank.slice(1000).concat(bank.slice(0,1000)).filter(x=>(topic==='All'||x.topic===topic)&&[x.title,x.task,x.level,x.topic].join(' ').toLowerCase().includes(query.toLowerCase()))
page.innerHTML=`<strong>RoundOne workspace</strong><h1>DSA Practice</h1><p>8 core problems + 1,000 drills · 20 patterns with 50 parameter variations each · 5 languages</p><section><label>Search by problem, topic or difficulty<input type="search" id="query"></label>${button('Find questions','find','primary')} ${button('Clear','clear')}</section><div class="row chips">${topics.map((t,j)=>button(t,'filter '+j,t===topic?'selected':'')).join('')}</div><section><p>${matches.length} matches · Page ${offset/20+1} of ${Math.ceil(matches.length/20)||1}</p>${matches.slice(offset,offset+20).map(x=>`<div class="problem"><b>${esc(x.title)}</b><small>${x.topic}</small><small>${x.level}</small>${button('Open →','open '+x.id)}</div>`).join('')}${offset?button('Previous','page -20'):''} ${offset+20<matches.length?button('Next','page 20'):''}</section>`
$('#query').value=query
$('#query').onkeydown=e=>{if(e.key==='Enter')actions.find()}
}
function begin(items,minutes){
session={items,index:0,score:0,details:[],end:minutes?Date.now()+minutes*60000:0}
if(minutes)timer=setInterval(()=>{
let left=Math.ceil((session.end-Date.now())/1000)
if(left<=0)return finish()
if($('#clock'))$('#clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
},250)
}
function heading(){return `<div class="row spread"><b>${names[view]} · ${session.index+1} / ${session.items.length}</b><b id="clock"></b>${button('Finish','finish')}</div>`}
function finish(){
if(!session)return
let {score,items,details}=session
stop();session=null
state.log.unshift({type:view,date:Date.now(),score,total:items.length,role,details:details.join('\n\n')})
state.log.length=Math.min(200,state.log.length);save()
page.innerHTML=`<section><h1>${score} / ${items.length} ${view===2?'answered':'points'}</h1>${button('Back to '+names[view],'go '+view,'primary')} ${button('History','go 6')}<pre>${esc(details.join('\n\n'))}</pre></section>`
}
function next(){
if(++session.index>=session.items.length)return finish()
view===4?quiz():problem()
}
function quiz(){
let [term,meaning]=session.items[session.index]
session.options=shuffle([term,...shuffle(concepts[role].map(c=>c[0]).filter(t=>t!==term)).slice(0,3)])
page.innerHTML=heading()+`<section><h2>Which concept ${meaning}?</h2><div class="grid">${session.options.map((x,j)=>button(x,'answer '+j)).join('')}</div><div id="result"></div></section>`
}
const languages=['JavaScript','Python','Java','C','C++'],ids=[63,71,62,50,54]
const starters=[`const [n,...a]=require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number)
console.log(0)`,`n=int(input())
a=list(map(int,input().split()))
print(0)`,`import java.util.*;
public class Main {
 public static void main(String[] args){
  Scanner sc=new Scanner(System.in);
  int n=sc.nextInt(), a[]=new int[n];
  for(int i=0;i<n;i++) a[i]=sc.nextInt();
  System.out.println(0);
 }
}`,`#include <stdio.h>
int main(void){
 int n,a[16]; scanf("%d",&n);
 for(int i=0;i<n;i++) scanf("%d",&a[i]);
 printf("0");
 return 0;
}`,`#include <iostream>
using namespace std;
int main(){
 int n,a[16]; cin>>n;
 for(int i=0;i<n;i++) cin>>a[i];
 cout<<0;
}`]
let language=0
function problem(){
let s=session,x=s.items[s.index]
s.drafts=[...starters];s.assisted=s.passed=false
page.innerHTML=heading()+`<section><small>${x.topic} · ${x.level}</small><h2>${x.title}</h2><p>${x.task}</p>Read N (1–16), then N space-separated integers (0–300). Print one integer.<pre>Input\n${x.cases[2][0]}\nOutput\n${x.cases[2][1]}</pre>${select('language','Language',languages,language)}<textarea aria-label="Code" rows="10" spellcheck="false" id="code"></textarea><p>Run sends your code and test inputs to Judge0 CE. Do not include secrets.</p>${button('Run Code','run','primary')} ${button('Submit','submit')} ${button('Reveal approach','hint')} ${button('Skip','next')}<p id="hint"></p><pre id="result" aria-live="polite"></pre></section>`
$('#code').value=s.drafts[language]
invalidate()
$('#code').oninput=invalidate
$('#language').onchange=e=>{invalidate();s.drafts[language]=$('#code').value;language=e.target.selectedIndex;$('#code').value=s.drafts[language]}
}
function invalidate(){
session.passed=false
$('[data-do="submit"]').disabled=true
$('#result').textContent='Run 3 samples before submitting for 2 additional tests.'
}
async function run(submit=false){
if(submit&&!session.passed)return
invalidate()
let s=session,x=s.items[s.index],code=$('#code').value,l=language,out=$('#result')
let controls=page.querySelectorAll('section button,select,textarea')
controls.forEach(b=>b.disabled=true)
out.textContent=submit?'Checking submission…':'Running…'
try{
for(let [i,[stdin,expected]] of (submit?x.cases.slice(3):x.cases.slice(0,3)).entries()){
let res=await fetch('https://ce.judge0.com/submissions?wait=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source_code:code,language_id:ids[l],stdin}),signal:AbortSignal.timeout(18000)})
if(s!==session)return
if(!res.ok)throw Error()
let r=await res.json()
if(!r.status||r.status.id<3)throw Error()
if(r.status.id!==3||r.stdout?.trim()!==expected){
out.textContent+=`\nInput: ${stdin}\nExpected: ${expected}\nReceived: ${r.compile_output||r.stderr||r.stdout||r.status.description}`
return
}
out.textContent+='\n✓ Test '+(i+1)+' · Expected '+expected+' · Actual '+r.stdout.trim()
}
if(s.end&&Date.now()>=s.end)return finish()
if(!submit){s.passed=true;out.textContent+="\n3/3 passed. Ready to submit.";return}
s.score+=Number(!s.assisted)
s.details.push(x.title+' · '+languages[l]+(s.assisted?' · assisted':' · passed'))
next()
} catch{out.textContent='Judge0 unavailable or rate limited. Retry later. No points awarded.'}
finally{controls.forEach(b=>b.disabled=b.dataset.do==='submit'&&!s.passed)}
}
const interviewLength = 10
function room(){
  const lang=$('#lang').value, level=$('#level').selectedIndex, hindi=lang==='Hindi'
  const cards=shuffle(concepts[role]).slice(0,interviewLength)
  const questions=cards.map(([topic])=>hindi?
    [`${topic} क्या है? एक उदाहरण दीजिए।`,`आप ${topic} का उपयोग कब करेंगे? उदाहरण के साथ समझाइए।`,`${topic} के उपयोग में क्या सीमाएँ हैं और आप इन्हें कैसे संभालेंगे?`][level]:
    [`What is ${topic}? Give an example.`,`When would you use ${topic}? Walk me through a practical example.`,`What trade-offs and failure cases would you consider when working with ${topic}?`][level])
  begin(questions)
  Object.assign(session,{
    cards,lang,level:$('#level').value,locale:hindi?'hi-IN':'en-IN',
    auto:$('#hands').checked,cloud:$('#ai').checked,enhanced:$('#voice').checked,
    coach:$('#ai').checked?'AI requested':'Local coaching', exchanges:[]
  })
  page.innerHTML=`<section><h2>Check your camera and microphone</h2>
    <p>Only you see your camera preview. Voice input uses your browser’s speech service.
    You can turn the camera on or off separately during the interview.</p>
    <div class="row">${button('Allow camera & microphone','devices','primary')}
    ${button('Continue with typing','type')}</div><small id="permission" role="status"></small></section>`
  scrollTo(0,0)
}
async function devices(){
  const s=session,id=++epoch
  $('#permission').textContent='Waiting for device access…'
  try{
    const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true})
    if(id!==epoch||s!==session||s.closed)return media.getTracks().forEach(t=>t.stop())
    // Dictation opens its own audio input. Never keep an idle mic recording.
    media.getAudioTracks().forEach(t=>t.stop())
    stream=media
  }catch{
    if(id===epoch)$('#permission').textContent='Access unavailable. Check HTTPS and permissions, retry, or continue with typing.'
    return
  }
  enterRoom()
}
function cameraView(message='Camera off · optional'){
  $('#preview').srcObject=stream
  $('#preview').hidden=!stream
  $('#placeholder').hidden=!!stream
  $('#placeholder').textContent=message
  $('[data-do="camera"]').textContent=stream?'Camera off':'Camera on'
  if(stream){
    const media=stream
    media.getVideoTracks().forEach(track=>track.onended=()=>{
      if(media===stream){stream=null;cameraView('Camera disconnected')}
    })
  }
}
async function camera(){
  const s=session
  if(stream){
    stream.getTracks().forEach(t=>t.stop())
    stream=null
    return cameraView()
  }
  const control=$('[data-do="camera"]')
  control.disabled=true
  cameraView('Waiting for permission…')
  try{
    const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}})
    if(s!==session||s.closed)return media.getTracks().forEach(t=>t.stop())
    stream=media
    cameraView()
  }catch{
    if(s===session&&!s.closed)cameraView('Camera unavailable · check permissions')
  }finally{control.disabled=false}
}
function enterRoom(){
  const s=session
  page.innerHTML=`<div class="studio">
    <section class="row spread strip"><b>${roles[role]} / ${s.level} / ${s.lang}</b><strong>● Session active</strong></section>
    <div class="booth">
      <figure><img id="asha" src="asha.webp" alt="Asha, your virtual interviewer in an office">
        <b>Virtual interviewer</b><figcaption>Asha · Simulated motion · No live lip-sync</figcaption>
      </figure>
      <section class="status">
        <strong>Session status</strong><small id="provider"></small>
        <h2 id="counter"></h2><div id="steps" aria-hidden="true"></div>
        <div class="row spread"><b id="turn" role="status"></b>
          <span id="wave" aria-hidden="true">${'<i></i>'.repeat(18)}</span></div>
        <h3 id="prompt" aria-live="polite"></h3>${button('Repeat question','speak')}
        <strong>Your camera</strong>
        <div class="preview"><video id="preview" muted autoplay playsinline hidden></video><span id="placeholder"></span></div>
      </section>
    </div>
    <section class="row strip">
      ${button('Camera on','camera')} ${button('Start auto','auto')}
      <small id="mode"></small>${button('End interview','finish','end')}
    </section>
    <section><details id="manual" open>
      <summary>Manual controls &amp; transcript</summary>
      <div class="row">${button('Speak answer','listen')} ${button('Finish answer','endSpeech')} ${button('Skip question','skip')}</div>
      <label>Your answer or question for the interviewer
        <textarea id="response" rows="4" maxlength="3000" placeholder="Speak or type your answer…"></textarea>
      </label>
      <div class="row">${button('Submit answer','send','primary')} ${button('Ask interviewer','clarify')} ${button('Get AI suggestion','suggest')}</div>
      <label><input type="checkbox" id="consent" ${s.cloud?'checked':''}> Enable AI feedback, suggestions and follow-ups. Share questions and entered text with OpenRouter (free models only).</label>
      <small>With AI off, guidance uses local practice notes. Your transcript is stored in this browser.</small>
      <p id="guidance" role="status"></p><pre id="transcript"></pre>
    </details></section>
  </div>`
  $('#consent').onchange=e=>{
    s.cloud=e.target.checked
    s.coach=s.cloud?'AI requested':'Local coaching'
    $('#provider').textContent=s.coach
  }
  cameraView()
  showQuestion()
}
function showQuestion(){
  const s=session
  $('#provider').textContent=s.coach
  $('#counter').textContent=`Question ${String(s.index+1).padStart(2,'0')} / ${s.items.length}`
  $('#steps').innerHTML=s.items.map((_,i)=>`<i class="${i<=s.index?'filled':''}"></i>`).join('')
  $('#prompt').textContent=s.items[s.index]
  $('#response').value=''
  $('#transcript').textContent=s.details.join('\n\n')
  $('#transcript').scrollTop=$('#transcript').scrollHeight
  $('#guidance').textContent=s.feedback||''
  $('[data-do="send"]').textContent=s.index===s.items.length-1?'Complete interview':'Submit answer'
  updateMode()
  scrollTo(0,0)
  speak()
}
function updateMode(){
  $('[data-do="auto"]').textContent=session.auto?'Pause auto':'Start auto'
  $('#mode').textContent=session.auto?'Hands-free · submits when speech ends':'Manual · review before submitting'
}
function setTurn(text,phase='idle'){
  $('#turn').textContent=text
  $('#wave').dataset.phase=phase
  $('[data-do="endSpeech"]').disabled=phase!=='listen'
  const move=phase==='speak'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  $('#asha').src=move?'asha-speaking.webp':'asha.webp'
}
function pause(){
  if(recognizer){
    const old=recognizer
    recognizer=null
    old.onend=old.onresult=old.onerror=null
    old.abort()
  }
}
function silence(){
  epoch++
  pause()
  window.speechSynthesis?.cancel()
}
function speak(){
  silence()
  const s=session,id=epoch
  if(!window.speechSynthesis)return setTurn('Read the question below')
  const u=new SpeechSynthesisUtterance(s.items[s.index])
  u.lang=s.locale
  const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith(s.locale.slice(0,2)))
  const preferred=voices.filter(v=>/female|zira|heera|samantha|neerja|aditi|veena|hazel|karen/i.test(v.name))
  u.voice=(s.enhanced?preferred.find(v=>/natural|premium|enhanced/i.test(v.name)):null)||preferred[0]||voices.find(v=>v.lang===s.locale)||voices[0]||null
  setTurn('Preparing question…')
  u.onstart=()=>{if(id===epoch)setTurn('Asha is speaking','speak')}
  u.onend=()=>{
    if(id!==epoch)return
    setTurn('Your turn')
    if(s.auto)listen()
  }
  u.onerror=()=>{if(id===epoch)setTurn('Voice unavailable · read below')}
  speechSynthesis.speak(u)
}
function manualMode(message){
  session.auto=false
  updateMode()
  $('#manual').open=true
  setTurn(message)
}
function listen(){
  silence()
  const R=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!R)return manualMode('Dictation unavailable · please type')
  let heard=false
  const r=recognizer=new R()
  r.lang=session.locale
  r.onresult=e=>{
    if(recognizer!==r)return
    for(let i=e.resultIndex;i<e.results.length;i++){
      if(!e.results[i].isFinal)continue
      const field=$('#response')
      field.value=(field.value+' '+e.results[i][0].transcript).trim().slice(0,3000)
      heard=true
    }
  }
  r.onend=()=>{
    if(recognizer!==r)return
    recognizer=null
    if(heard&&session.auto)return send()
    manualMode(heard?'Review your answer':'No speech detected · retry or type')
  }
  r.onerror=()=>{
    if(recognizer!==r)return
    pause()
    manualMode('Speech unavailable · retry or type')
  }
  setTurn('Your turn · listening','listen')
  try{r.start()}catch{r.onerror()}
}
function auto(){
  if(!session.auto){
    session.auto=true
    updateMode()
    listen()
  }else{
    silence()
    manualMode('Auto paused')
  }
}
function setBusy(busy){
  session.busy=busy
  page.querySelectorAll('#manual button, #manual textarea, #consent, [data-do="speak"], [data-do="auto"]').forEach(x=>x.disabled=busy)
  setTurn(busy?'Getting feedback…':'Your turn')
}
async function coach(task){
  const s=session,answer=$('#response').value.trim()
  if(s.busy)return
  if(!answer&&task!=='suggest'){
    $('#guidance').textContent=task==='clarify'?'Enter your question first.':'Speak or type an answer first.'
    return
  }
  silence()
  const question=s.items[s.index]
  const [topic,meaning]=s.cards[s.index]
  let tip=task==='interview'?
    (answer.split(/\s+/).length<15?'Add a concrete example and explain your decision.':'Quantify the outcome and discuss limitations.'):
    `Practice note · ${topic} ${meaning}. Describe a real use case and one limitation.`
  if(s.cloud){
    setBusy(true)
    try{
      const res=await fetch('/api/assist',{method:'POST',headers:{'Content-Type':'application/json','X-CareerHub':'1'},
        body:JSON.stringify({task,language:s.lang,consent:true,freeOnly:true,text:[roles[role],s.level,question,answer].join('\n')}),
        signal:AbortSignal.timeout(20000)})
      if(!res.ok)throw Error()
      const {reply,provider}=await res.json()
      if(!reply?.trim())throw Error()
      tip=reply
      s.coach='AI feedback · '+provider
      const follow=reply.match(/[^.!?।\n]+[?]/g)?.at(-1)?.trim()
      if(task==='interview'&&follow&&s.index+1<s.items.length&&!s.items.includes(follow)){
        s.items[s.index+1]=follow
        s.cards[s.index+1]=s.cards[s.index]
      }
    }catch{
      s.coach='AI unavailable · Local guidance'
    }
    if(s!==session||s.closed)return
    setBusy(false)
  }
  $('#provider').textContent=s.coach
  if(task!=='interview'){
    manualMode('Review guidance')
    const note=(task==='clarify'?'You asked: '+answer:'Suggestion')+'\n'+tip
    s.exchanges.push(note)
    $('#guidance').textContent=note
    if(task==='clarify')$('#response').value=''
    return
  }
  s.feedback=tip
  s.score++
  advance(answer+'\n'+tip)
}
function advance(detail){
  silence()
  const s=session
  s.details.push([`${s.index+1}. ${s.items[s.index]}`,...s.exchanges,detail].join('\n'))
  s.exchanges=[]
  if(++s.index>=s.items.length)finish()
  else showQuestion()
}
function send(){return coach('interview')}
function skip(){
  session.feedback=''
  advance('Skipped')
}
const actions={
go,theme(){window.careerTheme.set(window.careerTheme.get()==='dark'?'light':'dark')},
save(){if(!$('#goal').reportValidity())return;state.name=$('#name').value.trim()||'there';state.goal=+$('#goal').value||4;role=state.role=$('#target').selectedIndex;save();go(0)},
role(i){role=i;document.querySelectorAll('.role').forEach((b,j)=>b.classList.toggle('selected',j===i))},
find(){query=$('#query').value.trim();offset=0;catalog()},
clear(){query='';topic='All';offset=0;catalog()},
filter(i){topic=topics[i];actions.find()},
page(n){offset+=n;catalog();scrollTo(0,0)},
open(i){begin([bank[i]]);problem();scrollTo(0,0)},
start(){
if(view===4){begin(shuffle(concepts[role]).slice(0,8),15);quiz()}
else{
let focus=[['Arrays','DP','Stacks'],['APIs','Data','Hash maps'],['Strings','APIs','Arrays'],['Search','Intervals','Arrays'],['Matrices','Data','Sorting'],['Networking','Bit manipulation','APIs']][role]
let pool=shuffle(bank.filter(x=>focus.includes(x.topic)))
begin(pool.slice(0,+$('#count').value),+$('#minutes').value);problem()
}
scrollTo(0,0)
},
answer(i){
let s=session,[term,meaning]=s.items[s.index],picked=s.options[i],ok=term===picked
s.score+=Number(ok)
s.details.push(picked+' → '+term+' '+meaning)
page.querySelectorAll('.grid button').forEach(b=>b.disabled=true)
$('#result').innerHTML=`<p>${ok?'Correct':'Incorrect'} · ${term} ${meaning}.</p>${button('Continue','next','primary')}`
},
hint(){session.assisted=true;$('#hint').textContent='Assisted · '+session.items[session.index].hint},
run:()=>run(),submit:()=>run(true),next,finish,room,devices,speak,listen,send,
camera,auto,skip,
endSpeech(){recognizer?.stop()},
suggest(){return coach('suggest')},
clarify(){return coach('clarify')},
type(){epoch++;session.auto=false;enterRoom()}
}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-do]')
if(!b||b.disabled)return
let [key,val]=b.dataset.do.split(' ')
actions[key](Number(val))
})
window.careerTheme.subscribe(chrome)
go(0)
