const achDefs = [
 {id:'a1',t:'ПЕРВЫЙ ЖЕТОН',d:'Сыграй в любую игру и набери очки',check:s=>s.total>0},
 {id:'a2',t:'КОЛЛЕКЦИОНЕР',d:'Пройди минимум 5 разных игр',check:s=>s.passed>=5},
 {id:'a3',t:'ПОВЕЛИТЕЛЬ 25 ИГР',d:'Пройди 25 разных игр',check:s=>s.passed>=25},
 {id:'a4',t:'ПОЛОВИНА ПУТИ',d:'Пройди 50 разных игр',check:s=>s.passed>=50},
 {id:'a5',t:'МАСТЕР 99 ИГР',d:'Пройди все 99 основных игр картриджа',check:s=>s.passed>=99},
 {id:'a6',t:'АРХИТЕКТОР',d:'Набери 400+ очков в Block Puzzle',check:()=>best('tetris')>=400},
 {id:'a7',t:'ОБЖОРА',d:'Набери 500+ очков в Dot Eater',check:()=>best('pacman')>=500},
 {id:'a8',t:'АС ПОЛЁТА',d:'Пролети 10+ труб в Pixel Flight',check:()=>best('flappy')>=10},
 {id:'a9',t:'УДАВ',d:'Набери 150+ очков в Snake',check:()=>best('snake')>=150},
 {id:'a10',t:'ПАЛЕОНТОЛОГ',d:'Пробеги 300+ в Dino Runner',check:()=>best('dino')>=300},
 {id:'a11',t:'РАЗРУШИТЕЛЬ',d:'Набери 250+ в Brick Breaker',check:()=>best('breaker')>=250},
 {id:'a12',t:'ЗАЩИТНИК ЗЕМЛИ',d:'Набери 200+ в Space Invaders',check:()=>best('invaders')>=200},
 {id:'a13',t:'ТАНКИСТ',d:'Уничтожь всех врагов в Tank Battle (400+)',check:()=>best('tank')>=400},
 {id:'a14',t:'ГЕНИЙ 2048',d:'Набери 1000+ очков в Cyber 2048',check:()=>best('cyber2048')>=1000},
 {id:'a15',t:'КОСМОНАВТ',d:'Набери 300+ в Asteroids',check:()=>best('asteroids')>=300},
 {id:'a16',t:'ПРЫГУН',d:'Поднимись на 400+ в Neon Jump',check:()=>best('jump')>=400},
 {id:'a17',t:'ЮВЕЛИР',d:'Набери 300+ в Gem Catcher',check:()=>best('catcher')>=300},
 {id:'a18',t:'ГАЛАКТИЧЕСКИЙ АС',d:'Набери 400+ очков в Galaga',check:()=>best('galaga')>=400},
 {id:'a19',t:'ПОДРЫВНИК',d:'Набери 300+ очков в Bomberman',check:()=>best('bomberman')>=300},
 {id:'a20',t:'ПОКОРИТЕЛЬ БОЧЕК',d:'Набери 400+ очков в Donkey Kong',check:()=>best('dkong')>=400},
 {id:'a21',t:'ПОДЗЕМНЫЙ ОХОТНИК',d:'Набери 350+ очков в Dig Dug',check:()=>best('digdug')>=350},
 {id:'a22',t:'ЛУННЫЙ ПИЛОТ',d:'Набери 400+ очков в Lunar Lander',check:()=>best('lander')>=400},
 {id:'a23',t:'ГЕОМЕТРИЯ РИТМА',d:'Набери 350+ очков в Geometry Dash',check:()=>best('geomdash')>=350},
 {id:'a24',t:'ПЕШЕХОД ПРОФИ',d:'Набери 300+ очков в Crossy Road',check:()=>best('crossy')>=300},
 {id:'a25',t:'ОХОТНИК НА ВАМПИРОВ',d:'Набери 500+ очков в Vampire Survivors',check:()=>best('vampiresurv')>=500},
 {id:'a26',t:'УБИЙЦА БОССОВ',d:'Победи всех 4 боссов в Boss Rush (1000+)',check:()=>best('bossrush')>=1000},
 {id:'a27',t:'ЛЕГЕНДА 1989',d:'Набери 10 000+ общего счёта картриджа',check:s=>s.total>=10000},
 {id:'a28',t:'БОГ АРКАД',d:'Набери 25 000+ общего счёта картриджа',check:s=>s.total>=25000},
 {id:'e1',secret:true,t:'👾 КОД КОНАМИ',d:'Введи легендарный чит-код ↑↑↓↓←→←→BA в меню',check:()=>false},
 {id:'e2',secret:true,t:'🕵️ ВЗЛОМ КАРТРИДЖА',d:'Найди скрытую кнопку в главном заголовке',check:()=>false},
 {id:'e3',secret:true,t:'🎧 ДИДЖЕЙ 80-Х',d:'Переключи музыкальные треки 10 раз подряд',check:()=>false},
 {id:'e4',secret:true,t:'🧘 МЕЛОМАН',d:'Проведи 60 секунд в главном меню под музыку',check:()=>false},
 {id:'e5',secret:true,t:'🪙 INSERT COIN!',d:'Поймай и кликни по бегущей строке внизу меню',check:()=>false},
 {id:'e6',secret:true,t:'📅 РОЖДЕНИЕ ЛЕГЕНДЫ',d:'Введи с клавиатуры год выхода картриджа в меню',check:()=>false},
 {id:'e7',secret:true,t:'🦉 ПОЛУНОЧНИК',d:'Запусти картридж глубокой ночью (с 00:00 до 04:00)',check:()=>false}
];

const skinDefs = [
 {id:'default',name:'NEON CYBER (БАЗА)',req:0},
 {id:'gb',name:'GAMEBOY CLASSIC',req:1500},
 {id:'amber',name:'AMBER CRT 80s',req:3500},
 {id:'gold',name:'GOLD VIP КАРТРИДЖ',req:7000}
];

let vipUnlocked = localStorage.getItem('arcade99_vip') === '1';
let favGames = [];
try { favGames = JSON.parse(localStorage.getItem('arcade99_fav') || '[]'); } catch (e) {}
function toggleFav(id) {
 const idx = favGames.indexOf(id);
 if (idx >= 0) favGames.splice(idx, 1);
 else favGames.push(id);
 try { localStorage.setItem('arcade99_fav', JSON.stringify(favGames)); } catch (e) {}
 tone(idx >= 0 ? 330 : 780, 0.06);
 if (typeof renderMenu === 'function') renderMenu();
}

function showToast(msg) {
 const t = document.getElementById('toast');
 t.textContent = msg;
 t.classList.add('show');
 victoryJingle();
 setTimeout(() => t.classList.remove('show'), 3400);
}

function applySkin(id) {
 document.body.className = id === 'default' ? '' : 'skin-' + id;
 try { localStorage.setItem('arcade99_skin', id); } catch (e) {}
}

function getDailyChallenge() {
 const list = Object.values(window.GAME_REGISTRY || {}).filter(g => !g.secret);
 if (!list.length) return { id: 'tetris', title: 'BLOCK PUZZLE', goal: 150 };
 const daySeed = Math.floor(Date.now() / 86400000);
 const g = list[daySeed % list.length];
 const goal = g.id === 'flappy' ? 5 : g.id === 'pong' ? 3 : 150;
 return { id: g.id, title: g.title, goal };
}

function checkMeta() {
 const list = Object.values(window.GAME_REGISTRY || {}).filter(g => !g.secret);
 const total = list.reduce((n, g) => n + best(g.id), 0);
 const passed = list.filter(g => best(g.id) > 0).length;

 let unlocked = [];
 try { unlocked = JSON.parse(localStorage.getItem('arcade99_ach') || '[]'); } catch (e) {}
 achDefs.forEach(a => {
  if (!unlocked.includes(a.id) && a.check({ total, passed })) {
   unlocked.push(a.id);
   try { localStorage.setItem('arcade99_ach', JSON.stringify(unlocked)); } catch (e) {}
   showToast('🏆 АЧИВКА: ' + a.t + '!');
  }
 });

 const allDone = achDefs.every(a => unlocked.includes(a.id));
 if (allDone && !vipUnlocked) {
  vipUnlocked = true;
  try { localStorage.setItem('arcade99_vip', '1'); } catch (e) {}
  showToast('💀 ВСЕ АЧИВКИ СОБРАНЫ! ОТКРЫТ СЛОТ 100 VIP!');
  if (typeof renderMenu === 'function') renderMenu();
 } else if (!allDone && vipUnlocked) {
  vipUnlocked = false;
  try { localStorage.setItem('arcade99_vip', '0'); } catch (e) {}
 }

 const achBtn = document.getElementById('achBtn');
 if (achBtn) achBtn.innerHTML = `🏆 АЧИВКИ (${unlocked.length}/${achDefs.length})`;

 const dc = getDailyChallenge();
 const dDone = best(dc.id) >= dc.goal;
 const dBox = document.getElementById('dailyBox');
 dBox.className = 'daily-box' + (dDone ? ' done' : '');
 dBox.textContent = dDone
  ? '✅ МИССИЯ ДНЯ ВЫПОЛНЕНА! (' + dc.title + ': ' + dc.goal + '+)'
  : '🔥 МИССИЯ ДНЯ: НАБЕРИ ' + dc.goal + ' ОЧКОВ В «' + dc.title + '»';
}

function unlockSecret(id, msg) {
 let unlocked = [];
 try { unlocked = JSON.parse(localStorage.getItem('arcade99_ach') || '[]'); } catch (e) {}
 if (!unlocked.includes(id)) {
  unlocked.push(id);
  try { localStorage.setItem('arcade99_ach', JSON.stringify(unlocked)); } catch (e) {}
  showToast(msg);
  checkMeta();
 }
}

function initMeta() {
 try { applySkin(localStorage.getItem('arcade99_skin') || 'default'); } catch (e) {}

 document.getElementById('achBtn').onclick = () => {
  let unlocked = [];
  try { unlocked = JSON.parse(localStorage.getItem('arcade99_ach') || '[]'); } catch (e) {}
  document.getElementById('achList').innerHTML = achDefs.map(a => {
   const ok = unlocked.includes(a.id);
   return '<div class="ach-item' + (ok ? ' unlocked' : '') + '"><div><strong>' + (ok ? '🏆 ' : '🔒 ') + a.t + '</strong><br>' + a.d + '</div><span>' + (ok ? 'ОТКРЫТО' : 'ЗАКРЫТО') + '</span></div>';
  }).join('');
  document.getElementById('achModal').style.display = 'flex';
 };

 document.getElementById('skinBtn').onclick = () => {
  const list = Object.values(window.GAME_REGISTRY || {});
  const total = list.reduce((n, g) => n + best(g.id), 0);
  const cur = localStorage.getItem('arcade99_skin') || 'default';
  document.getElementById('skinGrid').innerHTML = skinDefs.map(s => {
   const ok = total >= s.req;
   return '<div class="skin-card' + (ok ? ' open' : '') + '"><strong>' + s.name + '</strong><br>' + (ok ? 'ДОСТУПНО' : 'НУЖНО: ' + s.req + ' ОЧКОВ') + '<br><br>' + (ok ? '<button data-setskin="' + s.id + '">' + (cur === s.id ? 'ВЫБРАНО' : 'ВКЛЮЧИТЬ') + '</button>' : '🔒 ЗАБЛОКИРОВАНО') + '</div>';
  }).join('');
  document.querySelectorAll('[data-setskin]').forEach(b => b.onclick = () => {
   applySkin(b.dataset.setskin);
   tone(700, 0.08);
   document.getElementById('skinBtn').click();
  });
  document.getElementById('skinModal').style.display = 'flex';
 };

 document.getElementById('saveBtn').onclick = () => {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
   const k = localStorage.key(i);
   if (k && k.startsWith('arcade99_')) dump[k] = localStorage.getItem(k);
  }
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(dump))));
  document.getElementById('saveArea').value = code;
  document.getElementById('saveModal').style.display = 'flex';
 };

 document.getElementById('copySaveBtn').onclick = () => {
  const area = document.getElementById('saveArea');
  area.select();
  navigator.clipboard?.writeText(area.value);
  showToast('📋 КОД СЕЙВА СКОПИРОВАН!');
 };

 document.getElementById('importSaveBtn').onclick = () => {
  try {
   const raw = document.getElementById('saveArea').value.trim();
   const dump = JSON.parse(decodeURIComponent(escape(atob(raw))));
   Object.entries(dump).forEach(([k, v]) => {
    if (k.startsWith('arcade99_')) localStorage.setItem(k, v);
   });
   favGames = JSON.parse(localStorage.getItem('arcade99_fav') || '[]');
   applySkin(localStorage.getItem('arcade99_skin') || 'default');
   if (typeof refresh === 'function') refresh();
   if (typeof renderMenu === 'function') renderMenu();
   document.getElementById('saveModal').style.display = 'none';
   showToast('📥 СЕЙВ УСПЕШНО ЗАГРУЖЕН!');
  } catch (e) {
   showToast('❌ НЕВЕРНЫЙ КОД СЕЙВА!');
  }
 };

 const konami = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a'.split(',');
 let kPos = 0;
 window.addEventListener('keydown', e => {
  if (document.getElementById('menu').style.display === 'none') return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === konami[kPos]) {
   kPos++;
   if (kPos === konami.length) {
    kPos = 0;
    unlockSecret('e1', '👾 СЕКРЕТ: КОД КОНАМИ АКТИВИРОВАН!');
    applySkin('matrix');
   }
  } else kPos = 0;
 });

 let titleClicks = 0;
 const h1 = document.querySelector('h1');
 h1.style.cursor = 'pointer';
 h1.onclick = function () {
  titleClicks++;
  tone(400 + titleClicks * 80, 0.04);
  if (titleClicks === 7) {
   this.textContent = 'ARCADE 100-IN-1 VIP';
   unlockSecret('e2', '🕵️ ПАСХАЛКА: СЕКРЕТ В ЗАГОЛОВКЕ + СКИН MATRIX!');
   applySkin('matrix');
  }
 };

 let chillSec = 0;
 setInterval(() => {
  if (document.getElementById('menu').style.display !== 'none' && sound && musicTimer) {
   chillSec++;
   if (chillSec === 60) unlockSecret('e4', '🧘 ПАСХАЛКА: МЕЛОМАН КАРТРИДЖА!');
  }
 }, 1000);

 const tickerEl = document.querySelector('.ticker');
 tickerEl.style.cursor = 'pointer';
 tickerEl.onclick = () => {
  tone(987, 0.08, 'square', 0.05);
  setTimeout(() => tone(1318, 0.28, 'square', 0.05), 80);
  unlockSecret('e5', '🪙 INSERT COIN! ЖЕТОН ПРИНЯТ!');
 };

 let yearBuf = '';
 window.addEventListener('keydown', e => {
  if (document.getElementById('menu').style.display === 'none') return;
  if (e.key >= '0' && e.key <= '9') {
   yearBuf = (yearBuf + e.key).slice(-4);
   if (yearBuf === '1989') {
    yearBuf = '';
    unlockSecret('e6', '📅 1989: ЗОЛОТАЯ ЭРА АРКАД!');
    applySkin('gold');
   }
  }
 });

 const curHour = new Date().getHours();
 if (curHour >= 0 && curHour < 4) {
  setTimeout(() => unlockSecret('e7', '🦉 ПОЛУНОЧНИК: ИГРА ПОСЛЕ ПОЛУНОЧИ!'), 1500);
 }
 // Чит-код IDDQD: открыть все ачивки и 100-й слот
 let cheatBuf = '';
 window.addEventListener('keydown', e => {
  if (document.getElementById('menu').style.display === 'none') return;
  if (e.code.startsWith('Key')) {
   cheatBuf = (cheatBuf + e.code.slice(3)).slice(-5);
   if (cheatBuf === 'IDDQD') {
    cheatBuf = '';
    const allIds = achDefs.map(a => a.id);
    try { localStorage.setItem('arcade99_ach', JSON.stringify(allIds)); } catch (err) {}
    applySkin('gold');
    checkMeta();
    showToast('💀 ЧИТ IDDQD: ВСЕ 35 АЧИВОК И 100 VIP ОТКРЫТЫ!');
   }
  }
 });

}
