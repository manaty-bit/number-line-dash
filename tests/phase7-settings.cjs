'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
const base='http://127.0.0.1:8771/';
{
 const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true}),errors=[];
 p.setDefaultTimeout(3500);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))errors.push(r.url())});
 const c=s=>p.locator(s).first().click();
 const ready=async label=>{
  await p.waitForFunction(()=>document.querySelector('#certificate').naturalWidth===2400&&!document.querySelector('#certSave').disabled);
  assert.equal(await p.locator('#certificate').evaluate(img=>img.naturalHeight),1600);
  const pending=p.waitForEvent('download');await c('#certSave');const dl=await pending;
  const bytes=await require('node:fs/promises').readFile(await dl.path());
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[2400,1600],label);
  assert.ok(!dl.suggestedFilename().includes('TEST'));
  return p.evaluate(()=>window.drawn.filter(t=>/^[0-9A-F]{24}$/.test(t)).at(-1));
 };
 await p.addInitScript(()=>{
  window.drawn=[];const fill=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(t,...args){window.drawn.push(String(t));return fill.apply(this,[t,...args])};
 });
 await p.goto(base);
 await p.evaluate(()=>{
  const stages=['addition','subtraction','mixed','complex'];
  const rows=stages.map((stage,i)=>({type:'chapter',stage,id:'ABCD1234000'+i,date:'2026/12/01 08:00:00.123 +09:00',total:10,correct:i?9:10,accuracy:i?90:100,perfect:!i,attempt:1}));
  rows.push({type:'challenge',date:rows[0].date,id:'TIMED1',total:12,correct:10,accuracy:83});
  localStorage.setItem(location.protocol==='file:'?'number-line-dash-preview7-v3':'number-line-dash-v3',JSON.stringify({certificates:rows}));
 });
 await p.reload();await c('#prefsOpen');await c('[data-color=dark]');await c('[data-locale=zh]');await c('#themeNav');await c('#prefsClose');
 
 await c('#historyNav');await c('.history button');
 const code=await ready('zh');assert.ok(code);
 await c('#awardName');await p.fill('#nameInput','TEST '+ '山田'.repeat(24));await c('#nameSave');
 assert.equal(await ready('long'),code);await c('#awardLanguage');assert.equal(await ready('ja'),code);
 await c('#certClose');assert.ok(!await p.evaluate(()=>JSON.stringify(localStorage).includes('TEST')));
 await p.reload();await c('#historyNav');await c('.history button');assert.equal(await ready('reissue'),code);
 await c('#certClose');await c('.history:nth-child(2) button');assert.notEqual(await ready('silver'),code);
 await c('#awardLanguage');await ready('en');await c('#certClose');
 await c('.history:nth-child(5) button');await ready('timed');await c('#certClose');
 await c('#graduate');const combined=await ready('all');await c('#certClose');await c('#graduate');assert.equal(await ready('all2'),combined);
 await c('#certClose');
 p.once('dialog',dialog=>dialog.accept());await c('#deleteRecords');
 assert.equal(await p.locator('.history').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS certificates');await p.close();
}
for(const [width,height] of [[320,568],[375,667],[844,390],[1366,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true});
 const errors=[];p.setDefaultTimeout(3200);
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base);
 const click=s=>p.locator(s).first().click();
 const verify=async key=>{
  const issues=await p.evaluate(()=>{
   const bad=[];
   if(document.documentElement.scrollWidth>innerWidth+1)bad.push('horizontal');
   for(const e of document.querySelectorAll('#track,#submitAnswer,#nextAnswer,#prefs button,.move,[data-direction]')){
    const b=e.getBoundingClientRect();if(!b.width||e.closest('dialog:not([open])'))continue;
    if(b.left<-.5||b.right>innerWidth+1||(!e.closest('dialog')&&b.bottom>innerHeight+1))bad.push([e.id,e.textContent.slice(0,8),b.bottom]);
   }
   if(document.documentElement.lang==='zh-CN'&&/[ぁ-んァ-ヶ]|undefined/.test(document.body.innerText))bad.push(document.body.innerText.slice(0,500));
   return bad;
  });assert.deepEqual(issues,[],width+' '+key+JSON.stringify(issues));
 };
 for(const lang of ['ja','en','zh'])for(const color of ['light','dark'])for(const mode of ['simple','fun']){
  await p.evaluate(([lang,color,mode])=>{
   const tap=s=>document.querySelector(s).click();
   tap('#prefsOpen');tap('[data-locale="'+lang+'"]');tap('[data-color="'+color+'"]');tap('[data-mode="'+mode+'"]');tap('#prefsClose');
  },[lang,color,mode]);
  await verify('home');
  assert.deepEqual(await p.evaluate(()=>[document.documentElement.lang,document.documentElement.dataset.color,document.body.dataset.ui]),[lang==='zh'?'zh-CN':lang,color,mode]);
  await p.evaluate(()=>document.querySelector('.chcard:last-child').click());
  await verify('stage4');
  await p.evaluate(()=>document.querySelector('#gameScreen .back').click());
 }
 await p.reload();assert.equal(await p.locator('html').getAttribute('lang'),'zh-CN');
 await click('#tutorialHome');await verify('tutorial');
 for(const [a,b] of [[4,7],[2,-2],[-3,2],[-2,-5],[3,3],[3,-1],[4,7]]){
  await p.evaluate(a=>{
   const track=document.querySelector('#track');
   for(let i=0;i<Math.abs(a);i++)track.dispatchEvent(new KeyboardEvent('keydown',{key:a>0?'ArrowRight':'ArrowLeft'}));
  },a);
  await click('#submitAnswer');await verify('direction');
  await click('[data-direction="'+Math.sign(b-a)+'"]');
  await p.evaluate(d=>{
   for(let i=0;i<Math.abs(d);i++)document.querySelector('[data-move="'+Math.sign(d)+'"]').click();
  },b-a);
  await click('#submitAnswer');await click('#replayNext');await verify('replay');
  if(a===4&&b===7){
   await click('#prefsOpen');await click('#langNav');await click('[data-locale=zh]');await click('#prefsClose');
   assert.equal(await p.locator('#track').getAttribute('aria-valuenow'),'7');
   await verify('switch');
  }
  await click('#nextAnswer');
 }
 assert.deepEqual(errors,[]);await p.close();console.log('PASS 12 settings combinations and Chinese tutorial',width);
}

 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
