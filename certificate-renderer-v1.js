'use strict';
(() => {
  const sans = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", system-ui, sans-serif';
  const translations = {
    ja: {
      title:'課題達成認定書', GOLD:'金認定', SILVER:'銀認定', honor:'さん',
      achieved:'達成日時', time:'所要時間', number:'認定番号', code:'記録照合コード',
      note:'同一記録の再発行では認定番号と照合コードが一致します。',
      minutes:'分', seconds:'秒'
    },
    en: {
      title:'Certificate of Achievement', GOLD:'Gold Achievement', SILVER:'Silver Achievement', honor:'',
      achieved:'Achieved at', time:'Elapsed time', number:'Certificate number', code:'Record match code',
      note:'Reissues of the same achievement share the certificate number and record match code.',
      minutes:' min ', seconds:' s'
    },
    zh: {
      title:'任务达成证书', GOLD:'金级认证', SILVER:'银级认证', honor:'',
      achieved:'达成时间', time:'用时', number:'证书编号', code:'记录核对码',
      note:'补发同一达成记录时，证书编号和记录核对码保持一致。',
      minutes:'分', seconds:'秒'
    }
  };
  function cleanName(value) {
    const name = String(value).trim().normalize('NFC');
    if (!name || Array.from(name).length > 64 || /[\p{Cc}\p{Cs}\p{Bidi_Control}]/u.test(name)) {
      throw new Error('氏名は1〜64文字で入力してください。制御文字は使えません。');
    }
    return name;
  }
  async function image(url) {
    const source = new URL(url, location.href);
    if (source.origin !== location.origin) throw new Error('認定書ロゴは同一サイトの素材を指定してください。');
    const asset = new Image();
    asset.src = source.href;
    await asset.decode();
    return asset;
  }
// MANATY LAB certificate v1. Render only from the captured record and the optional display name.
 function paintCertificate(c,logo,r,name,details){
 const heading=()=>details.title,grade=()=>details.grade,gold2='#e6be70';
 const id=r.challengeId,isGold=r.tier==='GOLD',english=document.documentElement.lang==='en';
 const g=c.getContext('2d'),app="FUNCTION COMBO",N="#292f69",G=isGold?'#90601d':'#435d76',P=isGold?'#fcf6e9':'#f6f9fc';
 const S=document.documentElement.lang==='zh-CN'?'"Noto Serif CJK SC","Songti SC",serif':'"Noto Serif CJK JP","Yu Mincho",serif',E='"Cormorant Garamond","Times New Roman",serif',J=document.documentElement.lang==='zh-CN'?'"Noto Sans CJK SC","PingFang SC",sans-serif':'"Noto Sans CJK JP","Hiragino Sans",sans-serif',T=2*Math.PI;
 function gradient(x,y,u,v,...cs){let b=g.createLinearGradient(x,y,u,v);cs.forEach((s,i)=>b.addColorStop(i/(cs.length-1),s));return b}
const gold=gradient(0,0,2400,650,(isGold?'#ad7e35':'#778596'),(isGold?'#ffe4a1':'#d7e5f6'),(isGold?'#b88430':'#7d8b9c'),(isGold?'#ffdfa1':'#d4e2f3'),(isGold?'#b57c28':'#778596'))
function rect(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function path(ps,f,w=0){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(w){g.strokeStyle=f;g.lineWidth=w;g.stroke()}else{g.fillStyle=f;g.fill()}}
function line(x,y,u,v,f,w=2){path([[x,y],[u,v]],f,w)}
function circ(x,y,r,f,w=0){g.beginPath();g.arc(x,y,r,0,T);if(w){g.strokeStyle=f;g.lineWidth=w;g.stroke()}else{g.fillStyle=f;g.fill()}}
function txt(s,x,y,z,f=N,font=S,space=0,weight=700,max=1960){
 g.textAlign='center';g.fillStyle=f;
 const tracking='letterSpacing' in g;
 if(tracking)g.letterSpacing=space+'px';
 for(let size=z;size>=Math.min(z,22);size--){
  g.font=weight+' '+size+'px '+font;
  if(g.measureText(s).width<=max){
   g.fillText(s,x+(tracking?space/2:0),y);
   if(tracking)g.letterSpacing='0px';
   return;
  }
 }
 throw Error('認定証に収まらない項目があります。');
}
function star(x,y,r,f,n=4,k=.32){path(Array.from({length:n*2},(_,i)=>[x+Math.sin(i*Math.PI/n)*r*(i%2?k:1),y-Math.cos(i*Math.PI/n)*r*(i%2?k:1)]),f)}
rect(0,0,2400,1600,N)
for(let i=0;i<2;i++){g.save();if(i){g.translate(2400,1600);g.rotate(Math.PI)}
for(let j=0;j<22;j++){let a=Array.from({length:1201},(_,m)=>[2*m,56+23*Math.sin(m/12+j*.21)+9*Math.sin(m/6-j*.13)]);path(a,(isGold?'#d4ad624d':'#a3b1c24d'),1);path(a.map(([x,y])=>[y,x]),(isGold?'#d4ad624d':'#a3b1c24d'),1)}
g.restore()}
for(let d of [22,91,100]){g.strokeStyle=gold;g.lineWidth=d===91?6:2;g.strokeRect(d,d,2400-2*d,1600-2*d)}
rect(105,105,2190,1390,P)
g.save();g.beginPath();g.rect(105,105,2190,1389);g.clip()
for(let side of [0,1]){g.save();if(side){g.translate(2400,0);g.scale(-1,1)}
for(let i=0;i<25;i++){let a=[];for(let x=105;x<546;x+=3)a.push([x,1290-118*Math.sin((x-100)/175)-i*7]);path(a,gradient(105,0,550,0,N+'66',N+'44',N+'00'),1.6)}
g.restore()}
g.restore()
rect(105,1280,2190,215,N);rect(105,1276,2190,6,gold)
for(let i=0;i<4;i++){g.save();g.translate(i%2?2400:0,i>1?1600:0);g.scale(i%2?-1:1,i>1?-1:1)
path([[23,23],[226,23],[23,226]],N);path([[24,225],[225,24]],gold,4);star(83,83,47,gold);star(83,83,27,N);star(83,83,14,gold);g.restore()}
g.drawImage(logo,202,186,145,85)
txt('MANATY LAB',570,249,49,N,E,4,700,408)
txt(app,1960,249,app.length>12?44:51,N,E,3,700,530)
for(let side of [-1,1]){g.save();g.translate(1200,0);g.scale(side,1);
line(222,233,332,233,(isGold?'#bb954b':'#8b99aa'));star(347,233,11,G)
path([[8,230],[104,185],[182,395],[112,378],[77,433]],N);line(104,219,166,390,(isGold?'#dab260':'#a8b6c7'),4);line(41,284,82,419,(isGold?'#dab260':'#a8b6c7'),4)
g.restore()}
const foil=gradient(1055,85,1330,321,(isGold?'#8c5921':'#556374'),(isGold?'#f6ce70':'#c3d1e2'),(isGold?'#fff1b2':'#e1efff'),(isGold?'#c1882d':'#8290a1'),(isGold?'#f9d581':'#c9d7e8'),(isGold?'#84501a':'#4c5a6b'))
g.save();g.shadowColor=(isGold?'#41250044':'#1c2a3b44');g.shadowBlur=18;g.shadowOffsetY=10;star(1200,225,168,foil,56,.954);g.restore()
circ(1200,225,151,foil);circ(1200,225,143,(isGold?'#976222':'#5e6c7d'),3);circ(1200,225,126,N);circ(1200,225,116,(isGold?'#e5bf73':'#b5c3d4'),2)
for(let i=0;i<80;i++)circ(1200+134*Math.sin(i*T/80),225+134*Math.cos(i*T/80),2.5,(isGold?'#986521':'#5f6d7e'))
if(!r.tier)star(1200,170,27,foil);else if(isGold)star(1200,170,34,foil,5,.46);else path([[1200,138],[1230,170],[1200,202],[1170,170]],foil);for(let d of [-1,1])star(1200+d*58,185,12,foil)
txt(!r.tier?'LAB':isGold?'GOLD':'SILVER',1200,254,54,(isGold?'#ffe1a0':'#d6e4f5'),E,2,700,199);txt(grade(r),1200,302,33,(isGold?'#ffdd95':'#d2e0f1'),S,0,700,150)
txt(heading(id),1200,555,english?82:128,N,english?E:S,english?1:32,700,1300)
txt(english?app+'   ·   '+details.scope:'CERTIFICATE OF ACHIEVEMENT',1200,641,38,G,E,7,700,1020)
for(let d of [-1,1]){g.save();g.translate(1200,0);g.scale(d,1)
line(40,880,519,880,(isGold?'#ba904b':'#8896a7'),2)
for(let i=0;i<3;i++)star(552+i*86,429-i*36,i===1?18:9,(isGold?'#c19440':'#8b99aa'))
g.restore()}
function emblem(side){
g.save();g.translate(1200+side*760,726);g.lineJoin='round';g.lineCap='round'
const L=(x,y,u,v,col=N,w=7)=>line(x,y,u,v,col,w),dot=(x,y,r=11)=>{circ(x,y,r+4,P);circ(x,y,r,G)},arc=(x,y,r,a,b,col,w)=>{g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()},curve=(a,b,f,col=N,w=8)=>path(Array.from({length:201},(_,i)=>{let t=a+(b-a)*i/200;return f(t)}),col,w)
circ(0,0,225,N+'0a');circ(0,0,226,G,2);circ(0,0,215,N+'60',2)
for(let i=0;i<72;i++){let t=i*T/72;L(226*Math.cos(t),226*Math.sin(t),(i%3?232:241)*Math.cos(t),(i%3?232:241)*Math.sin(t),G,2)}
for(let d of [-1,1]){star(0,d*228,18,G);star(d*228,0,13,G)}
const grid=(cx,cy)=>{for(let m=-160;m<=160;m+=40){let y=Math.sqrt(177**2-m*m);L(m,-y,m,y,N+'20',2);L(-y,m,y,m,N+'20',2)}
let v=Math.sqrt(185**2-cy*cy),u=Math.sqrt(185**2-cx*cx);L(-v,cy,v,cy,N+'96',3);L(cx,-u,cx,u,N+'96',3);path([[v+6,cy],[v-13,cy-8],[v-13,cy+8]],N);path([[cx,-u-6],[cx-8,-u+13],[cx+8,-u+13]],N)}

 if(side<0){grid(0,0);curve(-171,171,x=>[x,-87*Math.sin(x*Math.PI/150)]);dot(50,-87*Math.sqrt(3)/2);dot(-50,87*Math.sqrt(3)/2)}
 else{L(-177,0,177,0,N,4);L(0,-177,0,177,N,4);circ(0,0,147,N,7);L(0,0,73.5,-147*Math.sqrt(3)/2,N,8);L(73.5,0,73.5,-147*Math.sqrt(3)/2,G,7);arc(0,0,46,-Math.PI/3,0,G,6);dot(73.5,-147*Math.sqrt(3)/2)}g.restore()}

emblem(-1);emblem(1)
star(1200,880,19,G)

  function updateName(name){
 rect(700,660,1000,204,P);
 // Keep all name-dependent pixels in a fixed band, including on reissue.
 if(name){
  g.save();try{g.beginPath();g.rect(700,660,1000,204);g.clip();
  g.font='700 60px '+S;
  if(g.measureText(name).width>946){
   const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name),x=>x.segment):Array.from(name);
   const mid=Math.ceil(chars.length/2);
   txt(chars.slice(0,mid).join(''),1200,745,78,N,S,0,700,940);
   txt(chars.slice(mid).join(''),1200,834,78,N,S,0,700,940);
  }else txt(name,1200,810,116,N,S,5,700,940);
  }finally{g.restore()}
 }else{
  for(const d of [-1,1])line(1200+d*50,764,1200+d*224,764,G,2);
  star(1200,764,24,G);
 }

 };
 
 updateName(name);

 const {copy,time,settings,formatJst}=details;
 txt(settings.scope(r),1200,933,45,G,S,1,700,1150);
 txt(settings.condition(r),1200,988,34,N,J,0,600,1270);
 txt(settings.results(r),1200,1033,32,N,J,0,600,1400);
 const columns=settings.scopeDetails(r);
 // The selected range can contain the entire bank; the presented range has at most ten topics.
 for(const [i,col] of columns.entries()){
  const cx=i?1770:830, w=i?714:1110;
  txt(col.label,cx,1069,28,N,J,0,700,w);
  const str=col.entries.join(' ／ ');
  let fit=false;
  for(let size=30;size>=18;size--){
   g.font='600 '+size+'px '+J;
   const rows=[''];
   for(const ch of Array.from(str)){
    if(g.measureText(rows.at(-1)+ch).width>w)rows.push('');
    rows[rows.length-1]+=ch;
   }
   if(rows.length*(size+3)>159)continue;
   rows.forEach((v,j)=>txt(v,cx,1072+(j+1)*(size+3),size,N,J,0,600,w+2));
   fit=true;break;
  }
  if(!fit)throw Error('認定証に収まらない項目があります。');
 }
 txt(settings.scopeNote??'認定は選択した範囲から出題された最初の10問が対象。全ステージの習得を示すものではありません。',1200,1251,27,G,J,0,600,1820);
 txt(copy.achieved+'  '+formatJst(r.achievedAt)+'    ◆    '+copy.time+'  '+time.minutes+copy.minutes+time.seconds+copy.seconds,1200,1365,40,'#fffaf2',J,0,700,1900);
 txt(copy.number+'  '+r.number+'    ◆    '+copy.code+'  '+r.code+'    ·    '+r.ruleVersion,1200,1440,30,'#fffaf2',J,0,500,1940);
 rect(185,1502,2030,72,N);
 txt(copy.note,1200,1547,26,'#fffaf2',J,0,400,1930);
}

  async function render(record, nameInput, settings) {
    const name = cleanName(nameInput);
    const copy = {...(translations[settings.lang] || translations.ja),...settings.labels};
    const {formatJst,formatTime} = globalThis.ManatyAchievementV1;
    const time = formatTime(record.elapsedMs);
    const assets = await Promise.all([image(settings.symbol),image(settings.wordmark),
      document.fonts?.load('600 32px ' + sans,name + copy.title),document.fonts?.ready]);
    const [symbol,wordmark] = assets;
    const canvas = document.createElement('canvas');
    canvas.width=2400;
    canvas.height=1600;
    const context=canvas.getContext('2d');
    if (!context) throw new Error('画像を生成できませんでした。');
    if(settings.design==='function-combo-v1' && settings.scopeDetails){
      const title=({ja:'認定証',en:'Certificate of Achievement',zh:'成就证书'})[settings.lang]||'認定証';
      paintCertificate(canvas,symbol,record,name,{title,grade:(record.tier==='GOLD'?'★ ':'◆ ')+(settings.lang==='en'?'':copy[record.tier]),scope:'FIRST 10',copy,time,settings,formatJst});
      return canvas;
    }
    context.scale(2,2);
    const gold=record.tier==='GOLD';
    const tone=gold?'#80571b':'#415969';
    const accent=gold?'#a67625':'#71808f';
    const soft=gold?'#f7edda':'#e9f0f3';
    function line(text,x,y,size,{color='#183641',weight=600,align='center',width=1010,min=15,mono=false,inkBand=null}={}) {
      const style=mono?'ui-monospace, monospace':sans;
      context.font=weight+' '+size+'px '+style;
      let ink=context.measureText(text);
      const fits=()=>ink.width<=width && (!inkBand||ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent<=inkBand[1]-inkBand[0]);
      while(!fits() && size>min) {
        size--;
        context.font=weight+' '+size+'px '+style;
        ink=context.measureText(text);
      }
      if(!fits())throw new Error('認定書に収まらない項目があります。');
      if(inkBand)y=Math.max(inkBand[0]+ink.actualBoundingBoxAscent,Math.min(y,inkBand[1]-ink.actualBoundingBoxDescent));
      context.fillStyle=color;
      context.textAlign=align;
      context.fillText(text,x,y);
    }
    function border(x,y,w,h,color,weight) {
      context.strokeStyle=color;
      context.lineWidth=weight;
      context.strokeRect(x,y,w,h);
    }

    function metal(x,y,w,h) {
      const gradient=context.createLinearGradient(x,y,x+w,y+h);
      const colors=gold
        ? ['#98651b','#e6bc62','#fff0be','#af7924','#ecce85']
        : ['#75828e','#cdd6de','#f8fbff','#929faa','#e3ebf0'];
      colors.forEach((color,index)=>gradient.addColorStop(index/(colors.length-1),color));
      context.fillStyle=gradient;
    }
    function stageColumn({label,entries},x,w) {
      line(label,x,472,16,{align:'left',weight:800,color:tone,width:w});
      for(let size=15;size>=9;size--){
        context.font='600 '+size+'px '+sans;
        const rows=[];
        let row='';
        for(const entry of entries){
          const next=row?row+' ／ '+entry:entry;
          if(row && context.measureText(next).width>w){rows.push(row);row=entry;}
          else row=next;
        }
        if(row)rows.push(row);
        if(rows.length*(size+3)>116 || rows.some(text=>context.measureText(text).width>w))continue;
        rows.forEach((text,index)=>line(text,x,494+index*(size+3),size,{align:'left',width:w,min:size}));
        return;
      }
      throw new Error('認定範囲を画像内に収められませんでした。');
    }

    context.fillStyle='#fdfbf4';context.fillRect(0,0,1200,800);
    border(20,20,1160,760,'#193d43',2);
    border(29,29,1142,742,accent,1);
    metal(47,48,1106,7);context.fillRect(47,48,1106,7);
    context.drawImage(symbol,437,66,84,50);
    context.drawImage(wordmark,532,81,220,32);
    line(copy.title,600,176,49,{weight:800});
    metal(429,194,342,54);context.fillRect(429,194,342,54);
    border(429,194,342,54,accent,1);
    line(settings.badge ?? (gold?'★  ':'◆  ')+copy[record.tier]+' / '+record.tier,600,229,25,{color:tone,weight:800,width:318});
    const recipient=name+(copy.honor?' '+copy.honor:'');
    context.font='800 27px '+sans;
    if(context.measureText(recipient).width<=1000){
      line(recipient,600,330,59,{min:20,width:1000,weight:800,inkBand:[261,336]});
    } else {
      const glyphs=typeof Intl.Segmenter==='function'
        ? Array.from(new Intl.Segmenter(settings.lang,{granularity:'grapheme'}).segment(recipient),part=>part.segment)
        : Array.from(recipient);
      const split=Math.ceil(glyphs.length/2);
      line(glyphs.slice(0,split).join(''),600,294,36,{width:1000,weight:800,inkBand:[261,298]});
      line(glyphs.slice(split).join(''),600,333,36,{width:1000,weight:800,inkBand:[300,336]});
    }
    context.fillStyle=accent;context.fillRect(137,349,926,2);
    const columns=settings.scopeDetails?.(record);
    line(settings.appTitle,600,columns?386:401,35,{weight:800});
    line(settings.scope(record),600,columns?412:438,columns?18:23);
    line(settings.condition(record),600,columns?435:479,columns?17:22);
    line(settings.results(record),600,columns?455:518,columns?17:21);
    if(columns){
      stageColumn(columns[0],82,635);
      stageColumn(columns[1],745,370);
      line(settings.scopeNote ?? '認定は選択した範囲から出題された最初の10問が対象。全ステージの習得を示すものではありません。',600,609,13);
    }

    const top=columns?623:550;
    context.fillStyle=soft;context.fillRect(72,top,1056,columns?125:175);
    border(72,top,1056,columns?125:175,accent,1);
    metal(598,top+11,1,columns?101:140);context.fillRect(598,top+11,1,columns?101:140);
    const detail=(label,value,x,y,size=22,mono=false)=>{
      line(label,x,y,16,{color:tone,align:'left',width:480,weight:800});
      line(value,x,y+(columns?24:35),size,{align:'left',width:475,mono});
    };
    detail(copy.achieved,record.achievedAt==null?record.date:formatJst(record.achievedAt),96,top+(columns?22:30),24,true);
    detail(copy.time,record.elapsedMs==null?'—':time.minutes+copy.minutes+time.seconds+copy.seconds,621,top+(columns?22:30),25,true);
    detail(copy.number,record.number,96,top+(columns?80:104),21,true);
    detail(copy.code,record.code,621,top+(columns?80:104),23,true);
    line(copy.note,600,columns?763:751,14,{width:1030});
    return canvas;
  }

  function png(canvas) {
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNGを作成できませんでした。')),'image/png'));
  }

  function filename(record) {
    const date = new Date(record.achievedAt).toISOString().replace(/[:.]/g,'-');
    return [record.appId,record.tier,date,record.number].join('_')+'.png';
  }

  globalThis.ManatyCertificateRendererV1=Object.freeze({render,png,filename,cleanName});
})();
