import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {dataQuiz} from '../public/quiz-data-bank.js';

const q = slug => dataQuiz.find(x=>x.id==='data-'+slug);
const answer = slug => {const entry=q(slug);return entry.options[entry.answer];};

test('Data Quiz has 52 distinct, complete questions in two balanced topics',()=>{
 assert.equal(dataQuiz.length,52);
 assert.equal(new Set(dataQuiz.map(x=>x.id)).size,52);
 assert.equal(new Set(dataQuiz.map(x=>x.question)).size,52);
 const counts={};
 for(const x of dataQuiz){
   assert.match(x.id,/^data-[a-z0-9-]+$/);
   counts[x.topic]=(counts[x.topic]??0)+1;
   assert.equal(x.options.length,4);
   assert.equal(new Set(x.options.map(s=>s.trim().toLowerCase())).size,4);
   assert.ok(x.options.every(s=>s.trim()));
   assert.ok(Number.isInteger(x.answer)&&x.answer>=0&&x.answer<4);
   assert.ok(x.question.length>35);
   assert.ok(x.explanation.length>35);
 }
 assert.deepEqual(counts,{'SQL & Databases':26,'Data & ML':26});
 for(const topic of Object.keys(counts))for(let index=0;index<4;index++)
   assert.ok(dataQuiz.filter(x=>x.topic===topic&&x.answer===index).length>=3);
});

test('Query-result keys agree with independently executed SQL fixtures',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(`
  CREATE TABLE scores(score);
  INSERT INTO scores VALUES (7),(NULL),(7),(12);
  CREATE TABLE readings(reading);
  INSERT INTO readings VALUES (6),(15),(NULL),(18);
  CREATE TABLE sales(team,amount);
  INSERT INTO sales VALUES ('A',4),('A',8),('B',7),('B',1),('C',9);
  CREATE TABLE shipment(code);
  INSERT INTO shipment VALUES (17),(17);
  CREATE TABLE item(code);
  INSERT INTO item VALUES (17),(17),(17);
  CREATE TABLE customers(id);
  INSERT INTO customers VALUES (1),(2),(3);
  CREATE TABLE orders(customer_id,status);
  INSERT INTO orders VALUES (1,'paid'),(2,'pending');
  CREATE TABLE books(author_id);
  INSERT INTO books VALUES (1),(1),(3);
  CREATE TABLE pairs(id,code);
  INSERT INTO pairs VALUES (1,'A'),(1,'A'),(1,'B'),(2,'A');
  CREATE TABLE steps(step,qty);
  INSERT INTO steps VALUES (1,5),(2,-2),(3,4);
 `);
 const value=sql=>db.prepare(sql).get().result;
 const numeric=(slug,sql)=>assert.equal(Number(answer(slug)),value(sql),slug);
 numeric('count-null','SELECT COUNT(score) AS result FROM scores');
 numeric('avg-null','SELECT AVG(reading) AS result FROM readings');
 assert.equal(value('SELECT SUM(reading) AS result FROM readings WHERE 1=0'),null);
 assert.equal(answer('empty-sum'),'One row containing NULL');
 const grouped=db.prepare('SELECT team FROM sales WHERE amount >= 4 GROUP BY team HAVING COUNT(*) >= 2').all();
 assert.deepEqual(grouped.map(row=>row.team),['A']);
 assert.equal(answer('having-trace'),'Only team A');
 numeric('join-multiplicity','SELECT COUNT(*) AS result FROM shipment JOIN item ON shipment.code=item.code WHERE item.code=17');
 const outer=db.prepare("SELECT id FROM customers LEFT JOIN orders ON id=customer_id WHERE status='paid'").all();
 assert.deepEqual(outer.map(row=>row.id),[1]);
 assert.equal(answer('where-after-left'),'Only 1');
 assert.equal(value('SELECT (5 NOT IN (2,NULL)) AS result'),null);
 assert.match(answer('not-in-unknown'),/UNKNOWN/);
 numeric('exists-semi','SELECT COUNT(*) AS result FROM customers a WHERE EXISTS (SELECT 1 FROM books b WHERE b.author_id=a.id)');
 numeric('distinct-pairs','SELECT COUNT(*) AS result FROM (SELECT DISTINCT id,code FROM pairs)');
 numeric('union-all','SELECT COUNT(*) AS result FROM (SELECT 3 UNION ALL SELECT 3 UNION ALL SELECT 7 UNION ALL SELECT 3 UNION ALL SELECT 9)');
 numeric('rank-gap','WITH scores(score) AS (VALUES (100),(90),(90),(70)), r AS (SELECT score,RANK() OVER (ORDER BY score DESC) AS result FROM scores) SELECT result FROM r WHERE score=70');
 numeric('dense-gap','WITH scores(score) AS (VALUES (30),(30),(20),(20),(10)), r AS (SELECT score,DENSE_RANK() OVER (ORDER BY score DESC) AS result FROM scores) SELECT result FROM r WHERE score=10');
 numeric('running-sum','SELECT result FROM (SELECT step,SUM(qty) OVER (ORDER BY step ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS result FROM steps) WHERE step=2');
 db.close();
});

test('Metric keys agree with independently calculated performance measures',()=>{
 const fraction = (a,b) => a/b;
 const percent = slug => parseFloat(answer(slug))/100;
 const equations=[
   ['positive-precision',fraction(35,50)],
   ['positive-recall',fraction(36,48)],
   ['f1-counts',2/(1/fraction(12,16)+1/fraction(12,20))],
   ['specificity-counts',fraction(92,100)],
   ['majority-trap',fraction(990,1000)],
   ['retrieval-recall',fraction(4,5)],
 ];
 for(const [slug,target] of equations) {
   const observed=slug==='majority-trap'?Number(answer(slug).match(/Accuracy is (\d+)%/)[1])/100:percent(slug);
   assert.ok(Math.abs(observed-target)<=0.0005,slug);
 }
 assert.match(answer('majority-trap'),/positive recall is 0%/);
 assert.equal(Number(answer('mae-errors')),[-6,0,3].map(Math.abs).reduce((a,b)=>a+b,0)/3);
 const squaredMean=[-4,0,0,4].reduce((acc,x)=>acc+x*x,0)/4;
 assert.equal(Number(answer('rmse-errors').slice(1)),squaredMean);
 assert.equal(Math.round(Number(answer('macro-f1'))*100),Math.round((0.90+0.60+0.30)/3*100));
 assert.equal(answer('precision-at-k'),'3/5');
 assert.equal(answer('reciprocal-rank'),'1/4');
});
