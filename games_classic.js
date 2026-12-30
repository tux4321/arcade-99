registerGame({
 id:'tetris',num:'01',title:'BLOCK PUZZLE',icon:'🟦',cat:'puzzle',goalScore:200,
 factory(){
  const W=10,H=20,S=27,ox=265,oy=28;
  const shapes=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]];
  const colors=['#00e5ff','#ffe600','#bd55ff','#ff8b32','#477dff','#48ff72','#ff4f86'];
  let board=Array.from({length:H},()=>Array(W).fill(0)),piece=null,drop=0,interval=.65,lines=0;
  function make(){let t=Math.floor(Math.random()*7);return{shape:shapes[t].map(r=>r.slice()),color:colors[t],x:3,y:0}}
  function collide(p,dx=0,dy=0,shape=p.shape){for(let y=0;y<shape.length;y++)for(let x=0;x<shape[y].length;x++)if(shape[y][x]){let nx=p.x+x+dx,ny=p.y+y+dy;if(nx<0||nx>=W||ny>=H||(ny>=0&&board[ny][nx]))return true}return false}
  function rotate(){let r=p=>p[0].map((_,i)=>p.map(row=>row[i]).reverse());let sh=r(piece.shape);for(let k of [0,-1,1,-2,2])if(!collide(piece,k,0,sh)){piece.shape=sh;piece.x+=k;tone(440);return}}
  function lock(){piece.shape.forEach((row,y)=>row.forEach((v,x)=>{if(v&&piece.y+y>=0)board[piece.y+y][piece.x+x]=piece.color}));let full=board.filter(r=>r.every(Boolean)).length;if(full){board=board.filter(r=>!r.every(Boolean));while(board.length<H)board.unshift(Array(W).fill(0));lines+=full;setScore(lines*100);interval=Math.max(.09,.65-lines*.025);soundSeq([500,700,950])}piece=make();if(collide(piece)){finish('ИГРА ОКОНЧЕНА','СЧЁТ: '+active.score)}}
  piece=make();
  function key(e){let k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowdown','arrowup',' ','a','d','s','w'].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a'){if(!collide(piece,-1))piece.x--}else if(k==='arrowright'||k==='d'){if(!collide(piece,1))piece.x++}else if(k==='arrowdown'||k==='s'){if(!collide(piece,0,1)){piece.y++;setScore(active.score+1)}}else if(k==='arrowup'||k==='w'){rotate()}else if(k===' '){while(!collide(piece,0,1))piece.y++;lock()}}
  window.addEventListener('keydown',key);
  return{hint:'← → ДВИЖЕНИЕ • ↑ ПОВОРОТ • ↓ УСКОРИТЬ • ПРОБЕЛ — СБРОСИТЬ',update(dt){drop+=dt;if(drop>interval){drop=0;if(!collide(piece,0,1))piece.y++;else lock()}},draw(){clearCanvas();text('BLOCK PUZZLE',400,18,16,'#ffe600');for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=board[y][x];ctx.fillStyle=v||'#111126';ctx.fillRect(ox+x*S,oy+y*S,S-1,S-1);if(v){ctx.strokeStyle='#ffffff55';ctx.strokeRect(ox+x*S+2,oy+y*S+2,S-5,S-5)}}piece.shape.forEach((r,y)=>r.forEach((v,x)=>{if(v){ctx.fillStyle=piece.color;ctx.fillRect(ox+(piece.x+x)*S,oy+(piece.y+y)*S,S-1,S-1);ctx.strokeStyle='#ffffff88';ctx.strokeRect(ox+(piece.x+x)*S+2,oy+(piece.y+y)*S+2,S-5,S-5)}}));text('LINES '+lines,570,100,12,'#00f5ff')},cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'pacman',num:'02',title:'DOT EATER',icon:'🟡',cat:'arcade',goalScore:250,
 factory(){
  const map=['###################','#........#........#','#.##.###.#.###.##.#','#.................#','#.##.#.#####.#.##.#','#....#...#...#....#','####.###.#.###.####','   #.#.......#.#   ','####.#.## ##.#.####','     ..#   #..     ','####.#.#####.#.####','   #.#.......#.#   ','####.#.#####.#.####','#.................#','#.##.###.#.###.##.#','#........#........#','###################'];
  const tile=28,ox=134,oy=62,rows=map.length,cols=map[0].length;
  let dots=map.map(r=>r.split('').map(c=>c==='.'?1:0)),player={x:1,y:1,dir:[0,0],want:[0,0],move:0},ghosts=[{x:17,y:1,c:'#ff4a65',t:0},{x:17,y:15,c:'#4de8ff',t:.4}],lives=3,remain=dots.flat().reduce((a,b)=>a+b,0);
  function wall(x,y){return y<0||y>=rows||x<0||x>=cols||map[y][x]==='#'}
  function key(e){let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[e.key];if(d){e.preventDefault();player.want=d}}
  window.addEventListener('keydown',key);
  function moveEntity(ent,dir){let nx=ent.x+dir[0],ny=ent.y+dir[1];if(!wall(nx,ny)){ent.x=nx;ent.y=ny;return true}return false}
  function ghostStep(g){
   let dirs=[[1,0],[-1,0],[0,1],[0,-1]];
   let opts=dirs.filter(d=>!wall(g.x+d[0],g.y+d[1]));
   if(!opts.length)return;
   opts.sort((a,b)=>(Math.abs(g.x+a[0]-player.x)+Math.abs(g.y+a[1]-player.y))-(Math.abs(g.x+b[0]-player.x)+Math.abs(g.y+b[1]-player.y)));
   moveEntity(g,Math.random()<.78?opts[0]:opts[Math.floor(Math.random()*opts.length)]);
  }
  function loseLife(){lives--;tone(180,.25,'sawtooth');if(lives<=0)finish('ПРИЗРАКИ ПОБЕДИЛИ','СЧЁТ: '+active.score);else{player.x=1;player.y=1;ghosts[0].x=17;ghosts[0].y=1;ghosts[1].x=17;ghosts[1].y=15}}
  return{hint:'СТРЕЛКИ / WASD — ДВИЖЕНИЕ • СОБЕРИ ВСЕ ТОЧКИ • 3 ЖИЗНИ',update(dt){player.move+=dt;if(player.move>.115){player.move=0;if(!wall(player.x+player.want[0],player.y+player.want[1]))player.dir=player.want;moveEntity(player,player.dir);if(dots[player.y][player.x]){dots[player.y][player.x]=0;remain--;setScore(active.score+10);tone(620,.045)}if(remain===0)finish('ПОБЕДА!','ЛАБИРИНТ ОЧИЩЕН!')}ghosts.forEach(g=>{g.t+=dt;if(g.t>.29){g.t=0;ghostStep(g)}if(g.x===player.x&&g.y===player.y)loseLife()})},draw(){clearCanvas();text('DOT EATER',400,28,16,'#ffe600');for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let px=ox+x*tile,py=oy+y*tile;if(wall(x,y)){ctx.fillStyle='#172c91';ctx.fillRect(px,py,tile-1,tile-1);ctx.strokeStyle='#00bfff';ctx.strokeRect(px+3,py+3,tile-7,tile-7)}else if(dots[y][x]){ctx.fillStyle='#ffe9a8';ctx.fillRect(px+12,py+12,5,5)}}ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(ox+player.x*tile+14,oy+player.y*tile+14,10,0,Math.PI*2);ctx.fill();ghosts.forEach(g=>{ctx.fillStyle=g.c;ctx.beginPath();ctx.arc(ox+g.x*tile+14,oy+g.y*tile+14,10,Math.PI,0);ctx.lineTo(ox+g.x*tile+24,oy+g.y*tile+26);ctx.lineTo(ox+g.x*tile+4,oy+g.y*tile+26);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(ox+g.x*tile+8,oy+g.y*tile+10,4,5);ctx.fillRect(ox+g.x*tile+16,oy+g.y*tile+10,4,5)});text('LIVES '+lives,400,570,12,'#ff4a65')},cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'snake',num:'04',title:'SNAKE',icon:'🐍',cat:'arcade',goalScore:80,
 factory(){
  const cols=25,rows=18,cell=28,ox=50,oy=48;let snake=[{x:12,y:9},{x:11,y:9},{x:10,y:9}],dir={x:1,y:0},next={x:1,y:0},food,elapsed=0,speed=.12;
  function spawn(){do{food={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)}}while(snake.some(s=>s.x===food.x&&s.y===food.y))}spawn();
  function key(e){let d={ArrowUp:{x:0,y:-1},w:{x:0,y:-1},ArrowDown:{x:0,y:1},s:{x:0,y:1},ArrowLeft:{x:-1,y:0},a:{x:-1,y:0},ArrowRight:{x:1,y:0},d:{x:1,y:0}}[e.key];if(d){e.preventDefault();if(d.x!==-dir.x||d.y!==-dir.y)next=d}}
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — ПОВОРОТ • СОБИРАЙ ЕДУ • НЕ ВРЕЗАЙСЯ!',update(dt){elapsed+=dt;if(elapsed<speed)return;elapsed=0;dir=next;let head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.x>=cols||head.y<0||head.y>=rows||snake.some((s,i)=>i<snake.length-1&&s.x===head.x&&s.y===head.y)){finish('ЗМЕЙКА ПОГИБЛА','СЧЁТ: '+active.score);return}snake.unshift(head);if(head.x===food.x&&head.y===food.y){setScore(active.score+10);tone(720,.07);spawn();speed=Math.max(.055,speed-.002)}else snake.pop()},draw(){clearCanvas();text('SNAKE',400,28,16,'#39ff14');ctx.strokeStyle='#34435d';for(let x=0;x<=cols;x++)ctx.beginPath(),ctx.moveTo(ox+x*cell,oy),ctx.lineTo(ox+x*cell,oy+rows*cell),ctx.stroke();for(let y=0;y<=rows;y++)ctx.beginPath(),ctx.moveTo(ox,oy+y*cell),ctx.lineTo(ox+cols*cell,oy+y*cell),ctx.stroke();ctx.fillStyle='#ff3e6c';ctx.fillRect(ox+food.x*cell+5,oy+food.y*cell+5,18,18);snake.forEach((s,i)=>{ctx.fillStyle=i?'#00b978':'#39ff14';ctx.fillRect(ox+s.x*cell+2,oy+s.y*cell+2,cell-4,cell-4);if(!i){ctx.fillStyle='#07120b';ctx.fillRect(ox+s.x*cell+7,oy+s.y*cell+7,4,4);ctx.fillRect(ox+s.x*cell+17,oy+s.y*cell+7,4,4)}})},cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'dino',num:'05',title:'DINO RUNNER',icon:'🦖',cat:'reaction',goalScore:200,
 factory(){
  const ground=485,player={x:125,y:ground-52,w:44,h:52,vy:0,onGround:true};
  let obstacles=[],timer=0,world=0,speed=270,score=0,clouds=[{x:140,y:90},{x:470,y:145},{x:700,y:70}],duck=false;
  function jump(){if(player.onGround){player.vy=-580;player.onGround=false;tone(460,.07)}}
  function key(e){if(e.code==='Space'||e.key==='ArrowUp'||e.key==='w'){e.preventDefault();jump()}if(e.key==='ArrowDown'||e.key==='s'){e.preventDefault();duck=true}}
  function keyup(e){if(e.key==='ArrowDown'||e.key==='s')duck=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',keyup);canvas.addEventListener('pointerdown',jump);
  function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
  return{hint:'ПРОБЕЛ / ↑ / КЛИК — ПРЫЖОК • ↓ — ПРИСЕСТЬ',update(dt){
   world+=dt;speed=Math.min(620,270+world*9);timer+=dt;
   player.vy+=1450*dt;player.y+=player.vy*dt;if(player.y>=ground-player.h){player.y=ground-player.h;player.vy=0;player.onGround=true}
   if(timer>Math.max(.65,1.45-world*.012)){timer=0;let flying=Math.random()<.28&&world>5;obstacles.push({x:820,y:flying?ground-105-Math.random()*65:ground-(32+Math.random()*24),w:flying?48:25+Math.random()*18,h:flying?25:32+Math.random()*24,fly:flying})}
   obstacles.forEach(o=>o.x-=speed*dt);obstacles=obstacles.filter(o=>o.x+o.w>-20);
   let body={x:player.x+8,y:player.y+(duck?22:6),w:player.w-14,h:duck?30:player.h-10};
   if(obstacles.some(o=>hit(body,o))){finish('DINO CRASH','ДИСТАНЦИЯ: '+active.score);return}
   score+=dt*10;setScore(Math.floor(score));clouds.forEach(c=>{c.x-=speed*.12*dt;if(c.x<-50)c.x=850});
  },draw(){
   clearCanvas();ctx.fillStyle='#17152c';ctx.fillRect(0,0,800,ground);
   clouds.forEach(c=>{ctx.fillStyle='#9d9ab0';ctx.fillRect(c.x,c.y,38,9);ctx.fillRect(c.x+10,c.y-8,20,10)});
   ctx.fillStyle='#e8b96b';ctx.fillRect(0,ground,800,115);ctx.fillStyle='#b77b3b';for(let x=0;x<800;x+=45)ctx.fillRect((x-world*speed*.04%45),ground+20,18,4);
   let px=player.x,py=player.y,step=Math.floor(world*14)%2;
   ctx.fillStyle='#59ff7a';
   if(duck){ctx.fillRect(px,py+26,38,16);ctx.fillRect(px-10,py+22,12,8);ctx.fillRect(px+34,py+20,22,18);ctx.fillStyle='#080814';ctx.fillRect(px+46,py+23,4,4)}
   else{ctx.fillRect(px-8,py+22,10,12);ctx.fillRect(px-14,py+18,8,8);ctx.fillRect(px+2,py+16,24,24);ctx.fillRect(px+16,py,26,18);ctx.fillRect(px+26,py+12,16,4);ctx.fillRect(px+26,py+24,10,5);ctx.fillRect(px+32,py+24,4,9);ctx.fillStyle='#35c954';if(player.onGround){ctx.fillRect(px+6,py+40,7,step?12:6);ctx.fillRect(px+17,py+40,7,step?6:12)}else{ctx.fillRect(px+6,py+40,7,10);ctx.fillRect(px+17,py+40,7,10)}ctx.fillStyle='#080814';ctx.fillRect(px+23,py+4,4,4)}
   obstacles.forEach(o=>{ctx.fillStyle=o.fly?'#d4d6e0':'#319c4b';if(o.fly){ctx.fillRect(o.x,o.y,o.w,o.h);ctx.fillRect(o.x+8,o.y-8,25,8)}else{ctx.fillRect(o.x+7,o.y,15,o.h);ctx.fillRect(o.x,o.y+8,10,7);ctx.fillRect(o.x+18,o.y+17,12,7)}});
   text('DINO RUNNER',400,34,16,'#ffe600');text('SPEED '+Math.floor(speed),690,70,10,'#00f5ff');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',keyup);canvas.removeEventListener('pointerdown',jump)}}
 }
});

registerGame({
 id:'breaker',num:'06',title:'BRICK BREAKER',icon:'🧱',cat:'arcade',goalScore:200,
 factory(){
  const paddle={x:340,y:548,w:120,h:14},ball={x:400,y:525,r:9,vx:230,vy:-260};
  const colors=['#ff477e','#ff9b38','#ffe34a','#49e7ff'];let bricks=[],lives=3,started=false,score=0;
  for(let r=0;r<4;r++)for(let c=0;c<10;c++)bricks.push({x:75+c*66,y:75+r*32,w:58,h:22,color:colors[r],alive:true});
  function resetBall(){ball.x=paddle.x+paddle.w/2;ball.y=paddle.y-12;ball.vx=(Math.random()<.5?-1:1)*220;ball.vy=-260;started=false}
  function move(e){let rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*800/rect.width;paddle.x=Math.max(0,Math.min(800-paddle.w,x-paddle.w/2))}
  function key(e){if(e.key==='ArrowLeft'||e.key==='a')paddle.x=Math.max(0,paddle.x-38);else if(e.key==='ArrowRight'||e.key==='d')paddle.x=Math.min(800-paddle.w,paddle.x+38);else if(e.code==='Space'){e.preventDefault();started=true}}
  function hitCircleRect(b){let cx=Math.max(b.x,Math.min(ball.x,b.x+b.w)),cy=Math.max(b.y,Math.min(ball.y,b.y+b.h));return Math.pow(ball.x-cx,2)+Math.pow(ball.y-cy,2)<Math.pow(ball.r,2)}
  function launchBall(){started=true}
  canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerdown',launchBall);window.addEventListener('keydown',key);
  return{hint:'← → / A D / МЫШЬ — ПЛАТФОРМА • ПРОБЕЛ / КЛИК — ЗАПУСТИТЬ ШАР',update(dt){
   if(!started){ball.x=paddle.x+paddle.w/2;ball.y=paddle.y-12;return}
   ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.x<ball.r||ball.x>800-ball.r){ball.vx*=-1;ball.x=Math.max(ball.r,Math.min(800-ball.r,ball.x));tone(260,.035)}
   if(ball.y<ball.r){ball.vy=Math.abs(ball.vy);tone(260,.035)}
   if(ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x&&ball.x<=paddle.x+paddle.w&&ball.vy>0){let hit=(ball.x-(paddle.x+paddle.w/2))/(paddle.w/2);ball.vx=hit*360;ball.vy=-Math.max(230,Math.abs(ball.vy));ball.y=paddle.y-ball.r;tone(420,.05)}
   for(let b of bricks){if(b.alive&&hitCircleRect(b)){b.alive=false;ball.vy*=-1;score+=10;setScore(score);tone(650,.045);break}}
   if(ball.y>610){lives--;tone(150,.2,'sawtooth');if(lives<=0){finish('GAME OVER','РАЗБИТО КИРПИЧЕЙ: '+score);return}resetBall()}
   if(bricks.every(b=>!b.alive))finish('ПОБЕДА!','ВСЕ КИРПИЧИ РАЗБИТЫ!');
  },draw(){clearCanvas();text('BRICK BREAKER',400,34,16,'#ffe600');bricks.forEach(b=>{if(b.alive){ctx.fillStyle=b.color;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#ffffff66';ctx.fillRect(b.x+3,b.y+3,b.w-6,4)}});ctx.fillStyle='#00e5ff';ctx.fillRect(paddle.x,paddle.y,paddle.w,paddle.h);ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();text('LIVES '+lives,400,590,12,'#ff4a65');if(!started)text('PRESS SPACE / CLICK',400,420,12,'#fff')},cleanup(){canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerdown',launchBall);window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'invaders',num:'07',title:'SPACE INVADERS',icon:'👾',cat:'arcade',goalScore:200,
 factory(){
  const player={x:400,y:535},shots=[],enemyShots=[],aliens=[];
  let dir=1,stepTimer=0,fireTimer=0,enemyFire=0,lives=3,keys={};
  for(let r=0;r<4;r++)for(let c=0;c<9;c++)aliens.push({x:115+c*62,y:100+r*48,alive:true});
  function key(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key===' '||e.code==='Space')e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → / A D — ДВИЖЕНИЕ • ПРОБЕЛ — ЛАЗЕР (МАКС. 2 ВЫСТРЕЛА)',update(dt){
   if(keys.ArrowLeft||keys.KeyA||keys.a)player.x-=340*dt;
   if(keys.ArrowRight||keys.KeyD||keys.d)player.x+=340*dt;
   player.x=Math.max(28,Math.min(772,player.x));
   fireTimer-=dt;
   if((keys.Space||keys[' ']||keys.KeyW)&&fireTimer<=0&&shots.length<2){shots.push({x:player.x,y:player.y-12});fireTimer=.42;tone(760,.05)}
   shots.forEach(b=>b.y-=500*dt);enemyShots.forEach(b=>b.y+=240*dt);
   shots.splice(0,shots.length,...shots.filter(b=>b.y>-10));enemyShots.splice(0,enemyShots.length,...enemyShots.filter(b=>b.y<620));
   stepTimer+=dt;if(stepTimer>.42){stepTimer=0;let live=aliens.filter(a=>a.alive),edge=live.some(a=>a.x>755||a.x<45);if(edge)dir*=-1;live.forEach(a=>{a.x+=dir*13;if(edge)a.y+=19})}
   shots.forEach(b=>{let a=aliens.find(a=>a.alive&&Math.abs(a.x-b.x)<20&&Math.abs(a.y-b.y)<17);if(a){a.alive=false;b.y=-30;setScore(active.score+10);tone(500,.06)}});
   enemyFire-=dt;if(enemyFire<=0){let live=aliens.filter(a=>a.alive);if(live.length){let a=live[Math.floor(Math.random()*live.length)];enemyShots.push({x:a.x,y:a.y+18})}enemyFire=.8+Math.random()*.5}
   enemyShots.forEach(b=>{if(Math.abs(b.x-player.x)<25&&b.y>player.y-12&&b.y<player.y+20){b.y=700;lives--;tone(160,.18,'sawtooth');if(lives<=0)finish('GAME OVER','КОРАБЛЬ УНИЧТОЖЕН')}});
   if(aliens.some(a=>a.alive&&a.y>player.y-35))finish('GAME OVER','ПРИШЕЛЬЦЫ ДОБРАЛИСЬ ДО ЗЕМЛИ');
   if(aliens.every(a=>!a.alive))finish('ПОБЕДА!','ВСЕ ПРИШЕЛЬЦЫ УНИЧТОЖЕНЫ');
  },draw(){clearCanvas();text('SPACE INVADERS',400,38,17,'#39ff14');const rowCols='#39ff14,#ffe600,#ff4a9b,#00dfff'.split(',');aliens.forEach((a,i)=>{if(!a.alive)return;ctx.fillStyle=rowCols[Math.floor(i/9)];ctx.fillRect(a.x-17,a.y-12,34,24);ctx.fillRect(a.x-23,a.y-5,7,13);ctx.fillRect(a.x+16,a.y-5,7,13);ctx.fillStyle='#050510';ctx.fillRect(a.x-9,a.y-4,5,6);ctx.fillRect(a.x+5,a.y-4,5,6)});ctx.fillStyle='#00eaff';ctx.fillRect(player.x-23,player.y-8,46,18);ctx.fillRect(player.x-8,player.y-20,16,13);shots.forEach(b=>{ctx.fillStyle='#ffe600';ctx.fillRect(b.x-2,b.y-10,4,15)});enemyShots.forEach(b=>{ctx.fillStyle='#ff477e';ctx.fillRect(b.x-3,b.y,6,13)});text('LIVES '+lives,400,585,12,'#ff4a65')},cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'tank',num:'08',title:'TANK BATTLE',icon:'🛡️',cat:'arcade',goalScore:200,
 factory(){
  const tile=40,walls=[];for(let y=2;y<12;y++)if(y!==6&&y!==7){walls.push({x:7,y},{x:12,y})}
  for(let x=3;x<17;x++)if(x!==9&&x!==10){walls.push({x,y:4},{x,y:9})}
  const player={x:400,y:520,dir:0,cool:0},enemies=[{x:120,y:100,dir:2,hp:1},{x:680,y:100,dir:2,hp:1},{x:120,y:300,dir:2,hp:1},{x:680,y:300,dir:2,hp:1}];
  let bullets=[],enemyBullets=[],keys={},lives=3,enemyMove=0;
  function key(e){keys[e.code]=true;keys[e.key]=true;if(e.key==='ArrowUp'||e.key==='ArrowDown'||e.key==='ArrowLeft'||e.key==='ArrowRight'||e.code==='Space')e.preventDefault()}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  function blocked(x,y){if(x<22||x>778||y<55||y>555)return true;return walls.some(w=>Math.abs(x-(w.x*tile+20))<30&&Math.abs(y-(w.y*tile+20))<30)}
  function fire(t,arr){const vx='0,1,0,-1'.split(',').map(Number),vy='-1,0,1,0'.split(',').map(Number);arr.push({x:t.x+vx[t.dir]*25,y:t.y+vy[t.dir]*25,vx:vx[t.dir]*340,vy:vy[t.dir]*340})}
  return{hint:'WASD / СТРЕЛКИ — ТАНК • ПРОБЕЛ — ОГОНЬ • УНИЧТОЖЬ 4 ТАНКА',update(dt){
   let dx=0,dy=0;if(keys.ArrowUp||keys.KeyW||keys.w){dy=-1;player.dir=0}else if(keys.ArrowRight||keys.KeyD||keys.d){dx=1;player.dir=1}else if(keys.ArrowDown||keys.KeyS||keys.s){dy=1;player.dir=2}else if(keys.ArrowLeft||keys.KeyA||keys.a){dx=-1;player.dir=3}
   let nx=player.x+dx*175*dt,ny=player.y+dy*175*dt;if(!blocked(nx,ny)){player.x=nx;player.y=ny}
   player.cool-=dt;if((keys.Space||keys[' '])&&player.cool<=0){fire(player,bullets);player.cool=.42;tone(320,.07)}
   enemyMove+=dt;if(enemyMove>.55){enemyMove=0;const vx='0,1,0,-1'.split(',').map(Number),vy='-1,0,1,0'.split(',').map(Number);enemies.forEach(e=>{let dx=player.x-e.x,dy=player.y-e.y;e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);let nx=e.x+vx[e.dir]*18,ny=e.y+vy[e.dir]*18;if(!blocked(nx,ny)&&Math.hypot(nx-player.x,ny-player.y)>65){e.x=nx;e.y=ny}if(Math.random()<.65)fire(e,enemyBullets)})}
   bullets.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(blocked(b.x,b.y))b.dead=true});
   enemyBullets.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(blocked(b.x,b.y))b.dead=true});
   bullets.forEach(b=>{let e=enemies.find(e=>Math.hypot(e.x-b.x,e.y-b.y)<25);if(e){e.hp=0;b.dead=true;setScore(active.score+100);tone(700,.08)}});
   enemies.splice(0,enemies.length,...enemies.filter(e=>e.hp>0));
   enemyBullets.forEach(b=>{if(Math.hypot(player.x-b.x,player.y-b.y)<23){b.dead=true;lives--;tone(140,.2,'sawtooth');if(lives<=0)finish('GAME OVER','ТАНК УНИЧТОЖЕН')}});
   bullets=bullets.filter(b=>!b.dead);enemyBullets=enemyBullets.filter(b=>!b.dead);
   if(!enemies.length)finish('ПОБЕДА!','ВСЕ 4 ВРАЖЕСКИХ ТАНКА УНИЧТОЖЕНЫ');
  },draw(){clearCanvas();text('TANK BATTLE',400,32,17,'#ffe600');ctx.fillStyle='#1b2338';ctx.fillRect(0,45,800,515);walls.forEach(w=>{ctx.fillStyle='#8b5a36';ctx.fillRect(w.x*tile+2,w.y*tile+2,36,36);ctx.fillStyle='#bd8751';ctx.fillRect(w.x*tile+5,w.y*tile+5,12,5)});function drawT(t,c){ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.dir*Math.PI/2);ctx.fillStyle=c;ctx.fillRect(-16,-16,32,32);ctx.fillStyle='#111';ctx.fillRect(-21,-17,7,34);ctx.fillRect(14,-17,7,34);ctx.fillStyle='#ddd';ctx.fillRect(-5,-23,10,20);ctx.restore()}drawT(player,'#00eaff');enemies.forEach(e=>drawT(e,'#ff477e'));[...bullets,...enemyBullets].forEach(b=>{ctx.fillStyle='#ffe600';ctx.fillRect(b.x-4,b.y-4,8,8)});text('LIVES '+lives,400,588,12,'#ff4a65')},cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'pong',num:'09',title:'CYBER PONG',icon:'🏓',cat:'sport',goalScore:3,
 factory(){
  const p={x:42,y:250,w:14,h:100},bot={x:744,y:250,w:14,h:100},ball={x:400,y:300,vx:330,vy:175,r:9};let player=0,enemy=0,keys={},serve=0;
  function move(e){const r=canvas.getBoundingClientRect();p.y=Math.max(52,Math.min(448,(e.clientY-r.top)*600/r.height-p.h/2))}
  function key(e){if(e.key==='ArrowUp'||e.key==='ArrowDown')e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  canvas.addEventListener('pointermove',move);window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  function reset(dir){ball.x=400;ball.y=300;ball.vx=dir*330;ball.vy=(Math.random()-.5)*250;serve=.5}
  return{hint:'МЫШЬ ИЛИ ↑ ↓ — РАКЕТКА • ПЕРВЫЙ ДО 5 ОЧКОВ ПОБЕЖДАЕТ',update(dt){
   if(keys.ArrowUp||keys.KeyW)p.y-=390*dt;if(keys.ArrowDown||keys.KeyS)p.y+=390*dt;p.y=Math.max(52,Math.min(448,p.y));
   let target=ball.y-bot.h/2;bot.y+=Math.sign(target-bot.y)*Math.min(Math.abs(target-bot.y),275*dt);bot.y=Math.max(52,Math.min(448,bot.y));
   if(serve>0){serve-=dt;return}
   ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.y<55||ball.y>545){ball.vy*=-1;ball.y=Math.max(55,Math.min(545,ball.y));tone(300,.04)}
   if(ball.vx<0&&ball.x-ball.r<p.x+p.w&&ball.x>p.x&&ball.y>p.y&&ball.y<p.y+p.h){ball.x=p.x+p.w+ball.r;ball.vx=Math.abs(ball.vx)*1.045;ball.vy+=((ball.y-(p.y+p.h/2))/50)*90;tone(520,.05)}
   if(ball.vx>0&&ball.x+ball.r>bot.x&&ball.x<bot.x+bot.w&&ball.y>bot.y&&ball.y<bot.y+bot.h){ball.x=bot.x-ball.r;ball.vx=-Math.abs(ball.vx)*1.035;ball.vy+=((ball.y-(bot.y+bot.h/2))/50)*75;tone(420,.05)}
   if(ball.x<-20){enemy++;reset(1);tone(170,.2,'sawtooth')}
   if(ball.x>820){player++;setScore(player);reset(-1);tone(820,.09)}
   if(player>=5)finish('ПОБЕДА!','ТЫ ВЫГРАЛ '+player+':'+enemy);else if(enemy>=5)finish('GAME OVER','БОТ ПОБЕДИЛ '+enemy+':'+player);
  },draw(){clearCanvas();text('CYBER PONG',400,34,17,'#00f5ff');ctx.strokeStyle='#52607c';ctx.setLineDash([10,12]);ctx.beginPath();ctx.moveTo(400,55);ctx.lineTo(400,550);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#00eaff';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#ff4bd8';ctx.fillRect(bot.x,bot.y,bot.w,bot.h);ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();text(String(player),300,105,34,'#00eaff');text(String(enemy),500,105,34,'#ff4bd8')},cleanup(){canvas.removeEventListener('pointermove',move);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'mines',num:'10',title:'MINESWEEPER',icon:'💣',cat:'puzzle',goalScore:200,
 factory(){
  const N=8,C=58,OX=168,OY=82,MINES=10;let board=[],started=false,ended=false,elapsed=0,opened=0,flags=0;
  for(let y=0;y<N;y++){board[y]=[];for(let x=0;x<N;x++)board[y][x]={mine:false,open:false,flag:false,count:0}}
  function neighbours(x,y){let a=[];for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){let nx=x+xx,ny=y+yy;if((xx||yy)&&nx>=0&&nx<N&&ny>=0&&ny<N)a.push(board[ny][nx])}return a}
  function setup(sx,sy){let pool=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.abs(x-sx)>1||Math.abs(y-sy)>1)pool.push(board[y][x]);for(let i=0;i<MINES;i++){let j=Math.floor(Math.random()*pool.length);pool.splice(j,1)[0].mine=true}for(let y=0;y<N;y++)for(let x=0;x<N;x++)board[y][x].count=neighbours(x,y).filter(c=>c.mine).length;started=true}
  function cell(e){let r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*800/r.width-OX)/C),y=Math.floor(((e.clientY-r.top)*600/r.height-OY)/C);return x>=0&&x<N&&y>=0&&y<N?{x,y}:null}
  function reveal(x,y){let c=board[y][x];if(c.open||c.flag||ended)return;if(c.mine){c.open=true;ended=true;board.flat().forEach(t=>{if(t.mine)t.open=true});finish('GAME OVER','МИНА! ОТКРЫТО КЛЕТОК: '+opened);return}let stack=[{x,y}];while(stack.length){let p=stack.pop(),t=board[p.y][p.x];if(t.open||t.flag||t.mine)continue;t.open=true;opened++;if(t.count===0)for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){let nx=p.x+xx,ny=p.y+yy;if(nx>=0&&nx<N&&ny>=0&&ny<N&&!board[ny][nx].open)stack.push({x:nx,y:ny})}}setScore(opened*10);if(opened===N*N-MINES){ended=true;let bonus=Math.max(0,300-Math.floor(elapsed));setScore(opened*10+bonus);finish('ПОБЕДА!','ПОЛЕ ОЧИЩЕНО • БОНУС: '+bonus)}}
  function down(e){let q=cell(e);if(!q||ended)return;e.preventDefault();if(e.button===2){let c=board[q.y][q.x];if(!c.open){c.flag=!c.flag;flags+=c.flag?1:-1;tone(c.flag?720:360,.04)}return}if(!started)setup(q.x,q.y);reveal(q.x,q.y);tone(500,.035)}
  function ctxMenu(e){e.preventDefault()}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('contextmenu',ctxMenu);
  return{hint:'ЛЕВЫЙ КЛИК — ОТКРЫТЬ • ПРАВЫЙ КЛИК — ФЛАЖОК • НАЙДИ 10 МИН',update(dt){if(started&&!ended)elapsed+=dt},draw(){clearCanvas();text('MINESWEEPER 8×8',400,35,16,'#ffe600');text('FLAGS '+flags+'/10',400,65,10,'#ff7bdc');const cols=',#00eaff,#39ff14,#ffe600,#ff8a3d,#ff477e,#c18bff'.split(',');for(let y=0;y<N;y++)for(let x=0;x<N;x++){let c=board[y][x],px=OX+x*C,py=OY+y*C;ctx.fillStyle=c.open?(c.mine?'#5b182b':'#17243b'):'#465477';ctx.fillRect(px+2,py+2,C-4,C-4);ctx.strokeStyle='#8da2c8';ctx.strokeRect(px+2,py+2,C-4,C-4);if(c.open&&c.mine)text('✹',px+C/2,py+41,26,'#ff477e');else if(c.flag)text('⚑',px+C/2,py+40,27,'#ffe600');else if(c.open&&c.count)text(String(c.count),px+C/2,py+39,22,cols[c.count]||'#fff')}text('OPEN '+opened+' / 54',400,570,10,'#aaa')},cleanup(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('contextmenu',ctxMenu)}}
 }
});
registerGame({
 id:'cyber2048',num:'11',title:'CYBER 2048',icon:'🔢',cat:'puzzle',goalScore:300,
 factory(){
  const N=4,S=112,OX=176,OY=76;let grid=Array.from({length:N},()=>Array(N).fill(0)),over=false,touch=null;
  const colors={2:'#253d56',4:'#24566a',8:'#087f8c',16:'#147b68',32:'#477c28',64:'#9a8a20',128:'#bd7020',256:'#bd4b25',512:'#a82b56',1024:'#762c9e',2048:'#e0b82c'};
  function empty(){let a=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!grid[y][x])a.push({x,y});return a}
  function spawn(){let a=empty();if(!a.length)return;let p=a[Math.floor(Math.random()*a.length)];grid[p.y][p.x]=Math.random()<.9?2:4}
  function possible(){if(empty().length)return true;for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(x<3&&grid[y][x]===grid[y][x+1])return true;if(y<3&&grid[y][x]===grid[y+1][x])return true}return false}
  function move(dir){if(over)return;let changed=false,gain=0;for(let line=0;line<4;line++){let vals=[];for(let i=0;i<4;i++){let x=dir==='left'?i:dir==='right'?3-i:line,y=dir==='up'?i:dir==='down'?3-i:line;vals.push(grid[y][x])}let a=vals.filter(Boolean),b=[];for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){b.push(a[i]*2);gain+=a[i]*2;i++}else b.push(a[i])}while(b.length<4)b.push(0);for(let i=0;i<4;i++){let x=dir==='left'?i:dir==='right'?3-i:line,y=dir==='up'?i:dir==='down'?3-i:line;if(grid[y][x]!==b[i])changed=true;grid[y][x]=b[i]}}if(changed){if(gain){setScore(active.score+gain);tone(660,.07)}else tone(360,.035);spawn();if(!possible()){over=true;finish('GAME OVER','НЕТ ХОДОВ • СЧЁТ: '+active.score)}}}
  function key(e){let m={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'}[e.key];if(m){e.preventDefault();move(m)}}
  function down(e){touch={x:e.clientX,y:e.clientY}}
  function up(e){if(!touch)return;let dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))}
  spawn();spawn();window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up);
  return{hint:'СТРЕЛКИ / WASD / СВАЙП — СДВИГАТЬ ПЛИТКИ • СОБЕРИ 2048',update(){},draw(){clearCanvas();text('CYBER 2048',400,38,19,'#00f5ff');for(let y=0;y<4;y++)for(let x=0;x<4;x++){let v=grid[y][x],px=OX+x*S,py=OY+y*S;ctx.fillStyle=v?(colors[v]||'#e9e9ff'):'#111c30';ctx.fillRect(px+4,py+4,S-8,S-8);ctx.strokeStyle=v?'#8dfaff':'#29415e';ctx.lineWidth=2;ctx.strokeRect(px+4,py+4,S-8,S-8);if(v){ctx.fillStyle=v>=1024?'#10101b':'#fff';ctx.font=`bold ${v>=1024?23:v>=128?28:34}px monospace`;ctx.textAlign='center';ctx.fillText(String(v),px+S/2,py+S/2+11)}}text('SCORE '+active.score,400,555,14,'#ffe600')},cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up)}}
 }
});

registerGame({
 id:'frogger',num:'12',title:'NEON FROGGER',icon:'🐸',cat:'arcade',goalScore:250,
 factory(){
  const cols=13,rows=12,cell=48,ox=88,oy=20;let px=6,py=11,lives=3,level=1,elapsed=0,logs=[],cars=[],dead=false,invuln=0;
  const safe=[0,5,11],riverRows=[1,2,3,4],roadRows=[6,7,8,9,10];
  for(let y of roadRows){let dir=y%2?-1:1;cars.push({y,dir,speed:(y%2?145:115)+Math.random()*25,items:Array.from({length:3},(_,i)=>({x:i*4.5,w:y===8?1.6:1.2}))})}
  for(let y of riverRows){let dir=y%2?1:-1;logs.push({y,dir,speed:(y%2?62:78),items:Array.from({length:3},(_,i)=>({x:i*4.5,w:3.2}))})}
  function reset(){px=6;py=11;invuln=.9}
  function move(dx,dy){if(dead)return;let nx=Math.max(0,Math.min(12,px+dx)),ny=Math.max(0,Math.min(11,py+dy));if(nx===px&&ny===py)return;px=nx;py=ny;if(dy<0){setScore(active.score+10);tone(600,.035)}else tone(330,.03)}
  function key(e){const k=e.key.length===1?e.key.toLowerCase():e.key;const map={ArrowUp:{x:0,y:-1},w:{x:0,y:-1},ArrowDown:{x:0,y:1},s:{x:0,y:1},ArrowLeft:{x:-1,y:0},a:{x:-1,y:0},ArrowRight:{x:1,y:0},d:{x:1,y:0}};let d=map[k];if(d){e.preventDefault();move(d.x,d.y)}}
  function hit(){if(invuln>0)return;lives--;shakeLeft=.22;burst(ox+px*cell+cell/2,oy+py*cell+cell/2,18,'#ff426f');tone(140,.22,'sawtooth');reset();if(lives<=0){dead=true;finish('GAME OVER','ЛЯГУШОНОК НЕ ДОБРАЛСЯ • СЧЁТ: '+active.score)}}
  function drawFrog(x,y){let cx=ox+x*cell+cell/2,cy=oy+y*cell+cell/2;ctx.fillStyle='#49ff62';ctx.fillRect(cx-13,cy-11,26,23);ctx.fillRect(cx-21,cy+4,10,7);ctx.fillRect(cx+11,cy+4,10,7);ctx.fillRect(cx-17,cy-17,10,9);ctx.fillRect(cx+7,cy-17,10,9);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-9,cy-13,6,0,Math.PI*2);ctx.arc(cx+9,cy-13,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#101020';ctx.beginPath();ctx.arc(cx-9,cy-13,2.5,0,Math.PI*2);ctx.arc(cx+9,cy-13,2.5,0,Math.PI*2);ctx.fill()}
  function wrap(items){for(let it of items){if(it.x>13)it.x=-it.w;if(it.x+it.w<0)it.x=13}}
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — УПРАВЛЕНИЕ ЛЯГУШКОЙ • ДОБЕРИСЬ ДО ВЕРХНЕЙ ЗОНЫ • 3 ЖИЗНИ',update(dt){if(dead)return;elapsed+=dt;invuln=Math.max(0,invuln-dt);let speedBoost=1+Math.min(level-1,8)*.12;cars.forEach(l=>{let step=(l.dir*l.speed*speedBoost*dt)/cell;l.items.forEach(it=>{it.x+=step});wrap(l.items)});logs.forEach(l=>{let step=(l.dir*l.speed*dt)/cell;l.items.forEach(it=>{it.x+=step});wrap(l.items)});if(riverRows.includes(py)){let l=logs.find(v=>v.y===py),frogL=px+.2,frogR=px+.8,log=l.items.find(it=>frogR>it.x&&frogL<it.x+it.w);if(!log){hit();return}px+=(l.dir*l.speed*dt)/cell;if(px<0||px>12){hit();return}}if(roadRows.includes(py)){let l=cars.find(v=>v.y===py);if(l.items.some(it=>px+.78>it.x+.06&&px+.22<it.x+it.w-.06)){hit();return}}if(py===0){level++;setScore(active.score+250);tone(880,.15);reset()}},draw(){clearCanvas();text('NEON FROGGER',400,17,17,'#00f5ff');for(let y=0;y<rows;y++){let color=safe.includes(y)?'#103b31':riverRows.includes(y)?'#082e56':roadRows.includes(y)?'#252638':'#142b25';ctx.fillStyle=color;ctx.fillRect(ox,oy+y*cell,cols*cell,cell-1)}logs.forEach(l=>l.items.forEach(it=>{let lx=ox+it.x*cell,ly=oy+l.y*cell,lw=it.w*cell;ctx.fillStyle='#a96a2b';ctx.fillRect(lx,ly+12,lw,24);ctx.fillStyle='#e0a04b';ctx.fillRect(lx,ly+15,lw,5)}));cars.forEach(l=>l.items.forEach(it=>{let cx=ox+it.x*cell,cy=oy+l.y*cell+8,cw=it.w*cell;ctx.fillStyle=l.dir>0?'#ff426f':'#00cfff';ctx.fillRect(cx,cy,cw,31);ctx.fillStyle='#b9f7ff';ctx.fillRect(cx+8,cy+4,15,9);ctx.fillRect(cx+cw-23,cy+4,15,9)}));if(invuln<=0||Math.floor(elapsed*12)%2===0)drawFrog(px,py);text('LIVES '+'♥ '.repeat(lives)+'  STAGE '+level,400,598,10,'#ff7bdc')},cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'asteroids',num:'13',title:'ASTEROIDS',icon:'☄️',cat:'arcade',goalScore:200,
 factory(){
  let ship={x:400,y:300,a:-Math.PI/2,vx:0,vy:0},bullets=[],rocks=[],keys={},cool=0,lives=3;
  function spawnRocks(n){for(let i=0;i<n;i++){let x=Math.random()*800,y=Math.random()<.5?30:570;rocks.push({x,y,vx:(Math.random()-.5)*140,vy:(Math.random()-.5)*140,r:34})}}
  spawnRocks(5);
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp',' ','Space'].includes(e.key)||e.code==='Space')e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — ПОВОРОТ • ↑ — ТЯГА • ПРОБЕЛ — ЛАЗЕР • РАЗБЕЙ АСТЕРОИДЫ',update(dt){
   if(keys.ArrowLeft||keys.KeyA)ship.a-=3.8*dt;
   if(keys.ArrowRight||keys.KeyD)ship.a+=3.8*dt;
   if(keys.ArrowUp||keys.KeyW){ship.vx+=Math.cos(ship.a)*240*dt;ship.vy+=Math.sin(ship.a)*240*dt}
   ship.vx*=.99;ship.vy*=.99;ship.x=(ship.x+ship.vx*dt+800)%800;ship.y=(ship.y+ship.vy*dt+600)%600;
   cool-=dt;if((keys.Space||keys[' '])&&cool<=0){bullets.push({x:ship.x+Math.cos(ship.a)*18,y:ship.y+Math.sin(ship.a)*18,vx:Math.cos(ship.a)*480,vy:Math.sin(ship.a)*480,life:1.1});cool=.28;tone(780,.04)}
   bullets.forEach(b=>{b.x=(b.x+b.vx*dt+800)%800;b.y=(b.y+b.vy*dt+600)%600;b.life-=dt});bullets=bullets.filter(b=>b.life>0);
   rocks.forEach(r=>{r.x=(r.x+r.vx*dt+800)%800;r.y=(r.y+r.vy*dt+600)%600});
   for(let i=bullets.length-1;i>=0;i--){for(let j=rocks.length-1;j>=0;j--){let b=bullets[i],r=rocks[j];if(Math.hypot(b.x-r.x,b.y-r.y)<r.r){bullets.splice(i,1);rocks.splice(j,1);setScore(active.score+25);tone(320,.08);if(r.r>18){rocks.push({x:r.x,y:r.y,vx:r.vx+60,vy:r.vy-60,r:17},{x:r.x,y:r.y,vx:r.vx-60,vy:r.vy+60,r:17})}break}}}
   if(!rocks.length)spawnRocks(6);
   if(rocks.some(r=>Math.hypot(ship.x-r.x,ship.y-r.y)<r.r+10)){lives--;tone(140,.25,'sawtooth');ship={x:400,y:300,a:-Math.PI/2,vx:0,vy:0};if(lives<=0)finish('GAME OVER','КОРАБЛЬ РАЗБИТ • СЧЁТ: '+active.score)}
  },draw(){clearCanvas();text('ASTEROIDS',400,34,17,'#00f5ff');rocks.forEach(r=>{ctx.strokeStyle='#ffe600';ctx.lineWidth=2;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,Math.PI*2);ctx.stroke()});ctx.save();ctx.translate(ship.x,ship.y);ctx.rotate(ship.a);ctx.strokeStyle='#39ff14';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(-12,-11);ctx.lineTo(-7,0);ctx.lineTo(-12,11);ctx.closePath();ctx.stroke();ctx.restore();bullets.forEach(b=>{ctx.fillStyle='#ff2bd6';ctx.fillRect(b.x-2,b.y-2,4,4)});text('LIVES '+lives,400,582,12,'#ff4a65')},cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'mole',num:'14',title:'WHACK-A-BOT',icon:'🔨',cat:'reaction',goalScore:200,
 factory(){
  let holes=[],activeIdx=-1,timer=0,timeLeft=30;
  for(let r=0;r<3;r++)for(let c=0;c<3;c++)holes.push({x:230+c*170,y:160+r*140});
  function hitHole(idx){if(idx===activeIdx){setScore(active.score+20);tone(720,.06);activeIdx=-1;timer=.15}else tone(180,.05)}
  function down(e){let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;holes.forEach((h,i)=>{if(Math.hypot(mx-h.x,my-h.y)<48)hitHole(i)})}
  function key(e){let n=Number(e.key);if(n>=1&&n<=9)hitHole(n-1)}
  canvas.addEventListener('pointerdown',down);window.addEventListener('keydown',key);
  return{hint:'КЛИК МЫШЬЮ ИЛИ ЦИФРЫ 1–9 — БИТЬ ВЫСКАКИВАЮЩИХ БОТОВ (30 СЕК)',update(dt){
   timeLeft-=dt;if(timeLeft<=0){finish('ВРЕМЯ ВЫШЛО!','ПОЙМАНО БОТОВ: '+Math.floor(active.score/20));return}
   timer-=dt;if(timer<=0){activeIdx=Math.floor(Math.random()*9);timer=Math.max(.42,.95-active.score/1500)}
  },draw(){clearCanvas();text('WHACK-A-BOT',400,36,17,'#ffe600');text('TIME: '+Math.ceil(timeLeft)+'s',400,68,13,'#00f5ff');holes.forEach((h,i)=>{ctx.fillStyle='#141830';ctx.beginPath();ctx.arc(h.x,h.y,46,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#7a3cff';ctx.stroke();if(i===activeIdx){ctx.fillStyle='#ff2bd6';ctx.fillRect(h.x-24,h.y-28,48,48);ctx.fillStyle='#ffe600';ctx.fillRect(h.x-14,h.y-14,8,8);ctx.fillRect(h.x+6,h.y-14,8,8)}text(String(i+1),h.x,h.y+64,10,'#666')})},cleanup(){canvas.removeEventListener('pointerdown',down);window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'simon',num:'15',title:'NEON SIMON',icon:'🎛️',cat:'puzzle',goalScore:150,
 factory(){
  const pads=[{x:220,y:140,c:'#39ff14',f:330},{x:420,y:140,c:'#ff2bd6',f:440},{x:220,y:340,c:'#ffe600',f:554},{x:420,y:340,c:'#00f5ff',f:659}];
  let seq=[],userStep=0,showIdx=0,timer=.6,lit=-1,state='show';
  function nextRound(){seq.push(Math.floor(Math.random()*4));showIdx=0;userStep=0;state='show';timer=.55}
  nextRound();
  function press(idx){if(state!=='input')return;lit=idx;setTimeout(()=>lit=-1,180);tone(pads[idx].f,.15);if(idx===seq[userStep]){userStep++;if(userStep>=seq.length){setScore(seq.length*50);state='wait';timer=.7}}else{finish('ОШИБКА ПАМЯТИ','ДЛИНА ЦЕПОЧКИ: '+(seq.length-1))}}
  function down(e){let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;pads.forEach((p,i)=>{if(mx>p.x&&mx<p.x+160&&my>p.y&&my<p.y+160)press(i)})}
  canvas.addEventListener('pointerdown',down);
  return{hint:'ЗАПОМИНАЙ ПОСЛЕДОВАТЕЛЬНОСТЬ ЦВЕТОВ И ПОВТОРЯЙ КЛИКАМИ',update(dt){
   timer-=dt;if(timer>0)return;
   if(state==='wait'){nextRound();return}
   if(state==='show'){if(lit>=0){lit=-1;timer=.22}else if(showIdx<seq.length){lit=seq[showIdx];tone(pads[lit].f,.22);showIdx++;timer=.48}else{state='input'}}
  },draw(){clearCanvas();text('NEON SIMON',400,38,17,'#00f5ff');text(state==='show'?'СМОТРИ И ЗАПОМИНАЙ...':'ТВОЙ ХОД! ('+userStep+'/'+seq.length+')',400,78,12,'#ffe600');pads.forEach((p,i)=>{ctx.fillStyle=p.c;ctx.globalAlpha=lit===i?1:.28;ctx.fillRect(p.x,p.y,160,160);ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.strokeRect(p.x,p.y,160,160)})},cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});
registerGame({
 id:'missile',num:'16',title:'CITY DEFENSE',icon:'🛰️',cat:'arcade',goalScore:150,
 factory(){
  let cities=[140,310,490,660].map(x=>({x,alive:true})),meteors=[],blasts=[],spawnT=0;
  function down(e){let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;if(my<520){blasts.push({x:mx,y:my,r:5,max:58});tone(520,.12)}}
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИК МЫШЬЮ В НЕБО — ВЗРЫВНАЯ ВОЛНА • ЗАЩИТИ 4 ГОРОДА',update(dt){
   spawnT-=dt;if(spawnT<=0){meteors.push({x:60+Math.random()*680,y:40,vx:(Math.random()-.5)*70,vy:95+Math.min(140,active.score*.15)});spawnT=Math.max(.45,1.25-active.score/2000)}
   blasts.forEach(b=>b.r+=130*dt);blasts=blasts.filter(b=>b.r<b.max);
   for(let i=meteors.length-1;i>=0;i--){let m=meteors[i];m.x+=m.vx*dt;m.y+=m.vy*dt;if(blasts.some(b=>Math.hypot(m.x-b.x,m.y-b.y)<b.r)){meteors.splice(i,1);setScore(active.score+15);tone(300,.06);continue}if(m.y>=530){meteors.splice(i,1);let hitC=cities.find(c=>c.alive&&Math.abs(c.x-m.x)<55);if(hitC){hitC.alive=false;shakeLeft=.25;tone(120,.25,'sawtooth')}if(cities.every(c=>!c.alive))finish('ГОРОДА РАЗРУШЕНЫ','СЧЁТ ОБОРОНЫ: '+active.score)}}
  },draw(){clearCanvas();text('CITY DEFENSE',400,34,17,'#ff2bd6');ctx.fillStyle='#192847';ctx.fillRect(0,540,800,60);cities.forEach(c=>{if(c.alive){ctx.fillStyle='#00f5ff';ctx.fillRect(c.x-28,512,56,28);ctx.fillStyle='#ffe600';ctx.fillRect(c.x-18,518,8,8);ctx.fillRect(c.x+10,518,8,8)}});meteors.forEach(m=>{ctx.fillStyle='#ff477e';ctx.beginPath();ctx.arc(m.x,m.y,7,0,Math.PI*2);ctx.fill()});blasts.forEach(b=>{ctx.strokeStyle='#ffe600';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.stroke()})},cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'jump',num:'17',title:'NEON JUMP',icon:'🦘',cat:'arcade',goalScore:200,
 factory(){
  let p={x:400,y:450,vx:0,vy:-550,w:30,h:30},plats=[],keys={},maxH=0;
  for(let i=0;i<8;i++)plats.push({x:120+Math.random()*500,y:540-i*75,w:95,h:14,move:i>3&&Math.random()<.4?1:0});
  function key(e){if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → / A D — ДВИЖЕНИЕ В ВОЗДУХЕ • ПРЫГАЙ КАК МОЖНО ВЫШЕ!',update(dt){
   if(keys.ArrowLeft||keys.KeyA)p.x-=360*dt;
   if(keys.ArrowRight||keys.KeyD)p.x+=360*dt;
   p.x=(p.x+800)%800;p.vy+=980*dt;p.y+=p.vy*dt;
   plats.forEach(pl=>{if(pl.move){pl.x+=pl.move*110*dt;if(pl.x<40||pl.x>665)pl.move*=-1}});
   if(p.vy>0){for(let pl of plats){if(p.x+14>pl.x&&p.x-14<pl.x+pl.w&&p.y+15>=pl.y&&p.y+15<=pl.y+22){p.vy=-560;tone(540,.05)}}}
   if(p.y<260){let diff=260-p.y;p.y=260;maxH+=diff;setScore(Math.floor(maxH/5));plats.forEach(pl=>{pl.y+=diff;if(pl.y>600){pl.y=-10;pl.x=80+Math.random()*560;pl.move=Math.random()<.35?(Math.random()<.5?1:-1):0}})}
   if(p.y>610)finish('ПАДЕНИЕ!','ВЫСОТА: '+active.score);
  },draw(){clearCanvas();text('NEON JUMP',400,34,17,'#39ff14');plats.forEach(pl=>{ctx.fillStyle=pl.move?'#ff2bd6':'#00f5ff';ctx.fillRect(pl.x,pl.y,pl.w,pl.h)});ctx.fillStyle='#ffe600';ctx.fillRect(p.x-15,p.y-15,30,30);ctx.fillStyle='#080814';ctx.fillRect(p.x-7,p.y-8,4,4);ctx.fillRect(p.x+4,p.y-8,4,4)},cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'catcher',num:'18',title:'GEM CATCHER',icon:'💎',cat:'reaction',goalScore:150,
 factory(){
  let basket={x:400,y:535,w:105,h:22},items=[],spawnT=0,lives=3,keys={};
  function move(e){let r=canvas.getBoundingClientRect();basket.x=Math.max(60,Math.min(740,(e.clientX-r.left)*800/r.width))}
  function key(e){keys[e.code]=true}
  function up(e){keys[e.code]=false}
  canvas.addEventListener('pointermove',move);window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'МЫШЬ ИЛИ ← → — КОРЗИНА • ЛОВИ КРИСТАЛЛЫ, ИЗБЕГАЙ БОМБ!',update(dt){
   if(keys.ArrowLeft||keys.KeyA)basket.x=Math.max(60,basket.x-440*dt);
   if(keys.ArrowRight||keys.KeyD)basket.x=Math.min(740,basket.x+440*dt);
   spawnT-=dt;if(spawnT<=0){items.push({x:70+Math.random()*660,y:40,vy:210+Math.min(250,active.score*.4),bomb:Math.random()<.28});spawnT=Math.max(.32,.85-active.score/2500)}
   for(let i=items.length-1;i>=0;i--){let it=items[i];it.y+=it.vy*dt;if(Math.abs(it.x-basket.x)<basket.w/2+12&&Math.abs(it.y-basket.y)<22){items.splice(i,1);if(it.bomb){lives--;shakeLeft=.2;tone(130,.2,'sawtooth');if(lives<=0)finish('ВЗРЫВ!','СЧЁТ: '+active.score)}else{setScore(active.score+15);tone(740,.05)}continue}if(it.y>610){items.splice(i,1);if(!it.bomb){lives--;tone(180,.12);if(lives<=0)finish('ПРОПУЩЕНО!','СЧЁТ: '+active.score)}}}
  },draw(){clearCanvas();text('GEM CATCHER',400,34,17,'#00f5ff');ctx.fillStyle='#ffe600';ctx.fillRect(basket.x-basket.w/2,basket.y,basket.w,basket.h);items.forEach(it=>{if(it.bomb){ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(it.x,it.y,13,0,Math.PI*2);ctx.fill()}else{ctx.fillStyle='#39ff14';ctx.fillRect(it.x-10,it.y-10,20,20)}});text('LIVES '+lives,400,586,12,'#ff4a65')},cleanup(){canvas.removeEventListener('pointermove',move);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'tunnel',num:'19',title:'CAVE FLYER',icon:'🛸',cat:'reaction',goalScore:150,
 factory(){
  let ship={x:170,y:300,vy:0},walls=[],hold=false,dist=0,gap=240,center=300,dir=1;
  for(let i=0;i<22;i++)walls.push({x:i*40,top:160,bot:440});
  function down(e){if(e.type==='keydown'&&e.code!=='Space'&&e.key!=='ArrowUp')return;if(e.type==='keydown')e.preventDefault();hold=true}
  function up(e){if(e.type==='keyup'&&e.code!=='Space'&&e.key!=='ArrowUp')return;hold=false}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);canvas.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);
  return{hint:'ЗАЖМИ ПРОБЕЛ / МЫШЬ — ВВЕРХ • ОТПУСТИ — ВНИЗ • НЕ ЗАДЕНЬ СТЕНЫ!',update(dt){
   ship.vy+=(hold?-780:780)*dt;ship.vy=Math.max(-360,Math.min(360,ship.vy));ship.y+=ship.vy*dt;
   let spd=280+Math.min(220,dist*.05);dist+=spd*dt;setScore(Math.floor(dist/20));
   walls.forEach(w=>w.x-=spd*dt);
   if(walls[0].x<-40){walls.shift();gap=Math.max(135,240-dist/120);center+=dir*(15+Math.random()*28);if(center<130||center>470)dir*=-1;let lastX=walls[walls.length-1].x;walls.push({x:lastX+40,top:center-gap/2,bot:center+gap/2})}
   let cur=walls.find(w=>ship.x+12>w.x&&ship.x-12<w.x+40);
   if(cur&&(ship.y-10<cur.top||ship.y+10>cur.bot))finish('АВАРИЯ В ТОННЕЛЕ','ДИСТАНЦИЯ: '+active.score);
  },draw(){clearCanvas();text('CAVE FLYER',400,34,17,'#ffe600');ctx.fillStyle='#7a3cff';walls.forEach(w=>{ctx.fillRect(w.x,0,41,w.top);ctx.fillRect(w.x,w.bot,41,600-w.bot)});ctx.fillStyle='#00f5ff';ctx.beginPath();ctx.moveTo(ship.x+18,ship.y);ctx.lineTo(ship.x-14,ship.y-11);ctx.lineTo(ship.x-14,ship.y+11);ctx.closePath();ctx.fill()},cleanup(){window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up)}}
 }
});

registerGame({
 id:'cards',num:'20',title:'PIXEL PAIRS',icon:'🃏',cat:'puzzle',goalScore:200,
 factory(){
  const icons='🚀,💎,👾,🦖,🐸,⚡,🔥,👑'.split(',');
  let deck=icons.concat(icons).sort(()=>Math.random()-.5).map(ic=>({ic,open:false,done:false}));
  let sel=[],lock=false,moves=0;
  function down(e){
   if(lock)return;let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   let col=Math.floor((mx-180)/112),row=Math.floor((my-85)/112);
   if(col<0||col>3||row<0||row>3)return;
   let idx=row*4+col,c=deck[idx];if(c.open||c.done)return;
   c.open=true;sel.push(c);tone(520,.05);
   if(sel.length===2){moves++;lock=true;if(sel[0].ic===sel[1].ic){sel[0].done=sel[1].done=true;sel=[];lock=false;setScore(Math.max(50,500-moves*15));tone(840,.1);if(deck.every(x=>x.done))finish('ПОБЕДА!','ВСЕ ПАРЫ НАЙДЕНЫ ЗА '+moves+' ХОДОВ!')}else{setTimeout(()=>{sel[0].open=sel[1].open=false;sel=[];lock=false;tone(220,.08)},650)}}
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО КАРТОЧКАМ И НАЙДИ ВСЕ 8 ПАР ЗА МИНИМУМ ХОДОВ',update(){},draw(){clearCanvas();text('PIXEL PAIRS',400,38,17,'#ff2bd6');text('ХОДОВ: '+moves,400,66,11,'#00f5ff');deck.forEach((c,i)=>{let x=180+(i%4)*112,y=85+Math.floor(i/4)*112;ctx.fillStyle=c.done?'#123828':c.open?'#251b4d':'#161833';ctx.fillRect(x,y,98,98);ctx.strokeStyle=c.done?'#39ff14':'#00f5ff';ctx.lineWidth=2;ctx.strokeRect(x,y,98,98);if(c.open||c.done)text(c.ic,x+49,y+63,34,'#fff');else text('?',x+49,y+62,28,'#7a3cff')})},cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});
registerGame({
 id:'galaga',num:'21',title:'GALAGA',icon:'🚀',cat:'arcade',goalScore:250,
 factory(){
  let ship={x:400,y:545},shots=[],enemies=[],eShots=[],keys={},cool=0,wave=1,t=0;
  function spawnWave(){
   enemies=[];
   for(let r=0;r<3;r++)for(let c=0;c<8;c++)enemies.push({bx:150+c*70,by:95+r*48,x:0,y:0,dive:false,dy:0,dx:0,c:['#ff2bd6','#ffe600','#00f5ff'][r],phase:c*0.5+r});
  }
  spawnWave();
  function key(e){if(['ArrowLeft','ArrowRight',' ','a','d'].includes(e.key.toLowerCase()))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → / A D — КОРАБЛЬ • ПРОБЕЛ — ДВОЙНОЙ ЛАЗЕР • СБИВАЙ ПИКИРУЮЩИХ ВРАГОВ',update(dt){
   t+=dt;if(keys.ArrowLeft||keys.KeyA)ship.x=Math.max(30,ship.x-360*dt);
   if(keys.ArrowRight||keys.KeyD)ship.x=Math.min(770,ship.x+360*dt);
   cool-=dt;if((keys.Space||keys[' '])&&cool<=0){shots.push({x:ship.x-9,y:ship.y-14},{x:ship.x+9,y:ship.y-14});cool=.32;tone(820,.04)}
   shots.forEach(s=>s.y-=540*dt);shots=shots.filter(s=>s.y>-10);
   eShots.forEach(s=>s.y+=280*dt);eShots=eShots.filter(s=>s.y<615);
   if(Math.random()<dt*(0.7+wave*0.2)){
    let idle=enemies.filter(e=>!e.dive);
    if(idle.length){let e=idle[Math.floor(Math.random()*idle.length)];e.dive=true;e.dx=(ship.x-e.x)*0.75;e.dy=220+wave*20;eShots.push({x:e.x,y:e.y+12})}
   }
   enemies.forEach(e=>{
    if(!e.dive){e.x=e.bx+Math.sin(t*2.5+e.phase)*32;e.y=e.by+Math.cos(t*3+e.phase)*6}
    else{e.x+=e.dx*dt;e.y+=e.dy*dt;if(e.y>610){e.dive=false;e.y=e.by}}
   });
   for(let i=shots.length-1;i>=0;i--){
    for(let j=enemies.length-1;j>=0;j--){
     if(Math.hypot(shots[i].x-enemies[j].x,shots[i].y-enemies[j].y)<20){
      let bonus=enemies[j].dive?50:25;burst(enemies[j].x,enemies[j].y,10,enemies[j].c);
      shots.splice(i,1);enemies.splice(j,1);setScore(active.score+bonus);tone(580,.06);break;
     }
    }
   }
   if(!enemies.length){wave++;spawnWave();victoryJingle()}
   if(eShots.some(s=>Math.hypot(s.x-ship.x,s.y-ship.y)<18)||enemies.some(e=>Math.hypot(e.x-ship.x,e.y-ship.y)<24))finish('КОРАБЛЬ СБИТ','ВОЛНА: '+wave+' • СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('GALAGA • WAVE '+wave,400,32,16,'#00f5ff');
   enemies.forEach(e=>{ctx.fillStyle=e.c;ctx.fillRect(e.x-14,e.y-10,28,20);ctx.fillStyle='#fff';ctx.fillRect(e.x-8,e.y-4,5,5);ctx.fillRect(e.x+3,e.y-4,5,5)});
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.moveTo(ship.x,ship.y-20);ctx.lineTo(ship.x-20,ship.y+14);ctx.lineTo(ship.x+20,ship.y+14);ctx.closePath();ctx.fill();
   shots.forEach(s=>{ctx.fillStyle='#ffe600';ctx.fillRect(s.x-2,s.y,4,12)});
   eShots.forEach(s=>{ctx.fillStyle='#ff2bd6';ctx.fillRect(s.x-3,s.y,6,10)});
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'bomberman',num:'22',title:'BOMBERMAN',icon:'🧨',cat:'arcade',goalScore:200,
 factory(){
  const W=13,H=11,S=44,ox=114,oy=65;
  let grid=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>(x===0||y===0||x===W-1||y===H-1||(x%2===0&&y%2===0))?1:((x>2||y>2)&&Math.random()<.42?2:0)));
  let p={x:1,y:1},bombs=[],fires=[],bots=[{x:11,y:9,t:0},{x:11,y:1,t:0},{x:1,y:9,t:0}];
  function canWalk(x,y){return grid[y]&&grid[y][x]===0&&!bombs.some(b=>b.x===x&&b.y===y)}
  function boom(b){
   tone(130,.22,'sawtooth');shakeLeft=.18;
   [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
    for(let r=0;r<=2;r++){
     let nx=b.x+dx*r,ny=b.y+dy*r;if(!grid[ny]||grid[ny][nx]===1)break;
     fires.push({x:nx,y:ny,t:.4});
     if(grid[ny][nx]===2){grid[ny][nx]=0;setScore(active.score+20);break}
    }
   });
  }
  function key(e){
   let k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
   let d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];
   if(d&&canWalk(p.x+d[0],p.y+d[1])){p.x+=d[0];p.y+=d[1];tone(420,.03)}
   if(k===' '&&bombs.length<2&&!bombs.some(b=>b.x===p.x&&b.y===p.y)){bombs.push({x:p.x,y:p.y,t:2.1});tone(300,.06)}
  }
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — ХОДИТЬ • ПРОБЕЛ — БОМБА • УНИЧТОЖЬ 3 БОТОВ',update(dt){
   for(let i=bombs.length-1;i>=0;i--){bombs[i].t-=dt;if(bombs[i].t<=0){let b=bombs.splice(i,1)[0];boom(b)}}
   fires.forEach(f=>f.t-=dt);fires=fires.filter(f=>f.t>0);
   bots.forEach(b=>{
    b.t+=dt;if(b.t>.45){b.t=0;let dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>canWalk(b.x+dx,b.y+dy));if(dirs.length){let [dx,dy]=dirs[Math.floor(Math.random()*dirs.length)];b.x+=dx;b.y+=dy}}
   });
   for(let i=bots.length-1;i>=0;i--)if(fires.some(f=>f.x===bots[i].x&&f.y===bots[i].y)){bots.splice(i,1);setScore(active.score+100);tone(780,.1)}
   if(!bots.length)finish('ПОБЕДА!','ВСЕ БОТЫ ВЗОРВАНЫ • СЧЁТ: '+active.score);
   if(fires.some(f=>f.x===p.x&&f.y===p.y)||bots.some(b=>b.x===p.x&&b.y===p.y))finish('ВЗРЫВ!','СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('BOMBERMAN',400,36,17,'#ffe600');
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let v=grid[y][x],px=ox+x*S,py=oy+y*S;
    ctx.fillStyle=v===1?'#4b587c':v===2?'#9c5a2b':'#111726';ctx.fillRect(px+1,py+1,S-2,S-2);
   }
   bombs.forEach(b=>{ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(ox+b.x*S+S/2,oy+b.y*S+S/2,14,0,Math.PI*2);ctx.fill()});
   fires.forEach(f=>{ctx.fillStyle='#ffe600';ctx.fillRect(ox+f.x*S+4,oy+f.y*S+4,S-8,S-8)});
   bots.forEach(b=>{ctx.fillStyle='#ff477e';ctx.fillRect(ox+b.x*S+8,oy+b.y*S+8,S-16,S-16)});
   ctx.fillStyle='#00f5ff';ctx.fillRect(ox+p.x*S+8,oy+p.y*S+8,S-16,S-16);
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'dkong',num:'23',title:'DONKEY KONG',icon:'🦍',cat:'arcade',goalScore:200,
 factory(){
  const floors=[530,415,300,185,85];
  const ladders=[{x:640,f:0},{x:160,f:1},{x:620,f:2},{x:380,f:3}];
  let p={x:120,y:500,vy:0,f:0,onG:true},barrels=[],spawnT=1.2,keys={},stage=1;
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'← → — БЕГ • ↑ — ЛЕСТНИЦА • ПРОБЕЛ — ПРЫЖОК ЧЕРЕЗ БОЧКИ',update(dt){
   if(keys.ArrowLeft||keys.KeyA)p.x=Math.max(60,p.x-230*dt);
   if(keys.ArrowRight||keys.KeyD)p.x=Math.min(740,p.x+230*dt);
   let lad=ladders.find(l=>l.f===p.f&&Math.abs(p.x-l.x)<28);
   if((keys.ArrowUp||keys.KeyW)&&lad&&p.onG){p.f++;p.y=floors[p.f]-30;setScore(active.score+50);tone(640,.08)}
   if((keys.Space||keys[' '])&&p.onG){p.vy=-410;p.onG=false;tone(480,.06)}
   p.vy+=1100*dt;p.y+=p.vy*dt;
   if(p.y>=floors[p.f]-30){p.y=floors[p.f]-30;p.vy=0;p.onG=true}
   if(p.f===4){stage++;setScore(active.score+250);victoryJingle();p.f=0;p.x=120;p.y=floors[0]-30;barrels=[]}
   spawnT-=dt;if(spawnT<=0){barrels.push({x:220,y:floors[3]-14,f:3,dir:1});spawnT=Math.max(1.1,2.4-stage*0.2)}
   barrels.forEach(b=>{
    b.x+=b.dir*(190+stage*25)*dt;b.y=floors[b.f]-14;
    if(b.x>720){b.x=720;b.f--;b.dir=-1}else if(b.x<80){b.x=80;b.f--;b.dir=1}
   });
   barrels=barrels.filter(b=>b.f>=0);
   if(barrels.some(b=>Math.hypot(b.x-p.x,b.y-(p.y+15))<22))finish('БОЧКА СБИЛА!','ЭТАП: '+stage+' • СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('DONKEY KONG • STAGE '+stage,400,32,16,'#ffe600');
   floors.forEach((y,i)=>{ctx.fillStyle='#ff2bd6';ctx.fillRect(i===4?310:60,y,i===4?180:680,12)});
   ladders.forEach(l=>{ctx.strokeStyle='#00f5ff';ctx.lineWidth=3;ctx.strokeRect(l.x-12,floors[l.f+1],24,floors[l.f]-floors[l.f+1])});
   ctx.fillStyle='#ff8b32';ctx.fillRect(140,floors[3]-44,44,44);
   ctx.fillStyle='#39ff14';ctx.fillRect(385,floors[4]-28,30,28);
   ctx.fillStyle='#00f5ff';ctx.fillRect(p.x-12,p.y,24,30);
   barrels.forEach(b=>{ctx.fillStyle='#e0a04b';ctx.beginPath();ctx.arc(b.x,b.y,13,0,Math.PI*2);ctx.fill()});
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'digdug',num:'24',title:'DIG DUG',icon:'⛏️',cat:'arcade',goalScore:200,
 factory(){
  const W=16,H=11,S=44,ox=48,oy=65;
  let dirt=Array.from({length:H},(_,y)=>Array.from({length:W},()=>y>0?1:0));
  let p={x:8,y:0,dir:[1,0]},monsters=[{x:2,y:4,pump:0,t:0},{x:13,y:7,pump:0,t:0},{x:4,y:9,pump:0,t:0}],beam=null;
  dirt[4][2]=dirt[4][3]=dirt[7][13]=dirt[7][12]=dirt[9][4]=dirt[9][5]=0;
  function key(e){
   let k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
   let d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];
   if(d){p.dir=d;let nx=p.x+d[0],ny=p.y+d[1];if(nx>=0&&nx<W&&ny>=0&&ny<H){p.x=nx;p.y=ny;if(dirt[ny][nx]){dirt[ny][nx]=0;setScore(active.score+10);tone(280,.03)}}}
   if(k===' '){beam={x:p.x+p.dir[0],y:p.y+p.dir[1],t:.18};tone(740,.06);monsters.forEach(m=>{if(Math.abs(m.x-beam.x)<=1&&Math.abs(m.y-beam.y)<=1){m.pump++;if(m.pump>=3){m.dead=true;setScore(active.score+100);burst(ox+m.x*S+22,oy+m.y*S+22,16,'#ff2bd6');tone(920,.1)}}});monsters=monsters.filter(m=>!m.dead)}
  }
  window.addEventListener('keydown',key);
  return{hint:'СТРЕЛКИ / WASD — КОПАТЬ ТОННЕЛИ • ПРОБЕЛ (3 РАЗА) — НАДУТЬ МОНСТРА',update(dt){
   if(beam){beam.t-=dt;if(beam.t<=0)beam=null}
   monsters.forEach(m=>{
    if(m.pump>0){m.pump=Math.max(0,m.pump-dt*0.7);return}
    m.t+=dt;if(m.t>.42){m.t=0;let dx=Math.sign(p.x-m.x),dy=Math.sign(p.y-m.y);if(Math.random()<.6&&dx)m.x+=dx;else if(dy)m.y+=dy;dirt[m.y][m.x]=0}
   });
   if(!monsters.length)finish('ПОБЕДА!','ПОДЗЕМЕЛЬЕ ЗАЧИЩЕНО • СЧЁТ: '+active.score);
   if(monsters.some(m=>m.x===p.x&&m.y===p.y))finish('ПОЙМАН МОНСТРОМ!','СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('DIG DUG',400,36,17,'#00f5ff');
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    ctx.fillStyle=dirt[y][x]?(y<4?'#b87b30':y<8?'#8b5a36':'#5c361e'):'#0b0f1c';
    ctx.fillRect(ox+x*S,oy+y*S,S,S);
   }
   if(beam){ctx.fillStyle='#ffe600';ctx.fillRect(ox+beam.x*S+12,oy+beam.y*S+12,20,20)}
   monsters.forEach(m=>{let r=12+m.pump*5;ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(ox+m.x*S+22,oy+m.y*S+22,r,0,Math.PI*2);ctx.fill()});
   ctx.fillStyle='#00f5ff';ctx.fillRect(ox+p.x*S+8,oy+p.y*S+8,S-16,S-16);
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});

registerGame({
 id:'lander',num:'25',title:'LUNAR LANDER',icon:'🌕',cat:'arcade',goalScore:200,
 factory(){
  let ship={x:400,y:90,vx:40,vy:0,fuel:100},pad={x:330+Math.random()*140,y:530,w:110},keys={},landings=0;
  function key(e){if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();keys[e.code]=true;keys[e.key]=true}
  function up(e){keys[e.code]=false;keys[e.key]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'↑ / ПРОБЕЛ — ДВИГАТЕЛЬ • ← → — СТАБИЛИЗАЦИЯ • САДИСЬ МЯГКО НА ПЛАТФОРМУ',update(dt){
   if((keys.ArrowUp||keys.Space||keys[' '])&&ship.fuel>0){ship.vy-=230*dt;ship.fuel=Math.max(0,ship.fuel-18*dt);if(Math.random()<.4)tone(140,.04,'sawtooth')}
   if(keys.ArrowLeft||keys.KeyA)ship.vx-=130*dt;
   if(keys.ArrowRight||keys.KeyD)ship.vx+=130*dt;
   ship.vy+=95*dt;ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;
   if(ship.x<20||ship.x>780)finish('УЛЕТЕЛ С ОРБИТЫ!','ПОСАДОК: '+landings);
   if(ship.y+18>=pad.y){
    if(ship.x>pad.x&&ship.x<pad.x+pad.w&&ship.vy<95&&Math.abs(ship.vx)<55){
     landings++;setScore(active.score+200+Math.floor(ship.fuel));victoryJingle();
     ship={x:120+Math.random()*560,y:85,vx:(Math.random()-.5)*80,vy:0,fuel:Math.min(100,ship.fuel+45)};
     pad.x=120+Math.random()*540;
    }else finish('ЖЁСТКАЯ ПОСАДКА!','СКОРОСТЬ: '+Math.floor(ship.vy)+' • СЧЁТ: '+active.score);
   }
  },draw(){
   clearCanvas();text('LUNAR LANDER',400,34,17,'#ffe600');
   text(`FUEL: ${Math.ceil(ship.fuel)}%   VY: ${Math.floor(ship.vy)}`,400,66,11,ship.vy>90?'#ff2bd6':'#39ff14');
   ctx.fillStyle='#2b3048';ctx.fillRect(0,pad.y,800,70);
   ctx.fillStyle='#39ff14';ctx.fillRect(pad.x,pad.y,pad.w,10);
   ctx.fillStyle='#00f5ff';ctx.fillRect(ship.x-14,ship.y-16,28,32);
   ctx.strokeStyle='#ffe600';ctx.beginPath();ctx.moveTo(ship.x-14,ship.y+16);ctx.lineTo(ship.x-20,ship.y+24);ctx.moveTo(ship.x+14,ship.y+16);ctx.lineTo(ship.x+20,ship.y+24);ctx.stroke();
   if((keys.ArrowUp||keys.Space||keys[' '])&&ship.fuel>0){ctx.fillStyle='#ff8b32';ctx.fillRect(ship.x-7,ship.y+17,14,14)}
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});
registerGame({
 id:'flappy',num:'03',title:'PIXEL FLIGHT',icon:'🐤',cat:'reaction',goalScore:5,
 factory(){
  let bird={x:190,y:280,vy:0},pipes=[],timer=0,passed=0,dead=false,ground=555,wing=0;
  function flap(e){if(e&&e.type==='keydown'&&e.code!=='Space'&&e.key!=='ArrowUp')return;if(e&&e.type==='keydown')e.preventDefault();bird.vy=-370;wing=.22;tone(500,.07)}
  window.addEventListener('keydown',flap);canvas.addEventListener('pointerdown',flap);
  return{hint:'ПРОБЕЛ / КЛИК / КАСАНИЕ — ВЗМАХНУТЬ КРЫЛЬЯМИ',update(dt){bird.vy+=900*dt;bird.y+=bird.vy*dt;timer+=dt;wing=Math.max(0,wing-dt);if(timer>1.55){timer=0;let gap=148,top=75+Math.random()*275;pipes.push({x:820,top,gap,scored:false})}pipes.forEach(p=>{p.x-=220*dt;if(!p.scored&&p.x+68<bird.x){p.scored=true;passed++;setScore(passed);tone(800,.08)}if(bird.x+14>p.x&&bird.x-14<p.x+68&&(bird.y-12<p.top||bird.y+12>p.top+p.gap))dead=true});pipes=pipes.filter(p=>p.x>-80);if(bird.y<0||bird.y+14>ground)dead=true;if(dead)finish('ПОЛЁТ ОКОНЧЕН','ПРЕПЯТСТВИЙ: '+passed)},draw(){clearCanvas();ctx.fillStyle='#101a42';ctx.fillRect(0,0,800,ground);for(let i=0;i<50;i++){ctx.fillStyle='#ffffff88';ctx.fillRect((i*137)%800,(i*71)%420,2,2)}pipes.forEach(p=>{ctx.fillStyle='#39ff14';ctx.fillRect(p.x,0,68,p.top);ctx.fillRect(p.x-5,p.top-18,78,18);ctx.fillRect(p.x,p.top+p.gap,68,ground-p.top-p.gap);ctx.fillRect(p.x-5,p.top+p.gap,78,18);ctx.strokeStyle='#d6ffb8';ctx.strokeRect(p.x+4,0,60,p.top);ctx.strokeRect(p.x+4,p.top+p.gap,60,ground-p.top-p.gap)});ctx.fillStyle='#ffe600';ctx.fillRect(0,ground,800,45);ctx.fillStyle='#b87b30';for(let x=0;x<800;x+=22)ctx.fillRect(x,ground+15,12,7);ctx.fillStyle='#ffb52e';ctx.beginPath();ctx.ellipse(bird.x,bird.y,18,14,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe875';ctx.beginPath();ctx.ellipse(bird.x-3,bird.y+(wing>0?-4:3),9,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(bird.x+5,bird.y-8,7,7);ctx.fillStyle='#080814';ctx.fillRect(bird.x+8,bird.y-6,3,3);ctx.fillStyle='#ff542b';ctx.fillRect(bird.x+15,bird.y-1,12,7);text('PIXEL FLIGHT',400,35,16,'#ffe600')},cleanup(){window.removeEventListener('keydown',flap);canvas.removeEventListener('pointerdown',flap)}}
 }
});
