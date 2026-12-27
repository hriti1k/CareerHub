import {bank,roles,skills,concepts,codingSet,interviewPatterns,additionalPractice,additionalPracticeSet,DSA_ORIGINAL_LEVELS,DSA_PRACTICE_LEVELS,technicalQuizBank,technicalQuizTopics,technicalQuizModes,technicalQuizPool,selectTechnicalQuiz} from './bank.js'
import {evaluateCase} from './engine.js'
const $=s=>document.querySelector(s), page=$('article'), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const names=['Dashboard','Your Profile','Mock Interview','Coding Round','Technical Quiz','DSA Practice','Interview History','Performance Analytics']
const roundRoutes=['dashboard','profile','mock-interview','coding-round','technical-quiz','dsa-practice','history','analytics']
const icons=['⌂','◇','◉','⌘','▤','#','◷','▥']
const descriptions=['Speak with a virtual interviewer.','Solve timed exercises and run tests.','Check your knowledge with explanations.','Practice coding problems by topic.','Review attempts and feedback.','Track your practice results.']
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
const within=(value,min,max)=>Number.isSafeInteger(value)&&value>=min&&value<=max
function normalizeRoundState(input){
  const x=record(input)?input:{}
  const clean={
    name:typeof x.name==='string'?x.name.trim().slice(0,35)||'there':'there',
    role:within(x.role,0,roles.length-1)?x.role:0,
    goal:within(x.goal,1,100)?x.goal:4,
    log:[],
    paths:{}
  }
  if(Array.isArray(x.log))for(const row of x.log.slice(0,200)){
    if(!record(row)||![2,3,4,5].includes(row.type)||!within(row.role,0,roles.length-1)||
       !within(row.date,0,8640000000000000)||!within(row.total,1,1000)||!within(row.score,0,row.total))continue
    clean.log.push({
      type:row.type,role:row.role,date:row.date,total:row.total,score:row.score,
      stage:within(row.stage,0,DSA_PRACTICE_LEVELS)?row.stage:0,
      graded:row.graded===true,
      details:typeof row.details==='string'?row.details.slice(0,60000):''
    })
  }
  const solved=value=>Array.isArray(value)?[...new Set(value.slice(0,100).filter(i=>within(i,0,9)))]:[]
  if(record(x.paths))for(const view of [2,3,5])for(let role=0;role<roles.length;role++){
    const key=view+'-'+role,path=x.paths[key]
    if(!record(path))continue
    const cap=view===2?50:view===3?100:DSA_PRACTICE_LEVELS
    const entry={cleared:within(path.cleared,0,cap)?path.cleared:0,solved:solved(path.solved)}
    if(view===5&&record(path.practiceLevels)){
      entry.practiceLevels={}
      for(let level=1;level<=cap;level++){
        if(Array.isArray(path.practiceLevels[level]))entry.practiceLevels[level]=solved(path.practiceLevels[level])
      }
    }
    clean.paths[key]=entry
  }
  if(record(x.patternResults)){
    clean.patternResults={}
    for(const {id} of interviewPatterns){
      const status=x.patternResults[id]
      if(status==='Solved'||status==='Practised with hint')clean.patternResults[id]=status
    }
  }
  if(Array.isArray(x.technicalQuizSeen)){
    const valid=new Set(technicalQuizBank.map(({id})=>id))
    clean.technicalQuizSeen=[...new Set(x.technicalQuizSeen.slice(-technicalQuizBank.length).filter(id=>valid.has(id)))]
  }
  return clean
}
function loadRoundState(){
  try{
    const stored=localStorage.roundOne
    if(typeof stored==='string'&&stored.length<=6000000)return normalizeRoundState(JSON.parse(stored))
  }catch{}
  return normalizeRoundState(null)
}
let state=loadRoundState(),role=state.role,view=0,session,stream,recognizer,timer,epoch=0
function save(){
  try{localStorage.roundOne=JSON.stringify(state)}
  catch{alert('Browser storage is full or unavailable. Progress is only in this tab.')}
}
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
window.addEventListener('storage',event=>{
  if(event.key!==null&&(event.key!=='roundOne'||event.newValue!==null))return
  stop()
  session=null
  state=normalizeRoundState(null)
  window.location.reload()
})
window.addEventListener('pageshow',e=>{
  if(e.persisted&&session?.closed){
    session=null
    go(view,{fromHistory:true})
  }
})
const cap=()=>view===2?50:100
function track(){
  const key=view+'-'+role
  return state.paths[key]??={cleared:0,solved:[]}
}
const dsaStages=Array.from({length:DSA_PRACTICE_LEVELS},(_,i)=>i+1)
function dsaSolved(path,level){
  // Old DSA progress stored a consecutive cleared count and one partial level.
  if(level<=path.cleared)return Array.from({length:10},(_,i)=>i)
  const saved=path.practiceLevels?.[level]??(level===path.cleared+1?path.solved:[])
  return Array.isArray(saved)?[...new Set(saved.filter(i=>Number.isInteger(i)&&i>=0&&i<10))]:[]
}
function dsaRecommendation(path){
  return dsaStages.find(level=>dsaSolved(path,level).length<10)
}
function dsaPicker(){
  const path=track(),recommendation=dsaRecommendation(path)
  const completed=dsaStages.filter(level=>dsaSolved(path,level).length===10).length
  const options=dsaStages.map(level=>{
    const solved=dsaSolved(path,level).length
    const status=solved===10?' · Completed':(level===recommendation?' · Recommended':'')+(solved?' · '+solved+'/10':'')
    return `<option value="${level}" ${level===(recommendation??DSA_PRACTICE_LEVELS)?'selected':''}>Level ${level}${status}</option>`
  }).join('')
  return `<div class="levelbar"><div class="row spread"><b>${roles[role]} · ${completed} / ${DSA_PRACTICE_LEVELS} levels cleared</b>
    <select id="stage" aria-label="Level">${options}</select></div>
    <progress value="${completed}" max="${DSA_PRACTICE_LEVELS}" aria-label="DSA levels completed"></progress>
    <p>Pick any level. Levels 101–200 are extra practice drills. Progress stays separate for each role and level.</p></div>`
}
function nextLevel(){return view===5?(dsaRecommendation(track())??DSA_PRACTICE_LEVELS):Math.min(cap(),track().cleared+1)}
function levelPicker(){
  if(view===5)return dsaPicker()
  const path=track(), top=nextLevel()
  return `<div class="levelbar"><div class="row spread"><b>${roles[role]} · ${path.cleared} / ${cap()} levels cleared</b>
    <select id="stage" aria-label="Level">${Array.from({length:cap()},(_,i)=>`<option value="${i+1}" ${i+1===top?'selected':''} ${i>=top?'disabled':''}>Level ${i+1}${i<path.cleared?' ✓':i>=top?' · Locked':''}</option>`).join('')}</select></div>
    <progress value="${path.cleared}" max="${cap()}"></progress>
    <p>${view===2?'Answer all 10. Get at least 7 correct to unlock the next level. Local checks estimate key concepts. Enable AI for detailed review.':'Solve all 10 independently to unlock the next level. '+path.solved.length+' / 10 saved in the current level.'}</p></div>`
}
function selectedLevel(){
  const value=$('#stage').value
  const n=value===''?nextLevel():Number(value)
  return Number.isInteger(n)&&n>0&&n<=(view===5?DSA_PRACTICE_LEVELS:nextLevel())?n:0
}
function rememberSolved(s){
  const path=track()
  if(view===5){
    const solved=dsaSolved(path,s.stage)
    if(solved.includes(s.index))return
    ;(path.practiceLevels??={})[s.stage]=[...solved,s.index]
    save()
    return
  }
  if(s.stage!==path.cleared+1)return
  if(!path.solved.includes(s.index))path.solved.push(s.index)
  save()
}
function startCoding(practice=false){
  const stage=practice?0:selectedLevel()
  if(!practice&&!stage)return
  const items=stage?(view===5&&stage>DSA_ORIGINAL_LEVELS?additionalPracticeSet(role,stage):codingSet(role,stage)):shuffle(bank.slice(0,1000)).slice(0,+$('#count').value)
  begin(items,view===3?+$('#minutes').value:0)
  const s=session
  s.stage=stage
  s.attempts={}
  const path=track()
  const saved=stage?(view===5?dsaSolved(path,stage):stage===path.cleared+1?path.solved:[]):[]
  // DSA replays start from question 1 without dropping already-earned completion.
  if(saved.length && (view!==5||saved.length<10)){
    for(const j of saved)s.attempts[j]={done:true,assisted:false,sources:[...starters]}
    s.score=saved.length
    if(s.score===10)return finish()
    s.index=items.findIndex((_,i)=>!s.attempts[i])
  }
  problem()
  scrollTo(0,0)
}
function levelSummary(s){
  if(!s.stage)return ''
  const path=track()
  if(view===5){
    const count=dsaSolved(path,s.stage).length
    const next=dsaRecommendation(path)
    const message=count===10?(next?'Completed · Recommended next: Level '+next:'All levels completed!'):
      count+' / 10 saved · Resume anytime'
    return `<h2>Level ${s.stage} · ${message}</h2>`
  }
  const pass=view===2?s.details.length===10&&s.score>=7:s.score===10
  let message=pass?'Level passed.':view===2?'Try again. Finish all 10 with at least 7 correct.':'Finish the remaining questions to advance.'
  if(pass&&path.cleared+1===s.stage){
    path.cleared++
    path.solved=[]
    message=path.cleared===cap()?'All levels cleared!':`Level ${s.stage+1} unlocked!`
  }
  return `<h2>Level ${s.stage} · ${message}</h2>`
}
function scoreUnit(x){return x.type===2?(x.graded?'correct':'answered'):x.type===4?'correct':'points'}

function historyRows(list){
return list.map(x=>`<details><summary>${new Date(x.date).toLocaleDateString()} · ${names[x.type]} · ${roles[x.role]} · ${x.score}/${x.total} ${scoreUnit(x)} ${x.stage?'· Level '+x.stage:''}</summary><pre>${esc(x.details)}</pre></details>`).join('')||'No completed sessions yet.'
}
const routeState=e=>e?.roundOne===true&&within(e.view,0,roundRoutes.length-1)&&within(e.depth,0,Number.MAX_SAFE_INTEGER)
let activeRoute=null
function writeRoundRoute(i,immersive=false,replace=false){
  const history=window.history
  if(!history)return
  const state={roundOne:true,view:i,immersive,depth:replace?(activeRoute?.depth??0):(activeRoute?.depth??-1)+1}
  history[replace?'replaceState':'pushState'](state,'','#'+roundRoutes[i])
  activeRoute=state
}
function renderRoundRoute(e){
  if(!routeState(e))return
  if(activeRoute?.depth!==e.depth&&session&&!confirm('Leave this session? Unsaved work will be lost.')){
    const delta=activeRoute?activeRoute.depth-e.depth:0
    if(delta)window.history.go(delta)
    return
  }
  if(activeRoute===e||activeRoute?.depth===e.depth)return
  activeRoute=e
  go(e.view,{fromHistory:true})
}
window.addEventListener('popstate',event=>renderRoundRoute(event.state))
function go(i,{fromHistory=false}={}){
if(!within(i,0,roundRoutes.length-1))return
if(!fromHistory&&session&&!confirm('Leave this session? Unsaved work will be lost.'))return
if(!fromHistory&&i===view&&activeRoute?.immersive){
  stop();session=null
  window.history.back()
  return
}
if(!fromHistory&&i!==activeRoute?.view)writeRoundRoute(i)
stop();session=null;view=i;chrome();scrollTo(0,0)
let count=state.log.filter(x=>Date.now()-x.date<604800000).length
page.innerHTML=`<strong>RoundOne workspace</strong><h1>${names[i]}</h1>`
if(!i)page.innerHTML=`<section class="hero"><div class="planet" aria-hidden="true"></div><div class="intro"><strong>Your interview cockpit</strong><h1>Practice with purpose,<br>${esc(state.name)}.</h1><p>Target · ${roles[state.role]}</p>${button('Start Mock Interview →','go 2','primary')} ${button('Change role','go 1')}</div><div class="ring"><b>${count} / ${state.goal}</b><small>7-day goal</small></div></section><strong>Quick launch</strong><div class="grid">${descriptions.map((d,j)=>`<section><div class="row spread"><small>0${j+1}</small><span class="icon">${icons[j+2]}</span></div><h2>${names[j+2]}</h2><p>${d}</p>${button('Open →','go '+(j+2),'primary')}</section>`).join('')}</div><section><div class="row spread"><b>Recent activity</b>${button('View history','go 6')}</div>${historyRows(state.log.slice(0,3))}</section>`
if(i===1)page.innerHTML+=`<section><label>Name<input id="name" maxlength="35"></label>${select('target','Target role',roles,state.role)}<label>Weekly goal<input id="goal" type="number" min="1" max="100" value="${state.goal}"></label>${button('Save profile','save','primary')}<small>Profile and results stay in this browser.</small></section>`
if(i===1)$('#name').value=state.name==='there'?'':state.name
if(i>=2&&i<=4){
page.innerHTML+=`<p>Choose your role to get started.</p><div class="grid rolelist">${roles.map((r,j)=>button(r+'<small>'+skills[j]+'</small>','role '+j,'role '+(role===j?'selected':''))).join('')}</div><section><div id="path">${i===4?'':levelPicker()}</div>`+({
2:`<div class="grid">${select('lang','Interview language',['English','Hindi'])}${select('level','Difficulty',['Beginner','Intermediate','Advanced'],1)}</div><label><input type="checkbox" id="voice" checked> Prefer enhanced device voice when available</label><label><input type="checkbox" id="hands"> Hands-free answers · auto-submit after speech ends</label><label><input type="checkbox" id="ai"> Free AI coaching and follow-ups · share questions and answers with OpenRouter</label><p>${interviewLength} questions per attempt, drawn from ${concepts[0].length} topics per role. Asha is a virtual interviewer with simulated motion. Camera preview stays local. Browser dictation may send audio to its speech service. You can also type.</p>${button('Enter interview room →','room','primary')}`,
3:`${select('minutes','Duration in minutes',[40,50])}${button('Start timed round →','start','primary')}
<details class="practice"><summary>Free practice · no level progress</summary>${select('count','Questions',[5,10,15],1)}${button('Start practice','practice')}</details>`,
4:quizSetup()
})[i]+'</section>'
if(i===4)$('#quizTopic').onchange=updateQuizSetup
}
if(i===5)catalog()
if(i===6)page.innerHTML+='<section>'+historyRows(state.log)+'</section>'
if(i===7)for(let j of [2,3,4,5]){
let rows=state.log.filter(x=>x.type===j&&(j!==2||x.graded)),sum=k=>rows.reduce((n,x)=>n+x[k],0)
page.innerHTML+=`<section><b>${names[j]}</b><p>${rows.length} sessions · ${sum('score')} / ${sum('total')} ${j===2||j===4?'correct':'independent points'}</p><progress max="${sum('total')||1}" value="${sum('score')}"></progress></section>`
}
}
let topic='All',query='',offset=0,dsaMode=0,difficulty='All difficulties'
const drills=[...bank.slice(1000),...additionalPractice,...bank.slice(0,1000)]
const additionalPracticeById=new Map(additionalPractice.map(item=>[item.id,item]))
const patternById=new Map(interviewPatterns.map(item=>[item.id,item]))
const canonicalDsaTopics=new Map([
  ['grid','Grids & Matrices'],['grids','Grids & Matrices'],['matrices','Grids & Matrices'],
  ['bst','Trees & BST'],['trees','Trees & BST'],['hash maps','Hash Maps'],
  ['dp','Dynamic Programming'],['math','Math'],['mathematics','Math'],
  ['bit manipulation','Bit Manipulation'],['sliding window','Sliding Window'],
  ['prefix sums','Prefix Sums'],['binary search','Binary Search'],['two pointers','Two Pointers'],
  ['stacks/queues','Stacks & Queues'],['stacks','Stacks & Queues'],['queues','Stacks & Queues']
])
const groupedDsaTopic=item=>canonicalDsaTopics.get(item.topic.toLowerCase())??item.topic
const dsaTopics=()=>['All',...new Set((dsaMode?interviewPatterns:drills).map(groupedDsaTopic))]
const dsaDifficulties=['All difficulties','Easy','Medium','Hard']
function patternStatus(id){
  const status=state.patternResults?.[id]
  return status==='Solved'||status==='Practised with hint'?status:''
}
function catalog(){
  const source=dsaMode?interviewPatterns:drills
  const normalizedQuery=query.toLowerCase()
  const searched=source.filter(x=>[x.title,x.task,x.level,x.topic,groupedDsaTopic(x)].join(' ').toLowerCase().includes(normalizedQuery))
  const counts=new Map()
  for(const x of searched)counts.set(groupedDsaTopic(x),(counts.get(groupedDsaTopic(x))||0)+1)
  const byTopic=searched.filter(x=>topic==='All'||groupedDsaTopic(x)===topic)
  const difficultyCounts=Object.fromEntries(dsaDifficulties.map(d=>[d,d==='All difficulties'?byTopic.length:byTopic.filter(x=>x.level===d).length]))
  if(dsaMode&&difficulty!=='All difficulties'&&!difficultyCounts[difficulty])difficulty='All difficulties'
  const matches=byTopic.filter(x=>!dsaMode||difficulty==='All difficulties'||x.level===difficulty)
  offset=Math.min(offset,Math.floor(Math.max(0,matches.length-1)/20)*20)
  const shown=matches.slice(offset,offset+20)
  page.innerHTML=`<strong>RoundOne workspace</strong><h1>DSA Practice</h1>
    <div class="row" role="group" aria-label="DSA practice mode">
      <button data-do="dsaMode 0" aria-pressed="${!dsaMode}" class="${!dsaMode?'selected':''}">Practice Levels</button>
      <button data-do="dsaMode 1" aria-pressed="${!!dsaMode}" class="${dsaMode?'selected':''}">Interview Patterns</button>
    </div>
    ${dsaMode?
      `<section><h2>Interview Patterns</h2><p>${interviewPatterns.length} original problems across common interview topics. Pick any problem and solve it in JavaScript, Python, Java, C or C++. Solved markers stay in this browser.</p><small>${source.filter(x=>patternStatus(x.id)==='Solved').length} / ${source.length} solved independently</small></section>`:
      `<p>8 core problems + 2,000 practice drills · 200 levels · 5 languages. Drills are labelled variations, separate from the original Interview Patterns bank.</p><section>${select('dsaRole','Practice role',roles,role)}<div id="path">${levelPicker()}</div>${button('Start DSA level','start','primary')}</section>`}
    <section><label>Search by problem, topic or difficulty<input type="search" id="query"></label>
      ${dsaMode?`<label>Difficulty<select id="dsaDifficulty">${dsaDifficulties.map(d=>`<option value="${d}" ${d===difficulty?'selected':''} ${d!=='All difficulties'&&!difficultyCounts[d]?'disabled':''}>${d} (${difficultyCounts[d]})</option>`).join('')}</select></label>`:''}
      ${button('Find questions','find','primary')} ${button('Clear','clear')}</section>
    <div class="row chips">${dsaTopics().map((t,j)=>{
      const count=t==='All'?searched.length:(counts.get(t)||0)
      return `<button data-do="filter ${j}" class="${t===topic?'selected':''}" ${!count&&t!=='All'?'disabled':''} aria-pressed="${t===topic}">${esc(t)} (${count})</button>`
    }).join('')}</div>
    <section><p>${matches.length} matches · Page ${offset/20+1} of ${Math.ceil(matches.length/20)||1}</p>
    ${shown.map(x=>`<div class="problem${dsaMode?' pattern-problem':''}"><b>${esc(x.title)}</b>${dsaMode?`<small>${esc(x.topic)} · ${esc(x.level)}${patternStatus(x.id)?' · '+patternStatus(x.id):''}</small>`:`<small>${esc(x.topic)}</small><small>${esc(x.level)}</small>`}${button('Open →','open '+x.id)}</div>`).join('')||'<p>No matching questions. Try another topic or clear the filters.</p>'}
    ${offset?button('Previous','page -20'):''} ${offset+20<matches.length?button('Next','page 20'):''}</section>`
  if(!dsaMode)$('#dsaRole').onchange=e=>{role=e.target.selectedIndex;$('#path').innerHTML=levelPicker()}
  else $('#dsaDifficulty').onchange=e=>{difficulty=e.target.value;actions.find()}
  $('#query').value=query
  $('#query').onkeydown=e=>{if(e.key==='Enter')actions.find()}
}
function begin(items,minutes){
if(activeRoute&&!activeRoute.immersive)writeRoundRoute(view,true)
session={items,index:0,score:0,details:[],end:minutes?Date.now()+minutes*60000:0}
if(minutes)timer=setInterval(()=>{
let left=Math.ceil((session.end-Date.now())/1000)
if(left<=0)return finish()
if($('#clock'))$('#clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
},250)
}
function heading(){return `<div class="row spread"><b>${names[view]}${view===5&&session.stage?' · Level '+session.stage:''} · ${session.index+1} / ${session.items.length}</b><b id="clock"></b>${button('Finish','finish')}</div>`}
function finish(){
if(!session)return
if(view===4)return finishQuiz()
let {score,items,details,stage,feedback,lang}=session
const summary=levelSummary(session)
stop();session=null
state.log.unshift({type:view,graded:view===2,stage,date:Date.now(),score,total:items.length,role,details:details.join('\n\n')})
state.log.length=Math.min(200,state.log.length);save()
page.innerHTML=`<section><h1>${score} / ${items.length} ${view===2?'correct':'points'}</h1>${summary}${view===2&&feedback?'<p>'+esc(feedback)+'</p>':''}${button('Back to '+names[view],'go '+view,'primary')} ${button('History','go 6')}<pre>${esc(details.join('\n\n'))}</pre></section>`
scrollTo(0,0)
if(view===2&&feedback&&details.length===10){
  const locale=lang==='Hindi'?'hi-IN':'en-IN'
  const last=localUtterance(feedback,locale,false)
  if(last)window.speechSynthesis.speak(last)
}
}
function next(){
if(view===3||view===5)return jump((session.index+1)%session.items.length)
if(view===4&&!session.quizAnswers[session.index])return
if(++session.index>=session.items.length)return finish()
view===4?quiz():problem()
}
let quizTopic='Role mix',quizRetryItems=[]
function quizSetup(){
  return `<h2>Choose a quiz</h2><p>${technicalQuizBank.length} original questions across ${technicalQuizTopics.length-2} topics. Explanations are shown after each answer.</p>
    ${select('quizTopic','Quiz topic',technicalQuizTopics,Math.max(0,technicalQuizTopics.indexOf(quizTopic)))}
    <p id="quizPool" role="status">${quizPoolLabel()}</p>
    <div class="grid">
      <div><h3>Quick Quiz</h3><p>8 questions · 15 minutes</p>${button('Start Quick Quiz','quizQuick','primary')}</div>
      <div><h3>Full Quiz</h3><p>20 questions · 30 minutes</p>${button('Start Full Quiz','quizFull','primary')}</div>
    </div>`
}
function quizPoolLabel(){
  const title=quizTopic==='Role mix'?roles[role]+' role mix':quizTopic
  return `${title} · ${technicalQuizPool(roles[role],quizTopic).length} questions available`
}
function updateQuizSetup(){
  const selected=$('#quizTopic').value
  quizTopic=technicalQuizTopics.includes(selected)?selected:'Role mix'
  $('#quizPool').textContent=quizPoolLabel()
}
function startTechnicalQuiz(mode){
  if(view!==4||session)return
  const config=technicalQuizModes[mode]
  if(!config)return
  const previous=Array.isArray(state.technicalQuizSeen)?state.technicalQuizSeen:[]
  const filter=$('#quizTopic')?.value
  const poolTopic=mode!=='retry'&&technicalQuizTopics.includes(filter)?filter:quizTopic
  const selected=mode==='retry'?[...quizRetryItems]:
    selectTechnicalQuiz(roles[role],poolTopic,config.size,previous)
  if(!selected.length)return
  quizTopic=poolTopic
  begin(selected,config.minutes)
  session.quizMode=mode
  session.quizAnswers=[]
  session.optionOrders=selected.map(q=>shuffle(q.options.map((_,i)=>i)))
  quiz()
  scrollTo(0,0)
}
function quiz(){
  const s=session,q=s.items[s.index],order=s.optionOrders[s.index]
  if(s.quizMode!=='retry'){
    const seen=Array.isArray(state.technicalQuizSeen)?state.technicalQuizSeen:[]
    state.technicalQuizSeen=[...seen.filter(id=>typeof id==='string'&&id!==q.id),q.id].slice(-technicalQuizBank.length)
    save()
  }
  page.innerHTML=heading()+`<section><p><b>${technicalQuizModes[s.quizMode].name}</b> · ${esc(q.topic)}</p>
    <h2>${esc(q.question)}</h2>
    <div class="grid quiz-options">${order.map((i,j)=>button(esc(q.options[i]),'answer '+j)).join('')}</div><div id="result" role="status"></div></section>`
  if(s.end){
    const left=Math.max(0,Math.ceil((s.end-Date.now())/1000))
    $('#clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  }
}
function answerQuiz(i){
  const s=session
  if(view!==4||!s||Object.hasOwn(s.quizAnswers,s.index)||!Number.isInteger(i)||i<0||i>3)return
  const q=s.items[s.index],picked=s.optionOrders[s.index][i],ok=picked===q.answer
  s.quizAnswers[s.index]={picked,ok}
  if(ok)s.score++
  s.details.push(q.question+'\nYour answer: '+q.options[picked]+'\nCorrect: '+q.options[q.answer]+'\n'+q.explanation)
  page.querySelectorAll('.quiz-options button').forEach((b,j)=>{
    b.disabled=true
    if(s.optionOrders[s.index][j]===q.answer)b.classList?.add('selected')
  })
  $('#result').innerHTML=`<p><b>${ok?'Correct':'Incorrect'}</b> · ${esc(q.options[q.answer])}</p><p>${esc(q.explanation)}</p>${button(s.index===s.items.length-1?'See results':'Continue','next','primary')}`
}
function finishQuiz(){
  const s=session,answered=s.quizAnswers.filter(Boolean).length
  const mistakes=s.items.filter((q,i)=>s.quizAnswers[i]&&!s.quizAnswers[i].ok)
  quizRetryItems=mistakes
  const title=technicalQuizModes[s.quizMode].name
  const review=mistakes.map(q=>{
    const choice=s.quizAnswers[s.items.indexOf(q)].picked
    return `<details><summary>${esc(q.question)}</summary><p>Your answer: ${esc(q.options[choice])}</p><p><b>Correct: ${esc(q.options[q.answer])}</b></p><p>${esc(q.explanation)}</p></details>`
  }).join('')
  stop();session=null
  state.log.unshift({type:4,stage:0,date:Date.now(),score:s.score,total:s.items.length,role,details:[title,...s.details].join('\n\n')})
  state.log.length=Math.min(200,state.log.length);save()
  page.innerHTML=`<section><p>${title}</p><h1>${s.score} / ${s.items.length} correct</h1>
    <p>${answered} answered · ${s.items.length-answered} unanswered</p>
    ${s.quizMode==='quick'?button('Next 8 Questions','quizQuick','primary'):''}
    ${mistakes.length?button('Retry mistakes ('+mistakes.length+')','quizRetry','secondary'):''}
    ${button('Back to Technical Quiz','go 4','primary')} ${button('History','go 6')}
    <h2>Mistake review</h2>${review||(answered?'<p>No mistakes among the questions you answered.</p>':'<p>No questions answered.</p>')}</section>`
  scrollTo(0,0)
}
const languages=['JavaScript','Python','Java','C','C++']
const starters=[`const [n,...a]=require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number)
console.log(0)`,`n=int(input())
a=list(map(int,input().split()))
print(0)`,`import java.util.*;
class Main {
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
const patternStarters=starters.map((source,i)=>i===1?
  "import sys\nvalues = list(map(int, sys.stdin.buffer.read().split()))\nn, a = values[0], values[1:]\nprint(0)":
  i===3||i===4?source.replace('a[16]','a[256]'):source)
let language=0
function problem(){
  const s=session, i=s.index, x=s.items[i]
  s.attempts??={}
  const draft=s.attempts[i]??={sources:[...(x.format?patternStarters:starters)],assisted:false,done:false}
  s.assisted=draft.assisted
  s.passed=false
  const nav=s.items.length>1?`<section class="picker"><div class="row spread"><b>Questions · ${s.score} / ${s.items.length} solved</b><small>${s.stage?'Level '+s.stage:'Practice'} · ${roles[role]}</small></div>
    <div class="slots">${s.items.map((_,j)=>button((s.attempts[j]?.done?'✓ ':'')+(j+1),'jump '+j,j===i?'selected':'')).join('')}</div></section>`:''
  page.innerHTML=heading()+(s.lastResult?'<p role="status">✓ '+esc(s.lastResult)+'</p>':'')+nav+`<section><small>${x.context?esc(x.context)+' · ':''}${x.topic} · ${x.level}</small>
    <h2>${esc(x.title)}</h2><p>${esc(x.task)}</p>
    ${x.format?`<h3>Input and constraints</h3><p class="pattern-format">${esc(x.format)}</p><p>Print one integer.</p><h3>Examples</h3>`:'Read N (1–16), then N space-separated integers (0–300). Print one integer.'}
    ${(x.format?x.cases.slice(0,2):[x.cases[2]]).map(([input,output],i)=>
      `<pre>${x.format?'Example '+(i+1)+'\n':''}Input\n${esc(input)}\nOutput\n${esc(output)}</pre>`).join('')}
    ${select('language','Language',languages,language)}
    <div class="editor"><pre id="lines" aria-hidden="true"></pre><textarea aria-label="Code" rows="11" wrap="off" spellcheck="false" autocapitalize="off" id="code"></textarea></div>
    <small id="runner"></small>
    <div class="row">${button('Run Code','run','primary')} ${button('Submit','submit')} ${button('Reveal approach','hint')} ${s.items.length>1?button('Skip','next'):''}</div>
    <p id="hint"></p><pre id="result" aria-live="polite"></pre>
    <button id="locate" data-do="locate" hidden></button></section>`
  const code=$('#code')
  function editor(){
    code.value=draft.sources[language]
    $('#runner').textContent=language===0?'JavaScript runs locally in an isolated worker. Use console.log for output.':'Run shares source and input with Judge0 and, if unavailable, Wandbox. Do not include secrets.'
    invalidate()
  }
  editor()
  code.oninput=()=>{draft.sources[language]=code.value;invalidate()}
  code.onscroll=()=>{$('#lines').scrollTop=code.scrollTop}
  $('#language').onchange=e=>{draft.sources[language]=code.value;language=e.target.selectedIndex;editor()}
  s.lastResult=''
  if(s.assisted)$('#hint').innerHTML=esc('Assisted · '+x.hint)+' '+button('Start fresh attempt','retry')
}
function jump(index){
  if(session.running||!session.items[index])return
  session.index=index
  problem()
  scrollTo(0,0)
}
function invalidate(){
  session.passed=false
  session.line=0
  $('#locate').hidden=true
  $('#locate').textContent=''
  $('#lines').textContent=$('#code').value.split('\n').map((_,i)=>i+1).join('\n')
  $('[data-do="submit"]').disabled=true
  $('#result').textContent=session.attempts[session.index].done?'Already solved. You can still run code here.':'Run 3 samples before submitting for 2 additional tests.'
}
function locate(){
  const code=$('#code'), lines=code.value.split('\n'), n=session.line
  if(!n||n>lines.length)return
  const start=lines.slice(0,n-1).reduce((total,x)=>total+x.length+1,0)
  code.focus()
  code.setSelectionRange(start,start+lines[n-1].length)
  code.scrollTop=Math.max(0,(n-4)*parseFloat(getComputedStyle(code).lineHeight))
}
async function run(submit=false){
  const s=session, draft=s.attempts[s.index]
  if(s.running||submit&&(!s.passed||draft.done))return
  const x=s.items[s.index],code=$('#code').value,l=language,out=$('#result')
  if(!code.trim()){out.textContent='Enter your code first.';return}
  invalidate()
  s.running=true
  const controls=page.querySelectorAll('section button,select,textarea')
  controls.forEach(b=>b.disabled=true)
  const cases=submit?x.cases.slice(3):x.cases.slice(0,3)
  let passed=0
  out.textContent=submit?'Checking submission…':'Running samples…'
  try{
    for(const [i,[input,expected]] of cases.entries()){
      const r=await evaluateCase(code,input,l)
      if(session!==s||s.closed)return
      if(r.error){
        const line=r.line>0&&r.line<=code.split('\n').length?r.line:0
        out.textContent+=`\n✗ Case ${i+1}${line?' · Line '+line:''}\n${r.error}`
        if(line){
          s.line=line
          $('#locate').hidden=false
          $('#locate').textContent='Go to line '+line
        }
        return
      }
      const actual=r.output.trim(),ok=actual===expected
      if(ok)passed++
      out.textContent+=`\n${ok?'✓':'✗'} Case ${i+1} · Expected: ${expected} · Actual: ${actual||'(no output)'}${ok?'':'\nInput: '+input.replace('\n',' | ')}`
    }
    if(s.end&&Date.now()>=s.end)return finish()
    out.textContent+='\n'+passed+'/'+cases.length+' passed.'
    if(passed<cases.length){
      out.textContent+=' Output mismatch. Compare the failing input against the task. No exact source line was reported.'
      return
    }
    if(draft.done)return
    if(!submit){s.passed=true;out.textContent+=' Ready to submit.';return}
    if(s.stage&&draft.assisted){
      out.textContent+=' Assisted practice. Retry this question independently to earn the point.'
      $('#hint').innerHTML=button('Start fresh attempt','retry')
      return
    }
    if(s.items.length>1)s.lastResult=x.title+' · 5/5 tests passed'
    draft.done=true
    s.score+=Number(!draft.assisted)
    s.details.push(x.title+' · '+languages[l]+(draft.assisted?' · assisted':' · passed'))
    if(s.stage)rememberSolved(s)
    if(view===5&&patternById.has(x.id)){
      const results=state.patternResults??={}
      if(results[x.id]!=='Solved')results[x.id]=draft.assisted?'Practised with hint':'Solved'
    }
    s.running=false
    const pending=s.items.findIndex((_,j)=>!s.attempts[j]?.done)
    if(pending<0)return finish()
    jump(pending)
  }catch(e){
    out.textContent+='\n'+(e.message?.startsWith('Compiler')?e.message:'Runner unavailable. Check the connection and retry.')+' Your code was not graded.'
  }finally{
    s.running=false
    controls.forEach(b=>b.disabled=b.dataset.do==='submit'&&!s.passed)
  }
}
const interviewLength=10
const scenarios=[
 ['a new project','एक नए प्रोजेक्ट'],['a busy production service','एक व्यस्त प्रोडक्शन सेवा'],['a small team','एक छोटी टीम'],['a mobile product','एक मोबाइल उत्पाद'],['an online store','एक ऑनलाइन स्टोर'],
 ['a slow system','एक धीमे सिस्टम'],['a customer support incident','एक सपोर्ट घटना'],['a migration','एक माइग्रेशन'],['a product launch','एक उत्पाद लॉन्च'],['a reliability review','एक विश्वसनीयता समीक्षा']
]
function questionFor(card,stage,lang,difficulty,index){
  const [topic,meaning]=card
  const hindi=lang==='Hindi'
  const tier=Math.floor((stage-1)/10)
  const context=scenarios[(stage-1)%10][hindi?1:0]
  const identify=index<Math.max(0,6-tier-difficulty)
  const tasks=hindi?
    ['एक उदाहरण दीजिए','बताइए कि इसे कब चुनेंगे','इसकी एक सीमा और उपाय बताइए','दूसरे विकल्प से इसकी तुलना कीजिए','बताइए कि विफलता की जाँच और परिणाम का मापन कैसे करेंगे']:
    ['Give a concrete example','Explain when you would choose it','Describe one limitation and a mitigation','Compare it with an alternative','Explain how to investigate failure and measure the result']
  const goal=tasks[tier]
  const extra=difficulty===2?(hindi?' अपने निर्णय के लिए प्रमाण भी दें।':' Justify your decision with evidence.'):''
  if(identify)return hindi?`${context} में कौन सा तकनीकी शब्द इस विवरण के लिए सही है? “${meaning}”`:`In ${context}, which concept ${meaning}?`
  return hindi?`${topic} क्या है? ${context} के संदर्भ में ${goal}।${extra}`:`How does ${topic} work? ${goal} for ${context}.${extra}`
}
const normalize=text=>text.toLowerCase().replace(/[^\p{L}\p{M}\d ]/gu,' ').replace(/\s+/g,' ').trim()
function localVerdict(card,question,answer,hindi){
  const [term,meaning]=card
  const a=normalize(answer),t=normalize(term)
  const unknown=/\b(pata nahi|pata nhi|pta nhi|don t know|no idea|not sure|dont know)|पता नहीं|नहीं मालूम/.test(a)
  const identify=question.includes('which concept')||question.includes('तकनीकी शब्द')
  const tokens=x=>normalize(x).split(' ').filter(w=>w.length>2&&!/^(the|and|for|its|with|from|into|that|using|each|one|when|are|this|can|how|does|what)$/.test(w)).map(w=>w.replace(/(ing|es|s)$/,''))
  const keywords=[...new Set(tokens(meaning))]
  const words=tokens(a.replace(/क्रमबद्ध|सॉर्टेड|sorted array/g,'sorted').replace(/आध[ाे]|half|divide by two/g,'halves').replace(/खोज|सर्च/g,'search').replace(/सबसे पुरान[ाे]/g,'oldest').replace(/पहले आया पहले गया|first in first out/g,'fifo queue removes oldest item first').replace(/last in first out|lifo/g,'stack removes newest item first').replace(/दोहराए गए|repeated/g,'duplicate').replace(/संग्रहित|स्टोर/g,'stores').replace(/value pairs/g,'values'))
  const hits=keywords.filter(k=>words.includes(k)).length
  const negative=/\b(not|never|wrong|isn t|doesn t)\b|नहीं/.test(a)&&!a.includes(normalize(meaning))
  const named=(' '+a+' ').includes(' '+t+' ')||a.replaceAll(' ','')===t.replaceAll(' ','')
  const ok=!unknown&&!negative&&(identify?named||a===t.split(' ')[0]&&t==='fifo queue':hits>=Math.min(keywords.length,Math.max(2,Math.ceil(keywords.length*.55))))
  const prompt=hindi?(ok?'सही दिशा में हैं।':unknown?'कोई बात नहीं। सही जवाब सुनिए।':'मुख्य बात जाँचें।'):(ok?'Good, you got the core idea.':unknown?'Let’s review this one.':'I couldn’t verify that answer. The key point is')
  return {ok,feedback:`${prompt} ${term} ${meaning}.`}
}
function room(){
  const lang=$('#lang').value,level=$('#level').selectedIndex,hindi=lang==='Hindi'
  const stage=selectedLevel()
  if(!stage)return
  const cards=shuffle(concepts[role]).slice(0,interviewLength)
  const questions=cards.map((card,i)=>questionFor(card,stage,lang,level,i))
  begin(questions)
  session.stage=stage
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
    <section class="row spread strip"><b>${roles[role]} / ${s.level} / ${s.lang} / Level ${s.stage}</b><strong>● Session active</strong></section>
    <div class="booth">
      <figure><img id="asha" src="asha.webp" alt="Asha, your virtual interviewer in an office">
        <b>Virtual interviewer</b><figcaption>Asha · Simulated motion · No live lip-sync</figcaption>
      </figure>
      <section class="status">
        <strong>Session status</strong><small id="provider"></small>
        <h2 id="counter"></h2><div id="steps" aria-hidden="true"></div>
        <div class="row spread"><b id="turn" role="status"></b>
          <span id="wave" aria-hidden="true">${'<i></i>'.repeat(18)}</span></div>
        <div id="reaction" role="status"></div><h3 id="prompt" aria-live="polite"></h3>${button('Repeat question','speak')}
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
  $('#guidance').textContent=''
  $('#reaction').textContent=s.feedback||''
  $('#reaction').dataset.verdict=s.correct?'pass':'review'
  $('[data-do="send"]').textContent=s.index===s.items.length-1?'Complete interview':'Submit answer'
  updateMode()
  scrollTo(0,0)
  speak(true)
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
function localUtterance(text,locale,enhanced){
  const voices=(window.speechSynthesis?.getVoices()||[]).filter(v=>v.localService===true&&v.lang?.toLowerCase().startsWith(locale.slice(0,2).toLowerCase()))
  const preferred=voices.filter(v=>/female|zira|heera|samantha|neerja|aditi|veena|hazel|karen/i.test(v.name))
  const voice=(enhanced?preferred.find(v=>/natural|premium|enhanced/i.test(v.name)):null)||preferred[0]||voices.find(v=>v.lang===locale)||voices[0]
  if(!voice||typeof SpeechSynthesisUtterance==='undefined')return null
  const u=new SpeechSynthesisUtterance(text)
  u.lang=voice.lang
  u.voice=voice
  return u
}
function speak(withReaction=false){
  silence()
  const s=session,id=epoch
  const u=localUtterance((withReaction&&s.feedback?s.feedback+' ':'')+s.items[s.index],s.locale,s.enhanced)
  if(!u)return manualMode('No on-device voice available · read the question below')
  setTurn('Preparing question…')
  u.onstart=()=>{if(id===epoch)setTurn('Asha is speaking','speak')}
  u.onend=()=>{
    if(id!==epoch)return
    setTurn('Your turn')
    if(s.auto)listen()
  }
  u.onerror=()=>{if(id===epoch)setTurn('Voice unavailable · read below')}
  window.speechSynthesis.speak(u)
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
  const hindi=s.lang==='Hindi'
  let verdict=localVerdict([topic,meaning],question,answer,hindi)
  let tip=task==='interview'?verdict.feedback:`Practice note · ${topic} ${meaning}. Describe a use case and one limitation.`
  if(s.cloud){
    setBusy(true)
    try{
      const res=await fetch('/api/assist',{method:'POST',headers:{'Content-Type':'application/json','X-CareerHub':'1'},
        body:JSON.stringify({task:task==='interview'?'assess':task,language:s.lang,consent:true,freeOnly:true,
          text:JSON.stringify({role:roles[role],difficulty:s.level,stage:s.stage,question,reference:topic+' '+meaning,answer})}),
        signal:AbortSignal.timeout(20000)})
      if(!res.ok)throw Error()
      const {reply,provider}=await res.json()
      if(!reply?.trim())throw Error()
      if(task==='interview'){
        const result=JSON.parse(reply.slice(reply.indexOf('{'),reply.lastIndexOf('}')+1))
        if(typeof result.correct!=='boolean'||typeof result.feedback!=='string'||!result.feedback.trim())throw Error()
        verdict.ok=result.correct
        tip=result.feedback.slice(0,420)
        const follow=typeof result.followup==='string'?result.followup.trim():''
        if(follow&&follow.length<=240&&s.index%3===0&&s.index+1<s.items.length&&!s.items.includes(follow)){
          s.items[s.index+1]=follow
          s.cards[s.index+1]=s.cards[s.index]
        }
      }else tip=reply
      s.coach='AI feedback · '+provider
    }catch{
      s.coach='AI unavailable · Local concept check'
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
  s.correct=verdict.ok
  const label=hindi?(s.correct?'सही जवाब।':'इस जवाब पर दोबारा ध्यान दें।'):(s.correct?'Correct.':'Needs review.')
  s.feedback=label+' '+tip
  if(s.correct)s.score++
  advance(answer+'\n'+s.feedback)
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
role(i){role=i;if(view!==4)$('#path').innerHTML=levelPicker();else updateQuizSetup();document.querySelectorAll('.role').forEach((b,j)=>b.classList.toggle('selected',j===i))},
find(){query=$('#query').value.trim();offset=0;catalog()},
clear(){query='';topic='All';difficulty='All difficulties';offset=0;catalog()},
dsaMode(i){if(view!==5||![0,1].includes(i))return;dsaMode=i;actions.clear()},
filter(i){topic=dsaTopics()[i]??'All';actions.find()},
page(n){offset=Math.max(0,offset+n);catalog();scrollTo(0,0)},
open(i){
  if(view!==5)return
  const item=dsaMode?patternById.get(i):(additionalPracticeById.get(i)||bank[i])
  if(!item)return
  begin([item]);problem();scrollTo(0,0)
},
start(){
if(view===4)startTechnicalQuiz('quick')
else startCoding()
scrollTo(0,0)
},
retry(){
  if(!session.running&&confirm('Clear this question’s drafts in all languages to retry independently?')){
    delete session.attempts[session.index]
    problem()
  }
},
jump,locate,practice(){startCoding(true)},
quizQuick(){startTechnicalQuiz('quick')},
quizFull(){startTechnicalQuiz('full')},
quizRetry(){startTechnicalQuiz('retry')},
answer:answerQuiz,
hint(){session.attempts[session.index].assisted=session.assisted=true;$('#hint').innerHTML=esc('Assisted · '+session.items[session.index].hint)+(session.stage?' '+button('Start fresh attempt','retry'):'')},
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
const initialRoute=roundRoutes.indexOf((window.location?.hash??'').slice(1))
if(routeState(window.history?.state)){
  activeRoute=window.history.state
  if(activeRoute.immersive)writeRoundRoute(activeRoute.view,false,true)
  go(activeRoute.view,{fromHistory:true})
}else{
  writeRoundRoute(0,false,true)
  go(0,{fromHistory:true})
  if(initialRoute>0)go(initialRoute)
}
