import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {dataQuizExtra} from '../public/quiz-data-extra.js';
import {dataQuiz} from '../public/quiz-data-bank.js';

const correct = slug => {
  const q = dataQuizExtra.find(x=>x.id==='data-extra-'+slug);
  return q.options[q.answer];
};

test('60 additional authored technical questions are complete and distinct from the original bank',()=>{
 const all=[...dataQuiz,...dataQuizExtra];
 assert.equal(dataQuizExtra.length,60);
 assert.equal(new Set(all.map(q=>q.id)).size,all.length);
 assert.equal(new Set(all.map(q=>q.question)).size,all.length);
 const topics=['SQL & Databases','Data & ML'];
 for(const topic of topics){
   const qs=dataQuizExtra.filter(q=>q.topic===topic);
   assert.equal(qs.length,30);
   assert.equal(new Set(qs.map(q=>q.answer)).size,4);
 }
 for(const q of dataQuizExtra){
   assert.match(q.id,/^data-extra-[a-z0-9-]+$/);
   assert.ok(q.question.length>=30);
   assert.ok(q.explanation.length>=30);
   assert.equal(q.options.length,4);
   assert.equal(new Set(q.options.map(x=>x.trim().toLowerCase())).size,4);
   assert.equal(typeof q.options[q.answer],'string');
 }
});

test('Portable SQL traces agree with executed fixtures and INTERSECT ALL agrees with multiset counting',()=>{
 const db=new DatabaseSync(':memory:');
 const value=sql=>db.prepare(sql).get().v;
 assert.equal(correct('case-precedence'),value("SELECT CASE WHEN 94 >= 50 THEN 'Pass' WHEN 94 >= 90 THEN 'Distinction' ELSE 'Retry' END AS v"));
 assert.equal(correct('nullif-guard'),'NULL');
 assert.equal(value('SELECT 24 / NULLIF(0,0) AS v'),null);
 assert.equal(correct('except-set'),db.prepare('SELECT 5 AS v UNION SELECT 6 UNION SELECT 7 EXCEPT SELECT 6 EXCEPT SELECT 8').all().map(row=>row.v).join(' and '));
 const left=[2,2,3,4];
 const right=[2,2,2,4];
 const bagA=left.reduce((m,x)=>(m.set(x,(m.get(x)||0)+1),m),new Map());
 const result=[...bagA].reduce((n,[k,f])=>n+Math.min(f,right.filter(x=>x===k).length),0);
 assert.equal(+correct('intersect-set'),result);
 assert.equal(+correct('recursive-steps'),value('WITH RECURSIVE seq(n) AS (SELECT 3 UNION ALL SELECT n+4 FROM seq WHERE n<12) SELECT MAX(n) AS v FROM seq'));
 const history='WITH h(day,amount) AS (VALUES (1,80),(2,95),(3,92)) ';
 const lag=value(history+'SELECT v FROM (SELECT day,amount - LAG(amount) OVER(ORDER BY day) AS v FROM h) WHERE day=3');
 assert.equal(Number(correct('lag-net-difference').replace('−','-')),lag);
 assert.equal(+correct('lead-default'),value(history+'SELECT v FROM (SELECT day,LEAD(amount,2,99) OVER(ORDER BY day) AS v FROM h) WHERE day=2'));
 db.exec("CREATE TABLE inv(sku TEXT PRIMARY KEY, qty INTEGER); INSERT INTO inv VALUES ('K', 8); INSERT INTO inv VALUES ('K',3) ON CONFLICT(sku) DO UPDATE SET qty=inv.qty+excluded.qty");
 assert.equal(+correct('conflict-increment'),value('SELECT qty AS v FROM inv'));
 db.exec("CREATE TABLE labels(s TEXT); BEGIN; INSERT INTO labels VALUES ('A'); SAVEPOINT supplied; INSERT INTO labels VALUES ('B'); ROLLBACK TO supplied; INSERT INTO labels VALUES ('C'); COMMIT;");
 assert.equal(correct('savepoint-rewind'),db.prepare('SELECT s FROM labels ORDER BY s').all().map(row=>row.s).join(' and '));
 assert.equal(correct('first-value-ordered'),value("WITH t(r,n) AS (VALUES (1,'Isha'),(2,'Mira'),(3,'Noah')) SELECT v FROM (SELECT r,FIRST_VALUE(n) OVER (ORDER BY r ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS v FROM t) WHERE r=3"));
 db.close();
});

test('Model and metric keys match independently evaluated arithmetic',()=>{
 const near=(slug,expected)=>assert.ok(Math.abs(+correct(slug)-expected)<1e-10,slug);
 const probability=[0.8,0.4];
 const targets=[1,0];
 near('brier-binary',probability.reduce((s,p,i)=>s+(p-targets[i])**2,0)/targets.length);
 const positives=[.9,.5], negatives=[.5,.4];
 near('auc-tie',positives.flatMap(p=>negatives.map(n=>p===n?0.5:Number(p>n))).reduce((a,b)=>a+b)/4);
 assert.equal(parseFloat(correct('balanced-accuracy')),100*(6/10+72/90)/2);
 near('gradient-step',4-0.2*6);
 assert.equal(parseFloat(correct('pca-retained-variance')),100*[8,4].reduce((a,b)=>a+b)/[8,4,2,2].reduce((a,b)=>a+b));
 assert.match(correct('cost-decision'),new RegExp(String(4*(1-.3))));
 assert.equal(correct('micro-multilabel'),[8+1,8+1+2+3].join('/'));
 near('cosine-scale',(1*2+2*4)/(Math.hypot(1,2)*Math.hypot(2,4)));
 assert.equal(correct('simpson-average'),(9+10)/(10+100)>(80+0)/(100+10)?'Model A':'Model B');
 near('bagging-aggregate',[11,14,20].reduce((a,b)=>a+b)/3);
 const loss=(w)=>(3*w)**2;
 near('backprop-chain',(loss(2.125)-loss(1.875))/.25);
});
