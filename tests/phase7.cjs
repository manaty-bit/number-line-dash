'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
const base='http://127.0.0.1:8771/';
const errors=[];
for(const [width,height] of [[320,568],[375,667],[390,844],[667,375],[844,390],[820,1024],[1366,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
 p.setDefaultTimeout(2500);
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(base))errors.push(r.url())});
 await p.route(base,async route=>{
  const response=await route.fetch();
  const body=(await response.text()).replace('applyUiTheme();loadState();',`
    window.walkQA={nextTimed:renderQuestion,xp,submit,next,setGuess,startStage,startChallenge,finishChallenge,
      get q(){return question},get guess(){return guess},get deadline(){return deadline},
      get stats(){return practice?.snapshot()},get axis(){return axisLayout}};
    applyUiTheme();loadState();`);
  await route.fulfill({response,body});
 });
 await p.goto(base);await p.evaluate(()=>document.fonts.ready);
 const click=s=>p.locator(s).first().click();
 const fit=async key=>{
  const result=await p.evaluate(()=>{
   const failed=[];
   for(const s of ['#track','#submitAnswer','#nextAnswer','.move','#replayNext','[data-direction]','#timeRemain']){
    for(const el of document.querySelectorAll(s)){
     const r=el.getBoundingClientRect();
     if(r.width&&(r.left<-.5||r.bottom>innerHeight+1||r.right>innerWidth+1||r.top<-.5))failed.push(s+' '+r.bottom);
    }
   }
   if(document.documentElement.scrollWidth>innerWidth)failed.push('horizontal');
   const ticks=[...document.querySelectorAll('.ticktxt')].map(el=>el.getBoundingClientRect());
   if(ticks.some((v,i)=>i&&ticks[i-1].right>v.left))failed.push('ticks');
   return failed;
  });
  assert.deepEqual(result,[],width+' '+key+' '+result);
 };
 await click('#prefsOpen');
 if(width===667||width===390)await click('#langNav');
 if(width===844||width===390)await click('#themeNav');
 await click('#prefsClose');
 const tap=async n=>{
  const pt=await p.evaluate(n=>{const svg=document.getElementById('track'),v=new DOMPoint(walkQA.xp(n),73).matrixTransform(svg.getScreenCTM());return [v.x,v.y]},n);
  await p.touchscreen.tap(...pt);
 };
 await click('#tutorialHome');await fit('start');
 for(const [i,[a,b]] of [[4,7],[2,-2],[-3,2],[-2,-5],[3,3],[3,-1],[4,7]].entries()){
  await tap(a);await click('#submitAnswer');await fit('direction');
  await click('[data-direction="'+Math.sign(b-a)+'"]');await fit('move');
  await p.evaluate(b=>{const diff=b-walkQA.guess;for(let i=0;i<Math.abs(diff);i++)document.querySelector('[data-move="'+Math.sign(diff)+'"]').click()},b);
  await click('#submitAnswer');await fit('done');
  const zero=await p.evaluate(()=>walkQA.xp(0));
  await click('#replayNext');
  if(i===1&&width===375){
   await p.waitForTimeout(690);assert.equal(await p.evaluate(()=>Number(document.querySelector('#walkReplay circle:last-child').getAttribute('cx'))),zero);
   
  }
  if(i===6){
   assert.equal(await p.textContent('#reviewMath'),'4 − (−3) = 4 + (+3)');
  }
  if(width===320)assert.equal(await p.evaluate(()=>Number(document.querySelector('#walkReplay circle:last-child').getAttribute('cx'))===walkQA.xp(walkQA.q.target)),true);
  assert.equal(await p.evaluate(()=>walkQA.xp(0)),zero);
  await click('#nextAnswer');assert.equal(await p.locator('#walkReplay *').count(),0);
 }
 await click('#gameScreen .back');await click('.chcard:last-child');await fit('complex');
 await click('#practiceHint');await fit('hint');
 await tap(0);await click('#submitAnswer');await fit('checkpoint');
 await click('#gameScreen .back');await click('#challengeHome');await fit('60s');
 if(width===375){
const stats=await p.evaluate(()=>{
 const E=NumberLineDashEngine;
 let count=0;
 for(let stage=0;stage<4;stage++)for(let i=0;i<1000;i++){
  const q=E.generate(stage,i%10+1),path=q.zero?[0,q.first]:[q.first];
  for(const {op,n} of q.steps)path.push(op==='+'?path.at(-1)+n:path.at(-1)-n);
  if(path.some((v,j)=>v!==q.path[j]||Math.abs(v)>15)||q.target!==path.at(-1))throw Error('path mismatch');
  count++;
 }
 return count;
});
assert.equal(stats,4000);
  const records=await p.evaluate(()=>{
    const w=walkQA;
    for(let stage=0;stage<4;stage++){
     w.startStage(stage);
     for(let i=0;i<10;i++){
      const {path}=w.q;
      if(i===0){w.setGuess(path[0]+1);w.submit()}
      if(i===1)document.getElementById('practiceHint').click();
      w.setGuess(path[0]);w.submit();
      for(let j=1;j<path.length;j++){
       if(i===2&&j===1||i===3&&j===path.length-1){w.setGuess(path[j]===15?14:path[j]+1);w.submit()}
       w.setGuess(path[j]);w.submit();
      }
      if(w.stats.problems!==i+1)throw Error('questions counted incorrectly');
      w.next();
     }
     document.getElementById('certClose').click();
    }
    w.startChallenge();const start=w.deadline;
    for(let i=0;i<4;i++){
     w.setGuess(i===3?(w.q.target===0?1:0):w.q.target);w.submit();
     if(i<3){w.nextTimed()}
    }
    if(Math.round(w.deadline-start)!==-4000)throw Error('challenge clock');
    w.finishChallenge();
    return JSON.parse(localStorage.getItem('number-line-dash-v3'));
  });
  assert.equal(records.certificates.length,5);
  const [timed,multi]=records.certificates;
  assert.equal(timed.correct,3);assert.equal(timed.summary.highestStreak,3);assert.equal(timed.summary.selfRate,undefined);
  assert.equal(multi.correct,8);assert.equal(multi.summary.middle,1);assert.equal(multi.summary.end,1);
  for(const c of records.certificates.slice(1)){
   const s=c.summary;
   assert.deepEqual([s.problems,s.selfCorrect,s.hintCorrect,s.retryCorrect,s.start,s.rate],[10,6,1,3,1,1]);
  }
  await click('#certClose');await p.reload();await click('#historyNav');await click('.history:nth-child(2) button');
  assert.match(await p.innerText('#practiceResult'),/60%/);
  
  assert.ok(await p.evaluate(()=>{const b=document.getElementById('certificate').getBoundingClientRect();return Math.abs(b.width/b.height-2400/1600)<0.01&&b.width>250}));
  await click('#awardName');await p.fill('#nameInput','TEST NAME');await click('#nameSave');
  assert.ok(await p.evaluate(()=>!JSON.stringify(localStorage).includes('TEST NAME')));
  const save=p.waitForEvent('download');await click('#certSave');
  assert.ok((await save).suggestedFilename().endsWith('.png'));
  await click('#certClose');
  await p.evaluate(()=>localStorage.setItem('number-line-dash-v3',JSON.stringify({certificates:[{id:'legacy',type:'chapter',stage:'addition',date:'2026/10/10',correct:10,total:10,accuracy:100,perfect:true}]})));
  await p.reload();await click('#historyNav');await click('.history button');assert.ok(await p.locator('#practiceResult').isHidden());

 }
 await p.close();console.log('PASS',width,height);
}
assert.deepEqual(errors,[]);

 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
