/* ===========================
   FitTrack Pro — app.js
   =========================== */

// ── STATE ──────────────────────────────────────────────────────────
let exercises = [], selectedCat = 'Strength', currentFilter = 'All';
let calDate = new Date(), waterGlasses = 7, hrHistory = [];
let workouts = JSON.parse(localStorage.getItem('ft2_w') || 'null') || makeDefaultWorkouts();
let goals    = JSON.parse(localStorage.getItem('ft2_g') || 'null') || makeDefaultGoals();

// ── DEFAULT DATA ────────────────────────────────────────────────────
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function makeDefaultWorkouts() {
  return [
    { id:1, name:'Upper Body Strength', cat:'Strength', duration:52, cals:380,
      notes:'Great session, hit a PR on bench', date:daysAgo(1),
      exercises:[{name:'Bench Press',sets:4,reps:8,weight:80,effort:3},
                 {name:'Overhead Press',sets:3,reps:10,weight:50,effort:2},
                 {name:'Pull-ups',sets:3,reps:12,weight:0,effort:2}] },
    { id:2, name:'5K Morning Run',  cat:'Cardio',      duration:28, cals:290, notes:'Steady pace', date:daysAgo(2), exercises:[] },
    { id:3, name:'Leg Day',         cat:'Strength',    duration:65, cals:460, notes:'Squats felt heavy', date:daysAgo(3),
      exercises:[{name:'Back Squat',sets:5,reps:5,weight:120,effort:3},
                 {name:'Romanian Deadlift',sets:4,reps:8,weight:90,effort:2}] },
    { id:4, name:'HIIT Circuit',    cat:'HIIT',        duration:30, cals:320, notes:'Brutal Tabata', date:daysAgo(5), exercises:[] },
    { id:5, name:'Yoga & Mobility', cat:'Flexibility', duration:40, cals:140, notes:'Active recovery', date:daysAgo(6), exercises:[] },
    { id:6, name:'Pull Day',        cat:'Strength',    duration:55, cals:350, notes:'Good volume', date:daysAgo(8),
      exercises:[{name:'Deadlift',sets:4,reps:6,weight:140,effort:3},
                 {name:'Barbell Row',sets:4,reps:8,weight:80,effort:2}] },
  ];
}

function makeDefaultGoals() {
  return [
    { id:1, title:'Run 100km this month',    target:100, current:38,   unit:'km',   cat:'Cardio' },
    { id:2, title:'Bench press 100kg',       target:100, current:82.5, unit:'kg',   cat:'Strength' },
    { id:3, title:'Workout 20 days in March',target:20,  current:7,    unit:'days', cat:'Consistency' },
    { id:4, title:'Lose 3kg bodyweight',     target:3,   current:1.4,  unit:'kg',   cat:'Weight' },
  ];
}

function save() {
  localStorage.setItem('ft2_w', JSON.stringify(workouts));
  localStorage.setItem('ft2_g', JSON.stringify(goals));
}

// ── CATEGORY CONFIG ─────────────────────────────────────────────────
const catCfg = {
  Strength:   { icon:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5h11M6.5 17.5h11M4 12h16M2 8.5l2-2M20 8.5l2-2M2 15.5l2 2M20 15.5l2 2"/></svg>`, color:'var(--orange)', bg:'rgba(255,107,53,.12)' },
  Cardio:     { icon:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`, color:'var(--teal)', bg:'rgba(0,201,167,.12)' },
  HIIT:       { icon:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="rgba(255,211,42,.2)"/></svg>`, color:'var(--yellow)', bg:'rgba(255,211,42,.12)' },
  Flexibility:{ icon:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v5l3 3M7 10c1 2 3 3 5 3s4-1 5-3M7 17c1-1 3-2 5-2s4 1 5 2"/></svg>`, color:'var(--purple)', bg:'rgba(155,89,255,.12)' },
  Sports:     { icon:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a4 4 0 014 4M12 3a4 4 0 00-4 4M12 21a4 4 0 004-4M12 21a4 4 0 01-4-4M3 12a4 4 0 014-4M21 12a4 4 0 00-4-4M3 12a4 4 0 004 4M21 12a4 4 0 01-4 4"/></svg>`, color:'var(--blue)', bg:'rgba(74,158,255,.12)' },
  Cycling:    { icon:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5L9 12l5-1 2.5 3"/><path d="M9 12L7.5 6.5H15"/></svg>`, color:'var(--teal)', bg:'rgba(0,201,167,.12)' },
  Swimming:   { icon:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><circle cx="12" cy="6" r="2"/><path d="M12 8v4l3-2"/></svg>`, color:'var(--blue)', bg:'rgba(74,158,255,.12)' },
};

const goalColors = { Strength:'var(--orange)', Cardio:'var(--teal)', Weight:'var(--yellow)', Nutrition:'var(--green)', Consistency:'var(--blue)' };
const goalIcons  = {
  Strength:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5h11M6.5 17.5h11M4 12h16M2 8.5l2-2M20 8.5l2-2M2 15.5l2 2M20 15.5l2 2"/></svg>`,
  Cardio:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
  Weight:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 5v2M12 17v2M5 12H3M21 12h-2M7.05 7.05L5.64 5.64M18.36 18.36l-1.41-1.41M7.05 16.95l-1.41 1.41M18.36 5.64l-1.41 1.41"/></svg>`,
  Nutrition:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 8h1a4 4 0 010 8h-1"/><path d="M3 8h14v9a4 4 0 01-4 4H7a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
  Consistency:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14l2 2 4-4"/></svg>`,
};

// ── NAVIGATION ──────────────────────────────────────────────────────
const pageTitles = {
  dashboard:'Good morning, Jordan 👋', log:'Log Workout',
  history:'Workout History', nutrition:'Nutrition', goals:'Goals'
};

function nav(el, page) {
  document.querySelectorAll('.sb-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pg = document.getElementById('page-' + page);
  if (pg) pg.classList.add('active');
  document.getElementById('tb-title').textContent = pageTitles[page] || page;
  if (page === 'history')  { renderHistory(); renderCalendar(); renderVolBars(); }
  if (page === 'goals')      renderGoals();
  if (page === 'dashboard')  renderDashWorkouts();
  if (page === 'nutrition') { animateMacros(); renderWaterCups(); }
  if (page === 'log')        updateSummary();
}

function goToLog() { nav(document.querySelectorAll('.sb-item')[1], 'log'); }

// ── INIT ────────────────────────────────────────────────────────────
function init() {
  const now = new Date();
  document.getElementById('tb-date').textContent =
    now.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });
  document.getElementById('wDate').value = now.toISOString().split('T')[0];

  setTimeout(() => {
    document.getElementById('cal-bar').style.width   = '82%';
    document.getElementById('steps-bar').style.width = '84%';
    document.getElementById('act-bar').style.width   = '100%';
    document.getElementById('water-bar').style.width = '72%';
    setTimeout(animateRings, 300);
  }, 200);

  buildWeeklyChart();
  renderDashWorkouts();
  renderQuickTemplates();
  renderExTable();
  startHR();
  renderWaterCups();

  setTimeout(() => {
    const el = document.getElementById('cal-arc');
    if (el) {
      const c = 270.2, p = 1840 / 2200;
      el.style.strokeDashoffset = c - (c * p);
    }
  }, 400);
}

// ── ACTIVITY RINGS ──────────────────────────────────────────────────
function animateRings() {
  const set = (id, c, p) => {
    const el = document.getElementById(id);
    if (el) el.style.strokeDashoffset = c - (c * Math.min(p, 1));
  };
  set('r-move',     345.6, .92);
  set('r-exercise', 270.2, 1.07);
  set('r-stand',    194.8, .75);
  [['rl1','92%'], ['rl2','100%'], ['rl3','75%']].forEach(([id, w]) => {
    const el = document.getElementById(id);
    if (el) el.style.width = w;
  });
}

// ── HEART RATE ──────────────────────────────────────────────────────
function startHR() {
  for (let i = 0; i < 40; i++) hrHistory.push(62 + Math.random() * 18);
  renderHR();
  setInterval(() => {
    const last = hrHistory[hrHistory.length - 1];
    const next = Math.max(55, Math.min(95, last + (Math.random() - .5) * 8));
    hrHistory.shift();
    hrHistory.push(next);
    document.getElementById('hr-num').textContent = Math.round(next);
    renderHR();
  }, 1200);
}

function renderHR() {
  const W = 200, H = 56, MIN = 50, MAX = 100;
  const pts  = hrHistory.map((v, i) => [(i / (hrHistory.length - 1)) * W, H - ((v - MIN) / (MAX - MIN)) * H]);
  const line = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  document.getElementById('hr-line').setAttribute('d', line);
  document.getElementById('hr-area').setAttribute('d', `${line} L${W},${H} L0,${H} Z`);
}

// ── WEEKLY CHART ────────────────────────────────────────────────────
function buildWeeklyChart() {
  const tw   = [320, 480, 0, 410, 360, 520, 1847];
  const lw   = [300, 420, 510, 380, 290, 480, 400];
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const max  = Math.max(...tw, ...lw);
  const c    = document.getElementById('week-bars');
  c.innerHTML = '';
  days.forEach((d, i) => {
    const col = document.createElement('div');
    col.className = 'wc-col';
    const h1 = (tw[i] / max * 100), h2 = (lw[i] / max * 100), isT = i === 6;
    col.innerHTML = `
      <div style="width:100%;height:100%;display:flex;align-items:flex-end;gap:2px">
        <div style="flex:1;height:${h2}%;background:var(--card2);border-radius:4px 4px 0 0;transition:height 1s ease"></div>
        <div style="flex:1;height:0;background:${isT ? 'var(--orange)' : 'var(--blue)'};border-radius:4px 4px 0 0;transition:height 1s ease;box-shadow:${isT ? '0 0 10px rgba(255,107,53,.4)' : ''}" data-h="${h1}%"></div>
      </div>
      <div class="wc-day" style="${isT ? 'color:var(--orange);font-weight:700' : ''}">${d}</div>`;
    c.appendChild(col);
  });
  setTimeout(() => {
    c.querySelectorAll('[data-h]').forEach(el => el.style.height = el.dataset.h);
  }, 300);
}

// ── DASHBOARD WORKOUTS ──────────────────────────────────────────────
function renderDashWorkouts() {
  const c = document.getElementById('dash-workouts');
  const recent = [...workouts].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
  c.innerHTML = '<div class="history-list">' + recent.map(w => buildHistoryRow(w)).join('') + '</div>';
}

function buildHistoryRow(w) {
  const d = new Date(w.date);
  const cf = catCfg[w.cat] || catCfg.Strength;
  const icon = cf.icon.replace('stroke="currentColor"', `stroke="${cf.color}"`);
  return `
    <div class="hi" style="border-left:3px solid ${cf.color}">
      <div class="hi-date">
        <div class="hi-date-day">${d.getDate()}</div>
        <div class="hi-date-mon">${d.toLocaleString('en', {month:'short'})}</div>
      </div>
      <div class="hi-icon" style="background:${cf.bg}">${icon}</div>
      <div class="hi-info">
        <div class="hi-name">${w.name}</div>
        <div class="hi-meta">${w.cat}${w.notes ? ' · ' + w.notes : ''}</div>
      </div>
      <div class="hi-stats">
        <div class="his"><strong>${w.duration}</strong>min</div>
        <div class="his"><strong>${w.cals}</strong>kcal</div>
        <div class="his"><strong>${w.exercises?.length || 0}</strong>exr</div>
      </div>
      <div class="hi-tag" style="background:${cf.bg};color:${cf.color}">${w.cat}</div>
    </div>`;
}

// ── QUICK TEMPLATES ─────────────────────────────────────────────────
function renderQuickTemplates() {
  const ts = [
    {name:'Push Day',   cat:'Strength',    dur:55, kcal:380},
    {name:'5K Run',     cat:'Cardio',      dur:30, kcal:280},
    {name:'HIIT Blast', cat:'HIIT',        dur:30, kcal:340},
    {name:'Leg Day',    cat:'Strength',    dur:65, kcal:450},
    {name:'Yoga Flow',  cat:'Flexibility', dur:40, kcal:150},
  ];
  const c = document.getElementById('quick-templates');
  c.innerHTML = ts.map(t => {
    const cf   = catCfg[t.cat] || catCfg.Strength;
    const icon = cf.icon
      .replace('stroke="currentColor"', `stroke="${cf.color}"`)
      .replace(/width="\d+" height="\d+"/, 'width="15" height="15"');
    return `
      <div onclick="loadTemplate(${JSON.stringify(t).replace(/"/g, '&quot;')})"
           style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;border:1px solid var(--border);cursor:pointer;transition:all .15s"
           onmouseenter="this.style.borderColor='var(--border2)'"
           onmouseleave="this.style.borderColor='var(--border)'">
        <div style="width:28px;height:28px;border-radius:8px;background:${cf.bg};display:flex;align-items:center;justify-content:center">${icon}</div>
        <div style="flex:1">
          <div style="font-size:13px;font-weight:600">${t.name}</div>
          <div style="font-size:11px;color:var(--text2)">${t.dur} min · ~${t.kcal} kcal</div>
        </div>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
      </div>`;
  }).join('');
}

function loadTemplate(t) {
  document.getElementById('wName').value = t.name;
  document.getElementById('wDur').value  = t.dur;
  document.getElementById('wCals').value = t.kcal;
  selectCatByName(t.cat);
  toast('📋 Loaded: ' + t.name);
}

function selectCat(el, cat) {
  selectedCat = cat;
  document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected');
}

function selectCatByName(cat) {
  selectedCat = cat;
  document.querySelectorAll('.cat-pill').forEach(p => {
    p.classList.toggle('selected', p.textContent.includes(cat));
  });
}

// ── EXERCISES ───────────────────────────────────────────────────────
const muscleMap = {
  bench:'Chest', squat:'Legs', deadlift:'Back', pull:'Back', push:'Chest',
  curl:'Biceps', press:'Shoulders', row:'Back', lunge:'Legs',
  plank:'Core',  dip:'Triceps', extension:'Quads'
};

function getMuscle(n) {
  const l = n.toLowerCase();
  for (const [k, v] of Object.entries(muscleMap)) if (l.includes(k)) return v;
  return 'General';
}

function addEx() {
  const name = document.getElementById('ex-name').value.trim();
  if (!name) return;
  exercises.push({
    name,
    sets:   +document.getElementById('ex-sets').value   || 3,
    reps:   +document.getElementById('ex-reps').value   || 10,
    weight: +document.getElementById('ex-weight').value || 0,
    effort: +document.getElementById('ex-effort').value || 2,
  });
  ['ex-name','ex-sets','ex-reps','ex-weight'].forEach(id => document.getElementById(id).value = '');
  renderExTable();
  updateSummary();
}

function renderExTable() {
  const tb = document.getElementById('ex-tbody');
  if (!exercises.length) {
    tb.innerHTML = '<tr><td colspan="6" class="empty-state">Add your first exercise below</td></tr>';
    return;
  }
  tb.innerHTML = exercises.map((ex, i) => `
    <tr>
      <td>
        <div style="font-weight:600">${ex.name}</div>
        <span class="ex-muscle-tag">${getMuscle(ex.name)}</span>
      </td>
      <td style="font-family:'Outfit',sans-serif;font-size:15px;font-weight:700">${ex.sets}</td>
      <td style="font-family:'Outfit',sans-serif;font-size:15px;font-weight:700">${ex.reps}</td>
      <td style="color:var(--text2)">${ex.weight > 0 ? ex.weight + 'kg' : 'BW'}</td>
      <td><div class="ex-diff-bar">${[1,2,3].map(d => `<div class="edb${d <= ex.effort ? ' on' : ''}"></div>`).join('')}</div></td>
      <td><button class="icon-btn" onclick="removeEx(${i})">×</button></td>
    </tr>`).join('');
}

function removeEx(i) { exercises.splice(i, 1); renderExTable(); updateSummary(); }

function updateSummary() {
  document.getElementById('sum-ex').textContent   = exercises.length;
  document.getElementById('sum-sets').textContent = exercises.reduce((a, e) => a + e.sets, 0);
  document.getElementById('sum-reps').textContent = exercises.reduce((a, e) => a + (e.sets * e.reps), 0);
  document.getElementById('sum-vol').textContent  = exercises.reduce((a, e) => a + (e.sets * e.reps * e.weight), 0).toLocaleString();
}

function clearLog() {
  exercises = [];
  ['wName','wDur','wCals','wNotes'].forEach(id => document.getElementById(id).value = '');
  renderExTable();
  updateSummary();
}

function saveWorkout() {
  const name     = document.getElementById('wName').value.trim() || 'Workout';
  const duration = +document.getElementById('wDur').value  || 45;
  const cals     = +document.getElementById('wCals').value || 300;
  const notes    = document.getElementById('wNotes').value.trim();
  const dateVal  = document.getElementById('wDate').value;
  workouts.push({
    id: Date.now(), name, cat: selectedCat, duration, cals, notes,
    date: dateVal ? new Date(dateVal).toISOString() : new Date().toISOString(),
    exercises: [...exercises]
  });
  save();
  clearLog();
  toast('🎉 Workout saved! Well done.');
  setTimeout(() => nav(document.querySelector('.sb-item'), 'dashboard'), 600);
}

// ── HISTORY ─────────────────────────────────────────────────────────
function renderHistory() {
  const list     = document.getElementById('hist-list');
  const sorted   = [...workouts].sort((a, b) => new Date(b.date) - new Date(a.date));
  const filtered = currentFilter === 'All' ? sorted : sorted.filter(w => w.cat === currentFilter);
  list.innerHTML = filtered.map(w => {
    const d  = new Date(w.date);
    const cf = catCfg[w.cat] || catCfg.Strength;
    const icon = cf.icon.replace('stroke="currentColor"', `stroke="${cf.color}"`);
    return `
      <div class="hi" style="border-left:3px solid ${cf.color}">
        <div class="hi-date">
          <div class="hi-date-day">${d.getDate()}</div>
          <div class="hi-date-mon">${d.toLocaleString('en', {month:'short'})}</div>
        </div>
        <div class="hi-icon" style="background:${cf.bg}">${icon}</div>
        <div class="hi-info">
          <div class="hi-name">${w.name}</div>
          <div class="hi-meta" style="color:${cf.color};font-weight:600">${w.cat}</div>
          <div class="hi-meta">${w.notes || ''}</div>
        </div>
        <div class="hi-stats">
          <div class="his"><strong>${w.duration}</strong>min</div>
          <div class="his"><strong>${w.cals}</strong>kcal</div>
          <div class="his"><strong>${w.exercises?.length || 0}</strong>exr</div>
        </div>
      </div>`;
  }).join('') || '<div class="empty-state">No workouts found.</div>';
}

function filterHistory(el, cat) {
  currentFilter = cat;
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  renderHistory();
}

// ── CALENDAR ────────────────────────────────────────────────────────
function changeMonth(dir) {
  calDate = new Date(calDate.getFullYear(), calDate.getMonth() + dir, 1);
  renderCalendar();
}

function renderCalendar() {
  const y = calDate.getFullYear(), m = calDate.getMonth();
  document.getElementById('cal-label').textContent = calDate.toLocaleString('en', {month:'long', year:'numeric'});
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();
  const ws = new Set(workouts.map(w => { const d = new Date(w.date); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; }));
  const grid = document.getElementById('cal-days');
  grid.innerHTML = '';
  for (let i = 0; i < firstDay; i++) {
    const p = new Date(y, m, -firstDay + i + 1);
    const d = document.createElement('div');
    d.className = 'cal-day other';
    d.textContent = p.getDate();
    grid.appendChild(d);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = document.createElement('div');
    d.className = 'cal-day';
    d.textContent = day;
    if (ws.has(`${y}-${m}-${day}`)) d.classList.add('worked');
    if (y === today.getFullYear() && m === today.getMonth() && day === today.getDate()) d.classList.add('today');
    grid.appendChild(d);
  }
}

function renderVolBars() {
  const c    = document.getElementById('vol-bars');
  const data = [8, 11, 6, 10, 14];
  const max  = Math.max(...data);
  c.innerHTML = data.map((v, i) =>
    `<div style="flex:1;background:var(--card2);border-radius:4px;height:100%;display:flex;align-items:flex-end">
       <div style="width:100%;height:${v / max * 100}%;background:${i === data.length - 1 ? 'var(--orange)' : 'var(--text3)'};border-radius:4px;opacity:${.4 + i * .12}"></div>
     </div>`
  ).join('');
}

// ── NUTRITION ───────────────────────────────────────────────────────
function animateMacros() {
  setTimeout(() => {
    [['m-protein','72%'], ['m-carbs','58%'], ['m-fat','45%'], ['m-fiber','56%']].forEach(([id, w]) => {
      const el = document.getElementById(id);
      if (el) el.style.width = w;
    });
  }, 200);
}

function renderWaterCups() {
  const c = document.getElementById('water-cups');
  if (!c) return;
  c.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const cup  = document.createElement('div');
    cup.className = 'water-cup' + (i < waterGlasses ? ' filled' : '');
    const fill = document.createElement('div');
    fill.className  = 'water-fill';
    fill.style.height = i < waterGlasses ? '80%' : '0%';
    cup.appendChild(fill);
    cup.onclick = () => { waterGlasses = i < waterGlasses ? i : i + 1; renderWaterCups(); updateWaterUI(); };
    c.appendChild(cup);
  }
  updateWaterUI();
}

function updateWaterUI() {
  const l   = (waterGlasses * .25).toFixed(1);
  const sub = document.getElementById('water-sub');
  if (sub) sub.textContent = `${l} L of 2.5 L goal`;
  const pr = document.getElementById('water-prog');
  if (pr) pr.style.width = Math.min(100, (waterGlasses / 10) * 100) + '%';
}

function addWater() {
  if (waterGlasses < 10) waterGlasses++;
  renderWaterCups();
  toast('💧 Hydration logged!');
}

// ── GOALS ────────────────────────────────────────────────────────────
function renderGoals() {
  const g = document.getElementById('goals-grid');
  if (!g) return;
  if (!goals.length) {
    g.innerHTML = '<div class="empty-state" style="grid-column:1/-1">No goals yet. Create your first one!</div>';
    return;
  }
  g.innerHTML = goals.map(gl => {
    const pct      = Math.min(100, Math.round(gl.current / gl.target * 100));
    const color    = goalColors[gl.cat] || 'var(--orange)';
    const iconSvg  = goalIcons[gl.cat] || goalIcons.Consistency;
    const icon     = iconSvg.replace('stroke="currentColor"', `stroke="${color}"`);
    const bgColor  = color.replace('var(--', 'rgba(').replace(')', ',0.12)');
    return `
      <div class="goal-card">
        <div class="gc-head">
          <div class="gc-icon" style="background:${bgColor}">${icon}</div>
          <div class="gc-pct" style="color:${color}">${pct}%</div>
        </div>
        <div class="gc-title">${gl.title}</div>
        <div class="gc-sub">${gl.cat}</div>
        <div class="gc-progress"><div class="gc-bar" style="width:${pct}%;background:${color}"></div></div>
        <div class="gc-footer"><span>${gl.current} ${gl.unit} done</span><strong>${gl.target} ${gl.unit} goal</strong></div>
      </div>`;
  }).join('');
}

// ── MODAL ────────────────────────────────────────────────────────────
function openGoalModal() { document.getElementById('modal-bg').classList.add('open'); }
function closeModal()    { document.getElementById('modal-bg').classList.remove('open'); }

function saveGoal() {
  const title  = document.getElementById('g-title').value.trim();
  const target = +document.getElementById('g-target').value;
  const unit   = document.getElementById('g-unit').value.trim() || 'units';
  const cat    = document.getElementById('g-cat').value;
  if (!title || !target) { toast('⚠️ Please fill in all fields.', true); return; }
  goals.push({ id: Date.now(), title, target, current: 0, unit, cat });
  save();
  closeModal();
  renderGoals();
  nav(document.querySelectorAll('.sb-item')[4], 'goals');
  toast('✅ Goal created!');
  ['g-title','g-target','g-unit'].forEach(id => document.getElementById(id).value = '');
}

document.getElementById('modal-bg').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// Close modal on Escape key
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ── TOAST ─────────────────────────────────────────────────────────────
function toast(msg, err = false) {
  const w = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  if (err) t.style.borderColor = 'var(--red)';
  t.innerHTML = `<span class="toast-icon">${msg.slice(0,2)}</span><span>${msg.slice(2).trim() || msg}</span>`;
  w.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

// ── LIVE STEPS ────────────────────────────────────────────────────────
setInterval(() => {
  const el = document.getElementById('steps-stat');
  if (el) {
    const v = parseInt(el.textContent.replace(/,/g, ''));
    el.textContent = (v + Math.floor(Math.random() * 4)).toLocaleString();
  }
}, 5000);

// ── KICK OFF ─────────────────────────────────────────────────────────
init();
