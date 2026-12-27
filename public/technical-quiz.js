import {codingQuiz} from './quiz-coding-bank.js'
import {codingQuizExtra} from './quiz-coding-extra.js'
import {webQuiz} from './quiz-web-bank.js'
import {webQuizExtra} from './quiz-web-extra.js'
import {dataQuiz} from './quiz-data-bank.js'
import {dataQuizExtra} from './quiz-data-extra.js'
import {infraQuiz} from './quiz-infra-bank.js'
import {infraQuizExtra} from './quiz-infra-extra.js'
import {qualityQuiz} from './quiz-quality-bank.js'
import {qualityQuizExtra} from './quiz-quality-extra.js'
import {mobileQuiz} from './quiz-mobile-bank.js'
import {mobileQuizExtra} from './quiz-mobile-extra.js'

export const technicalQuizBank=[...codingQuiz,...webQuiz,...dataQuiz,...infraQuiz,...qualityQuiz,...mobileQuiz,
  ...codingQuizExtra,...webQuizExtra,...dataQuizExtra,...infraQuizExtra,...qualityQuizExtra,...mobileQuizExtra]
export const technicalQuizTopics=['Role mix','All topics',...new Set(technicalQuizBank.map(q=>q.topic))]
export const technicalQuizModes={
  quick:{name:'Quick Quiz',size:8,minutes:15},
  full:{name:'Full Quiz',size:20,minutes:30},
  retry:{name:'Mistakes retry',minutes:0},
}
const roleMix={
  'Software Developer':['DSA','Java & OOP','Testing & QA'],
  'Full Stack Developer':['Frontend & JavaScript','Backend & APIs','SQL & Databases'],
  'Frontend Developer':['Frontend & JavaScript','Testing & QA','Backend & APIs'],
  'Software QA Engineer':['Testing & QA','Backend & APIs','SQL & Databases'],
  'Data / ML':['Data & ML','SQL & Databases','DSA'],
  'IT Support':['OS & Networking','Security Fundamentals','Cloud & DevOps'],
  'Backend Developer':['Backend & APIs','SQL & Databases','Java & OOP'],
  'Cloud Engineer':['Cloud & DevOps','OS & Networking','Security Fundamentals'],
  'DevOps Engineer':['Cloud & DevOps','OS & Networking','Testing & QA'],
  'Data Engineer':['SQL & Databases','Data & ML','Cloud & DevOps'],
  'Android Developer':['Android & Kotlin','Java & OOP','Testing & QA'],
  'Database Administrator':['SQL & Databases','OS & Networking','Security Fundamentals'],
  'Site Reliability Engineer':['Cloud & DevOps','OS & Networking','Backend & APIs'],
  'Security Analyst':['Security Fundamentals','OS & Networking','Cloud & DevOps'],
  'AI Engineer':['Data & ML','Backend & APIs','SQL & Databases'],
  'Network Engineer':['OS & Networking','Security Fundamentals','Cloud & DevOps'],
  'Python Developer':['Python','Backend & APIs','Data & ML'],
  'Java Developer':['Java & OOP','DSA','Backend & APIs'],
}
export function technicalQuizPool(role, topic) {
  if(topic==='Role mix')return technicalQuizBank.filter(q=>roleMix[role]?.includes(q.topic))
  if(topic==='All topics')return technicalQuizBank
  return technicalQuizBank.filter(q=>q.topic===topic)
}
export function selectTechnicalQuiz(role, topic, size, seen=[], random=Math.random) {
  if(!Number.isInteger(size)||size<1)return []
  // Select unseen questions before old ones. Within each age group, distribute
  // the set across the selected topics rather than filling it from one topic.
  const recent=new Map((Array.isArray(seen)?seen:[]).map((id,i)=>[id,i]))
  const pool=technicalQuizPool(role,topic)
    .map(q=>({q,age:recent.get(q.id)??-1,random:random()}))
    .sort((a,b)=>a.age-b.age||a.random-b.random)
  const remaining=[...pool], selected=[], perTopic=new Map()
  while(selected.length<size&&remaining.length){
    // Keep repeats least-recent-first; balance the shuffled unseen items.
    const next=remaining[0].age<0?remaining.reduce((best,entry,i)=>{
      if(entry.age>=0)return best
      return (perTopic.get(entry.q.topic)||0)<(perTopic.get(remaining[best].q.topic)||0)?i:best
    },0):0
    const {q}=remaining.splice(next,1)[0]
    perTopic.set(q.topic,(perTopic.get(q.topic)||0)+1)
    selected.push(q)
  }
  return selected
}
