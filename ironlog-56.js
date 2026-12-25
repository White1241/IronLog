(function(){
'use strict';
const esc56 = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const activity56 = (raw, detail, name) => (detail?.category || raw?.category) === 'activity' || /лфк|офп|зарядка|разминка|мобилизац/i.test(String(name || ''));
function completedWorkSets56(raw, detail, name) {
  if (activity56(raw, detail, name)) return [];
  let source = detail?.sets?.length ? detail.sets : (Array.isArray(raw) ? (raw[1] || []).map(s => Array.isArray(s) ? {weight:s[0],reps:s[1],done:true} : s) : (raw?.sets || []));
  return source.filter(set => Number(set.reps ?? set[1]) > 0 && set.done !== false && !set.warmup && set.type !== 'warmup');
}
function mode56(h) {
  const saved = h.trainingMode || h.mode || h.profile?.trainingMode;
  if (saved === 'home' || saved === 'gym') return saved;
  const homeNames = new Set((window.IRONLOG_5.homeExercises || []).map(x => String(x.name || x.title || '').toLowerCase()));
  return (h.ex || []).some(raw => homeNames.has(String(exName(raw)).toLowerCase())) ? 'home' : 'gym';
}
function include56(h, filter) { return !filter || filter === 'all' || mode56(h) === filter; }
function recordsForHistory56(history) {
  const out = {};
  (history || []).forEach(h => (h.ex || []).forEach(raw => {
    const name = exName(raw);
    const detail = (h.details || []).find(x => canonicalExerciseName(x.name || '').toLowerCase() === canonicalExerciseName(name).toLowerCase());
    const sets = completedWorkSets56(raw, detail, name);
    if (!sets.length) return;
    out[name] ||= {maxWeightSet:null,maxRepsSet:null,bestE1RM:null};
    const row = out[name];
    sets.forEach(set => {
      const weight = Number(set.weight ?? set[0]) || 0, reps = Number(set.reps ?? set[1]) || 0;
      const item = {weight,reps,date:workoutDate(h),rir:set.rir,rpe:set.rpe};
      if (weight > 0 && (!row.maxWeightSet || weight > row.maxWeightSet.weight || (weight === row.maxWeightSet.weight && reps > row.maxWeightSet.reps))) row.maxWeightSet = item;
      if (!row.maxRepsSet || reps > row.maxRepsSet.reps || (reps === row.maxRepsSet.reps && weight > row.maxRepsSet.weight)) row.maxRepsSet = item;
      if (ironlogIs1RMEligible(name)) {
        const estimate = ironlogEstimateSet(set);
        if (estimate?.e1rm && (!row.bestE1RM || estimate.e1rm > row.bestE1RM.value)) row.bestE1RM = {...item,value:estimate.e1rm,confidence:estimate.confidence};
      }
    });
  }));
  return out;
}
function recordsMarkup56(filter) {
  const history = (db.history || []).filter(h => include56(h, filter || 'all'));
  const rows = Object.entries(recordsForHistory56(history)).sort((a,b) => (b[1].bestE1RM?.value || b[1].maxWeightSet?.weight || 0) - (a[1].bestE1RM?.value || a[1].maxWeightSet?.weight || 0));
  if (!rows.length) return '<div class="small muted">Нет подтверждённых рабочих подходов для рекордов.</div>';
  return rows.map(([name,r]) => {
    const parts = [];
    if (r.bestE1RM) parts.push('<div class="small">Расчётный 1ПМ: <b>' + r.bestE1RM.value.toFixed(1) + ' кг</b> · по подходу ' + r.bestE1RM.weight + ' × ' + r.bestE1RM.reps + ' · ' + fmtDate(r.bestE1RM.date) + ' · ' + esc56(r.bestE1RM.confidence) + '</div>');
    if (r.maxWeightSet) parts.push('<div class="small">Максимальный рабочий вес: <b>' + r.maxWeightSet.weight + ' кг × ' + r.maxWeightSet.reps + '</b> · ' + fmtDate(r.maxWeightSet.date) + '</div>');
    if (r.maxRepsSet) parts.push('<div class="small">Лучший результат по повторениям: <b>' + r.maxRepsSet.weight + ' кг × ' + r.maxRepsSet.reps + '</b> · ' + fmtDate(r.maxRepsSet.date) + '</div>');
    return '<div class="listitem"><b>' + esc56(name) + '</b>' + parts.join('') + '</div>';
  }).join('');
}
const _stats56 = stats;
stats = function() {
  const template = document.createElement('template');
  template.innerHTML = _stats56();
  Array.from(template.content.querySelectorAll('details')).forEach(node => {
    const heading = node.querySelector('summary')?.textContent?.trim() || '';
    if (heading.includes('Сравнение равных периодов') || heading.includes('Мышечная нагрузка')) node.remove();
    else if (heading.includes('Личные рекорды')) {
      const summary = node.querySelector('summary');
      node.innerHTML = '';
      if (summary) { summary.textContent = 'Личные рекорды'; node.appendChild(summary); }
      node.insertAdjacentHTML('beforeend', recordsMarkup56(db.profile?.statsMode || 'all'));
    }
  });
  return template.innerHTML;
};
function muscleBalanceReport56(history) {
  const map = {};
  (history || []).forEach(h => (h.ex || []).forEach(raw => {
    const name = exName(raw);
    const detail = (h.details || []).find(x => canonicalExerciseName(x.name || '').toLowerCase() === canonicalExerciseName(name).toLowerCase());
    const sets = completedWorkSets56(raw, detail, name);
    if (!sets.length) return;
    const metadata = window.IRONLOG_5.canonicalMuscles(name, detail?.group || exGroup(raw)) || [];
    metadata.forEach(item => {
      const muscle = item.muscle || item.name || item.group || 'Другое', group = item.group || 'Другое';
      const role = item.role === 'direct' ? 'direct' : 'indirect', key = group + '|' + muscle;
      map[key] ||= {group,muscle,direct:0,indirect:0,lastDirect:null,directExercises:{},indirectExercises:{}};
      const row = map[key]; row[role] += sets.length;
      const source = role === 'direct' ? row.directExercises : row.indirectExercises;
      const equipment = detail?.equipment || detail?.equipmentSettings || raw?.equipment || raw?.equipmentSettings || '';
      const sourceKey = name + '|' + (equipment ? JSON.stringify(equipment) : '');
      source[sourceKey] ||= {name,sets:0,equipment}; source[sourceKey].sets += sets.length;
      if (role === 'direct' && (!row.lastDirect || workoutDate(h) > row.lastDirect)) row.lastDirect = workoutDate(h);
    });
  }));
  return Object.values(map).sort((a,b) => a.group.localeCompare(b.group,'ru') || a.muscle.localeCompare(b.muscle,'ru')).map(row => ({...row,directExercises:Object.values(row.directExercises).sort((a,b)=>b.sets-a.sets),indirectExercises:Object.values(row.indirectExercises).sort((a,b)=>b.sets-a.sets)}));
}
function muscleBalanceText56(rows, period) {
  const lines = ['КОНТРОЛЬ МЫШЕЧНОГО БАЛАНСА', 'Период: ' + (period === 'all' ? 'всё время' : period + ' дней'), 'Учитываются только завершённые рабочие подходы; разминка, пропуски и ЛФК/ОФП исключены.'];
  if (!rows.length) return lines.concat(['За выбранный период завершённых рабочих подходов не найдено.']).join('\n');
  rows.forEach(row => {
    lines.push('', row.group + ' / ' + row.muscle + ': ' + row.direct + ' прямых, ' + row.indirect + ' косвенных подходов.');
    if (row.lastDirect) lines.push('Последняя прямая нагрузка: ' + fmtDate(row.lastDirect) + '.');
    if (row.directExercises.length) { lines.push('Тренажёры / упражнения с прямой нагрузкой:'); row.directExercises.forEach(x => lines.push('- ' + x.name + ' — ' + x.sets + ' рабочих подходов' + (x.equipment ? '; оборудование: ' + JSON.stringify(x.equipment) : '') + '.')); }
    if (row.indirectExercises.length) { lines.push('Упражнения с косвенной нагрузкой:'); row.indirectExercises.forEach(x => lines.push('- ' + x.name + ' — ' + x.sets + ' рабочих подходов' + (x.equipment ? '; оборудование: ' + JSON.stringify(x.equipment) : '') + '.')); }
  });
  lines.push('', 'Названия тренажёров/упражнений берутся из сохранённой записи. Модель или марка тренажёра не додумывается, если она не была указана.');
  return lines.join('\n');
}
const reportDataBase56 = window.IRONLOG_5.reportData, reportTextBase56 = window.IRONLOG_5.reportText;
function reportData56(type, period) {
  const data = reportDataBase56(type, period);
  data.muscleBalance = muscleBalanceReport56(data.history || []);
  return data;
}
function reportText56(data) {
  let text = reportTextBase56(data);
  text = text.replace(/СИЛОВЫЕ ПОКАЗАТЕЛИ[\s\S]*?(?=\n\n|$)/, '').replace(/МЫШЕЧНАЯ НАГРУЗКА[\s\S]*?(?=\n\n|$)/, '');
  const type = data.reportType, blocks = [];
  if (['strength','full','ai'].includes(type)) {
    const entries = Object.entries(recordsForHistory56(data.history || []));
    const lines = ['СИЛОВЫЕ РЕКОРДЫ — ТОЛЬКО ПОДТВЕРЖДЁННЫЕ ПОДХОДЫ'];
    if (!entries.length) lines.push('Нет подтверждённых рабочих подходов.');
    entries.forEach(([name,r]) => {
      lines.push(name + ':');
      if (r.bestE1RM) lines.push('- Расчётный 1ПМ: ' + r.bestE1RM.value.toFixed(1) + ' кг по подходу ' + r.bestE1RM.weight + ' × ' + r.bestE1RM.reps + ' (' + fmtDate(r.bestE1RM.date) + '; ' + r.bestE1RM.confidence + ').');
      if (r.maxWeightSet) lines.push('- Максимальный рабочий вес: ' + r.maxWeightSet.weight + ' кг × ' + r.maxWeightSet.reps + ' (' + fmtDate(r.maxWeightSet.date) + ').');
      if (r.maxRepsSet) lines.push('- Лучший подход по повторениям: ' + r.maxRepsSet.weight + ' кг × ' + r.maxRepsSet.reps + ' (' + fmtDate(r.maxRepsSet.date) + ').');
    });
    blocks.push(lines.join('\n'));
  }
  if (['muscles','stats','full','ai'].includes(type)) blocks.push(muscleBalanceText56(data.muscleBalance || muscleBalanceReport56(data.history || []), data.period));
  if (blocks.length) {
    const marker = '\nТРЕНИРОВКИ';
    if (text.includes(marker)) text = text.replace(marker, '\n\n' + blocks.join('\n\n') + marker);
    else text = text.trim() + '\n\n' + blocks.join('\n\n');
  }
  return text.replace(/\n{3,}/g, '\n\n').trim();
}
const profileBase56 = profile;
profile = function() { return '<div id="profile56Root">' + profileBase56() + '</div>'; };
function organizeProfile56() {
  const root = document.getElementById('profile56Root');
  if (!root || root.dataset.organized === '1') return;
  root.dataset.organized = '1';
  const athlete = document.createElement('div'); athlete.className = 'profile-pane'; athlete.id = 'profile56Athlete';
  const settings = document.createElement('div'); settings.className = 'profile-pane'; settings.id = 'profile56Settings'; settings.hidden = true;
  let section = 'athlete';
  const settingHeadings = ['отчёты','звук таймера','данные и резервная копия','резервная копия и перенос данных','идеи и пожелания','настройки приложения','заметки по приложению'];
  Array.from(root.children).forEach(node => {
    if (node.classList?.contains('section')) {
      const heading = node.textContent.trim().toLowerCase();
      if (settingHeadings.some(x => heading.includes(x))) section = 'settings';
      if (heading.includes('состав тела') || heading.includes('сохранённые планы') || heading.includes('цели атлета') || heading.includes('атлеты и профили')) section = 'athlete';
    }
    if (node.classList?.contains('hint') && node.textContent.includes('Бытовые весы')) section = 'athlete';
    (section === 'settings' ? settings : athlete).appendChild(node);
  });
  const tabs = document.createElement('div'); tabs.className = 'profile56-tabs';
  tabs.innerHTML = '<button type="button" data-profile56-tab="athlete">Профиль атлета</button><button type="button" class="secondary" data-profile56-tab="settings">Настройки и заметки</button>';
  root.insertBefore(tabs, root.firstChild); root.appendChild(athlete); root.appendChild(settings);
  const activate = key => { athlete.hidden = key !== 'athlete'; settings.hidden = key !== 'settings'; tabs.querySelectorAll('button').forEach(button => button.classList.toggle('secondary', button.dataset.profile56Tab !== key)); };
  tabs.querySelectorAll('[data-profile56-tab]').forEach(button => button.addEventListener('click', () => activate(button.dataset.profile56Tab)));
  activate('athlete');
}
const bindBase56 = bind;
bind = function() { bindBase56(); organizeProfile56(); };
window.IRONLOG_56 = {version:window.IRONLOG_VERSION||'5.7.0',recordsForHistory:recordsForHistory56,muscleBalanceReport:muscleBalanceReport56,muscleBalanceText:muscleBalanceText56,reportData:reportData56,reportText:reportText56,organizeProfile:organizeProfile56};
})();