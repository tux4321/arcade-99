registerGame({
 id:'geomdash',num:'76',title:'GEOMETRY DASH',icon:'🔺',cat:'reaction',goalScore:250,
 factory(){
  const ground=490;let p={x:170,y:ground-34,vy:0,ang:0,onG:true},obs=[],hold=false,spawnT=1.0,dist=0;
  function down(e){if(e.type==='keydown'&&e.code!=='Space'&&e.code!=='ArrowUp')return;if(e.type==='keydown')e.preventDefault();hold=true}
  function up(e){if(e.type==='keyup'&&e.code!=='Space'&&e.code!=='ArrowUp')return;hold=false}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);canvas.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);
  return{hint:'ПРОБЕЛ / ↑ / МЫШЬ — ПРЫЖОК (МОЖНО ЗАЖАТЬ ДЛЯ СЕРИИ ПРЫЖКОВ)',update(dt){
   let spd=340+Math.min(180,dist*0.02);dist+=spd*dt;setScore(Math.floor(dist/18));
   if(hold&&p.onG){p.vy=-540;p.onG=false;tone(540,.05)}
   let prevY=p.y;p.vy+=1450*dt;p.y+=p.vy*dt;
   if(!p.onG)p.ang+=dt*7.5;else p.ang=Math.round(p.ang/(Math.PI/2))*(Math.PI/2);
   p.onG=false;
   if(p.y>=ground-34){p.y=ground-34;p.vy=0;p.onG=true}
   spawnT-=dt;if(spawnT<=0){
    let type=Math.random()<.55?'spike':'block';
    obs.push({x:830,y:type==='spike'?ground:ground-42,w:type==='spike'?32:54,h:type==='spike'?34:42,type});
    spawnT=Math.max(.55,1.15-dist/12000);
   }
   for(let i=obs.length-1;i>=0;i--){
    let o=obs[i];o.x-=spd*dt;
    if(o.type==='spike'){
     if(p.x+14>o.x+6&&p.x-14<o.x+o.w-6&&p.y+34>o.y-o.h+8){finish('НАЛЕТЕЛ НА ШИП!','ПРОГРЕСС: '+active.score);return}
    }else{
     if(p.x+15>o.x&&p.x-15<o.x+o.w&&p.y+34>o.y&&p.y<o.y+o.h){
      if(prevY+34<=o.y+12&&p.vy>=0){p.y=o.y-34;p.vy=0;p.onG=true}
      else{finish('ВРЕЗАЛСЯ В БЛОК!','ПРОГРЕСС: '+active.score);return}
     }
    }
    if(o.x+o.w<-20)obs.splice(i,1);
   }
  },draw(){
   clearCanvas();text('GEOMETRY DASH',400,34,17,'#00f5ff');
   ctx.fillStyle='#191438';ctx.fillRect(0,ground,800,110);
   ctx.strokeStyle='#ff2bd6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,ground);ctx.lineTo(800,ground);ctx.stroke();
   obs.forEach(o=>{
    if(o.type==='spike'){ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(o.x+o.w/2,o.y-o.h);ctx.lineTo(o.x+o.w,o.y);ctx.closePath();ctx.fill()}
    else{ctx.fillStyle='#ffe600';ctx.fillRect(o.x,o.y,o.w,o.h);ctx.strokeStyle='#fff';ctx.strokeRect(o.x+3,o.y+3,o.w-6,o.h-6)}
   });
   ctx.save();ctx.translate(p.x,p.y+17);ctx.rotate(p.ang);ctx.fillStyle='#39ff14';ctx.fillRect(-17,-17,34,34);ctx.fillStyle='#050510';ctx.fillRect(-8,-8,6,6);ctx.fillRect(4,-8,6,6);ctx.restore();
  },cleanup(){window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up)}}
 }
});

registerGame({
 id:'crossy',num:'77',title:'CROSSY ROAD',icon:'🐔',cat:'arcade',goalScore:250,
 factory(){
  const S=48,ox=88;let rows=[],px=6,steps=0,camY=0;
  function makeRow(idx){
   if(idx<=1)return{idx,type:'grass',items:[]};
   let r=Math.random();
   if(r<0.42){
    let dir=Math.random()<.5?1:-1,spd=120+Math.min(180,idx*3)+Math.random()*50;
    return{idx,type:'road',dir,spd,items:[0,1,2].map(i=>({x:i*260+Math.random()*80,w:58}))};
   }else if(r<0.75){
    let dir=idx%2?1:-1,spd=75+Math.random()*45;
    return{idx,type:'river',dir,spd,items:[0,1,2].map(i=>({x:i*250,w:125}))};
   }else{
    return{idx,type:'rail',timer:1.5+Math.random()*2,trainX:-900,warn:0};
   }
  }
  for(let i=0;i<16;i++)rows.push(makeRow(i));
  function hop(dx,dy){
   let curIdx=Math.round(camY/S);
   let nx=Math.max(0,Math.min(12,px+dx)),ny=Math.max(0,curIdx+dy);
   px=nx;camY=ny*S;
   if(ny>steps){steps=ny;setScore(steps*15);tone(620,.04)}else tone(420,.03);
   while(rows.length<ny+15)rows.push(makeRow(rows.length));
  }
  function key(e){
   const map={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
   if(map[e.code]){e.preventDefault();hop(...map[e.code])}
  }
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — ПРЫГАЙ ВПЕРЁД ПО ДОРОГАМ, БРЁВНАМ И РЕЛЬСАМ!',update(dt){
   let curIdx=Math.round(camY/S),row=rows[curIdx],pScreenX=ox+px*S+S/2;
   rows.forEach(r=>{
    if(r.type==='road'||r.type==='river'){
     r.items.forEach(it=>{it.x+=r.dir*r.spd*dt;if(r.dir>0&&it.x>680)it.x=-it.w;if(r.dir<0&&it.x+it.w<-40)it.x=660});
    }else if(r.type==='rail'){
     if(r.trainX>-800){r.trainX+=1100*dt;if(r.trainX>900){r.trainX=-900;r.timer=2+Math.random()*2}}
     else{r.timer-=dt;r.warn=r.timer<0.7?1:0;if(r.timer<=0){r.trainX=-650;r.warn=0}}
    }
   });
   if(!row)return;
   if(row.type==='road'){
    if(row.items.some(it=>pScreenX+14>ox+it.x&&pScreenX-14<ox+it.x+it.w))finish('СБИЛА МАШИНА!','ПРОЙДЕНО ЛИНИЙ: '+steps);
   }else if(row.type==='river'){
    let onLog=row.items.find(it=>pScreenX+10>ox+it.x&&pScreenX-10<ox+it.x+it.w);
    if(!onLog)finish('УПАЛ В РЕКУ!','ПРОЙДЕНО ЛИНИЙ: '+steps);
    else{px+=(row.dir*row.spd*dt)/S;if(px<0||px>12)finish('УНЕСЛО ТЕЧЕНИЕМ!','ПРОЙДЕНО ЛИНИЙ: '+steps)}
   }else if(row.type==='rail'){
    if(row.trainX>-600&&pScreenX+14>ox+row.trainX&&pScreenX-14<ox+row.trainX+520)finish('СБИЛ СКОРОСТНОЙ ПОЕЗД!','ПРОЙДЕНО ЛИНИЙ: '+steps);
   }
  },draw(){
   clearCanvas();let baseIdx=Math.round(camY/S);
   for(let i=-2;i<13;i++){
    let r=rows[baseIdx+i];if(!r)continue;
    let sy=480-i*S;
    ctx.fillStyle=r.type==='grass'?'#143b24':r.type==='road'?'#23263a':r.type==='river'?'#0b3266':'#2e221d';
    ctx.fillRect(ox,sy,13*S,S-1);
    if(r.type==='river')r.items.forEach(it=>{ctx.fillStyle='#a96a2b';ctx.fillRect(ox+it.x,sy+6,it.w,S-12)});
    if(r.type==='road')r.items.forEach(it=>{ctx.fillStyle=r.dir>0?'#ff2bd6':'#ffe600';ctx.fillRect(ox+it.x,sy+8,it.w,S-16)});
    if(r.type==='rail'){
     ctx.fillStyle=r.warn?'#ff2bd6':'#555';ctx.fillRect(ox,sy+18,13*S,10);
     if(r.trainX>-600){ctx.fillStyle='#00f5ff';ctx.fillRect(ox+r.trainX,sy+4,520,S-8)}
    }
   }
   let cx=ox+px*S+S/2,cy=480+S/2;
   ctx.fillStyle='#fff';ctx.fillRect(cx-14,cy-14,28,28);ctx.fillStyle='#ff2bd6';ctx.fillRect(cx-6,cy-20,12,7);ctx.fillStyle='#ffe600';ctx.fillRect(cx+12,cy-4,8,8);
   text('CROSSY ROAD • STEP '+steps,400,32,16,'#ffe600');
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'canabalt',num:'78',title:'CANABALT RUN',icon:'🏃',cat:'reaction',goalScore:250,
 factory(){
  let p={x:160,y:360,vy:0,onG:true},roofs=[{x:0,y:400,w:520},{x:620,y:370,w:420}],crates=[{x:420,y:374}],dist=0;
  function jump(e){if(e&&e.type==='keydown'&&e.code!=='Space'&&e.code!=='ArrowUp')return;if(e&&e.type==='keydown')e.preventDefault();if(p.onG){p.vy=-580;p.onG=false;tone(520,.06)}}
  window.addEventListener('keydown',jump);canvas.addEventListener('pointerdown',jump);
  return{hint:'ПРОБЕЛ / ↑ / КЛИК — ПРЫЖОК ПО КРЫШАМ НЕБОСКРЁБОВ',update(dt){
   let spd=330+Math.min(270,dist*0.025);dist+=spd*dt;setScore(Math.floor(dist/16));
   let prevY=p.y;p.vy+=1380*dt;p.y+=p.vy*dt;p.onG=false;
   roofs.forEach(r=>{
    r.x-=spd*dt;
    if(p.x+12>r.x&&p.x-12<r.x+r.w&&p.vy>=0&&prevY+36<=r.y+14&&p.y+36>=r.y){p.y=r.y-36;p.vy=0;p.onG=true}
   });
   crates.forEach(c=>{
    c.x-=spd*dt;
    if(Math.abs(c.x-p.x)<22&&Math.abs(c.y-(p.y+18))<24){dist=Math.max(0,dist-350);c.x=-100;shakeLeft=.18;tone(180,.12,'sawtooth')}
   });
   if(roofs[roofs.length-1].x+roofs[roofs.length-1].w<850){
    let last=roofs[roofs.length-1],gap=105+Math.random()*95,ny=Math.max(250,Math.min(470,last.y+(Math.random()-.5)*110)),nw=280+Math.random()*260;
    let nx=last.x+last.w+gap;roofs.push({x:nx,y:ny,w:nw});
    if(nw>340&&Math.random()<.55)crates.push({x:nx+nw*0.6,y:ny-26});
   }
   roofs=roofs.filter(r=>r.x+r.w>-50);crates=crates.filter(c=>c.x>-50);
   if(p.y>610)finish('СОРВАЛСЯ С КРЫШИ!','ДИСТАНЦИЯ: '+active.score+' М');
  },draw(){
   clearCanvas();text('CANABALT RUNNER',400,34,17,'#00f5ff');
   roofs.forEach(r=>{ctx.fillStyle='#1d223b';ctx.fillRect(r.x,r.y,r.w,600-r.y);ctx.fillStyle='#00f5ff';ctx.fillRect(r.x,r.y,r.w,6)});
   crates.forEach(c=>{ctx.fillStyle='#ff8b32';ctx.fillRect(c.x-13,c.y,26,26)});
   ctx.fillStyle='#ffe600';ctx.fillRect(p.x-11,p.y,22,36);
  },cleanup(){window.removeEventListener('keydown',jump);canvas.removeEventListener('pointerdown',jump)}}
 }
});
registerGame({
 id:'hexagon',num:'79',title:'SUPER HEXAGON',icon:'🌀',cat:'reaction',goalScore:200,
 factory(){
  let ang=0,walls=[],spawnT=0,rot=0,keys={},survive=0;
  function addWall(){
   let gap=Math.floor(Math.random()*6);
   walls.push({r:360,gap,c:['#ff2bd6','#00f5ff','#ffe600','#39ff14'][Math.floor(Math.random()*4)]});
  }
  addWall();
  function key(e){if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → / A D — ВРАЩЕНИЕ ВОКРУГ ЦЕНТРА • ПРОХОДИ В РАЗРЫВЫ СТЕН!',update(dt){
   survive+=dt;setScore(Math.floor(survive*15));
   rot+=dt*(0.7+Math.min(1.1,survive*0.02));
   if(keys.ArrowLeft||keys.KeyA)ang-=4.4*dt;
   if(keys.ArrowRight||keys.KeyD)ang+=4.4*dt;
   spawnT+=dt;if(spawnT>=Math.max(.85,1.45-survive*0.015)){spawnT=0;addWall()}
   let spd=145+Math.min(130,survive*2.5);
   for(let i=walls.length-1;i>=0;i--){
    let w=walls[i];w.r-=spd*dt;
    if(w.r<=62&&w.r>=44){
     let rel=((ang-rot)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
     let sector=Math.floor(rel/(Math.PI/3));
     if(sector!==w.gap){finish('СТОЛКНОВЕНИЕ СО СТЕНОЙ!','ВРЕМЯ: '+survive.toFixed(1)+' С • СЧЁТ: '+active.score);return}
    }
    if(w.r<36){walls.splice(i,1);tone(660,.04)}
   }
  },draw(){
   clearCanvas();text('SUPER HEXAGON',400,32,17,'#ff2bd6');
   ctx.save();ctx.translate(400,310);ctx.rotate(rot);
   walls.forEach(w=>{
    ctx.strokeStyle=w.c;ctx.lineWidth=10;
    for(let s=0;s<6;s++){
     if(s===w.gap)continue;
     let a1=s*Math.PI/3,a2=(s+1)*Math.PI/3;
     ctx.beginPath();ctx.moveTo(Math.cos(a1)*w.r,Math.sin(a1)*w.r);ctx.lineTo(Math.cos(a2)*w.r,Math.sin(a2)*w.r);ctx.stroke();
    }
   });
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();
   for(let s=0;s<=6;s++){let a=s*Math.PI/3;s?ctx.lineTo(Math.cos(a)*36,Math.sin(a)*36):ctx.moveTo(Math.cos(a)*36,Math.sin(a)*36)}
   ctx.stroke();ctx.restore();
   let px=400+Math.cos(ang)*54,py=310+Math.sin(ang)*54;
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.arc(px,py,8,0,Math.PI*2);ctx.fill();
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'vampiresurv',num:'80',title:'VAMPIRE SURVIVORS',icon:'🧛',cat:'arcade',goalScore:300,
 factory(){
  let p={x:400,y:300,hp:100,lvl:1,xp:0,nextXp:5},mobs=[],bolts=[],gems=[],spawnT=0,fireT=0,keys={};
  function key(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'WASD / СТРЕЛКИ — ДВИЖЕНИЕ • АВТО-АТАКА • СОБИРАЙ ЗЕЛЁНЫЕ КРИСТАЛЛЫ ОПЫТА!',update(dt){
   let dx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
   let dy=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
   if(dx||dy){let len=Math.hypot(dx,dy);p.x=Math.max(25,Math.min(775,p.x+(dx/len)*215*dt));p.y=Math.max(65,Math.min(575,p.y+(dy/len)*215*dt))}
   spawnT-=dt;if(spawnT<=0){
    let side=Math.floor(Math.random()*4);
    let mx=side===0?10:side===1?790:Math.random()*800,my=side===2?55:side===3?590:Math.random()*600;
    mobs.push({x:mx,y:my,hp:1+Math.floor(p.lvl/3),spd:65+Math.min(90,p.lvl*7)});
    spawnT=Math.max(.22,0.85-p.lvl*0.05);
   }
   fireT-=dt;if(fireT<=0&&mobs.length){
    let sorted=[...mobs].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
    let shotsCnt=Math.min(4,1+Math.floor(p.lvl/2));
    for(let k=0;k<shotsCnt;k++){
     let target=sorted[k%sorted.length],ang=Math.atan2(target.y-p.y,target.x-p.x);
     bolts.push({x:p.x,y:p.y,vx:Math.cos(ang)*460,vy:Math.sin(ang)*460,life:1.1});
    }
    fireT=Math.max(.25,0.65-p.lvl*0.03);tone(720,.03);
   }
   bolts.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt});bolts=bolts.filter(b=>b.life>0);
   for(let i=bolts.length-1;i>=0;i--){
    for(let j=mobs.length-1;j>=0;j--){
     if(Math.hypot(bolts[i].x-mobs[j].x,bolts[i].y-mobs[j].y)<20){
      bolts.splice(i,1);mobs[j].hp--;
      if(mobs[j].hp<=0){gems.push({x:mobs[j].x,y:mobs[j].y});burst(mobs[j].x,mobs[j].y,8,'#ff2bd6');mobs.splice(j,1);setScore(active.score+15);tone(520,.04)}
      break;
     }
    }
   }
   mobs.forEach(m=>{
    let ang=Math.atan2(p.y-m.y,p.x-m.x);m.x+=Math.cos(ang)*m.spd*dt;m.y+=Math.sin(ang)*m.spd*dt;
    if(Math.hypot(m.x-p.x,m.y-p.y)<22){p.hp-=28*dt;if(p.hp<=0)finish('ГЕРОЙ ПАЛ В БОЮ!','УРОВЕНЬ: '+p.lvl+' • СЧЁТ: '+active.score)}
   });
   for(let i=gems.length-1;i>=0;i--){
    let g=gems[i],d=Math.hypot(g.x-p.x,g.y-p.y);
    if(d<110){g.x+=(p.x-g.x)*dt*6;g.y+=(p.y-g.y)*dt*6}
    if(d<22){gems.splice(i,1);p.xp++;tone(840,.04);if(p.xp>=p.nextXp){p.xp=0;p.lvl++;p.nextXp=Math.floor(p.nextXp*1.4);p.hp=Math.min(100,p.hp+25);victoryJingle()}}
   }
  },draw(){
   clearCanvas();text(`VAMPIRE SURVIVORS • LVL ${p.lvl}`,400,32,16,'#ff2bd6');
   ctx.fillStyle='#222';ctx.fillRect(250,46,300,8);ctx.fillStyle='#39ff14';ctx.fillRect(250,46,300*(p.xp/p.nextXp),8);
   gems.forEach(g=>{ctx.fillStyle='#39ff14';ctx.fillRect(g.x-4,g.y-4,8,8)});
   mobs.forEach(m=>{ctx.fillStyle='#ff2bd6';ctx.fillRect(m.x-12,m.y-12,24,24)});
   bolts.forEach(b=>{ctx.fillStyle='#00f5ff';ctx.beginPath();ctx.arc(b.x,b.y,5,0,Math.PI*2);ctx.fill()});
   ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(p.x,p.y,15,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#ff2bd6';ctx.fillRect(p.x-20,p.y+20,40*(Math.max(0,p.hp)/100),5);
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'hex2048',num:'81',title:'2048 PRO 5×5',icon:'⬡',cat:'puzzle',goalScore:350,
 factory(){
  const N=5,S=92,OX=170,OY=82;let grid=Array.from({length:N},()=>Array(N).fill(0)),over=false;
  const cols={2:'#253d56',4:'#24566a',8:'#087f8c',16:'#147b68',32:'#477c28',64:'#9a8a20',128:'#bd7020',256:'#bd4b25',512:'#a82b56',1024:'#762c9e',2048:'#e0b82c',4096:'#39ff14'};
  function spawn(){let e=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!grid[y][x])e.push({x,y});if(!e.length)return;let p=e[Math.floor(Math.random()*e.length)];grid[p.y][p.x]=Math.random()<.85?2:4}
  function canMove(){for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(!grid[y][x])return true;if(x<N-1&&grid[y][x]===grid[y][x+1])return true;if(y<N-1&&grid[y][x]===grid[y+1][x])return true}return false}
  function move(dir){
   if(over)return;let ch=false,gain=0;
   for(let l=0;l<N;l++){
    let v=[];for(let i=0;i<N;i++){let x=dir==='L'?i:dir==='R'?N-1-i:l,y=dir==='U'?i:dir==='D'?N-1-i:l;v.push(grid[y][x])}
    let a=v.filter(Boolean),b=[];for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){b.push(a[i]*2);gain+=a[i]*2;i++}else b.push(a[i])}
    while(b.length<N)b.push(0);
    for(let i=0;i<N;i++){let x=dir==='L'?i:dir==='R'?N-1-i:l,y=dir==='U'?i:dir==='D'?N-1-i:l;if(grid[y][x]!==b[i])ch=true;grid[y][x]=b[i]}
   }
   if(ch){if(gain){setScore(active.score+gain);tone(680,.06)}else tone(360,.03);spawn();if(!canMove()){over=true;finish('ХОДОВ БОЛЬШЕ НЕТ!','СЧЁТ: '+active.score)}}
  }
  function key(e){const m={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D'}[e.code];if(m){e.preventDefault();move(m)}}
  spawn();spawn();spawn();window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — ОБЪЕДИНЯЙ ПЛИТКИ НА ПОЛЕ 5×5 ДО 4096!',update(){},draw(){
   clearCanvas();text('2048 PRO 5×5',400,38,18,'#00f5ff');
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let v=grid[y][x],px=OX+x*S,py=OY+y*S;
    ctx.fillStyle=v?(cols[v]||'#fff'):'#111c30';ctx.fillRect(px+3,py+3,S-6,S-6);
    ctx.strokeStyle=v?'#8dfaff':'#29415e';ctx.strokeRect(px+3,py+3,S-6,S-6);
    if(v)text(String(v),px+S/2,py+S/2+9,v>=1024?16:20,v>=2048?'#050510':'#fff');
   }
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'towerdef',num:'82',title:'TOWER DEFENSE',icon:'🏰',cat:'board',goalScore:300,
 factory(){
  const path=[{x:0,y:160},{x:640,y:160},{x:640,y:320},{x:160,y:320},{x:160,y:480},{x:800,y:480}];
  const spots=[{x:240,y:240},{x:400,y:240},{x:550,y:240},{x:260,y:400},{x:420,y:400},{x:580,y:400}].map(s=>({...s,built:false,cool:0}));
  let gold=120,hp=10,mobs=[],beams=[],spawnT=0,wave=1,spawned=0;
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   let sp=spots.find(s=>!s.built&&Math.hypot(mx-s.x,my-s.y)<34);
   if(sp&&gold>=50){sp.built=true;gold-=50;tone(780,.08)}
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО КРУЖКАМ-СЛОТАМ, ЧТОБЫ ПОСТРОИТЬ ТУРЕЛЬ (ЦЕНА: 50 💰)',update(dt){
   spawnT-=dt;if(spawnT<=0&&spawned<6+wave*3){
    mobs.push({x:0,y:160,wp:1,hp:2+wave,maxHp:2+wave,spd:75+wave*8});spawned++;spawnT=0.95;
   }
   if(spawned>=6+wave*3&&!mobs.length){wave++;spawned=0;gold+=40;victoryJingle()}
   beams.forEach(b=>b.t-=dt);beams=beams.filter(b=>b.t>0);
   spots.forEach(s=>{
    if(!s.built)return;s.cool=Math.max(0,s.cool-dt);
    if(s.cool<=0){
     let target=mobs.find(m=>Math.hypot(m.x-s.x,m.y-s.y)<165);
     if(target){target.hp--;s.cool=0.55;beams.push({x1:s.x,y1:s.y,x2:target.x,y2:target.y,t:.12});tone(640,.03)}
    }
   });
   for(let i=mobs.length-1;i>=0;i--){
    let m=mobs[i];if(m.hp<=0){gold+=15;setScore(active.score+25);burst(m.x,m.y,10,'#39ff14');mobs.splice(i,1);continue}
    let wp=path[m.wp],dx=wp.x-m.x,dy=wp.y-m.y,d=Math.hypot(dx,dy);
    if(d<6){m.wp++;if(m.wp>=path.length){mobs.splice(i,1);hp--;shakeLeft=.2;tone(140,.2,'sawtooth');if(hp<=0)finish('БАЗА РАЗРУШЕНА!','ВОЛНА: '+wave+' • СЧЁТ: '+active.score)}}
    else{m.x+=(dx/d)*m.spd*dt;m.y+=(dy/d)*m.spd*dt}
   }
  },draw(){
   clearCanvas();text(`TOWER DEFENSE • WAVE ${wave}`,400,32,16,'#ffe600');
   text(`GOLD: ${gold} 💰   BASE HP: ${hp}`,400,64,11,'#39ff14');
   ctx.strokeStyle='#2a304d';ctx.lineWidth=36;ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
   spots.forEach(s=>{
    ctx.fillStyle=s.built?'#00f5ff':'#161933';ctx.beginPath();ctx.arc(s.x,s.y,22,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=s.built?'#fff':'#ffe600';ctx.lineWidth=2;ctx.stroke();
    if(!s.built)text('50',s.x,s.y+5,10,'#ffe600');
   });
   mobs.forEach(m=>{ctx.fillStyle='#ff2bd6';ctx.fillRect(m.x-12,m.y-12,24,24)});
   beams.forEach(b=>{ctx.strokeStyle='#00f5ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x1,b.y1);ctx.lineTo(b.x2,b.y2);ctx.stroke()});
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'ghosthunt',num:'83',title:'GHOST HUNTER',icon:'🔦',cat:'arcade',goalScore:250,
 factory(){
  let beam={x:400,y:300},ghosts=[],timeLeft=40;
  for(let i=0;i<5;i++)ghosts.push({x:120+Math.random()*560,y:120+Math.random()*400,vx:(Math.random()<.5?-1:1)*120,vy:(Math.random()<.5?-1:1)*100,hp:100});
  function move(e){let r=canvas.getBoundingClientRect();beam.x=(e.clientX-r.left)*800/r.width;beam.y=(e.clientY-r.top)*600/r.height}
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',move);
  return{hint:'СВЕТИ ФОНАРИКОМ (МЫШЬЮ) НА ПРИЗРАКОВ В ТЕМНОТЕ, ЧТОБЫ ИХ ИЗГНАТЬ (40 СЕК)',update(dt){
   timeLeft-=dt;if(timeLeft<=0){finish('ВРЕМЯ ВЫШЛО!','ПОЙМАНО ПРИЗРАКОВ: '+Math.floor(active.score/50));return}
   ghosts.forEach(g=>{
    g.x+=g.vx*dt;g.y+=g.vy*dt;
    if(g.x<50||g.x>750)g.vx*=-1;if(g.y<90||g.y>550)g.vy*=-1;
    if(Math.hypot(g.x-beam.x,g.y-beam.y)<72){
     g.hp-=135*dt;
     if(g.hp<=0){burst(g.x,g.y,18,'#00f5ff');setScore(active.score+50);tone(840,.08);g.x=80+Math.random()*640;g.y=100+Math.random()*440;g.hp=100}
    }
   });
  },draw(){
   clearCanvas();
   ctx.fillStyle='#ffe60026';ctx.beginPath();ctx.arc(beam.x,beam.y,75,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#ffe600';ctx.lineWidth=2;ctx.stroke();
   ghosts.forEach(g=>{
    let dist=Math.hypot(g.x-beam.x,g.y-beam.y);
    if(dist<95){
     ctx.globalAlpha=Math.max(0.15,1-dist/95);
     ctx.fillStyle='#00f5ff';ctx.beginPath();ctx.arc(g.x,g.y,18,0,Math.PI*2);ctx.fill();
     ctx.fillStyle='#050510';ctx.fillRect(g.x-7,g.y-5,4,4);ctx.fillRect(g.x+3,g.y-5,4,4);
     ctx.globalAlpha=1;
    }
   });
   text('GHOST HUNTER • TIME: '+Math.ceil(timeLeft)+'s',400,34,16,'#ffe600');
  },cleanup(){canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerdown',move)}}
 }
});
registerGame({
 id:'gravity360',num:'84',title:'GRAVITY ORBIT',icon:'🌌',cat:'arcade',goalScore:250,
 factory(){
  let ship={x:400,y:130,vx:150,vy:0,a:0},rocks=[],shots=[],cool=0,keys={},spawnT=0;
  function spawnRock(){let a=Math.random()*Math.PI*2;rocks.push({x:400+Math.cos(a)*340,y:300+Math.sin(a)*340,vx:-Math.sin(a)*95,vy:Math.cos(a)*95,r:24})}
  for(let i=0;i<4;i++)spawnRock();
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — ПОВОРОТ • ↑ — ДВИГАТЕЛЬ • ПРОБЕЛ — ЛАЗЕР • НЕ УПАДИ В ЧЁРНУЮ ДЫРУ!',update(dt){
   if(keys.ArrowLeft||keys.KeyA)ship.a-=4*dt;
   if(keys.ArrowRight||keys.KeyD)ship.a+=4*dt;
   if(keys.ArrowUp||keys.KeyW){ship.vx+=Math.cos(ship.a)*280*dt;ship.vy+=Math.sin(ship.a)*280*dt}
   let dx=400-ship.x,dy=300-ship.y,d=Math.hypot(dx,dy);
   if(d<36)finish('ЗАТЯНУЛО В ЧЁРНУЮ ДЫРУ!','СЧЁТ: '+active.score);
   ship.vx+=(dx/d)*95*dt;ship.vy+=(dy/d)*95*dt;
   ship.x=(ship.x+ship.vx*dt+800)%800;ship.y=(ship.y+ship.vy*dt+600)%600;
   cool-=dt;if(keys.Space&&cool<=0){shots.push({x:ship.x+Math.cos(ship.a)*16,y:ship.y+Math.sin(ship.a)*16,vx:Math.cos(ship.a)*480,vy:Math.sin(ship.a)*480,life:1});cool=.28;tone(780,.04)}
   shots.forEach(s=>{s.x=(s.x+s.vx*dt+800)%800;s.y=(s.y+s.vy*dt+600)%600;s.life-=dt});shots=shots.filter(s=>s.life>0);
   spawnT+=dt;if(spawnT>3.2){spawnT=0;spawnRock()}
   rocks.forEach(r=>{r.x=(r.x+r.vx*dt+800)%800;r.y=(r.y+r.vy*dt+600)%600});
   for(let i=shots.length-1;i>=0;i--){for(let j=rocks.length-1;j>=0;j--){if(Math.hypot(shots[i].x-rocks[j].x,shots[i].y-rocks[j].y)<rocks[j].r){burst(rocks[j].x,rocks[j].y,12,'#ffe600');shots.splice(i,1);rocks.splice(j,1);setScore(active.score+40);tone(520,.06);break}}}
   if(rocks.some(r=>Math.hypot(r.x-ship.x,r.y-ship.y)<r.r+10))finish('СТОЛКНОВЕНИЕ НА ОРБИТЕ!','СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('GRAVITY ORBIT',400,32,17,'#00f5ff');
   ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(400,300,30,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#050510';ctx.beginPath();ctx.arc(400,300,20,0,Math.PI*2);ctx.fill();
   rocks.forEach(r=>{ctx.strokeStyle='#ffe600';ctx.lineWidth=2;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.stroke()});
   ctx.save();ctx.translate(ship.x,ship.y);ctx.rotate(ship.a);ctx.strokeStyle='#39ff14';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-11,-10);ctx.lineTo(-11,10);ctx.closePath();ctx.stroke();ctx.restore();
   shots.forEach(s=>{ctx.fillStyle='#00f5ff';ctx.fillRect(s.x-2,s.y-2,4,4)});
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'snakebattle',num:'85',title:'SNAKE BATTLE',icon:'🐉',cat:'arcade',goalScore:250,
 factory(){
  const W=25,H=18,S=28,ox=50,oy=48;
  let p=[{x:6,y:9},{x:5,y:9},{x:4,y:9}],bot=[{x:18,y:9},{x:19,y:9},{x:20,y:9}];
  let pDir={x:1,y:0},pNext={x:1,y:0},bDir={x:-1,y:0},food={x:12,y:5},t=0;
  function spawnFood(){do{food={x:Math.floor(Math.random()*W),y:Math.floor(Math.random()*H)}}while([...p,...bot].some(s=>s.x===food.x&&s.y===food.y))}
  spawnFood();
function key(e){const d={ArrowUp:{x:0,y:-1},KeyW:{x:0,y:-1},ArrowDown:{x:0,y:1},KeyS:{x:0,y:1},ArrowLeft:{x:-1,y:0},KeyA:{x:-1,y:0},ArrowRight:{x:1,y:0},KeyD:{x:1,y:0}}[e.code];if(d){e.preventDefault();if(d.x!==-pDir.x||d.y!==-pDir.y)pNext=d}}
  window.addEventListener('keydown',key);
  function occupied(x,y){return x<0||x>=W||y<0||y>=H||[...p,...bot].some(s=>s.x===x&&s.y===y)}
  return{hint:'СТРЕЛКИ / WASD — ОБГОНИ КРАСНОГО ПИТОНА И НЕ ВРЕЗАЙСЯ В НЕГО!',update(dt){
   t+=dt;if(t<.11)return;t=0;pDir=pNext;
   let ph={x:p[0].x+pDir.x,y:p[0].y+pDir.y};
   if(occupied(ph.x,ph.y)){finish('ЗМЕЙКА РАЗБИЛАСЬ!','СЧЁТ: '+active.score);return}
   p.unshift(ph);if(ph.x===food.x&&ph.y===food.y){setScore(active.score+30);tone(760,.06);spawnFood()}else p.pop();
   let opts=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}].filter(d=>(d.x!==-bDir.x||d.y!==-bDir.y)&&!occupied(bot[0].x+d.x,bot[0].y+d.y));
   if(opts.length){
    opts.sort((a,b)=>(Math.abs(bot[0].x+a.x-food.x)+Math.abs(bot[0].y+a.y-food.y))-(Math.abs(bot[0].x+b.x-food.x)+Math.abs(bot[0].y+b.y-food.y)));
    bDir=opts[0];let bh={x:bot[0].x+bDir.x,y:bot[0].y+bDir.y};
    bot.unshift(bh);if(bh.x===food.x&&bh.y===food.y)spawnFood();else bot.pop();
   }else{
    setScore(active.score+150);victoryJingle();bot=[{x:18,y:9},{x:19,y:9},{x:20,y:9}];bDir={x:-1,y:0};
   }
  },draw(){
   clearCanvas();text('SNAKE BATTLE (VS AI)',400,28,16,'#39ff14');
   ctx.strokeStyle='#29354d';ctx.strokeRect(ox,oy,W*S,H*S);
   ctx.fillStyle='#ffe600';ctx.fillRect(ox+food.x*S+5,oy+food.y*S+5,S-10,S-10);
   p.forEach((s,i)=>{ctx.fillStyle=i?'#00b978':'#39ff14';ctx.fillRect(ox+s.x*S+2,oy+s.y*S+2,S-4,S-4)});
   bot.forEach((s,i)=>{ctx.fillStyle=i?'#a82052':'#ff2bd6';ctx.fillRect(ox+s.x*S+2,oy+s.y*S+2,S-4,S-4)});
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});
registerGame({
 id:'fruitcatch',num:'91',title:'FRUIT CATCH',icon:'🧺',cat:'reaction',goalScore:250,
 factory(){
  const fruits=['🍎','🍌','🍒','🍓','🍍'];
  let basket={x:400,y:535,w:115},items=[],spawnT=0,lives=3,bonusT=0,keys={};
  function move(e){let r=canvas.getBoundingClientRect();basket.x=Math.max(65,Math.min(735,(e.clientX-r.left)*800/r.width))}
  function key(e){if(['ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  canvas.addEventListener('pointermove',move);window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'МЫШЬ ИЛИ ← → — КОРЗИНА • ЛОВИ ФРУКТЫ И ЗВЁЗДЫ (×2), ИЗБЕГАЙ КАКТУСОВ!',update(dt){
   if(keys.ArrowLeft||keys.KeyA)basket.x=Math.max(65,basket.x-460*dt);
   if(keys.ArrowRight||keys.KeyD)basket.x=Math.min(735,basket.x+460*dt);
   if(bonusT>0)bonusT=Math.max(0,bonusT-dt);
   spawnT-=dt;if(spawnT<=0){
    let rnd=Math.random(),type=rnd<.2?'bad':rnd<.32?'star':'fruit';
    items.push({x:70+Math.random()*660,y:40,vy:220+Math.min(260,active.score*.35),type,ic:type==='bad'?'🌵':type==='star'?'⭐':fruits[Math.floor(Math.random()*fruits.length)]});
    spawnT=Math.max(.28,.8-active.score/2600);
   }
   for(let i=items.length-1;i>=0;i--){
    let it=items[i];it.y+=it.vy*dt;
    if(Math.abs(it.x-basket.x)<basket.w/2+14&&Math.abs(it.y-basket.y)<24){
     items.splice(i,1);
     if(it.type==='bad'){lives--;shakeLeft=.2;tone(130,.2,'sawtooth');if(lives<=0)finish('КОРЗИНА РАЗБИТА!','СЧЁТ: '+active.score)}
     else if(it.type==='star'){bonusT=6;setScore(active.score+40);victoryJingle()}
     else{setScore(active.score+(bonusT>0?30:15));tone(740,.05)}
     continue;
    }
    if(it.y>610){items.splice(i,1);if(it.type==='fruit'){lives--;tone(180,.12);if(lives<=0)finish('ФРУКТЫ УПАЛИ!','СЧЁТ: '+active.score)}}
   }
  },draw(){
   clearCanvas();text('FRUIT CATCH',400,34,17,'#ffe600');
   text(`LIVES: ${'♥ '.repeat(Math.max(0,lives))}${bonusT>0?'   ★ ×2 BONUS!':''}`,400,64,11,bonusT>0?'#39ff14':'#ff2bd6');
   ctx.fillStyle='#c9843b';ctx.fillRect(basket.x-basket.w/2,basket.y,basket.w,22);
   items.forEach(it=>text(it.ic,it.x,it.y+10,26,'#fff'));
  },cleanup(){canvas.removeEventListener('pointermove',move);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'balloonpop',num:'92',title:'BALLOON POP',icon:'🎈',cat:'reaction',goalScore:250,
 factory(){
  const cols=['#ff2bd6','#00f5ff','#ffe600','#39ff14','#ff8b32'];
  let balloons=[],spawnT=0,escaped=0;
  function popAt(mx,my){
   for(let i=balloons.length-1;i>=0;i--){
    let b=balloons[i];if(Math.hypot(mx-b.x,my-b.y)<b.r+10){
     burst(b.x,b.y,14,b.c);setScore(active.score+(b.gold?60:20));tone(820,.05);balloons.splice(i,1);return;
    }
   }
  }
  function down(e){let r=canvas.getBoundingClientRect();popAt((e.clientX-r.left)*800/r.width,(e.clientY-r.top)*600/r.height)}
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО ВЗЛЕТАЮЩИМ ШАРАМ • ЗОЛОТОЙ +60 • НЕ УПУСТИ 5 ШАРОВ!',update(dt){
   spawnT-=dt;if(spawnT<=0){
    let gold=Math.random()<.18;
    balloons.push({x:90+Math.random()*620,y:620,vy:(gold?220:130)+Math.min(200,active.score*.18),r:gold?20:26,c:gold?'#ffe600':cols[Math.floor(Math.random()*cols.length)],gold,wob:Math.random()*6});
    spawnT=Math.max(.32,.95-active.score/2500);
   }
   for(let i=balloons.length-1;i>=0;i--){
    let b=balloons[i];b.wob+=dt*4;b.x+=Math.sin(b.wob)*45*dt;b.y-=b.vy*dt;
    if(b.y<-30){balloons.splice(i,1);escaped++;tone(160,.12);if(escaped>=5)finish('ШАРЫ УЛЕТЕЛИ!','СЧЁТ: '+active.score)}
   }
  },draw(){
   clearCanvas();text('BALLOON POP',400,34,17,'#ff2bd6');
   text(`УЛЕТЕЛО: ${escaped}/5`,400,66,11,'#00f5ff');
   balloons.forEach(b=>{
    ctx.strokeStyle='#ffffff66';ctx.beginPath();ctx.moveTo(b.x,b.y+b.r);ctx.lineTo(b.x,b.y+b.r+24);ctx.stroke();
    ctx.fillStyle=b.c;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();
   });
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'mazeescape',num:'93',title:'MAZE ESCAPE',icon:'🧭',cat:'puzzle',goalScore:250,
 factory(){
  const W=15,H=11,S=44,ox=70,oy=80;let grid=[],p={x:1,y:1},timeLeft=35,floor=1;
  function genMaze(){
   grid=Array.from({length:H},()=>Array(W).fill(1));
   function carve(x,y){
    grid[y][x]=0;
    let dirs=[[2,0],[-2,0],[0,2],[0,-2]].sort(()=>Math.random()-.5);
    for(let[dx,dy] of dirs){
     let nx=x+dx,ny=y+dy;
     if(nx>0&&nx<W-1&&ny>0&&ny<H-1&&grid[ny][nx]===1){grid[y+dy/2][x+dx/2]=0;carve(nx,ny)}
    }
   }
   carve(1,1);p={x:1,y:1};
  }
  genMaze();
  function key(e){
   const m={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];
   if(!m)return;e.preventDefault();
   let nx=p.x+m[0],ny=p.y+m[1];
   if(grid[ny]?.[nx]===0){
    p.x=nx;p.y=ny;tone(460,.03);
    if(p.x===W-2&&p.y===H-2){
     setScore(active.score+150);floor++;timeLeft=Math.min(45,timeLeft+12);victoryJingle();genMaze();
    }
   }
  }
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — НАЙДИ ВЫХОД ИЗ ЛАБИРИНТА НА ВРЕМЯ!',update(dt){
   timeLeft-=dt;if(timeLeft<=0)finish('ВРЕМЯ ВЫШЛО!','ЭТАЖЕЙ ПРОЙДЕНО: '+(floor-1)+' • СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text(`MAZE ESCAPE • ЭТАЖ ${floor}`,400,34,16,'#00f5ff');
   text('TIME: '+Math.ceil(timeLeft)+'s',400,64,12,timeLeft<8?'#ff2bd6':'#ffe600');
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    ctx.fillStyle=grid[y][x]?'#24194d':'#0c1021';ctx.fillRect(ox+x*S,oy+y*S,S-1,S-1);
   }
   ctx.fillStyle='#ffe600';ctx.fillRect(ox+(W-2)*S+8,oy+(H-2)*S+8,S-16,S-16);
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.arc(ox+p.x*S+S/2,oy+p.y*S+S/2,14,0,Math.PI*2);ctx.fill();
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});
registerGame({
 id:'piano2',num:'94',title:'RHYTHM PIANO 2',icon:'🎶',cat:'reaction',goalScore:300,
 factory(){
  const W=88,ox=180,notes=[261,329,392,493,587],cols=['#00f5ff','#39ff14','#ffe600','#ff8b32','#ff2bd6'];
  let tiles=[],lives=3;
  for(let i=0;i<5;i++)tiles.push({col:Math.floor(Math.random()*5),y:360-i*125,h:115,hit:false});
  function tap(c){
   let target=tiles.filter(t=>!t.hit&&t.y+t.h>110).sort((a,b)=>b.y-a.y)[0];
   if(target&&target.col===c){target.hit=true;setScore(active.score+20);tone(notes[c],.1,'triangle')}
   else{lives--;shakeLeft=.18;tone(140,.18,'sawtooth');if(lives<=0)finish('СБИЛСЯ С МЕЛОДИИ!','СЧЁТ: '+active.score)}
  }
  function key(e){
   const map={Digit1:0,KeyA:0,Digit2:1,KeyS:1,Digit3:2,KeyD:2,Digit4:3,KeyF:3,Digit5:4,KeyG:4};
   if(map[e.code]!==undefined){e.preventDefault();tap(map[e.code])}
  }
  function down(e){let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,c=Math.floor((mx-ox)/W);if(c>=0&&c<5)tap(c)}
  window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',down);
  return{hint:'КЛАВИШИ 1–5 / A S D F G ИЛИ КЛИК • 5 ДОРОЖЕК УСКОРЕННОГО ТЕМПА!',update(dt){
   let spd=290+Math.min(280,active.score*0.35);
   tiles.forEach(t=>t.y+=spd*dt);
   let topY=Math.min(...tiles.map(t=>t.y));
   if(topY>-10)tiles.push({col:Math.floor(Math.random()*5),y:topY-125,h:115,hit:false});
   for(let i=tiles.length-1;i>=0;i--){
    if(tiles[i].y>580){
     if(!tiles[i].hit){lives--;shakeLeft=.18;tone(140,.18,'sawtooth');if(lives<=0){finish('НОТА ПРОПУЩЕНА!','СЧЁТ: '+active.score);return}}
     tiles.splice(i,1);
    }
   }
  },draw(){
   clearCanvas();text('RHYTHM PIANO 2 (5 KEYS)',400,32,16,'#ffe600');text('LIVES: '+'♥ '.repeat(Math.max(0,lives)),400,62,11,'#ff2bd6');
   for(let c=0;c<5;c++){ctx.strokeStyle='#ffffff22';ctx.strokeRect(ox+c*W,75,W,505);text(String(c+1),ox+c*W+44,565,12,'#888')}
   tiles.forEach(t=>{ctx.fillStyle=t.hit?'#182438':cols[t.col];ctx.fillRect(ox+t.col*W+4,t.y,W-8,t.h)});
  },cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'bossrush',num:'95',title:'BOSS RUSH',icon:'👹',cat:'arcade',goalScore:350,
 factory(){
  const bosses=[
   {name:'CYBER EYE',hp:22,c:'#00f5ff',spd:160},
   {name:'MECHA SKULL',hp:30,c:'#ffe600',spd:210},
   {name:'VOID CORE',hp:38,c:'#ff8b32',spd:250},
   {name:'OMEGA OVERLORD',hp:48,c:'#ff2bd6',spd:290}
  ];
  let idx=0,boss={...bosses[0],maxHp:bosses[0].hp,x:400,y:125,dir:1,t:0};
  let p={x:400,y:535,hp:5},shots=[],eShots=[],cool=0,keys={};
  function key(e){if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → / A D — МАНЁВРЫ • ПРОБЕЛ — ПЛАЗМА • ПОБЕДИ 4 БОССОВ ПОДРЯД!',update(dt){
   if(keys.ArrowLeft||keys.KeyA)p.x=Math.max(35,p.x-380*dt);
   if(keys.ArrowRight||keys.KeyD)p.x=Math.min(765,p.x+380*dt);
   cool-=dt;if(keys.Space&&cool<=0){shots.push({x:p.x-10,y:p.y-16},{x:p.x+10,y:p.y-16});cool=.18;tone(840,.03)}
   shots.forEach(s=>s.y-=620*dt);shots=shots.filter(s=>s.y>-10);
   boss.x+=boss.dir*boss.spd*dt;if(boss.x<120||boss.x>680)boss.dir*=-1;
   boss.t-=dt;if(boss.t<=0){
    let spread=idx+2;
    for(let k=0;k<spread;k++){let vx=(k-(spread-1)/2)*110;eShots.push({x:boss.x,y:boss.y+32,vx,vy:270+idx*35})}
    boss.t=Math.max(.38,0.85-idx*0.12);
   }
   eShots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt});eShots=eShots.filter(s=>s.y<615);
   for(let i=shots.length-1;i>=0;i--){
    if(Math.abs(shots[i].x-boss.x)<68&&Math.abs(shots[i].y-boss.y)<32){
     shots.splice(i,1);boss.hp--;setScore(active.score+15);tone(500,.03);
     if(boss.hp<=0){
      burst(boss.x,boss.y,35,boss.c);setScore(active.score+250);idx++;
      if(idx>=bosses.length){finish('ПОБЕДА В BOSS RUSH!','ВСЕ 4 БОССА ПОВЕРЖЕНЫ • СЧЁТ: '+active.score);return}
      boss={...bosses[idx],maxHp:bosses[idx].hp,x:400,y:125,dir:1,t:.5};victoryJingle();
     }
    }
   }
   for(let i=eShots.length-1;i>=0;i--){
    if(Math.hypot(eShots[i].x-p.x,eShots[i].y-p.y)<18){
     eShots.splice(i,1);p.hp--;shakeLeft=.2;tone(140,.2,'sawtooth');
     if(p.hp<=0)finish('БОСС ПОБЕДИЛ!','БОСС '+(idx+1)+'/4 • СЧЁТ: '+active.score);
    }
   }
  },draw(){
   clearCanvas();text(`BOSS ${idx+1}/4: ${boss.name}`,400,30,15,boss.c);
   ctx.fillStyle='#222';ctx.fillRect(200,45,400,12);ctx.fillStyle=boss.c;ctx.fillRect(200,45,400*(boss.hp/boss.maxHp),12);
   ctx.fillStyle=boss.c;ctx.fillRect(boss.x-68,boss.y-30,136,60);
   ctx.fillStyle='#050510';ctx.fillRect(boss.x-35,boss.y-10,20,20);ctx.fillRect(boss.x+15,boss.y-10,20,20);
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.moveTo(p.x,p.y-20);ctx.lineTo(p.x-20,p.y+14);ctx.lineTo(p.x+20,p.y+14);ctx.closePath();ctx.fill();
   shots.forEach(s=>{ctx.fillStyle='#00f5ff';ctx.fillRect(s.x-2,s.y,4,14)});
   eShots.forEach(s=>{ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(s.x,s.y,6,0,Math.PI*2);ctx.fill()});
   text('SHIELD: '+'♥ '.repeat(Math.max(0,p.hp)),400,585,11,'#39ff14');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'neongolf2',num:'96',title:'NEON GOLF 2',icon:'🏌️',cat:'sport',goalScore:250,
 factory(){
  let ball={x:160,y:300,vx:0,vy:0,r:10},hole={x:640,y:300,r:18},slider={x:400,y:150,w:22,h:130,dir:1};
  let drag=null,cur=null,strokes=0,lvl=1;
  function pos(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*600/r.height}}
  function down(e){if(Math.hypot(ball.vx,ball.vy)<10){drag=pos(e);cur=drag}}
  function move(e){if(drag)cur=pos(e)}
  function up(){
   if(!drag||!cur)return;let dx=drag.x-cur.x,dy=drag.y-cur.y;drag=null;cur=null;
   if(Math.hypot(dx,dy)<12)return;
   ball.vx=Math.max(-680,Math.min(680,dx*3.6));ball.vy=Math.max(-680,Math.min(680,dy*3.6));
   strokes++;tone(580,.05);
  }
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
  return{hint:'ПОТЯНИ МЫШЬЮ ОТ МЯЧА • ОБОЙДИ ПОДВИЖНЫЙ ЛАЗЕРНЫЙ БАРЬЕР!',update(dt){
   slider.y+=slider.dir*(130+lvl*20)*dt;if(slider.y<80||slider.y+slider.h>540)slider.dir*=-1;
   ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vx*=0.985;ball.vy*=0.985;
   if(Math.hypot(ball.vx,ball.vy)<8){ball.vx=0;ball.vy=0}
   if(ball.x<110||ball.x>690){ball.vx*=-0.85;ball.x=Math.max(110,Math.min(690,ball.x))}
   if(ball.y<80||ball.y>540){ball.vy*=-0.85;ball.y=Math.max(80,Math.min(540,ball.y))}
   if(ball.x+ball.r>slider.x&&ball.x-ball.r<slider.x+slider.w&&ball.y+ball.r>slider.y&&ball.y-ball.r<slider.y+slider.h){
    ball.vx*=-0.9;ball.x=ball.vx>0?slider.x+slider.w+ball.r:slider.x-ball.r;tone(320,.04);
   }
   if(Math.hypot(ball.x-hole.x,ball.y-hole.y)<hole.r&&Math.hypot(ball.vx,ball.vy)<340){
    setScore(active.score+Math.max(120,380-strokes*45));lvl++;victoryJingle();
    strokes=0;ball={x:160,y:130+Math.random()*360,vx:0,vy:0,r:10};hole={x:640,y:130+Math.random()*360,r:18};
   }
  },draw(){
   clearCanvas();ctx.fillStyle='#141836';ctx.fillRect(100,70,600,480);
   ctx.strokeStyle='#00f5ff';ctx.lineWidth=4;ctx.strokeRect(100,70,600,480);
   ctx.fillStyle='#ff2bd6';ctx.fillRect(slider.x,slider.y,slider.w,slider.h);
   ctx.fillStyle='#050510';ctx.beginPath();ctx.arc(hole.x,hole.y,hole.r,0,Math.PI*2);ctx.fill();
   if(drag&&cur){ctx.strokeStyle='#ffe600';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(ball.x+(drag.x-cur.x),ball.y+(drag.y-cur.y));ctx.stroke()}
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();
   text(`NEON GOLF 2 • HOLE ${lvl}   УДАРОВ: ${strokes}`,400,36,15,'#00f5ff');
  },cleanup(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)}}
 }
});

registerGame({
 id:'spacemining',num:'97',title:'SPACE MINING',icon:'🪐',cat:'arcade',goalScore:300,
 factory(){
  let ang=0,dir=1,state='swing',len=45,grabbed=null,items=[],timeLeft=45,stage=1;
  function spawnItems(){
   items=[];
   for(let i=0;i<6;i++)items.push({x:130+Math.random()*540,y:210+Math.random()*320,r:16,val:80,spd:340,gold:true});
   for(let i=0;i<4;i++)items.push({x:130+Math.random()*540,y:220+Math.random()*310,r:26,val:20,spd:145,gold:false});
  }
  spawnItems();
  function launch(e){
   if(e&&e.type==='keydown'&&e.code!=='Space'&&e.code!=='ArrowDown')return;
   if(e&&e.type==='keydown')e.preventDefault();
   if(state==='swing'){state='shoot';tone(520,.05)}
  }
  window.addEventListener('keydown',launch);canvas.addEventListener('pointerdown',launch);
  return{hint:'ПРОБЕЛ / ↓ / КЛИК — ВЫПУСТИТЬ ЗАХВАТ • ДОБЫВАЙ ЗОЛОТЫЕ КРИСТАЛЛЫ (45 СЕК)',update(dt){
   timeLeft-=dt;if(timeLeft<=0){finish('СМЕНА ОКОНЧЕНА!','ДОБЫТО КРЕДИТОВ: '+active.score);return}
   if(state==='swing'){ang+=dir*1.45*dt;if(ang>1.15||ang<-1.15)dir*=-1}
   else if(state==='shoot'){
    len+=460*dt;let hx=400+Math.sin(ang)*len,hy=105+Math.cos(ang)*len;
    let hit=items.find(it=>Math.hypot(hx-it.x,hy-it.y)<it.r+8);
    if(hit){grabbed=hit;items=items.filter(it=>it!==hit);state='pull';tone(hit.gold?780:240,.07)}
    else if(hx<30||hx>770||hy>575)state='pull';
   }else if(state==='pull'){
    let spd=grabbed?grabbed.spd:520;len-=spd*dt;
    if(len<=45){
     len=45;state='swing';
     if(grabbed){setScore(active.score+grabbed.val);if(grabbed.gold)tone(880,.08);grabbed=null}
     if(!items.some(it=>it.gold)){stage++;timeLeft=Math.min(55,timeLeft+12);victoryJingle();spawnItems()}
    }
   }
  },draw(){
   clearCanvas();text(`SPACE MINING • STAGE ${stage}`,400,32,16,'#ffe600');
   text('TIME: '+Math.ceil(timeLeft)+'s',400,62,12,timeLeft<10?'#ff2bd6':'#00f5ff');
   ctx.fillStyle='#00f5ff';ctx.fillRect(370,80,60,26);
   let hx=400+Math.sin(ang)*len,hy=105+Math.cos(ang)*len;
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(400,105);ctx.lineTo(hx,hy);ctx.stroke();
   items.forEach(it=>{ctx.fillStyle=it.gold?'#ffe600':'#59627a';ctx.beginPath();ctx.arc(it.x,it.y,it.r,0,Math.PI*2);ctx.fill()});
   if(grabbed){ctx.fillStyle=grabbed.gold?'#ffe600':'#59627a';ctx.beginPath();ctx.arc(hx,hy,grabbed.r,0,Math.PI*2);ctx.fill()}
   ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(hx,hy,7,0,Math.PI*2);ctx.fill();
  },cleanup(){window.removeEventListener('keydown',launch);canvas.removeEventListener('pointerdown',launch)}}
 }
});
registerGame({
 id:'castlesiege',num:'98',title:'CASTLE SIEGE',icon:'🏹',cat:'arcade',goalScore:300,
 factory(){
  let blocks=[],shot=null,power=0,charging=false,ammo=7,stage=1;
  function buildCastle(){
   ammo=7;blocks=[];
   for(let r=0;r<4;r++)for(let c=0;c<3;c++)blocks.push({x:560+c*48,y:475-r*45,w:42,h:42,hp:r===3?1:2});
  }
  buildCastle();
  function start(e){if(e&&e.type==='keydown'&&e.code!=='Space')return;if(e&&e.type==='keydown')e.preventDefault();if(!shot&&ammo>0)charging=true}
  function fire(e){
   if(e&&e.type==='keyup'&&e.code!=='Space')return;
   if(!charging||shot)return;charging=false;ammo--;
   shot={x:135,y:455,vx:320+power*520,vy:-(360+power*420),r:11};power=0;tone(420,.08);
  }
  window.addEventListener('keydown',start);window.addEventListener('keyup',fire);
  canvas.addEventListener('pointerdown',start);window.addEventListener('pointerup',fire);
  return{hint:'ЗАЖМИ ПРОБЕЛ ИЛИ МЫШЬ ДЛЯ ВЫБОРА СИЛЫ ВЫСТРЕЛА И ОТПУСТИ • РАЗРУШЬ ЗАМОК!',update(dt){
   if(charging)power=Math.min(1,power+dt*1.1);
   if(shot){
    shot.vy+=760*dt;shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;
    for(let i=blocks.length-1;i>=0;i--){
     let b=blocks[i];
     if(shot.x+shot.r>b.x&&shot.x-shot.r<b.x+b.w&&shot.y+shot.r>b.y&&shot.y-shot.r<b.y+b.h){
      b.hp--;shot.vx*=0.45;shot.vy*=-0.4;tone(260,.07,'sawtooth');
      if(b.hp<=0){burst(b.x+21,b.y+21,14,'#ff8b32');blocks.splice(i,1);setScore(active.score+40)}
      break;
     }
    }
    if(shot.y>520||shot.x>820){
     shot=null;
     if(!blocks.length){setScore(active.score+ammo*30);stage++;victoryJingle();buildCastle()}
     else if(ammo===0)finish('СНАРЯДЫ ЗАКОНЧИЛИСЬ!','ЭТАП: '+stage+' • СЧЁТ: '+active.score);
    }
   }
  },draw(){
   clearCanvas();ctx.fillStyle='#1d2e24';ctx.fillRect(0,520,800,80);
   text(`CASTLE SIEGE • STAGE ${stage}`,400,34,16,'#ffe600');
   text('СНАРЯДОВ: '+ammo,400,66,12,'#00f5ff');
   ctx.fillStyle='#00f5ff';ctx.fillRect(95,465,55,55);
   ctx.fillStyle='#222';ctx.fillRect(75,425,100,14);ctx.fillStyle='#39ff14';ctx.fillRect(75,425,100*power,14);
   blocks.forEach(b=>{ctx.fillStyle=b.hp>1?'#8b5a36':'#ff2bd6';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeStyle='#ffe600';ctx.strokeRect(b.x,b.y,b.w,b.h)});
   if(shot){ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(shot.x,shot.y,shot.r,0,Math.PI*2);ctx.fill()}
  },cleanup(){window.removeEventListener('keydown',start);window.removeEventListener('keyup',fire);canvas.removeEventListener('pointerdown',start);window.removeEventListener('pointerup',fire)}}
 }
});

registerGame({
 id:'turbodrift',num:'99',title:'TURBO DRIFT',icon:'🚘',cat:'sport',goalScore:300,
 factory(){
  let car={x:400,y:135,ang:0,vx:0,vy:0},driftPts=0,laps=0,passedBottom=false,keys={};
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp','Space'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — ПОВОРОТ В ЗАНОСЕ • ↑ — ГАЗ • ДЕРЖИ КОЛЬЦЕВУЮ ТРАССУ И КОПИ ДРИФТ!',update(dt){
   let steer=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
   car.ang+=steer*3.2*dt;
   let thrust=(keys.ArrowUp||keys.KeyW||keys.Space)?360:240;
   car.vx+=Math.cos(car.ang)*thrust*dt;car.vy+=Math.sin(car.ang)*thrust*dt;
   car.vx*=0.965;car.vy*=0.965;car.x+=car.vx*dt;car.y+=car.vy*dt;
   if(steer!==0&&Math.hypot(car.vx,car.vy)>150){driftPts+=dt*45;setScore(Math.floor(driftPts))}
   if(car.y>430)passedBottom=true;
   if(passedBottom&&car.y<170&&Math.abs(car.x-400)<50){passedBottom=false;laps++;setScore(Math.floor(driftPts)+laps*100);driftPts+=100;victoryJingle()}
   let inOuter=car.x>95&&car.x<705&&car.y>85&&car.y<535;
   let inInner=car.x>225&&car.x<575&&car.y>205&&car.y<415;
   if(!inOuter||inInner)finish('ВЫЛЕТ В ОТБОЙНИК!','КРУГОВ: '+laps+' • СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text(`TURBO DRIFT • LAPS: ${laps}`,400,34,16,'#00f5ff');
   ctx.fillStyle='#1c2033';ctx.fillRect(95,85,610,450);
   ctx.strokeStyle='#ff2bd6';ctx.lineWidth=4;ctx.strokeRect(95,85,610,450);
   ctx.fillStyle='#070714';ctx.fillRect(225,205,350,210);
   ctx.strokeStyle='#00f5ff';ctx.strokeRect(225,205,350,210);
   ctx.fillStyle='#ffe600';ctx.fillRect(396,85,8,120);
   ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.ang);
   ctx.fillStyle='#39ff14';ctx.fillRect(-16,-10,32,20);ctx.fillStyle='#050510';ctx.fillRect(4,-7,8,14);
   ctx.restore();
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
