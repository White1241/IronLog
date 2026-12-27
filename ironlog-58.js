/* IronLog 5.8.6 — individualized calibration, muscle exercise coverage, photo navigation and queued-set confirmation. */
(function(){
'use strict';
const esc58=s=>safe(String(s??''));
const gym58=[
{name:'Шраги в тренажёре с опорой',group:'Спина',subgroup:'Трапеции',rest:90,sets:[[0,10]],note:'Контролируй движение, без рывков.'},
{name:'Шраги с гантелями',group:'Спина',subgroup:'Трапеции',perHand:true,rest:90,sets:[[0,10]]},
{name:'Молотковые сгибания на нижнем блоке',group:'Бицепс',subgroup:'Плечевая',rest:75,sets:[[0,10]]},
{name:'Разгибание ног в тренажёре',group:'Ноги',subgroup:'Квадрицепсы',rest:90,sets:[[0,10]]},
{name:'Сгибание ног сидя в тренажёре',group:'Ноги',subgroup:'Задняя поверхность бедра',rest:90,sets:[[0,10]],note:'Таз и спина прижаты к опоре.'},
{name:'Подъём на носки сидя в тренажёре',group:'Икры',subgroup:'Икроножные',rest:60,sets:[[0,12]]},
{name:'Скручивания в тренажёре на пресс',group:'Пресс',subgroup:'Прямая мышца живота',rest:60,sets:[[0,12]]},
{name:'Pallof press в кроссовере на косые мышцы',group:'Пресс',subgroup:'Косые мышцы живота',rest:60,sets:[[0,10]],note:'Небольшая амплитуда, без рывков.'},
{name:'Планка с упором на предплечья',group:'Пресс',subgroup:'Поперечная мышца живота',rest:45,sets:[[0,20]],category:'activity'},
{name:'Тяга каната к лицу (Face Pull)',group:'Плечи',subgroup:'Задняя дельта',rest:75,sets:[[0,12]]},
{name:'Подъём рук в стороны в тренажёре',group:'Плечи',subgroup:'Средняя дельта',rest:75,sets:[[0,12]]},
{name:'Сгибание рук на нижнем блоке',group:'Бицепс',subgroup:'Бицепс',rest:75,sets:[[0,10]]},
{name:'Разгибание рук на верхнем блоке',group:'Трицепс',subgroup:'Трицепс',rest:75,sets:[[0,10]]},
{name:'Тяга горизонтального блока с упором в грудь',group:'Спина',subgroup:'Ромбовидные',rest:105,sets:[[0,10]],note:'Грудь остаётся на опоре; не помогай корпусом.'},
{name:'Гиперэкстензия на римском стуле',group:'Спина',subgroup:'Разгибатели позвоночника',rest:90,sets:[[0,10]],note:'Каталожное упражнение; не добавлять автоматически. При ограничениях позвоночника — только после индивидуального допуска специалиста.'},
{name:'Incline Press (plate-loaded)',group:'Грудь',subgroup:'Большая грудная',rest:120,sets:[[0,10]],note:'Рычажный жим под наклоном с дисками. Отдельная история и рабочие веса; не объединять с Chest Press.'},
{name:'Pec Fly (plate-loaded)',group:'Грудь',subgroup:'Большая грудная',rest:75,sets:[[0,10]],note:'Рычажное сведение рук с дисками. Отдельная история и рабочие веса; не объединять с Pec Deck.'},
{name:'Reverse Fly (plate-loaded)',group:'Плечи',subgroup:'Задняя дельта',rest:75,sets:[[0,12]],note:'Рычажное разведение на заднюю дельту с дисками. Отдельная история и рабочие веса; не объединять с Reverse Fly на другом тренажёре.'}
,
{name:'Decline Chest Press',group:'Грудь',subgroup:'Большая грудная',rest:120,sets:[[0,10]],note:'Жим от груди на тренажёре с наклонной вниз траекторией. Отдельная история; не переносить веса с Chest Press.'},
{name:'Converging Chest Press',group:'Грудь',subgroup:'Большая грудная',rest:120,sets:[[0,10]],note:'Жим от груди со сходящимися рукоятями. Отдельная механика и история.'},
{name:'Cable Crossover',group:'Грудь',subgroup:'Большая грудная',rest:75,sets:[[0,12]],note:'Сведение рук в кроссовере. Небольшой контролируемый вес, без рывков.'},
{name:'Cable Fly Low-to-High',group:'Грудь',subgroup:'Большая грудная',rest:75,sets:[[0,12]],note:'Сведение в кроссовере снизу вверх. Не превращать движение в наклон корпуса.'},
{name:'Cable Fly High-to-Low',group:'Грудь',subgroup:'Большая грудная',rest:75,sets:[[0,12]],note:'Сведение в кроссовере сверху вниз. Корпус стабилен.'},
{name:'Chest Supported T-Bar Row',group:'Спина',subgroup:'Ромбовидные',rest:105,sets:[[0,10]],note:'Тяга Т-грифа с упором грудью. Сохраняй грудь на подушке, не помогай корпусом.'},
{name:'Seated Cable Row',group:'Спина',subgroup:'Ромбовидные',rest:105,sets:[[0,10]],note:'Горизонтальная тяга нижнего блока сидя. Нейтральная спина, без раскачки и глубокого наклона.'},
{name:'High Row Machine',group:'Спина',subgroup:'Широчайшие',rest:105,sets:[[0,10]],note:'Верхняя горизонтальная тяга в тренажёре. Если есть упор в грудь — сохраняй контакт с ним.'},
{name:'Assisted Pull-Up Machine',group:'Спина',subgroup:'Широчайшие',rest:120,sets:[[0,8]],note:'Гравитрон — подтягивания с противовесом. Используй только при комфортном положении плеч и отсутствии провокации симптомов.'},
{name:'Single-Arm Lat Pulldown',group:'Спина',subgroup:'Широчайшие',rest:90,sets:[[0,10]],note:'Верхняя тяга одной рукой. Корпус вертикален и неподвижен; не скручивайся.'},
{name:'Straight-Arm Pulldown',group:'Спина',subgroup:'Широчайшие',rest:75,sets:[[0,12]],note:'Тяга верхнего блока прямыми руками. Лёгкий вес, корпус нейтрален, без наклона и раскачки.'},
{name:'Machine Lateral Raise',group:'Плечи',subgroup:'Средняя дельта',rest:75,sets:[[0,12]],note:'Отведение рук в стороны в тренажёре. Не поднимай плечи к ушам.'},
{name:'Cable Lateral Raise',group:'Плечи',subgroup:'Средняя дельта',rest:75,sets:[[0,12]],note:'Отведение руки в сторону на нижнем блоке. Без наклона и инерции.'},
{name:'Cable Rear Delt Fly',group:'Плечи',subgroup:'Задняя дельта',rest:75,sets:[[0,12]],note:'Разведение рук в кроссовере на заднюю дельту. Не раскачивай корпус.'},
{name:'Biceps Curl Machine',group:'Бицепс',subgroup:'Бицепс',rest:75,sets:[[0,10]],note:'Сгибание рук на бицепс в тренажёре. Локти остаются на опоре.'},
{name:'Preacher Curl Machine',group:'Бицепс',subgroup:'Бицепс',rest:75,sets:[[0,10]],note:'Сгибание рук на скамье Скотта в тренажёре. Не разгибай локти резко до упора.'},
{name:'Cable Biceps Curl',group:'Бицепс',subgroup:'Бицепс',rest:75,sets:[[0,10]],note:'Сгибание рук на нижнем блоке. Плечи и корпус неподвижны.'},
{name:'Cable Triceps Pressdown',group:'Трицепс',subgroup:'Трицепс',rest:75,sets:[[0,10]],note:'Разгибание рук на верхнем блоке. Локти прижаты к корпусу.'},
{name:'Overhead Cable Triceps Extension',group:'Трицепс',subgroup:'Трицепс',rest:75,sets:[[0,10]],note:'Разгибание рук из-за головы на блоке. Только комфортная амплитуда плеч.'},
{name:'Leg Extension',group:'Ноги',subgroup:'Квадрицепсы',rest:90,sets:[[0,10]],note:'Разгибание ног сидя. Начинай с умеренного веса, без рывка и жёсткого запирания коленей.'},
{name:'Seated Leg Curl',group:'Ноги',subgroup:'Задняя поверхность бедра',rest:90,sets:[[0,10]],note:'Сгибание ног сидя. Таз и спина прижаты к опоре.'},
{name:'Lying Leg Curl',group:'Ноги',subgroup:'Задняя поверхность бедра',rest:90,sets:[[0,10]],note:'Сгибание ног лёжа. Таз удерживай прижатым к скамье; не прогибай поясницу.'},
{name:'Standing Leg Curl',group:'Ноги',subgroup:'Задняя поверхность бедра',rest:90,sets:[[0,10]],note:'Сгибание ноги стоя в тренажёре. Держись за опору, таз не разворачивай.'},
{name:'Hip Abduction Machine',group:'Ягодицы',subgroup:'Средняя ягодичная',rest:75,sets:[[0,12]],note:'Разведение бёдер в тренажёре. Небольшая амплитуда, без раскачивания таза.'},
{name:'Hip Adduction Machine',group:'Ноги',subgroup:'Приводящие мышцы',rest:75,sets:[[0,12]],note:'Сведение бёдер в тренажёре. Работай плавно, не форсируй растяжение.'},
{name:'Seated Calf Raise',group:'Икры',subgroup:'Икроножные',rest:60,sets:[[0,12]],note:'Подъём на носки сидя. Пауза вверху, без пружинящих повторов.'},
{name:'Standing Calf Raise Machine',group:'Икры',subgroup:'Икроножные',rest:60,sets:[[0,12]],note:'Подъём на носки стоя в тренажёре. Учитывай осевую нагрузку и не используй тяжёлый вес без необходимости.'},
{name:'Ab Crunch Machine',group:'Пресс',subgroup:'Прямая мышца живота',rest:60,sets:[[0,12]],note:'Скручивания в тренажёре на пресс. Не включать автоматически: при ограничениях позвоночника согласовать с профильным специалистом.'},
{name:'Cable Pallof Press',group:'Пресс',subgroup:'Косые мышцы живота',rest:60,sets:[[0,10]],note:'Антиротационное удержание на блоке. Лёгкое сопротивление, корпус неподвижен; прекратить при дискомфорте.'}];

const machineLabels58={"Chest Press":"Chest Press (жим от груди сидя)","Pec Deck":"Pec Deck (бабочка — сведение рук)","Shoulder Press":"Shoulder Press (жим плечами сидя)","Reverse Fly":"Reverse Fly (обратная бабочка — задняя дельта)","Верхняя тяга к груди (Pulldown)":"Pulldown (верхняя тяга к груди)","Pulldown":"Pulldown (верхняя тяга к груди)","Hammer Low Row":"Hammer Low Row (горизонтальная тяга с упором в грудь)","Тяга нижнего блока узким хватом":"Тяга нижнего блока узким хватом (горизонтальная тяга)","Leg Curl":"Leg Curl (сгибание ног в тренажёре)","Leg Press":"Leg Press (жим ногами)","Incline Press (plate-loaded)":"Incline Press (наклонный жим от груди с дисками)","Pec Fly (plate-loaded)":"Pec Fly (сведение рук на рычажном тренажёре)","Reverse Fly (plate-loaded)":"Reverse Fly (обратная бабочка на рычажном тренажёре)","Decline Chest Press":"Decline Chest Press (жим от груди под наклоном вниз)","Converging Chest Press":"Converging Chest Press (жим от груди со сходящимися рукоятями)","Cable Crossover":"Cable Crossover (кроссовер — сведение рук)","Cable Fly Low-to-High":"Cable Fly Low-to-High (сведение снизу вверх)","Cable Fly High-to-Low":"Cable Fly High-to-Low (сведение сверху вниз)","Chest Supported T-Bar Row":"Chest Supported T-Bar Row (тяга Т-грифа с упором грудью)","Seated Cable Row":"Seated Cable Row (горизонтальная тяга нижнего блока)","High Row Machine":"High Row Machine (верхняя горизонтальная тяга)","Assisted Pull-Up Machine":"Assisted Pull-Up Machine (гравитрон — подтягивания с противовесом)","Single-Arm Lat Pulldown":"Single-Arm Lat Pulldown (верхняя тяга одной рукой)","Straight-Arm Pulldown":"Straight-Arm Pulldown (тяга прямыми руками)","Machine Lateral Raise":"Machine Lateral Raise (отведение рук в стороны в тренажёре)","Cable Lateral Raise":"Cable Lateral Raise (отведение руки в сторону на блоке)","Cable Rear Delt Fly":"Cable Rear Delt Fly (разведение на заднюю дельту в кроссовере)","Biceps Curl Machine":"Biceps Curl Machine (сгибание рук на бицепс в тренажёре)","Preacher Curl Machine":"Preacher Curl Machine (сгибание на скамье Скотта в тренажёре)","Cable Biceps Curl":"Cable Biceps Curl (сгибание рук на нижнем блоке)","Cable Triceps Pressdown":"Cable Triceps Pressdown (разгибание рук на верхнем блоке)","Overhead Cable Triceps Extension":"Overhead Cable Triceps Extension (разгибание рук из-за головы на блоке)","Leg Extension":"Leg Extension (разгибание ног в тренажёре)","Seated Leg Curl":"Seated Leg Curl (сгибание ног сидя)","Lying Leg Curl":"Lying Leg Curl (сгибание ног лёжа)","Standing Leg Curl":"Standing Leg Curl (сгибание ног стоя)","Hip Abduction Machine":"Hip Abduction Machine (разведение бёдер)","Hip Adduction Machine":"Hip Adduction Machine (сведение бёдер)","Seated Calf Raise":"Seated Calf Raise (подъём на носки сидя)","Standing Calf Raise Machine":"Standing Calf Raise Machine (подъём на носки стоя)","Ab Crunch Machine":"Ab Crunch Machine (скручивания на пресс)","Cable Pallof Press":"Cable Pallof Press (антивращение на блоке)","Шраги в тренажёре с опорой":"Шраги в тренажёре с опорой (трапеции)","Разгибание ног в тренажёре":"Разгибание ног в тренажёре (Leg Extension)","Сгибание ног сидя в тренажёре":"Сгибание ног сидя в тренажёре (Seated Leg Curl)","Подъём на носки сидя в тренажёре":"Подъём на носки сидя в тренажёре (Seated Calf Raise)","Скручивания в тренажёре на пресс":"Скручивания в тренажёре на пресс (Ab Crunch)","Тяга каната к лицу (Face Pull)":"Face Pull (тяга каната к лицу)","Подъём рук в стороны в тренажёре":"Подъём рук в стороны в тренажёре (Machine Lateral Raise)","Сгибание рук на нижнем блоке":"Сгибание рук на нижнем блоке (Cable Curl)","Разгибание рук на верхнем блоке":"Разгибание рук на верхнем блоке (Cable Pressdown)","Тяга горизонтального блока с упором в грудь":"Тяга горизонтального блока с упором в грудь (Chest-Supported Row)","Гиперэкстензия на римском стуле":"Гиперэкстензия на римском стуле (Back Extension — только по допуску специалиста)","Молотковые сгибания на нижнем блоке":"Молотковые сгибания на нижнем блоке (Cable Hammer Curl)"};
[...defaults,...gym58].forEach(x=>{if(machineLabels58[x.name])x.displayName=machineLabels58[x.name]});
const home58=[
{name:'Тяга гантели одной рукой с опорой',group:'Спина',subgroup:'Ромбовидные',equipment:['db8'],perHand:true,rest:90,sets:[[8,10]],movement:'Горизонтальная тяга с опорой',note:'Свободная рука на устойчивой опоре; корпус неподвижен.'},
{name:'Шраги с гантелями сидя с опорой (2 × 8 кг)',group:'Спина',subgroup:'Трапеции',equipment:['db8'],perHand:true,rest:75,sets:[[8,10]],movement:'Подъём плеч',note:'Фиксированные гантели по 8 кг; только без рывков.'},
{name:'Молотковые сгибания сидя с гантелями (2 × 8 кг)',group:'Бицепс',subgroup:'Плечевая',equipment:['db8'],perHand:true,rest:75,sets:[[8,10]],movement:'Сгибание локтя нейтральным хватом'},
{name:'Сгибание ног лёжа на полотенцах',group:'Ноги',subgroup:'Задняя поверхность бедра',equipment:['mat'],rest:75,sets:[[0,8]],movement:'Сгибание колена',note:'На гладкой поверхности; сокращай амплитуду при потере контроля таза.'},
{name:'Изометрическое разгибание колена сидя',group:'Ноги',subgroup:'Квадрицепсы',equipment:[],rest:45,sets:[[0,20]],movement:'Изометрия колена',category:'activity',note:'Удержание без дополнительного веса; прекрати при дискомфорте.'},
{name:'Вставание со стула без веса',group:'Ноги',subgroup:'Квадрицепсы',equipment:[],rest:60,sets:[[0,10]],movement:'Вставание со стула',note:'Контролируемо, с устойчивой опорой; прекрати при дискомфорте.'}
];
[...gym58,...home58].forEach(x=>{if(!defaults.some(d=>d.name.toLowerCase()===x.name.toLowerCase()))defaults.push({...x,sets:x.sets.map(s=>s.slice())})});
home58.forEach(x=>{const arr=window.IRONLOG_5?.homeExercises;if(arr&&!arr.some(y=>y.name.toLowerCase()===x.name.toLowerCase()))arr.push(x)});
const baseCanonical58=window.IRONLOG_5?.canonicalMuscles;
if(baseCanonical58)window.IRONLOG_5.canonicalMuscles=function(name,group=''){
 const rows=baseCanonical58(name,group)||[],n=String(name||'').toLowerCase();
 if(/молот|hammer/.test(n)){const x=rows.find(y=>y.muscle==='Плечевая');if(x)x.role='direct';else rows.push({group:'Руки',muscle:'Плечевая',role:'direct'})}
 if(/тяга гантели одной рукой/.test(n)&&!/с опорой/.test(n)){for(let i=rows.length-1;i>=0;i--)if(rows[i].muscle==='Ромбовидные')rows.splice(i,1)}
 if(/тяга гантели одной рукой с опорой/.test(n)&&!rows.some(x=>x.muscle==='Ромбовидные'&&x.role==='direct'))rows.push({group:'Спина',muscle:'Ромбовидные',role:'direct'});
 if(/разгибание колена сидя|вставание со стула/.test(n)&&!rows.some(x=>x.muscle==='Квадрицепсы'&&x.role==='direct'))rows.push({group:'Ноги',muscle:'Квадрицепсы',role:'direct'});
 if(/incline press \(plate-loaded\)|pec fly \(plate-loaded\)/.test(n)&&!rows.some(x=>x.muscle==='Большая грудная'&&x.role==='direct'))rows.push({group:'Грудь',muscle:'Большая грудная',role:'direct'});
 if(/reverse fly \(plate-loaded\)/.test(n)&&!rows.some(x=>x.muscle==='Задняя дельта'&&x.role==='direct'))rows.push({group:'Плечи',muscle:'Задняя дельта',role:'direct'});
 if(/cable fly|cable crossover|pec fly|decline chest press|converging chest press/.test(n)&&!rows.some(x=>x.muscle==='Большая грудная'&&x.role==='direct'))rows.push({group:'Грудь',muscle:'Большая грудная',role:'direct'});
 if(/cable rear delt fly/.test(n)&&!rows.some(x=>x.muscle==='Задняя дельта'&&x.role==='direct'))rows.push({group:'Плечи',muscle:'Задняя дельта',role:'direct'});
 if(/preacher curl|biceps curl|cable biceps curl/.test(n)&&!rows.some(x=>x.muscle==='Бицепс'&&x.role==='direct'))rows.push({group:'Руки',muscle:'Бицепс',role:'direct'});
 if(/triceps pressdown|overhead cable triceps|assisted dip/.test(n)&&!rows.some(x=>x.muscle==='Трицепс'&&x.role==='direct'))rows.push({group:'Руки',muscle:'Трицепс',role:'direct'});
 if(/assisted pull-up/.test(n)&&!rows.some(x=>x.muscle==='Широчайшие'&&x.role==='direct'))rows.push({group:'Спина',muscle:'Широчайшие',role:'direct'});
 if(/high row machine/.test(n)&&!rows.some(x=>x.muscle==='Широчайшие'&&x.role==='direct'))rows.push({group:'Спина',muscle:'Широчайшие',role:'direct'});
 if(/hip abduction/.test(n)&&!rows.some(x=>x.muscle==='Ягодичные'&&x.role==='direct'))rows.push({group:'Ягодицы',muscle:'Ягодичные',role:'direct'});
 if(/hip adduction/.test(n)&&!rows.some(x=>x.muscle==='Приводящие мышцы'&&x.role==='direct'))rows.push({group:'Ноги',muscle:'Приводящие мышцы',role:'direct'});
 if(/pallof press/.test(n)&&!rows.some(x=>x.muscle==='Косые мышцы живота'&&x.role==='direct'))rows.push({group:'Пресс',muscle:'Косые мышцы живота',role:'direct'});
 return rows;
};
const oldCal58=plans.findIndex(x=>x.id==='strength-calibration');if(oldCal58>=0)plans.splice(oldCal58,1);
if(window.IRONLOG_5)window.IRONLOG_5.calibrationItems=[];
if(typeof ironlogSquatProjection==='function')ironlogSquatProjection=()=>({status:'insufficient',label:'Не используется как тест силы',reason:'Прежняя модель требовала 10ПМ в жиме ногами 45°. Этот предельный тест удалён из стартовой калибровки и не используется для назначения рабочих весов.'});
const baseBuild58=buildExercise;
function sessions58(name){
 const key=canonicalExerciseName(name).toLowerCase(),out=[];
 (db.history||[]).forEach((h,i)=>{
  const raw=(h.ex||[]).find(x=>canonicalExerciseName(exName(x)||'').toLowerCase()===key);if(!raw)return;
  const detail=(h.details||[]).find(x=>canonicalExerciseName(x.name||'').toLowerCase()===key);
  const src=detail?.sets?.length?detail.sets:(Array.isArray(raw)?raw[1]||[]:raw.sets||[]);
  const sets=src.map(s=>Array.isArray(s)?{weight:Number(s[0])||0,reps:Number(s[1])||0,done:true}:{...s,weight:Number(s.weight)||0,reps:Number(s.reps)||0}).filter(s=>s.done!==false&&!s.warmup&&s.type!=='warmup'&&s.reps>0);
  if(sets.length)out.push({date:workoutDate(h),id:h.id||String(i),sets});
 });
 return out.sort((a,b)=>a.date.localeCompare(b.date)||String(a.id).localeCompare(String(b.id)));
}
function buildExercise58(name){
 const old=baseBuild58(name),rows=sessions58(name),p=db.profile||{};
 if(!rows.length){
  if(p.onboardingComplete){const w=Number(p.startingLoads?.[name])||0;old.sets=Array.from({length:3},()=>({weight:w,reps:8,done:false}));old.note=[old.note,w?'Начальный рабочий вес введён в профиле.':'Нет личной истории этого упражнения: начни с лёгкого пробного веса на 8–10 повторов с запасом 2–3 повторения.'].filter(Boolean).join(' ')}
  return old;
 }
 const last=rows.at(-1),prev=rows.at(-2),iso=/сгибан|разгибан|махи|подъ[её]м.*сторон|разведен|reverse fly|curl|shrug|шраг|икр/i.test(name),cap=iso?15:10,floor=iso?10:6;
 const same=a=>a.length>=2&&a.every(s=>s.weight===a[0].weight&&s.weight>=0);
 const top=a=>same(a)&&a.every(s=>s.reps>=cap&&Number.isFinite(Number(s.rir))&&Number(s.rir)>=2);
 const meta58=library().find(x=>x.name.toLowerCase()===String(name).toLowerCase()),fixedLoad58=db.profile?.trainingMode==='home'||last.sets[0].weight===0||meta58?.category==='activity';
 let sets=last.sets.map(s=>({weight:s.weight,reps:s.reps,done:false}));
 if(prev&&top(last.sets)&&top(prev.sets)){if(fixedLoad58){const nextReps=Math.min(20,Math.max(...last.sets.map(s=>s.reps))+1);sets=last.sets.map(s=>({weight:s.weight,reps:nextReps,done:false}));old.note=[old.note,'Оборудование/нагрузка фиксированы: после двух успешных занятий прогрессия идёт через +1 повторение, без выдуманного увеличения веса.'].filter(Boolean).join(' ')}else{const w=last.sets[0].weight,step=w<=10?.5:w<=30?1:2.5;sets=last.sets.map(s=>({weight:Math.round((s.weight+step)*2)/2,reps:floor,done:false}));old.note=[old.note,'Двойная прогрессия: две последние тренировки завершены на верхней границе ('+cap+') с RIR ≥ 2; вес повышен на '+step+' кг.'].filter(Boolean).join(' ')}}
 else old.note=[old.note,'Вес взят из истории именно этого упражнения. Для автоматического повышения нужны два последовательных занятия на верхней границе повторений с RIR ≥ 2.'].filter(Boolean).join(' ');
 old.sets=sets;return old;
}
buildExercise=buildExercise58;
function onboardingList58(){
 return db.profile?.trainingMode==='home'?
 [['Жим гантелей лёжа на полу','Жим гантелей лёжа на полу'],['Тяга гантели одной рукой с опорой','Тяга гантели одной рукой с опорой'],['Жим гантелей вверх сидя','Жим гантелей вверх сидя'],['Шраги с гантелями сидя с опорой (2 × 8 кг)','Шраги с гантелями'],['Молотковые сгибания сидя с гантелями (2 × 8 кг)','Молотковые сгибания']]:
 [['Chest Press','Жим от груди в тренажёре'],['Верхняя тяга к груди (Pulldown)','Верхняя тяга'],['Hammer Low Row','Горизонтальная тяга с упором'],['Shoulder Press','Жим плечами'],['Разгибание ног в тренажёре','Разгибание ног'],['Сгибание ног сидя в тренажёре','Сгибание ног']];
}
function openSetup58(){
 const p=db.profile||{},fields=onboardingList58();
 const inputs=fields.map(([name,label])=>'<div><label>'+esc58(label)+' · кг '+(/гантел|молотков|шраги/i.test(name)?'(на одну гантель)':'')+'</label><input type="number" step=".5" min="0" data-start58="'+esc58(name)+'" value="'+esc58(p.startingLoads?.[name]??'')+'" placeholder="Не задано"></div>').join('');
 openModal('<div class="row"><h2>Профиль атлета и стартовые веса</h2><button class="ghost" id="modalClose">×</button></div><div class="small muted">Пол, возраст и масса тела сохраняются в профиле, но не используются для выдумывания рабочих килограммов. Вес калибруется по конкретному упражнению.</div><div class="grid" style="margin-top:10px"><div><label>Пол</label><select id="on58Sex"><option value="">Не указан</option><option value="male">Мужской</option><option value="female">Женский</option><option value="other">Другой / не указывать</option></select></div><div><label>Возраст</label><input id="on58Age" type="number" min="14" max="100" value="'+esc58(p.age||'')+'"></div><div><label>Рост, см</label><input id="on58Height" type="number" min="100" max="230" value="'+esc58(p.height||'')+'"></div><div><label>Вес, кг</label><input id="on58Weight" type="number" min="30" max="300" step=".1" value="'+esc58(p.weight||'')+'"></div><div><label>Жир, % (необязательно)</label><input id="on58Fat" type="number" min="2" max="70" step=".1" value="'+esc58(p.bodyFat||'')+'"></div><div><label>Опыт</label><select id="on58Experience"><option value="">Не указан</option><option value="beginner">Новичок</option><option value="under1">До 1 года</option><option value="1to3">1–3 года</option><option value="3plus">Более 3 лет</option></select></div></div><div class="section">Стартовые веса · '+(p.trainingMode==='home'?'дом':'зал')+'</div><div class="small muted">Вводи только знакомые рабочие веса для точного упражнения. Остальные оставь пустыми — программа не будет переносить килограммы с другого тренажёра.</div>'+inputs+'<button id="on58Save" style="width:100%;margin-top:12px">Сохранить параметры и веса</button><button class="secondary" id="on58Test" style="width:100%;margin-top:8px">Сохранить и пройти калибровочную тренировку</button><button class="ghost" id="on58Later" style="width:100%;margin-top:6px">Позже</button>');
 const saveValues=()=>{
  const vals={on58Age:[14,100],on58Height:[100,230],on58Weight:[30,300],on58Fat:[2,70]};
  for(const [id,range] of Object.entries(vals)){const el=$('#'+id);if(el.value&&!(Number(el.value)>=range[0]&&Number(el.value)<=range[1])){alert('Проверь значение: '+id);return false}}
  p.sex=$('#on58Sex').value;p.age=$('#on58Age').value?Number($('#on58Age').value):'';p.height=$('#on58Height').value?Number($('#on58Height').value):'';p.weight=$('#on58Weight').value?Number($('#on58Weight').value):'';p.bodyFat=$('#on58Fat').value?Number($('#on58Fat').value):'';p.experience=$('#on58Experience').value;p.startingLoads=p.startingLoads||{};
  document.querySelectorAll('[data-start58]').forEach(el=>{const v=Number(el.value);if(el.value.trim()&&v>0)p.startingLoads[el.dataset.start58]=v;else delete p.startingLoads[el.dataset.start58]});
  p.onboardingComplete=true;p.needsOnboarding=false;db.profile=p;save();return true;
 };
 $('#on58Save').onclick=()=>{if(saveValues()){$('#appModal')?.remove();render()}};
 $('#on58Test').onclick=()=>{if(saveValues()){$('#appModal')?.remove();startCalibration58()}};
 $('#on58Later').onclick=()=>$('#appModal')?.remove();
}
function startCalibration58(){
 const homeMode=db.profile?.trainingMode==='home',names=homeMode?['Жим гантелей лёжа на полу','Тяга гантели одной рукой с опорой','Жим гантелей вверх сидя','Шраги с гантелями сидя с опорой (2 × 8 кг)','Молотковые сгибания сидя с гантелями (2 × 8 кг)','Сгибание ног лёжа на полотенцах']:['Chest Press','Верхняя тяга к груди (Pulldown)','Hammer Low Row','Shoulder Press','Разгибание ног в тренажёре','Сгибание ног сидя в тренажёре'];
 const ex=names.map(name=>{const m=library().find(x=>x.name.toLowerCase()===name.toLowerCase())||{};return{name:name,group:m.group||classifyExercise(name),subgroup:m.subgroup,rest:m.rest||90,category:m.category||'strength',equipment:m.equipment,perHand:!!m.perHand,note:[m.note,'Перед рабочим подходом сделай лёгкую разминку. Калибровка: подбери вес на 6 чистых повторений с запасом около 2 повторений (RIR 2). Без максимума и отказа.'].filter(Boolean).join(' '),sets:[{weight:Number(db.profile?.startingLoads?.[name])||0,reps:6,done:false,rir:''}]}});
 db.active={id:'calibration_'+Date.now().toString(36),date:todayISO(),name:'Калибровка рабочих весов',focus:'6 повторов, RIR около 2; без 1ПМ и отказа.',trainingMode:homeMode?'home':'gym',calibration:true,ex:ex};save();tab='workout';render();
}
const oldCreate58=typeof createAthlete==='function'?createAthlete:null;
if(oldCreate58)createAthlete=function(){oldCreate58();if(db.history?.length===0){db.profile.needsOnboarding=true;save();openSetup58()}};
const oldHome58=home;
home=function(){let html=oldHome58();if(!db.profile?.onboardingComplete)html='<div class="card v58-onboarding"><b>Настройка атлета</b><div class="small muted">Основные параметры, исходные веса и индивидуальная прогрессия.</div><button id="ironlog58Onboard" style="width:100%;margin-top:10px">Заполнить профиль и откалибровать веса</button></div>'+html;return html};
const oldBind58=bind;bind=function(){oldBind58();$('#ironlog58Onboard')?.addEventListener('click',openSetup58)};
function addQueued58(){
 const pending=(db.nextPlanSuggestions||[]).slice(),remain=[];
 pending.forEach(item=>{
  const meta=library().find(x=>x.name.toLowerCase()===String(item.name).toLowerCase()),homeMode=db.profile?.trainingMode==='home',equipment=new Set(db.profile?.homeEquipment||[]);
  if(homeMode&&meta&&(meta.equipment||[]).length&&!meta.equipment.some(id=>equipment.has(id))){remain.push(item);return}
  const ex=buildExercise(item.name);if(meta){ex.group=meta.group||ex.group;ex.subgroup=meta.subgroup;ex.category=meta.category||'strength';ex.equipment=meta.equipment;ex.perHand=!!meta.perHand;ex.note=[ex.note,meta.note].filter(Boolean).join(' ')}
  const count=Math.max(1,Math.min(3,Number(item.setsToAdd)||2)),sets=Array.from({length:count},()=>({weight:Number(ex.sets?.[0]?.weight)||0,reps:10,done:false,rir:''}));
  const existing=db.active.ex.find(x=>canonicalExerciseName(x.name).toLowerCase()===canonicalExerciseName(item.name).toLowerCase());
  if(existing)existing.sets.push(...sets);else{ex.sets=sets;db.active.ex.push(ex)}
 });
 db.nextPlanSuggestions=remain;
}
let promptedActive58=null;
function promptQueued58(){
 if(!db.active||!(db.nextPlanSuggestions||[]).length||$('#appModal'))return;
 const q=db.nextPlanSuggestions.slice(),muscles=[...new Set(q.map(x=>x.subgroup||x.group).filter(Boolean))];
 openModal('<div class="row"><h2>Заготовленные подходы</h2><span class="pill">'+q.length+' упражн.</span></div><div class="small muted">В контроле мышечного баланса сохранены дополнительные подходы. Добавить их в эту тренировку?</div><div class="card">'+q.map(x=>'<div class="listitem"><b>'+esc58(x.name)+'</b><div class="small muted">'+esc58(x.subgroup||x.group||'Мышца не указана')+' · '+Math.max(1,Math.min(3,Number(x.setsToAdd)||2))+' подхода</div></div>').join('')+'</div><div class="small muted">Мышцы: '+muscles.map(esc58).join(', ')+'</div><button id="on58AddQueued" style="width:100%;margin-top:10px">Добавить в тренировку</button><button class="secondary" id="on58SkipQueued" style="width:100%;margin-top:8px">Не добавлять</button><button class="ghost" id="on58LaterQueued" style="width:100%;margin-top:4px">Решить позже</button>');
 $('#on58AddQueued').onclick=()=>{addQueued58();save();$('#appModal')?.remove();render();if(db.nextPlanSuggestions?.length)alert('Часть упражнений оставлена в очереди: для них сейчас нет доступного оборудования.')};
 $('#on58SkipQueued').onclick=()=>{db.nextPlanSuggestions=[];save();$('#appModal')?.remove();render()};
 $('#on58LaterQueued').onclick=()=>$('#appModal')?.remove();
}
const oldRender58=render;
render=function(){oldRender58();if(tab==='workout'&&db.active&&(db.nextPlanSuggestions||[]).length&&promptedActive58!==db.active){promptedActive58=db.active;const active=db.active;setTimeout(()=>{if(db.active===active&&tab==='workout')promptQueued58()},0)}};
const oldStartPlan58=startPlan;
startPlan=function(id){if(id==='strength-calibration'){openSetup58();return}const q=(db.nextPlanSuggestions||[]).slice();if(!q.length){oldStartPlan58(id);return}db.nextPlanSuggestions=[];oldStartPlan58(id);db.nextPlanSuggestions=q;if(db.active)save();if(db.active&&tab==='workout')render()};
const oldFinish58=finishWorkout;
finishWorkout=function(){const before=db.history.length,cal=db.active?.name==='Калибровка рабочих весов';oldFinish58();if(cal&&db.history.length>before){const h=db.history.slice(before).find(x=>x.name==='Калибровка рабочих весов')||db.history.at(-1);db.profile.startingLoads=db.profile.startingLoads||{};(h?.details||[]).forEach(d=>{const s=(d.sets||[]).filter(x=>x.done!==false&&!x.warmup&&x.type!=='warmup'&&Number(x.weight)>0);if(s.length)db.profile.startingLoads[d.name]=Number(s.at(-1).weight)});save()}};
async function openPhotoNavigator58(id){
 const photos=photoList().slice().reverse(),start=photos.findIndex(x=>x.id===id);if(start<0)return;
 let index=start,url=null,closed=false;const host=document.createElement('div');host.id='photoLightbox';host.className='photo-lightbox';
 host.innerHTML='<button type="button" class="photo-lightbox-close" aria-label="Закрыть">×</button><button type="button" class="photo-nav photo-nav-prev" aria-label="Предыдущее фото">‹</button><img class="photo-nav-image" alt="Фото прогресса"><button type="button" class="photo-nav photo-nav-next" aria-label="Следующее фото">›</button><div class="photo-lightbox-caption"></div>';document.body.appendChild(host);
 const img=host.querySelector('.photo-nav-image'),cap=host.querySelector('.photo-lightbox-caption'),prev=host.querySelector('.photo-nav-prev'),next=host.querySelector('.photo-nav-next');
 const close=()=>{if(closed)return;closed=true;host.remove();document.removeEventListener('keydown',keys);if(url)URL.revokeObjectURL(url)};
 async function show(){const m=photos[index],r=await photoGet(m.id);if(closed)return;if(!r?.blob){cap.textContent='Фото не найдено';return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(r.blob);img.src=url;const angle={front:'спереди',side:'сбоку',back:'сзади'}[m.angle]||m.angle||'';cap.textContent=v36DateDisplay(m.date)+' · '+angle+' · '+(index+1)+' из '+photos.length;prev.disabled=index===0;next.disabled=index===photos.length-1}
 const move=d=>{if(index+d<0||index+d>=photos.length)return;index+=d;show()};
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);host.querySelector('.photo-lightbox-close').onclick=close;host.addEventListener('click',e=>{if(e.target===host)close()});
 let touchX=null;host.addEventListener('touchstart',e=>{touchX=e.changedTouches?.[0]?.clientX??null},{passive:true});host.addEventListener('touchend',e=>{if(touchX===null)return;const dx=(e.changedTouches?.[0]?.clientX??touchX)-touchX;touchX=null;if(Math.abs(dx)>45)move(dx<0?1:-1)},{passive:true});
 const keys=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowLeft')move(-1);else if(e.key==='ArrowRight')move(1)};document.addEventListener('keydown',keys);await show();
}
photoViewById=function(id){openPhotoNavigator58(id).catch(()=>alert('Не удалось открыть фото'))};
const style=document.createElement('style');style.textContent='.v58-onboarding{border-color:var(--accent);margin-bottom:12px}.photo-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:44px;height:58px;padding:0;border-radius:12px;background:rgba(30,40,55,.82);color:#fff;border:1px solid rgba(255,255,255,.3);font-size:38px;line-height:1}.photo-nav-prev{left:8px}.photo-nav-next{right:8px}.photo-nav:disabled{opacity:.22}.photo-lightbox .photo-nav-image{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}@media(max-width:480px){.photo-nav{width:38px;height:52px;font-size:32px}.photo-nav-prev{left:4px}.photo-nav-next{right:4px}}';document.head.appendChild(style);
window.IRONLOG_58={version:'5.8.7',gymCoverage:()=>{const names=['Большая грудная','Широчайшие','Ромбовидные','Трапеции','Передняя дельта','Средняя дельта','Задняя дельта','Бицепс','Трицепс','Плечевая','Квадрицепсы','Задняя поверхность бедра','Ягодичные','Икроножные','Прямая мышца живота','Косые мышцы живота','Поперечная мышца живота','Разгибатели позвоночника'];return names.map(m=>({muscle:m,exercise:library().find(x=>(window.IRONLOG_5?.canonicalMuscles?.(x.name)||[]).some(y=>y.muscle===m&&y.role==='direct'))?.name||null,automatic:m!=='Разгибатели позвоночника'}))},openOnboarding:openSetup58,startCalibration:startCalibration58,photoOpenNavigator:openPhotoNavigator58};
})();