const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'ironlog-55.js'), 'utf8');
function load(){
 const store = new Map();let selected=[],removedCount=0;
 const ctx = {
  window:{}, navigator:{vibrate(){}}, localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v))},
  db:{history:[],profile:{},savedPlans:[]}, save(){}, render(){}, tab:'profile',
  canonicalExerciseName:n=>String(n||'').trim(), classifyExercise:n=>/жим/i.test(n)?'Грудь':'Другое',
  volume:()=>0, fmtDate:d=>String(d), totalSets:()=>0, library:()=>[], rememberExercise(){},
  openModal(){}, $:()=>null, document:{querySelectorAll:()=>selected},
  copyText(){}, parseWorkoutText(){return{ok:false,error:'invalid'}}, todayISO:()=> '2026-12-23',
  removeExercise(){removedCount++}, history(){return''}, profile(){return''}, bind(){}, stats(){return''},
  ironlogTimerTone(){}, ironlogUnlockAudio(){}, _ironlogAudioContext:null,
  confirm:()=>true, alert(){}, console
 };
 ctx.setSelected = x=>{selected=x};ctx.getRemoved=()=>removedCount;vm.createContext(ctx);vm.runInContext(source,ctx);return {api:ctx.window.IRONLOG_55,ctx};
}
test('legacy history record is normalized without losing RIR and comments',()=>{
 const {api}=load(),h={date:'2026-12-20',ex:[['Жим лёжа',[[80,8]]]],details:[{name:'Жим лёжа',group:'Грудь',sets:[{weight:80,reps:8,rir:2,note:'пауза',done:true}]}]};
 const x=api.historyExercise(h,h.ex[0]);
 assert.equal(x.sets[0].rir,2);assert.equal(x.sets[0].note,'пауза');assert.equal(x.group,'Грудь');
});
test('editing history keeps detail metadata and completed-set compatibility',()=>{
 const {api}=load(),h={date:'2026-12-20',name:'A',id:'w1'};
 const out=api.toHistoryRecord(h,[{name:'Жим лёжа',group:'Грудь',rest:120,note:'контроль',sets:[{weight:80,reps:8,rir:2,done:true},{weight:70,reps:10,done:false}]}]);
 assert.equal(out.ex.length,1);assert.equal(JSON.stringify(out.ex[0][1]),'[[80,8]]');
 assert.equal(out.details[0].sets[0].rir,2);assert.equal(out.details[0].note,'контроль');
});
test('exercise taxonomy identifies direct and indirect muscles',()=>{
 const {api}=load(),m=api.muscleTargets55('Жим штанги лёжа');
 assert.ok(m.direct.includes('Грудь · средняя'));assert.ok(m.indirect.includes('Трицепс'));
});
test('saved plan text can be reconstructed for editing',()=>{
 const {api}=load(),txt=api.planToText55({name:'Грудь',focus:'Грудь',items:[{name:'Жим лёжа',sets:[{weight:80,reps:8}]}]});
 assert.match(txt,/Жим лёжа/);assert.match(txt,/80 кг × 8/);
});

test('merge combines duplicate exercise sets into one history record',()=>{
 const {api,ctx}=load();
 ctx.db.history=[
  {id:'a',date:'2026-12-20',name:'A',ex:[['Жим лёжа',[[80,8]]]],details:[{name:'Жим лёжа',group:'Грудь',sets:[{weight:80,reps:8,done:true}]}]},
  {id:'b',date:'2026-12-21',name:'B',ex:[['Жим лёжа',[[75,10]]]],details:[{name:'Жим лёжа',group:'Грудь',sets:[{weight:75,reps:10,done:true}]}]}
 ];
 ctx.setSelected([{dataset:{mergeIndex:'0'}},{dataset:{mergeIndex:'1'}}]);
 ctx.document.querySelectorAll=()=>[{dataset:{mergeIndex:'0'}},{dataset:{mergeIndex:'1'}}];
 ctx.confirm=()=>true;
 api.mergeHistoryRecords();
 assert.equal(ctx.db.history.length,1);
 assert.equal(ctx.db.history[0].details[0].sets.length,2);
 assert.equal(ctx.db.history[0].ex[0][1].length,2);
});

test('active exercise deletion is cancelled unless user confirms',()=>{
 const {ctx}=load();ctx.db.active={ex:[{name:'Жим'}]};
 ctx.confirm=()=>false;ctx.removeExercise(0);assert.equal(ctx.getRemoved(),0);
 ctx.confirm=()=>true;ctx.removeExercise(0);assert.equal(ctx.getRemoved(),1);
});
