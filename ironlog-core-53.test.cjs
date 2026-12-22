const fs = require('fs');
const vm = require('vm');
const ctx = {
  console,
  window: null,
  db: { history: [], profile: { weight: 70, trainingMode: 'gym' } },
  canonicalExerciseName: x => String(x || '').trim(),
  localISO: () => '2026-12-22',
  fmtDate: x => x,
  currentValue: key => key === 'weight' ? 70 : '',
  isBodyweightExercise: name => /подтягиван|брусья/i.test(name),
  ironlogIs1RMEligible: name => /bench press/i.test(name),
  ironlogEstimateSet: s => s.weight > 0 && s.reps > 0 && s.reps <= 10 ? { e1rm: s.weight * (1 + s.reps / 30), effectiveReps: s.reps, confidence: 'test' } : { e1rm: null, effectiveReps: s.reps },
  estimated1RM: (w,r) => w * (1 + r / 30),
  exGroup: () => 'Грудь',
  MUSCLES: ['Грудь','Спина'],
  IRONLOG_5: { homeExercises: [{name:'One-arm DB Row',perHand:true}] }
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../ironlog-core-53.js', 'utf8'), ctx);
const tests = ctx.IRONLOG_CORE_53.selfTest();
const workout = {
  id: 'test-1', date: '2026-12-21', trainingMode: 'gym', name: 'Test',
  ex: [['Bench Press', [[50,10],[60,8],[70,5],[90,2],[40,8]]]],
  details: [{name:'Bench Press', group:'Грудь', sets:[
    {weight:50,reps:10,done:true},{weight:60,reps:8,done:true},{weight:70,reps:5,done:true},
    {weight:90,reps:2,done:false},{weight:40,reps:8,done:true,warmup:true}
  ]}]
};
const rows = ctx.IRONLOG_CORE_53.rowsForWorkout(workout);
const metrics = ctx.IRONLOG_CORE_53.metrics([workout]);
tests.push({name:'Working-set count excludes warm-up and unfinished set',pass:rows.length===3});
tests.push({name:'Metric average uses valid working sets only',pass:metrics.length===1 && Math.abs(metrics[0].averageWeight-60)<0.001 && metrics[0].setCount===3});
tests.push({name:'Metric keeps count beside average',pass:metrics[0]?.weightedSetCount===3});
ctx.db.history=[workout];
tests.push({name:'Average chart retains missing-month gaps',pass:ctx.IRONLOG_CORE_53.averageWeightPoints('Bench Press',ctx.db.history,3,'all').length===3});
const perHand = {date:'2026-12-21',trainingMode:'home',ex:[['One-arm DB Row',[[8,10]]]]};
tests.push({name:'Per-hand home volume counts both dumbbells',pass:ctx.IRONLOG_CORE_53.workoutVolume(perHand)===160});
const bodyweight = {date:'2026-12-21',trainingMode:'gym',ex:[['Подтягивания прямым хватом',[[0,5]]]]};
tests.push({name:'Bodyweight volume uses body mass without changing external load',pass:ctx.IRONLOG_CORE_53.workoutVolume(bodyweight)===350});
const highRep = {date:'2026-12-21',ex:[['Bench Press',[[50,12]]]]};
const highRepMetric = ctx.IRONLOG_CORE_53.metrics([highRep])[0];
tests.push({name:'Estimated 1RM rejects more than 10 effective reps',pass:highRepMetric?.bestE1RM===null});
console.log(JSON.stringify({passed:tests.filter(x=>x.pass).length,total:tests.length,tests},null,2));
if(tests.some(x=>!x.pass))process.exit(1);
