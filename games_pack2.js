registerGame({
 id:'pacmaze2',num:'26',title:'PAC-MAZE 2',icon:'👻',cat:'arcade',goalScore:300,
 factory(){
  const map=[
   '###################',
   '#........#........#',
   '#.##.###.#.###.##.#',
   '#..#...........#..#',
   '##.#.#.#####.#.#.##',
   '.....#...#...#.....',
   '##.#.###.#.###.#.##',
   '#..#.....#.....#..#',
   '#.##.#########.##.#',
   '#.................#',
   '###################'
  ];
  const tile=36,ox=58,oy=95,rows=map.length,cols=map[0].length;
  let dots=map.map(r=>r.split('').map(c=>c==='.'?1:0)),p={x:9,y:9,dir:[0,0],want:[0,0],t:0};
  let ghosts=[{x:1,y:1,c:'#ff2bd6',t:0},{x:17,y:1,c:'#00f5ff',t:.15},{x:9,y:3,c:'#ff8b32',t:.3}];
  let cherry={x:9,y:5,active:true},remain=dots.flat().reduce((a,b)=>a+b,0);
  function wall(x,y){if(y===5&&(x<0||x>=cols))return false;return y<0||y>=rows||x<0||x>=cols||map[y][x]==='#'}
  function step(ent,d){let nx=(ent.x+d[0]+cols)%cols,ny=ent.y+d[1];if(!wall(nx,ny)){ent.x=nx;ent.y=ny;return true}return false}
  function key(e){let d={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1]}[e.key];if(d){e.preventDefault();p.want=d}}
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — ЛАБИРИНТ С ТЕЛЕПОРТАМИ ПО БОКАМ • ВИШНЯ +100',update(dt){
   p.t+=dt;if(p.t>.1){p.t=0;if(!wall((p.x+p.want[0]+cols)%cols,p.y+p.want[1]))p.dir=p.want;step(p,p.dir);
    if(dots[p.y][p.x]){dots[p.y][p.x]=0;remain--;setScore(active.score+10);tone(660,.04)}
    if(cherry.active&&p.x===cherry.x&&p.y===cherry.y){cherry.active=false;setScore(active.score+100);tone(920,.12)}
    if(remain===0)finish('ПОБЕДА!','ЛАБИРИНТ 2 ОЧИЩЕН • СЧЁТ: '+active.score);
   }
   ghosts.forEach(g=>{g.t+=dt;if(g.t>.24){g.t=0;let dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>!wall((g.x+d[0]+cols)%cols,g.y+d[1]));dirs.sort((a,b)=>(Math.abs(g.x+a[0]-p.x)+Math.abs(g.y+a[1]-p.y))-(Math.abs(g.x+b[0]-p.x)+Math.abs(g.y+b[1]-p.y)));step(g,Math.random()<.8?dirs[0]:dirs[Math.floor(Math.random()*dirs.length)])}if(g.x===p.x&&g.y===p.y)finish('ПОЙМАН ПРИЗРАКОМ!','СЧЁТ: '+active.score)});
  },draw(){
   clearCanvas();text('PAC-MAZE 2',400,42,18,'#ffe600');
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let px=ox+x*tile,py=oy+y*tile;if(map[y][x]==='#'){ctx.fillStyle='#2a1559';ctx.fillRect(px+1,py+1,tile-2,tile-2);ctx.strokeStyle='#ff2bd6';ctx.strokeRect(px+3,py+3,tile-6,tile-6)}else if(dots[y][x]){ctx.fillStyle='#ffe600';ctx.fillRect(px+16,py+16,5,5)}}
   if(cherry.active){ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(ox+cherry.x*tile+18,oy+cherry.y*tile+18,8,0,Math.PI*2);ctx.fill()}
   ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(ox+p.x*tile+18,oy+p.y*tile+18,13,0,Math.PI*2);ctx.fill();
   ghosts.forEach(g=>{ctx.fillStyle=g.c;ctx.fillRect(ox+g.x*tile+6,oy+g.y*tile+6,24,24)});
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'contra',num:'27',title:'CONTRA RUN',icon:'🔫',cat:'arcade',goalScore:250,
 factory(){
  const ground=490;let p={x:130,y:ground-44,vy:0,onG:true},shots=[],enemies=[],pits=[],spawnT=0,pitT=2.5,dist=0,keys={},cool=0;
  function key(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — ДВИЖЕНИЕ • ↑ — ПРЫЖОК ЧЕРЕЗ ПРОПАСТИ • ПРОБЕЛ — ОГОНЬ',update(dt){
   let spd=230+Math.min(180,dist*0.04);dist+=spd*dt;
   if(keys.ArrowLeft||keys.KeyA)p.x=Math.max(50,p.x-250*dt);
   if(keys.ArrowRight||keys.KeyD)p.x=Math.min(720,p.x+250*dt);
   if((keys.ArrowUp||keys.KeyW)&&p.onG){p.vy=-540;p.onG=false;tone(480,.06)}
   p.vy+=1350*dt;p.y+=p.vy*dt;
   let overPit=pits.some(pt=>p.x+10>pt.x&&p.x-10<pt.x+pt.w);
   if(!overPit&&p.y>=ground-44){p.y=ground-44;p.vy=0;p.onG=true}
   if(p.y>600)finish('УПАЛ В ПРОПАСТЬ!','СЧЁТ: '+active.score);
   cool-=dt;if((keys.Space||keys[' '])&&cool<=0){shots.push({x:p.x+20,y:p.y+18});cool=.22;tone(780,.04)}
   shots.forEach(s=>s.x+=620*dt);shots=shots.filter(s=>s.x<820);
   pitT-=dt;if(pitT<=0){pits.push({x:820,w:75+Math.random()*45});pitT=2.2+Math.random()*1.5}
   pits.forEach(pt=>pt.x-=spd*dt);pits=pits.filter(pt=>pt.x+pt.w>-20);
   spawnT-=dt;if(spawnT<=0){let air=Math.random()<.35;enemies.push({x:820,y:air?ground-110:ground-38,hp:air?1:2,air});spawnT=Math.max(.55,1.35-dist/4000)}
   enemies.forEach(e=>e.x-=(spd+(e.air?90:40))*dt);
   for(let i=shots.length-1;i>=0;i--){for(let j=enemies.length-1;j>=0;j--){let e=enemies[j];if(Math.abs(shots[i].x-e.x)<22&&Math.abs(shots[i].y-(e.y+18))<24){shots.splice(i,1);e.hp--;tone(520,.05);if(e.hp<=0){burst(e.x,e.y+18,12,'#ff8b32');enemies.splice(j,1);setScore(active.score+30)}break}}}
   if(enemies.some(e=>Math.abs(e.x-p.x)<22&&Math.abs(e.y-p.y)<34))finish('БОЕЦ РАНЕН!','СЧЁТ: '+active.score);
   enemies=enemies.filter(e=>e.x>-40);
  },draw(){
   clearCanvas();text('CONTRA RUN',400,34,17,'#39ff14');
   ctx.fillStyle='#243b2c';ctx.fillRect(0,ground,800,110);
   pits.forEach(pt=>{ctx.fillStyle='#050510';ctx.fillRect(pt.x,ground,pt.w,110)});
   ctx.fillStyle='#00f5ff';ctx.fillRect(p.x-12,p.y,24,44);ctx.fillStyle='#ffe600';ctx.fillRect(p.x+8,p.y+14,18,6);
   enemies.forEach(e=>{ctx.fillStyle=e.air?'#ff2bd6':'#ff8b32';ctx.fillRect(e.x-14,e.y,28,38)});
   shots.forEach(s=>{ctx.fillStyle='#ffe600';ctx.fillRect(s.x,s.y-3,12,6)});
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'bubble',num:'28',title:'BUBBLE BOBBLE',icon:'🫧',cat:'arcade',goalScore:200,
 factory(){
  const plats=[{x:60,y:530,w:680},{x:120,y:410,w:560},{x:60,y:290,w:260},{x:480,y:290,w:260},{x:180,y:170,w:440}];
  let p={x:400,y:490,vy:0,dir:1,onG:true},bubbles=[],enemies=[],wave=1,cool=0,keys={};
  function spawn(){enemies=[];for(let i=0;i<3+wave;i++)enemies.push({x:150+i*110,y:120,vx:(i%2?1:-1)*110,vy:0,trapped:0})}
  spawn();
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — ДВИЖЕНИЕ • ↑ — ПРЫЖОК • ПРОБЕЛ — ПУЗЫРЬ • ЛОПАЙ ПУЗЫРИ С ВРАГАМИ!',update(dt){
   if(keys.ArrowLeft||keys.KeyA){p.x=Math.max(70,p.x-250*dt);p.dir=-1}
   if(keys.ArrowRight||keys.KeyD){p.x=Math.min(730,p.x+250*dt);p.dir=1}
   if((keys.ArrowUp||keys.KeyW)&&p.onG){p.vy=-630;p.onG=false;tone(520,.06)}
   let prevY=p.y;p.vy+=1150*dt;p.y+=p.vy*dt;p.onG=false;
   if(p.vy>=0)plats.forEach(pl=>{if(p.x>pl.x&&p.x<pl.x+pl.w&&prevY+32<=pl.y+8&&p.y+32>=pl.y){p.y=pl.y-32;p.vy=0;p.onG=true}});
   cool-=dt;if((keys.Space||keys[' '])&&cool<=0){bubbles.push({x:p.x+p.dir*24,y:p.y+16,vx:p.dir*320,t:2.5});cool=.32;tone(740,.05)}
   bubbles.forEach(b=>{b.x+=b.vx*dt;b.vx*=0.94;b.y-=45*dt;b.t-=dt});bubbles=bubbles.filter(b=>b.t>0&&b.y>50);
   for(let i=enemies.length-1;i>=0;i--){
    let e=enemies[i];
    if(e.trapped>0){
     e.trapped-=dt;e.y=Math.max(85,e.y-50*dt);
     if(Math.hypot(e.x-p.x,e.y-(p.y+16))<34){burst(e.x,e.y,15,'#00f5ff');enemies.splice(i,1);setScore(active.score+100);tone(880,.09)}
     continue;
    }
    e.x+=e.vx*dt;if(e.x<85||e.x>715)e.vx*=-1;
    let bIdx=bubbles.findIndex(b=>Math.hypot(b.x-e.x,b.y-e.y)<28);
    if(bIdx>=0){bubbles.splice(bIdx,1);e.trapped=5;tone(620,.07)}
    else if(Math.hypot(e.x-p.x,e.y-(p.y+16))<26)finish('ВРАГ ПОЙМАЛ ДРАКОНЧИКА!','ВОЛНА: '+wave+' • СЧЁТ: '+active.score);
   }
   if(!enemies.length){wave++;spawn();victoryJingle()}
  },draw(){
   clearCanvas();text('BUBBLE BOBBLE • WAVE '+wave,400,32,16,'#00f5ff');
   plats.forEach(pl=>{ctx.fillStyle='#7a3cff';ctx.fillRect(pl.x,pl.y,pl.w,12)});
   ctx.fillStyle='#39ff14';ctx.fillRect(p.x-14,p.y,28,32);
   bubbles.forEach(b=>{ctx.strokeStyle='#00f5ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,15,0,Math.PI*2);ctx.stroke()});
   enemies.forEach(e=>{
    ctx.fillStyle='#ff2bd6';ctx.fillRect(e.x-12,e.y-12,24,24);
    if(e.trapped>0){ctx.strokeStyle='#ffe600';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,20,0,Math.PI*2);ctx.stroke()}
   });
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'arkanoid2',num:'29',title:'ARKANOID 2',icon:'🔮',cat:'arcade',goalScore:250,
 factory(){
  const pad={x:335,y:550,w:130,h:14};let balls=[{x:400,y:525,vx:220,vy:-270,r:8}],bricks=[],caps=[],lives=3,started=false;
  const cols=['#ff2bd6','#ffe600','#00f5ff','#39ff14'];
  for(let r=0;r<4;r++)for(let c=0;c<10;c++)bricks.push({x:65+c*68,y:75+r*30,w:60,h:20,hp:r<2?2:1,c:cols[r]});
  function move(e){let r=canvas.getBoundingClientRect();pad.x=Math.max(0,Math.min(800-pad.w,(e.clientX-r.left)*800/r.width-pad.w/2))}
  function key(e){if(e.key==='ArrowLeft'||e.key==='a')pad.x=Math.max(0,pad.x-42);if(e.key==='ArrowRight'||e.key==='d')pad.x=Math.min(800-pad.w,pad.x+42);if(e.code==='Space'){e.preventDefault();started=true}}
  function click(){started=true}
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',click);window.addEventListener('keydown',key);
  return{hint:'МЫШЬ / ← → — ПЛАТФОРМА • ЛОВИ КАПСУЛЫ (W — ШИРИНА, M — МУЛЬТИШАР)',update(dt){
   if(!started){balls[0].x=pad.x+pad.w/2;balls[0].y=pad.y-12;return}
   caps.forEach(c=>c.y+=160*dt);
   for(let i=caps.length-1;i>=0;i--){let c=caps[i];if(c.y>pad.y&&c.y<pad.y+20&&Math.abs(c.x-(pad.x+pad.w/2))<pad.w/2+12){if(c.type==='W')pad.w=Math.min(210,pad.w+40);else if(balls.length<4)balls.push({x:pad.x+pad.w/2,y:pad.y-14,vx:-210,vy:-270,r:8});tone(840,.08);caps.splice(i,1)}else if(c.y>610)caps.splice(i,1)}
   for(let bi=balls.length-1;bi>=0;bi--){
    let b=balls[bi];b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<b.r||b.x>800-b.r){b.vx*=-1;b.x=Math.max(b.r,Math.min(800-b.r,b.x))}
    if(b.y<b.r)b.vy=Math.abs(b.vy);
    if(b.vy>0&&b.y+b.r>=pad.y&&b.y-b.r<=pad.y+pad.h&&b.x>=pad.x&&b.x<=pad.x+pad.w){b.vy=-Math.abs(b.vy);b.vx=((b.x-(pad.x+pad.w/2))/(pad.w/2))*340;tone(450,.04)}
    for(let br of bricks){if(br.hp>0&&b.x+b.r>br.x&&b.x-b.r<br.x+br.w&&b.y+b.r>br.y&&b.y-b.r<br.y+br.h){br.hp--;b.vy*=-1;setScore(active.score+15);tone(640,.04);if(br.hp===0&&Math.random()<.22)caps.push({x:br.x+30,y:br.y+10,type:Math.random()<.5?'W':'M'});break}}
    if(b.y>610)balls.splice(bi,1);
   }
   if(!balls.length){lives--;pad.w=130;tone(150,.2,'sawtooth');if(lives<=0)finish('GAME OVER','СЧЁТ: '+active.score);else{balls=[{x:pad.x+pad.w/2,y:pad.y-12,vx:220,vy:-270,r:8}];started=false}}
   if(bricks.every(b=>b.hp<=0))finish('ПОБЕДА!','ВСЕ БЛОКИ РАЗБИТЫ • СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('ARKANOID 2',400,34,17,'#00f5ff');
   bricks.forEach(b=>{if(b.hp>0){ctx.fillStyle=b.hp>1?'#ffffff':b.c;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeStyle=b.c;ctx.strokeRect(b.x+2,b.y+2,b.w-4,b.h-4)}});
   caps.forEach(c=>{ctx.fillStyle=c.type==='W'?'#39ff14':'#ffe600';ctx.fillRect(c.x-14,c.y-8,28,16);text(c.type,c.x,c.y+5,10,'#050510')});
   ctx.fillStyle='#00f5ff';ctx.fillRect(pad.x,pad.y,pad.w,pad.h);
   balls.forEach(b=>{ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill()});
   text('LIVES '+lives,400,590,11,'#ff2bd6');
  },cleanup(){canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerdown',click);window.removeEventListener('keydown',key)}}
 }
});
registerGame({
 id:'roadfighter',num:'30',title:'ROAD FIGHTER',icon:'🏎️',cat:'arcade',goalScore:250,
 factory(){
  let car={x:400,y:495,w:34,h:56},traffic=[],fuels=[],spawnT=0,fuel=100,dist=0,keys={},stripe=0;
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp'].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — РУЛЬ • ↑ / ПРОБЕЛ — ГАЗ • ОБГОНЯЙ МАШИНЫ И СОБИРАЙ ТОПЛИВО',update(dt){
   let boost=(keys.ArrowUp||keys.Space||keys[' '])?1.45:1;
   let spd=(290+Math.min(260,dist*0.03))*boost;
   if(keys.ArrowLeft||keys.KeyA)car.x-=310*dt;
   if(keys.ArrowRight||keys.KeyD)car.x+=310*dt;
   if(car.x<225||car.x>575)finish('ВЫЛЕТ С ТРАССЫ!','ДИСТАНЦИЯ: '+active.score);
   dist+=spd*dt;stripe=(stripe+spd*dt)%60;setScore(Math.floor(dist/18));
   fuel=Math.max(0,fuel-(5.5*boost)*dt);if(fuel<=0)finish('ЗАКОНЧИЛОСЬ ТОПЛИВО!','ДИСТАНЦИЯ: '+active.score);
   spawnT-=dt;if(spawnT<=0){
    let lane=255+Math.floor(Math.random()*4)*95;
    if(Math.random()<.25)fuels.push({x:lane,y:-30});
    else traffic.push({x:lane,y:-60,vy:140+Math.random()*70,c:['#ffe600','#00f5ff','#ff8b32'][Math.floor(Math.random()*3)]});
    spawnT=Math.max(.35,.85-dist/8000);
   }
   traffic.forEach(t=>t.y+=(spd-t.vy)*dt);traffic=traffic.filter(t=>t.y<660);
   fuels.forEach(f=>f.y+=spd*dt);
   for(let i=fuels.length-1;i>=0;i--)if(Math.abs(fuels[i].x-car.x)<32&&Math.abs(fuels[i].y-car.y)<40){fuel=Math.min(100,fuel+30);fuels.splice(i,1);tone(820,.08)}
   fuels=fuels.filter(f=>f.y<640);
   if(traffic.some(t=>Math.abs(t.x-car.x)<30&&Math.abs(t.y-car.y)<50))finish('АВАРИЯ НА ТРАССЕ!','ДИСТАНЦИЯ: '+active.score);
  },draw(){
   clearCanvas();ctx.fillStyle='#102b1d';ctx.fillRect(0,0,800,600);
   ctx.fillStyle='#1c2033';ctx.fillRect(210,0,380,600);
   ctx.fillStyle='#ff2bd6';ctx.fillRect(204,0,6,600);ctx.fillRect(590,0,6,600);
   ctx.fillStyle='#ffffff55';for(let y=-60+stripe;y<600;y+=60){ctx.fillRect(336,y,4,30);ctx.fillRect(460,y,4,30)}
   fuels.forEach(f=>{ctx.fillStyle='#39ff14';ctx.fillRect(f.x-14,f.y-16,28,32);text('F',f.x,f.y+6,13,'#050510')});
   traffic.forEach(t=>{ctx.fillStyle=t.c;ctx.fillRect(t.x-16,t.y-26,32,52)});
   ctx.fillStyle='#ff2bd6';ctx.fillRect(car.x-17,car.y-28,34,56);ctx.fillStyle='#00f5ff';ctx.fillRect(car.x-12,car.y-10,24,14);
   text('ROAD FIGHTER',400,32,16,'#ffe600');text('FUEL: '+Math.ceil(fuel)+'%',695,65,11,fuel<25?'#ff2bd6':'#39ff14');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'excitebike',num:'31',title:'EXCITEBIKE',icon:'🏍️',cat:'sport',goalScore:250,
 factory(){
  const ground=485;let bike={x:160,y:ground-30,vy:0,onG:true,heat:0,overheat:0},ramps=[],muds=[],t=0,dist=0,keys={};
  function key(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'→ — ГАЗ • ПРОБЕЛ — ТУРБО (СЛЕДИ ЗА ПЕРЕГРЕВОМ!) • ↑ ↓ — СМЕНА ПОЛОСЫ',update(dt){
   if(bike.overheat>0){bike.overheat-=dt;bike.heat=Math.max(0,bike.heat-45*dt)}
   let turbo=(keys.Space||keys[' '])&&bike.overheat<=0;
   let gas=(keys.ArrowRight||keys.KeyD||turbo)&&bike.overheat<=0;
   let spd=gas?(turbo?480:310):140;
   if(turbo){bike.heat+=38*dt;if(bike.heat>=100){bike.overheat=2.2;tone(150,.3,'sawtooth')}}
   else bike.heat=Math.max(0,bike.heat-24*dt);
   if(keys.ArrowUp||keys.KeyW)bike.y=Math.max(410,bike.y-180*dt);
   if(keys.ArrowDown||keys.KeyS)bike.y=Math.min(520,bike.y+180*dt);
   dist+=spd*dt;setScore(Math.floor(dist/18));
   t-=dt;if(t<=0){
    let lane=425+Math.floor(Math.random()*3)*42;
    if(Math.random()<.55)ramps.push({x:830,y:lane,w:55});
    else muds.push({x:830,y:lane,w:65});
    t=Math.max(.55,1.3-dist/12000);
   }
   bike.vy+=1100*dt;bike.y+=bike.vy*dt;
   let baseY=Math.max(410,Math.min(520,bike.y));
   if(bike.vy>=0&&bike.y>=baseY){bike.y=baseY;bike.vy=0;bike.onG=true}
   ramps.forEach(r=>{r.x-=spd*dt;if(bike.onG&&Math.abs(r.x-bike.x)<32&&Math.abs(r.y-bike.y)<22){bike.vy=-430;bike.onG=false;setScore(active.score+25);tone(620,.07)}});
   muds.forEach(m=>{m.x-=spd*dt;if(bike.onG&&Math.abs(m.x-bike.x)<34&&Math.abs(m.y-bike.y)<18){dist=Math.max(0,dist-220*dt);bike.heat=Math.min(100,bike.heat+25*dt)}});
   ramps=ramps.filter(r=>r.x>-80);muds=muds.filter(m=>m.x>-80);
  },draw(){
   clearCanvas();ctx.fillStyle='#1f1636';ctx.fillRect(0,0,800,395);
   ctx.fillStyle='#5c3a21';ctx.fillRect(0,395,800,205);
   ctx.strokeStyle='#ffffff33';for(let y of [435,478,520]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(800,y);ctx.stroke()}
   muds.forEach(m=>{ctx.fillStyle='#2b180a';ctx.fillRect(m.x-30,m.y-8,60,16)});
   ramps.forEach(r=>{ctx.fillStyle='#ffe600';ctx.beginPath();ctx.moveTo(r.x-25,r.y+10);ctx.lineTo(r.x+25,r.y-16);ctx.lineTo(r.x+25,r.y+10);ctx.closePath();ctx.fill()});
   ctx.fillStyle=bike.overheat>0?'#ff2bd6':'#00f5ff';ctx.fillRect(bike.x-18,bike.y-18,36,18);
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bike.x-14,bike.y,8,0,Math.PI*2);ctx.arc(bike.x+14,bike.y,8,0,Math.PI*2);ctx.fill();
   text('EXCITEBIKE',400,32,17,'#ffe600');
   text(bike.overheat>0?'ПЕРЕГРЕВ!':'HEAT: '+Math.floor(bike.heat)+'%',400,66,11,bike.heat>75?'#ff2bd6':'#39ff14');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'iceclimber',num:'32',title:'ICE CLIMBER',icon:'🏔️',cat:'arcade',goalScore:200,
 factory(){
  let p={x:400,y:490,vx:0,vy:0,onG:true},rows=[],birds=[],keys={},climb=0;
  for(let i=0;i<7;i++){
   let blocks=Array.from({length:10},(_,c)=>({x:50+c*70,w:68,alive:i===0?true:Math.random()<.82}));
   rows.push({y:530-i*95,blocks});
  }
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — ДВИЖЕНИЕ • ↑ / ПРОБЕЛ — ПРЫЖОК (ПРОБИВАЙ ЛЁД СВЕРХУ ГОЛОВОЙ!)',update(dt){
   if(keys.ArrowLeft||keys.KeyA)p.x-=310*dt;
   if(keys.ArrowRight||keys.KeyD)p.x+=310*dt;
   p.x=(p.x+800)%800;
   if((keys.ArrowUp||keys.Space||keys[' '])&&p.onG){p.vy=-560;p.onG=false;tone(500,.06)}
   let prevY=p.y;p.vy+=1150*dt;p.y+=p.vy*dt;p.onG=false;
   rows.forEach(r=>{
    r.blocks.forEach(b=>{
     if(!b.alive)return;
     if(p.x+12>b.x&&p.x-12<b.x+b.w){
      if(p.vy>=0&&prevY+30<=r.y+8&&p.y+30>=r.y){p.y=r.y-30;p.vy=0;p.onG=true}
      else if(p.vy<0&&prevY>=r.y+14&&p.y<=r.y+16){b.alive=false;p.vy=120;setScore(active.score+15);burst(b.x+34,r.y+8,8,'#00f5ff');tone(720,.05)}
     }
    });
   });
   if(p.y<250){
    let diff=250-p.y;p.y=250;climb+=diff;setScore(Math.max(active.score,Math.floor(climb/4)));
    rows.forEach(r=>r.y+=diff);birds.forEach(b=>b.y+=diff);
    if(rows[0].y>610){
     rows.shift();let topY=rows[rows.length-1].y-95;
     rows.push({y:topY,blocks:Array.from({length:10},(_,c)=>({x:50+c*70,w:68,alive:Math.random()<.8}))});
     if(Math.random()<.45)birds.push({x:Math.random()<.5?20:780,y:topY-25,vx:(Math.random()<.5?1:-1)*(150+Math.random()*90)});
    }
   }
   birds.forEach(b=>{b.x+=b.vx*dt;if(b.x<20||b.x>780)b.vx*=-1});birds=birds.filter(b=>b.y<610);
   if(birds.some(b=>Math.hypot(b.x-p.x,b.y-(p.y+15))<24))finish('ПТИЦА СБИЛА АЛЬПИНИСТА!','СЧЁТ: '+active.score);
   if(p.y>610)finish('СОРВАЛСЯ С ГОРЫ!','СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('ICE CLIMBER',400,32,17,'#00f5ff');
   rows.forEach(r=>r.blocks.forEach(b=>{if(b.alive){ctx.fillStyle='#5cd6ff';ctx.fillRect(b.x,r.y,b.w,16);ctx.fillStyle='#fff';ctx.fillRect(b.x,r.y,b.w,4)}}));
   birds.forEach(b=>{ctx.fillStyle='#ff2bd6';ctx.fillRect(b.x-14,b.y-8,28,16)});
   ctx.fillStyle='#ffe600';ctx.fillRect(p.x-13,p.y,26,30);ctx.fillStyle='#ff2bd6';ctx.fillRect(p.x-13,p.y,26,8);
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'duckhunt',num:'33',title:'DUCK HUNT',icon:'🦆',cat:'reaction',goalScore:200,
 factory(){
  let ducks=[],ammo=3,misses=0,round=1,aim={x:400,y:300};
  function spawnRound(){
   ammo=3;ducks=[];
   for(let i=0;i<2;i++)ducks.push({x:100+Math.random()*600,y:450,vx:(Math.random()<.5?-1:1)*(170+round*22),vy:-(140+round*18),alive:true,t:0});
  }
  spawnRound();
  function move(e){let r=canvas.getBoundingClientRect();aim.x=(e.clientX-r.left)*800/r.width;aim.y=(e.clientY-r.top)*600/r.height}
  function shoot(e){
   move(e);if(ammo<=0)return;ammo--;tone(240,.08,'sawtooth');burst(aim.x,aim.y,8,'#ffe600');
   ducks.forEach(d=>{if(d.alive&&Math.hypot(d.x-aim.x,d.y-aim.y)<36){d.alive=false;setScore(active.score+50);tone(840,.09)}});
  }
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',shoot);
  return{hint:'НАВОДИ ПРИЦЕЛ И КЛИКАЙ ПО УТКАМ • 3 ПАТРОНА НА ВЫЛЕТ • МАКС. 3 ПРОМАХА',update(dt){
   ducks.forEach(d=>{
    if(!d.alive){d.y+=360*dt;return}
    d.x+=d.vx*dt;d.y+=d.vy*dt;d.t+=dt;
    if(d.x<35||d.x>765)d.vx*=-1;
    if(d.y<60)d.vy=Math.abs(d.vy);
    if(d.y>460&&d.t>1.2)d.vy=-Math.abs(d.vy);
   });
   if(ducks.every(d=>!d.alive&&d.y>500)){round++;spawnRound()}
   else if(ammo===0&&ducks.some(d=>d.alive)){misses+=ducks.filter(d=>d.alive).length;if(misses>=3)finish('ОХОТА ОКОНЧЕНА','РАУНД: '+round+' • СЧЁТ: '+active.score);else{round++;spawnRound()}}
  },draw(){
   clearCanvas();ctx.fillStyle='#142850';ctx.fillRect(0,0,800,480);
   ctx.fillStyle='#2d8a3e';ctx.fillRect(0,480,800,120);
   ducks.forEach(d=>{ctx.fillStyle=d.alive?'#39ff14':'#ff2bd6';ctx.fillRect(d.x-20,d.y-14,40,28);ctx.fillStyle='#ffe600';ctx.fillRect(d.x+(d.vx>0?18:-28),d.y-6,12,8)});
   ctx.strokeStyle='#ff2bd6';ctx.lineWidth=2;ctx.beginPath();ctx.arc(aim.x,aim.y,22,0,Math.PI*2);ctx.moveTo(aim.x-30,aim.y);ctx.lineTo(aim.x+30,aim.y);ctx.moveTo(aim.x,aim.y-30);ctx.lineTo(aim.x,aim.y+30);ctx.stroke();
   text('DUCK HUNT • ROUND '+round,400,32,16,'#ffe600');
   text(`AMMO: ${'▮'.repeat(ammo)}   MISSES: ${misses}/3`,400,565,12,'#00f5ff');
  },cleanup(){canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerdown',shoot)}}
 }
});
registerGame({
 id:'pinball',num:'34',title:'PINBALL RETRO',icon:'🎱',cat:'arcade',goalScore:300,
 factory(){
  let ball={x:400,y:160,vx:150,vy:60,r:10},balls=3,leftUp=false,rightUp=false;
  const bumpers=[{x:290,y:210,r:28,lit:0},{x:510,y:210,r:28,lit:0},{x:400,y:310,r:32,lit:0}];
  function key(e){if(['ArrowLeft','ArrowRight','a','d',' '].includes(e.key.toLowerCase()))e.preventDefault();if(e.key==='ArrowLeft'||e.key==='a')leftUp=true;if(e.key==='ArrowRight'||e.key==='d')rightUp=true;if(e.code==='Space'){leftUp=rightUp=true}}
  function up(e){if(e.key==='ArrowLeft'||e.key==='a')leftUp=false;if(e.key==='ArrowRight'||e.key==='d')rightUp=false;if(e.code==='Space'){leftUp=rightUp=false}}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← / A — ЛЕВЫЙ ФЛИППЕР • → / D — ПРАВЫЙ • ПРОБЕЛ — ОБА ФЛИППЕРА',update(dt){
   ball.vy+=460*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.x<175){ball.x=175;ball.vx=Math.abs(ball.vx)*0.9;tone(260,.03)}
   if(ball.x>625){ball.x=625;ball.vx=-Math.abs(ball.vx)*0.9;tone(260,.03)}
   if(ball.y<65){ball.y=65;ball.vy=Math.abs(ball.vy)*0.9;tone(260,.03)}
   if(ball.y>450&&ball.x<270){ball.vx=Math.abs(ball.vx)+90;ball.vy=-180}
   if(ball.y>450&&ball.x>530){ball.vx=-Math.abs(ball.vx)-90;ball.vy=-180}
   bumpers.forEach(b=>{
    b.lit=Math.max(0,b.lit-dt);
    let dx=ball.x-b.x,dy=ball.y-b.y,d=Math.hypot(dx,dy);
    if(d<ball.r+b.r){let nx=dx/d,ny=dy/d;ball.x=b.x+nx*(ball.r+b.r+1);ball.y=b.y+ny*(ball.r+b.r+1);ball.vx=nx*410;ball.vy=ny*410;b.lit=.2;setScore(active.score+50);tone(780,.06)}
   });
   if(ball.y>510&&ball.y<555){
    if(ball.x>=265&&ball.x<=392&&leftUp){ball.vy=-560;ball.vx=(ball.x-330)*3.2;tone(540,.06)}
    if(ball.x>=408&&ball.x<=535&&rightUp){ball.vy=-560;ball.vx=(ball.x-470)*3.2;tone(540,.06)}
   }
   if(ball.y>610){balls--;tone(150,.22,'sawtooth');if(balls<=0)finish('ШАРЫ ЗАКОНЧИЛИСЬ!','СЧЁТ: '+active.score);else ball={x:340+Math.random()*120,y:130,vx:(Math.random()<.5?-1:1)*160,vy:40,r:10}}
  },draw(){
   clearCanvas();text('PINBALL RETRO',400,32,17,'#ff2bd6');
   ctx.strokeStyle='#00f5ff';ctx.lineWidth=4;ctx.strokeRect(165,55,470,530);
   bumpers.forEach(b=>{ctx.fillStyle=b.lit>0?'#fff':'#ffe600';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ff2bd6';ctx.stroke()});
   ctx.fillStyle='#39ff14';
   ctx.fillRect(265,leftUp?515:532,125,14);
   ctx.fillRect(410,rightUp?515:532,125,14);
   ctx.fillStyle='#00f5ff';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();
   text('BALLS: '+balls,400,575,11,'#ffe600');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'fruitninja',num:'35',title:'FRUIT NINJA',icon:'🍉',cat:'reaction',goalScore:250,
 factory(){
  const icons=['🍉','🍊','🍋','🍎','🍇'];let items=[],trail=[],spawnT=0,lives=3,slicing=false;
  function pos(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*600/r.height}}
  function down(e){slicing=true;trail=[pos(e)]}
  function up(){slicing=false;trail=[]}
  function move(e){
   let p=pos(e);if(slicing||e.buttons===1)trail.push(p);if(trail.length>10)trail.shift();
   for(let i=items.length-1;i>=0;i--){
    let it=items[i];if(Math.hypot(p.x-it.x,p.y-it.y)<34){
     if(it.bomb){lives=0;shakeLeft=.3;tone(120,.3,'sawtooth');finish('БУМ! ТЫ ЗАДЕЛ БОМБУ!','СЧЁТ: '+active.score);return}
     burst(it.x,it.y,14,'#39ff14');items.splice(i,1);setScore(active.score+20);tone(760,.05);
    }
   }
  }
  canvas.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);canvas.addEventListener('pointermove',move);
  return{hint:'ПРОВОДИ КУРСОРОМ / ПАЛЬЦЕМ ПО ФРУКТАМ • НЕ ЗАДЕВАЙ БОМБЫ 💣',update(dt){
   spawnT-=dt;if(spawnT<=0){
    let cnt=1+Math.floor(Math.random()*2);
    for(let i=0;i<cnt;i++)items.push({x:160+Math.random()*480,y:610,vx:(Math.random()-.5)*190,vy:-(540+Math.random()*130),bomb:Math.random()<.22,ic:icons[Math.floor(Math.random()*icons.length)]});
    spawnT=Math.max(.55,1.25-active.score/2500);
   }
   for(let i=items.length-1;i>=0;i--){
    let it=items[i];it.vy+=560*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;
    if(it.y>630){items.splice(i,1);if(!it.bomb){lives--;tone(180,.12);if(lives<=0)finish('ФРУКТЫ УПУЩЕНЫ!','СЧЁТ: '+active.score)}}
   }
  },draw(){
   clearCanvas();text('FRUIT NINJA',400,34,17,'#39ff14');
   items.forEach(it=>{text(it.bomb?'💣':it.ic,it.x,it.y+12,34,'#fff')});
   if(trail.length>1){ctx.strokeStyle='#00f5ff';ctx.lineWidth=4;ctx.beginPath();trail.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()}
   text('LIVES: '+'♥ '.repeat(Math.max(0,lives)),400,582,12,'#ff2bd6');
  },cleanup(){canvas.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);canvas.removeEventListener('pointermove',move)}}
 }
});
registerGame({
 id:'spaceboss',num:'36',title:'SPACE BOSS',icon:'🛰️',cat:'arcade',goalScore:300,
 factory(){
  let p={x:400,y:535},shots=[],eShots=[],drones=[],boss=null,wave=1,cool=0,keys={};
  function spawnWave(){
   drones=[];for(let i=0;i<6+wave*2;i++)drones.push({x:100+(i%6)*115,y:80+Math.floor(i/6)*55,vx:(i%2?1:-1)*(110+wave*15),hp:1});
   boss={x:400,y:110,vx:140+wave*20,hp:18+wave*6,maxHp:18+wave*6,t:0,active:false};
  }
  spawnWave();
  function key(e){if(['ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — КОРАБЛЬ • ПРОБЕЛ — ПЛАЗМА • РАЗБЕЙ ЭСКАДРУ И УНИЧТОЖЬ БОССА',update(dt){
   if(keys.ArrowLeft||keys.KeyA)p.x=Math.max(30,p.x-360*dt);
   if(keys.ArrowRight||keys.KeyD)p.x=Math.min(770,p.x+360*dt);
   cool-=dt;if((keys.Space||keys[' '])&&cool<=0){shots.push({x:p.x,y:p.y-18});cool=.2;tone(840,.04)}
   shots.forEach(s=>s.y-=580*dt);shots=shots.filter(s=>s.y>-10);
   eShots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt});eShots=eShots.filter(s=>s.y<615);
   if(drones.length){
    drones.forEach(d=>{d.x+=d.vx*dt;if(d.x<50||d.x>750)d.vx*=-1;if(Math.random()<dt*0.7)eShots.push({x:d.x,y:d.y+12,vx:0,vy:260})});
    for(let i=shots.length-1;i>=0;i--){for(let j=drones.length-1;j>=0;j--){if(Math.hypot(shots[i].x-drones[j].x,shots[i].y-drones[j].y)<22){burst(drones[j].x,drones[j].y,10,'#00f5ff');shots.splice(i,1);drones.splice(j,1);setScore(active.score+25);tone(600,.05);break}}}
   }else if(boss){
    boss.active=true;boss.x+=boss.vx*dt;if(boss.x<120||boss.x>680)boss.vx*=-1;
    boss.t-=dt;if(boss.t<=0){for(let a of [-90,0,90])eShots.push({x:boss.x,y:boss.y+30,vx:a,vy:280});boss.t=Math.max(.45,1.1-wave*.1)}
    for(let i=shots.length-1;i>=0;i--){if(Math.abs(shots[i].x-boss.x)<65&&Math.abs(shots[i].y-boss.y)<30){shots.splice(i,1);boss.hp--;setScore(active.score+20);tone(480,.04);if(boss.hp<=0){burst(boss.x,boss.y,35,'#ff2bd6');setScore(active.score+300);wave++;victoryJingle();spawnWave();break}}}
   }
   if(eShots.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<18))finish('КОРАБЛЬ УНИЧТОЖЕН!','ВОЛНА: '+wave+' • СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('SPACE BOSS • WAVE '+wave,400,32,16,'#00f5ff');
   drones.forEach(d=>{ctx.fillStyle='#ffe600';ctx.fillRect(d.x-16,d.y-12,32,24)});
   if(boss&&boss.active){
    ctx.fillStyle='#ff2bd6';ctx.fillRect(boss.x-65,boss.y-26,130,52);
    ctx.fillStyle='#333';ctx.fillRect(250,50,300,10);ctx.fillStyle='#39ff14';ctx.fillRect(250,50,300*(boss.hp/boss.maxHp),10);
   }
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.moveTo(p.x,p.y-20);ctx.lineTo(p.x-20,p.y+14);ctx.lineTo(p.x+20,p.y+14);ctx.closePath();ctx.fill();
   shots.forEach(s=>{ctx.fillStyle='#00f5ff';ctx.fillRect(s.x-2,s.y,4,14)});
   eShots.forEach(s=>{ctx.fillStyle='#ff477e';ctx.beginPath();ctx.arc(s.x,s.y,5,0,Math.PI*2);ctx.fill()});
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'helicopter',num:'37',title:'HELICOPTER',icon:'🚁',cat:'reaction',goalScore:200,
 factory(){
  let heli={x:160,y:280,vy:0},blocks=[],shots=[],hold=false,t=0,dist=0,cool=0;
  function down(e){if(e.type==='keydown'&&e.code!=='Space'&&e.key!=='ArrowUp')return;if(e.type==='keydown')e.preventDefault();hold=true;if(cool<=0){shots.push({x:heli.x+26,y:heli.y+4});cool=.25;tone(720,.04)}}
  function up(e){if(e.type==='keyup'&&e.code!=='Space'&&e.key!=='ArrowUp')return;hold=false}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);canvas.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);
  return{hint:'ЗАЖМИ ПРОБЕЛ / МЫШЬ — ВЗЛЁТ И ОГОНЬ • ОТПУСТИ — СНИЖЕНИЕ',update(dt){
   heli.vy+=(hold?-740:680)*dt;heli.vy=Math.max(-340,Math.min(340,heli.vy));heli.y+=heli.vy*dt;
   cool=Math.max(0,cool-dt);
   let spd=270+Math.min(200,dist*0.03);dist+=spd*dt;setScore(Math.floor(dist/18));
   if(heli.y<55||heli.y>545)finish('КРУШЕНИЕ ВЕРТОЛЁТА!','ДИСТАНЦИЯ: '+active.score);
   t-=dt;if(t<=0){
    let target=Math.random()<.45;
    blocks.push({x:830,y:90+Math.random()*410,w:target?34:40,h:target?34:95,target});
    t=Math.max(.55,1.15-dist/9000);
   }
   shots.forEach(s=>s.x+=580*dt);shots=shots.filter(s=>s.x<820);
   blocks.forEach(b=>b.x-=spd*dt);
   for(let i=shots.length-1;i>=0;i--){for(let j=blocks.length-1;j>=0;j--){let b=blocks[j];if(b.target&&shots[i].x>b.x-17&&shots[i].x<b.x+17&&Math.abs(shots[i].y-b.y)<22){burst(b.x,b.y,12,'#ffe600');shots.splice(i,1);blocks.splice(j,1);setScore(active.score+30);tone(560,.06);break}}}
   if(blocks.some(b=>Math.abs(b.x-heli.x)<b.w/2+18&&Math.abs(b.y-heli.y)<b.h/2+12))finish('СТОЛКНОВЕНИЕ!','ДИСТАНЦИЯ: '+active.score);
   blocks=blocks.filter(b=>b.x>-60);
  },draw(){
   clearCanvas();ctx.fillStyle='#191433';ctx.fillRect(0,0,800,50);ctx.fillRect(0,550,800,50);
   text('HELICOPTER',400,32,16,'#ffe600');
   blocks.forEach(b=>{ctx.fillStyle=b.target?'#ff2bd6':'#7a3cff';ctx.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h)});
   ctx.fillStyle='#39ff14';ctx.fillRect(heli.x-22,heli.y-12,44,24);ctx.fillStyle='#00f5ff';ctx.fillRect(heli.x-26,heli.y-18,52,4);
   shots.forEach(s=>{ctx.fillStyle='#ffe600';ctx.fillRect(s.x,s.y-2,12,4)});
  },cleanup(){window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up)}}
 }
});

registerGame({
 id:'submarine',num:'38',title:'SUBMARINE',icon:'⚓',cat:'arcade',goalScore:250,
 factory(){
  let sub={x:400,y:490},torps=[],mines=[],ships=[],spawnT=0,cool=0,lives=3,keys={};
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'СТРЕЛКИ / WASD — СУБМАРИНА • ПРОБЕЛ — ТОРПЕДА ВВЕРХ ПО КОРАБЛЯМ',update(dt){
   if(keys.ArrowLeft||keys.KeyA)sub.x=Math.max(45,sub.x-290*dt);
   if(keys.ArrowRight||keys.KeyD)sub.x=Math.min(755,sub.x+290*dt);
   if(keys.ArrowUp||keys.KeyW)sub.y=Math.max(210,sub.y-220*dt);
   if(keys.ArrowDown||keys.KeyS)sub.y=Math.min(545,sub.y+220*dt);
   cool-=dt;if((keys.Space||keys[' '])&&cool<=0){torps.push({x:sub.x,y:sub.y-16});cool=.38;tone(520,.06)}
   torps.forEach(t=>t.y-=380*dt);torps=torps.filter(t=>t.y>145);
   spawnT-=dt;if(spawnT<=0){
    let dir=Math.random()<.5?1:-1;
    ships.push({x:dir>0?-60:860,y:150,vx:dir*(110+Math.random()*90),bombT:.9+Math.random()});
    spawnT=Math.max(.9,2.1-active.score/2500);
   }
   ships.forEach(s=>{s.x+=s.vx*dt;s.bombT-=dt;if(s.bombT<=0){mines.push({x:s.x,y:168,vy:145});s.bombT=1.4+Math.random()}});
   ships=ships.filter(s=>s.x>-100&&s.x<900);
   mines.forEach(m=>m.y+=m.vy*dt);
   for(let i=torps.length-1;i>=0;i--){for(let j=ships.length-1;j>=0;j--){if(Math.abs(torps[i].x-ships[j].x)<42&&Math.abs(torps[i].y-ships[j].y)<22){burst(ships[j].x,ships[j].y,18,'#ffe600');torps.splice(i,1);ships.splice(j,1);setScore(active.score+50);tone(300,.12,'sawtooth');break}}}
   for(let i=mines.length-1;i>=0;i--){if(Math.hypot(mines[i].x-sub.x,mines[i].y-sub.y)<26){mines.splice(i,1);lives--;shakeLeft=.25;tone(130,.2,'sawtooth');if(lives<=0)finish('СУБМАРИНА ПОТОПЛЕНА!','СЧЁТ: '+active.score)}else if(mines[i].y>610)mines.splice(i,1)}
  },draw(){
   clearCanvas();ctx.fillStyle='#081c38';ctx.fillRect(0,160,800,440);
   text('SUBMARINE',400,32,17,'#00f5ff');text('LIVES: '+lives,400,64,11,'#ff2bd6');
   ships.forEach(s=>{ctx.fillStyle='#ff8b32';ctx.fillRect(s.x-38,s.y-14,76,24);ctx.fillStyle='#fff';ctx.fillRect(s.x-12,s.y-24,24,10)});
   mines.forEach(m=>{ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(m.x,m.y,10,0,Math.PI*2);ctx.fill()});
   torps.forEach(t=>{ctx.fillStyle='#ffe600';ctx.fillRect(t.x-3,t.y-10,6,18)});
   ctx.fillStyle='#39ff14';ctx.fillRect(sub.x-28,sub.y-12,56,24);ctx.fillRect(sub.x-8,sub.y-22,16,10);
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'ninjaslash',num:'39',title:'NINJA SLASH',icon:'⚔️',cat:'reaction',goalScore:250,
 factory(){
  let enemies=[],spawnT=0,slashDir=0,slashT=0,combo=0,lives=3;
  function attack(dir){
   slashDir=dir;slashT=.14;tone(680,.05);
   let hit=false;
   for(let i=enemies.length-1;i>=0;i--){
    let e=enemies[i];if(e.dir===dir&&Math.abs(e.x-400)<145){
     burst(e.x,440,14,'#00f5ff');enemies.splice(i,1);combo++;setScore(active.score+20+Math.min(30,combo*2));hit=true;break;
    }
   }
   if(!hit){combo=0;tone(200,.06)}
  }
  function key(e){if(e.key==='ArrowLeft'||e.key==='a')attack(-1);if(e.key==='ArrowRight'||e.key==='d')attack(1)}
  function down(e){let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width;attack(mx<400?-1:1)}
  window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',down);
  return{hint:'← / A — УДАР ВЛЕВО • → / D — УДАР ВПРАВО • РУБИ ВРАГОВ В ЗОНЕ АТАКИ!',update(dt){
   if(slashT>0)slashT-=dt;
   spawnT-=dt;if(spawnT<=0){
    let dir=Math.random()<.5?-1:1;
    enemies.push({x:dir<0?20:780,dir,spd:210+Math.min(260,active.score*0.25)});
    spawnT=Math.max(.35,0.95-active.score/2200);
   }
   for(let i=enemies.length-1;i>=0;i--){
    let e=enemies[i];e.x-=e.dir*e.spd*dt;
    if(Math.abs(e.x-400)<28){enemies.splice(i,1);lives--;combo=0;shakeLeft=.22;tone(130,.2,'sawtooth');if(lives<=0)finish('НИНДЗЯ ПОВЕРЖЕН!','СЧЁТ: '+active.score)}
   }
  },draw(){
   clearCanvas();text('NINJA SLASH',400,34,17,'#00f5ff');
   text(`LIVES: ${'♥ '.repeat(lives)}   COMBO: x${combo}`,400,68,11,'#ffe600');
   ctx.fillStyle='#1d233a';ctx.fillRect(0,480,800,120);
   ctx.strokeStyle='#ffffff22';ctx.strokeRect(255,390,290,90);
   ctx.fillStyle='#39ff14';ctx.fillRect(384,415,32,65);
   if(slashT>0){ctx.fillStyle='#00f5ff88';ctx.fillRect(slashDir<0?255:416,410,130,65)}
   enemies.forEach(e=>{ctx.fillStyle='#ff2bd6';ctx.fillRect(e.x-15,420,30,60)});
  },cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'zombiedef',num:'40',title:'ZOMBIE DEFENSE',icon:'🧟',cat:'arcade',goalScore:250,
 factory(){
  let zombies=[],shots=[],spawnT=0,cool=0,hp=100,aimY=300,keys={};
  function move(e){let r=canvas.getBoundingClientRect();aimY=Math.max(90,Math.min(540,(e.clientY-r.top)*600/r.height))}
  function fire(){if(cool<=0){shots.push({x:130,y:aimY});cool=Math.max(.12,.28-active.score/6000);tone(740,.04)}}
  function key(e){if(['ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true;if(e.code==='Space')fire()}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',e=>{move(e);fire()});window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'МЫШЬ / ↑ ↓ — ПРИЦЕЛ • КЛИК / ПРОБЕЛ — ОГОНЬ • УДЕРЖИ БАРРИКАДУ!',update(dt){
   cool=Math.max(0,cool-dt);
   if(keys.ArrowUp||keys.KeyW)aimY=Math.max(90,aimY-340*dt);
   if(keys.ArrowDown||keys.KeyS)aimY=Math.min(540,aimY+340*dt);
   if(keys.Space||keys[' '])fire();
   shots.forEach(s=>s.x+=660*dt);shots=shots.filter(s=>s.x<820);
   spawnT-=dt;if(spawnT<=0){
    let fast=Math.random()<.3;
    zombies.push({x:820,y:110+Math.random()*420,spd:fast?125:70+Math.min(70,active.score*.04),hp:fast?1:2,fast});
    spawnT=Math.max(.38,1.15-active.score/2500);
   }
   for(let i=shots.length-1;i>=0;i--){for(let j=zombies.length-1;j>=0;j--){let z=zombies[j];if(Math.abs(shots[i].x-z.x)<20&&Math.abs(shots[i].y-z.y)<24){shots.splice(i,1);z.hp--;tone(500,.04);if(z.hp<=0){burst(z.x,z.y,12,'#39ff14');zombies.splice(j,1);setScore(active.score+25)}break}}}
   for(let i=zombies.length-1;i>=0;i--){
    let z=zombies[i];z.x-=z.spd*dt;
    if(z.x<=125){zombies.splice(i,1);hp-=20;shakeLeft=.22;tone(130,.2,'sawtooth');if(hp<=0)finish('БАРРИКАДА ПРОРВАНА!','СЧЁТ: '+active.score)}
   }
  },draw(){
   clearCanvas();text('ZOMBIE DEFENSE',400,32,17,'#39ff14');
   text('WALL HP: '+hp+'%',400,64,11,hp<=40?'#ff2bd6':'#ffe600');
   ctx.fillStyle='#4b587c';ctx.fillRect(105,80,20,480);
   ctx.fillStyle='#00f5ff';ctx.fillRect(70,aimY-14,35,28);
   shots.forEach(s=>{ctx.fillStyle='#ffe600';ctx.fillRect(s.x,s.y-3,14,6)});
   zombies.forEach(z=>{ctx.fillStyle=z.fast?'#ff2bd6':'#39ff14';ctx.fillRect(z.x-14,z.y-20,28,40)});
  },cleanup(){canvas.removeEventListener('pointermove',move);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'tetrishard',num:'41',title:'TETRIS HARD',icon:'🟪',cat:'puzzle',goalScore:300,
 factory(){
  const W=10,H=20,S=27,ox=265,oy=28;
  const shapes=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,1],[1,1,1]],[[0,1,0],[1,1,1],[0,1,0]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
  const colors=['#ff2bd6','#ffe600','#00f5ff','#39ff14','#ff8b32','#bd55ff','#ff477e'];
  let board=Array.from({length:H},()=>Array(W).fill(0)),piece=null,drop=0,interval=.35,lines=0;
  function make(){let t=Math.floor(Math.random()*shapes.length);return{shape:shapes[t].map(r=>r.slice()),color:colors[t],x:3,y:0}}
  function collide(p,dx=0,dy=0,sh=p.shape){for(let y=0;y<sh.length;y++)for(let x=0;x<sh[y].length;x++)if(sh[y][x]){let nx=p.x+x+dx,ny=p.y+y+dy;if(nx<0||nx>=W||ny>=H||(ny>=0&&board[ny][nx]))return true}return false}
  function rotate(){let sh=piece.shape[0].map((_,i)=>piece.shape.map(r=>r[i]).reverse());for(let k of [0,-1,1,-2,2])if(!collide(piece,k,0,sh)){piece.shape=sh;piece.x+=k;tone(480);return}}
  function lock(){piece.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v&&piece.y+y>=0)board[piece.y+y][piece.x+x]=piece.color}));let full=board.filter(r=>r.every(Boolean)).length;if(full){board=board.filter(r=>!r.every(Boolean));while(board.length<H)board.unshift(Array(W).fill(0));lines+=full;setScore(active.score+full*200);interval=Math.max(.07,.35-lines*.015);soundSeq([520,780,1040])}piece=make();if(collide(piece))finish('СТАКАН ПЕРЕПОЛНЕН!','ЛИНИЙ: '+lines+' • СЧЁТ: '+active.score)}
  piece=make();
  function key(e){let k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowdown','arrowup',' '].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a'){if(!collide(piece,-1))piece.x--}else if(k==='arrowright'||k==='d'){if(!collide(piece,1))piece.x++}else if(k==='arrowdown'||k==='s'){if(!collide(piece,0,1)){piece.y++;setScore(active.score+2)}}else if(k==='arrowup'||k==='w')rotate();else if(k===' '){while(!collide(piece,0,1))piece.y++;lock()}}
  window.addEventListener('keydown',key);
  return{hint:'← → — ДВИЖЕНИЕ • ↑ — ПОВОРОТ • ПРОБЕЛ — СБРОС • СКОРОСТНОЙ РЕЖИМ!',update(dt){drop+=dt;if(drop>interval){drop=0;if(!collide(piece,0,1))piece.y++;else lock()}},draw(){clearCanvas();text('TETRIS HARD',400,18,16,'#ff2bd6');for(let y=0;y<H;y++)for(let x=0;x<W;x++){ctx.fillStyle=board[y][x]||'#140e26';ctx.fillRect(ox+x*S,oy+y*S,S-1,S-1)}piece.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v){ctx.fillStyle=piece.color;ctx.fillRect(ox+(piece.x+x)*S,oy+(piece.y+y)*S,S-1,S-1)}}));text('LINES '+lines,575,100,12,'#ffe600')},cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'drmario',num:'42',title:'DR. MARIO',icon:'💊',cat:'puzzle',goalScore:250,
 factory(){
  const W=8,H=14,S=34,ox=264,oy=80,cols=['#ff2bd6','#ffe600','#00f5ff'];
  let grid=Array.from({length:H},()=>Array(W).fill(null)),pill=null,drop=0,viruses=8;
  for(let i=0;i<viruses;i++){let x,y;do{x=Math.floor(Math.random()*W);y=5+Math.floor(Math.random()*(H-5))}while(grid[y][x]);grid[y][x]={c:cols[i%3],v:true}}
  function newPill(){pill={x:3,y:0,c1:cols[Math.floor(Math.random()*3)],c2:cols[Math.floor(Math.random()*3)],vert:false}}
  newPill();
  function cells(p){return p.vert?[{x:p.x,y:p.y,c:p.c1},{x:p.x,y:p.y+1,c:p.c2}]:[{x:p.x,y:p.y,c:p.c1},{x:p.x+1,y:p.y,c:p.c2}]}
  function valid(p,dx=0,dy=0){return cells(p).every(c=>{let nx=c.x+dx,ny=c.y+dy;return nx>=0&&nx<W&&ny>=0&&ny<H&&!grid[ny][nx]})}
  function clearMatches(){
   let toDel=new Set();
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!grid[y][x])continue;let c=grid[y][x].c;
    if(x<=W-4&&[0,1,2,3].every(k=>grid[y][x+k]?.c===c))[0,1,2,3].forEach(k=>toDel.add(y+','+(x+k)));
    if(y<=H-4&&[0,1,2,3].every(k=>grid[y+k][x]?.c===c))[0,1,2,3].forEach(k=>toDel.add((y+k)+','+x));
   }
   if(toDel.size){toDel.forEach(s=>{let[y,x]=s.split(',').map(Number);if(grid[y][x]?.v)viruses--;grid[y][x]=null});setScore(active.score+toDel.size*35);tone(780,.09);return true}
   return false;
  }
  function lock(){cells(pill).forEach(c=>grid[c.y][c.x]={c:c.c,v:false});while(clearMatches()){for(let y=H-2;y>=0;y--)for(let x=0;x<W;x++)if(grid[y][x]&&!grid[y][x].v&&!grid[y+1][x]){grid[y+1][x]=grid[y][x];grid[y][x]=null}}if(viruses<=0){finish('ПОБЕДА!','ВСЕ ВИРУСЫ УНИЧТОЖЕНЫ • СЧЁТ: '+active.score);return}newPill();if(!valid(pill))finish('КОЛБА ЗАПОЛНЕНА!','СЧЁТ: '+active.score)}
  function key(e){let k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowdown','arrowup',' '].includes(k))e.preventDefault();if((k==='arrowleft'||k==='a')&&valid(pill,-1,0))pill.x--;else if((k==='arrowright'||k==='d')&&valid(pill,1,0))pill.x++;else if((k==='arrowdown'||k==='s')&&valid(pill,0,1))pill.y++;else if(k==='arrowup'||k==='w'||k===' '){let old=pill.vert;pill.vert=!pill.vert;if(!valid(pill))pill.vert=old;else tone(520,.04)}}
  window.addEventListener('keydown',key);
  return{hint:'← → — СДВИГ • ↑ / ПРОБЕЛ — ПОВОРОТ КАПСУЛЫ • СОБЕРИ 4 В РЯД ПРОТИВ ВИРУСОВ!',update(dt){drop+=dt;if(drop>.55){drop=0;if(valid(pill,0,1))pill.y++;else lock()}},draw(){clearCanvas();text('DR. MARIO • VIRUSES: '+viruses,400,36,15,'#00f5ff');ctx.strokeStyle='#00f5ff';ctx.strokeRect(ox-3,oy-3,W*S+6,H*S+6);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let g=grid[y][x];if(g){ctx.fillStyle=g.c;ctx.fillRect(ox+x*S+2,oy+y*S+2,S-4,S-4);if(g.v){ctx.fillStyle='#050510';ctx.fillRect(ox+x*S+9,oy+y*S+10,5,5);ctx.fillRect(ox+x*S+20,oy+y*S+10,5,5)}}}cells(pill).forEach(c=>{ctx.fillStyle=c.c;ctx.fillRect(ox+c.x*S+2,oy+c.y*S+2,S-4,S-4)})},cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'columns',num:'43',title:'COLUMNS',icon:'💠',cat:'puzzle',goalScore:250,
 factory(){
  const W=6,H=13,S=38,ox=286,oy=65,cols=['#ff2bd6','#ffe600','#00f5ff','#39ff14','#ff8b32'];
  let grid=Array.from({length:H},()=>Array(W).fill(null)),col=null,drop=0;
  function spawn(){col={x:2,y:0,gems:[0,1,2].map(()=>cols[Math.floor(Math.random()*cols.length)])}}
  spawn();
  function match(){
   let del=new Set(),dirs=[[1,0],[0,1],[1,1],[1,-1]];
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let c=grid[y][x];if(!c)continue;
    for(let[dx,dy] of dirs){if(grid[y+dy]?.[x+dx]===c&&grid[y+dy*2]?.[x+dx*2]===c){for(let k=0;k<3;k++)del.add((y+dy*k)+','+(x+dx*k))}}
   }
   if(!del.size)return false;
   del.forEach(s=>{let[y,x]=s.split(',').map(Number);grid[y][x]=null});
   for(let x=0;x<W;x++){let st=[];for(let y=H-1;y>=0;y--)if(grid[y][x])st.push(grid[y][x]);for(let y=H-1;y>=0;y--)grid[y][x]=st[H-1-y]||null}
   setScore(active.score+del.size*30);tone(820,.08);return true;
  }
  function lock(){for(let i=0;i<3;i++)if(col.y+i>=0)grid[col.y+i][col.x]=col.gems[i];while(match()){}spawn();if(grid[2][col.x])finish('КОЛОННА ЗАПОЛНЕНА!','СЧЁТ: '+active.score)}
  function key(e){let k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowdown','arrowup',' '].includes(k))e.preventDefault();if((k==='arrowleft'||k==='a')&&col.x>0&&!grid[col.y+2][col.x-1])col.x--;else if((k==='arrowright'||k==='d')&&col.x<W-1&&!grid[col.y+2][col.x+1])col.x++;else if(k==='arrowup'||k==='w'||k===' '){col.gems.unshift(col.gems.pop());tone(560,.04)}else if(k==='arrowdown'||k==='s'){if(col.y+3<H&&!grid[col.y+3][col.x])col.y++;else lock()}}
  window.addEventListener('keydown',key);
  return{hint:'← → — ДВИЖЕНИЕ • ↑ / ПРОБЕЛ — СМЕНИТЬ ПОРЯДОК КАМНЕЙ • СОБЕРИ 3 В ЛИНИЮ',update(dt){drop+=dt;if(drop>.48){drop=0;if(col.y+3<H&&!grid[col.y+3][col.x])col.y++;else lock()}},draw(){clearCanvas();text('COLUMNS',400,34,17,'#ffe600');ctx.strokeStyle='#7a3cff';ctx.strokeRect(ox-3,oy-3,W*S+6,H*S+6);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x]){ctx.fillStyle=grid[y][x];ctx.fillRect(ox+x*S+3,oy+y*S+3,S-6,S-6)}col.gems.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(ox+col.x*S+3,oy+(col.y+i)*S+3,S-6,S-6)})},cleanup(){window.removeEventListener('keydown',key)}}
 }
});
registerGame({
 id:'lightsout',num:'44',title:'LIGHTS OUT',icon:'💡',cat:'puzzle',goalScore:250,
 factory(){
  const N=5,S=82,ox=195,oy=115;let grid=Array.from({length:N},()=>Array(N).fill(0)),moves=0,level=1;
  function flip(x,y){[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{let nx=x+dx,ny=y+dy;if(nx>=0&&nx<N&&ny>=0&&ny<N)grid[ny][nx]^=1})}
  function initLevel(){
   grid=Array.from({length:N},()=>Array(N).fill(0));moves=0;
   for(let i=0;i<3+level*2;i++)flip(Math.floor(Math.random()*N),Math.floor(Math.random()*N));
   if(grid.flat().every(v=>v===0))flip(2,2);
  }
  initLevel();
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   let x=Math.floor((mx-ox)/S),y=Math.floor((my-oy)/S);
   if(x>=0&&x<N&&y>=0&&y<N){
    flip(x,y);moves++;tone(520,.05);
    if(grid.flat().every(v=>v===0)){setScore(active.score+Math.max(100,400-moves*15));level++;victoryJingle();initLevel()}
   }
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО ПЛИТКАМ И ПОГАСИ ВСЕ ОГНИ (КЛИК МЕНЯЕТ СОСЕДЕЙ КРЕСТОМ)',update(){},draw(){
   clearCanvas();text('LIGHTS OUT • LVL '+level,400,42,17,'#ffe600');text('ХОДОВ: '+moves,400,78,12,'#00f5ff');
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let on=grid[y][x];ctx.fillStyle=on?'#ffe600':'#161933';ctx.fillRect(ox+x*S+4,oy+y*S+4,S-8,S-8);
    ctx.strokeStyle=on?'#fff':'#49356e';ctx.lineWidth=2;ctx.strokeRect(ox+x*S+4,oy+y*S+4,S-8,S-8);
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'memmatrix',num:'45',title:'MEMORY MATRIX',icon:'🧠',cat:'puzzle',goalScore:250,
 factory(){
  const N=5,S=82,ox=195,oy=115;let target=new Set(),picked=new Set(),showT=1.4,round=1,lives=3;
  function nextRound(){
   target.clear();picked.clear();showT=1.35;
   let cnt=Math.min(14,3+round);
   while(target.size<cnt)target.add(Math.floor(Math.random()*N*N));
  }
  nextRound();
  function down(e){
   if(showT>0)return;
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   let x=Math.floor((mx-ox)/S),y=Math.floor((my-oy)/S);
   if(x<0||x>=N||y<0||y>=N)return;
   let idx=y*N+x;if(picked.has(idx))return;
   picked.add(idx);
   if(target.has(idx)){
    tone(720,.05);
    if([...target].every(v=>picked.has(v))){setScore(active.score+round*60);round++;victoryJingle();nextRound()}
   }else{
    lives--;shakeLeft=.2;tone(160,.2,'sawtooth');
    if(lives<=0)finish('ПАМЯТЬ ПОДВЕЛА!','РАУНД: '+round+' • СЧЁТ: '+active.score);
    else nextRound();
   }
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'ЗАПОМНИ ПОДСВЕЧЕННЫЕ КЛЕТКИ МАТРИЦЫ И ОТКРОЙ ИХ ПО ПАМЯТИ!',update(dt){if(showT>0)showT=Math.max(0,showT-dt)},draw(){
   clearCanvas();text('MEMORY MATRIX • ROUND '+round,400,40,16,'#00f5ff');
   text(showT>0?'ЗАПОМИНАЙ...':`LIVES: ${'♥ '.repeat(lives)}`,400,76,12,'#ffe600');
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let idx=y*N+x,lit=(showT>0&&target.has(idx))||(picked.has(idx)&&target.has(idx)),err=picked.has(idx)&&!target.has(idx);
    ctx.fillStyle=err?'#ff2bd6':lit?'#39ff14':'#161933';ctx.fillRect(ox+x*S+4,oy+y*S+4,S-8,S-8);
    ctx.strokeStyle='#00f5ff55';ctx.strokeRect(ox+x*S+4,oy+y*S+4,S-8,S-8);
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});
registerGame({
 id:'minespro',num:'46',title:'MINESWEEPER PRO',icon:'🚩',cat:'puzzle',goalScore:300,
 factory(){
  const W=12,H=10,C=46,OX=124,OY=82,MINES=20;let board=[],started=false,ended=false,opened=0,flags=0;
  for(let y=0;y<H;y++){board[y]=[];for(let x=0;x<W;x++)board[y][x]={mine:false,open:false,flag:false,count:0}}
  function neigh(x,y){let a=[];for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){let nx=x+xx,ny=y+yy;if((xx||yy)&&nx>=0&&nx<W&&ny>=0&&ny<H)a.push(board[ny][nx])}return a}
  function setup(sx,sy){let pool=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Math.abs(x-sx)>1||Math.abs(y-sy)>1)pool.push(board[y][x]);for(let i=0;i<MINES;i++)pool.splice(Math.floor(Math.random()*pool.length),1)[0].mine=true;for(let y=0;y<H;y++)for(let x=0;x<W;x++)board[y][x].count=neigh(x,y).filter(c=>c.mine).length;started=true}
  function reveal(x,y){let c=board[y][x];if(c.open||c.flag||ended)return;if(c.mine){c.open=true;ended=true;board.flat().forEach(t=>{if(t.mine)t.open=true});finish('ВЗРЫВ НА ПОЛЕ!','ОТКРЫТО КЛЕТОК: '+opened);return}let st=[{x,y}];while(st.length){let p=st.pop(),t=board[p.y][p.x];if(t.open||t.flag||t.mine)continue;t.open=true;opened++;if(t.count===0)for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){let nx=p.x+xx,ny=p.y+yy;if(nx>=0&&nx<W&&ny>=0&&ny<H&&!board[ny][nx].open)st.push({x:nx,y:ny})}}setScore(opened*10);if(opened===W*H-MINES){ended=true;setScore(opened*10+400);finish('ПОБЕДА!','ВСЕ 20 МИН ОБЕЗВРЕЖЕНЫ!')}}
  function down(e){let r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*800/r.width-OX)/C),y=Math.floor(((e.clientY-r.top)*600/r.height-OY)/C);if(x<0||x>=W||y<0||y>=H||ended)return;e.preventDefault();if(e.button===2){let c=board[y][x];if(!c.open){c.flag=!c.flag;flags+=c.flag?1:-1;tone(c.flag?720:360,.04)}return}if(!started)setup(x,y);reveal(x,y);tone(500,.03)}
  function ctxM(e){e.preventDefault()}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('contextmenu',ctxM);
  return{hint:'ЛКМ — ОТКРЫТЬ • ПКМ — ФЛАЖОК • ПРОФИ-ПОЛЕ 12×10 (20 МИН)',update(){},draw(){clearCanvas();text('MINESWEEPER PRO',400,34,16,'#ffe600');text(`FLAGS: ${flags}/20   OPEN: ${opened}/100`,400,64,10,'#00f5ff');const cols=',#00f5ff,#39ff14,#ffe600,#ff8b32,#ff2bd6,#bd55ff'.split(',');for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=board[y][x],px=OX+x*C,py=OY+y*C;ctx.fillStyle=c.open?(c.mine?'#5b182b':'#17243b'):'#465477';ctx.fillRect(px+2,py+2,C-4,C-4);if(c.open&&c.mine)text('✹',px+C/2,py+33,22,'#ff2bd6');else if(c.flag)text('⚑',px+C/2,py+33,22,'#ffe600');else if(c.open&&c.count)text(String(c.count),px+C/2,py+32,18,cols[c.count]||'#fff')}},cleanup(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('contextmenu',ctxM)}}
 }
});

registerGame({
 id:'sokoban',num:'47',title:'SOKOBAN',icon:'📦',cat:'puzzle',goalScore:200,
 factory(){
  const levels=[
   ['#######','#.....#','#.$@$.#','#..*..#','#.....#','#######'],
   ['########','#..#...#','#.$..$.#','#..##..#','#.*..*.#','#..@...#','########'],
   ['########','#.*..*.#','#..$...#','#...$..#','#..@...#','########']
  ];
  let lvl=0,grid=[],targets=[],p={x:0,y:0},moves=0;
  function load(n){
   const raw=levels[n%levels.length];grid=[];targets=[];moves=0;
   raw.forEach((row,y)=>{grid[y]=[];row.split('').forEach((ch,x)=>{if(ch==='#' )grid[y][x]=1;else{grid[y][x]=0;if(ch==='*'||ch==='.'){if(ch==='*')targets.push({x,y})}if(ch==='$')grid[y][x]=2;if(ch==='@')p={x,y}}})});
  }
  load(0);
  function key(e){
   let k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','r'].includes(k))e.preventDefault();
   if(k==='r'||k==='к'||e.code==='KeyR'){load(lvl);tone(240,.08);return}
   let d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];
   if(!d)return;
   let nx=p.x+d[0],ny=p.y+d[1];if(!grid[ny]||grid[ny][nx]===1)return;
   if(grid[ny][nx]===2){let bx=nx+d[0],by=ny+d[1];if(!grid[by]||grid[by][bx]!==0)return;grid[by][bx]=2;grid[ny][nx]=0}
   p.x=nx;p.y=ny;moves++;tone(460,.03);
   if(targets.every(t=>grid[t.y][t.x]===2)){setScore(active.score+Math.max(150,350-moves*5));lvl++;victoryJingle();load(lvl)}
  }
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — ТОЛКАТЬ ЯЩИКИ НА КРЕСТИКИ • R — СБРОСИТЬ УРОВЕНЬ',update(){},draw(){
   clearCanvas();text('SOKOBAN • LEVEL '+(lvl+1),400,36,17,'#ffe600');text('ХОДОВ: '+moves+' (R — СБРОС)',400,68,11,'#00f5ff');
   const S=56,ox=400-(grid[0].length*S)/2,oy=110;
   for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++){
    let px=ox+x*S,py=oy+y*S,v=grid[y][x],isT=targets.some(t=>t.x===x&&t.y===y);
    ctx.fillStyle=v===1?'#4b587c':'#12162b';ctx.fillRect(px+1,py+1,S-2,S-2);
    if(isT){ctx.strokeStyle='#39ff14';ctx.lineWidth=3;ctx.strokeRect(px+14,py+14,S-28,S-28)}
    if(v===2){ctx.fillStyle=isT?'#39ff14':'#ff8b32';ctx.fillRect(px+6,py+6,S-12,S-12)}
   }
   ctx.fillStyle='#00f5ff';ctx.beginPath();ctx.arc(ox+p.x*S+S/2,oy+p.y*S+S/2,18,0,Math.PI*2);ctx.fill();
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'colorflood',num:'48',title:'COLOR FLOOD',icon:'🎨',cat:'puzzle',goalScore:250,
 factory(){
  const N=10,S=40,ox=200,oy=80,cols=['#ff2bd6','#ffe600','#00f5ff','#39ff14','#ff8b32'];
  let grid=[],left=20,stage=1;
  function init(){grid=Array.from({length:N},()=>Array.from({length:N},()=>Math.floor(Math.random()*cols.length)));left=20}
  init();
  function flood(target){
   let start=grid[0][0];if(start===target)return;
   let st=[[0,0]],vis=new Set();
   while(st.length){
    let[x,y]=st.pop(),k=x+','+y;if(vis.has(k)||x<0||x>=N||y<0||y>=N||grid[y][x]!==start)continue;
    vis.add(k);grid[y][x]=target;st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
   }
   left--;tone(560,.05);
   if(grid.flat().every(v=>v===target)){setScore(active.score+150+left*15);stage++;victoryJingle();init()}
   else if(left<=0)finish('ХОДЫ ЗАКОНЧИЛИСЬ!','ЭТАП: '+stage+' • СЧЁТ: '+active.score);
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   if(my>=505&&my<=565){let idx=Math.floor((mx-215)/76);if(idx>=0&&idx<cols.length)flood(idx)}
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'ВЫБИРАЙ ЦВЕТ ВНИЗУ, ЧТОБЫ ЗАЛИТЬ ВСЁ ПОЛЕ ИЗ ВЕРХНЕГО ЛЕВОГО УГЛА',update(){},draw(){
   clearCanvas();text('COLOR FLOOD • STAGE '+stage,400,34,16,'#00f5ff');text('ОСТАЛОСЬ ХОДОВ: '+left,400,64,11,'#ffe600');
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){ctx.fillStyle=cols[grid[y][x]];ctx.fillRect(ox+x*S,oy+y*S,S-1,S-1)}
   cols.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(215+i*76,505,64,54);ctx.strokeStyle='#fff';ctx.strokeRect(215+i*76,505,64,54)});
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'slide15',num:'49',title:'SLIDE 15',icon:'🧩',cat:'puzzle',goalScore:250,
 factory(){
  const S=105,ox=190,oy=95;let tiles=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0],moves=0;
  function swap(i,j){[tiles[i],tiles[j]]=[tiles[j],tiles[i]]}
  function neighbors(idx){let r=Math.floor(idx/4),c=idx%4,a=[];if(r>0)a.push(idx-4);if(r<3)a.push(idx+4);if(c>0)a.push(idx-1);if(c<3)a.push(idx+1);return a}
  for(let k=0;k<120;k++){let z=tiles.indexOf(0),nb=neighbors(z);swap(z,nb[Math.floor(Math.random()*nb.length)])}
  function moveTile(idx){
   let z=tiles.indexOf(0);if(!neighbors(z).includes(idx))return;
   swap(z,idx);moves++;tone(540,.04);
   if(tiles.slice(0,15).every((v,i)=>v===i+1)){setScore(Math.max(200,1000-moves*5));finish('ПЯТНАШКИ СОБРАНЫ!','ХОДОВ: '+moves+' • СЧЁТ: '+active.score)}
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   let c=Math.floor((mx-ox)/S),row=Math.floor((my-oy)/S);
   if(c>=0&&c<4&&row>=0&&row<4)moveTile(row*4+c);
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО ПЛИТКАМ РЯДОМ С ПУСТОЙ КЛЕТКОЙ • ВЫСТРОЙ ЧИСЛА 1–15',update(){},draw(){
   clearCanvas();text('SLIDE 15 (ПЯТНАШКИ)',400,38,17,'#ffe600');text('ХОДОВ: '+moves,400,72,12,'#00f5ff');
   tiles.forEach((v,i)=>{
    if(!v)return;let x=ox+(i%4)*S,y=oy+Math.floor(i/4)*S,ok=v===i+1;
    ctx.fillStyle=ok?'#143b2a':'#1c183d';ctx.fillRect(x+4,y+4,S-8,S-8);
    ctx.strokeStyle=ok?'#39ff14':'#00f5ff';ctx.lineWidth=2;ctx.strokeRect(x+4,y+4,S-8,S-8);
    text(String(v),x+S/2,y+S/2+10,24,'#fff');
   });
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'pipes',num:'50',title:'PIPE CONNECT',icon:'🔧',cat:'puzzle',goalScore:250,
 factory(){
  const N=5,S=82,ox=195,oy=105;let grid=[],level=1,rotations=0;
  function build(){
   grid=Array.from({length:N},()=>Array.from({length:N},()=>({t:Math.random()<.55?'I':'L',r:Math.floor(Math.random()*4),wet:false})));
   let x=0,y=0,path=[[0,0]];
   while(x<N-1||y<N-1){if(x<N-1&&(y===N-1||Math.random()<.5))x++;else y++;path.push([x,y])}
   path.forEach(([px,py],i)=>{
    let prev=path[i-1]||[-1,0],next=path[i+1]||[N,N-1];
    let straight=(prev[0]===next[0]||prev[1]===next[1]);
    grid[py][px]={t:straight?'I':'L',r:Math.floor(Math.random()*4),wet:false};
   });
   rotations=0;checkFlow();
  }
  function openings(cell){
   if(cell.t==='I')return cell.r%2===0?[1,0,1,0]:[0,1,0,1];
   return[[1,1,0,0],[0,1,1,0],[0,0,1,1],[1,0,0,1]][cell.r%4];
  }
  function checkFlow(){
   grid.flat().forEach(c=>c.wet=false);
   if(!openings(grid[0][0])[3])return false;
   let st=[[0,0]],dirs=[[0,-1,2],[1,0,3],[0,1,0],[-1,0,1]];
   grid[0][0].wet=true;
   while(st.length){
    let[x,y]=st.pop(),op=openings(grid[y][x]);
    dirs.forEach(([dx,dy,opp],d)=>{
     let nx=x+dx,ny=y+dy;
     if(op[d]&&nx>=0&&nx<N&&ny>=0&&ny<N&&!grid[ny][nx].wet&&openings(grid[ny][nx])[opp]){grid[ny][nx].wet=true;st.push([nx,ny])}
    });
   }
   return grid[N-1][N-1].wet&&openings(grid[N-1][N-1])[1];
  }
  build();
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   let x=Math.floor((mx-ox)/S),y=Math.floor((my-oy)/S);
   if(x>=0&&x<N&&y>=0&&y<N){
    grid[y][x].r=(grid[y][x].r+1)%4;rotations++;tone(520,.04);
    if(checkFlow()){setScore(active.score+Math.max(150,350-rotations*8));level++;victoryJingle();setTimeout(build,350)}
   }
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО ТРУБАМ, ЧТОБЫ СОЕДИНИТЬ ВХОД СЛЕВА СВЕРХУ И ВЫХОД СПРАВА СНИЗУ',update(){},draw(){
   clearCanvas();text('PIPE CONNECT • LVL '+level,400,38,17,'#00f5ff');
   text('IN ►',145,oy+48,12,'#39ff14');text('► OUT',655,oy+(N-1)*S+48,12,'#ffe600');
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let c=grid[y][x],px=ox+x*S,py=oy+y*S,cx=px+S/2,cy=py+S/2,op=openings(c);
    ctx.fillStyle='#141830';ctx.fillRect(px+3,py+3,S-6,S-6);
    ctx.strokeStyle=c.wet?'#00f5ff':'#7a3cff';ctx.lineWidth=14;ctx.beginPath();
    if(op[0]){ctx.moveTo(cx,cy);ctx.lineTo(cx,py+4)}
    if(op[1]){ctx.moveTo(cx,cy);ctx.lineTo(px+S-4,cy)}
    if(op[2]){ctx.moveTo(cx,cy);ctx.lineTo(cx,py+S-4)}
    if(op[3]){ctx.moveTo(cx,cy);ctx.lineTo(px+4,cy)}
    ctx.stroke();
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

