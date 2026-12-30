window.GAME_REGISTRY = {};
window.registerGame = function (cfg) {
 window.GAME_REGISTRY[cfg.id] = cfg;
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const menu = document.getElementById('menu');
const gameView = document.getElementById('gameView');
const overlay = document.getElementById('overlay');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const hintEl = document.getElementById('hint');

let active = null;
let raf = 0;
let last = 0;
let turboMode = false;
let fxParticles = [];
let shakeLeft = 0;
let currentPage = '1-25';
let currentCat = 'all';
let marathon = { active: false, queue: [], step: 0, lives: 3, totalScore: 0 };

function best(id) {
 try { return Number(localStorage.getItem('arcade99_best_' + id) || 0); } catch (e) { return 0; }
}

function save(id, val) {
 const cur = best(id);
 const next = Math.max(cur, Math.floor(val));
 try { localStorage.setItem('arcade99_best_' + id, String(next)); } catch (e) {}
 return next;
}

function clearCanvas() {
 ctx.fillStyle = '#050510';
 ctx.fillRect(0, 0, 800, 600);
}

function text(t, x, y, size = 18, color = '#fff', align = 'center') {
 ctx.fillStyle = color;
 ctx.font = `${size}px "Press Start 2P",monospace`;
 ctx.textAlign = align;
 ctx.fillText(t, x, y);
}

function burst(x, y, count = 18, color = '#ffe600') {
 for (let i = 0; i < count; i++) {
  const a = Math.random() * Math.PI * 2;
  const spd = 60 + Math.random() * 220;
  fxParticles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 0.45 + Math.random() * 0.25, color });
 }
}

function drawEffects(dt) {
 for (let i = fxParticles.length - 1; i >= 0; i--) {
  const p = fxParticles[i];
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.life -= dt;
  if (p.life <= 0) { fxParticles.splice(i, 1); continue; }
  ctx.fillStyle = p.color;
  ctx.globalAlpha = Math.max(0, p.life * 1.5);
  ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
 }
 ctx.globalAlpha = 1;
}

function refresh() {
 const list = Object.values(window.GAME_REGISTRY);
 const total = list.reduce((n, g) => n + best(g.id), 0);
 document.getElementById('cartridgeTotal').textContent = total;
 document.getElementById('gamesCountText').textContent = list.length + ' ИГР';
 document.getElementById('tickerText').textContent =
  `★ INSERT COIN ★ ${list.length} CLASSIC GAMES ★ HIGH SCORE CHALLENGE ★ GOOD LUCK PLAYER ★`;
 list.forEach(g => {
  const el = document.getElementById('rec-' + g.id);
  if (el) el.textContent = best(g.id);
 });
 if (typeof checkMeta === 'function') checkMeta();
}

function renderTabsAndFilters() {
 if (currentPage === '100' && !vipUnlocked) currentPage = '1-25';
 const pages = [
  { id: '1-25', label: '01–25' },
  { id: '26-50', label: '26–50' },
  { id: '51-75', label: '51–75' },
  { id: '76-99', label: '76–99' }
 ];
 if (vipUnlocked) pages.push({ id: '100', label: '100 VIP' });
 document.getElementById('navTabs').innerHTML = pages.map(p =>
  `<button class="tab-btn${currentPage === p.id ? ' active' : ''}" data-page="${p.id}">[ ${p.label} ]</button>`
 ).join('');
 document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => {
  currentPage = b.dataset.page;
  currentCat = 'all';
  tone(480, 0.04);
  renderMenu();
 });

 const cats = [
  { id: 'all', label: 'ВСЕ' },
  { id: 'arcade', label: 'АРКАДЫ' },
  { id: 'reaction', label: 'РЕАКЦИЯ' },
  { id: 'puzzle', label: 'ГОЛОВОЛОМКИ' },
  { id: 'board', label: 'НАСТОЛКИ' },
  { id: 'sport', label: 'СПОРТ' },
  { id: '2p', label: 'НА ДВОИХ' },
  { id: 'fav', label: '★ ИЗБРАННОЕ' }
 ];
 document.getElementById('catFilters').innerHTML = cats.map(c =>
  `<button class="cat-btn${currentCat === c.id ? ' active' : ''}" data-cat="${c.id}">${c.label}</button>`
 ).join('');
 document.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
  currentCat = b.dataset.cat;
  tone(540, 0.04);
  renderMenu();
 });
}
function renderMenu() {
 renderTabsAndFilters();
 const all = Object.values(window.GAME_REGISTRY).sort((a, b) => Number(a.num) - Number(b.num));
 const filtered = all.filter(g => {
  if (g.secret && !vipUnlocked) return false;
  if (currentCat === 'fav') return favGames.includes(g.id);
  if (currentCat !== 'all') return g.cat === currentCat;
  const n = Number(g.num);
  if (currentPage === '1-25') return n >= 1 && n <= 25;
  if (currentPage === '26-50') return n >= 26 && n <= 50;
  if (currentPage === '51-75') return n >= 51 && n <= 75;
  if (currentPage === '76-99') return n >= 76 && n <= 99;
  if (currentPage === '100') return n === 100;
  return true;
 });

 const grid = document.getElementById('menuGrid');
 if (!filtered.length) {
  grid.innerHTML = '<div class="empty-slot">🚧 ЭТИ СЛОТЫ ЕЩЁ В РАЗРАБОТКЕ ИЛИ ПУСТЫ</div>';
  return;
 }

 grid.innerHTML = filtered.map(g => {
  const rec = best(g.id);
  const isFav = favGames.includes(g.id);
  return `<div class="game-card">
   <button class="fav-star${isFav ? ' on' : ''}" data-fav="${g.id}" title="В избранное">★</button>
   ${rec > 0 ? '<div class="passed">★ ПРОЙДЕНО</div>' : ''}
   <div class="art">${g.icon}</div>
   <div class="name">${g.num} / ${g.title}</div>
   <div class="record">РЕКОРД: <span id="rec-${g.id}">${rec}</span></div>
   <button data-game="${g.id}">ИГРАТЬ</button>
  </div>`;
 }).join('');

 grid.querySelectorAll('[data-game]').forEach(b => b.onclick = () => {
  marathon.active = false;
  tone(520);
  launch(b.dataset.game);
 });
 grid.querySelectorAll('[data-fav]').forEach(b => b.onclick = e => {
  e.stopPropagation();
  toggleFav(b.dataset.fav);
 });
 refresh();
}

function setScore(n) {
 if (!active) return;
 active.score = Math.floor(n);
 const displayVal = turboMode ? active.score * 2 : active.score;
 scoreEl.textContent = displayVal;
 const old = best(active.id);
 active.best = save(active.id, displayVal);
 bestEl.textContent = active.best;
 if (displayVal > old && !active.recordJingle) {
  active.recordJingle = true;
  victoryJingle();
 }
 if (typeof checkMeta === 'function') checkMeta();

 if (marathon.active && !active.ended) {
  const goal = window.GAME_REGISTRY[active.id]?.goalScore || 150;
  if (displayVal >= goal) {
   marathon.totalScore += displayVal;
   finish('ЭТАП ПРОЙДЕН!', `ЦЕЛЬ ${goal} ДОСТИГНУТА!`);
  }
 }
}

function stop() {
 if (raf) cancelAnimationFrame(raf);
 raf = 0;
 if (active && active.cleanup) active.cleanup();
 active = null;
 overlay.style.display = 'none';
}

function goMenu() {
 marathon.active = false;
 document.getElementById('marathonHud').style.display = 'none';
 stop();
 gameView.style.display = 'none';
 menu.style.display = 'block';
 renderMenu();
 if (sound) startMusic('menu');
}

function updateMarathonHud() {
 const hud = document.getElementById('marathonHud');
 if (!marathon.active) { hud.style.display = 'none'; return; }
 hud.style.display = 'block';
 document.getElementById('marathonInfo').textContent =
  `${marathon.step + 1}/5 ${'♥'.repeat(Math.max(0, marathon.lives))}`;
}

function finish(title = 'GAME OVER', message = 'ПОПРОБУЙ ЕЩЁ РАЗ!') {
 if (!active || active.ended) return;
 active.ended = true;
 shakeLeft = 0.28;
 burst(400, 300, 30, '#ff426f');
 stopMusic();
 const isWin = String(title).includes('ПОБЕДА') || String(title).includes('ПРОЙДЕН');
 if (isWin) victoryJingle(); else gameOverJingle();

 const retryBtn = document.getElementById('retryBtn');
 if (marathon.active) {
  if (isWin) {
   marathon.step++;
   if (marathon.step >= marathon.queue.length) {
    const bonus = 1000;
    const total = Number(localStorage.getItem('arcade99_marathon_bonus') || 0) + bonus;
    try { localStorage.setItem('arcade99_marathon_bonus', String(total)); } catch (e) {}
    document.getElementById('overTitle').textContent = '🏆 МАРАФОН ПРОЙДЕН!';
    document.getElementById('overText').textContent = `ВСЕ 5 ИГР ПОКОРЕНЫ! ОЧКИ: ${marathon.totalScore}`;
    retryBtn.textContent = 'НОВЫЙ МАРАФОН';
    retryBtn.onclick = startMarathon;
    marathon.active = false;
   } else {
    document.getElementById('overTitle').textContent = title;
    document.getElementById('overText').textContent = `СЛЕДУЮЩАЯ ИГРА: ${window.GAME_REGISTRY[marathon.queue[marathon.step]].title}`;
    retryBtn.textContent = 'ДАЛЕЕ →';
    retryBtn.onclick = () => launch(marathon.queue[marathon.step]);
   }
  } else {
   marathon.lives--;
   updateMarathonHud();
   if (marathon.lives <= 0) {
    document.getElementById('overTitle').textContent = 'МАРАФОН ПРОВАЛЕН';
    document.getElementById('overText').textContent = `ЗАКОНЧИЛИСЬ ЖИЗНИ • ИТОГ: ${marathon.totalScore}`;
    retryBtn.textContent = 'ЗАНОВО';
    retryBtn.onclick = startMarathon;
    marathon.active = false;
   } else {
    document.getElementById('overTitle').textContent = 'МИНУС ЖИЗНЬ!';
    document.getElementById('overText').textContent = `ОСТАЛОСЬ ЖИЗНЕЙ: ${marathon.lives}`;
    retryBtn.textContent = 'ПОВТОРИТЬ ЭТАП';
    retryBtn.onclick = () => launch(active.id);
   }
  }
 } else {
  document.getElementById('overTitle').textContent = title;
  document.getElementById('overText').textContent = message;
  retryBtn.textContent = 'ЕЩЁ РАЗ';
  retryBtn.onclick = () => { if (active) launch(active.id); };
 }

 overlay.style.display = 'flex';
 if (raf) cancelAnimationFrame(raf);
 raf = 0;
}

function launch(id) {
 stop();
 fxParticles = [];
 shakeLeft = 0;
 ctx.setTransform(1, 0, 0, 1, 0, 0);
 menu.style.display = 'none';
 gameView.style.display = 'block';
 overlay.style.display = 'none';
 updateMarathonHud();
 if (sound) startMusic('game');
 scoreEl.textContent = '0';
 bestEl.textContent = best(id);
 const cfg = window.GAME_REGISTRY[id];
 active = cfg.factory();
 active.id = id;
 active.score = 0;
 active.best = best(id);
 active.ended = false;
 hintEl.textContent = active.hint;
 last = performance.now();
 active.draw();
 raf = requestAnimationFrame(loop);
}

function startMarathon() {
 const pool = Object.values(window.GAME_REGISTRY).filter(g => !g.secret).map(g => g.id);
 pool.sort(() => Math.random() - 0.5);
 marathon = { active: true, queue: pool.slice(0, 5), step: 0, lives: 3, totalScore: 0 };
 showToast('🔥 МАРАФОН НАЧАЛСЯ! 5 ИГР • 3 ЖИЗНИ');
 launch(marathon.queue[0]);
}

function loop(now) {
 if (!active || active.ended) return;
 if (turboMode) last -= 16;
 const rawDt = Math.min((now - last) / 1000, 0.05);
 last = now;
 const difficulty = 1 + Math.min((active.score || 0) / 5000, 0.35);
 const dt = rawDt * difficulty;
 active.update(dt);
 if (active && !active.ended) {
  shakeLeft = Math.max(0, shakeLeft - rawDt);
  const dx = shakeLeft ? ((Math.random() - 0.5) * 6) : 0;
  const dy = shakeLeft ? ((Math.random() - 0.5) * 6) : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save();
  ctx.translate(dx, dy);
  active.draw();
  drawEffects(rawDt);
  ctx.restore();
  raf = requestAnimationFrame(loop);
 }
}

function initGamepad() {
 const panel = document.getElementById('dpadPanel');
 document.getElementById('dpadToggleBtn').onclick = () => {
  panel.classList.toggle('show');
  tone(600, 0.05);
 };
 const sendKey = (type, key) => {
  const code = key === ' ' ? 'Space' : key;
  window.dispatchEvent(new KeyboardEvent(type, { key, code, bubbles: true }));
 };
 panel.querySelectorAll('[data-vkey]').forEach(btn => {
  const k = btn.dataset.vkey;
  btn.addEventListener('pointerdown', e => {
   e.preventDefault();
   btn.classList.add('pressed');
   sendKey('keydown', k);
  });
  const release = e => {
   e.preventDefault();
   btn.classList.remove('pressed');
   sendKey('keyup', k);
  };
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
 });
}

function initCartridge() {
 let djClicks = 0;
 function nextTrack() {
  trackIdx = (trackIdx + 1) % trackList.length;
  const name = trackList[trackIdx].name;
  document.getElementById('musicSelBtn').textContent = '🎵 ТРЕК: ' + name;
  showToast('🎵 ИГРАЕТ: ' + name);
  if (sound) startMusic(menu.style.display === 'none' ? 'game' : 'menu');
  djClicks++;
  if (djClicks >= 10 && typeof unlockSecret === 'function') {
   unlockSecret('e3', '🎧 ПАСХАЛКА: ДИДЖЕЙ 80-Х!');
  }
 }
 document.getElementById('musicSelBtn').onclick = nextTrack;
 document.getElementById('hudMusicBtn').onclick = nextTrack;

 document.getElementById('turboBtn').onclick = function () {
  turboMode = !turboMode;
  this.textContent = '⚡ TURBO: ' + (turboMode ? 'ВКЛ (1.5x / 2x ОЧКИ)' : 'ВЫКЛ');
  this.classList.toggle('turbo-on', turboMode);
  tone(turboMode ? 880 : 330, 0.1);
 };

 document.getElementById('soundBtn').onclick = () => {
  sound = !sound;
  document.getElementById('soundBtn').textContent = 'ЗВУК: ' + (sound ? 'ВКЛ' : 'ВЫКЛ');
  if (sound) {
   ensureAudio();
   if (overlay.style.display !== 'flex') startMusic(menu.style.display === 'none' ? 'game' : 'menu');
   tone(660);
  } else stopMusic();
 };

 let audioUnlocked = false;
 function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  if (sound) {
   ensureAudio();
   startMusic(menu.style.display === 'none' ? 'game' : 'menu');
  }
 }
 document.addEventListener('pointerdown', unlockAudio, { once: true });
 document.addEventListener('keydown', unlockAudio, { once: true });

 document.getElementById('rouletteBtn').onclick = () => {
  marathon.active = false;
  const pool = Object.values(window.GAME_REGISTRY).filter(g => !g.secret);
  const rnd = pool[Math.floor(Math.random() * pool.length)];
  showToast('🎲 ВЫПАЛА ИГРА: ' + rnd.title);
  setTimeout(() => launch(rnd.id), 450);
 };

 document.getElementById('marathonBtn').onclick = startMarathon;
 document.getElementById('backBtn').onclick = goMenu;
 document.getElementById('overMenuBtn').onclick = goMenu;

 if (typeof initMeta === 'function') initMeta();
 initGamepad();
 renderMenu();
}
