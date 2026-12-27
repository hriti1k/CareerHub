import {bank,roles,skills,concepts} from './bank.js'
const $=s=>document.querySelector(s), page=$('article'), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const names=['Dashboard','Your Profile','Mock Interview','Coding Round','Technical Quiz','DSA Practice','Interview History','Performance Analytics']
const icons=['⌂','◇','◉','⌘','▤','#','◷','▥']
const descriptions=['Speak with a virtual interviewer.','Solve timed exercises and run tests.','Check your knowledge with explanations.','Practice coding problems by topic.','Review attempts and feedback.','Track your practice results.']
let state=JSON.parse(localStorage.roundOne||'{"name":"there","role":0,"goal":4,"log":[]}'),role=state.role,view=0,session,stream,recognizer,timer,epoch=0
function save(){localStorage.roundOne=JSON.stringify(state)}
function button(label,action,cls=''){return `<button class="${cls}" data-do="${action}">${label}</button>`}
function select(id,title,options,index=0){return `<label>${title}<select id="${id}">${options.map((x,i)=>`<option ${i===index?'selected':''}>${x}</option>`).join('')}</select></label>`}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function chrome(){
document.body.classList.toggle('dark',!!state.dark)
$('aside').innerHTML=`<b><span class="logo">R¹</span>RoundOne</b><br><a href="/">← CareerHub</a><strong>Workspace</strong><nav>${names.map((n,i)=>button(`<span class="icon">${icons[i]}</span>${n}`,'go '+i,view===i?'selected':'')).join('')}</nav>`
$('header').innerHTML=`<b>${names[view]}</b><div>${button(state.dark?'☀ Light':'☾ Dark','theme')} ${button(esc(state.name==='there'?'Profile':state.name),'go 1')}</div>`
}
function stop(){
epoch++;clearInterval(timer);window.speechSynthesis?.cancel();pause()
stream?.getTracks().forEach(t=>t.stop());stream=null
}
window.addEventListener('pagehide',stop)
function historyRows(list){
return list.map(x=>`<details><summary>${new Date(x.date).toLocaleDateString()} · ${names[x.type]} · ${roles[x.role]} · ${x.score}/${x.total} ${x.type===2?'answered':''}</summary><pre>${esc(x.details)}</pre></details>`).join('')||'No completed sessions yet.'
}
function go(i){
if(session&&!confirm('Leave this session? Unsaved work will be lost.'))return
stop();session=null;view=i;chrome();scrollTo(0,0)
let count=state.log.filter(x=>Date.now()-x.date<604800000).length
page.innerHTML=`<strong>RoundOne workspace</strong><h1>${names[i]}</h1>`
if(!i)page.innerHTML=`<section class="hero"><div><strong>Your interview cockpit</strong><h1>Practice with purpose,<br>${esc(state.name)}.</h1><p>Target · ${roles[state.role]}</p>${button('Start Mock Interview →','go 2','primary')} ${button('Change role','go 1')}</div><div class="ring"><b>${count} / ${state.goal}</b><small>7-day goal</small></div></section><strong>Quick launch</strong><div class="grid">${descriptions.map((d,j)=>`<section><div class="row spread"><small>0${j+1}</small><span class="icon">${icons[j+2]}</span></div><h2>${names[j+2]}</h2><p>${d}</p>${button('Open →','go '+(j+2),'primary')}</section>`).join('')}</div><section><div class="row spread"><b>Recent activity</b>${button('View history','go 6')}</div>${historyRows(state.log.slice(0,3))}</section>`
if(i===1)page.innerHTML+=`<section><label>Name<input id="name" maxlength="35"></label>${select('target','Target role',roles,state.role)}<label>Weekly goal<input id="goal" type="number" min="1" max="100" value="${state.goal}"></label>${button('Save profile','save','primary')}<small>Profile and results stay in this browser.</small></section>`
if(i===1)$('#name').value=state.name==='there'?'':state.name
if(i>=2&&i<=4){
page.innerHTML+=`<p>Choose your role to get started.</p><div class="grid">${roles.map((r,j)=>button(r+'<small>'+skills[j]+'</small>','role '+j,'role '+(role===j?'selected':''))).join('')}</div><section>`+({
2:`<div class="grid">${select('lang','Interview language',['English','Hindi'])}${select('level','Difficulty',['Beginner','Intermediate','Advanced'],1)}</div><label><input type="checkbox" id="voice" checked> Prefer enhanced device voice when available</label><label><input type="checkbox" id="hands"> Hands-free answers · auto-submit after speech ends</label><label><input type="checkbox" id="ai"> AI coaching and follow-ups · send question and answer text to the configured AI provider (OpenRouter or Gemini)</label><p>5 questions with Asha, a virtual interviewer with a static portrait. Camera preview stays local. Browser dictation may send audio to its speech service. You can also type.</p>${button('Enter interview room →','room','primary')}`,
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
function pause(){
if(recognizer){recognizer.onend=null;recognizer.abort();recognizer=null}
if($('#mic'))$('#mic').textContent='Paused · type or resume dictation.'
}
async function room(){
let lang=$('#lang').value,level=$('#level').selectedIndex,hindi=lang==='Hindi'
let questions=shuffle(concepts[role]).slice(0,5).map(([topic])=>hindi?
[`${topic} क्या है? एक उदाहरण दीजिए।`,`आप ${topic} का उपयोग कब करेंगे? उदाहरण के साथ समझाइए।`,`${topic} के उपयोग में क्या सीमाएँ हैं और आप इन्हें कैसे संभालेंगे?`][level]:
[`What is ${topic}? Give an example.`,`When would you use ${topic}? Walk me through a practical example.`,`What trade-offs and failure cases would you consider when working with ${topic}?`][level])
begin(questions)
let s=session
Object.assign(s,{lang,locale:hindi?'hi-IN':'en-IN',auto:$('#hands').checked,cloud:$('#ai').checked,enhanced:$('#voice').checked})
page.innerHTML=`<section><h2>Check your camera and microphone</h2><p>Allow camera and microphone in your browser to see your preview and speak.</p>${button('Allow camera & microphone','devices','primary')} ${button('Continue with typing','type')}</section>`
}
async function devices(){
let s=session,id=++epoch
try{
let media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true})
if(id!==epoch||session!==s)return media.getTracks().forEach(t=>t.stop())
stream=media;ask()
}catch{if(id===epoch)page.innerHTML=`<section>Access unavailable. Check site permissions and HTTPS.<br>${button('Retry','devices')} ${button('Continue with typing','type')}</section>`}
}
function ask(){
let s=session
s.busy=false
page.innerHTML=heading()+`<section><div class="grid"><div><img src="asha.webp" alt="Asha, virtual interviewer seated in an office"><b>Asha · Virtual interviewer</b></div>${stream?'<div><video muted autoplay playsinline></video><small>You · local preview</small></div>':''}</div><p>${esc(s.feedback||'')}</p><h2>${esc(s.items[s.index])}</h2><div class="row">${button('Replay','speak')} ${stream?button('Dictate','listen')+' '+button('Pause','pause')+' '+button('Turn off devices','off'):''}</div><small id="mic" role="status"></small><label>Your answer<textarea id="response" rows="4" maxlength="3000"></textarea></label>${button(s.index===4?'Complete interview':'Send answer →','send','primary')}</section>`
if(stream)$('video').srcObject=stream
speak()
}
function speak(){
pause()
let s=session,id=++epoch
if(!window.speechSynthesis)return
speechSynthesis.cancel()
let u=new SpeechSynthesisUtterance(s.items[s.index])
u.lang=s.locale
let voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith(s.locale.slice(0,2)))
let preferred=voices.filter(v=>/female|zira|heera|samantha|neerja|aditi|veena|hazel|karen/i.test(v.name))
u.voice=(s.enhanced?preferred.find(v=>/natural|premium|enhanced/i.test(v.name)):null)||preferred[0]||voices.find(v=>v.lang===s.locale)||voices[0]||null
$('#mic').textContent='Speaking…'
u.onend=()=>{if(id===epoch){$('#mic').textContent='Your turn.';if(stream&&s.auto)listen()}}
u.onerror=()=>{if(id===epoch)$('#mic').textContent='Voice unavailable. Read the question above.'}
speechSynthesis.speak(u)
}
function listen(){
epoch++;window.speechSynthesis?.cancel();pause()
let R=window.SpeechRecognition||window.webkitSpeechRecognition
if(!R||!stream){$('#mic').textContent='Dictation unavailable. Please type.';return}
let r=recognizer=new R(),heard=false
r.lang=session.locale
r.onresult=e=>{if(recognizer===r){$('#response').value+=' '+e.results[0][0].transcript;heard=true}}
r.onend=()=>{if(recognizer!==r)return;recognizer=null;$('#mic').textContent='Dictation stopped. Review or type your answer.';if(heard&&session.auto)send()}
r.onerror=()=>{pause();$('#mic').textContent='Speech unavailable. Retry or type.'}
$('#mic').textContent='Listening…'
try{r.start()}catch{r.onerror()}
}
async function send(){
let s=session,a=$('#response').value.trim()
if(!a||s.busy)return
s.busy=true;pause();epoch++;window.speechSynthesis?.cancel()
let q=s.items[s.index]
s.feedback=a.split(/\s+/).length<15?'Add a concrete example and explain your decision.':'For a stronger answer, quantify the outcome and discuss limitations.'
if(s.cloud){
$('#mic').textContent='Requesting AI feedback…'
page.querySelectorAll('section button,textarea').forEach(x=>x.disabled=true)
try{
let res=await fetch('/api/assist',{method:'POST',headers:{'Content-Type':'application/json','X-CareerHub':'1'},body:JSON.stringify({task:'interview',language:s.lang,consent:true,text:roles[role]+'\n'+q+'\n'+a}),signal:AbortSignal.timeout(20000)})
let {reply}=await res.json()
if(!reply)throw Error()
s.feedback=reply
let follow=reply.match(/[^.!?।\n]+[?]/g)?.at(-1)
if(follow&&s.index<4)s.items[s.index+1]=follow.trim()
}catch{s.feedback='AI unavailable · Local tip: '+s.feedback}
}
if(s!==session)return
s.details.push(q+'\n'+a+'\n'+s.feedback);s.score++
if(++s.index===5)finish();else ask()
}
const actions={
go,theme(){state.dark=!state.dark;save();chrome()},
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
pause(){epoch++;window.speechSynthesis?.cancel();pause()},
type(){epoch++;session.auto=false;ask()},
off(){stop();session.auto=false;$('video').parentElement.remove();for(let key of ['off','listen','pause'])$('[data-do="'+key+'"]').remove()}
}
document.addEventListener('click',e=>{
let b=e.target.closest('[data-do]')
if(!b||b.disabled)return
let [key,val]=b.dataset.do.split(' ')
actions[key](Number(val))
})
go(0)
