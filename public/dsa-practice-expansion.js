import {arrayPractice} from './dsa-practice-array.js'
import {graphPractice} from './dsa-practice-graph.js'
import {structurePractice} from './dsa-practice-structure.js'
import {dpPractice} from './dsa-practice-dp.js'

export const additionalPractice=[...arrayPractice,...graphPractice,...structurePractice,...dpPractice]
export const DSA_ORIGINAL_LEVELS=100
export const DSA_PRACTICE_LEVELS=DSA_ORIGINAL_LEVELS+additionalPractice.length/10
const bands=['Easy','Medium','Hard'].map(difficulty=>additionalPractice.filter(q=>q.level===difficulty)
  .sort((a,b)=>(a.id%50)-(b.id%50)||a.id-b.id))
export function additionalPracticeSet(role,level){
  if(!Number.isInteger(role)||role<0||!Number.isInteger(level)||level<=DSA_ORIGINAL_LEVELS||level>DSA_PRACTICE_LEVELS)return []
  return Array.from({length:10},(_,slot)=>{
    let position=(level-DSA_ORIGINAL_LEVELS-1)*10+slot
    for(const band of bands){
      if(position<band.length)return band[(position+role*7)%band.length]
      position-=band.length
    }
  })
}
