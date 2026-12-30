'use strict';
// Run with Node.js. Optional --browser adds a local Edge smoke test.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const site=path.resolve(__dirname,'..');
const store=new Map();
function boot(){
  const c=vm.createContext({window:{},location:{protocol:'file:'},localStorage:{
    getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
  for(const module of ['model-library','reuse-policy','data','e-design','e-training','e-evaluation','methods','engine','context','assessment','guide']){
    vm.runInContext(fs.readFileSync(path.join(site,module+'.js'),'utf8'),c);
  }
  return c.window.modelGuide;
}
const g=boot(),metric='3.1.2.1.1',mae=metric+'.1',net='1.2.1.5',solver='2.1.2.1';
const use=(...ds)=>{for(const d of ds)if(!g.chosen(d))g.choose(d,true)};
const nnFields=['networkName','networkLayers','networkShapes','networkFusion','networkParameters','networkChecks'];
assert.equal(g.ids.length,325);
assert.deepEqual(Array.from(g.children[net+'.1']),[1,2,3,4].map(i=>net+'.1.'+i));
for(const [taskType,regex] of [['binary',/ROC AUC/],['multiclass',/各类召回率/],['multilabel',/各标签/],['regression',/MAE/]]){
  g.reset();g.setProject('taskType',taskType);
  assert.match(g.example(metric),regex);
  assert.equal(g.allowedMethod(mae),taskType==='regression');
}
g.reset();g.setProject('taskType','binary');use('1.1.2.2');
assert.ok(g.allowedMethod(mae));
assert.match(g.example(metric),/MAE/);
g.reset();g.setProject('taskType','regression');use('1.1.2.1');g.setField('1.1.2.1','labelType','binary');
assert.match(g.example(metric),/平衡准确率/);assert.ok(!g.allowedMethod(mae));
assert.match(g.suggestions('1.2.1.11.1').join(' '),/随机森林分类器/);
g.reset();g.setProject('taskType','regression');
assert.match(g.suggestions('1.2.1.11.1').join(' '),/GBDT/);
use('1.2.1.3',solver);g.setMethod('1.2.1.3.1','1.2.1.3.1.2');
assert.match(g.example(solver+'.1'),/K \+ αI/);
assert.match(g.example(solver+'.2'),/Cholesky/);
g.setMethod(solver+'.1',solver+'.1.2');
assert.match(g.example(solver+'.2'),/特征分解/);
g.reset();use(net,'2.1.2.2','2.2.2.3');
assert.match(g.example(net+'.1'),/自定义网络/);
assert.match(g.suggestions('2.1.2.2.1').join(' '),/反向传播/);
assert.match(g.suggestions('2.2.2.3.1').join(' '),/3 个随机种子/);
for(const k of nnFields)g.setField(net,k,'内容 '+k);
for(const k of ['seedPlan','optimizationChecks'])g.setField('2.1.2.2',k,'内容 '+k);
let saved=boot().state.fields;
for(const k of nnFields)assert.equal(saved[net][k],'内容 '+k);
for(const k of ['seedPlan','optimizationChecks'])assert.equal(saved['2.1.2.2'][k],'内容 '+k);
console.log('Task guidance, regression/classification priorities, KRR, neural network fields and persistence passed.');
if(process.argv.includes('--browser'))(async()=>{
  const browser=await require('playwright').chromium.launch({channel:'msedge',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:1150,height:840}}),errs=[];
    p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(2500);
    const go=id=>p.goto(pathToFileURL(path.join(site,'index.html')).href+'#branch/'+id);
    const by=id=>p.locator('[id="'+id+'"]');
    await go('3.1.1');await by('pick-3.1.1.3').check();await by('pick-3.1.1.5').check();
    await by('enter-3.1.1.3').click();await by('field-3.1.1.3-boundary').selectOption('group');
    await by('note-3.1.1.3.1').fill('按组留出');
    await p.getByRole('link',{name:'继续填写 · 单项任务能力',exact:true}).click();
    await by('note-3.1.1.5.1').fill('连续量回归');
    assert.equal(await p.locator('.branch-open-items').count(),0);
    await go('1.2.1');await by('enter-1.2.1.5').click();
    await p.getByText('自定义网络 · 填写架构与验证计划',{exact:true}).waitFor();
    for(const k of nnFields)await by('field-'+net+'-'+k).fill('示范 '+k);
    await p.reload();
    for(const k of nnFields)assert.equal(await by('field-'+net+'-'+k).inputValue(),'示范 '+k);
    await go('summary');await p.locator('.summary-sheet').waitFor();
    const summary=await p.locator('.summary-sheet').innerText();
    for(const k of nnFields)assert.ok(summary.includes('示范 '+k));
    assert.deepEqual(errs,[]);console.log('Browser checks for unfinished siblings, custom-network entry, reload and summary passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
