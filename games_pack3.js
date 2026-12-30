registerGame({
 id:'tictactoe',num:'51',title:'TIC-TAC-TOE AI',icon:'⭕',cat:'board',goalScore:200,
 factory(){
  const S=130,ox=205,oy=115;let board=Array(9).fill(''),wins=0,lock=false;
  const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function checkWin(b){for(let[a,c,d] of lines)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.includes('')?null:'D'}
  function botMove(){
   for(let mark of ['O','X']){
    for(let i=0;i<9;i++)if(!board[i]){board[i]=mark;if(checkWin(board)===mark){board[i]='O';return}board[i]=''}
   }
   if(!board[4]){board[4]='O';return}
   let free=board.map((v,i)=>v===''?i:-1).filter(i=>i>=0);
   if(free.length)board[free[Math.floor(Math.random()*free.length)]]='O';
  }
  function endRound(res){
   lock=true;
   if(res==='X'){wins++;setScore(active.score+150);victoryJingle();setTimeout(()=>{board=Array(9).fill('');lock=false},700)}
   else if(res==='D'){setScore(active.score+40);tone(440,.1);setTimeout(()=>{board=Array(9).fill('');lock=false},700)}
   else finish('ИИ ПОБЕДИЛ!','ПОБЕД ПОДРЯД: '+wins+' • СЧЁТ: '+active.score);
  }
  function down(e){
   if(lock)return;let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   let c=Math.floor((mx-ox)/S),row=Math.floor((my-oy)/S);
   if(c<0||c>2||row<0||row>2)return;
   let idx=row*3+c;if(board[idx])return;
   board[idx]='X';tone(620,.05);
   let res=checkWin(board);if(res){endRound(res);return}
   botMove();tone(380,.05);
   res=checkWin(board);if(res)endRound(res);
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО КЛЕТКАМ • ОБЫГРАЙ УМНОГО БОТА В КРЕСТИКИ-НОЛИКИ',update(){},draw(){
   clearCanvas();text('TIC-TAC-TOE AI • WINS: '+wins,400,42,16,'#00f5ff');
   ctx.strokeStyle='#7a3cff';ctx.lineWidth=4;
   for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(ox+i*S,oy);ctx.lineTo(ox+i*S,oy+3*S);ctx.stroke();ctx.beginPath();ctx.moveTo(ox,oy+i*S);ctx.lineTo(ox+3*S,oy+i*S);ctx.stroke()}
   board.forEach((v,i)=>{if(v)text(v,ox+(i%3)*S+S/2,oy+Math.floor(i/3)*S+S/2+20,54,v==='X'?'#39ff14':'#ff2bd6')});
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'connect4',num:'52',title:'CONNECT 4',icon:'🔴',cat:'board',goalScore:250,
 factory(){
  const W=7,H=6,S=68,ox=162,oy=115;let grid=Array.from({length:H},()=>Array(W).fill(0)),lock=false;
  function drop(col,who){for(let y=H-1;y>=0;y--)if(!grid[y][col]){grid[y][col]=who;return y}return -1}
  function hasWin(who){
   const dirs=[[1,0],[0,1],[1,1],[1,-1]];
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x]===who)for(let[dx,dy] of dirs)if([1,2,3].every(k=>grid[y+dy*k]?.[x+dx*k]===who))return true;
   return false;
  }
  function botTurn(){
   for(let who of [2,1]){for(let c=0;c<W;c++){let r=drop(c,who);if(r>=0){let ok=hasWin(who);grid[r][c]=0;if(ok){drop(c,2);return}}}}
   let cols=[3,2,4,1,5,0,6].filter(c=>grid[0][c]===0);
   if(cols.length)drop(cols[Math.floor(Math.random()*Math.min(4,cols.length))],2);
  }
  function down(e){
   if(lock)return;let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width;
   let col=Math.floor((mx-ox)/S);if(col<0||col>=W||grid[0][col])return;
   drop(col,1);tone(580,.05);
   if(hasWin(1)){lock=true;setScore(active.score+250);victoryJingle();setTimeout(()=>{grid=Array.from({length:H},()=>Array(W).fill(0));lock=false},800);return}
   botTurn();tone(360,.05);
   if(hasWin(2))finish('БОТ СОБРАЛ 4 В РЯД!','СЧЁТ: '+active.score);
   else if(grid[0].every(v=>v!==0))grid=Array.from({length:H},()=>Array(W).fill(0));
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКНИ ПО КОЛОНКЕ, ЧТОБЫ БРОСИТЬ ФИШКУ • СОБЕРИ 4 В РЯД',update(){},draw(){
   clearCanvas();text('CONNECT 4 (ЧЕТЫРЕ В РЯД)',400,42,16,'#ffe600');
   ctx.fillStyle='#19224a';ctx.fillRect(ox-6,oy-6,W*S+12,H*S+12);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let v=grid[y][x];ctx.fillStyle=v===1?'#39ff14':v===2?'#ff2bd6':'#080817';
    ctx.beginPath();ctx.arc(ox+x*S+S/2,oy+y*S+S/2,25,0,Math.PI*2);ctx.fill();
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'checkers',num:'53',title:'CHECKERS',icon:'🏁',cat:'board',goalScore:250,
 factory(){
  const N=6,S=74,ox=178,oy=95;let board=Array.from({length:N},()=>Array(N).fill(null)),sel=null;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if((x+y)%2===1){if(y<2)board[y][x]={p:2,k:false};else if(y>3)board[y][x]={p:1,k:false}}
  function getMoves(who){
   let jumps=[],steps=[];
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let c=board[y][x];if(!c||c.p!==who)continue;
    let dirs=c.k?[-1,1]:(who===1?[-1]:[1]);
    for(let dy of dirs)for(let dx of [-1,1]){
     let nx=x+dx,ny=y+dy,jx=x+dx*2,jy=y+dy*2;
     if(board[ny]?.[nx]&&board[ny][nx].p!==who&&board[jy]?.[jx]===null)jumps.push({fx:x,fy:y,tx:jx,ty:jy,cx:nx,cy:ny});
     else if(board[ny]?.[nx]===null)steps.push({fx:x,fy:y,tx:nx,ty:ny});
    }
   }
   return jumps.length?jumps:steps;
  }
  function applyMove(m){
   let c=board[m.fy][m.fx];board[m.ty][m.tx]=c;board[m.fy][m.fx]=null;
   if(m.cx!==undefined){board[m.cy][m.cx]=null;if(c.p===1)setScore(active.score+50)}
   if((c.p===1&&m.ty===0)||(c.p===2&&m.ty===N-1))c.k=true;
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*800/r.width-ox)/S),y=Math.floor(((e.clientY-r.top)*600/r.height-oy)/S);
   if(x<0||x>=N||y<0||y>=N)return;
   let moves=getMoves(1);
   if(board[y][x]?.p===1){sel={x,y};tone(520,.04);return}
   if(sel){
    let m=moves.find(v=>v.fx===sel.x&&v.fy===sel.y&&v.tx===x&&v.ty===y);
    if(m){
     applyMove(m);sel=null;tone(680,.06);
     let bm=getMoves(2);
     if(!bm.length){setScore(active.score+250);finish('ПОБЕДА В ШАШКИ!','СЧЁТ: '+active.score);return}
     applyMove(bm[Math.floor(Math.random()*bm.length)]);
     if(!getMoves(1).length)finish('ПАРТИЯ ПРОИГРАНА!','СЧЁТ: '+active.score);
    }
   }
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'ВЫБЕРИ СВОЮ ШАШКУ (ЗЕЛЁНУЮ) И ХОДИ ПО ДИАГОНАЛИ • БИТЬ ОБЯЗАТЕЛЬНО',update(){},draw(){
   clearCanvas();text('MINI CHECKERS 6×6',400,38,17,'#00f5ff');
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let px=ox+x*S,py=oy+y*S;ctx.fillStyle=(x+y)%2?'#22294a':'#111426';ctx.fillRect(px,py,S,S);
    if(sel&&sel.x===x&&sel.y===y){ctx.strokeStyle='#ffe600';ctx.lineWidth=3;ctx.strokeRect(px+2,py+2,S-4,S-4)}
    let c=board[y][x];if(c){ctx.fillStyle=c.p===1?'#39ff14':'#ff2bd6';ctx.beginPath();ctx.arc(px+S/2,py+S/2,24,0,Math.PI*2);ctx.fill();if(c.k)text('♛',px+S/2,py+S/2+8,18,'#ffe600')}
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});


registerGame({
 id:'battleship',num:'54',title:'BATTLESHIP',icon:'🚢',cat:'board',goalScore:250,
 factory(){
  const N=7,S=62,ox=183,oy=95;let grid=Array.from({length:N},()=>Array(N).fill(0)),shots=26,hits=0,totalDecks=9;
  [3,2,2,1,1].forEach(len=>{
   let placed=false;while(!placed){
    let horiz=Math.random()<.5,x=Math.floor(Math.random()*(horiz?N-len+1:N)),y=Math.floor(Math.random()*(horiz?N:N-len+1));
    let ok=true;for(let k=0;k<len;k++)if(grid[y+(horiz?0:k)][x+(horiz?k:0)]!==0)ok=false;
    if(ok){for(let k=0;k<len;k++)grid[y+(horiz?0:k)][x+(horiz?k:0)]=1;placed=true}
   }
  });
  function down(e){
   let r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*800/r.width-ox)/S),y=Math.floor(((e.clientY-r.top)*600/r.height-oy)/S);
   if(x<0||x>=N||y<0||y>=N||grid[y][x]>1||shots<=0)return;
   shots--;
   if(grid[y][x]===1){grid[y][x]=2;hits++;setScore(active.score+45);burst(ox+x*S+31,oy+y*S+31,14,'#ff2bd6');tone(780,.08)}
   else{grid[y][x]=3;tone(260,.05)}
   if(hits===totalDecks){setScore(active.score+shots*15);finish('ФЛОТ ПОТОПЛЕН!','ОСТАЛОСЬ СНАРЯДОВ: '+shots+' • СЧЁТ: '+active.score)}
   else if(shots===0)finish('ЗАКОНЧИЛИСЬ СНАРЯДЫ!','ПОПАДАНИЙ: '+hits+'/'+totalDecks);
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'СТРЕЛЯЙ ПО КЛЕТКАМ ПОЛЯ 7×7 • НАЙДИ 5 КОРАБЛЕЙ (9 ПАЛУБ) ЗА 26 ЗАЛПОВ',update(){},draw(){
   clearCanvas();text('BATTLESHIP (МОРСКОЙ БОЙ)',400,36,16,'#00f5ff');
   text(`ЗАЛПОВ: ${shots}   ЦЕЛИ: ${hits}/${totalDecks}`,400,68,11,'#ffe600');
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let v=grid[y][x],px=ox+x*S,py=oy+y*S;
    ctx.fillStyle=v===2?'#5b182b':v===3?'#111c30':'#1b355c';ctx.fillRect(px+2,py+2,S-4,S-4);
    if(v===2)text('🔥',px+S/2,py+41,26,'#fff');else if(v===3)text('•',px+S/2,py+40,26,'#00f5ff');
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'rps',num:'55',title:'RPS TOURNAMENT',icon:'✊',cat:'board',goalScore:200,
 factory(){
  const opts=[{id:0,ic:'✊',name:'КАМЕНЬ'},{id:1,ic:'✌️',name:'НОЖНИЦЫ'},{id:2,ic:'✋',name:'БУМАГА'}];
  let pWins=0,bWins=0,lastP=-1,lastB=-1,msg='ВЫБЕРИ СВОЙ ЖЕСТ ВНИЗУ!';
  function play(pick){
   let bot=Math.floor(Math.random()*3);lastP=pick;lastB=bot;
   if(pick===bot){msg='НИЧЬЯ! ЕЩЁ РАЗ!';tone(400,.07)}
   else if((pick===0&&bot===1)||(pick===1&&bot===2)||(pick===2&&bot===0)){
    pWins++;setScore(active.score+80);msg='РАУНД ЗА ТОБОЙ!';tone(760,.09);
    if(pWins>=5){setScore(active.score+150);finish('ЧЕМПИОН ТУРНИРА!','СЧЁТ: '+pWins+':'+bWins)}
   }else{
    bWins++;msg='БОТ ЗАБРАЛ РАУНД!';tone(200,.14,'sawtooth');
    if(bWins>=5)finish('БОТ ПОБЕДИЛ В ТУРНИРЕ!','СЧЁТ: '+pWins+':'+bWins);
   }
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   if(my>=415&&my<=535){let idx=Math.floor((mx-175)/155);if(idx>=0&&idx<3)play(idx)}
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКНИ ПО ОДНОЙ ИЗ ТРЁХ КАРТОЧЕК • ИГРА ДО 5 ПОБЕД',update(){},draw(){
   clearCanvas();text('RPS TOURNAMENT',400,38,17,'#ffe600');
   text(`ТЫ: ${pWins}   VS   БОТ: ${bWins}`,400,76,14,'#00f5ff');
   text(lastP>=0?opts[lastP].ic:'❓',270,245,68,'#39ff14');
   text('VS',400,235,18,'#ff2bd6');
   text(lastB>=0?opts[lastB].ic:'❓',530,245,68,'#ff2bd6');
   text(msg,400,340,12,'#ffe600');
   opts.forEach((o,i)=>{
    let x=175+i*155;ctx.fillStyle='#161933';ctx.fillRect(x,415,140,115);
    ctx.strokeStyle='#00f5ff';ctx.lineWidth=2;ctx.strokeRect(x,415,140,115);
    text(o.ic,x+70,475,40,'#fff');text(o.name,x+70,512,9,'#ffe600');
   });
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'blackjack',num:'56',title:'BLACKJACK 21',icon:'♠️',cat:'board',goalScore:200,
 factory(){
  const suits=['♠','♥','♦','♣'],ranks=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
  let deck=[],pHand=[],dHand=[],lives=3,roundOver=false,msg='';
  function buildDeck(){deck=[];for(let s of suits)for(let r of ranks)deck.push({s,r});deck.sort(()=>Math.random()-.5)}
  function val(hand){
   let sum=0,aces=0;
   for(let c of hand){if(c.r==='A'){sum+=11;aces++}else if(['K','Q','J'].includes(c.r))sum+=10;else sum+=Number(c.r)}
   while(sum>21&&aces>0){sum-=10;aces--}return sum;
  }
  function deal(){
   if(deck.length<12)buildDeck();
   pHand=[deck.pop(),deck.pop()];dHand=[deck.pop(),deck.pop()];roundOver=false;msg='ЕЩЁ КАРТУ ИЛИ ХВАТИТ?';
   if(val(pHand)===21){roundOver=true;setScore(active.score+150);msg='БЛЭКДЖЕК! +150';victoryJingle()}
  }
  buildDeck();deal();
  function hit(){
   if(roundOver)return;pHand.push(deck.pop());tone(600,.05);
   if(val(pHand)>21){roundOver=true;lives--;msg='ПЕРЕБОР ('+val(pHand)+')!';tone(160,.2,'sawtooth');if(lives<=0)finish('ПРОИГРЫШ В 21!','СЧЁТ: '+active.score)}
  }
  function stand(){
   if(roundOver)return;roundOver=true;
   while(val(dHand)<17)dHand.push(deck.pop());
   let pv=val(pHand),dv=val(dHand);
   if(dv>21||pv>dv){setScore(active.score+100);msg=`ПОБЕДА! ${pv} ПРОТИВ ${dv}`;victoryJingle()}
   else if(pv===dv){msg=`НИЧЬЯ (${pv}:${dv})`;tone(440,.08)}
   else{lives--;msg=`ДИЛЕР ВЗЯЛ (${dv} > ${pv})`;tone(160,.2,'sawtooth');if(lives<=0)finish('ДИЛЕР ПОБЕДИЛ!','СЧЁТ: '+active.score)}
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   if(my>=485&&my<=545){
    if(!roundOver&&mx>=190&&mx<=380)hit();
    else if(!roundOver&&mx>=420&&mx<=610)stand();
    else if(roundOver&&lives>0&&mx>=280&&mx<=520)deal();
   }
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'НАБИРАЙ БЛИЖЕ К 21, НО НЕ БОЛЬШЕ • КНОПКИ ВНИЗУ ЭКРАНА',update(){},draw(){
   clearCanvas();text('BLACKJACK 21',400,34,17,'#ffe600');text('LIVES: '+'♥ '.repeat(Math.max(0,lives)),400,66,11,'#ff2bd6');
   text('ДИЛЕР: '+(roundOver?val(dHand):'?'),400,115,12,'#00f5ff');
   dHand.forEach((c,i)=>{let x=310+i*75;ctx.fillStyle=(!roundOver&&i===1)?'#7a3cff':'#fff';ctx.fillRect(x,130,62,88);if(roundOver||i===0)text(c.r+c.s,x+31,182,16,(c.s==='♥'||c.s==='♦')?'#ff2bd6':'#050510')});
   text('ТЫ: '+val(pHand),400,275,12,'#39ff14');
   pHand.forEach((c,i)=>{let x=310+i*75-(pHand.length-2)*35;ctx.fillStyle='#fff';ctx.fillRect(x,290,62,88);text(c.r+c.s,x+31,342,16,(c.s==='♥'||c.s==='♦')?'#ff2bd6':'#050510')});
   text(msg,400,435,12,'#ffe600');
   if(!roundOver){
    ctx.fillStyle='#143b2a';ctx.fillRect(190,485,190,56);ctx.strokeStyle='#39ff14';ctx.strokeRect(190,485,190,56);text('ЕЩЁ (HIT)',285,520,11,'#fff');
    ctx.fillStyle='#3b142a';ctx.fillRect(420,485,190,56);ctx.strokeStyle='#ff2bd6';ctx.strokeRect(420,485,190,56);text('ХВАТИТ',515,520,11,'#fff');
   }else if(lives>0){
    ctx.fillStyle='#19224a';ctx.fillRect(280,485,240,56);ctx.strokeStyle='#00f5ff';ctx.strokeRect(280,485,240,56);text('СЛЕДУЮЩАЯ РАЗДАЧА',400,520,10,'#ffe600');
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'diceduel',num:'57',title:'DICE DUEL',icon:'🎲',cat:'board',goalScore:250,
 factory(){
  let pTot=0,bTot=0,turnBank=0,d1=6,d2=6,playerTurn=true,msg='БРОСАЙ КУБИКИ ИЛИ ЗАБИРАЙ БАНК!';
  function roll(){
   if(!playerTurn)return;
   d1=1+Math.floor(Math.random()*6);d2=1+Math.floor(Math.random()*6);
   if(d1===1||d2===1){turnBank=0;msg='ВЫПАЛА ЕДИНИЦА! БАНК СГОРЕЛ!';tone(160,.2,'sawtooth');botPhase()}
   else{turnBank+=d1+d2;msg=`БАНК ХОДА: +${turnBank} ОЧКОВ`;tone(640,.05)}
  }
  function hold(){
   if(!playerTurn||turnBank===0)return;
   pTot+=turnBank;setScore(active.score+turnBank*4);turnBank=0;tone(820,.08);
   if(pTot>=50){setScore(active.score+200);finish('ПОБЕДА В КОСТИ!','ТЫ НАБРАЛ '+pTot+' ОЧКОВ!');return}
   botPhase();
  }
  function botPhase(){
   playerTurn=false;
   setTimeout(()=>{
    let bank=0;
    for(let k=0;k<3;k++){
     let a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);d1=a;d2=b;
     if(a===1||b===1){bank=0;msg='У БОТА ВЫПАЛА 1! ТВОЙ ХОД!';break}
     bank+=a+b;if(bTot+bank>=50||bank>=14)break;
    }
    bTot+=bank;if(bank>0)msg=`БОТ ЗАБРАЛ +${bank}! ТВОЙ ХОД!`;
    if(bTot>=50)finish('БОТ НАБРАЛ 50 ОЧКОВ!','СЧЁТ: '+pTot+':'+bTot);
    else playerTurn=true;
   },650);
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   if(playerTurn&&my>=475&&my<=540){if(mx>=185&&mx<=385)roll();else if(mx>=415&&mx<=615)hold()}
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'БРОСАЙ КУБИКИ ДО 50 ОЧКОВ • ЕСЛИ ВЫПАДЕТ 1 — БАНК ХОДА СГОРИТ!',update(){},draw(){
   clearCanvas();text('DICE DUEL (ДО 50 ОЧКОВ)',400,36,16,'#00f5ff');
   text(`ТЫ: ${pTot} / 50     БОТ: ${bTot} / 50`,400,76,13,'#ffe600');
   [d1,d2].forEach((v,i)=>{let x=290+i*130;ctx.fillStyle='#fff';ctx.fillRect(x,145,95,95);ctx.strokeStyle='#ff2bd6';ctx.lineWidth=4;ctx.strokeRect(x,145,95,95);text(String(v),x+47,208,42,v===1?'#ff2bd6':'#050510')});
   text('БАНК ХОДА: '+turnBank,400,305,15,'#39ff14');
   text(msg,400,365,11,'#fff');
   if(playerTurn){
    ctx.fillStyle='#19224a';ctx.fillRect(185,475,200,60);ctx.strokeStyle='#00f5ff';ctx.strokeRect(185,475,200,60);text('🎲 БРОСИТЬ',285,512,11,'#fff');
    ctx.fillStyle='#143b2a';ctx.fillRect(415,475,200,60);ctx.strokeStyle='#39ff14';ctx.strokeRect(415,475,200,60);text('💰 ЗАБРАТЬ',515,512,11,'#ffe600');
   }
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'nim',num:'58',title:'NIM MATCHES',icon:'🕯️',cat:'board',goalScore:250,
 factory(){
  let left=15,playerTurn=true,msg='ВОЗЬМИ 1, 2 ИЛИ 3 СВЕЧИ • ПОСЛЕДНЯЯ — ПОБЕДА!';
  function take(n){
   if(!playerTurn||n>left)return;
   left-=n;setScore(active.score+n*25);tone(660,.06);
   if(left===0){setScore(active.score+200);finish('ПОБЕДА В НИМ!','ТЫ ЗАБРАЛ ПОСЛЕДНЮЮ СВЕЧУ!');return}
   playerTurn=false;msg='БОТ ДУМАЕТ...';
   setTimeout(()=>{
    let bTake=(left%4)||1;bTake=Math.min(bTake,left);
    left-=bTake;tone(360,.08);
    if(left===0){finish('БОТ ЗАБРАЛ ПОСЛЕДНЮЮ!','СЧЁТ: '+active.score);return}
    msg=`БОТ ВЗЯЛ ${bTake} • ТВОЙ ХОД!`;playerTurn=true;
   },550);
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   if(playerTurn&&my>=460&&my<=530){let idx=Math.floor((mx-175)/155);if(idx>=0&&idx<3)take(idx+1)}
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'ЗАБИРАЙ 1, 2 ИЛИ 3 СВЕЧИ ЗА ХОД • КТО ЗАБЕРЁТ ПОСЛЕДНЮЮ — ПОБЕДИЛ',update(){},draw(){
   clearCanvas();text('NIM MATCHES (15 СВЕЧЕЙ)',400,36,16,'#ffe600');
   text('ОСТАЛОСЬ: '+left,400,76,14,'#00f5ff');
   for(let i=0;i<left;i++){let x=115+i*40;ctx.fillStyle='#ffe600';ctx.fillRect(x,180,14,120);ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(x+7,168,8,0,Math.PI*2);ctx.fill()}
   text(msg,400,375,11,'#39ff14');
   if(playerTurn)[1,2,3].forEach((n,i)=>{let x=175+i*155;ctx.fillStyle=n<=left?'#161933':'#0d0e1a';ctx.fillRect(x,460,140,65);ctx.strokeStyle=n<=left?'#00f5ff':'#333';ctx.strokeRect(x,460,140,65);text('ВЗЯТЬ '+n,x+70,500,12,n<=left?'#fff':'#555')});
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});
registerGame({
 id:'mastermind',num:'59',title:'MASTERMIND',icon:'🔐',cat:'puzzle',goalScore:300,
 factory(){
  let digits=['1','2','3','4','5','6'].sort(()=>Math.random()-.5).slice(0,4);
  let history=[],cur=[];
  function pushDigit(d){
   if(cur.length>=4||cur.includes(d))return;
   cur.push(d);tone(560,.04);
   if(cur.length===4){
    let bulls=0,cows=0;
    cur.forEach((v,i)=>{if(v===digits[i])bulls++;else if(digits.includes(v))cows++});
    history.push({guess:cur.join(' '),bulls,cows});cur=[];
    if(bulls===4){setScore(Math.max(200,900-history.length*80));finish('КОД ВЗЛОМАН!','ПОПЫТОК: '+history.length+' • СЧЁТ: '+active.score)}
    else if(history.length>=8)finish('СЕЙФ ЗАБЛОКИРОВАН!','КОД БЫЛ: '+digits.join(' '));
   }
  }
  function key(e){if(e.key>='1'&&e.key<='6')pushDigit(e.key);if(e.key==='Backspace')cur.pop()}
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   if(my>=495&&my<=555){let idx=Math.floor((mx-145)/86);if(idx>=0&&idx<6)pushDigit(String(idx+1))}
  }
  window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',down);
  return{hint:'ВВЕДИ 4 РАЗНЫЕ ЦИФРЫ (1–6) • 🟢 НА МЕСТЕ • 🟡 НЕ НА МЕСТЕ',update(){},draw(){
   clearCanvas();text('MASTERMIND (ВЗЛОМ КОДА)',400,34,16,'#00f5ff');
   text('ВВОД: '+(cur.join(' ')||'_ _ _ _'),400,72,15,'#ffe600');
   history.forEach((h,i)=>{let y=115+i*42;text(`${i+1}. [${h.guess}]   🟢 ${h.bulls}   🟡 ${h.cows}`,400,y,13,'#fff')});
   ['1','2','3','4','5','6'].forEach((d,i)=>{let x=145+i*86;ctx.fillStyle=cur.includes(d)?'#2a1559':'#161933';ctx.fillRect(x,495,74,56);ctx.strokeStyle='#39ff14';ctx.strokeRect(x,495,74,56);text(d,x+37,532,20,'#fff')});
  },cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'hanoi',num:'60',title:'TOWER OF HANOI',icon:'🗼',cat:'puzzle',goalScore:250,
 factory(){
  let pegs=[[4,3,2,1],[],[]],sel=-1,moves=0;
  function clickPeg(idx){
   if(sel===-1){if(pegs[idx].length){sel=idx;tone(520,.04)}return}
   if(sel===idx){sel=-1;return}
   let disk=pegs[sel][pegs[sel].length-1],top=pegs[idx][pegs[idx].length-1];
   if(!top||disk<top){
    pegs[idx].push(pegs[sel].pop());sel=-1;moves++;tone(680,.05);
    if(pegs[2].length===4){setScore(Math.max(200,800-moves*15));finish('БАШНЯ ПЕРЕНЕСЕНА!','ХОДОВ: '+moves+' (МИНИМУМ 15) • СЧЁТ: '+active.score)}
   }else{sel=-1;tone(180,.1,'sawtooth')}
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width;
   let p=Math.floor((mx-100)/200);if(p>=0&&p<3)clickPeg(p);
  }
  canvas.addEventListener('pointerdown',down);
  return{hint:'КЛИКАЙ ПО ШПИЛЯМ, ЧТОБЫ ПЕРЕЛОЖИТЬ ДИСКИ НА ПРАВЫЙ ШПИЛЬ',update(){},draw(){
   clearCanvas();text('TOWER OF HANOI',400,36,17,'#ffe600');text('ХОДОВ: '+moves,400,68,12,'#00f5ff');
   const cols=['','#39ff14','#00f5ff','#ff2bd6','#ff8b32'];
   [0,1,2].forEach(i=>{
    let cx=200+i*200;ctx.fillStyle=sel===i?'#ffe600':'#4b587c';ctx.fillRect(cx-6,170,12,310);ctx.fillRect(cx-80,480,160,16);
    pegs[i].forEach((d,h)=>{let w=36+d*28,y=450-h*32;ctx.fillStyle=cols[d];ctx.fillRect(cx-w/2,y,w,28)});
   });
  },cleanup(){canvas.removeEventListener('pointerdown',down)}}
 }
});
registerGame({
 id:'penalty',num:'61',title:'PENALTY SHOOTOUT',icon:'⚽',cat:'sport',goalScore:250,
 factory(){
  let aimX=400,aimDir=1,ball=null,keeper={x:400,tx:400},goals=0,shots=5;
  function kick(){
   if(ball||shots<=0)return;
   shots--;ball={x:400,y:510,tx:aimX,ty:195,t:0};
   keeper.tx=220+Math.random()*360;tone(480,.06);
  }
  function key(e){if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();kick()}}
  window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',kick);
  return{hint:'ПРОБЕЛ / КЛИК — ПРОБИТЬ ПЕНАЛЬТИ, КОГДА ПРИЦЕЛ В УГЛУ ВОРОТ (5 УДАРОВ)',update(dt){
   if(!ball){aimX+=aimDir*360*dt;if(aimX>580||aimX<220)aimDir*=-1;return}
   ball.t+=dt*2.4;
   ball.x=400+(ball.tx-400)*Math.min(1,ball.t);
   ball.y=510+(ball.ty-510)*Math.min(1,ball.t);
   keeper.x+=(keeper.tx-keeper.x)*dt*6;
   if(ball.t>=1){
    let saved=Math.abs(ball.x-keeper.x)<52;
    if(!saved){goals++;setScore(active.score+100);burst(ball.x,ball.y,18,'#39ff14');victoryJingle()}
    else{shakeLeft=.2;tone(150,.2,'sawtooth')}
    ball=null;
    if(shots===0){
     if(goals>=3)finish('ПОБЕДА В СЕРИИ!','ЗАБИТО ГОЛОВ: '+goals+'/5 • СЧЁТ: '+active.score);
     else finish('СЕРИЯ ПРОИГРАНА!','ЗАБИТО ГОЛОВ: '+goals+'/5');
    }
   }
  },draw(){
   clearCanvas();ctx.fillStyle='#0d2b1c';ctx.fillRect(0,220,800,380);
   ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(190,130,420,120);
   ctx.fillStyle='#ff2bd6';ctx.fillRect(keeper.x-38,165,76,82);
   if(!ball){ctx.strokeStyle='#ffe600';ctx.beginPath();ctx.arc(aimX,195,16,0,Math.PI*2);ctx.stroke()}
   let bx=ball?ball.x:400,by=ball?ball.y:510,br=ball?16-ball.t*5:16;
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fill();
   text('PENALTY SHOOTOUT',400,34,17,'#39ff14');
   text(`ГОЛЫ: ${goals}   ОСТАЛОСЬ УДАРОВ: ${shots}`,400,68,11,'#ffe600');
  },cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',kick)}}
 }
});

registerGame({
 id:'basketball',num:'62',title:'BASKETBALL',icon:'🏀',cat:'sport',goalScore:250,
 factory(){
  let rim={x:560,y:210,dir:1},ball=null,power=0,charging=false,timeLeft=40;
  function startCharge(e){if(e&&e.type==='keydown'&&e.code!=='Space')return;if(e&&e.type==='keydown')e.preventDefault();if(!ball)charging=true}
  function release(e){if(e&&e.type==='keyup'&&e.code!=='Space')return;if(!charging||ball)return;charging=false;ball={x:170,y:440,vx:340+power*260,vy:-(540+power*240),scored:false};power=0;tone(520,.06)}
  window.addEventListener('keydown',startCharge);window.addEventListener('keyup',release);
  canvas.addEventListener('pointerdown',startCharge);window.addEventListener('pointerup',release);
  return{hint:'ЗАЖМИ ПРОБЕЛ ИЛИ МЫШЬ ДЛЯ СИЛЫ БРОСКА И ОТПУСТИ В КОЛЬЦО (40 СЕК)',update(dt){
   timeLeft-=dt;if(timeLeft<=0){finish('ВРЕМЯ ВЫШЛО!','ЗАБРОШЕНО МЯЧЕЙ: '+Math.floor(active.score/50));return}
   rim.x+=rim.dir*(90+Math.min(120,active.score*.2))*dt;if(rim.x>670||rim.x<430)rim.dir*=-1;
   if(charging)power=Math.min(1,power+dt*1.35);
   if(ball){
    ball.vy+=980*dt;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
    if(!ball.scored&&ball.vy>0&&Math.abs(ball.x-rim.x)<32&&Math.abs(ball.y-rim.y)<16){
     ball.scored=true;setScore(active.score+50);burst(rim.x,rim.y,16,'#ffe600');tone(840,.1);
    }
    if(ball.y>620||ball.x>820)ball=null;
   }
  },draw(){
   clearCanvas();text('BASKETBALL',400,34,17,'#ff8b32');
   text('TIME: '+Math.ceil(timeLeft)+'s',400,66,12,'#00f5ff');
   ctx.fillStyle='#fff';ctx.fillRect(rim.x+34,rim.y-55,10,85);
   ctx.strokeStyle='#ff2bd6';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(rim.x-34,rim.y);ctx.lineTo(rim.x+34,rim.y);ctx.stroke();
   ctx.fillStyle='#222';ctx.fillRect(110,480,120,16);ctx.fillStyle='#39ff14';ctx.fillRect(110,480,120*power,16);
   let bx=ball?ball.x:170,by=ball?ball.y:440;
   ctx.fillStyle='#ff8b32';ctx.beginPath();ctx.arc(bx,by,18,0,Math.PI*2);ctx.fill();
  },cleanup(){window.removeEventListener('keydown',startCharge);window.removeEventListener('keyup',release);canvas.removeEventListener('pointerdown',startCharge);window.removeEventListener('pointerup',release)}}
 }
});

registerGame({
 id:'bowling',num:'63',title:'NEON BOWLING',icon:'🎳',cat:'sport',goalScore:250,
 factory(){
  let pins=[],ball=null,posX=400,dir=1,frame=1,throwNum=1;
  function resetPins(){
   pins=[];let rows=[1,2,3,4],idx=0;
   rows.forEach((cnt,r)=>{for(let c=0;c<cnt;c++)pins.push({x:400+(c-(cnt-1)/2)*42,y:170-r*28,alive:true,id:idx++})});
  }
  resetPins();
  function roll(){if(!ball){ball={x:posX,y:525,vy:-520};tone(420,.08)}}
  function key(e){if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();roll()}}
  window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',roll);
  return{hint:'ПРОБЕЛ / КЛИК — ПУСТИТЬ ШАР ПО ДОРОЖКЕ • ВЫБЕЙ СТРАЙК!',update(dt){
   if(!ball){posX+=dir*260*dt;if(posX>510||posX<290)dir*=-1;return}
   ball.y+=ball.vy*dt;
   pins.forEach(p=>{if(p.alive&&Math.hypot(p.x-ball.x,p.y-ball.y)<30){p.alive=false;setScore(active.score+25);burst(p.x,p.y,8,'#00f5ff');tone(740,.04)}});
   if(ball.y<60){
    ball=null;let left=pins.filter(p=>p.alive).length;
    if(left===0){if(throwNum===1)setScore(active.score+100);victoryJingle();frame++;throwNum=1;if(frame>5)finish('ИГРА ОКОНЧЕНА!','ФИНАЛЬНЫЙ СЧЁТ: '+active.score);else resetPins()}
    else if(throwNum===1){throwNum=2}
    else{frame++;throwNum=1;if(frame>5)finish('ИГРА ОКОНЧЕНА!','ФИНАЛЬНЫЙ СЧЁТ: '+active.score);else resetPins()}
   }
  },draw(){
   clearCanvas();ctx.fillStyle='#161b33';ctx.fillRect(260,55,280,520);
   ctx.strokeStyle='#00f5ff';ctx.strokeRect(260,55,280,520);
   text(`NEON BOWLING • FRAME ${frame}/5`,400,34,15,'#00f5ff');
   pins.forEach(p=>{if(p.alive){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ff2bd6';ctx.fillRect(p.x-6,p.y-3,12,4)}});
   let bx=ball?ball.x:posX,by=ball?ball.y:525;
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.arc(bx,by,18,0,Math.PI*2);ctx.fill();
  },cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',roll)}}
 }
});
registerGame({
 id:'airhockey',num:'64',title:'AIR HOCKEY',icon:'🏒',cat:'sport',goalScore:250,
 factory(){
  let p={x:400,y:490,r:26},bot={x:400,y:110,r:26},puck={x:400,y:300,vx:180,vy:220,r:16},pScore=0,bScore=0;
  function move(e){let r=canvas.getBoundingClientRect();p.x=Math.max(210,Math.min(590,(e.clientX-r.left)*800/r.width));p.y=Math.max(320,Math.min(550,(e.clientY-r.top)*600/r.height))}
  canvas.addEventListener('pointermove',move);
  function collideMallet(m){
   let dx=puck.x-m.x,dy=puck.y-m.y,d=Math.hypot(dx,dy);
   if(d<puck.r+m.r&&d>0){let nx=dx/d,ny=dy/d;puck.x=m.x+nx*(puck.r+m.r+1);puck.y=m.y+ny*(puck.r+m.r+1);puck.vx=nx*460;puck.vy=ny*460;tone(620,.04)}
  }
  return{hint:'УПРАВЛЯЙ БИТОЙ МЫШЬЮ НА СВОЕЙ ПОЛОВИНЕ СТОЛА • ДО 5 ШАЙБ',update(dt){
   let tx=puck.y<300?puck.x:400;bot.x+=Math.sign(tx-bot.x)*Math.min(Math.abs(tx-bot.x),260*dt);
   puck.x+=puck.vx*dt;puck.y+=puck.vy*dt;puck.vx*=0.996;puck.vy*=0.996;
   if(puck.x<196){puck.x=196;puck.vx=Math.abs(puck.vx)}
   if(puck.x>604){puck.x=604;puck.vx=-Math.abs(puck.vx)}
   if(puck.y<56){
    if(Math.abs(puck.x-400)<75){pScore++;setScore(active.score+100);victoryJingle();puck={x:400,y:300,vx:160,vy:200,r:16};if(pScore>=5)finish('ПОБЕДА В АЭРОХОККЕЙ!','СЧЁТ: '+pScore+':'+bScore)}
    else{puck.y=56;puck.vy=Math.abs(puck.vy)}
   }
   if(puck.y>564){
    if(Math.abs(puck.x-400)<75){bScore++;tone(150,.2,'sawtooth');puck={x:400,y:300,vx:-160,vy:-200,r:16};if(bScore>=5)finish('БОТ ПОБЕДИЛ!','СЧЁТ: '+pScore+':'+bScore)}
    else{puck.y=564;puck.vy=-Math.abs(puck.vy)}
   }
   collideMallet(p);collideMallet(bot);
  },draw(){
   clearCanvas();text(`AIR HOCKEY   ${pScore} : ${bScore}`,400,32,16,'#00f5ff');
   ctx.strokeStyle='#00f5ff';ctx.lineWidth=4;ctx.strokeRect(180,40,440,540);
   ctx.strokeStyle='#ff2bd655';ctx.beginPath();ctx.moveTo(180,310);ctx.lineTo(620,310);ctx.stroke();
   ctx.fillStyle='#050510';ctx.fillRect(325,36,150,8);ctx.fillRect(325,576,150,8);
   ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(bot.x,bot.y,bot.r,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(puck.x,puck.y,puck.r,0,Math.PI*2);ctx.fill();
  },cleanup(){canvas.removeEventListener('pointermove',move)}}
 }
});

registerGame({
 id:'minigolf',num:'65',title:'MINI GOLF',icon:'⛳',cat:'sport',goalScore:250,
 factory(){
  let ball={x:180,y:460,vx:0,vy:0,r:10},hole={x:620,y:150,r:18},wall={x:380,y:210,w:24,h:210};
  let drag=null,cur=null,strokes=0,lvl=1;
  function pos(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*600/r.height}}
  function down(e){if(Math.hypot(ball.vx,ball.vy)<10){drag=pos(e);cur=drag}}
  function move(e){if(drag)cur=pos(e)}
  function up(){
   if(!drag||!cur)return;
   let dx=drag.x-cur.x,dy=drag.y-cur.y;drag=null;cur=null;
   if(Math.hypot(dx,dy)<12)return;
   ball.vx=Math.max(-650,Math.min(650,dx*3.5));ball.vy=Math.max(-650,Math.min(650,dy*3.5));
   strokes++;tone(560,.05);
  }
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);window.addEventListener('pointerup',up);
  return{hint:'ПОТЯНИ МЫШЬЮ ОТ МЯЧА КАК РОГАТКУ И ОТПУСТИ • ЗАКАТИ МЯЧ В ЛУНКУ!',update(dt){
   ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vx*=0.985;ball.vy*=0.985;
   if(Math.hypot(ball.vx,ball.vy)<8){ball.vx=0;ball.vy=0}
   if(ball.x<110||ball.x>690){ball.vx*=-0.85;ball.x=Math.max(110,Math.min(690,ball.x))}
   if(ball.y<80||ball.y>540){ball.vy*=-0.85;ball.y=Math.max(80,Math.min(540,ball.y))}
   if(ball.x+ball.r>wall.x&&ball.x-ball.r<wall.x+wall.w&&ball.y+ball.r>wall.y&&ball.y-ball.r<wall.y+wall.h){
    if(Math.abs(ball.x-(wall.x+wall.w/2))>wall.w/2)ball.vx*=-0.85;else ball.vy*=-0.85;tone(300,.04);
   }
   if(Math.hypot(ball.x-hole.x,ball.y-hole.y)<hole.r&&Math.hypot(ball.vx,ball.vy)<320){
    setScore(active.score+Math.max(100,350-strokes*40));lvl++;victoryJingle();
    strokes=0;ball={x:170,y:150+Math.random()*340,vx:0,vy:0,r:10};hole={x:620,y:130+Math.random()*360,r:18};wall.y=140+Math.random()*200;
   }
  },draw(){
   clearCanvas();ctx.fillStyle='#103824';ctx.fillRect(100,70,600,480);
   ctx.strokeStyle='#39ff14';ctx.lineWidth=4;ctx.strokeRect(100,70,600,480);
   ctx.fillStyle='#7a3cff';ctx.fillRect(wall.x,wall.y,wall.w,wall.h);
   ctx.fillStyle='#050510';ctx.beginPath();ctx.arc(hole.x,hole.y,hole.r,0,Math.PI*2);ctx.fill();
   if(drag&&cur){ctx.strokeStyle='#ffe600';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(ball.x+(drag.x-cur.x),ball.y+(drag.y-cur.y));ctx.stroke()}
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();
   text(`MINI GOLF • HOLE ${lvl}   УДАРОВ: ${strokes}`,400,36,15,'#ffe600');
  },cleanup(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)}}
 }
});
registerGame({
 id:'pong2p',num:'66',title:'PONG 2P',icon:'👥',cat:'2p',goalScore:200,
 factory(){
  const p1={x:42,y:250,w:14,h:100},p2={x:744,y:250,w:14,h:100},ball={x:400,y:300,vx:340,vy:180,r:9};
  let s1=0,s2=0,keys={},serve=.5;
  function key(e){if(['ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  function reset(dir){ball.x=400;ball.y=300;ball.vx=dir*340;ball.vy=(Math.random()-.5)*260;serve=.5}
  return{hint:'ИГРОК 1: W / S • ИГРОК 2: ↑ / ↓ • ИГРА НА ДВОИХ ДО 5 ОЧКОВ',update(dt){
   if(keys.KeyW)p1.y-=410*dt;if(keys.KeyS)p1.y+=410*dt;p1.y=Math.max(52,Math.min(448,p1.y));
   if(keys.ArrowUp)p2.y-=410*dt;if(keys.ArrowDown)p2.y+=410*dt;p2.y=Math.max(52,Math.min(448,p2.y));
   if(serve>0){serve-=dt;return}
   ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
   if(ball.y<55||ball.y>545){ball.vy*=-1;ball.y=Math.max(55,Math.min(545,ball.y));tone(300,.04)}
   if(ball.vx<0&&ball.x-ball.r<p1.x+p1.w&&ball.x>p1.x&&ball.y>p1.y&&ball.y<p1.y+p1.h){ball.x=p1.x+p1.w+ball.r;ball.vx=Math.abs(ball.vx)*1.05;ball.vy+=((ball.y-(p1.y+p1.h/2))/50)*95;tone(520,.05)}
   if(ball.vx>0&&ball.x+ball.r>p2.x&&ball.x<p2.x+p2.w&&ball.y>p2.y&&ball.y<p2.y+p2.h){ball.x=p2.x-ball.r;ball.vx=-Math.abs(ball.vx)*1.05;ball.vy+=((ball.y-(p2.y+p2.h/2))/50)*95;tone(620,.05)}
   if(ball.x<-20){s2++;setScore((s1+s2)*50);reset(1);tone(740,.08)}
   if(ball.x>820){s1++;setScore((s1+s2)*50);reset(-1);tone(740,.08)}
   if(s1>=5)finish('ПОБЕДА ИГРОКА 1!','СЧЁТ: '+s1+' : '+s2);
   else if(s2>=5)finish('ПОБЕДА ИГРОКА 2!','СЧЁТ: '+s1+' : '+s2);
  },draw(){
   clearCanvas();text('CYBER PONG 2P',400,34,17,'#ffe600');
   ctx.strokeStyle='#52607c';ctx.setLineDash([10,12]);ctx.beginPath();ctx.moveTo(400,55);ctx.lineTo(400,550);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#39ff14';ctx.fillRect(p1.x,p1.y,p1.w,p1.h);
   ctx.fillStyle='#ff2bd6';ctx.fillRect(p2.x,p2.y,p2.w,p2.h);
   ctx.fillStyle='#00f5ff';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();
   text(String(s1),290,105,34,'#39ff14');text(String(s2),510,105,34,'#ff2bd6');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'tank2p',num:'67',title:'TANK DUEL 2P',icon:'🆚',cat:'2p',goalScore:200,
 factory(){
  const walls=[{x:240,y:160,w:36,h:280},{x:524,y:160,w:36,h:280},{x:360,y:282,w:80,h:36}];
  const t1={x:120,y:300,dir:1,hp:3,cool:0,c:'#39ff14'},t2={x:680,y:300,dir:3,hp:3,cool:0,c:'#ff2bd6'};
  let bullets=[],keys={};
  function key(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  function blocked(x,y){
   if(x<35||x>765||y<65||y>545)return true;
   return walls.some(w=>x+18>w.x&&x-18<w.x+w.w&&y+18>w.y&&y-18<w.y+w.h);
  }
  function shoot(t,owner){
   const vx=[0,1,0,-1],vy=[-1,0,1,0];
   bullets.push({x:t.x+vx[t.dir]*26,y:t.y+vy[t.dir]*26,vx:vx[t.dir]*380,vy:vy[t.dir]*380,owner});
   tone(owner===1?520:640,.05);
  }
  return{hint:'P1: WASD + ПРОБЕЛ • P2: СТРЕЛКИ + ENTER • ПО 3 ЖИЗНИ',update(dt){
   let d1=[0,0];if(keys.KeyW){d1=[0,-1];t1.dir=0}else if(keys.KeyD){d1=[1,0];t1.dir=1}else if(keys.KeyS){d1=[0,1];t1.dir=2}else if(keys.KeyA){d1=[-1,0];t1.dir=3}
   if(!blocked(t1.x+d1[0]*190*dt,t1.y+d1[1]*190*dt)){t1.x+=d1[0]*190*dt;t1.y+=d1[1]*190*dt}
   let d2=[0,0];if(keys.ArrowUp){d2=[0,-1];t2.dir=0}else if(keys.ArrowRight){d2=[1,0];t2.dir=1}else if(keys.ArrowDown){d2=[0,1];t2.dir=2}else if(keys.ArrowLeft){d2=[-1,0];t2.dir=3}
   if(!blocked(t2.x+d2[0]*190*dt,t2.y+d2[1]*190*dt)){t2.x+=d2[0]*190*dt;t2.y+=d2[1]*190*dt}
   t1.cool=Math.max(0,t1.cool-dt);t2.cool=Math.max(0,t2.cool-dt);
   if(keys.Space&&t1.cool<=0){shoot(t1,1);t1.cool=.45}
   if(keys.Enter&&t2.cool<=0){shoot(t2,2);t2.cool=.45}
   for(let i=bullets.length-1;i>=0;i--){
    let b=bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<20||b.x>780||b.y<50||b.y>560||walls.some(w=>b.x>w.x&&b.x<w.x+w.w&&b.y>w.y&&b.y<w.y+w.h)){bullets.splice(i,1);continue}
    if(b.owner===2&&Math.hypot(b.x-t1.x,b.y-t1.y)<22){bullets.splice(i,1);t1.hp--;setScore(active.score+100);burst(t1.x,t1.y,15,'#39ff14');tone(150,.2,'sawtooth');if(t1.hp<=0)finish('ПОБЕДА ИГРОКА 2!','ТАНК P1 УНИЧТОЖЕН')}
    else if(b.owner===1&&Math.hypot(b.x-t2.x,b.y-t2.y)<22){bullets.splice(i,1);t2.hp--;setScore(active.score+100);burst(t2.x,t2.y,15,'#ff2bd6');tone(150,.2,'sawtooth');if(t2.hp<=0)finish('ПОБЕДА ИГРОКА 1!','ТАНК P2 УНИЧТОЖЕН')}
   }
  },draw(){
   clearCanvas();text(`P1: ${'♥'.repeat(t1.hp)}   TANK DUEL   P2: ${'♥'.repeat(t2.hp)}`,400,32,14,'#00f5ff');
   ctx.strokeStyle='#7a3cff';ctx.strokeRect(20,50,760,510);
   walls.forEach(w=>{ctx.fillStyle='#8b5a36';ctx.fillRect(w.x,w.y,w.w,w.h)});
   [t1,t2].forEach(t=>{ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.dir*Math.PI/2);ctx.fillStyle=t.c;ctx.fillRect(-16,-16,32,32);ctx.fillStyle='#fff';ctx.fillRect(-4,-24,8,18);ctx.restore()});
   bullets.forEach(b=>{ctx.fillStyle='#ffe600';ctx.fillRect(b.x-4,b.y-4,8,8)});
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'sumo2p',num:'68',title:'SUMO 2P',icon:'🤼',cat:'2p',goalScore:200,
 factory(){
  let p1={x:330,y:300,vx:0,vy:0},p2={x:470,y:300,vx:0,vy:0},s1=0,s2=0,keys={};
  function resetRing(){p1={x:330,y:300,vx:0,vy:0};p2={x:470,y:300,vx:0,vy:0}}
  function key(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys[e.code]=true}
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);
  return{hint:'P1: WASD • P2: СТРЕЛКИ • ВЫТОЛКНИ СОПЕРНИКА ИЗ КРУГА (ДО 3 ПОБЕД)',update(dt){
   if(keys.KeyA)p1.vx-=480*dt;if(keys.KeyD)p1.vx+=480*dt;if(keys.KeyW)p1.vy-=480*dt;if(keys.KeyS)p1.vy+=480*dt;
   if(keys.ArrowLeft)p2.vx-=480*dt;if(keys.ArrowRight)p2.vx+=480*dt;if(keys.ArrowUp)p2.vy-=480*dt;if(keys.ArrowDown)p2.vy+=480*dt;
   [p1,p2].forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.92;p.vy*=0.92});
   let dx=p2.x-p1.x,dy=p2.y-p1.y,d=Math.hypot(dx,dy);
   if(d<56&&d>0){
    let nx=dx/d,ny=dy/d,overlap=56-d;
    p1.x-=nx*overlap/2;p1.y-=ny*overlap/2;p2.x+=nx*overlap/2;p2.y+=ny*overlap/2;
    let rvx=p2.vx-p1.vx,rvy=p2.vy-p1.vy,imp=(rvx*nx+rvy*ny)*1.4;
    if(imp<0){p1.vx+=nx*imp;p1.vy+=ny*imp;p2.vx-=nx*imp;p2.vy-=ny*imp;tone(340,.05)}
   }
   if(Math.hypot(p1.x-400,p1.y-300)>215){s2++;setScore((s1+s2)*80);victoryJingle();resetRing();if(s2>=3)finish('ПОБЕДА ИГРОКА 2!','СЧЁТ: '+s1+' : '+s2)}
   else if(Math.hypot(p2.x-400,p2.y-300)>215){s1++;setScore((s1+s2)*80);victoryJingle();resetRing();if(s1>=3)finish('ПОБЕДА ИГРОКА 1!','СЧЁТ: '+s1+' : '+s2)}
  },draw(){
   clearCanvas();text(`SUMO 2P   ${s1} : ${s2}`,400,34,17,'#ffe600');
   ctx.fillStyle='#191c33';ctx.beginPath();ctx.arc(400,300,215,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#ff2bd6';ctx.lineWidth=6;ctx.stroke();
   ctx.fillStyle='#39ff14';ctx.beginPath();ctx.arc(p1.x,p1.y,28,0,Math.PI*2);ctx.fill();text('P1',p1.x,p1.y+5,11,'#050510');
   ctx.fillStyle='#00f5ff';ctx.beginPath();ctx.arc(p2.x,p2.y,28,0,Math.PI*2);ctx.fill();text('P2',p2.x,p2.y+5,11,'#050510');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up)}}
 }
});

registerGame({
 id:'reaction',num:'69',title:'REACTION TEST',icon:'⚡',cat:'reaction',goalScore:250,
 factory(){
  let state='wait',timer=1.5+Math.random()*2.2,startT=0,results=[],msg='ЖДИ ЗЕЛЁНЫЙ ЭКРАН...';
  function nextRound(){
   if(results.length>=5){
    let avg=Math.round(results.reduce((a,b)=>a+b,0)/results.length);
    setScore(Math.max(100,650-avg));
    finish('ТЕСТ ЗАВЕРШЁН!','СРЕДНЕЕ ВРЕМЯ: '+avg+' МС • СЧЁТ: '+active.score);
    return;
   }
   state='wait';timer=1.4+Math.random()*2.5;msg='ЖДИ ЗЕЛЁНЫЙ ЭКРАН...';
  }
  function trigger(e){
   if(e&&e.type==='keydown'&&e.code!=='Space')return;
   if(e&&e.type==='keydown')e.preventDefault();
   if(state==='wait'){
    state='early';msg='ФАЛЬСТАРТ! СЛИШКОМ РАНО! КЛИКНИ ДЛЯ ПОВТОРА';tone(150,.2,'sawtooth');
   }else if(state==='early'){
    nextRound();
   }else if(state==='go'){
    let ms=Math.round(performance.now()-startT);
    results.push(ms);setScore(active.score+Math.max(20,140-Math.floor(ms/4)));
    state='done';msg=`ОТЛИЧНО! ${ms} МС • КЛИКНИ ДАЛЬШЕ`;tone(820,.08);
   }else if(state==='done'){
    nextRound();
   }
  }
  window.addEventListener('keydown',trigger);canvas.addEventListener('pointerdown',trigger);
  return{hint:'ЖМИ ПРОБЕЛ ИЛИ КЛИКАЙ КАК ТОЛЬКО ЭКРАН СТАНЕТ ЗЕЛЁНЫМ (5 ПОПЫТОК)',update(dt){
   if(state==='wait'){timer-=dt;if(timer<=0){state='go';startT=performance.now();msg='ЖМИ СЕЙЧАС!';tone(660,.06)}}
  },draw(){
   clearCanvas();
   ctx.fillStyle=state==='go'?'#0f3d1e':state==='early'?'#4a1026':'#141830';
   ctx.fillRect(90,110,620,360);ctx.strokeStyle=state==='go'?'#39ff14':'#00f5ff';ctx.lineWidth=4;ctx.strokeRect(90,110,620,360);
   text(`REACTION TEST (${results.length}/5)`,400,40,16,'#ffe600');
   text(msg,400,295,14,'#fff');
   if(results.length)text('ПОПЫТКИ (МС): '+results.join(' • '),400,530,11,'#00f5ff');
  },cleanup(){window.removeEventListener('keydown',trigger);canvas.removeEventListener('pointerdown',trigger)}}
 }
});

registerGame({
 id:'quickdraw',num:'70',title:'QUICK DRAW',icon:'🤠',cat:'reaction',goalScore:250,
 factory(){
  let state='wait',timer=1.5+Math.random()*2.4,goTime=0,round=1,msg='НЕ СТРЕЛЯЙ ДО КОМАНДЫ «ОГОНЬ!»';
  function nextDuel(){state='wait';timer=1.4+Math.random()*2.5;msg='ДЕРЖИ ПАЛЕЦ НА СПУСКЕ...'}
  function shoot(e){
   if(e&&e.type==='keydown'&&e.code!=='Space')return;
   if(e&&e.type==='keydown')e.preventDefault();
   if(state==='wait'){
    tone(140,.25,'sawtooth');finish('ФАЛЬСТАРТ!','ТЫ ВЫСТРЕЛИЛ РАНЬШЕ СИГНАЛА • РАУНД: '+round);
   }else if(state==='go'){
    let ms=Math.round(performance.now()-goTime);
    let botMs=Math.max(210,430-round*35);
    if(ms<=botMs){
     setScore(active.score+120);round++;state='win';msg=`ТЫ БЫСТРЕЕ! (${ms} МС VS ${botMs} МС)`;victoryJingle();
     setTimeout(nextDuel,1100);
    }else{
     tone(140,.25,'sawtooth');finish('КОВБОЙ ОПЕРЕДИЛ ТЕБЯ!',`${ms} МС ПРОТИВ ${botMs} МС • РАУНД: ${round}`);
    }
   }
  }
  window.addEventListener('keydown',shoot);canvas.addEventListener('pointerdown',shoot);
  return{hint:'ЖДИ СИГНАЛ «ОГОНЬ!» И СРАЗУ ЖМИ ПРОБЕЛ ИЛИ КЛИКАЙ ПО ЭКРАНУ',update(dt){
   if(state==='wait'){
    timer-=dt;if(timer<=0){state='go';goTime=performance.now();msg='🔥 ОГОНЬ! (FIRE!) 🔥';tone(880,.09)}
   }else if(state==='go'){
    let botMs=Math.max(210,430-round*35);
    if(performance.now()-goTime>botMs+400){tone(140,.25,'sawtooth');finish('СЛИШКОМ МЕДЛЕННО!','КОВБОЙ ВЫСТРЕЛИЛ ПЕРВЫМ • РАУНД: '+round)}
   }
  },draw(){
   clearCanvas();ctx.fillStyle='#2b1a10';ctx.fillRect(0,430,800,170);
   text('QUICK DRAW • ROUND '+round,400,38,17,'#ffe600');
   ctx.fillStyle='#39ff14';ctx.fillRect(190,320,36,110);ctx.fillRect(182,308,52,12);
   ctx.fillStyle='#ff2bd6';ctx.fillRect(574,320,36,110);ctx.fillRect(566,308,52,12);
   text(msg,400,195,state==='go'?24:13,state==='go'?'#39ff14':'#00f5ff');
  },cleanup(){window.removeEventListener('keydown',shoot);canvas.removeEventListener('pointerdown',shoot)}}
 }
});

registerGame({
 id:'pianotiles',num:'71',title:'PIANO TILES',icon:'🎹',cat:'reaction',goalScore:250,
 factory(){
  const W=100,ox=200,notes=[261,329,392,523],cols=['#00f5ff','#39ff14','#ffe600','#ff2bd6'];
  let tiles=[],spawnY=0,lives=3;
  for(let i=0;i<5;i++)tiles.push({col:Math.floor(Math.random()*4),y:360-i*135,h:125,hit:false});
  function tapLane(c){
   let target=tiles.filter(t=>!t.hit&&t.y+t.h>120).sort((a,b)=>b.y-a.y)[0];
   if(target&&target.col===c){
    target.hit=true;setScore(active.score+15);tone(notes[c],.12,'triangle');
   }else{
    lives--;shakeLeft=.18;tone(140,.18,'sawtooth');
    if(lives<=0)finish('ПРОМАХ ПО КЛАВИШЕ!','СЧЁТ: '+active.score);
   }
  }
  function key(e){
   const map={Digit1:0,KeyD:0,Digit2:1,KeyF:1,Digit3:2,KeyJ:2,Digit4:3,KeyK:3};
   if(map[e.code]!==undefined){e.preventDefault();tapLane(map[e.code])}
  }
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width;
   let c=Math.floor((mx-ox)/W);if(c>=0&&c<4)tapLane(c);
  }
  window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',down);
  return{hint:'КЛАВИШИ 1–4 / D F J K ИЛИ КЛИК ПО ДОРОЖКАМ • НЕ ПРОПУСКАЙ ПЛИТКИ!',update(dt){
   let spd=250+Math.min(260,active.score*0.35);
   tiles.forEach(t=>t.y+=spd*dt);
   let topY=Math.min(...tiles.map(t=>t.y));
   if(topY>-10)tiles.push({col:Math.floor(Math.random()*4),y:topY-135,h:125,hit:false});
   for(let i=tiles.length-1;i>=0;i--){
    if(tiles[i].y>580){
     if(!tiles[i].hit){lives--;shakeLeft=.18;tone(140,.18,'sawtooth');if(lives<=0){finish('ПРОПУЩЕНА ПЛИТКА!','СЧЁТ: '+active.score);return}}
     tiles.splice(i,1);
    }
   }
  },draw(){
   clearCanvas();text('PIANO TILES',400,32,17,'#00f5ff');text('LIVES: '+'♥ '.repeat(Math.max(0,lives)),400,62,11,'#ff2bd6');
   for(let c=0;c<4;c++){ctx.strokeStyle='#ffffff22';ctx.strokeRect(ox+c*W,75,W,505);text(String(c+1),ox+c*W+50,565,12,'#888')}
   tiles.forEach(t=>{
    ctx.fillStyle=t.hit?'#182438':cols[t.col];
    ctx.fillRect(ox+t.col*W+4,t.y,W-8,t.h);
   });
  },cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down)}}
 }
});

registerGame({
 id:'rhythmbeat',num:'72',title:'RHYTHM BEAT',icon:'🥁',cat:'reaction',goalScore:250,
 factory(){
  let rings=[{r:190}],spawnT=0,combo=0,lives=3,msg='ПОПАДИ В КРУГ!';
  function hit(e){
   if(e&&e.type==='keydown'&&e.code!=='Space')return;
   if(e&&e.type==='keydown')e.preventDefault();
   if(!rings.length)return;
   let diff=Math.abs(rings[0].r-42);
   if(diff<=22){
    let perf=diff<=8;rings.shift();combo++;
    setScore(active.score+(perf?50:25)+Math.min(30,combo*2));
    msg=perf?'🔥 PERFECT! +50':'✨ GOOD! +25';
    burst(400,300,perf?20:10,perf?'#39ff14':'#00f5ff');tone(perf?880:660,.08);
   }else{
    combo=0;lives--;msg='МИМО ТАКТА!';shakeLeft=.18;tone(150,.18,'sawtooth');
    if(lives<=0)finish('СБИЛСЯ С РИТМА!','МАКС. КОМБО: '+combo+' • СЧЁТ: '+active.score);
   }
  }
  window.addEventListener('keydown',hit);canvas.addEventListener('pointerdown',hit);
  return{hint:'ЖМИ ПРОБЕЛ ИЛИ КЛИКАЙ, КОГДА КОЛЬЦО СОВПАДЁТ С ЦЕНТРОМ!',update(dt){
   let spd=125+Math.min(110,active.score*0.12);
   spawnT+=dt;if(spawnT>=Math.max(.55,1.05-active.score/3000)){spawnT=0;rings.push({r:210})}
   for(let i=rings.length-1;i>=0;i--){
    rings[i].r-=spd*dt;
    if(rings[i].r<18){rings.splice(i,1);combo=0;lives--;msg='ПРОПУСК БИТА!';tone(150,.15,'sawtooth');if(lives<=0)finish('РИТМ ПОТЕРЯН!','СЧЁТ: '+active.score)}
   }
  },draw(){
   clearCanvas();text('RHYTHM BEAT',400,36,17,'#ff2bd6');
   text(`LIVES: ${'♥ '.repeat(Math.max(0,lives))}   COMBO: x${combo}`,400,70,11,'#ffe600');
   ctx.strokeStyle='#39ff14';ctx.lineWidth=6;ctx.beginPath();ctx.arc(400,300,42,0,Math.PI*2);ctx.stroke();
   rings.forEach(rg=>{ctx.strokeStyle='#00f5ff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(400,300,rg.r,0,Math.PI*2);ctx.stroke()});
   text(msg,400,545,13,'#fff');
  },cleanup(){window.removeEventListener('keydown',hit);canvas.removeEventListener('pointerdown',hit)}}
 }
});

registerGame({
 id:'colorswitch',num:'73',title:'COLOR SWITCH',icon:'🌈',cat:'reaction',goalScore:200,
 factory(){
  const cols=['#ff2bd6','#ffe600','#00f5ff','#39ff14'];
  let ball={y:460,vy:0,cIdx:0},bars=[],shift=0;
  for(let i=0;i<4;i++)bars.push({y:310-i*210,dir:i%2?1:-1,passed:false,star:true});
  function bounce(e){if(e&&e.type==='keydown'&&e.code!=='Space'&&e.code!=='ArrowUp')return;if(e&&e.type==='keydown')e.preventDefault();ball.vy=-380;tone(520,.05)}
  window.addEventListener('keydown',bounce);canvas.addEventListener('pointerdown',bounce);
  return{hint:'ПРОБЕЛ / ↑ / КЛИК — ПРЫЖОК • ПРОХОДИ ТОЛЬКО ЧЕРЕЗ СВОЙ ЦВЕТ!',update(dt){
   shift=(shift+150*dt)%640;ball.vy+=920*dt;ball.y+=ball.vy*dt;
   if(ball.y>575)finish('ШАР УПАЛ!','СЧЁТ: '+active.score);
   if(ball.y<290){let diff=290-ball.y;ball.y=290;bars.forEach(b=>b.y+=diff)}
   bars.forEach(b=>{
    if(b.star&&Math.abs(ball.y-(b.y-95))<22){b.star=false;ball.cIdx=(ball.cIdx+1)%4;setScore(active.score+50);burst(400,ball.y,14,cols[ball.cIdx]);tone(820,.08)}
    if(Math.abs(ball.y-b.y)<20){
     let pos=((400+(b.dir*shift))%640+640)%640;
     let seg=Math.floor(pos/160);
     if(seg!==ball.cIdx)finish('НЕ ТОТ ЦВЕТ!','СЧЁТ: '+active.score);
    }
   });
   if(bars[0].y>620){bars.shift();let topY=bars[bars.length-1].y-210;bars.push({y:topY,dir:Math.random()<.5?1:-1,passed:false,star:true})}
  },draw(){
   clearCanvas();text('COLOR SWITCH',400,34,17,'#ffe600');
   bars.forEach(b=>{
    for(let k=-1;k<5;k++){
     let sx=k*160-(b.dir*shift)%160;
     ctx.fillStyle=cols[((k%4)+4)%4];ctx.fillRect(sx,b.y-10,160,20);
    }
    if(b.star)text('★',400,b.y-85,24,'#fff');
   });
   ctx.fillStyle=cols[ball.cIdx];ctx.beginPath();ctx.arc(400,ball.y,14,0,Math.PI*2);ctx.fill();
  },cleanup(){window.removeEventListener('keydown',bounce);canvas.removeEventListener('pointerdown',bounce)}}
 }
});

registerGame({
 id:'typing',num:'74',title:'CYBER TYPING',icon:'⌨️',cat:'reaction',goalScore:250,
 factory(){
  const words=['PIXEL','NEON','CYBER','LASER','TURBO','RETRO','SYNTH','GHOST','POWER','ORBIT','MATRIX','ARCADE','SONIC','BLAZE','VIPER'];
  let activeWords=[],spawnT=1.5,lives=3;
  function addWord(){
   let sc=active?active.score:0;
   let w=words[Math.floor(Math.random()*words.length)];
   activeWords.push({text:w,typed:0,x:130+Math.random()*540,y:65,vy:48+Math.min(75,sc*.08)});
  }
  addWord();
  function key(e){
   if(e.repeat||!e.code.startsWith('Key'))return;
   let ch=e.code.slice(3);
   let target=activeWords.find(w=>w.typed>0&&w.text[w.typed]===ch)||activeWords.find(w=>w.text[w.typed]===ch);
   if(target){
    target.typed++;tone(680,.04);
    if(target.typed>=target.text.length){
     burst(target.x,target.y,16,'#39ff14');setScore(active.score+target.text.length*15);
     activeWords=activeWords.filter(w=>w!==target);tone(920,.08);
     if(!activeWords.length)addWord();
    }
   }else tone(180,.05);
  }
  window.addEventListener('keydown',key);
  return{hint:'ПЕЧАТАЙ ЛАТИНСКИЕ БУКВЫ ПАДАЮЩИХ СЛОВ (РАБОТАЕТ В ЛЮБОЙ РАСКЛАДКЕ!)',update(dt){
   spawnT-=dt;if(spawnT<=0&&activeWords.length<4){addWord();spawnT=Math.max(1.3,2.6-active.score/1500)}
   for(let i=activeWords.length-1;i>=0;i--){
    activeWords[i].y+=activeWords[i].vy*dt;
    if(activeWords[i].y>545){
     activeWords.splice(i,1);lives--;shakeLeft=.2;tone(140,.2,'sawtooth');
     if(lives<=0){finish('СИСТЕМА ВЗЛОМАНА!','СЧЁТ: '+active.score);return}
     if(!activeWords.length)addWord();
    }
   }
  },draw(){
   clearCanvas();text('CYBER TYPING',400,34,17,'#00f5ff');text('LIVES: '+'♥ '.repeat(Math.max(0,lives)),400,64,11,'#ff2bd6');
   ctx.strokeStyle='#ff2bd6';ctx.beginPath();ctx.moveTo(40,550);ctx.lineTo(760,550);ctx.stroke();
   activeWords.forEach(w=>{
    let done=w.text.slice(0,w.typed),rest=w.text.slice(w.typed),startX=w.x-(w.text.length*8);
    ctx.fillStyle='#141830';ctx.fillRect(w.x-75,w.y-22,150,32);
    text(done,startX,w.y,16,'#39ff14','left');
    text(rest,startX+done.length*16,w.y,16,'#ffe600','left');
   });
  },cleanup(){window.removeEventListener('keydown',key)}}
 }
});


registerGame({
 id:'mathblitz',num:'75',title:'MATH BLITZ',icon:'🧮',cat:'puzzle',goalScore:250,
 factory(){
  let q='',ans=0,opts=[],timeLeft=30,solved=0;
  function nextQ(){
   let op=['+','-','*'][Math.floor(Math.random()*3)];
   let a=op==='*'?2+Math.floor(Math.random()*9):5+Math.floor(Math.random()*35);
   let b=op==='*'?2+Math.floor(Math.random()*9):3+Math.floor(Math.random()*25);
   if(op==='-'&&b>a)[a,b]=[b,a];
   ans=op==='+'?a+b:op==='-'?a-b:a*b;
   q=`${a} ${op==='*'?'×':op} ${b} = ?`;
   let set=new Set([ans]);
   while(set.size<3)set.add(Math.max(1,ans+(Math.floor(Math.random()*11)-5)));
   opts=[...set].sort(()=>Math.random()-.5);
  }
  nextQ();
  function pick(idx){
   if(opts[idx]===ans){
    solved++;timeLeft=Math.min(45,timeLeft+1.5);setScore(active.score+40);tone(780,.06);nextQ();
   }else{
    timeLeft=Math.max(0,timeLeft-3);shakeLeft=.18;tone(150,.18,'sawtooth');nextQ();
   }
  }
  function key(e){if(['1','2','3'].includes(e.key))pick(Number(e.key)-1)}
  function down(e){
   let r=canvas.getBoundingClientRect(),mx=(e.clientX-r.left)*800/r.width,my=(e.clientY-r.top)*600/r.height;
   if(my>=390&&my<=480){let idx=Math.floor((mx-145)/175);if(idx>=0&&idx<3)pick(idx)}
  }
  window.addEventListener('keydown',key);canvas.addEventListener('pointerdown',down);
  return{hint:'ВЫБЕРИ ПРАВИЛЬНЫЙ ОТВЕТ (КЛАВИШИ 1, 2, 3 ИЛИ КЛИК) • +1.5 СЕК ЗА ОТВЕТ',update(dt){
   timeLeft-=dt;if(timeLeft<=0)finish('ВРЕМЯ ВЫШЛО!','РЕШЕНО ПРИМЕРОВ: '+solved+' • СЧЁТ: '+active.score);
  },draw(){
   clearCanvas();text('MATH BLITZ',400,36,17,'#ffe600');
   text(`TIME: ${Math.ceil(timeLeft)}s   РЕШЕНО: ${solved}`,400,72,12,timeLeft<8?'#ff2bd6':'#39ff14');
   text(q,400,245,36,'#00f5ff');
   opts.forEach((v,i)=>{
    let x=145+i*175;ctx.fillStyle='#161933';ctx.fillRect(x,390,155,85);
    ctx.strokeStyle='#39ff14';ctx.lineWidth=3;ctx.strokeRect(x,390,155,85);
    text(String(v),x+77,445,26,'#fff');text('['+(i+1)+']',x+77,505,10,'#888');
   });
  },cleanup(){window.removeEventListener('keydown',key);canvas.removeEventListener('pointerdown',down)}}
 }
});


