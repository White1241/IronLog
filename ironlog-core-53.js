/* IRONLOG CORE 5.3 — unified history normalization and analytics.
 * Additive compatibility layer: does not rewrite or delete legacy athlete data.
 */
(function (root) {
  'use strict';

  const VERSION = '5.3.0';
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o || {}, k);
  const num = (v, fallback = 0) => {
    if (v === '' || v === null || v === undefined) return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const nameOf = raw => Array.isArray(raw) ? raw[0] : raw?.name;
  const canonical = name => {
    const raw = String(name || '').trim();
    try { return typeof root.canonicalExerciseName === 'function' ? root.canonicalExerciseName(raw) : raw; }
    catch (_) { return raw; }
  };
  const keyOf = name => canonical(name).toLocaleLowerCase('ru');
  const hash = value => {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  };
  const exerciseId = name => `ex_${hash(keyOf(name))}`;
  const workoutDate = h => String(h?.date || '').slice(0, 10);
  const skipped = (h, name) => (h?.skippedExercises || []).some(x => keyOf(typeof x === 'string' ? x : x?.name) === keyOf(name));
  const detailFor = (h, name) => (h?.details || []).find(x => keyOf(x?.name) === keyOf(name));

  function normalizeSet(raw, historical = true) {
    const array = Array.isArray(raw);
    const source = array ? {} : (raw && typeof raw === 'object' ? raw : {});
    const weight = num(array ? raw[0] : source.weight, 0);
    const reps = num(array ? raw[1] : source.reps, 0);
    const done = array ? historical : (own(source, 'done') ? source.done !== false : historical);
    const warmup = !!source.warmup || String(source.type || '').toLowerCase() === 'warmup';
    return {
      ...source,
      weight,
      reps,
      done,
      warmup,
      type: source.type || (warmup ? 'warmup' : 'working'),
      rir: source.rir === '' || source.rir === undefined || source.rir === null ? null : num(source.rir, null),
      rpe: source.rpe === '' || source.rpe === undefined || source.rpe === null ? null : num(source.rpe, null)
    };
  }

  function setsForWorkoutExercise(workout, raw) {
    const name = nameOf(raw);
    if (!name || skipped(workout, name)) return [];
    const detail = detailFor(workout, name);
    const detailSets = Array.isArray(detail?.sets) && detail.sets.length ? detail.sets : null;
    let source;
    if (detailSets) source = detailSets;
    else if (Array.isArray(raw)) source = Array.isArray(raw[1]) ? raw[1] : [];
    else if (Array.isArray(raw?.sets)) source = raw.sets;
    else if (typeof root.allSets === 'function') source = root.allSets(raw);
    else source = [];
    return source.map(s => normalizeSet(s, true)).filter(s =>
      s.done && !s.warmup && s.type !== 'warmup' &&
      Number.isFinite(s.weight) && s.weight >= 0 &&
      Number.isFinite(s.reps) && s.reps > 0
    );
  }

  function homeExerciseMeta(name) {
    const items = root.IRONLOG_5?.homeExercises || [];
    return items.find(x => keyOf(x?.name) === keyOf(name)) || null;
  }
  function modeOf(workout) {
    const explicit = workout?.trainingMode || workout?.mode || (workout?.details || []).find(x => x?.trainingMode)?.trainingMode;
    if (explicit === 'home' || explicit === 'gym') return explicit;
    const names = (workout?.ex || []).map(nameOf);
    return names.some(name => homeExerciseMeta(name)) ? 'home' : 'gym';
  }

  function isActivity(workout, raw) {
    const detail = detailFor(workout, nameOf(raw));
    const category = detail?.category || raw?.category;
    return category === 'activity' || /лфк|офп|зарядка|разминка|мобилизац/i.test(String(nameOf(raw) || ''));
  }

  function rowsForWorkout(workout, options = {}) {
    const rows = [];
    const mode = modeOf(workout);
    const date = workoutDate(workout);
    (workout?.ex || []).forEach(raw => {
      const name = nameOf(raw);
      if (!name || (options.strengthOnly && isActivity(workout, raw))) return;
      const detail = detailFor(workout, name);
      const group = detail?.group || raw?.group || (typeof root.exGroup === 'function' ? root.exGroup(raw) : 'Другое');
      const equipment = detail?.equipment || detail?.equipmentSettings || raw?.equipment || null;
      setsForWorkoutExercise(workout, raw).forEach((set, index) => rows.push({
        workoutId: workout?.id || `${date}_${workout?.name || 'session'}`,
        date,
        mode,
        name: canonical(name),
        exerciseId: exerciseId(name),
        group,
        category: detail?.category || raw?.category || (isActivity(workout, raw) ? 'activity' : 'strength'),
        equipment,
        setIndex: index,
        weight: set.weight,
        reps: set.reps,
        rir: set.rir,
        rpe: set.rpe,
        note: set.note || set.comment || '',
        warmup: false,
        done: true,
        bodyweight: typeof root.isBodyweightExercise === 'function' ? root.isBodyweightExercise(name) : /подтягиван|брусья/i.test(name),
        perHand: !!homeExerciseMeta(name)?.perHand
      }));
    });
    return rows;
  }

  function historyRows(history = root.db?.history || [], filter = 'all', options = {}) {
    const out = [];
    (history || []).forEach(workout => {
      if (filter !== 'all' && modeOf(workout) !== filter) return;
      out.push(...rowsForWorkout(workout, options));
    });
    return out.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name, 'ru') || a.setIndex - b.setIndex);
  }

  function metrics(history = root.db?.history || [], filter = 'all') {
    const grouped = new Map();
    historyRows(history, filter, { strengthOnly: true }).forEach(row => {
      const key = `${row.mode}|${row.exerciseId}`;
      if (!grouped.has(key)) grouped.set(key, {
        id: row.exerciseId, name: row.name, mode: row.mode, setCount: 0,
        weightedSetCount: 0, weightSum: 0, repsSum: 0, volume: 0,
        maxWeight: 0, maxReps: 0, bestSet: null, bestSetVolume: 0,
        bestE1RM: null, dates: new Set(), sets: []
      });
      const m = grouped.get(key);
      const bodyMass = row.bodyweight ? num(root.currentValue?.('weight'), 0) : 0;
      const load = row.weight + bodyMass;
      const multiplier = row.perHand ? 2 : 1;
      const setVolume = load * row.reps * multiplier;
      m.setCount++;
      m.repsSum += row.reps;
      m.volume += setVolume;
      m.maxWeight = Math.max(m.maxWeight, row.weight);
      m.maxReps = Math.max(m.maxReps, row.reps);
      if (row.weight > 0) { m.weightSum += row.weight; m.weightedSetCount++; }
      if (setVolume > m.bestSetVolume) { m.bestSetVolume = setVolume; m.bestSet = row; }
      if (typeof root.ironlogIs1RMEligible === 'function' && root.ironlogIs1RMEligible(row.name) && row.weight > 0) {
        let estimate = null;
        try { estimate = root.ironlogEstimateSet?.(row); } catch (_) {}
        const e1rm = num(estimate?.e1rm, 0);
        if (e1rm > 0 && (!m.bestE1RM || e1rm > m.bestE1RM)) m.bestE1RM = e1rm;
      }
      m.dates.add(row.date);
      m.sets.push(row);
    });
    return [...grouped.values()].map(m => ({
      ...m,
      averageWeight: m.weightedSetCount ? m.weightSum / m.weightedSetCount : null,
      averageReps: m.setCount ? m.repsSum / m.setCount : null,
      sessionCount: m.dates.size,
      dates: [...m.dates].sort()
    }));
  }

  function workoutVolume(workout) {
    return rowsForWorkout(workout, { strengthOnly: true }).reduce((sum, row) => {
      const bodyMass = row.bodyweight ? num(root.currentValue?.('weight'), 0) : 0;
      return sum + (row.weight + bodyMass) * row.reps * (row.perHand ? 2 : 1);
    }, 0);
  }

  function averageWeightPoints(name, history = root.db?.history || [], months = 6, filter = 'all') {
    const target = keyOf(name);
    const rows = historyRows(history, filter, { strengthOnly: true }).filter(x => keyOf(x.name) === target && x.weight > 0);
    const now = new Date(`${typeof root.localISO === 'function' ? root.localISO() : new Date().toISOString().slice(0, 10)}T12:00:00`);
    const start = months === 1 ? new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()) : new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
    const selected = rows.filter(x => { const d = new Date(`${x.date}T12:00:00`); return d >= start && d <= now; });
    if (months === 1) {
      const byDay = new Map();
      selected.forEach(x => { const a = byDay.get(x.date) || { date: x.date, sum: 0, count: 0 }; a.sum += x.weight; a.count++; byDay.set(x.date, a); });
      return [...byDay.values()].sort((a,b)=>a.date.localeCompare(b.date)).map(x=>({key:x.date,label:typeof root.fmtDate==='function'?root.fmtDate(x.date):x.date,value:x.sum/x.count,count:x.count}));
    }
    const byMonth = new Map();
    selected.forEach(x => { const month = x.date.slice(0, 7); const a = byMonth.get(month) || { month, sum: 0, count: 0 }; a.sum += x.weight; a.count++; byMonth.set(month, a); });
    const result = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1), key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      const a = byMonth.get(key);
      result.push({ key, label: d.toLocaleDateString('ru-RU',{month:'short',year:months>6?'2-digit':undefined}), value: a ? a.sum / a.count : null, count: a?.count || 0 });
    }
    return result;
  }

  function completedSets(workout, raw) { return setsForWorkoutExercise(workout, raw); }

  function selfTest() {
    const fake = { date: '2026-01-01', ex: [
      ['Bench Press', [[50, 10], [60, 8], [70, 5], [90, 2], [40, 8]]]
    ], details: [{ name: 'Bench Press', sets: [{weight:50,reps:10,done:true},{weight:60,reps:8,done:true},{weight:70,reps:5,done:true},{weight:90,reps:2,done:false},{weight:40,reps:8,warmup:true,done:true}] }] };
    const sets = completedSets(fake, fake.ex[0]);
    const all = rowsForWorkout(fake);
    const avg = all.length ? all.reduce((s,x)=>s+x.weight,0)/all.length : 0;
    return [
      { name: 'Legacy array sets are retained', pass: sets.length === 3 },
      { name: 'Explicitly incomplete set is excluded', pass: !sets.some(x=>x.weight===90) },
      { name: 'Warm-up set is excluded', pass: !sets.some(x=>x.weight===40) },
      { name: 'Average weight is set-weighted', pass: Math.abs(avg - 60) < 0.001 },
      { name: 'Stable exercise ID is deterministic', pass: exerciseId('Bench Press') === exerciseId('Bench Press') }
    ];
  }

  root.IRONLOG_CORE_53 = { version: VERSION, normalizeSet, completedSets, rowsForWorkout, historyRows, metrics, workoutVolume, averageWeightPoints, exerciseId, selfTest };

  // Compatibility adapters: legacy UI and reports now read the same normalized completed-set source.
  root.ironlog5CompletedHistorySets = completedSets;
  root.validSets = function (workout) {
    return rowsForWorkout(workout).map(row => ({ weight: row.weight, reps: row.reps, done: true, rir: row.rir, rpe: row.rpe, name: row.name, group: row.group, date: row.date }));
  };
  root.exerciseMetrics = function (name) {
    const target = keyOf(name), rows = historyRows(root.db?.history || [], 'all', { strengthOnly: true }).filter(x => keyOf(x.name) === target && x.weight > 0);
    return rows.filter(x => typeof root.ironlogIs1RMEligible !== 'function' || root.ironlogIs1RMEligible(x.name)).map(x => {
      const estimate = typeof root.ironlogEstimateSet === 'function' ? root.ironlogEstimateSet(x) : null;
      const effective = estimate?.effectiveReps ?? (x.reps + (x.rir || (x.rpe ? Math.max(0, 10-x.rpe) : 0)));
      const e1rm = typeof root.ironlogEstimateSet === 'function' ? estimate?.e1rm : (typeof root.estimated1RM === 'function' ? root.estimated1RM(x.weight, x.reps, x.rir || 0, x.rpe || 0) : null);
      return { date: x.date, weight: x.weight, reps: x.reps, e1rm, confidence: estimate?.confidence || (effective <= 10 ? 'Обычная оценка' : 'Низкая точность') };
    }).filter(x => x.e1rm > 0).sort((a,b)=>a.date.localeCompare(b.date));
  };
  root.volume = function (exercises) {
    const workout = { date: typeof root.localISO === 'function' ? root.localISO() : '', trainingMode: root.db?.active?.trainingMode || root.db?.profile?.trainingMode || 'gym', ex: exercises || [] };
    return workoutVolume(workout);
  };
  root.volumeForPeriod = function (days) {
    const now = new Date(`${typeof root.localISO === 'function' ? root.localISO() : new Date().toISOString().slice(0,10)}T12:00:00`);
    return (root.db?.history || []).filter(h => { const age = (now - new Date(`${workoutDate(h)}T12:00:00`))/86400000; return age >= 0 && age <= days; }).reduce((sum,h)=>sum+workoutVolume(h),0);
  };
  root.ironlog5WorkoutSetCount = function (workout) { return rowsForWorkout(workout, { strengthOnly: true }).length; };
  root.ironlog5WorkoutVolume = workoutVolume;
  root.ironlog5AverageWeightPoints = function (name, months, filter = 'all') { return averageWeightPoints(name, root.db?.history || [], months, filter); };
  root.ironlogExerciseHistory = function (name) {
    const target = keyOf(name);
    return historyRows(root.db?.history || [], 'all', { strengthOnly: true })
      .filter(row => keyOf(row.name) === target)
      .map(row => ({ ...row, exercise: row.name, workoutId: row.workoutId, est: root.ironlogEstimateSet?.(row) || null }));
  };
  root.personalRecords = function () {
    const result = {};
    historyRows(root.db?.history || [], 'all', { strengthOnly: true }).forEach(row => {
      const item = result[row.name] ||= { maxWeight: 0, maxWeightSet: null, maxReps: 0, maxRepsSet: null, bestSetVolume: 0, bestSet: null, repsByLoad: {} };
      const set = { ...row, exercise: row.name };
      if (row.weight > item.maxWeight || (row.weight === item.maxWeight && (!item.maxWeightSet || row.reps > item.maxWeightSet.reps))) { item.maxWeight = row.weight; item.maxWeightSet = set; }
      if (row.reps > item.maxReps || (row.reps === item.maxReps && (!item.maxRepsSet || row.weight > item.maxRepsSet.weight))) { item.maxReps = row.reps; item.maxRepsSet = set; }
      const loadKey = String(Math.round(row.weight * 2) / 2);
      if (!item.repsByLoad[loadKey] || row.reps > item.repsByLoad[loadKey].reps) item.repsByLoad[loadKey] = set;
      const v = row.weight * row.reps;
      if (v > item.bestSetVolume) { item.bestSetVolume = v; item.bestSet = set; }
    });
    return result;
  };
  root.lastGroupLoads = function () {
    const out = {};
    (root.MUSCLES || ['Грудь','Спина','Плечи','Бицепс','Трицепс','Руки','Ноги','Ягодицы','Икры','Пресс','Другое']).forEach(group => out[group] = { sets: 0, last: null, seven: 0, thirty: 0 });
    const today = new Date(`${typeof root.localISO === 'function' ? root.localISO() : new Date().toISOString().slice(0,10)}T12:00:00`);
    historyRows(root.db?.history || [], 'all', { strengthOnly: true }).forEach(row => {
      const group = row.group || 'Другое', age = (today - new Date(`${row.date}T12:00:00`)) / 86400000;
      out[group] ||= { sets: 0, last: null, seven: 0, thirty: 0 };
      out[group].sets++;
      if (!out[group].last || row.date > out[group].last) out[group].last = row.date;
      if (age >= 0 && age <= 7) out[group].seven++;
      if (age >= 0 && age <= 30) out[group].thirty++;
    });
    return out;
  };

  root.ironlog5RecordsForHistory = function (history) {
    const result = {};
    historyRows(history || [], 'all', { strengthOnly: true }).forEach(row => {
      const item = result[row.name] ||= { maxWeight: 0, maxReps: 0, bestVolume: 0, e1rm: null, workingSets: 0 };
      item.workingSets++;
      item.maxWeight = Math.max(item.maxWeight, row.weight);
      item.maxReps = Math.max(item.maxReps, row.reps);
      item.bestVolume = Math.max(item.bestVolume, row.weight * row.reps);
      if (typeof root.ironlogIs1RMEligible === 'function' && root.ironlogIs1RMEligible(row.name) && row.weight > 0) {
        const estimate = root.ironlogEstimateSet?.(row);
        if (estimate?.e1rm && (!item.e1rm || estimate.e1rm > item.e1rm)) item.e1rm = estimate.e1rm;
      }
    });
    return result;
  };

})(window);
