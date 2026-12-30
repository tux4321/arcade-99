registerGame({
 id:'doom100',num:'100',title:'CYBER DOOM 3D',icon:'💀',cat:'arcade',secret:true,goalScore:500,
 factory(){
  const MAPS=[
   [
    '1111111111111111',
    '1000001000000001',
    '10M000100H00M001',
    '1000000000000001',
    '1110111111011111',
    '1000000001000001',
    '10A002200100M001',
    '1000022000000001',
    '100000000100A001',
    '1111011111110111',
    '1000000000000001',
    '10M000333000H001',
    '1000003E30000001',
    '100000000000M001',
    '1000000000000001',
    '1111111111111111'
   ],
   [
    '2222222222222222',
    '2000000000000002',
    '20M0222002220M02',
    '20002H0000A20002',
    '2000200000020002',
    '2202200330022022',
    '2000000330000002',
    '20M0000000000M02',
    '2000000000000002',
    '2202200330022022',
    '2000200000020002',
    '20A0200M00020H02',
    '2000222002220002',
    '20M0000000000E02',
    '2000000000000002',
    '2222222222222222'
   ],
   [
    '3333333333333333',
    '3000000000000003',
    '30H0000000000A03',
    '3000110000110003',
    '3000110000110003',
    '3000000000000003',
    '30M0000B00000M03',
    '3000000000000003',
    '3000000000000003',
    '3000110000110003',
    '3000110000110003',
    '30A0000000000H03',
    '3000000000000003',
    '3000000000000003',
    '3000000000000003',
    '3333333333333333'
   ]
  ];
  let lvl=0,grid=[],sprites=[],eShots=[],keys={},recoil=0,flash=0,hurt=0,cool=0;
  let p={x:2.5,y:2.5,dir:0,hp:100,ammo:35};
  function loadLevel(n){
   lvl=n;grid=[];sprites=[];eShots=[];
   p.x=2.5;p.y=2.5;p.dir=0.4;
   MAPS[n].forEach((row,y)=>{
    let r=[];
    row.split('').forEach((ch,x)=>{
     if(ch>='1'&&ch<='3')r.push(Number(ch));
     else{
      r.push(0);
      if(ch==='M')sprites.push({x:x+.5,y:y+.5,type:'imp',hp:3,cool:1+Math.random(),hurt:0});
      if(ch==='B')sprites.push({x:x+.5,y:y+.5,type:'boss',hp:22,cool:1.2,hurt:0});
      if(ch==='H')sprites.push({x:x+.5,y:y+.5,type:'med'});
      if(ch==='A')sprites.push({x:x+.5,y:y+.5,type:'ammo'});
      if(ch==='E')sprites.push({x:x+.5,y:y+.5,type:'exit'});
     }
    });
    grid.push(r);
   });
  }
  loadLevel(0);
  function passable(x,y){let gx=Math.floor(x),gy=Math.floor(y);return grid[gy]?.[gx]===0}
  function shoot(){
   if(cool>0||p.ammo<=0)return;
   p.ammo--;cool=.26;recoil=1;flash=.1;tone(180,.12,'sawtooth',.06);
   let best=null,bestDist=14;
   sprites.forEach(s=>{
    if(s.type!=='imp'&&s.type!=='boss')return;
    let dx=s.x-p.x,dy=s.y-p.y,dist=Math.hypot(dx,dy);
    let ang=Math.atan2(dy,dx)-p.dir;
    while(ang>Math.PI)ang-=Math.PI*2;while(ang<-Math.PI)ang+=Math.PI*2;
    if(Math.abs(ang)<0.14&&dist<bestDist){
     let blocked=false;
     for(let d=0.4;d<dist;d+=0.3)if(!passable(p.x+Math.cos(p.dir)*d,p.y+Math.sin(p.dir)*d))blocked=true;
     if(!blocked){best=s;bestDist=dist}
    }
   });
   if(best){
    best.hp--;best.hurt=.15;setScore(active.score+40);tone(520,.06);
    if(best.hp<=0){
     let isBoss=best.type==='boss';
     sprites=sprites.filter(s=>s!==best);
     setScore(active.score+(isBoss?500:100));victoryJingle();
     if(isBoss)finish('🏆 DOOM ПРОЙДЕН!','КИБЕРДЕМОН ПОВЕРЖЕН • ФИНАЛЬНЫЙ СЧЁТ: '+active.score);
    }
   }
  }
  function key(e){
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
   keys[e.code]=true;if(e.code==='Space')shoot();
  }
  function up(e){keys[e.code]=false}
  window.addEventListener('keydown',key);window.addEventListener('keyup',up);canvas.addEventListener('pointerdown',shoot);
  return{hint:'WASD / ↑ ↓ — ХОДЬБА И ПОВОРОТ • Q / E — ШАГ ВБОК • ПРОБЕЛ / КЛИК — ВЫСТРЕЛ',update(dt){
   cool=Math.max(0,cool-dt);recoil=Math.max(0,recoil-dt*5);flash=Math.max(0,flash-dt);hurt=Math.max(0,hurt-dt*2);
   let rot=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
   p.dir+=rot*2.5*dt;
   let fwd=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
   let str=(keys.KeyE?1:0)-(keys.KeyQ?1:0);
   let vx=(Math.cos(p.dir)*fwd-Math.sin(p.dir)*str)*3.4*dt;
   let vy=(Math.sin(p.dir)*fwd+Math.cos(p.dir)*str)*3.4*dt;
   if(passable(p.x+vx*1.4,p.y))p.x+=vx;
   if(passable(p.x,p.y+vy*1.4))p.y+=vy;
   for(let i=sprites.length-1;i>=0;i--){
    let s=sprites[i],dist=Math.hypot(s.x-p.x,s.y-p.y);
    if(s.type==='med'&&dist<0.65&&p.hp<100){p.hp=Math.min(100,p.hp+35);sprites.splice(i,1);tone(780,.08)}
    else if(s.type==='ammo'&&dist<0.65){p.ammo+=15;sprites.splice(i,1);tone(660,.08)}
    else if(s.type==='exit'&&dist<0.75){
     if(sprites.some(m=>m.type==='imp'))continue;
     setScore(active.score+250);victoryJingle();loadLevel(lvl+1);return;
    }else if(s.type==='imp'||s.type==='boss'){
     if(s.hurt>0)s.hurt=Math.max(0,s.hurt-dt);
     if(dist<9){
      let ang=Math.atan2(p.y-s.y,p.x-s.x),spd=s.type==='boss'?1.35:1.1;
      if(dist>1.6){
       let mx=Math.cos(ang)*spd*dt,my=Math.sin(ang)*spd*dt;
       if(passable(s.x+mx*1.5,s.y))s.x+=mx;if(passable(s.x,s.y+my*1.5))s.y+=my;
      }
      s.cool-=dt;if(s.cool<=0){
       eShots.push({x:s.x,y:s.y,vx:Math.cos(ang)*4.5,vy:Math.sin(ang)*4.5,dmg:s.type==='boss'?22:12});
       s.cool=s.type==='boss'?1.1:1.8;
      }
     }
    }
   }
   for(let i=eShots.length-1;i>=0;i--){
    let b=eShots[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(!passable(b.x,b.y)){eShots.splice(i,1);continue}
    if(Math.hypot(b.x-p.x,b.y-p.y)<0.45){
     eShots.splice(i,1);p.hp-=b.dmg;hurt=1;shakeLeft=.2;tone(130,.2,'sawtooth');
     if(p.hp<=0){finish('МОРПЕХ ПОГИБ!','ЭТАЖ: '+(lvl+1)+'/3 • СЧЁТ: '+active.score);return}
    }
   }
  },draw(){
   ctx.fillStyle='#100c24';ctx.fillRect(0,0,800,300);
   ctx.fillStyle='#1a1a28';ctx.fillRect(0,300,800,300);
   const RAYS=200,FOV=1.05,zBuf=new Float64Array(RAYS);
   const wallCols={1:['#00c8d6','#008a99'],2:['#d624b0','#8f1475'],3:['#e0a800','#997000']};
   for(let i=0;i<RAYS;i++){
    let rayA=p.dir-FOV/2+(i/RAYS)*FOV,rx=Math.cos(rayA),ry=Math.sin(rayA);
    let dist=0,hit=0,side=0;
    while(!hit&&dist<16){
     dist+=0.03;let tx=p.x+rx*dist,ty=p.y+ry*dist,gx=Math.floor(tx),gy=Math.floor(ty);
     if(grid[gy]?.[gx]){hit=grid[gy][gx];let fx=tx-gx,fy=ty-gy;side=(Math.min(fx,1-fx)<Math.min(fy,1-fy))?0:1}
    }
    let perp=dist*Math.cos(rayA-p.dir);zBuf[i]=perp;
    let h=Math.min(600,560/Math.max(0.1,perp)),shade=Math.max(0.18,1-perp/14);
    ctx.fillStyle=(wallCols[hit]||wallCols[1])[side];
    ctx.globalAlpha=shade;ctx.fillRect(i*4,300-h/2,4,h);
   }
   ctx.globalAlpha=1;
   let allObjs=[...sprites,...eShots.map(b=>({...b,type:'shot'}))].map(o=>({...o,dist:Math.hypot(o.x-p.x,o.y-p.y)})).sort((a,b)=>b.dist-a.dist);
   allObjs.forEach(o=>{
    let ang=Math.atan2(o.y-p.y,o.x-p.x)-p.dir;
    while(ang>Math.PI)ang-=Math.PI*2;while(ang<-Math.PI)ang+=Math.PI*2;
    if(Math.abs(ang)>FOV*0.75||o.dist<0.25)return;
    let sx=(0.5+ang/FOV)*800,sz=Math.min(520,460/o.dist),colIdx=Math.floor(sx/4);
    if(colIdx>=0&&colIdx<RAYS&&zBuf[colIdx]<o.dist)return;
    if(o.type==='imp'||o.type==='boss'){
     let w=o.type==='boss'?sz*0.9:sz*0.55,h=o.type==='boss'?sz*1.1:sz*0.85;
     ctx.fillStyle=o.hurt>0?'#fff':o.type==='boss'?'#ff2bd6':'#ff4757';
     ctx.fillRect(sx-w/2,300-h/2+sz*0.1,w,h);
     ctx.fillStyle='#ffe600';ctx.fillRect(sx-w*0.25,300-h*0.25,w*0.16,h*0.12);ctx.fillRect(sx+w*0.1,300-h*0.25,w*0.16,h*0.12);
    }else if(o.type==='med'){
     ctx.fillStyle='#fff';ctx.fillRect(sx-sz*0.2,300+sz*0.15,sz*0.4,sz*0.3);
     ctx.fillStyle='#39ff14';ctx.fillRect(sx-sz*0.06,300+sz*0.18,sz*0.12,sz*0.24);
    }else if(o.type==='ammo'){
     ctx.fillStyle='#00f5ff';ctx.fillRect(sx-sz*0.18,300+sz*0.18,sz*0.36,sz*0.28);
    }else if(o.type==='exit'){
     let open=!sprites.some(m=>m.type==='imp');
     ctx.strokeStyle=open?'#39ff14':'#666';ctx.lineWidth=4;ctx.strokeRect(sx-sz*0.3,300-sz*0.35,sz*0.6,sz*0.8);
    }else if(o.type==='shot'){
     ctx.fillStyle='#ffe600';ctx.beginPath();ctx.arc(sx,300+sz*0.05,Math.max(4,sz*0.15),0,Math.PI*2);ctx.fill();
    }
   });
   let gunY=455+recoil*28;
   if(flash>0){ctx.fillStyle='#ffe600aa';ctx.beginPath();ctx.arc(400,gunY-15,48,0,Math.PI*2);ctx.fill()}
   ctx.fillStyle='#3a425e';ctx.fillRect(365,gunY,70,150);ctx.fillStyle='#00f5ff';ctx.fillRect(390,gunY-15,20,45);
   ctx.strokeStyle='#39ff14';ctx.lineWidth=2;ctx.strokeRect(390,290,20,20);
   const ms=6;for(let y=0;y<16;y++)for(let x=0;x<16;x++){ctx.fillStyle=grid[y][x]?'#00f5ff':'#080817';ctx.fillRect(14+x*ms,14+y*ms,ms,ms)}
   ctx.fillStyle='#39ff14';ctx.fillRect(14+p.x*ms-2,14+p.y*ms-2,4,4);
   if(hurt>0){ctx.fillStyle=`rgba(255,43,214,${hurt*0.35})`;ctx.fillRect(0,0,800,600)}
   ctx.fillStyle='#080817dd';ctx.fillRect(0,550,800,50);
   let leftMobs=sprites.filter(s=>s.type==='imp'||s.type==='boss').length;
   text(`LVL ${lvl+1}/3   HP: ${Math.max(0,Math.ceil(p.hp))}%   AMMO: ${p.ammo}   ENEMIES: ${leftMobs}`,400,582,12,'#ffe600');
  },cleanup(){window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);canvas.removeEventListener('pointerdown',shoot)}}
 }
});
