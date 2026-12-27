import test from 'node:test';
import assert from 'node:assert/strict';
import {extraPlacementSubjects,subjectLevel} from '../src/placementSubjectBank.mjs';

test('eight placement tracks provide 50 stable levels of 30 distinct MCQs',()=>{
 const ids=new Set(), stems=new Set();
 for (const subject of ['Java','SQL','Aptitude','Reasoning','Web',...extraPlacementSubjects]) {
   for(let level=1;level<=50;level++){
     const questions=subjectLevel(subject,level);
     assert.equal(questions.length,30);
     assert.deepEqual(subjectLevel(subject,level),questions);
     for(const q of questions){
       assert.equal(q.subject,subject);
       assert.ok(!ids.has(q.id),q.id);
       assert.ok(!stems.has(q.question),q.question);
       ids.add(q.id); stems.add(q.question);
       assert.equal(q.options.length,4);
       assert.equal(new Set(q.options).size,4,q.id);
       assert.equal(typeof q.options[q.answer],'string');
       assert.ok(q.question.length>=20);
       assert.ok(q.explanation.length>=20);
     }
   }
 }
 assert.equal(ids.size,12000);
 assert.deepEqual(subjectLevel('Missing',1),[]);
 assert.deepEqual(subjectLevel('Java',51),[]);
});

const matching=(s,l,re)=>subjectLevel(s,l).find(q=>re.test(q.question));
const answer=q=>q.options[q.answer];

test('sample keys agree with independently checked traces, relational counts and arithmetic',()=>{
 for (const level of [1,21,50]) {
   let q=matching('Java',level,/int result/);
   let [,numerator,denominator,term]=q.question.match(/(\d+) \/ (\d+) \+ (\d+)/);
   assert.equal(+answer(q),Math.trunc(numerator/denominator)+Number(term));
   q=matching('SQL',level,/COUNT\(DISTINCT amount\)/);
   assert.equal(+answer(q),2);
   q=matching('Operating Systems',level,/arrives at time/);
   const [,arrive,first]=q.question.match(/time (\d+) ms, first runs at (\d+) ms/);
   assert.equal(+answer(q),Number(first)-Number(arrive));
   q=matching('Networking',level,/total IPv4 addresses/);
   const [,prefix]=q.question.match(/\/(\d+),/);
   assert.equal(+answer(q),2**(32-Number(prefix)));
   q=matching('Aptitude',level,/discount/);
   const [,initial,discount]=q.question.match(/₹(\d+) gets a (\d+)% discount/);
   assert.equal(+answer(q),Number(initial)*(100-Number(discount))/100);
   q=matching('Reasoning',level,/Continue/);
   const [,firstVal,secondVal,,,fourthVal]=q.question.match(/Continue: (\d+), (\d+), ((\d+)), (\d+)/);
   assert.equal(+answer(q),Number(fourthVal)+Number(secondVal)-Number(firstVal));
   assert.equal(answer(matching('Web',level,/If-None-Match/)),'304 Not Modified');
   assert.equal(answer(matching('DBMS',level,/both writes|Both writes/)),'Atomicity');
 }
});
