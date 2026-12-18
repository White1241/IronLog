const $ = s => document.querySelector(s);
const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const fmtDate = d => new Date(d + 'T12:00:00').toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' });
const safe = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const defaults = [
  { name: 'Жим штанги лёжа', sets: [[60, 10], [70, 10], [80, 8], [85, 8]], rest: 150, group: 'Грудь', note: 'Ноги на краю скамьи или степе, без моста. Пауза 1 сек на груди.' },
  { name: 'Chest Press', sets: [[65, 12], [70, 10], [70, 10]], rest: 120, group: 'Грудь', note: 'Поясница и лопатки прижаты к спинке.' },
  { name: 'Pec Deck', sets: [[25, 12], [25, 10], [25, 10]], rest: 75, group: 'Грудь', note: 'Сводить плечевые кости, в пике задержка 1 сек.' },
  { name: 'Shoulder Press', sets: [[35, 12], [40, 10], [40, 8]], rest: 120, group: 'Плечи', note: 'Без прогиба в пояснице.' },
  { name: 'Reverse Fly', sets: [[15, 12], [15, 12], [20, 10]], rest: 75, group: 'Плечи', note: 'Сиденье — позиция 5.' },
  { name: 'Верхняя тяга к груди (Pulldown)', sets: [[50, 12], [60, 10], [70, 9]], rest: 120, group: 'Спина', note: 'Корпус вертикально, не отклоняться назад.' },
  { name: 'Hammer Low Row', sets: [[35, 12], [50, 10], [55, 10]], rest: 120, group: 'Спина', note: 'Грудь прижата к подушке, низ спины расслаблен.' },
  { name: 'Подтягивания широким хватом', sets: [[0, 8], [0, 8]], rest: 120, group: 'Спина', note: 'Собственный вес, запас 2 повтора.' },
  { name: 'Сгибание рук на скамье Скотта', sets: [[20, 10], [20, 10], [20, 10]], rest: 75, group: 'Бицепс', note: 'Вес указан как блины на EZ-гриф (EZ + 20 кг).' },
  { name: 'Поочередное сгибание с гантелями сидя', sets: [[10, 10], [10, 10]], rest: 75, group: 'Бицепс', note: 'Начинать строго с левой руки для выравнивания.' },
  { name: 'Трицепс из-за головы в кроссовере', sets: [[15, 12], [17.5, 10], [17.5, 10]], rest: 75, group: 'Трицепс', note: 'Высота каретки — позиция 22. Пресс в тонусе.' },
  { name: 'Leg Curl', sets: [[30, 12], [35, 10]], rest: 90, group: 'Ноги', note: 'Пресет 3/1, давить ахиллом, таз намертво прижат.' },
  { name: 'Leg Press', sets: [[50, 10], [60, 10]], rest: 120, group: 'Ноги', note: 'Контролировать таз, не допускать подкручивания крестца.' },
  { name: 'Гиперэкстензия без веса (ЛФК)', sets: [[0, 12], [0, 12]], rest: 60, group: 'ЛФК', note: 'Строго до прямой линии с ногами. При боли — заменить на позу ребёнка.' }
];

const defaultPlans = [
  { id: 'push', name: 'Грудь + плечи + руки', focus: 'Жимовой акцент', items: ['Жим штанги лёжа', 'Chest Press', 'Pec Deck', 'Shoulder Press', 'Сгибание рук на скамье Скотта', 'Трицепс из-за головы в кроссовере'] },
  { id: 'pull', name: 'Спина + руки', focus: 'Тяговый акцент', items: ['Верхняя тяга к груди (Pulldown)', 'Hammer Low Row', 'Reverse Fly', 'Сгибание рук на скамье Скотта', 'Трицепс из-за головы в кроссовере'] },
  { id: 'mixed', name: 'Смешанная (1 раз в неделю)', focus: 'Спина + грудь + руки', items: ['Верхняя тяга к груди (Pulldown)', 'Hammer Low Row', 'Chest Press', 'Reverse Fly', 'Сгибание рук на скамье Скотта', 'Трицепс из-за головы в кроссовере'] }
];

const seed = [
  { date: '2026-11-04', name: 'Грудь — жимовой акцент', back: 'Норм', ex: [['Жим штанги лёжа', [[60, 12], [70, 10], [80, 8], [85, 6], [90, 7]]], ['Chest Press', [[75, 8], [70, 10], [70, 9]]], ['Pec Deck', [[30, 8], [25, 12], [30, 7]]], ['Shoulder Press', [[35, 12], [45, 7], [35, 8]]], ['Трицепс из-за головы в кроссовере', [[20, 10], [20, 8], [17.5, 7]]]] },
  { date: '2026-11-17', name: 'Грудь', back: 'Норм', ex: [['Жим штанги лёжа', [[60, 12], [70, 10], [80, 8], [85, 6], [90, 6], [70, 10]]], ['Chest Press', [[70, 9], [75, 10], [70, 10]]], ['Pec Deck', [[30, 7], [25, 10], [25, 12]]], ['Hammer Low Row', [[35, 12], [50, 10]]], ['Shoulder Press', [[35, 12], [40, 10]]]] },
  { date: '2026-11-21', name: 'Тяговая', back: 'Норм', ex: [['Верхняя тяга к груди (Pulldown)', [[55, 10], [60, 10], [70, 10], [50, 10]]], ['Hammer Low Row', [[35, 12], [50, 10], [55, 10]]], ['Жим штанги лёжа', [[75, 8], [75, 8], [75, 8], [75, 8], [75, 8]]], ['Reverse Fly', [[20, 10], [20, 10], [20, 8]]], ['Сгибание рук на скамье Скотта', [[22.5, 12], [27.5, 7], [22.5, 9]]], ['Трицепс из-за головы в кроссовере', [[17.5, 11], [20, 10], [22.5, 10]]]] },
  { date: '2026-11-28', name: 'Грудь', back: 'Норм', ex: [['Жим штанги лёжа', [[60, 10], [80, 10], [80, 10], [90, 7]]], ['Chest Press', [[70, 10], [75, 10], [70, 10]]], ['Pec Deck', [[30, 9], [25, 10], [25, 14]]], ['Hammer Low Row', [[40, 12], [50, 12], [55, 10]]], ['Shoulder Press', [[35, 12], [40, 9]]], ['Трицепс из-за головы в кроссовере', [[20, 10], [17.5, 11], [17.5, 10]]]] },
  { date: '2026-12-05', name: 'Щадящий жим и руки', back: 'Обострение', ex: [['Жим штанги лёжа', [[60, 10], [70, 10], [80, 10]]], ['Chest Press', [[65, 10], [70, 10], [75, 10]]], ['Shoulder Press', [[35, 12], [35, 10], [35, 10]]], ['Pec Deck', [[25, 13], [25, 12], [25, 10]]], ['Reverse Fly', [[15, 13], [15, 13], [15, 12]]], ['Сгибание рук на скамье Скотта', [[20, 10], [20, 12]]], ['Трицепс из-за головы в кроссовере', [[15, 15], [20, 10], [17.5, 10]]]] },
  { date: '2026-12-09', name: 'Спина + поддержка груди', back: 'Дискомфорт', ex: [['Верхняя тяга к груди (Pulldown)', [[50, 12], [60, 10], [70, 9]]], ['Hammer Low Row', [[35, 12], [50, 10], [55, 10], [50, 10]]], ['Chest Press', [[65, 10], [70, 10], [75, 7], [65, 9]]], ['Reverse Fly', [[15, 12], [15, 12], [20, 8], [15, 12]]], ['Трицепс из-за головы в кроссовере', [[15, 12], [17.5, 11], [17.5, 10]]], ['Leg Curl', [[30, 12]]], ['Leg Press', [[60, 10], [60, 10]]]] },
  { date: '2026-12-16', name: 'Грудь + плечи + спина', back: 'Норм', ex: [['Жим штанги лёжа', [[60, 10], [70, 10], [80, 8], [85, 8]]], ['Chest Press', [[65, 12], [70, 6], [60, 7]]], ['Pec Deck', [[25, 7], [25, 9], [25, 9]]], ['Shoulder Press', [[35, 12], [40, 10], [40, 8]]], ['Reverse Fly', [[15, 12], [15, 12], [20, 9]]], ['Верхняя тяга к груди (Pulldown)', [[50, 12], [60, 10], [65, 10]]]] }
];

let rawDb = JSON.parse(localStorage.getItem('ironlog_db') || 'null');
let db = rawDb || {
  history: seed,
  profile: { weight: 71.5, height: 175, waist: 80, chest: 101, armR: 37, armL: 36, shoulders: 121 },
  measurements: [],
  custom: [],
  plans: defaultPlans,
  active: null
};
if (!db.plans) db.plans = defaultPlans;
if (!db.custom) db.custom = [];

let tab = 'home', timer = null, remaining = 0, timerOn = false;

function save() { localStorage.setItem('ironlog_db', JSON.stringify(db)); }
function allExercises() { return [...defaults, ...db.custom]; }
function exByName(n) {
  const low = n.toLowerCase().trim();
  return allExercises().find(x => x.name.toLowerCase() === low || x.name.toLowerCase().includes(low) || low.includes(x.name.toLowerCase()))
    || { name: n.trim(), sets: [[0, 10], [0, 10], [0, 10]], rest: 90, group: 'Другое', note: '' };
}

function getLastSets(name) {
  const low = name.toLowerCase().trim();
  for (let i = db.history.length - 1; i >= 0; i--) {
    const found = db.history[i].ex.find(x => x[0].toLowerCase() === low || x[0].toLowerCase().includes(low));
    if (found && found[1].length) return { date: db.history[i].date, sets: found[1] };
  }
  return null;
}

function ensureExerciseInCatalog(name, sets, note = '', group = 'Свои') {
  const clean = name.trim();
  if (!clean) return;
  const exists = allExercises().some(x => x.name.toLowerCase() === clean.toLowerCase());
  if (!exists) {
    db.custom.push({
      name: clean,
      sets: sets && sets.length ? sets.map(s => [s.weight || 0, s.reps || 10]) : [[0, 10], [0, 10], [0, 10]],
      rest: 90,
      group,
      note
    });
  }
}

// --- ПАРСЕР ТРЕНИРОВКИ ОТ ИИ ---
function parseAIWorkout(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  let title = 'Тренировка по плану ИИ';
  const exercises = [];
  let current = null;

  for (const line of lines) {
    if (/^тренировка/i.test(line)) {
      title = line.replace(/^тренировка[^—–-]*[—–-]\s*/i, '').trim() || line;
      continue;
    }
    if (/^фокус:/i.test(line)) {
      title = line.replace(/^фокус:\s*/i, '').trim();
      continue;
    }
    if (/^(разминка|заминка|правила|нюанс)/i.test(line)) continue;

    // Заголовок упражнения: "1. Жим штанги лежа (ноги на скамье)"
    const exMatch = line.match(/^\d+[\.\)]\s*(.+)$/);
    if (exMatch) {
      if (current) exercises.push(current);
      let rawName = exMatch[1].replace(/\*\*/g, '').trim();
      let note = '';
      const paren = rawName.match(/\(([^)]+)\)/);
      if (paren) {
        note = paren[1];
        rawName = rawName.replace(/\([^)]+\)/g, '').trim();
      }
      const catalog = exByName(rawName);
      current = {
        name: catalog.sets[0][0] > 0 || allExercises().some(a => a.name.toLowerCase() === rawName.toLowerCase()) ? catalog.name : rawName,
        rest: catalog.rest || 90,
        group: catalog.group || 'Из плана ИИ',
        note: note || catalog.note || '',
        sets: []
      };
      continue;
    }

    // Подход: "• 80кг х 8-10 (пауза 1 сек)" или "- EZ + 20кг x 10-12 (3 подхода)"
    if (current && /^[•\-\*]/.test(line)) {
      const cleanLine = line.replace(/^[•\-\*]\s*/, '').replace(/\*\*/g, '');
      if (/разминка/i.test(cleanLine) && !/\d/.test(cleanLine)) continue;

      let setNote = '';
      let repeatCount = 1;
      const pMatch = cleanLine.match(/\(([^)]+)\)/);
      if (pMatch) {
        setNote = pMatch[1];
        const repSets = setNote.match(/(\d+)\s*(?:рабочих\s*)?подход/i);
        if (repSets) repeatCount = Math.min(8, Math.max(1, Number(repSets[1])));
      }

      // Парсим вес и повторы: ищем паттерн "число [кг] х число"
      const wrMatch = cleanLine.match(/(\d+(?:[.,]\d+)?)\s*(?:кг)?\s*[xх×]\s*(\d+)/i);
      if (wrMatch) {
