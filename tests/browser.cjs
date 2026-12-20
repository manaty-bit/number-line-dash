'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs/promises'),path=require('node:path');
const root=process.env.QA_ORIGIN||'http://127.0.0.1:8771/';
const out=process.env.QA_ARTIFACTS;
const tutorial=[
 [4,1,7],[2,-1,-2],[-3,1,2],[-2,-1,-5],[3,0,3],[3,-1,-1],[4,1,7]
];
async function coordinate(page,n){
 return page.evaluate(n=>{
  const axis=document.querySelector('#track'),min=+axis.getAttribute('aria-valuemin');
  const tick=document.querySelectorAll('#ticks line')[n-min],p=axis.createSVGPoint();
  p.x=parseFloat(tick.getAttribute('x1'));p.y=73;
  const screen=p.matrixTransform(axis.getScreenCTM());
  return {x:screen.x,y:screen.y};
 },n);
}
async function axisValue(page){return Number(await page.locator('#track').getAttribute('aria-valuenow'))}
async function drag(page,touch,from,to,cancel=false){
 const a=await coordinate(page,from),b=await coordinate(page,to);
 const offset=touch?9:0;
 if(touch){
  const c=await page.context().newCDPSession(page);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x,y:a.y+offset}]});
  for(let step=1;step<=7;step++){
   await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+(b.x-a.x)*step/7,y:b.y+offset}]});
  }
  await c.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});
  await c.detach();
 }else{
  await page.mouse.move(a.x,a.y);await page.mouse.down();
  await page.mouse.move(b.x,b.y,{steps:7});await page.mouse.up();
 }
}
async function tap(page,touch,n){
 const p=await coordinate(page,n);
 await (touch?page.touchscreen.tap(p.x,p.y):page.mouse.click(p.x,p.y));
}
async function course(page,width,height){
 const touch=width<1000;
 const click=id=>page.locator('#'+id).click();
 await click('tutorialHome');
 await page.evaluate(()=>document.fonts.ready);
 assert.ok(await page.evaluate(()=>Array.from(document.fonts).some(f=>f.family==='MANATY Walk Math'&&f.status==='loaded')));
 assert.match(await page.locator('#equation').textContent(),/^4\s*\+\s*3\s*=\s*\?/);
 assert.equal(await page.locator('.walk-dot').count(),0,'no answer dot or pre-placed start');
 assert.equal(await page.locator('#submitAnswer').isDisabled(),true);
 await tap(page,touch,0);await click('submitAnswer');
 assert.equal(await page.locator('#gameScreen').getAttribute('data-phase'),'place');
 await click('resetPosition');assert.equal(await page.locator('.walk-dot').count(),0);
 for(const [i,[first,dir,last]] of tutorial.entries()){
  const zero=await coordinate(page,0);
  assert.ok(zero.y<height-14,'axis is initially visible after '+i+' operations');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await tap(page,touch,first);await click('submitAnswer');
  assert.equal(await page.locator('#gameScreen').getAttribute('data-phase'),'direction');
  const direction=n=>page.locator('[data-direction="'+n+'"]').click();
  if(i===0){
   await click('walkHelp');assert.match(await page.locator('#walkGuideBody').textContent(),/符号/);
   await direction(-1);assert.equal(await axisValue(page),first);
   assert.equal(await page.locator('#gameScreen').getAttribute('data-phase'),'direction');
  }
  await direction(dir);assert.equal(await page.locator('#gameScreen').getAttribute('data-phase'),'move');
  const before=await page.evaluate(()=>window.scrollY);
  if(i===0&&touch){await drag(page,touch,first,last,true);assert.equal(await axisValue(page),first,'touch cancel restores the prior position');}
  if(i===0){
   await click('submitAnswer');
   assert.match(await page.locator('#walkGuideBody').textContent(),/何目盛り/);
  }
  if(first!==last){if(i%2)await (touch?drag(page,touch,first,last):tap(page,false,last));else await drag(page,touch,first,last);}
  assert.equal(await axisValue(page),last);
  assert.equal(await page.evaluate(()=>window.scrollY),before,'moving the dot does not scroll the page');
  assert.deepEqual(await coordinate(page,0),zero,'origin stays stationary throughout each question');
  await click('submitAnswer');
  assert.match(await page.locator('#equation').textContent(),new RegExp('=\\s*'+String(last).replace('-','−')+'$'));
  if(i===0){
   await click('prefsOpen');await click('langNav');assert.match(await page.locator('#walkGuideTitle').textContent(),/destination/);
   await click('themeNav');assert.equal(await page.locator('body').getAttribute('data-ui'),'fun');
   assert.equal(await axisValue(page),last);
   await click('jaChoice');await click('simpleChoice');await click('prefsClose');
   if(out)await page.screenshot({path:path.join(out,'tutorial-solved-'+width+'.png')});
  }
  await click('nextAnswer');
 }
 assert.match(await page.locator('#gameTitle').textContent(),/正負の数の足し算/);
}
async function exercise(page){
 const click=id=>page.locator('#'+id).click();
 for(let i=0;i<10;i++){
  const [expr]=(await page.locator('#equation').textContent()).replaceAll('−','-').split('=');
  const [a,operation,n]=expr.match(/-?\d+|[+-]/g);
  const first=Number(a),last=operation==='+'?first+Number(n):first-Number(n);
  if(i===0){
   await tap(page,false,first+1);await click('resetPosition');
   assert.equal((await page.locator('#practiceCombo').innerText()).trim(),'COMBO 0');
   await tap(page,false,first+1);await click('submitAnswer');
   assert.equal(await page.locator('#gameScreen').getAttribute('data-phase'),'place');
  }
  if(i===1)await click('practiceHint');
  await tap(page,false,first);await click('submitAnswer');
  if(i===0){
   const wrong=last===first?first+1:first;
   await tap(page,false,wrong);await click('submitAnswer');
   assert.equal(await page.locator('#nextAnswer').isVisible(),false);
  }
  await tap(page,false,last);await click('submitAnswer');await click('nextAnswer');
 }
 assert.equal(await page.locator('#certOverlay').isVisible(),true);
 assert.match(await page.locator('#practiceResult').textContent(),/最終正答率 100%.*自力正答率 80%.*8 \/ 1 \/ 1/);

 assert.match(await page.locator('#certificateLearning').textContent(),/初回正解 9 \/ 10 問.*再挑戦で正解 1/);
 const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('number-line-dash-v3')));
 assert.equal(state.records.addition.gold,false);assert.equal(state.certificates[0].retried,1);
 const [download]=await Promise.all([page.waitForEvent('download'),click('certSave')]);
 assert.match(download.suggestedFilename(),/\.png$/);
 await click('certClose');await click('historyNav');
 assert.equal(await page.locator('.history').count(),1);
 await page.locator('#historyScreen [data-back]').click();
 await page.clock.install();
 await click('challengeHome');
 await page.clock.fastForward(62000);
 await page.locator('#certOverlay').waitFor();
 const updated=await page.evaluate(()=>JSON.parse(localStorage.getItem('number-line-dash-v3')));
 assert.equal(updated.certificates[0].type,'challenge');
}
(async()=>{
 if(out)await fs.mkdir(out,{recursive:true});
 const b=await chromium.launch();
 try{
  for(const [width,height] of [[375,667],[390,844],[844,390],[768,1024],[820,900],[1024,768],[1366,768],[1920,1080]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,acceptDownloads:true});
   const errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(root).origin)external.push(r.url())});
   await p.goto(root);
   await course(p,width,height);
   if(width===1366)await exercise(p);
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await p.close();console.log('NUMBER WALK PASS',width,height);
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

