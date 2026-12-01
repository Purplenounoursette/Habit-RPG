'use strict';
// ================= Données de base =================
const STATS = [
  { id: 'corps', name: 'Corps', icon: 'dumbbell', color: '#ff5a7a', desc: 'Muscu, sport, marche' },
  { id: 'reflexes', name: 'Réflexes', icon: 'bolt', color: '#ffd84f', desc: 'Cuisine, ménage' },
  { id: 'intellect', name: 'Intellect', icon: 'book', color: '#3ef0ff', desc: 'Master, révisions, anglais' },
  { id: 'tech', name: 'Tech', icon: 'chip', color: '#5dffa8', desc: 'Applis, projets créa (JdR, cocktails…)' },
  { id: 'volonte', name: 'Volonté', icon: 'flame', color: '#ffa24f', desc: 'Médocs, sommeil, eau' },
  { id: 'charisme', name: 'Charisme', icon: 'mic', color: '#ff4fd8', desc: 'Chant, voix' },
  { id: 'empathie', name: 'Empathie', icon: 'heart', color: '#c99bff', desc: 'Lien social, soin des autres' },
];
const MODULES = [
  { id: 'cuisine', name: 'Mess & salon', room: 'Cuisine / salon', icon: 'pot' },
  { id: 'wc', name: 'Module sanitaire', room: 'WC', icon: 'toilet' },
  { id: 'sdb', name: 'Baie hydro', room: 'Salle de bain', icon: 'drop' },
  { id: 'chambre', name: 'Quartiers', room: 'Chambre', icon: 'bed' },
];
const CATEGORIES = [
  { id: 'deco', name: 'Déco', rarity: 'commun', picto: 'lamp' },
  { id: 'electro', name: 'Électroménager', rarity: 'rare', picto: 'washer' },
  { id: 'techno', name: 'Console / ordi', rarity: 'legendaire', picto: 'gamepad' },
  { id: 'autre', name: 'Autre', rarity: 'commun', picto: 'box' },
];
const RARITIES = {
  commun: { name: 'Commun', confort: 1 },
  rare: { name: 'Rare', confort: 3 },
  legendaire: { name: 'Légendaire', confort: 10 },
};
const DIFFS = {
  1: { name: 'Facile', xp: 10, cr: 5, mxp: 10, integ: 15 },
  2: { name: 'Normale', xp: 20, cr: 10, mxp: 20, integ: 30 },
  3: { name: 'Épique', xp: 40, cr: 20, mxp: 40, integ: 50 },
};
const FREQS = { daily: 'Chaque jour', days: 'Certains jours', weekly: '1 fois / semaine', once: 'Une seule fois' };
const WEEKDAYS = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di']; // index 0 = lundi
const TITLES = [[1, 'Recrue des étoiles'], [3, 'Pilote néon'], [5, 'Rockeuse stellaire'], [8, 'Lieutenante cosmique'], [12, 'Capitaine du bord'], [16, 'Légende de la galaxie']];
const CHEST_GOAL = 3;
const DECAY_PER_DAY = 5;

// ================= Utilitaires =================
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const today = () => dkey(new Date());
const wday = k => (parseKey(k).getDay() + 6) % 7; // 0 = lundi
const weekKey = k => addDays(k, -wday(k));
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
const statById = id => STATS.find(s => s.id === id);
const modById = id => MODULES.find(m => m.id === id);
const catById = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[3];

function lvl(xp, base, step) {
  let l = 1, need = base, acc = 0;
  while (xp >= acc + need) { acc += need; l++; need = base + (l - 1) * step; }
  return { level: l, into: xp - acc, need, start: acc };
}
const playerLvl = xp => lvl(xp, 100, 60);
const statLvl = xp => lvl(xp, 50, 30);
const modLvl = xp => lvl(xp, 60, 40);
const titleFor = l => TITLES.filter(t => l >= t[0]).pop()[1];

// ================= État (localStorage) =================
const KEY = 'habit-rpg-v1';
let S;

function defaultState() {
  const t = (title, stat, diff, freq, extra = {}) => ({ id: uid(), title, stat, module: '', diff, freq, days: [], streak: 0, best: 0, lastDone: '', total: 0, created: today(), ...extra });
  return {
    v: 1,
    player: { xp: 0, credits: 0 },
    stats: Object.fromEntries(STATS.map(s => [s.id, 0])),
    modules: Object.fromEntries(MODULES.map(m => [m.id, { xp: 0, integ: 80 }])),
    lastTick: today(),
    tasks: [
      t('Séance de muscu', 'corps', 3, 'days', { days: [0, 2, 4] }),
      t('Marcher 30 minutes', 'corps', 2, 'daily'),
      t('Cuisiner un vrai repas', 'reflexes', 2, 'daily', { module: 'cuisine' }),
      t('Faire la vaisselle', 'reflexes', 1, 'daily', { module: 'cuisine' }),
      t('Litière et gamelles des chats', 'empathie', 1, 'daily', { module: 'cuisine' }),
      t('Nettoyer les WC', 'reflexes', 2, 'weekly', { module: 'wc' }),
      t('Nettoyer la salle de bain', 'reflexes', 3, 'weekly', { module: 'sdb' }),
      t('Faire le lit', 'reflexes', 1, 'daily', { module: 'chambre' }),
      t('Changer les draps', 'reflexes', 2, 'weekly', { module: 'chambre' }),
      t('Réviser le master (1 h)', 'intellect', 3, 'days', { days: [0, 1, 2, 3, 4] }),
      t('Anglais (15 min)', 'intellect', 1, 'daily'),
      t('Avancer sur un projet créa', 'tech', 2, 'weekly'),
      t('Prendre mes médocs', 'volonte', 1, 'daily'),
      t('Boire 1,5 L d\'eau', 'volonte', 1, 'daily'),
      t('Au lit avant minuit', 'volonte', 2, 'daily'),
      t('Exercices de chant / voix', 'charisme', 2, 'days', { days: [1, 3, 5] }),
      t('Prendre des nouvelles d\'un·e proche', 'empathie', 2, 'weekly'),
    ],
    items: [],
    rewards: [
      { id: uid(), name: 'Un épisode de série', cost: 30, picto: 'star' },
      { id: uid(), name: 'Un cocktail maison', cost: 60, picto: 'cocktail' },
      { id: uid(), name: 'Soirée jeu vidéo sans culpabilité', cost: 100, picto: 'gamepad' },
      { id: uid(), name: 'Un petit achat plaisir', cost: 250, picto: 'gift' },
    ],
    log: [],
    daily: { date: today(), count: 0, chest: false },
    settings: { shipName: 'Le Miyamoto', cat1: 'Neo', cat2: 'Obi' },
    ui: { tab: 'pont', filter: 'today' },
  };
}

function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
  if (!S || !S.v) S = defaultState();
  S.ui = S.ui || { tab: 'pont', filter: 'today' };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Sauvegarde impossible : ' + e.message); } }
function logEvent(text) { S.log.unshift({ d: today(), t: text }); S.log = S.log.slice(0, 60); }

// ================= Logique de jeu =================
function tick() {
  const t = today();
  if (S.daily.date !== t) S.daily = { date: t, count: 0, chest: false };
  const days = daysBetween(S.lastTick, t);
  if (days > 0) {
    for (const m of MODULES) {
      const st = S.modules[m.id];
      st.integ -= DECAY_PER_DAY * days;
      while (st.integ < 0) {
        const L = modLvl(st.xp);
        if (L.level <= 1) { st.integ = 0; st.xp = 0; break; }
        st.xp = modLvl(L.start - 1).start; // retour au début du niveau précédent
        st.integ += 60;
        logEvent(`${m.name} a perdu un niveau, faute d'entretien.`);
      }
    }
    S.lastTick = t;
  }
}

function prevDue(task, k) {
  if (task.freq === 'daily') return addDays(k, -1);
  if (task.freq === 'weekly') return addDays(weekKey(k), -7);
  if (task.freq === 'days') {
    for (let i = 1; i <= 7; i++) { const p = addDays(k, -i); if (task.days.includes(wday(p))) return p; }
  }
  return null;
}
function isDone(task, k = today()) {
  if (!task.lastDone) return false;
  if (task.freq === 'weekly') return weekKey(task.lastDone) === weekKey(k);
  if (task.freq === 'once') return true;
  return task.lastDone === k;
}
function isDue(task, k = today()) {
  if (task.archived) return false;
  if (task.freq === 'days') return task.days.includes(wday(k));
  if (task.freq === 'once') return !task.lastDone || task.lastDone === k;
  return true;
}
function liveStreak(task, k = today()) {
  if (!task.lastDone || task.freq === 'once') return 0;
  if (isDone(task, k)) return task.streak;
  const p = prevDue(task, k);
  if (task.freq === 'weekly') return weekKey(task.lastDone) === p ? task.streak : 0;
  return task.lastDone === p ? task.streak : 0;
}

function complete(task) {
  const k = today();
  if (isDone(task, k)) return;
  const prev = prevDue(task, k);
  const chained = task.freq === 'weekly' ? (task.lastDone && weekKey(task.lastDone) === prev) : (task.lastDone && task.lastDone === prev);
  const undo = { date: k, lastDone: task.lastDone, streak: task.streak, best: task.best };
  task.streak = chained ? task.streak + 1 : 1;
  task.best = Math.max(task.best, task.streak);
  task.lastDone = k;
  task.total = (task.total || 0) + 1;
  const d = DIFFS[task.diff];
  const bonus = 1 + Math.min(task.streak - 1, 5) * 0.1; // +10 % par jour de série, max +50 %
  const xp = Math.round(d.xp * bonus), cr = Math.round(d.cr * bonus);
  const before = { p: playerLvl(S.player.xp).level, s: statLvl(S.stats[task.stat]).level };
  S.player.xp += xp; S.player.credits += cr; S.stats[task.stat] += xp;
  Object.assign(undo, { xp, cr });
  const msgs = [`+${xp} XP ${statById(task.stat).name}`, `+${cr} ⌬`];
  let modUp = null;
  if (task.module && S.modules[task.module]) {
    const m = S.modules[task.module];
    const bM = modLvl(m.xp).level;
    undo.integ = Math.min(100, m.integ + d.integ) - m.integ;
    undo.mxp = d.mxp;
    m.integ += undo.integ; m.xp += d.mxp;
    msgs.push(`${modById(task.module).name} +${d.mxp}`);
    if (modLvl(m.xp).level > bM) modUp = modById(task.module).name;
  }
  task.undo = undo;
  S.daily.count++;
  logEvent(`Mission accomplie : ${task.title} (${msgs.join(', ')})`);
  save();
  toast(msgs.join(' · '));
  const after = { p: playerLvl(S.player.xp).level, s: statLvl(S.stats[task.stat]).level };
  if (after.p > before.p) levelUp(`Vio passe niveau ${after.p} !`, titleFor(after.p));
  else if (after.s > before.s) levelUp(`${statById(task.stat).name} niveau ${after.s} !`, 'Ta stat grimpe, continue comme ça.');
  else if (modUp) levelUp(`${modUp} améliorée !`, 'Le vaisseau brille un peu plus.');
  if (S.daily.count === CHEST_GOAL && !S.daily.chest) setTimeout(() => { if (!S.daily.chest) toast('Un coffre de bord t\'attend sur le Pont !'); }, 1800);
}

function uncomplete(task) {
  const u = task.undo;
  if (!u || u.date !== today()) return;
  S.player.xp = Math.max(0, S.player.xp - u.xp);
  S.player.credits = Math.max(0, S.player.credits - u.cr);
  S.stats[task.stat] = Math.max(0, S.stats[task.stat] - u.xp);
  if (task.module && u.mxp) {
    const m = S.modules[task.module];
    m.xp = Math.max(0, m.xp - u.mxp); m.integ = Math.max(0, m.integ - u.integ);
  }
  task.lastDone = u.lastDone; task.streak = u.streak; task.best = u.best; task.total = Math.max(0, task.total - 1);
  task.undo = null;
  S.daily.count = Math.max(0, S.daily.count - 1);
  logEvent(`Mission annulée : ${task.title}`);
  save();
  toast('Mission décochée, récompenses retirées.');
}

function openChest() {
  if (S.daily.count < CHEST_GOAL || S.daily.chest) return;
  const cr = 15 + Math.floor(Math.random() * 26);
  S.daily.chest = true; S.player.credits += cr;
  logEvent(`Coffre de bord ouvert : +${cr} ⌬`);
  save();
  levelUp(`Coffre de bord : +${cr} ⌬`, 'Bien joué pour tes missions du jour !', 'chest');
}

// ================= Rendu =================
const app = () => $('#view');

function hud() {
  const P = playerLvl(S.player.xp);
  $('#hud').innerHTML = `
    <button class="hud-avatar" data-act="tab" data-tab="vio" aria-label="Voir Vio">${sprite('vio', 64)}</button>
    <div class="hud-main">
      <div class="hud-line"><span class="hud-name">VIO</span><span class="hud-lvl">NIV ${P.level}</span></div>
      <div class="bar xp"><i style="width:${(P.into / P.need) * 100}%"></i></div>
      <div class="hud-sub">${P.into} / ${P.need} XP</div>
    </div>
    <div class="hud-cr">${sprite('coin', 20)}<b>${S.player.credits}</b></div>
    <button class="hud-gear" data-act="settings" aria-label="Réglages">⚙</button>`;
}

function taskRow(t, showFreq = false) {
  const done = isDone(t), st = statById(t.stat), m = t.module ? modById(t.module) : null;
  const streak = liveStreak(t);
  return `<li class="task ${done ? 'done' : ''}" style="--c:${st.color}">
    <button class="check" data-act="toggle" data-id="${t.id}" aria-label="${done ? 'Décocher' : 'Valider'}">${done ? '✓' : ''}</button>
    <div class="task-body" data-act="edit-task" data-id="${t.id}">
      <div class="task-title">${esc(t.title)}</div>
      <div class="task-meta">
        <span class="tag" style="color:${st.color}">${sprite(st.icon, 12)}${st.name}</span>
        ${m ? `<span class="tag mod">${sprite(m.icon, 12)}${m.name}</span>` : ''}
        <span class="tag diff d${t.diff}">${'★'.repeat(t.diff)}</span>
        ${streak > 1 ? `<span class="tag streak">🔥 ${streak}</span>` : ''}
        ${showFreq ? `<span class="tag">${freqLabel(t)}</span>` : ''}
      </div>
    </div>
  </li>`;
}

function viewPont() {
  const k = today();
  const due = S.tasks.filter(t => isDue(t, k));
  const todo = due.filter(t => !isDone(t, k)), done = due.filter(t => isDone(t, k));
  const all = S.tasks.filter(t => !t.archived);
  const low = MODULES.filter(m => S.modules[m.id].integ < 30);
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const chestReady = S.daily.count >= CHEST_GOAL && !S.daily.chest;
  const list = S.ui.filter === 'today'
    ? `<h3 class="sec">À faire · ${todo.length}</h3><ul class="tasks">${todo.map(t => taskRow(t)).join('') || '<li class="empty">Tout est fait pour aujourd\'hui. Repos du guerrier 🌌</li>'}</ul>
       ${done.length ? `<h3 class="sec">Accomplies · ${done.length}</h3><ul class="tasks">${done.map(t => taskRow(t)).join('')}</ul>` : ''}`
    : STATS.map(st => {
      const ts = all.filter(t => t.stat === st.id);
      return ts.length ? `<h3 class="sec" style="color:${st.color}">${sprite(st.icon, 14)} ${st.name}</h3><ul class="tasks">${ts.map(t => taskRow(t, true)).join('')}</ul>` : '';
    }).join('');
  return `
    <section class="panel bridge">
      <div class="bridge-top"><div><div class="kicker">Pont · ${esc(S.settings.shipName)}</div><h2>${esc(date)}</h2></div></div>
      <div class="chest ${chestReady ? 'ready' : ''} ${S.daily.chest ? 'opened' : ''}" ${chestReady ? 'data-act="chest"' : ''}>
        ${sprite('chest', 30)}
        <div class="chest-info">
          <div>${S.daily.chest ? 'Coffre du jour ouvert ✓' : chestReady ? 'Coffre prêt, touche pour l\'ouvrir !' : `Coffre de bord : ${S.daily.count} / ${CHEST_GOAL} missions`}</div>
          <div class="bar small"><i style="width:${Math.min(1, S.daily.count / CHEST_GOAL) * 100}%"></i></div>
        </div>
      </div>
      ${low.length ? `<div class="alert" data-act="tab" data-tab="ship">⚠ Entretien requis : ${low.map(m => m.name).join(', ')}</div>` : ''}
    </section>
    <div class="seg">
      <button class="${S.ui.filter === 'today' ? 'on' : ''}" data-act="filter" data-f="today">Aujourd'hui</button>
      <button class="${S.ui.filter === 'all' ? 'on' : ''}" data-act="filter" data-f="all">Toutes les missions</button>
    </div>
    ${list}
    <button class="fab" data-act="new-task" aria-label="Nouvelle mission">+</button>`;
}

function freqLabel(t) {
  if (t.freq === 'days') return t.days.slice().sort().map(d => WEEKDAYS[d]).join(' ');
  return FREQS[t.freq];
}

function viewVio() {
  const P = playerLvl(S.player.xp);
  return `
    <section class="panel hero">
      <div class="portrait">${sprite('vio', 160)}</div>
      <div class="hero-info">
        <div class="kicker">Profil d'équipage</div>
        <h2>Vio</h2>
        <div class="title">${titleFor(P.level)}</div>
        <div class="hero-lvl">Niveau ${P.level}</div>
        <div class="bar xp"><i style="width:${(P.into / P.need) * 100}%"></i></div>
        <div class="hud-sub">${P.into} / ${P.need} XP · ${S.player.xp} XP au total</div>
      </div>
    </section>
    <h3 class="sec">Caractéristiques</h3>
    <ul class="stats">
      ${STATS.map(st => {
        const L = statLvl(S.stats[st.id]);
        const n = S.tasks.filter(t => t.stat === st.id && !t.archived).length;
        return `<li class="stat" style="--c:${st.color}">
          <div class="stat-icon">${sprite(st.icon, 30)}</div>
          <div class="stat-body">
            <div class="stat-line"><b>${st.name}</b><span class="stat-lvl">${L.level}</span></div>
            <div class="bar small"><i style="width:${(L.into / L.need) * 100}%;background:${st.color}"></i></div>
            <div class="stat-desc">${st.desc} · ${n} mission${n > 1 ? 's' : ''}</div>
          </div></li>`;
      }).join('')}
    </ul>
    <h3 class="sec">Journal de bord</h3>
    <ul class="log">${S.log.slice(0, 25).map(l => `<li><span>${l.d.slice(8)}/${l.d.slice(5, 7)}</span>${esc(l.t)}</li>`).join('') || '<li class="empty">Rien encore. Ta première mission t\'attend !</li>'}</ul>`;
}

function viewShip() {
  const confort = S.items.reduce((a, i) => a + RARITIES[i.rarity].confort, 0);
  const shipLvl = MODULES.reduce((a, m) => a + modLvl(S.modules[m.id].xp).level, 0);
  const cats = { cuisine: 'catCoon', chambre: 'catBlack' };
  return `
    <section class="panel">
      <div class="kicker">Vaisseau</div>
      <h2>${esc(S.settings.shipName)}</h2>
      <div class="ship-stats"><span>Niveau de coque <b>${shipLvl}</b></span><span>Confort <b>${confort}</b></span></div>
    </section>
    <div class="ship">
      ${MODULES.map(m => {
        const st = S.modules[m.id], L = modLvl(st.xp);
        const state = st.integ >= 70 ? 'ok' : st.integ >= 30 ? 'mid' : 'low';
        const cat = cats[m.id];
        return `<button class="room ${state}" data-act="room" data-id="${m.id}">
          <div class="room-head">${sprite(m.icon, 20)}<span>Niv ${L.level}</span></div>
          <div class="room-name">${m.name}</div>
          <div class="room-real">${m.room}</div>
          <div class="bar small integ"><i style="width:${st.integ}%"></i></div>
          <div class="room-sub">Intégrité ${Math.round(st.integ)} %</div>
          <div class="bar tiny"><i style="width:${(L.into / L.need) * 100}%"></i></div>
          ${cat ? `<div class="room-cat">${sprite(cat, 32)}</div>` : ''}
        </button>`;
      }).join('')}
    </div>
    <section class="panel crew">
      <h3 class="sec">Mascottes de bord</h3>
      <div class="cats">
        <div class="cat">${sprite('catBlack', 48)}<b>${esc(S.settings.cat1)}</b><small>Veille sur les quartiers</small></div>
        <div class="cat">${sprite('catCoon', 48)}<b>${esc(S.settings.cat2)}</b><small>Garde le mess</small></div>
      </div>
    </section>
    <p class="hint">Chaque module perd ${DECAY_PER_DAY} % d'intégrité par jour. À 0 %, il perd un niveau. Les missions liées à une pièce la réparent et la font monter.</p>`;
}

function viewSoute() {
  const f = S.ui.souteFilter || 'all';
  const items = S.items.filter(i => f === 'all' || i.rarity === f).sort((a, b) => b.date.localeCompare(a.date));
  const count = r => S.items.filter(i => i.rarity === r).length;
  return `
    <section class="panel">
      <div class="kicker">Soute · ${esc(S.settings.shipName)}</div>
      <h2>Collection de la maison</h2>
      <div class="rarity-count">
        <span class="r-commun">${count('commun')} communs</span>
        <span class="r-rare">${count('rare')} rares</span>
        <span class="r-legendaire">${count('legendaire')} légendaires</span>
      </div>
    </section>
    <div class="seg">
      ${[['all', 'Tout'], ['commun', 'Commun'], ['rare', 'Rare'], ['legendaire', 'Légendaire']].map(([k, n]) => `<button class="${f === k ? 'on' : ''}" data-act="soute-filter" data-f="${k}">${n}</button>`).join('')}
    </div>
    <div class="grid">
      ${items.map(i => `<button class="item r-${i.rarity}" data-act="edit-item" data-id="${i.id}">
        ${sprite(i.picto, 50)}<b>${esc(i.name)}</b><small>${catById(i.category).name}</small></button>`).join('') || '<p class="empty">La soute est vide. Ajoute votre premier achat pour la maison !</p>'}
    </div>
    <button class="fab" data-act="new-item" aria-label="Nouvel objet">+</button>`;
}

function viewShop() {
  return `
    <section class="panel">
      <div class="kicker">Comptoir du bord</div>
      <h2>Récompenses</h2>
      <div class="shop-cr">${sprite('coin', 24)} <b>${S.player.credits}</b> crédits disponibles</div>
    </section>
    <ul class="rewards">
      ${S.rewards.map(r => `<li class="reward">
        <div class="reward-icon" data-act="edit-reward" data-id="${r.id}">${sprite(r.picto, 40)}</div>
        <div class="reward-body" data-act="edit-reward" data-id="${r.id}"><b>${esc(r.name)}</b><small>${sprite('coin', 10)} ${r.cost}</small></div>
        <button class="btn ${S.player.credits >= r.cost ? 'primary' : ''}" data-act="buy" data-id="${r.id}" ${S.player.credits >= r.cost ? '' : 'disabled'}>Acheter</button>
      </li>`).join('')}
    </ul>
    <p class="hint">Les récompenses sont à toi de les définir : un plaisir que tu t'offres quand tu as gagné assez de crédits.</p>
    <button class="fab" data-act="new-reward" aria-label="Nouvelle récompense">+</button>`;
}

const VIEWS = { pont: viewPont, vio: viewVio, ship: viewShip, soute: viewSoute, shop: viewShop };
function render() {
  tick();
  hud();
  app().innerHTML = VIEWS[S.ui.tab]();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.ui.tab));
}

// ================= Modales et formulaires =================
function modal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="sheet">${html}</div>`;
  m.classList.add('open');
  const f = m.querySelector('input[autofocus]'); if (f) setTimeout(() => f.focus(), 50);
}
function closeModal() { $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; }

function chips(name, opts, val) {
  return `<div class="chips" data-name="${name}">${opts.map(([k, n]) => `<button type="button" class="chip ${String(val) === String(k) ? 'on' : ''}" data-v="${k}">${n}</button>`).join('')}</div>`;
}
function pictoPicker(list, val) {
  return `<div class="pictos" data-name="picto">${list.map(p => `<button type="button" class="picto ${p === val ? 'on' : ''}" data-v="${p}">${sprite(p, 30)}</button>`).join('')}</div>`;
}
const chipVal = (form, name) => form.querySelector(`[data-name="${name}"] .on`)?.dataset.v;

function taskForm(t) {
  const isNew = !t;
  t = t || { title: '', stat: 'corps', module: '', diff: 2, freq: 'daily', days: [] };
  modal(`<form id="f-task">
    <h2>${isNew ? 'Nouvelle mission' : 'Modifier la mission'}</h2>
    <label>Intitulé<input name="title" required maxlength="60" value="${esc(t.title)}" ${isNew ? 'autofocus' : ''}></label>
    <label>Caractéristique</label>
    ${chips('stat', STATS.map(s => [s.id, s.name]), t.stat)}
    <label>Module du vaisseau (pièce)</label>
    ${chips('module', [['', 'Aucun'], ...MODULES.map(m => [m.id, m.room])], t.module)}
    <label>Difficulté</label>
    ${chips('diff', Object.entries(DIFFS).map(([k, d]) => [k, `${d.name} · ${d.xp} XP`]), t.diff)}
    <label>Fréquence</label>
    ${chips('freq', Object.entries(FREQS), t.freq)}
    <div class="days ${t.freq === 'days' ? '' : 'hidden'}">${WEEKDAYS.map((d, i) => `<button type="button" class="chip day ${t.days.includes(i) ? 'on' : ''}" data-d="${i}">${d}</button>`).join('')}</div>
    ${!isNew ? `<p class="hint">Série actuelle : ${liveStreak(t)} · Record : ${t.best} · Total : ${t.total || 0}</p>` : ''}
    <div class="actions">
      ${!isNew ? `<button type="button" class="btn danger" data-act="del-task" data-id="${t.id}">Supprimer</button>` : ''}
      <button type="button" class="btn" data-act="close">Annuler</button>
      <button class="btn primary">${isNew ? 'Créer' : 'Enregistrer'}</button>
    </div>
  </form>`);
  const form = $('#f-task');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const days = [...form.querySelectorAll('.day.on')].map(b => +b.dataset.d);
    const data = { title: form.title.value.trim(), stat: chipVal(form, 'stat'), module: chipVal(form, 'module') || '', diff: +chipVal(form, 'diff'), freq: chipVal(form, 'freq'), days };
    if (!data.title) return;
    if (data.freq === 'days' && !days.length) return toast('Choisis au moins un jour.');
    if (isNew) S.tasks.push({ id: uid(), ...data, streak: 0, best: 0, lastDone: '', total: 0, created: today() });
    else Object.assign(S.tasks.find(x => x.id === t.id), data);
    save(); closeModal(); render();
  });
}

function itemForm(it) {
  const isNew = !it;
  it = it || { name: '', category: 'deco', rarity: 'commun', picto: 'lamp', desc: '', date: today() };
  modal(`<form id="f-item">
    <h2>${isNew ? 'Nouvel objet en soute' : 'Objet de la soute'}</h2>
    <label>Nom<input name="name" required maxlength="50" value="${esc(it.name)}" ${isNew ? 'autofocus' : ''}></label>
    <label>Catégorie</label>
    ${chips('category', CATEGORIES.map(c => [c.id, c.name]), it.category)}
    <label>Rareté</label>
    ${chips('rarity', Object.entries(RARITIES).map(([k, r]) => [k, r.name]), it.rarity)}
    <label>Picto</label>
    ${pictoPicker(ITEM_PICTOS, it.picto)}
    <label>Description<textarea name="desc" rows="3" maxlength="300">${esc(it.desc)}</textarea></label>
    <label>Date d'arrivée<input type="date" name="date" value="${esc(it.date)}"></label>
    <div class="actions">
      ${!isNew ? `<button type="button" class="btn danger" data-act="del-item" data-id="${it.id}">Retirer</button>` : ''}
      <button type="button" class="btn" data-act="close">Annuler</button>
      <button class="btn primary">${isNew ? 'Ranger en soute' : 'Enregistrer'}</button>
    </div>
  </form>`);
  const form = $('#f-item');
  // la catégorie propose une rareté et un picto par défaut
  form.querySelector('[data-name="category"]').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    const cat = catById(c.dataset.v);
    form.querySelectorAll('[data-name="rarity"] .chip').forEach(b => b.classList.toggle('on', b.dataset.v === cat.rarity));
    form.querySelectorAll('[data-name="picto"] .picto').forEach(b => b.classList.toggle('on', b.dataset.v === cat.picto));
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = { name: form.name.value.trim(), category: chipVal(form, 'category'), rarity: chipVal(form, 'rarity'), picto: chipVal(form, 'picto') || 'box', desc: form.desc.value.trim(), date: form.date.value || today() };
    if (!data.name) return;
    if (isNew) {
      S.items.push({ id: uid(), ...data });
      logEvent(`Nouvel objet en soute : ${data.name} (${RARITIES[data.rarity].name})`);
      save(); closeModal(); render();
      levelUp(`${RARITIES[data.rarity].name} obtenu !`, data.name, data.picto, data.rarity);
    } else { Object.assign(S.items.find(x => x.id === it.id), data); save(); closeModal(); render(); }
  });
}

function rewardForm(r) {
  const isNew = !r;
  r = r || { name: '', cost: 50, picto: 'gift' };
  modal(`<form id="f-reward">
    <h2>${isNew ? 'Nouvelle récompense' : 'Modifier la récompense'}</h2>
    <label>Récompense<input name="name" required maxlength="60" value="${esc(r.name)}" ${isNew ? 'autofocus' : ''}></label>
    <label>Prix en crédits<input name="cost" type="number" min="1" max="99999" value="${r.cost}"></label>
    <label>Picto</label>
    ${pictoPicker(REWARD_PICTOS, r.picto)}
    <div class="actions">
      ${!isNew ? `<button type="button" class="btn danger" data-act="del-reward" data-id="${r.id}">Supprimer</button>` : ''}
      <button type="button" class="btn" data-act="close">Annuler</button>
      <button class="btn primary">${isNew ? 'Ajouter' : 'Enregistrer'}</button>
    </div>
  </form>`);
  const form = $('#f-reward');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = { name: form.name.value.trim(), cost: Math.max(1, +form.cost.value || 1), picto: chipVal(form, 'picto') || 'gift' };
    if (!data.name) return;
    if (isNew) S.rewards.push({ id: uid(), ...data }); else Object.assign(S.rewards.find(x => x.id === r.id), data);
    save(); closeModal(); render();
  });
}

function roomSheet(id) {
  const m = modById(id), st = S.modules[id], L = modLvl(st.xp);
  const ts = S.tasks.filter(t => t.module === id && !t.archived);
  modal(`<h2>${sprite(m.icon, 20)} ${m.name}</h2>
    <p class="hint">${m.room} · Niveau ${L.level} · ${L.into}/${L.need} XP · Intégrité ${Math.round(st.integ)} %</p>
    <ul class="tasks">${ts.map(t => taskRow(t)).join('') || '<li class="empty">Aucune mission liée à cette pièce.</li>'}</ul>
    <div class="actions"><button class="btn" data-act="close">Fermer</button><button class="btn primary" data-act="new-task-room" data-id="${id}">+ Mission pour cette pièce</button></div>`);
}

function settingsSheet() {
  modal(`<form id="f-set">
    <h2>Réglages</h2>
    <label>Nom du vaisseau<input name="ship" maxlength="40" value="${esc(S.settings.shipName)}"></label>
    <label>Nom du chat noir<input name="cat1" maxlength="30" value="${esc(S.settings.cat1)}"></label>
    <label>Nom du maine coon<input name="cat2" maxlength="30" value="${esc(S.settings.cat2)}"></label>
    <div class="actions"><button class="btn primary">Enregistrer</button></div>
    <h3 class="sec">Sauvegarde</h3>
    <p class="hint">Tes données vivent seulement dans ce navigateur. Exporte une sauvegarde de temps en temps pour ne rien perdre.</p>
    <div class="actions">
      <button type="button" class="btn" data-act="export">Exporter</button>
      <label class="btn">Importer<input type="file" accept="application/json" id="import" hidden></label>
    </div>
    <h3 class="sec">Zone rouge</h3>
    <div class="actions"><button type="button" class="btn danger" data-act="reset">Tout recommencer</button></div>
    <div class="actions"><button type="button" class="btn" data-act="close">Fermer</button></div>
  </form>`);
  const form = $('#f-set');
  form.addEventListener('submit', e => {
    e.preventDefault();
    S.settings.shipName = form.ship.value.trim() || 'Vaisseau sans nom';
    S.settings.cat1 = form.cat1.value.trim() || 'Neo';
    S.settings.cat2 = form.cat2.value.trim() || 'Obi';
    save(); closeModal(); render(); toast('Réglages enregistrés.');
  });
  $('#import').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data.v || !data.player) throw new Error('fichier non reconnu');
      S = data; save(); closeModal(); render(); toast('Sauvegarde importée !');
    } catch (err) { toast('Import impossible : ' + err.message); }
  });
}

function confirmSheet(text, onYes) {
  modal(`<h2>${esc(text)}</h2><div class="actions"><button class="btn" data-act="close">Non</button><button class="btn danger" id="yes">Oui</button></div>`);
  $('#yes').onclick = () => { closeModal(); onYes(); };
}

function levelUp(title, sub, icon = 'star', rarity = '') {
  const el = $('#levelup');
  el.innerHTML = `<div class="lu-box ${rarity ? 'r-' + rarity : ''}">${sprite(icon, 64)}<h2>${esc(title)}</h2><p>${esc(sub)}</p></div>`;
  el.classList.add('open');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('open'), 2600);
}

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
}

// ================= Actions =================
document.addEventListener('click', e => {
  const chip = e.target.closest('.chips .chip, .pictos .picto');
  if (chip) {
    chip.parentElement.querySelectorAll('.on').forEach(b => b.classList.remove('on'));
    chip.classList.add('on');
    if (chip.parentElement.dataset.name === 'freq') chip.closest('form').querySelector('.days').classList.toggle('hidden', chip.dataset.v !== 'days');
    return;
  }
  const day = e.target.closest('.day');
  if (day) { day.classList.toggle('on'); return; }
  if (e.target.id === 'modal') return closeModal();
  if (e.target.closest('#levelup')) return $('#levelup').classList.remove('open');
  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id;
  const task = id && S.tasks.find(t => t.id === id);
  switch (a.dataset.act) {
    case 'tab': S.ui.tab = a.dataset.tab; save(); closeModal(); render(); window.scrollTo(0, 0); break;
    case 'filter': S.ui.filter = a.dataset.f; save(); render(); break;
    case 'soute-filter': S.ui.souteFilter = a.dataset.f; save(); render(); break;
    case 'toggle': {
      if (!isDue(task) && !isDone(task)) { toast('Cette mission n\'est pas prévue aujourd\'hui.'); break; }
      if (isDone(task)) {
        if (task.undo && task.undo.date === today()) uncomplete(task); else toast('Déjà validée pour cette période.');
      } else complete(task);
      render();
      if ($('#modal').classList.contains('open') && task.module && $('#modal h2')?.textContent.includes(modById(task.module).name)) roomSheet(task.module);
      break;
    }
    case 'chest': openChest(); render(); break;
    case 'new-task': taskForm(); break;
    case 'new-task-room': taskForm(); setTimeout(() => {
      document.querySelectorAll('[data-name="module"] .chip').forEach(b => b.classList.toggle('on', b.dataset.v === id));
      document.querySelectorAll('[data-name="stat"] .chip').forEach(b => b.classList.toggle('on', b.dataset.v === 'reflexes'));
    }); break;
    case 'edit-task': taskForm(task); break;
    case 'del-task': confirmSheet('Supprimer cette mission ?', () => { S.tasks = S.tasks.filter(t => t.id !== id); save(); render(); }); break;
    case 'new-item': itemForm(); break;
    case 'edit-item': itemForm(S.items.find(i => i.id === id)); break;
    case 'del-item': confirmSheet('Retirer cet objet de la soute ?', () => { S.items = S.items.filter(i => i.id !== id); save(); render(); }); break;
    case 'new-reward': rewardForm(); break;
    case 'edit-reward': rewardForm(S.rewards.find(r => r.id === id)); break;
    case 'del-reward': confirmSheet('Supprimer cette récompense ?', () => { S.rewards = S.rewards.filter(r => r.id !== id); save(); render(); }); break;
    case 'buy': {
      const r = S.rewards.find(x => x.id === id);
      if (S.player.credits < r.cost) break;
      confirmSheet(`T'offrir « ${r.name} » pour ${r.cost} crédits ?`, () => {
        S.player.credits -= r.cost; logEvent(`Récompense achetée : ${r.name} (−${r.cost} ⌬)`); save(); render();
        levelUp('Récompense débloquée !', `${r.name}. Profite, tu l'as méritée 💜`, r.picto);
      });
      break;
    }
    case 'room': roomSheet(id); break;
    case 'settings': settingsSheet(); break;
    case 'export': {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob); link.download = `habit-rpg-sauvegarde-${today()}.json`;
      link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      break;
    }
    case 'reset': confirmSheet('Effacer toute ta progression ?', () => confirmSheet('Vraiment tout ? (exporte avant si besoin)', () => { S = defaultState(); save(); render(); toast('Nouvelle partie lancée.'); })); break;
    case 'close': closeModal(); break;
  }
});

// Retour au premier plan : recalcul (nouveau jour, usure des modules)
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

load();
render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
