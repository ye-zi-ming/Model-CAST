const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(process.argv[2]||'.'), files=['data','e-design','e-training','e-evaluation','engine','methods','model-library','reuse-policy','assessment','context','guide','summary'];
const program=files.map(f=>new vm.Script(fs.readFileSync(path.join(dir,f+'.js'),'utf8'),{filename:f+'.js'}));
function boot(store=new Map()){
 const c=vm.createContext({window:{},location:{protocol:'file:'},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
 for(const part of program)part.runInContext(c);return {...c.window,store};
}
const {modelGuide:g,reusePolicy:R,modelEngine:E,modelAssessment:A,store}=boot();
const s=g.state,pass='3.2.2.1';
const pick=(...ids)=>{for(const id of ids){if(!g.chosen(id))g.choose(id,true);assert.ok(g.chosen(id),id+' '+g.status(id).reason)}};
const cases=[];
function test(name,fn){g.reset();fn();cases.push(name)}
const pre={material:'image',goal:'07',focus:'known',labels:'labeled',match:'yes',purpose:'use',device:'gpu',privacy:'local',resources:'prompt'};
function base(p=pre){
 g.setProject('name','模拟条件');g.setProject('task','合成的程序测试，非模型得分');
 g.setMatch(p);
}
function use(id,route,apply=true){
 const out=g.selectRoute(id,route,apply);assert.ok(out.ok,id+': '+out.error);assert.equal(s.reuse.id,id);assert.ok(!s.reuse.pending);assert.ok(g.complete('recommend'));
}
function fill(){
 for(const k of R.required(s))g.setReuseField(k,'内部测试 '+k);assert.ok(g.complete('adapt'));
}
function testRun(){
 pick('3.1.1.2','3.1.1.5','3.1.2.1');g.addRow();
 for(const [k,v] of Object.entries({group:'隔离对象',metric:'示例误差',op:'le',threshold:'1',unit:'1'}))g.setRow(0,k,v);
 if(s.project.mode==='train')pick('2.2.1.1');
 for(const k of ['model','dataset','artifact','stop'])g.setReview(k,'test-'+k)
 pick('3.2.1.2');
 for(const [k,v] of Object.entries({evidence:'3.2.1.2',ref:'模拟记录',isolation:'模拟分组',actual:'0.5'}))g.setRow(0,k,v)
 for(const k of ['reason','scopeNote'])g.setReview(k,'模拟程序行为');
 g.setReview('confirmed',true)
}
function approve(){if(['head','tune'].includes(s.reuse.route)){assert.ok(g.status(pass).disabled);pick('3.2.1.4');g.setReview('confirmed',true)}pick(pass)}
function reopened(){return boot(new Map(store)).modelGuide}
const swept=[];
const list=R.library.tasks.flatMap(t=>t.candidates);
for(const c of list)for(const code of c.family)assert.equal(g.parent(code),'1.2.1')
for(const t of R.library.tasks){
 for(const c of t.candidates){
  assert.ok(c.url.startsWith('https://')&&c.license&&c.compute&&c.check&&c.next&&c.why);
  for(const r of c.routes){
   let ok=false
   outer:for(const kind of c.inputs||t.inputs)for(const focus of Object.keys(R.extra[t.id]?.[1]||{'':''})){
     const p={material:kind,focus,goal:t.id,labels:c.requires==='normal'?'normal':'labeled',labelCount:'30',purpose:'use',match:'yes',privacy:'allow',device:c.kind==='service'?'cloud':'gpu',resources:c.requires==='history'?'history':c.requires==='library'?'library':'prompt'};
     g.reset();base(p)
     if(R.admissible(s,c.id,r))continue;
     use(c.id,r);fill();assert.equal(g.flow().includes('2.1.2'),R.training.has(r));assert.equal(g.flow().includes('1.3.2'),R.training.has(r));
     testRun();
     if(t.id==='17'&&focus==='both'){
       assert.ok(g.status(pass).disabled);continue;
     }
     approve();const restored=reopened();
     assert.ok(restored.chosen(pass),c.id+' lost decision');assert.equal(restored.state.reuse.id,c.id);assert.ok(!restored.state.reuse.pending);
     assert.ok(R.describe(s).some(x=>x[1]===c.name));
     g.setMatch({privacy:'local'});assert.ok(!g.chosen(pass)&&s.reuse.pending&&s.history.length>0);
     swept.push({id:c.id,route:r,kind,focus,verified:true});ok=true;break outer;
   }
   assert.ok(ok,'unable to exercise '+c.id+' '+r);
  }
 }
}
test('no model source blocks a reused decision',()=>{base();use('yolo','direct');testRun();assert.ok(g.status(pass).disabled);assert.match(g.status(pass).reason,/版本/);pick('3.2.2.4')});
test('changed checkpoint removes old execution and approval',()=>{base();use('yolo','direct');fill();testRun();approve();g.setReuseField('source','其他权重');assert.ok(!g.chosen(pass)&&!s.review.model&&s.history[0].record.reuse.id==='yolo')});
test('input choice invalidates existing route',()=>{base();use('yolo','direct');fill();testRun();approve();g.choose('1.1.1.8');assert.ok(!g.chosen(pass)&&s.reuse.pending);assert.ok(g.selectRoute('yolo','direct').error)});
test('change to domain adaptation cannot inherit old pass',()=>{base();use('yolo','direct');fill();testRun();approve();use('yolo','tune');assert.ok(!s.review.model&&!g.chosen(pass)&&s.reuse.settings.source===undefined&&s.history[0].record.reuse.settings.source)});
test('no suitable model path',()=>{base({...pre,material:'formula',goal:'24',focus:'spectrum',labels:'none'});assert.ok(!R.examine(s).candidates.length);use('manual','collect',false);fill();assert.ok(g.status(pass).disabled);assert.ok(!g.flow().includes('2.1.1'));pick('3.2.2.4')});
for(const [id,r] of [['own','head'],['own','tune'],['own','context'],['own','direct'],['manual','design'],['manual','fit'],['manual','rule']])test(id+' '+r,()=>{base();use(id,r,false);fill();testRun();approve();assert.ok(reopened().chosen(pass));g.clearRoute();assert.ok(!s.reuse.route&&!g.chosen(pass)&&s.history.length)});
test('mixed components and comparison',()=>{base();use('yolo','tune');fill();g.component(0,'add');for(const [k,v] of Object.entries({name:'SAM',source:'版本A',route:'context',link:'用检测框提示'}))g.component(0,k,v);
 testRun();approve();assert.equal(reopened().state.reuse.parts[0].link,'用检测框提示');g.component(0,'source','版本B');assert.ok(!g.chosen(pass))});
test('ensure use of v2 is nondestructive and handles stale rules',()=>{
 const old=JSON.stringify({schema:'model-navigation/2',project:{name:'旧项目',mode:'external'},answers:{'1.1.1':['1.1.1.2']},notes:{'1.1.1.2.1':'原有回答'},history:[],revision:3})
 const mem=new Map([['model-guide-d-v2',old]]);const m=boot(mem).modelGuide;assert.equal(m.state.notes['1.1.1.2.1'],'原有回答');assert.equal(mem.get('model-guide-d-v2'),old);assert.ok(mem.has(m.key));assert.equal(m.state.revision,3);
});
test('restoring an earlier model always restores a draft',()=>{base();use('yolo','direct');fill();testRun();approve();g.startNew();assert.ok(!s.reuse.route);g.restoreDraft(0);assert.equal(s.reuse.id,'yolo');assert.ok(!g.chosen(pass)&&!s.review.confirmed)});
test('stale library forces reassessment',()=>{base();use('yolo','direct');fill();testRun();approve();const m=new Map(store);const old=JSON.parse(m.get(g.key));old.reuse.edition='different release';m.set(g.key,JSON.stringify(old));const fresh=boot(m).modelGuide;assert.ok(!fresh.chosen(pass)&&fresh.state.reuse.pending)});
console.log(JSON.stringify({adoptions:swept.length,otherChecks:cases.length,cases,swept},null,2));
