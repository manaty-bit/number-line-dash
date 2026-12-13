'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const scripts=Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g),m=>m[1]);
scripts.forEach(s=>new vm.Script(s));
const context={window:{}};
vm.runInNewContext(scripts[0],context);
const {makeQ,generate,LIMIT}=context.window.NumberLineDashEngine;
const fixtures=[
 [4,'+',3,7],[2,'+',-4,-2],[-3,'+',5,2],[-2,'+',-3,-5],[3,'+',0,3],[0,'+',-4,-4],
 [3,'-',4,-1],[4,'-',-3,7],[-4,'-',-6,2],[-3,'-',0,-3],
];
for(const [first,op,n,end] of fixtures){
 const q=makeQ(first,[{op,n}]);
 assert.deepEqual(Array.from(q.path),[first,end]); assert.equal(q.target,end);assert.equal(q.start,first);
}
assert.deepEqual(Array.from(makeQ(-4,[{op:'-',n:-6},{op:'+',n:-5}],true).path),[0,-4,2,-3]);
for(let stage=0;stage<4;stage++){
 for(let k=1;k<=10;k++){
  for(let repetition=0;repetition<150;repetition++){
   const q=generate(stage,k);
   const count=stage===3?3:stage===2&&k>=6?2:1, fromZero=stage===3||(stage===2&&k>=6);
   assert.equal(q.steps.length,count);assert.equal(q.zero,fromZero);
   assert.equal(q.path[0],fromZero?0:q.first);
   if(fromZero)assert.equal(q.path[1],q.first);
   let value=q.first;
   for(const [i,{op,n}] of q.steps.entries()){
    assert.ok(Number.isInteger(n) && op.match(/^[+-]$/));
    if(stage<2)assert.equal(op,stage===0?'+':'-');
    value=op==='+'?value+n:value-n;
    assert.equal(q.path[i+(fromZero?2:1)],value);
   }
   assert.equal(q.target,value);
   assert.ok(q.path.every(x=>Number.isInteger(x)&&Math.abs(x)<=LIMIT));
  }
 }
}
console.log('Math PASS: fixed signed/zero cases and 6,000 generated routes');
