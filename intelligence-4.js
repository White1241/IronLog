/* IronLog 4.0.0 — offline intelligence, exercise taxonomy, themes and quality controls.
   No network calls. All recommendations are deterministic and evidence-bounded. */
const IRONLOG_APP_VERSION=window.IRONLOG_VERSION||'5.7.0';
const IRONLOG_ENGINE_VERSION='4.0.0';
const IRONLOG_THEME_PRESETS={
 pipboy:{label:'Pip-Boy',accent:'#a8f05a',accent2:'#d4ff9b',bg:'#07100b',panel:'#101b12',panel2:'#17251a',line:'#29452b',text:'#d8f5ce',muted:'#91ad88'},
 midnight:{label:'Midnight Blue',accent:'#69a9ff',accent2:'#a8ceff',bg:'#09111f',panel:'#121e31',panel2:'#1a2a42',line:'#2b4261',text:'#e2edff',muted:'#9aadc8'},
 pink:{label:'Pink',accent:'#ff72b6',accent2:'#ffb2d5',bg:'#160e18',panel:'#241522',panel2:'#321d30',line:'#61334f',text:'#ffe8f3',muted:'#c6a4b8'},
 violet:{label:'Violet',accent:'#b18aff',accent2:'#d4bdff',bg:'#110d1d',panel:'#1d1730',panel2:'#29203f',line:'#493765',text:'#eee7ff',muted:'#b5a8d0'},
 amber:{label:'Amber',accent:'#ffbd59',accent2:'#ffda91',bg:'#171109',panel:'#261c10',panel2:'#352716',line:'#604722',text:'#fff0d6',muted:'#c6ae88'},
 light:{label:'Light',accent:'#2475c9',accent2:'#4a92dc',bg:'#eef2f6',panel:'#ffffff',panel2:'#e5ebf2',line:'#c7d1dc',text:'#172334',muted:'#607086'}
};

// Built-in source exercises for the preloaded strength models.
// The 45-degree variant is explicitly named so the published squat proxy can identify it.
if(!defaults.some(x=>/45\s*(?:°|градус|degree)/i.test(x.name)&&/жим ногами|leg press/i.test(x.name))){
 defaults.push({name:'Жим ногами 45° (45° Leg Press)',group:'Ноги',rest:150,sets:[[0,10]],note:'Источник ограниченной модели прогноза приседа. Для расчёта нужен достоверный 10ПМ: 10 повторений до технического отказа (RIR 0), только если это безопасно и привычно. Не переносить на другой тип тренажёра.'});
}
if(!defaults.some(x=>/румынская тяга/i.test(x.name))){
 defaults.push({name:'Румынская тяга',group:'Ноги',rest:120,sets:[[0,8]],note:'Упражнение задней цепи. Учитывается в профиле силы; валидированного универсального пересчёта в классическую становую нет.'});
}
if(!defaults.some(x=>/ягодичный мост/i.test(x.name))){
 defaults.push({name:'Ягодичный мост (Hip Thrust)',group:'Ягодицы',rest:120,sets:[[0,10]],note:'Вспомогательный показатель разгибания бедра; не переводится напрямую в 1ПМ классической становой.'});
}
if(!plans.some(x=>x.id==='strength-calibration')){
 plans.push({id:'strength-calibration',name:'Оценка силовой базы',focus:'Стандартизированный контроль и исходные показатели',items:['Жим ногами 45° (45° Leg Press)']});
}
if(Array.isArray(MUSCLES)&&!MUSCLES.includes('Ягодицы'))MUSCLES.push('Ягодицы');
const IRONLOG_EXERCISE_TAXONOMY=[
 {group:'Икры',p:/подъ[её]м на носки|икр[ыа]|calf raise|standing calf|seated calf/},
 {group:'Ноги',p:/разгибани[ея] ног|сгибани[ея] ног|leg extension|knee extension|leg curl|присед|leg press|жим ногами|гакк|hack squat|выпад|румынская тяга|romanian deadlift|leg\b/},
 {group:'Трицепс',p:/трицепс|разгибани[ея] рук|разгибание на верхнем блоке|triceps|pushdown|skull crusher/},
 {group:'Бицепс',p:/бицепс|сгибани[ея].*(?:рук|гантел|штанг)|скамье скотта|молот|biceps|preacher curl|hammer curl/},
 {group:'Пресс',p:/пресс|скручивани|подъ[её]м ног|crunch|sit.?up|hanging leg raise/},
 {group:'Ягодицы',p:/ягодичн(?:ый|ого) мост|hip thrust|glute bridge|отведени[ея].*(?:ног|бедра)|glute kickback/},
 {group:'Плечи',p:/shoulder press|жим.*плеч|жим вверх|reverse fly|махи|подъ[её]м.*сторон|разведени[ея].*(?:в сторон|задн)|lateral raise|face pull/},
 {group:'Грудь',p:/жим|chest press|pec deck|отжиман|разводк|сведени[ея].*(?:рук|в кроссовере)|bench press|chest fly/},
 {group:'Спина',p:/pulldown|тяга верхн|тяга нижн|тяга горизонт|hammer low row|row\b|подтягиван|гиперэкстенз|back extension|lat pull|seated row|romanian deadlift|румынская тяга/},
 {group:'Ноги',p:/разгибани[ея] бедра/}
];
function ironlogClassifyExercise(name){
 const n=String(name||'').trim().toLocaleLowerCase('ru');
 for(const x of IRONLOG_EXERCISE_TAXONOMY)if(x.p.test(n))return x.group;
 return 'Другое';
}
classifyExercise=ironlogClassifyExercise;
const _ironlog40Library=library;
library=function(){
 const list=_ironlog40Library(),map=new Map();
 list.forEach(x=>{
  const rawName=String(x.name||'').trim();if(!rawName)return;
  const name=typeof canonicalExerciseName==='function'?canonicalExerciseName(rawName):rawName;
  const inferred=ironlogClassifyExercise(name);
  const group=inferred!=='Другое'?inferred:(x.group||'Другое');
  const k=name.toLocaleLowerCase('ru');
  if(!map.has(k)){const meta=ironlogExerciseMetadata(name);if(x.category==='activity')meta.category='activity';map.set(k,{...x,name,group,...meta})}
 });
 return [...map.values()];
};

function ironlogExerciseMetadata(name){
 const n=String(name||'').toLowerCase(),primary=ironlogClassifyExercise(name);
 let secondary=[];
 if(primary==='Грудь')secondary=['Трицепс','Плечи'];
 else if(primary==='Спина')secondary=['Бицепс','Предплечья'];
 else if(primary==='Плечи')secondary=['Трицепс'];
 else if(primary==='Ноги')secondary=/румынская тяга|romanian deadlift|leg curl|сгибание ног/.test(n)?['Ягодицы','Задняя поверхность бедра']:['Ягодицы'];
 else if(primary==='Ягодицы')secondary=['Ноги','Разгибатели спины'];
 else if(primary==='Бицепс')secondary=['Предплечья'];
 else if(primary==='Трицепс')secondary=['Плечи'];
 const activity=/зарядка|разминка|мобилизац|лфк|офп/.test(n);
 return {primaryMuscles:primary==='Другое'?[]:[primary],secondaryMuscles:secondary,category:activity?'activity':'strength',movement:ironlogMovement(name),eligibleForE1RM:typeof ironlogIs1RMEligible==='function'?ironlogIs1RMEligible(name):false};
}
function ironlogMovement(name){
 const n=String(name||'').toLowerCase();
 if(/румынская тяга|romanian deadlift/.test(n))return 'Тазобедренный наклон';
 if(/ягодичн|hip thrust|glute bridge/.test(n))return 'Разгибание бедра';
 if(/жим ногами|leg press|присед|leg extension|leg curl|разгибание ног|сгибание ног|румынская тяга|romanian deadlift/.test(n))return 'Ноги';
 if(/жим|press|отжим|pec deck|сведени|разводк/.test(n))return 'Жим';
 if(/тяга|pulldown|row|подтяг|румынская|гиперэкстенз|back extension/.test(n))return 'Тяга';
 if(/присед|leg press|жим ногами|выпад|разгибание ног|сгибание ног/.test(n))return 'Ноги';
 if(/сгибан|curl|молот|бицепс/.test(n))return 'Сгибание рук';
 if(/разгибан.*рук|трицепс|pushdown/.test(n))return 'Разгибание рук';
 if(/махи|raise|reverse fly/.test(n))return 'Изоляция плеч';
 return 'Общее';
}
exGroup=function(ex){
 const name=String(exName(ex)||'');
 const inferred=ironlogClassifyExercise(name);
 if(inferred!=='Другое')return inferred;
 if(!Array.isArray(ex)&&ex.group)return ex.group;
 const found=library().find(x=>x.name.toLowerCase()===name.toLowerCase());
 return found?.group||'Другое';
};
// Repair only classification metadata; workout dates, sets, comments and weights remain untouched.
function ironlog40RepairExerciseGroups(){
 try{
  try{if(!localStorage.getItem('ironlog_4_taxonomy_backup')){
   const snapshot={version:'5.2.0',createdAt:new Date().toISOString(),history:(db.history||[]).map(h=>({id:h.id||null,date:h.date,details:(h.details||[]).map(d=>({name:d.name,group:d.group}))})),custom:(db.custom||[]).map(x=>({name:x.name,group:x.group})),templates:(sharedExerciseTemplates||[]).map(x=>({name:x.name,group:x.group}))};
   localStorage.setItem('ironlog_4_taxonomy_backup',JSON.stringify(snapshot));
  }}catch(backupError){console.warn('IronLog taxonomy backup skipped; original training data remains unchanged',backupError)}
  (db.history||[]).forEach(h=>{
   (h.details||[]).forEach(d=>{const g=ironlogClassifyExercise(d.name);if(g!=='Другое')d.group=g});
  });
  (db.custom||[]).forEach(x=>{const g=ironlogClassifyExercise(x.name);if(g!=='Другое')x.group=g});
  (sharedExerciseTemplates||[]).forEach(x=>{const g=ironlogClassifyExercise(x.name);if(g!=='Другое')x.group=g});
  if(typeof save==='function')save();
 }catch(e){console.warn('IronLog taxonomy migration skipped',e)}
}
function ironlogSetRows(){
 const rows=[],catalog=new Map(library().map(x=>[x.name.toLowerCase(),x]));
 (db.history||[]).forEach(h=>(h.ex||[]).forEach(ex=>{
  const name=exName(ex),detail=(h.details||[]).find(d=>String(d.name).toLowerCase()===String(name).toLowerCase());
  const sets=(detail?.sets?.length?detail.sets:allSets(ex)).filter(s=>!s.warmup&&s.type!=='warmup'),inferred=ironlogClassifyExercise(name),meta=catalog.get(String(name).toLowerCase());
  const group=inferred!=='Другое'?inferred:((!Array.isArray(ex)&&ex.group)||detail?.group||meta?.group||'Другое');
  sets.forEach(s=>{
   const weight=Number(Array.isArray(s)?s[0]:s.weight)||0,reps=Number(Array.isArray(s)?s[1]:s.reps)||0;
   if(reps>0)rows.push({date:workoutDate(h),name,group,category:meta?.category||'strength',weight,reps,rir:Array.isArray(s)?null:(s.rir===undefined||s.rir===''?null:Number(s.rir)),rpe:Array.isArray(s)?null:(s.rpe===undefined||s.rpe===''?null:Number(s.rpe)),done:Array.isArray(s)||s.done!==false,bodyweight:isBodyweightExercise(name)});
  });
 }));
 return rows.filter(x=>x.done).sort((a,b)=>a.date.localeCompare(b.date));
}
function ironlogIntelligence(){
 const rows=ironlogSetRows(),strengthRows=rows.filter(x=>x.category!=='activity'),activityRows=rows.filter(x=>x.category==='activity'),today=new Date(localISO()+'T12:00:00'),days=x=>(today-new Date(x+'T12:00:00'))/86400000;
 const workouts=db.history.filter(h=>days(workoutDate(h))>=0&&days(workoutDate(h))<=30);
 const muscle={};strengthRows.filter(x=>days(x.date)>=0&&days(x.date)<=30).forEach(x=>{muscle[x.group]??={sets:0,last:null,week:0,month:0};muscle[x.group].sets++;muscle[x.group].month++;if(days(x.date)<=7)muscle[x.group].week++;if(!muscle[x.group].last||x.date>muscle[x.group].last)muscle[x.group].last=x.date});
 const names=[...new Set(strengthRows.map(x=>x.name))],trends=[];
 names.forEach(name=>{
  const xs=strengthRows.filter(x=>x.name===name&&x.weight>0&&x.reps>0);
  const sessions=[...new Set(xs.map(x=>x.date))].sort();
  if(sessions.length<4)return;
  const eligible=ironlogIs1RMEligible(name);
  const score=date=>{const ss=xs.filter(x=>x.date===date);if(eligible){const estimates=ss.map(s=>ironlogEstimateSet(s)).filter(e=>e?.e1rm);return estimates.length?Math.max(...estimates.map(e=>e.e1rm)):null}const sets=ss.map(s=>s.weight*s.reps).filter(x=>x>0);return sets.length?Math.max(...sets):null};
  const recent=sessions.slice(-2).map(score).filter(Number.isFinite),prior=sessions.slice(-4,-2).map(score).filter(Number.isFinite);
  if(!recent.length||!prior.length)return;
  const avg=a=>a.reduce((s,x)=>s+x,0)/a.length,change=(avg(recent)-avg(prior))/avg(prior)*100;
  trends.push({name,change,sessions:sessions.length,latest:sessions.at(-1),metric:eligible?'same-exercise e1RM':'best set volume'});
 });
 const warnings=[];
 rows.forEach(x=>{if(x.weight>500||x.reps>100||x.weight<0)warnings.push(`${fmtDate(x.date)} · ${x.name}: проверь ${x.weight} кг × ${x.reps}`);if(x.rir!==null&&(!Number.isFinite(x.rir)||x.rir<0||x.rir>10))warnings.push(`${fmtDate(x.date)} · ${x.name}: RIR вне диапазона 0–10`)});
 const recs=[];
 const declining=trends.filter(x=>x.change<=-5).sort((a,b)=>a.change-b.change);
 const improving=trends.filter(x=>x.change>=3).sort((a,b)=>b.change-a.change);
 if(declining.length)recs.push({kind:'check',title:'Проверь динамику нагрузки',text:`В ${declining.slice(0,2).map(x=>x.name).join(' и ')} сопоставимый силовой показатель снизился относительно предыдущих двух тренировок. Проверь сон, восстановление, технику и условия выполнения.`});
 if(improving.length)recs.push({kind:'good',title:'Есть положительная динамика',text:`Положительная динамика заметна в: ${improving.slice(0,3).map(x=>x.name).join(', ')}. Сравнение ориентировочное и зависит от повторений и RIR.`});
 const high=Object.entries(muscle).filter(([g,x])=>g!=='Другое'&&x.week>=12);
 if(high.length)recs.push({kind:'check',title:'Высокая недавняя нагрузка',text:high.map(([g,x])=>`${g}: ${x.week} подходов за 7 дней`).join('; ')+'. Это повод проверить самочувствие и качество восстановления, а не медицинский диагноз.'});
 if(!recs.length)recs.push({kind:'neutral',title:'Недостаточно сигналов для персонального вывода',text:'Продолжай записывать выполненные подходы и RIR. Аналитика не будет придумывать рекомендации при нехватке истории.'});
 return {rows,strengthRows,activityRows,muscle,trends,warnings:[...new Set(warnings)].slice(0,10),recs,workouts:workouts.length};
}

function ironlogRunSelfTests(){
 const checks=[];
 const check=(name,ok)=>checks.push({name,ok:!!ok});
 check('Разгибание ног классифицируется как ноги',ironlogClassifyExercise('Разгибание ног в тренажёре')==='Ноги');
 check('Разгибание рук классифицируется как трицепс',ironlogClassifyExercise('Разгибание рук на верхнем блоке')==='Трицепс');
 check('Жим ногами не попадает в грудь',ironlogClassifyExercise('Жим ногами 45°')==='Ноги');
 check('Румынская тяга не считается становой',ironlogDeadliftProjection().status==='insufficient');
 const e=ironlogEstimateSet({weight:100,reps:5});
 check('Формула 1ПМ ограничена диапазоном 1–10 повторений',!!e?.e1rm&&Math.abs(e.e1rm-114.64)<0.3);
 const withRir=ironlogEstimateSet({weight:100,reps:5,rir:2});
 check('RIR учитывается только при явном вводе',e?.effectiveReps===5&&withRir?.effectiveReps===7&&withRir.e1rm>e.e1rm);
 const tooMany=ironlogEstimateSet({weight:50,reps:11});
 check('11 повторений не дают автоматический прогноз 1ПМ',!tooMany?.e1rm);
 check('Доступен отдельный шаблон контроля жима ногами 45°',plans.some(x=>x.id==='strength-calibration'));
 check('Есть заранее подготовленные варианты замены',ironlogFindSubstitutes('Жим штанги лёжа').items.length>0);
 check('ЛФК / ОФП распознаётся как отдельная категория',ironlogExerciseMetadata('ЛФК / ОФП').category==='activity');
 return checks;
}
function ironlogIntelligencePanel(){
 const a=ironlogIntelligence(),fmt=x=>`${x>0?'+':''}${x.toFixed(1)}%`;
 const muscleRows=Object.entries(a.muscle).sort((x,y)=>y[1].week-x[1].week).filter(x=>x[1].month);
 return `<div class="section">Умный аналитик · офлайн</div><div class="card ironlog-ai"><div class="row"><b>IRONLOG INTELLIGENCE</b><span class="pill">ЛОКАЛЬНЫЙ АНАЛИЗ</span></div><div class="small muted" style="margin:7px 0 12px">Анализирует сохранённую историю на устройстве. Не подключается к ChatGPT и не отправляет данные в сеть.</div><div class="mini-grid"><div class="metric"><div class="metric-caption">Тренировок за 30 дней</div><div class="metric-value">${a.workouts}</div></div><div class="metric"><div class="metric-caption">Силовых подходов</div><div class="metric-value">${a.strengthRows.length}</div></div><div class="metric"><div class="metric-caption">Подходов ЛФК / ОФП</div><div class="metric-value">${a.activityRows.length}</div></div></div><div class="section">Самопроверка алгоритмов</div>${ironlogRunSelfTests().map(t=>`<div class="small ${t.ok?'status-good':'status-warn'}">${t.ok?'✓':'!'} ${safe(t.name)}</div>`).join('')}<div class="section">Встроенные математические модели</div><div class="small listitem"><b>Расчётный 1ПМ внутри одного упражнения:</b> среднее Epley и Brzycki; 1–10 эффективных повторений. RIR учитывается только если пользователь его записал.</div><div class="small listitem"><b>Прогноз приседа:</b> только 45° Leg Press 10ПМ → параллельный присед 10ПМ, затем отдельная оценка 1ПМ. Willardson &amp; Bressel, 2004; PMID 15320657. Низкая достоверность; выборка — 60 мужчин.</div><div class="small listitem"><b>Прогноз становой:</b> автоматический пересчёт из румынской тяги, ягодичного моста и гиперэкстензии отключён — подтверждённой универсальной формулы нет.</div><div class="section">Выводы и рекомендации</div>${a.recs.map(r=>`<div class="ai-note ${r.kind}"><b>${safe(r.title)}</b><div class="small">${safe(r.text)}</div></div>`).join('')}<div class="section">Мышечная нагрузка · 7 / 30 дней</div>${muscleRows.length?muscleRows.map(([g,x])=>`<div class="bar-row"><span>${safe(g)}</span><div class="bar-track"><i style="width:${Math.min(100,x.week/12*100)}%"></i></div><b>${x.week} / ${x.month}</b></div>`).join(''):'<div class="small muted">Нет классифицированных подходов.</div>'}<div class="section">Динамика упражнений</div>${a.trends.length?a.trends.sort((x,y)=>y.change-x.change).slice(0,6).map(x=>`<div class="listitem"><div class="row"><b>${safe(x.name)}</b><b class="${x.change>=0?'status-good':'status-warn'}">${fmt(x.change)}</b></div><div class="small muted">Сравнение двух последних сессий с двумя предыдущими · ${x.metric==='same-exercise e1RM'?'оценка 1ПМ в том же упражнении':'объём лучшего подхода'} · ${x.sessions} тренировок</div></div>`).join(''):'<div class="small muted">Для сравнения нужно минимум четыре отдельные тренировки с упражнением и пригодные для оценки подходы.</div>'}<div class="section">Проверки данных</div>${a.warnings.length?a.warnings.map(x=>`<div class="small status-warn listitem">${safe(x)}</div>`).join(''):'<div class="small status-good">Критичных аномалий по базовым проверкам не обнаружено.</div>'}<div class="small muted" style="margin-top:8px">Показатели тренда — внутренние ориентиры, не лабораторные измерения. Рекомендации не заменяют оценку тренера или врача.</div></div>`;
}
const _ironlog40Stats=stats;
stats=function(){let html=_ironlog40Stats();return html.replace(/<h2>АНАЛИТИКА \/ DATA<\/h2>/,`<h2>АНАЛИТИКА / DATA</h2>${ironlogIntelligencePanel()}`)};
const _ironlog40Home=home;
home=function(){return _ironlog40Home().replace('SYS.V3.2','SYS.V4.0 · OFFLINE AI')};
function ironlogApplyTheme(){
 const key=db.profile?.theme||'pipboy',theme=IRONLOG_THEME_PRESETS[key]||IRONLOG_THEME_PRESETS.pipboy;
 document.body.dataset.theme=key;
 Object.entries(theme).forEach(([k,v])=>{if(k!=='label')document.documentElement.style.setProperty('--'+({accent:'accent',accent2:'accent2',bg:'bg',panel:'panel',panel2:'panel2',line:'line',text:'text',muted:'muted'}[k]),v)});
}
const _ironlog40Profile=profile;
profile=function(){
 let html=_ironlog40Profile();
 const options=Object.entries(IRONLOG_THEME_PRESETS).map(([k,v])=>`<option value="${k}" ${(db.profile?.theme||'pipboy')===k?'selected':''}>${v.label}</option>`).join('');
 return html.replace('<h2>ПРОФИЛЬ / BIOMETRICS</h2>',`<h2>ПРОФИЛЬ / BIOMETRICS</h2><div class="section">Оформление приложения</div><div class="card"><label>Цветовая тема</label><select id="ironlogTheme">${options}</select><div class="small muted">Тема сохраняется отдельно для каждого профиля. На тренировки и расчёты не влияет.</div></div>`);
};
const _ironlog40Bind=bind;
bind=function(){
 _ironlog40Bind();
 const theme=document.querySelector('#ironlogTheme');
 if(theme)theme.addEventListener('change',()=>{db.profile.theme=theme.value;save();ironlogApplyTheme();render()});
};

const IRONLOG_4_MANIFEST={
 appVersion:window.IRONLOG_VERSION||'5.7.0',taxonomyVersion:'1.0.0',analyticsVersion:'1.0.0',
 formulas:{
  sameExerciseE1RM:{name:'Среднее Epley и Brzycki',effectiveReps:'повторы + явно записанный RIR; RPE допускается только при явно сохранённом значении',range:'1–10 эффективных повторений',warning:'оценка, не фактический максимум'},
  squatProxy:{name:'Willardson & Bressel 2004',scope:'только 45° leg press 10RM -> parallel squat 10RM; исследование на 60 мужчинах',confidence:'низкая',limitations:'только мужчины; уравнения объясняли около 25% дисперсии у новичков и 55% у опытных; диапазон между групповыми уравнениями не является доверительным интервалом',source:'Willardson & Bressel, J Strength Cond Res. 2004;18(3):567–571. PMID 15320657',warning:'не переносить на обычный жим ногами без подтверждённого угла'},
  deadliftProxy:{status:'disabled',reason:'универсальная валидированная конверсия вспомогательных упражнений в классическую становую не встроена'}
 },
 controls:['валидность веса и повторений','диапазон RIR 0–10','сопоставимость одного упражнения','минимум 4 сессии для тренда','проверка резких изменений массы тела','разделение прогноза и фактического 1ПМ']
};
const IRONLOG_SUBSTITUTION_CATALOG=[
 {patterns:/жим штанги лёжа|bench press/i,names:['Chest Press','Жим гантелей лёжа'],reason:'Горизонтальный жим; тренажёр или гантели меняют стабильность и механику.'},
 {patterns:/chest press/i,names:['Жим штанги лёжа','Жим гантелей лёжа'],reason:'Горизонтальный жим; веса между вариантами не эквивалентны.'},
 {patterns:/pec deck|сведение рук|разводк/i,names:['Сведение рук в кроссовере','Pec Deck'],reason:'Изоляция грудных; профиль сопротивления отличается.'},
 {patterns:/pulldown|верхняя тяга/i,names:['Подтягивания в гравитроне','Тяга верхнего блока нейтральным хватом'],reason:'Вертикальная тяга; учитывай хват и помощь тренажёра.'},
 {patterns:/hammer low row|горизонтальная тяга|тяга нижнего блока|seated row/i,names:['Тяга горизонтального блока с упором','Тяга нижнего блока узким хватом'],reason:'Горизонтальная тяга; опора корпуса и траектория отличаются.'},
 {patterns:/leg press|жим ногами/i,names:['Гакк-присед','Приседание в Смите'],reason:'Доминантное движение колена; настройки тренажёра и глубина важны.'},
 {patterns:/leg curl|сгибание ног/i,names:['Сгибание ног сидя','Сгибание ног лёжа'],reason:'Сгибание колена; положение таза и длина мышцы отличаются.'},
 {patterns:/разгибание ног|leg extension/i,names:['Приседание в Смите','Жим ногами'],reason:'Оба варианта нагружают квадрицепс, но не являются равноценной изоляцией.'},
 {patterns:/трицепс|pushdown|разгибание рук/i,names:['Трицепс из-за головы в кроссовере','Разгибание рук на верхнем блоке'],reason:'Разгибание локтя; положение плеча меняет акцент.'},
 {patterns:/бицепс|сгибание рук|preacher|hammer curl/i,names:['Сгибание рук на скамье Скотта','Сгибание рук с гантелями сидя'],reason:'Сгибание локтя; хват и положение плеча меняют акцент.'}
];
function ironlogFindSubstitutes(name){
 const rule=IRONLOG_SUBSTITUTION_CATALOG.find(x=>x.patterns.test(String(name)));
 if(!rule)return{items:[],reason:'Для этого упражнения нет заранее проверенного сценария замены.'};
 const available=library().map(x=>x.name.toLowerCase());
 return{items:rule.names.filter(n=>n.toLowerCase()!==String(name).toLowerCase()).map(n=>({name:n,available:available.includes(n.toLowerCase())})),reason:rule.reason};
}

const _ironlog40RememberExercise=rememberExercise;
rememberExercise=function(x){_ironlog40RememberExercise(x);const item=sharedExerciseTemplates.find(z=>z.name.toLowerCase()===String(x.name).toLowerCase());if(item){item.category=x.category||'strength';localStorage.setItem(SHARED_EXERCISES_KEY,JSON.stringify(sharedExerciseTemplates))}};
const _ironlog40Volume=volume;
volume=function(exercises){const activity=new Set([...(sharedExerciseTemplates||[]),...(db.custom||[])].filter(x=>x.category==='activity').map(x=>String(x.name).toLowerCase()));const keep=(exercises||[]).filter(ex=>{const n=String(exName(ex)||'').toLowerCase();return !activity.has(n)&&!/зарядка|разминка|мобилизац|лфк|офп/.test(n)});return _ironlog40Volume(keep)};
function openExerciseModal(){
 const opts=library().sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 const groups=[...new Set(opts.map(x=>x.group||'Другое'))].sort((a,b)=>a.localeCompare(b,'ru'));
 openModal(`<div class="row"><h2>Добавить упражнение</h2><button class="ghost" id="modalClose">×</button></div><div class="tabs"><button id="chooseTab">Из библиотеки</button><button class="secondary" id="newTab">Новое упражнение</button></div><div id="libraryPane"><label>1. Выбери мышечную группу</label><select id="libGroup"><option value="">Все группы</option>${groups.map(g=>`<option>${safe(g)}</option>`).join('')}</select><label>2. Выбери упражнение</label><input id="libSearch" placeholder="Поиск по названию"><div id="libResults" style="max-height:42vh;overflow:auto;margin-top:8px"></div></div><div id="newPane" class="hidden"><label>Название</label><input id="newName" placeholder="Например, подъём гантелей"><label>Группа мышц</label><select id="newGroup">${['Грудь','Спина','Плечи','Бицепс','Трицепс','Ноги','Икры','Ягодицы','Пресс','Другое'].map(x=>`<option>${x}</option>`).join('')}</select><label>Категория упражнения</label><select id="newCategory"><option value="strength">Силовое упражнение</option><option value="activity">ЛФК / ОФП / Зарядка</option></select><div class="grid"><div><label>Отдых, сек</label><input id="newRest" type="number" value="90"></div><div><label>Стартовый вес, кг</label><input id="newWeight" type="number" step=".5" value="0"></div><div><label>Повторы</label><input id="newReps" type="number" value="10"></div><div><label>Подходы</label><input id="newSets" type="number" value="3" min="1" max="10"></div></div><label>Заметка / настройка тренажёра</label><input id="newNote" placeholder="Например, высота каретки, сиденье"><button id="createExercise" style="width:100%;margin-top:12px">Создать и добавить</button></div>`);
 const show=n=>{$('#libraryPane').classList.toggle('hidden',n);$('#newPane').classList.toggle('hidden',!n);$('#chooseTab').classList.toggle('secondary',n);$('#newTab').classList.toggle('secondary',!n)};
 $('#chooseTab').onclick=()=>show(false);$('#newTab').onclick=()=>show(true);
 function draw(){const g=$('#libGroup')?.value||'',q=($('#libSearch')?.value||'').toLowerCase();const found=opts.filter(x=>(!g||x.group===g)&&x.name.toLowerCase().includes(q));$('#libResults').innerHTML=found.map(x=>`<div class="listitem"><div class="row"><div><b>${safe(x.name)}</b><div class="muted small">${safe(x.group||'')}</div></div><div class="row" style="gap:5px"><button class="ghost" data-sub-for="${safe(x.name)}" title="Показать варианты замены">⇄</button><button class="secondary" data-pick="${safe(x.name)}">Добавить</button></div></div><div class="small muted" id="sub-${encodeURIComponent(x.name)}" hidden></div></div>`).join('')||'<div class="muted small">В этой группе упражнений пока нет.</div>';document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{db.active.ex.push(buildExercise(b.dataset.pick));save();$('#appModal').remove();render()});document.querySelectorAll('[data-sub-for]').forEach(b=>b.onclick=()=>{const name=b.dataset.subFor,box=document.getElementById('sub-'+encodeURIComponent(name));const result=ironlogFindSubstitutes(name);box.hidden=!box.hidden;if(!box.hidden)box.innerHTML=`${safe(result.reason)}<div>${result.items.map(x=>`<button class="ghost" style="margin:4px 4px 0 0" data-sub-pick="${safe(x.name)}">${safe(x.name)}${x.available?'':' · добавить как новое'}</button>`).join('')}</div>`;box.querySelectorAll('[data-sub-pick]').forEach(p=>p.onclick=()=>{let nm=p.dataset.subPick;let found=library().find(x=>x.name.toLowerCase()===nm.toLowerCase());if(!found)rememberExercise({name:nm,group:ironlogClassifyExercise(nm),rest:90,sets:[[0,10]]});db.active.ex.push(buildExercise(nm));save();$('#appModal').remove();render()})})}
 $('#libGroup').onchange=draw;$('#libSearch').oninput=draw;draw();
 $('#createExercise').onclick=()=>{let name=$('#newName').value.trim();if(!name){alert('Укажи название упражнения');return}let n=Number($('#newSets').value)||3,w=Number($('#newWeight').value)||0,r=Number($('#newReps').value)||10;let x={name,group:$('#newGroup').value,category:$('#newCategory').value,rest:Number($('#newRest').value)||90,note:$('#newNote').value.trim(),sets:Array.from({length:Math.min(10,Math.max(1,n))},()=>[w,r])};rememberExercise(x);db.active.ex.push(buildExercise(name));let a=db.active.ex.at(-1);a.group=x.group;a.rest=x.rest;a.note=x.note;a.sets=x.sets.map(s=>({weight:s[0],reps:s[1],done:false}));save();$('#appModal').remove();render()};
}
ironlog40RepairExerciseGroups();
ironlogApplyTheme();
window.addEventListener('load',()=>{ironlogApplyTheme()});
document.addEventListener('DOMContentLoaded',()=>{ironlogApplyTheme()});

const _ironlog40FullReport=fullAthleteReport;
fullAthleteReport=function(){
 const base=_ironlog40FullReport();
 const a=ironlogIntelligence();
 const lines=['','## 10. Автономный аналитик IronLog 4.0',`Версия аналитики: ${IRONLOG_ENGINE_VERSION}.`,`Тренировок за последние 30 дней: ${a.workouts}.`,`Силовых подходов: ${a.strengthRows.length}; подходов ЛФК/ОФП: ${a.activityRows.length}.`,'### Выводы'];
 a.recs.forEach(x=>lines.push(`- ${x.title}: ${x.text}`));
 lines.push('### Модели и ограничения',`- Оценка 1ПМ в том же упражнении: ${IRONLOG_4_MANIFEST.formulas.sameExerciseE1RM.name}.`,`- Прогноз приседа: ${IRONLOG_4_MANIFEST.formulas.squatProxy.warning}. ${IRONLOG_4_MANIFEST.formulas.squatProxy.limitations}. Источник: ${IRONLOG_4_MANIFEST.formulas.squatProxy.source}.`,`- Становая: ${IRONLOG_4_MANIFEST.formulas.deadliftProxy.reason}.`);
 return base+'\n'+lines.join('\n');
};
ironlogExportJson=function(){
 db.lastBackupAt=localISO();save();
 const backupData={...db,templates:{exercises:sharedExerciseTemplates},derivedStrength:{modelVersion:IRONLOG_STRENGTH_MODEL_VERSION,model:IRONLOG_STRENGTH_MODEL,generatedAt:new Date().toISOString(),records:personalRecords(),exerciseEstimates:Object.keys(personalRecords()).filter(ironlogIs1RMEligible).map(ironlogExerciseE1RM).filter(Boolean),squatProjection:ironlogSquatProjection(),deadliftProjection:ironlogDeadliftProjection()},derivedIntelligence:{manifest:IRONLOG_4_MANIFEST,analysis:ironlogIntelligence(),generatedAt:new Date().toISOString()}};
 const blob=new Blob([JSON.stringify(backupData,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ironlog-5-backup-'+todayISO()+'.json';a.click();URL.revokeObjectURL(a.href);
};

const _ironlog40Render=render;
render=function(){ironlogApplyTheme();return _ironlog40Render()};
