/* IronLog 5.5.1 — muscle-balance dashboard, history comments and responsive history cards. */
(function(){
'use strict';
const KEY_IDEAS='ironlog_ideas_v55';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rawName=x=>Array.isArray(x)?String(x[0]||''):String(x?.name||'');
const rawSets=x=>Array.isArray(x)?(x[1]||[]).map(s=>({weight:Number(s[0])||0,reps:Number(s[1])||0,done:true})):((x?.sets||[]).map(s=>({...s,weight:Number(s.weight)||0,reps:Number(s.reps)||0})));
const detailFor=(h,n)=>(h.details||[]).find(d=>canonicalExerciseName(d.name||'').toLowerCase()===canonicalExerciseName(n).toLowerCase());
function historyExercise(h,raw){const n=rawName(raw),d=detailFor(h,n);return{name:n,group:d?.group||raw?.group||classifyExercise(n),note:d?.note||raw?.note||'',rest:Number(d?.rest||raw?.rest)||90,sets:(d?.sets?.length?d.sets:rawSets(raw)).map(s=>({...s,weight:Number(s.weight??s[0])||0,reps:Number(s.reps??s[1])||0,done:s.done!==false}))}}
function historySetCount(h){return(h.ex||[]).reduce((a,x)=>a+historyExercise(h,x).sets.filter(s=>s.done!==false&&!s.warmup&&s.type!=='warmup'&&s.reps>0).length,0)}
function toHistoryRecord(h,items){const clean=items.map(x=>({...x,sets:x.sets.map(s=>({...s,weight:Number(s.weight)||0,reps:Number(s.reps)||0})).filter(s=>s.reps>0)})).filter(x=>x.name.trim()&&x.sets.length);return {...h,ex:clean.map(x=>[canonicalExerciseName(x.name),x.sets.filter(s=>s.done!==false).map(s=>[s.weight,s.reps])]),details:clean.map(x=>({name:canonicalExerciseName(x.name),group:x.group||classifyExercise(x.name),note:x.note||'',rest:Number(x.rest)||90,sets:x.sets.map(s=>({...s}))}))}}
function renderHistory55(){
 const rows=(db.history||[]).map((h,i)=>({h,i})).sort((a,b)=>String(b.h.date).localeCompare(String(a.h.date))||b.i-a.i);
 const cards=rows.map(({h,i})=>{
  const exercises=(h.ex||[]).map(raw=>{
   const x=historyExercise(h,raw);
   const sets=x.sets.filter(s=>s.done!==false).map(s=>`${s.weight}×${s.reps}${s.rir!==undefined&&s.rir!==''?' · RIR '+esc(s.rir):''}${s.note?` · <span class=\"history-set-note\">${esc(s.note)}</span>`:''}`).join(', ');
   return `<div class="listitem"><b>${esc(x.name)}</b><div>${sets}</div>${x.note?`<div class=\"small muted history-ex-note\">${esc(x.note)}</div>`:''}</div>`;
  }).join('');
  return `<div class="card"><div class="row"><div><b>${esc(h.name||'Тренировка')}</b><div class="muted small">${fmtDate(h.date)}</div></div><span class="pill">${historySetCount(h)} подходов</span></div><label class="small"><input type="checkbox" data-merge-index="${i}"> Выбрать для объединения</label>${h.sessionFeeling?`<div class="small status-good">Самочувствие: ${esc(h.sessionFeeling)}</div>`:''}<div class="muted small" style="margin-top:8px">${exercises}</div><div class="history-footer"><span class="small muted history-volume">Объём: ${volume(h.ex).toLocaleString('ru-RU')} кг×повторы</span><div class="history-actions"><button class="secondary" data-edit-history="${i}">Редактировать</button><button class="secondary" data-report="${i}">Отчёт</button><button class="ghost" data-delete="${i}">Удалить</button></div></div></div>`;
 }).join('');
 return `<h2>История тренировок</h2><div class="card"><div class="row"><b>Объединение записей</b><button class="secondary" id="mergeHistory">Объединить выбранные</button></div><div class="small muted">Отметь ровно две записи. Перед объединением будет показано подтверждение.</div></div>${cards||'<div class="card muted">История пока пуста.</div>'}`;
}
let editIndex=-1,editDraft=[];
function drawHistoryEditor(){
const h=db.history[editIndex];if(!h)return;
const cards=editDraft.map((x,i)=>{
 const sets=x.sets.map((s,j)=>`<div class="set"><span>${j+1}</span><input type="number" step=".5" data-h55-set="${i},${j}" data-field="weight" value="${s.weight}"><input type="number" data-h55-set="${i},${j}" data-field="reps" value="${s.reps}"><input type="number" min="0" max="10" data-h55-set="${i},${j}" data-field="rir" placeholder="RIR" value="${esc(s.rir??'')}"><div class="row"><input type="checkbox" data-h55-set="${i},${j}" data-field="done" ${s.done!==false?'checked':''}><button class="ghost" data-h55-del-set="${i},${j}">×</button></div><input class="history-comment-input" type="text" data-h55-set="${i},${j}" data-field="note" value="${esc(s.note||'')}" placeholder="Комментарий к подходу"></div>`).join('');
 const groups=['Грудь','Спина','Плечи','Бицепс','Трицепс','Ноги','Ягодицы','Икры','Пресс','Другое'].map(g=>`<option ${g===x.group?'selected':''}>${g}</option>`).join('');
 return `<div class="exercise"><div class="row"><b>${esc(x.name)}</b><button class="danger" data-h55-del-ex="${i}">Удалить упражнение</button></div><label>Название</label><input data-h55-ex="${i}" data-field="name" value="${esc(x.name)}"><div class="grid"><div><label>Группа</label><select data-h55-ex="${i}" data-field="group">${groups}</select></div><div><label>Отдых, сек</label><input type="number" data-h55-ex="${i}" data-field="rest" value="${x.rest}"></div></div><label>Заметка</label><input data-h55-ex="${i}" data-field="note" value="${esc(x.note)}">${sets}<button class="secondary" data-h55-add-set="${i}" style="width:100%">＋ Добавить подход</button></div>`;
}).join('');
const options=library().map(x=>`<option value="${esc(x.name)}">${esc(x.name)} · ${esc(x.group||'')}</option>`).join('');
const html=`<div class="row"><h2>Редактирование тренировки</h2><button class="ghost" id="modalClose">×</button></div><label>Название</label><input id="h55Name" value="${esc(h.name||'')}"><label>Дата</label><input id="h55Date" type="date" value="${esc(String(h.date||'').slice(0,10))}"><label>Фокус</label><input id="h55Focus" value="${esc(h.focus||'')}">${cards}<div class="card"><b>Добавить упражнение</b><label>Из библиотеки</label><select id="h55Library"><option value="">Выбрать упражнение…</option>${options}</select><label>Или создать новое</label><input id="h55NewName" placeholder="Название нового упражнения"><button class="secondary" id="h55AddExercise" style="width:100%;margin-top:8px">Добавить упражнение</button></div><button id="h55Save" style="width:100%">Сохранить изменения</button>`;
openModal(html);
$('#h55Save').onclick=()=>{const name=$('#h55Name').value.trim(),date=$('#h55Date').value;if(!name||!date){alert('Укажи название и дату тренировки');return}const next=toHistoryRecord({...h,name,date,focus:$('#h55Focus').value.trim()},editDraft);if(!next.ex.length){alert('Нельзя сохранить тренировку без упражнений с подходами');return}db.history[editIndex]=next;save();$('#appModal')?.remove();render()};
$('#h55AddExercise').onclick=()=>{const name=$('#h55NewName').value.trim()||$('#h55Library').value;if(!name){alert('Выбери или введи упражнение');return}const known=library().find(x=>x.name.toLowerCase()===name.toLowerCase());if(!known)rememberExercise({name,group:classifyExercise(name)});editDraft.push({name,group:known?.group||classifyExercise(name),note:'',rest:known?.rest||90,sets:[{weight:0,reps:10,done:true}]});drawHistoryEditor()};
$('#appModal').onclick=e=>{const t=e.target,ex=t.dataset.h55DelEx,ds=t.dataset.h55DelSet,as=t.dataset.h55AddSet;if(ex!==undefined){if(confirm('Удалить упражнение и все его подходы из этой тренировки?')){editDraft.splice(+ex,1);drawHistoryEditor()}}else if(ds){const [i,j]=ds.split(',').map(Number);editDraft[i]?.sets.splice(j,1);drawHistoryEditor()}else if(as!==undefined){editDraft[+as].sets.push({weight:0,reps:10,done:true});drawHistoryEditor()}};
$('#appModal').onchange=e=>{const t=e.target;if(t.dataset.h55Ex!==undefined){const x=editDraft[+t.dataset.h55Ex];x[t.dataset.field]=t.dataset.field==='rest'?Number(t.value)||90:t.value}else if(t.dataset.h55Set){const [i,j]=t.dataset.h55Set.split(',').map(Number),s=editDraft[i]?.sets[j];if(s){const k=t.dataset.field;s[k]=k==='done'?t.checked:(k==='rir'&&t.value===''?undefined:k==='weight'||k==='reps'?Number(t.value)||0:t.value)}}};
}
function openHistoryEditor(i){const h=db.history[i];if(!h)return;editIndex=i;editDraft=(h.ex||[]).map(x=>historyExercise(h,x));drawHistoryEditor()}
function mergeHistoryRecords(){const ids=[...document.querySelectorAll('[data-merge-index]:checked')].map(x=>Number(x.dataset.mergeIndex));if(ids.length!==2){alert('Выбери ровно две тренировки для объединения.');return}const [a,b]=ids.sort((x,y)=>x-y),ha=db.history[a],hb=db.history[b];if(!ha||!hb||a===b)return;const label=`${fmtDate(ha.date)} — ${ha.name||'Тренировка'}\n${fmtDate(hb.date)} — ${hb.name||'Тренировка'}`;if(!confirm(`Объединить две записи в одну?\n\n${label}\n\nИсходные записи будут заменены объединённой.`))return;const combined={...ha,id:ha.id||`merged-${Date.now()}`,date:String(ha.date||hb.date)<String(hb.date||ha.date)?ha.date:hb.date,name:`${ha.name||'Тренировка'} + ${hb.name||'Тренировка'}`,durationMin:(Number(ha.durationMin)||0)+(Number(hb.durationMin)||0),focus:[ha.focus,hb.focus].filter(Boolean).join(' + '),sessionFeeling:[ha.sessionFeeling,hb.sessionFeeling].filter(Boolean).join(' / '),mergedFrom:[...(ha.mergedFrom||[]),ha.id||null,...(hb.mergedFrom||[]),hb.id||null].filter(Boolean),ex:[],details:[]};[ha,hb].forEach(h=>(h.ex||[]).forEach(raw=>{const x=historyExercise(h,raw),key=canonicalExerciseName(x.name).toLowerCase(),existing=combined.details.find(d=>canonicalExerciseName(d.name).toLowerCase()===key);if(existing){existing.sets.push(...x.sets);existing.note=[existing.note,x.note].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' / ')}else combined.details.push({name:canonicalExerciseName(x.name),group:x.group,note:x.note,rest:x.rest,sets:x.sets})}));combined.ex=combined.details.map(d=>[d.name,d.sets.filter(s=>s.done!==false).map(s=>[s.weight,s.reps])]);db.history.splice(b,1);db.history.splice(a,1,combined);save();render()}
function readIdeas(){try{const x=JSON.parse(localStorage.getItem(KEY_IDEAS)||'[]');return Array.isArray(x)?x:[]}catch(e){return[]}}
function saveIdeas(x){localStorage.setItem(KEY_IDEAS,JSON.stringify(x))}
function ideasMarkup(){const rows=readIdeas();return `<div class="section">Идеи и пожелания</div><div class="card"><div id="h55Ideas">${rows.map((x,i)=>`<div class="listitem"><input data-idea-edit="${i}" value="${esc(x)}"><button class="ghost" data-idea-del="${i}">Удалить</button></div>`).join('')}</div><textarea id="h55IdeaNew" rows="2" placeholder="Записать идею или пожелание"></textarea><div class="grid"><button class="secondary" id="h55IdeaAdd">Добавить</button><button class="secondary" id="h55IdeaCopy">Копировать все</button></div><div class="small muted">Заметки хранятся локально в этом браузере и не отправляются автоматически.</div></div>`}
function bindIdeas(){const add=$('#h55IdeaAdd');if(add)add.onclick=()=>{const v=$('#h55IdeaNew').value.trim();if(!v)return;const a=readIdeas();a.push(v);saveIdeas(a);render()};const copy=$('#h55IdeaCopy');if(copy)copy.onclick=()=>copyText(readIdeas().map((x,i)=>`${i+1}. ${x}`).join('\n')||'Идей пока нет.');document.querySelectorAll('[data-idea-edit]').forEach(el=>el.onchange=()=>{const a=readIdeas();a[+el.dataset.ideaEdit]=el.value;saveIdeas(a)});document.querySelectorAll('[data-idea-del]').forEach(el=>el.onclick=()=>{const a=readIdeas();a.splice(+el.dataset.ideaDel,1);saveIdeas(a);render()})}
let editingPlan55=-1;
function planToText55(p){return [p.name||'План',`Фокус: ${p.focus||p.name||'План'}`,'',...(p.items||[]).flatMap(x=>[x.note?`${x.name} (${x.note})`:x.name,...(x.sets||[]).map(s=>`• ${s.weight} кг × ${s.repMin?`${s.repMin}–${s.reps}`:s.reps}${s.note?` (${s.note})`:''}`),''])].join('\n')}
function savedPlansMarkup(){const plans=Array.isArray(db.savedPlans)?db.savedPlans:[];return `<div class="section">Сохранённые планы</div><div class="card"><textarea id="h55PlanText" rows="4" placeholder="Вставь текст плана от ИИ"></textarea><button class="secondary" id="h55PlanSave" style="width:100%">Сохранить план</button>${plans.map((p,i)=>`<div class="listitem"><b>${esc(p.name)}</b><div class="small muted">${(p.items||[]).length} упражнений</div><div class="row"><button class="secondary" data-plan-start="${i}">Начать</button><button class="secondary" data-plan-edit="${i}">Изменить</button><button class="ghost" data-plan-del="${i}">Удалить</button></div></div>`).join('')}</div>`}
function bindPlans(){const b=$('#h55PlanSave');if(b)b.onclick=()=>{const parsed=parseWorkoutText($('#h55PlanText').value);if(!parsed.ok){alert(parsed.error);return}db.savedPlans??=[];parsed.items.forEach(x=>rememberExercise(x));const item={name:parsed.name,focus:parsed.focus,items:parsed.items.map(x=>({...x,sets:x.sets.map(s=>({...s}))})),createdAt:new Date().toISOString()};if(editingPlan55>=0&&db.savedPlans[editingPlan55])db.savedPlans[editingPlan55]=item;else db.savedPlans.push(item);editingPlan55=-1;save();render()};document.querySelectorAll('[data-plan-edit]').forEach(b=>b.onclick=()=>{editingPlan55=+b.dataset.planEdit;$('#h55PlanText').value=planToText55(db.savedPlans[editingPlan55]);$('#h55PlanSave').textContent='Сохранить изменения плана';$('#h55PlanText').scrollIntoView({behavior:'smooth',block:'center'})});document.querySelectorAll('[data-plan-start]').forEach(b=>b.onclick=()=>{const p=db.savedPlans?.[+b.dataset.planStart];if(!p)return;if(db.active&&!confirm('Заменить текущую активную тренировку сохранённым планом?'))return;db.active={date:todayISO(),name:p.name,focus:p.focus,ex:p.items.map(x=>({...x,sets:x.sets.map(s=>({...s,done:false}))}))};save();tab='workout';render()});document.querySelectorAll('[data-plan-del]').forEach(b=>b.onclick=()=>{if(!confirm('Удалить сохранённый план?'))return;db.savedPlans.splice(+b.dataset.planDel,1);if(editingPlan55===+b.dataset.planDel)editingPlan55=-1;save();render()})}

let muscleDays55=30;
function muscleTargets55(name){
 const n=String(name||'').toLowerCase();
 if(/жим штанги лёжа|bench press|chest press|pec deck|сведение рук|отжиман/.test(n))return {direct:/наклон|incline|верхн/.test(n)?['Грудь · верх']:['Грудь · средняя'],indirect:['Трицепс','Дельта · передняя']};
 if(/pulldown|подтягиван|верхняя тяга/.test(n))return {direct:['Широчайшие'],indirect:['Бицепс','Верх спины']};
 if(/low row|hammer low row|горизонтальн.*тяг|тяга сидя|seated row/.test(n))return {direct:['Верх спины','Широчайшие'],indirect:['Бицепс','Дельта · задняя']};
 if(/reverse fly|обратн.*развед|разведен.*назад/.test(n))return {direct:['Дельта · задняя'],indirect:['Верх спины']};
 if(/shoulder press|жим плеч|армейский жим/.test(n))return {direct:['Дельта · передняя'],indirect:['Трицепс','Дельта · средняя']};
 if(/махи.*сторон|разведен.*сторон|lateral raise/.test(n))return {direct:['Дельта · средняя'],indirect:[]};
 if(/сгибан.*рук|бицепс|скотт|молот/.test(n))return {direct:['Бицепс'],indirect:['Предплечья']};
 if(/разгибан.*рук|трицепс|pushdown|француз/.test(n))return {direct:['Трицепс'],indirect:[]};
 if(/leg press|жим ногами|разгибан.*ног/.test(n))return {direct:['Квадрицепс'],indirect:['Ягодицы']};
 if(/leg curl|сгибан.*ног/.test(n))return {direct:['Бицепс бедра'],indirect:[]};
 if(/ягодич|hip thrust|glute bridge/.test(n))return {direct:['Ягодицы'],indirect:['Бицепс бедра']};
 if(/икр|calf raise|подъём на носки/.test(n))return {direct:['Икры'],indirect:[]};
 if(/планка|скручиван|пресс|dead bug/.test(n))return {direct:['Пресс'],indirect:[]};
 return {direct:[classifyExercise(name)],indirect:[]};
}
function muscleVolume55(days){
 const out={};const now=new Date(localISO()+'T12:00:00');
 (db.history||[]).forEach(h=>{const age=(now-new Date(workoutDate(h)+'T12:00:00'))/86400000;if(age<0||age>days)return;
  (h.ex||[]).forEach(raw=>{const x=historyExercise(h,raw),targets=muscleTargets55(x.name),sets=x.sets.filter(s=>s.done!==false&&!s.warmup&&s.type!=='warmup'&&s.reps>0);
   targets.direct.forEach(g=>{out[g]??={direct:0,indirect:0};out[g].direct+=sets.length});
   targets.indirect.forEach(g=>{out[g]??={direct:0,indirect:0};out[g].indirect+=sets.length*.5});
  });
 });
 return Object.entries(out).map(([name,v])=>({name,direct:v.direct,indirect:v.indirect,total:v.direct+v.indirect})).sort((a,b)=>b.total-a.total);
}
function musclePanel55(){const rows=muscleVolume55(muscleDays55);return `<div class="section">Детализация нагрузки по мышцам · ${muscleDays55} дней</div><div class="card"><div class="row">${[7,30,60].map(d=>`<button class="${d===muscleDays55?'':'secondary'}" data-muscle-days="${d}">${d} дн.</button>`).join('')}</div>${rows.length?rows.map(x=>`<div class="listitem"><div class="row"><b>${esc(x.name)}</b><b>${x.total.toFixed(1)} усл. подхода</b></div><div class="small muted">Прямые: ${x.direct} · Косвенные (коэффициент 0,5): ${x.indirect.toFixed(1)}</div></div>`).join(''):'<div class="muted small">Недостаточно данных за выбранный период.</div>'}<div class="small muted">Оценка по распознаванию названий упражнений. Косвенные подходы учитываются условно с коэффициентом 0,5; это ориентир, а не измерение физиологической нагрузки.</div></div>`}
const _stats55=stats;
// Muscle balance is owned by the home dashboard; stats must not duplicate it.
stats=function(){return _stats55()};
const _home55=home;
const MUSCLE_TARGETS_551={
 'Большая грудная':{group:'Грудь',min:6,max:8},'Широчайшие':{group:'Спина',min:5,max:7},'Ромбовидные':{group:'Спина',min:4,max:6},'Трапеции':{group:'Спина',min:2,max:4},
 'Передняя дельта':{group:'Плечи',min:2,max:4},'Средняя дельта':{group:'Плечи',min:3,max:5},'Задняя дельта':{group:'Плечи',min:3,max:5},
 'Бицепс':{group:'Руки',min:5,max:7},'Трицепс':{group:'Руки',min:5,max:7},'Плечевая':{group:'Руки',min:2,max:4},
 'Квадрицепсы':{group:'Ноги',min:4,max:6},'Задняя поверхность бедра':{group:'Ноги',min:3,max:5},'Ягодичные':{group:'Ягодицы',min:3,max:5},'Икроножные':{group:'Икры',min:3,max:5},
 'Прямая мышца живота':{group:'Пресс',min:2,max:4},'Косые мышцы живота':{group:'Пресс',min:2,max:4},'Поперечная мышца живота':{group:'Пресс',min:2,max:4},'Разгибатели позвоночника':{group:'Спина',min:0,max:0,avoid:true}
};
function balanceRows551(){
 const now=new Date(todayISO()+'T12:00:00'),stats=window.IRONLOG_5?.statsRows?.(10)||{};
 const rows=Object.entries(MUSCLE_TARGETS_551).map(([muscle,cfg])=>{const data=Object.values(stats).find(x=>x.muscle===muscle)||{};const last=data.lastDirect||null,days=last?Math.floor((now-new Date(last+'T12:00:00'))/86400000):null,direct=Number(data.direct)||0,indirect=Number(data.indirect)||0;let status='red',label='Требует внимания';
  if(cfg.avoid){status='neutral';label='Не добавлять автоматически'}
  else if(direct>=cfg.min&&days!==null&&days<=7){status='green';label='Объём достаточный'}
  else if(direct>0&&direct>=Math.ceil(cfg.min*.5)&&days!==null&&days<=10){status='yellow';label='Нужно повторить'}
  else if(direct>0){status='orange';label='Недостаточный объём'}
  else if(direct===0){status='red';label=days===null?'Нет нагрузки за период':'Давно не было нагрузки'}
  return {muscle,...cfg,direct,indirect,last,days,status,label,deficit:Math.max(0,cfg.min-direct)};
 }).sort((a,b)=>['red','orange','yellow','green','neutral'].indexOf(a.status)-['red','orange','yellow','green','neutral'].indexOf(b.status)||b.deficit-a.deficit);
 return rows;
}
function balanceExercise551(muscle){
 const homeMode=db.profile?.trainingMode==='home',equipment=new Set(db.profile?.homeEquipment||[]);
 const home=(window.IRONLOG_5?.homeExercises||[]).filter(x=>!(x.equipment||[]).length||(x.equipment||[]).some(id=>equipment.has(id)));
 const candidates=homeMode?home:[...library()];const seen=new Set();
 return candidates.find(x=>{const n=x.name||x.title;if(!n||seen.has(n.toLowerCase()))return false;seen.add(n.toLowerCase());if(/станов|румынск|rdl|присед|выпад|гиперэкстенз|тяга штанги в наклоне|наклон.*штанг/i.test(n))return false;const meta=window.IRONLOG_5?.canonicalMuscles?.(n,x.group)||[];return meta.some(m=>m.muscle===muscle&&m.role==='direct')});
}
function queueSpecificMuscle551(muscle){const x=balanceExercise551(muscle);if(!x){alert(`В текущем режиме нет подходящего упражнения для мышцы «${muscle}».`);return}db.nextPlanSuggestions??=[];if(db.nextPlanSuggestions.some(s=>s.name===x.name)){alert('Это упражнение уже есть в следующем плане.');return}db.nextPlanSuggestions.push({name:x.name,group:x.group||classifyExercise(x.name),subgroup:muscle,setsToAdd:2,createdAt:new Date().toISOString(),source:'muscle-balance-551'});save();render()}
function muscleBalancePanel551(){const rows=balanceRows551(),groups={};rows.forEach(x=>(groups[x.group]??=[]).push(x));const statusIcon={green:'✓',yellow:'!',orange:'!',red:'!',neutral:'—'},statusClass={green:'mb-green',yellow:'mb-yellow',orange:'mb-orange',red:'mb-red',neutral:'mb-neutral'};
 const content=Object.entries(groups).map(([group,items])=>`<details class="mb-group"><summary><span>${esc(group)}</span><span class="small muted">${items.filter(x=>x.status==='green').length}/${items.filter(x=>!x.avoid).length} в норме</span></summary>${items.map(x=>`<div class="mb-muscle"><div class="row"><b>${esc(x.muscle)}</b><span class="mb-status ${statusClass[x.status]}">${statusIcon[x.status]} ${esc(x.label)}</span></div><div class="small muted">Прямые подходы: ${x.direct}/${x.min||'—'} за 10 дней · Косвенные: ${x.indirect} · Последняя прямая: ${x.last?fmtDate(x.last):'нет'}</div>${x.avoid?'':x.status==='green'?'':`<div class="small muted">${x.direct?`Не хватает ${x.deficit} прямых подходов до минимальной цели.`:'Прямой нагрузки за последние 10 дней нет.'}</div><button class="ghost mb-add" data-add-specific-muscle="${esc(x.muscle)}">＋ Добавить 1–2 подхода</button>`}</div>`).join('')}</details>`).join('');
 return `<div class="section">Контроль мышечного баланса · 10 дней</div><div class="card mb-card"><div class="small muted">Оцениваются завершённые рабочие подходы. Косвенная нагрузка отображается отдельно и не заменяет прямые подходы.</div><div class="mb-legend"><span class="mb-green">✓ Достаточно</span><span class="mb-yellow">! Повторить</span><span class="mb-orange">! Давно</span><span class="mb-red">! Дефицит</span></div>${content}<div class="small muted" style="margin-top:8px">Ориентиры объёма — стартовые цели на скользящие 10 дней, не медицинские нормы. Неиспользуемые и потенциально рискованные для спины упражнения автоматически не предлагаются.</div></div>`;
}
home=function(){let html=_home55();return html.replace(/<div class="section">Контроль мышечного баланса<\/div><div class="card">[\s\S]*?(?=<div class="section">Добавлено в следующий план|<div class="card photo-home-card")/,muscleBalancePanel551())};
const _remove55=removeExercise;
removeExercise=function(i){if(!db.active?.ex?.[i])return;if(!confirm(`Удалить упражнение «${db.active.ex[i].name}» из активной тренировки?`))return;_remove55(i)};
const _history55=history;
history=renderHistory55;
const _profile55=profile;
profile=function(){let html=_profile55();return html+savedPlansMarkup()+ideasMarkup()};
const _bind55=bind;
bind=function(){_bind55();document.querySelectorAll('[data-muscle-days]').forEach(b=>b.onclick=()=>{muscleDays55=Number(b.dataset.muscleDays)||30;render()});document.querySelectorAll('[data-edit-history]').forEach(b=>b.onclick=()=>openHistoryEditor(+b.dataset.editHistory));document.querySelectorAll('[data-add-specific-muscle]').forEach(b=>b.onclick=()=>queueSpecificMuscle551(b.dataset.addSpecificMuscle));$('#mergeHistory')?.addEventListener('click',mergeHistoryRecords);bindIdeas();bindPlans()};
const _tone55=ironlogTimerTone;
ironlogTimerTone=function(long=false){if(db?.settings?.timerSound===false)return;try{ironlogUnlockAudio();const c=_ironlogAudioContext;if(c){const now=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(long?1040:880,now);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(long?Math.min(.42,.16*2.6):Math.min(.30,.095*2.6),now+.012);g.gain.setValueAtTime(long?.0001:.0001,now+.12);g.gain.exponentialRampToValueAtTime(long?.42:.30,now+.18);g.gain.exponentialRampToValueAtTime(.0001,now+(long?.62:.28));o.connect(g);g.connect(c.destination);o.start(now);o.stop(now+.66)}if(navigator.vibrate)navigator.vibrate(long?[180,90,180,90,240]:[100,60,100])}catch(e){_tone55(long)}};
window.IRONLOG_55={version:window.IRONLOG_VERSION||'5.7.0',historyExercise,historySetCount,toHistoryRecord,mergeHistoryRecords,readIdeas,muscleTargets55,muscleVolume55,planToText55,balanceRows551,queueSpecificMuscle551,renderHistory55};
})();
