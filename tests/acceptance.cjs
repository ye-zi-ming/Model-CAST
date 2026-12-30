// Run with Node.js 20+ against the trusted source directory.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.');
const cache=new Map(),c=vm.createContext({localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)},location:{protocol:'file:'},console});c.window=c;
const files=['model-library','reuse-policy','data','e-design','e-training','e-evaluation','methods','context','engine','assessment','guide'];
for(const file of files)vm.runInContext(fs.readFileSync(path.join(root,file+'.js'),'utf8'),c,{filename:file+'.js'});
const g=c.modelGuide,s=g.state,A=c.modelAssessment,full='3.2.2.1',partial='3.2.2.2',fail='3.2.2.3',hold='3.2.2.4',tests=[];
function pick(...ids){for(const id of ids)if(!g.chosen(id)){g.choose(id,true);assert.ok(g.chosen(id),id+' '+g.status(id).reason)}}
function block(...ids){for(const id of ids)assert.ok(g.status(id).disabled,id+' was enabled')}
function row(i,dict){for(const [k,v] of Object.entries(dict))g.setRow(i,k,v)}
function review(x){for(const [k,v] of Object.entries(x))g.setReview(k,v)}
function scenario(name,fn){g.reset();fn();tests.push(name)}
function plan(cost=false,extra=false,mode='train'){
  g.setProject('mode',mode);g.setProject('name','模拟复测');g.setProject('task',cost?'运行成本':'连续量回归');
  pick('3.1.1.2',cost?'3.1.1.8':'3.1.1.5','3.1.2.1');
  if(cost)g.setField('3.1.1.8','requirement','cost');
  for(let i=0;i<1+Number(extra);i++){g.addRow();row(i,{group:i?'高温':'室温',metric:cost?'延迟':'MAE',threshold:'0.10',unit:cost?'s':'eV'})}
  if(mode==='train'){
    pick('1.2.1.1','2.1.2.1','2.2.2.1','2.2.2.5','2.2.1.1');g.setMethod('1.2.1.1.1','1.2.1.1.1.1');
    // Changing the planned method intentionally retires the earlier run.
    pick('2.2.1.1');g.setNote('2.2.1.1.1','测试旧系数');
  }
  review({model:'A',dataset:'D',artifact:'模型文件名',stop:'计算结束'});
}
function bind(cost=false,actual='0.08'){
 const d=cost?'3.2.1.9':'3.2.1.2';pick(d);
 row(0,{evidence:d,ref:'独立记录',isolation:'独立批次',actual});
 review({scopeNote:'室温',reason:'模拟判断记录',confirmed:true});
}
function approved(){plan();bind();pick(full);assert.equal(s.review.confirmed,true)}
const stale=()=>{assert.ok(!g.chosen(full));assert.ok(!s.review.confirmed);assert.ok(s.history.some(h=>h.record.answers['3.2.2']?.includes(full)))};
scenario('T01 变更已验收模型',()=>{approved();pick('1.2.1.2');g.choose('1.2.1.1');stale();assert.ok(!s.notes['2.2.1.1.1']&&!s.rows[0].actual&&!s.review.model)});
scenario('T02 收紧门槛与逐字编辑',()=>{approved();const n=s.history.length;for(const v of ['0','0.','0.0','0.05'])g.setRow(0,'threshold',v);stale();assert.equal(s.history.length,n+1);assert.equal(s.history[0].record.rows[0].actual,'0.08');bind();block(full,partial);pick(fail)});
scenario('T03 撤回模型状态',()=>{approved();g.choose('2.2.1.1');stale();block(full,fail,partial)});
scenario('T08 新增外推与不确定性',()=>{approved();pick('3.1.1.4','3.1.1.7');stale();bind();block(full,partial)});
scenario('T21 撤回唯一证据',()=>{approved();g.choose('3.2.1.2');stale();block(full,partial,fail);pick(hold)});
scenario('T25 仅验收成本',()=>{plan(true);bind(true);pick(full)});
scenario('T29 重新拟合',()=>{approved();pick('2.2.2.8');stale();block(full,partial,fail)});
scenario('更改测试集',()=>{approved();review({dataset:'D2'});stale();assert.ok(!s.rows[0].ref)});
scenario('调整阈值说明',()=>{approved();g.setNote('3.1.2.1.1','收紧阈值');stale()});
scenario('删除全部判据',()=>{approved();g.choose('3.1.2.1');stale();block(full,partial,fail)});
scenario('修改单项数值后人工确认未通过',()=>{approved();row(0,{actual:'0.11'});stale();review({confirmed:true});block(full,partial);pick(fail)});
scenario('外部模型独立验收',()=>{plan(false,false,'external');bind();assert.ok(!s.answers['2.2.1']);pick(full)});
scenario('规则系统文字检验',()=>{plan(false,false,'rule');pick('3.2.1.8');row(0,{op:'qual',threshold:'无遗漏',metric:'完整性'});pick('3.2.1.8');row(0,{evidence:'3.2.1.8',ref:'限定集合',isolation:'完整参考集',actual:'met'});review({scopeNote:'明确的有限集合',reason:'逐一核对',confirmed:true});block(full);row(0,{observation:'集合一致'});review({confirmed:true});pick(full)});
scenario('限定范围未测与单位冲突',()=>{plan(false,true);bind();row(1,{part:'outside'});review({excluded:'高温待验',confirmed:true});block(full);pick(partial);g.setRow(1,'unit','meV');assert.ok(!g.chosen(partial));bind();review({excluded:'高温待验',confirmed:true});block(partial)});
scenario('限定范围实测失败',()=>{plan(false,true);bind();row(1,{part:'outside',evidence:'3.2.1.2',ref:'高温',isolation:'独立批次',actual:'0.23'});review({excluded:'高温未达',confirmed:true});block(full);pick(partial)});
scenario('不允许排除同组未达指标',()=>{plan(false,true);row(1,{group:'室温',part:'outside'});bind();review({excluded:'室温',confirmed:true});block(partial)});
scenario('限定通过不能把能力替换为耗时',()=>{plan(false,true);pick('3.1.1.8');g.setField('3.1.1.8','requirement','cost');row(0,{cap:'cost',unit:'s',metric:'耗时'});row(1,{part:'outside'});bind(true);review({mapping:'不同能力',excluded:'高温',confirmed:true});block(partial,full)});
scenario('未见对象只登记成本',()=>{plan();bind(true);block(full,partial,fail)});
scenario('当前对象仅有成本',()=>{plan();pick('3.1.1.1');g.choose('3.1.1.2');row(0,{scope:'3.1.1.1'});bind(true);block(full,partial,fail)});
scenario('数字边界和非有限值',()=>{plan();for(const bad of ['',' ','NaN','Infinity','0.08 eV','0x01','1e999']){bind(false,bad);block(full,partial,fail)}bind(false,'0.10');pick(full)});
scenario('群组按时间双重留出',()=>{plan();pick('3.1.1.3');g.choose('3.1.1.2');g.setField('3.1.1.3','boundary','both');row(0,{scope:'3.1.1.3'});bind();block(full);const id='3.2.1.2.1';g.setMethod(id,id+'.1');review({confirmed:true});block(full);g.setMethod(id,id+'.2');review({confirmed:true});pick(full)});
scenario('方法切换与旧笔记',()=>{pick('1.2.1.5');const id='1.2.1.5.1';g.setMethod(id,id+'.4');g.setNote(id,'旧MACE说明');g.setMethod(id,id+'.1');assert.ok(!s.notes[id]&&s.history[0].record.notes[id]);});
scenario('重新定义数值门槛后不沿用外部判定',()=>{approved();g.removeRow(0);stale();block(full,fail,partial)});
scenario('有结果但无证据文件或未确认',()=>{plan();bind();review({confirmed:false});block(full,fail,partial);row(0,{ref:' '});review({confirmed:true});block(full,partial,fail)});
scenario('空白状态禁止实质判断',()=>{block(full,partial,fail);pick(hold)});
const groupIds=g.children['3.1.1'],evIds=g.children['3.2.1'];
const subset=(keys,m)=>keys.filter((_,i)=>(1<<i)&m);
let states=0,blocked=0,costOnly=0,invalidCost=0;
const baseline=g.snapshot();
for(let i=1;i<16;i++)for(let j=1;j<16;j++)for(let k=0;k<512;k++){
 const a={'3.1.1':[...subset(groupIds.slice(0,4),i),...subset(groupIds.slice(4),j)],'3.2.1':subset(evIds,k),'3.1.2':['3.1.2.1']};
 const local={...baseline,answers:a,fields:{'3.1.1.8':{requirement:'cost'}}};
 const opts=A.evaluate(local).blocks;states++;
 if(opts[full]&&opts[partial]&&opts[fail]&&!opts[hold])blocked++;
 if(k===256&&(i&14)&&(j&7)){costOnly++;if(!opts[full]||!opts[partial])invalidCost++}
}
assert.equal(states,115200);assert.equal(states,blocked);assert.equal(costOnly,196);assert.equal(invalidCost,0);
// Additional populated controls: vary evidence class and purpose with actual bound scores.
let typed=0;
for(let i=1;i<=4;i++)for(const goal of ['3.1.1.5','3.1.1.6','3.1.1.7','cost','constraint'])for(let ev=1;ev<=9;ev++)for(const value of ['0.08','0.12']){
 const sc='3.1.1.'+i, evidence='3.2.1.'+ev, requirement=['cost','constraint'].includes(goal);
 const x={...baseline,project:{mode:'external',name:'A',task:'模拟记录'},review:{model:'A',dataset:'B',artifact:'C',scopeNote:'D',reason:'E',confirmed:true},answers:{'3.1.1':[sc,requirement?'3.1.1.8':goal],'3.2.1':[evidence],'3.1.2':['3.1.2.1']},fields:{'3.1.1.8':{requirement:goal},'3.1.1.3':{boundary:'both'}},methods:{'3.2.1.2.1':['3.2.1.2.1.1','3.2.1.2.1.2']},rows:[{scope:sc,cap:goal,rule:'3.1.2.1',group:'G',op:'le',unit:'1',threshold:'0.10',metric:'模拟量',evidence,ref:'R',actual:value,isolation:'独立'}]};
 const ok=A.evaluate(x).blocks;
 const eligible=goal==='cost'?ev===9:ev!==9&&(i===1||![1,4,7].includes(ev));
 assert.equal(!ok[full],eligible&&Number(value)<=0.1);
 assert.equal(!ok[fail],eligible&&Number(value)>0.1);assert.ok(ok[partial]);typed++;
}
console.log(JSON.stringify({tests,scenarios:tests.length,states,blocked,costOnly,invalidCost,typed},null,2));
