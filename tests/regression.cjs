'use strict';
// Usage: node regression.cjs /path/to/trusted/site /path/to/separate/results
// Tests the actual navigation code, using in-memory storage and NO browser data.
// The audit of valid and superseded signed results has its own test script.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=fs.realpathSync(process.argv[2]||path.join(__dirname,'..'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'regression-results'));
const checkDirs = ['checks','regression-results'].map(name=>path.join(root,'tests',name));
if (out===root || (out.startsWith(root+path.sep) && !checkDirs.includes(out))) throw Error('请选择源码目录以外的输出目录。');
fs.mkdirSync(out,{recursive:true});
const write=(name,body)=>fs.writeFileSync(path.join(out,'regression-'+name),body);
const table=(name,rows)=>write(name+'.tsv','\uFEFF'+rows.map(r=>r.map(v=>String(v??'').replace(/[\t\r\n]+/g,' ')).join('\t')).join('\n')+'\n');
const json=(name,obj)=>write(name+'.json',JSON.stringify(obj,null,2)+'\n');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const skip=new Set(['app.js','map-layout.js','viewport.js','branches.js','route.js','summary.js','review.js']);
const scripts=[...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/ig)]
  .map(m=>m[1].split(/[?#]/)[0].replace(/^\.\//,'')).filter(f=>!skip.has(f));
const program=scripts.map(f=>{
  assert.ok(/^[\w.-]+\.js$/.test(f),'仅接受导航目录中的本地脚本');
  return new vm.Script(fs.readFileSync(path.join(root,f),'utf8'),{filename:f});
});
const boot=(store=new Map())=>{
  const localStorage={
    getItem:k=>store.has(k)?store.get(k):null, setItem:(k,v)=>store.set(k,String(v)),
    removeItem:k=>store.delete(k),clear:()=>store.clear()
  };
  const c=vm.createContext({localStorage,location:{protocol:'file:',hash:''},URL,structuredClone,console});
  c.window=c;
  for(const p of program)p.runInContext(c);
  return {g:c.modelGuide,e:c.modelEngine,store};
};
const {g,e,store}=boot();
assert.ok(g?.setField && g?.methodsFor && g?.ready && e?.groups,'需加载本次修订版导航。');
const ids=Array.from(g.ids).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
const tier=n=>ids.filter(i=>g.depthOf(i)===n);
const Q=tier(3),D=tier(4),E=tier(5),F=tier(6),H=ids.filter(i=>g.nodes[g.parent(i)]?.choiceLabel);
const choices=[...D,...F,...H],groups=Q.flatMap(q=>e.groups(q)),links=g.relations();
const has=(id,x=g)=>Boolean(x.status(id).selected), title=i=>g.nodes[i]?.title;
const conclusion=i=>/^3\.2\.2\.[123]$/.test(i);
const report={scripts,nodes:ids.length,depth:Array.from({length:9},(_,i)=>tier(i+1).length),
  selectable:choices.length,groups:groups.length,links:links.length,failures:[]};
const error=(id,err)=>{report.failures.push({id,error:String(err.message||err)})};
const check=(id,test)=>{try{test();return true}catch(err){error(id,err);return false}};
const clean=()=>{store.clear();g.reset()};
const hint=id=>g.status(id).reason||'';
function pick(id) {
  if(has(id))return true;
  if(id==='2.2.2.9')pick('2.2.1.8');
  else if(g.depthOf(id)===4)g.choose(id,true);
  else if(g.depthOf(id)===6){if(pick(g.ancestor(id,4)))g.setMethod(g.parent(id),id)}
  else if(H.includes(id)){if(pick(g.ancestor(id,6)))g.setDetail(g.parent(id),id)}
  else throw Error('非选择项 '+id);
  return has(id);
}
function use(...options){for(const id of options)assert.ok(pick(id),id+' '+hint(id))}
function withdraw(id){assert.ok(has(id),id);g.choose(id);assert.ok(!has(id),id+' 撤回后仍生效')}
function refresh(){g.refresh()}
const snapshot=x=>JSON.stringify(choices.filter(id=>has(id,x)));
const validURL=v=>{try{return ['http:','https:'].includes(new URL(v).protocol)}catch{return false}};
const indexed=[['节点','标题','层级','结构及来源格式','直接操作或前置','刷新并重载','注释或方法检查','字段数']];
const fields=[];
const fieldItems=new Set();
function fieldSpec(id,row) {
  const [key,label,placeholder,opts]=row;
  assert.ok(g.depthOf(id)===4 && key && label,'缺失字段或非 D 层 '+key);
  if(opts)assert.ok(opts.length && opts.every(a=>Array.isArray(a)&&a.length===2&&a[1]),'无效枚举 '+key);
  const code=id+'|'+key;
  if(!fieldItems.has(code)){
    fieldItems.add(code);
    fields.push([id,key,opts?.filter(a=>a[0]).map(a=>a[0])||['测试 '+key]]);
  }
}
let selectableOK=0,locked=0,notes=0,methodRounds=0,detailRounds=0;
check('结构',()=>{
  assert.deepEqual(report.depth,[3,7,14,120,121,47,4,6,3]);
  assert.equal(ids.length,new Set(ids).size);
  assert.equal(groups.flatMap(x=>x.ids).sort().join(),D.slice().sort().join());
  for(const edge of links){
    assert.ok(ids.includes(edge.from)&&ids.includes(edge.to),edge.from+' → '+edge.to);
    assert.ok(edge.description?.trim(),edge.from+' → '+edge.to);
  }
});
for(const id of ids){
  const n=g.nodes[id],level=g.depthOf(id);
  const valid=check('结构 '+id,()=>{
    assert.ok(n.title?.trim()&&n.description?.trim(),'缺少标题或说明');
    assert.ok(g.children[g.parent(id)]?.includes(id),'缺少父子索引');
    if(level>1)assert.ok(g.nodes[g.parent(id)],'父项不存在');
    if(level===6)assert.ok(n.implementation?.trim()&&n.check?.trim(),'缺实施或核验');
    for(const key of ['source','reference'])if(n[key])assert.ok(validURL(n[key]),'非网页链接');
    for(const [name,url] of n.refs||[])assert.ok(name?.trim()&&validURL(url),'无效出处 '+url);
    const keys=new Set();
    for(const [key,label,placeholder,opts] of n.fields||[]){
      assert.ok(level===4 && key && label && !keys.has(key),'重复或缺失字段 '+key);
      keys.add(key);
      fieldSpec(id,[key,label,placeholder,opts]);
    }
  });
  let choice='非选择项',reload='',detail='';
  if(choices.includes(id))check('单项 '+id,()=>{
    clean();const ok=pick(id);
    if(conclusion(id)){
      choice='无实测时阻止结论'; assert.ok(!ok&&hint(id),'未填记录竟可直接判定或未说明前提');locked++;
    }else{
      choice='可达';assert.ok(ok,'未能选取 '+hint(id));selectableOK++;
    }
    if(D.includes(id)&&ok&&g.fieldsFor)for(const row of g.fieldsFor(id))fieldSpec(id,row);
    const before=snapshot(g);
    refresh();assert.equal(snapshot(g),before,'刷新后选择变化');
    const reopened=boot(new Map(store)).g;
    assert.equal(snapshot(reopened),before,'重载后选择变化');reload='一致';
    if(F.includes(id)){
      const eId=g.parent(id);assert.ok(reopened.methodsFor(eId).includes(id));
      g.setMethod(eId,g.multipleMethods(eId)?id:'');refresh();
      assert.ok(!has(id),'方法撤销失败');methodRounds++;detail='方法可撤回';
    }else if(H.includes(id)){
      const p=g.parent(id);assert.equal(reopened.activeDetail(p),id);
      g.setDetail(p,'');refresh();assert.ok(!has(id),'细项撤销失败');detailRounds++;detail='细项可撤回';
    }
  });
  if(E.includes(id))check('回答 '+id,()=>{
    clean();const p=g.parent(id),note='记录 '+id+'　单位 Å\n第二行';
    use(p);g.setNote(id,note);refresh();
    assert.equal(g.state.notes[id],note,'笔记保存');assert.ok(has(id),'已填回答未生效');
    assert.equal(boot(new Map(store)).g.state.notes[id],note,'重载笔记');reload='一致';
    g.setNote(id,'');refresh();assert.ok(!has(id),'清除失败');
    g.setNote(id,note);withdraw(p);refresh();assert.ok(!has(id),'撤回上级后旧回答仍活跃');
    detail='写入、清除、撤回隐藏';notes++;
  });
  indexed.push([id,n.title,g.levelName(level),valid?'通过':'异常',choice,reload,detail,n.fields?.length||0]);
}
let fieldWrites=0;
for(const [id,key,items] of fields)for(const value of items)check('字段 '+id+' '+key+' '+value,()=>{
  clean();use(id);
  if(key==='oneHotColumns')use('1.1.1.1.1.1');
  if(key==='scaledColumns')use('1.1.1.1.1.2');
  if(key==='lossWeights')g.setField(id,'weightMode','weighted');
  assert.ok(g.fieldsFor(id).some(([k])=>key===k),'记录项不可见');
  g.setField(id,key,value);refresh();
  assert.equal(g.state.fields[id]?.[key],value,'字段未保存');
  g.setField(id,key,'');refresh();assert.ok(!g.state.fields[id]?.[key],'字段未清除');fieldWrites++;
});
Object.assign(report,{selectableOK,locked,noteRounds:notes,methodRounds,detailRounds,fields:fields.length,fieldValues:fields.reduce((a,b)=>a+b[2].length,0),fieldWrites,
  nodesWithRefs:ids.filter(i=>g.nodes[i].refs?.length).length});
table('nodes',indexed);
const pairRows=[['先项','后项','先项最初生效','先项最终生效','后项最终生效','共同生效','受限结论前置','后项未生效原因','刷新前后不一致','两方向共同生效不同']];
const counts={attempts:0,gateAttempts:0,ordinary:0,both:0,neither:0,changed:0,asymmetric:0,violations:0,byType:{}};
const pairIssues=[];
const seenActive=new Map();
// A second VM reads the data flushed by the first; cached refresh alone can hide serialization drift.
const reader=boot(store).g;
const linkKey=({from,to,type})=>from+'|'+to+'|'+type;
// This relation needs a field value, not merely a selected class-output branch.
clean();use('1.1.2.1');g.setField('1.1.2.1','labelType','multiclass');
const classLink=g.relations().find(l=>l.from==='1.1.2.1'&&l.to==='1.3.2.1.1.2');
if(classLink?.active&&!g.allowedMethod(classLink.to))seenActive.set(linkKey(classLink),['1.1.2.1','labelType=multiclass',classLink.description]);
const typeOf=x=>g.levelName(g.depthOf(x));
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const pairInvariant=()=>{
  const answers=g.state.answers;
  if(g.chosen('1.1.1.8')&&g.selected('1.1.1').length>1)return '无外部条件与其他输入共存';
  if(g.chosen('2.2.1.8')!==g.chosen('2.2.2.9'))return '训练失败与自动状态不对应';
  if(g.chosen('2.2.1.8')&&g.selected('2.2.1').length>1)return '训练成功与失败并存';
  if(g.selected('3.2.2').some(conclusion))return '没有实测前置却保留结论';
  for(const q of Object.keys(answers)){
    for(const group of e.groups(q))if(!group.multiple&&(answers[q]||[]).filter(k=>group.ids.includes(k)).length>1)return '单选组多项 '+q;
  }
  for(const k of Object.keys(g.state.methods)){
    const fs=g.methodsFor(k);
    if(!g.multipleMethods(k)&&fs.length>1)return '方法单选冲突 '+k;
    if(fs.some(f=>!has(f)||!g.allowedMethod(f)||!g.chosen(g.parent(k))))return '方法生效状态不一致 '+k;
  }
  return '';
};
const pair=(a,b)=>{
  clean();const first=pick(a);pick(b);
  const before=[has(a),has(b)],gate=conclusion(a)||conclusion(b);
  const reason=!before[1]?hint(b):'';
  const inconsistent=pairInvariant();
  if(inconsistent){
    counts.violations++;if(pairIssues.length<20)pairIssues.push([a,b,inconsistent]);
  }
  if(seenActive.size<links.length)for(const l of g.relations()){
    if(!l.active||seenActive.has(linkKey(l)))continue;
    const status=g.status(l.to);
    // "requires" is one satisfied prerequisite, not a statement that all others are met.
    const correct=l.type==='auto'?status.selected&&status.automatic:l.type==='requires'?has(l.from):
      status.disabled&&!status.selected&&(g.depthOf(l.to)!==6||!g.allowedMethod(l.to));
    if(correct)seenActive.set(linkKey(l),[a,b,l.description]);
  }
  refresh();reader.refresh();
  const changed=!same(before,[has(a),has(b)])||!same(before,[has(a,reader),has(b,reader)]);
  if(changed){
    counts.changed++;if(pairIssues.length<20)pairIssues.push([a,b,'刷新后所测两项选择变更']);
  }
  const both=before[0]&&before[1],type=typeOf(a)+'→'+typeOf(b);
  const family=counts.byType[type]??={attempts:0,gate:0,both:0};
  counts.attempts++;family.attempts++;
  if(gate){counts.gateAttempts++;family.gate++}else counts.ordinary++;
  if(both){counts.both++;family.both++}
  if(!before[0]&&!before[1])counts.neither++;
  const line=[a,b,+first,+before[0],+before[1],+both,+gate,reason,+changed];
  pairRows.push(line);return line;
};
for(let i=1;i<choices.length;i++)for(let j=0;j<i;j++){
  const x=pair(choices[j],choices[i]),y=pair(choices[i],choices[j]);
  const diff=+(x[5]!==y[5]);counts.asymmetric+=diff;x.push(diff);y.push(diff);
}
check('两两测试',()=>{
  assert.equal(counts.attempts,choices.length*(choices.length-1));
  assert.equal(counts.changed+counts.violations,0,JSON.stringify(pairIssues));
  assert.equal(seenActive.size,links.length,'以下声明未观察到满足其目标行为的触发样例 '+links.filter(r=>!seenActive.has(linkKey(r))).map(linkKey).join(' '));
});
table('pairs',pairRows);
table('links',[['从','至','类型','触发且目标行为一致','先选','后选或字段设置','触发时文字'],...links.map(r=>[r.from,r.to,r.type,+seenActive.has(linkKey(r)),...(seenActive.get(linkKey(r))||['','',r.description])])]);
Object.assign(report,{pairs:counts,pairIssues,linksActiveInPairs:seenActive.size});
// Focused reproductions. Stored result predicates (T01–03 etc.) belong to
// the companion acceptance tests; no synthetic pass record is injected here.
const tests=[],delegate=['T01','T02','T03','T08','T21','T25','T29'];
const scenario=(id,name,fn)=>{
  clean();
  const ok=check(id+' '+name,fn);
  tests.push({id,name,ok,selected:choices.filter(i=>has(i)),warnings:g.warnings(),error:ok?'':report.failures.at(-1).error});
};
function blocked(id){
  assert.ok(g.status(id).disabled&&hint(id),'未说明禁用理由 '+id);
  assert.ok(!pick(id),'程序仍可选择 '+id);
  refresh();assert.ok(!has(id));
}
function guidance(eid){
  return [g.example(eid),...g.suggestions(eid)].filter(Boolean).join(' ');
}
const warning=pattern=>assert.match(g.warnings().map(x=>x.text).join(' '),pattern);
const cost='3.2.1.9',approved='3.2.2.1',partial='3.2.2.2',failed='3.2.2.3';
const onlyCost=scope=>use(scope,'3.1.1.5','3.1.2.1',cost);
const noExternal='1.1.1.8',network='1.2.1.5.1',mace=network+'.4';
const graph='1.1.1.5',edge='1.1.1.5.1.2',periodic=edge+'.1.2';
const oneHot='1.1.1.1.1.1',scale='1.1.1.1.1.2',gini='1.2.1.2.1.1';
const solver='2.1.2.1',ols=solver+'.1.1',eigen=solver+'.1.2',qr=solver+'.2.1';
const early='2.2.2.3',best='2.2.2.6',bad='2.2.1.8',none='2.2.2.9';
scenario('T04','未见对象只记录成本，阻止限定通过',()=>{onlyCost('3.1.1.3');blocked(partial)});
scenario('T05','当前对象只记录成本，阻止全通过',()=>{onlyCost('3.1.1.1');blocked(approved)});
scenario('T06','只登记证据类型不能通过',()=>{use('3.2.1.2');blocked(approved)});
scenario('T07','未记录预测指标不能据耗时判预测失败',()=>{onlyCost('3.1.1.3');blocked(failed)});
scenario('T09','无外部条件令 MACE 方法与原回答退出',()=>{
  use(graph,mace);g.setNote(network,'原方案采用 MACE');use(noExternal);refresh();
  assert.ok(!has(graph)&&!has(mace)&&!has(network));
});
scenario('T10','撤回不相容输入后不能自动恢复 MACE',()=>{
  use(graph,mace,noExternal,'1.1.1.2');refresh();assert.ok(!has(noExternal)&&!has(mace));
  assert.ok(!has(mace,boot(new Map(store)).g));
});
scenario('T11','两类特征可分别编码并保持并选',()=>{
  use(oneHot,scale);refresh();assert.ok(has(oneHot)&&has(scale));
  g.setMethod(g.parent(oneHot),oneHot);refresh();assert.ok(!has(oneHot)&&has(scale));
});
scenario('T12','组合输入保留周期图与晶胞轴',()=>{
  use(periodic);g.setField(graph,'pbc','ab');use('1.1.1.7','1.1.1.1');refresh();
  assert.ok(has(periodic)&&has(edge)&&has(graph)&&has('1.1.1.7'));
  assert.equal(g.state.fields[graph].pbc,'ab');
});
scenario('T13','无序多分类使用相应指标并过滤 MAE',()=>{
  use('1.1.2.1');g.setField('1.1.2.1','labelType','multiclass');use(gini,'3.1.2.1');
  assert.ok(!g.allowedMethod('3.1.2.1.1.1'));assert.match(guidance('3.1.2.1.1'),/准确|召回|F1/i);
  assert.ok(!g.allowedMethod('1.3.2.1.1.2'),'多类互斥仍允许直接套用二分类交叉熵');
});
scenario('T14','基尼分类树给出相应分裂提示',()=>{
  use(gini,'2.1.2.3');assert.match(guidance('2.1.2.3.1'),/基尼|不纯度|Gini/i);
  use('2.1.2.3.1.1');assert.match(g.nodes['2.1.2.3.1.1'].implementation,/基尼|不纯度|Gini|G\s*=\s*1[−-]Σp/i);
});
scenario('T15','直接求解不强制更新粒度',()=>{
  use(ols,qr,'2.1.1.1');const q='2.1.1',group=e.groups(q).find(r=>r.ids.includes('2.1.1.3'));
  assert.ok(!g.groupInfo(q,group).required);
  use('2.1.2.2');assert.ok(g.groupInfo(q,group).required);
});
scenario('T16','仅保存实例不按轮早停，混合迭代可登记',()=>{
  use('1.2.1.4.1.1','2.1.2.4.1.1');blocked(early);
  use('2.1.2.2',early);assert.ok(has('2.1.2.4')&&has(early));
});
scenario('T17','等权损失与重采样可分别记录',()=>{
  use('2.1.1.9');g.setField('2.1.1.9','weightMode','equal');use('2.1.1.10');refresh();
  assert.ok(has('2.1.1.9')&&has('2.1.1.10'));assert.equal(g.state.fields['2.1.1.9'].weightMode,'equal');
});
scenario('T18','联合目标要求两项具体目标和组合规则',()=>{
  const q='1.3.2',d=q+'.9';use(d);assert.ok(!g.ready(q));use(q+'.1');
  g.setField(d,'objectiveA','能量');g.setField(d,'objectiveB','力');assert.ok(!g.ready(q));
  g.setField(d,'combination','量纲归一后等权');refresh();assert.ok(g.ready(q));
});
scenario('T19','本轮失败及撤回均保留早停和选模计划',()=>{
  use(early,best,bad);assert.ok(has(early)&&has(best)&&has(none));
  withdraw(bad);refresh();assert.ok(has(early)&&has(best)&&!has(none));
});
scenario('T20','按组与按时间的独立留出可共同选择',()=>{
  const fn='3.2.1.2.1.';use('3.1.1.3');g.setField('3.1.1.3','boundary','both');use(fn+'1',fn+'2');refresh();
  assert.ok(has(fn+'1')&&has(fn+'2'));
});
scenario('T22','改为一次求解会撤销早停',()=>{use(early,solver);refresh();blocked(early)});
scenario('T23','改为对称特征值问题撤销最小二乘 QR',()=>{
  use(ols,qr,eigen);refresh();assert.ok(has(eigen)&&!has(ols)&&!has(qr));blocked(qr);
});
scenario('T24','失败自动记录无可用模型并阻止通过',()=>{
  use(bad,cost);assert.ok(has(none)&&g.status(none).automatic);blocked(approved);blocked(partial);
});
scenario('T26','中心化与非负矩阵分解并用时提示输入域',()=>{
  use(scale,'1.2.1.8.1.2');warning(/非负|负值|负数|NMF/);
});
scenario('T27','逻辑回归配普通最小二乘提示区分子问题',()=>{
  use('1.2.1.1.1.2','1.3.2.1.1.2',ols,qr);warning(/最小二乘|逻辑回归|二项|IRLS/i);
});
scenario('T28','结构合法性不能由耗时证明',()=>{
  use('3.1.1.2','3.1.1.8','3.1.2.3',cost);g.setField('3.1.1.8','requirement','constraint');blocked(approved);
});
scenario('T30','无有效模型时端到端记录不能作为模型验收',()=>{
  use(bad);pick('3.2.1.6');blocked(approved);blocked(partial);blocked(failed);
});
scenario('T31','PCA 和聚类区分步骤或提示主方向目标',()=>{
  use('1.2.1.8.1.1','1.3.2.5');pick('1.3.2.5.1.1');
  assert.match(guidance('1.3.2.5.1')+' '+g.warnings().map(w=>w.text).join(' '),/PCA|主成分|主方向|方差|降维/i);
});
scenario('T32','缺少证据时仅允许证据不足',()=>{
  use('3.1.1.3','3.1.1.5','3.1.2.1');blocked(approved);blocked(partial);blocked(failed);use('3.2.2.4');
});
scenario('S01','训练失败与有效状态相斥',()=>{use('2.2.1.1');blocked(bad);withdraw('2.2.1.1');use(bad);blocked('2.2.1.1')});
scenario('S02','混合输入、输出、模型、信号和算法分别并列保存',()=>{
  const all=['1.1.1.1',graph,'1.1.2.1','1.1.2.2','1.2.1.1','1.2.1.5','1.3.1.1','1.3.1.3','2.1.2.1','2.1.2.2'];
  use(...all);refresh();for(const x of all)assert.ok(has(x),x);
});
scenario('S03','无训练规则模式不要求模型拟合',()=>{
  g.setProject('mode','rule');refresh();assert.equal(g.state.project.mode,'rule');
  blocked('1.3.1.1');blocked('2.1.2.1');use('1.2.2.9.1.1');
});
scenario('S04','外部模型验收不虚构本次训练',()=>{
  g.setProject('mode','external');refresh();assert.equal(g.state.project.mode,'external');
  blocked('2.2.1.1');blocked('2.1.2.2');use('3.1.1.3');
});
scenario('S05','撤销迭代阶段后重算早停适用性',()=>{
  use(solver,'2.1.2.2',early);withdraw('2.1.2.2');refresh();assert.ok(has(solver)&&!has(early));
});
scenario('S06','所有求解问题与算法组合均符合适用关系',()=>{
  for(const problem of [ols,eigen]){
    clean();use(problem);
    for(const fn of ['2.1.2.1.2.1','2.1.2.1.2.2','2.1.2.1.2.3']){
      assert.equal(g.allowedMethod(fn),fn.endsWith('.3')===(problem===eigen),problem+' '+fn);
    }
  }
});
scenario('S07','单选切换不联带清除其他组',()=>{
  use('2.1.1.2','2.1.1.3','2.1.1.4','2.1.1.7','2.1.1.9','2.1.1.10');refresh();
  assert.ok(!has('2.1.1.3')&&has('2.1.1.2')&&has('2.1.1.4')&&has('2.1.1.7')&&has('2.1.1.9')&&has('2.1.1.10'));
});
scenario('S08','训练结果的 256 个子集均可幂等规范化，包含失败时保留计划',()=>{
  const q='2.2.1',plan='2.2.2';
  for(let mask=0;mask<256;mask++){
    const input={[q]:g.children[q].filter((_,i)=>mask&(1<<i)),[plan]:[early,best]};
    const a=e.reconcile(input).answers,b=e.reconcile(a).answers;
    assert.equal(JSON.stringify(a),JSON.stringify(b));
    assert.equal(a[plan].includes(none),Boolean(mask&128));
    assert.ok([early,best].every(i=>a[plan].includes(i)));
    if(mask&128)assert.equal(a[q].join(),bad);
  }
});
scenario('S09','改为无序类别后原回归误差退出，恢复数值类型也不自动恢复方法',()=>{
  const num='1.1.2.2',cls='1.1.2.1',metric='3.1.2.1.1.1';use(num,metric);
  withdraw(num);use(cls);refresh();assert.ok(!has(metric));
  withdraw(cls);use(num);refresh();assert.ok(!has(metric));
});
scenario('S10','先选特征值求解器时，数学问题同步显示特征对',()=>{
  use('2.1.2.1.2.3');assert.match(guidance('2.1.2.1.1'),/特征值|特征向量/);
});
scenario('S11','逐样本、全批量和混合更新的提示按方案变化',()=>{
  use('2.1.1.5','2.1.1.14','2.1.2.2');
  assert.match(guidance('2.1.1.14.1'),/逐样本|单条|一条/);
  use('2.1.1.3');assert.match(guidance('2.1.2.2.1'),/全部|全批量/);
});
scenario('S12','TD 状态价值记录与目标衔接',()=>{
  use('2.1.2.7.1.1','2.2.1.6');assert.match(guidance('2.2.1.6.1'),/V\(s\)|状态价值/);
});
scenario('S13','MACE 示例明确区分能量和力的验收',()=>{
  use(periodic,'1.1.2.2',mace,'3.1.2.1');const text=guidance('3.1.2.1.1');
  assert.match(text,/能量/);assert.match(text,/原子/);assert.match(text,/力/);assert.match(text,/Å/);
});
scenario('S14','组合输入和关闭外部条件双向互斥',()=>{
  use('1.1.1.1',graph,'1.1.1.7',noExternal);
  assert.equal(g.selected('1.1.1').join(),noExternal);
  use(graph);assert.equal(g.selected('1.1.1').join(),graph);
});
scenario('S15','无外部条件下不能直接选用原子势',()=>{
  use(noExternal,'1.2.1.5');blocked(mace);
});
scenario('S16','预设计划与训练失败不能被解释为已有有效定型',()=>{
  use(early,best,bad);assert.ok(g.status(none).automatic);
  g.choose(none,true);assert.ok(has(none),'自动状态不应允许手动撤回');
  assert.ok(has(early)&&has(best),'预设计划不能被异常状态清除');
});
scenario('S17','周期条件切换后不保留过期轴，轴组合完整重载',()=>{
  use(periodic);warning(/周期方向|周期轴/);
  for(const axes of ['a','b','c','ab','ac','bc','abc']){
    g.setField(graph,'pbc',axes);
    const reopened=boot(new Map(store)).g;
    assert.equal(reopened.state.fields[graph].pbc,axes);
    assert.ok(has(periodic,reopened));
  }
  use(edge+'.1.1');refresh();
  assert.ok(!has(periodic)&&!g.state.fields[graph]?.pbc);
  use(periodic);warning(/周期方向|周期轴/);
});
scenario('S18','旧版方案迁移保留分支、方法、笔记与历史，移除旧验收和已变义的权重选项',()=>{
  const oldKey='model-guide-d-v1',note='旧版邻居表记录';
  const old=JSON.stringify({
    answers:{'1.1.1':[graph],'2.1.1':['2.1.1.9','2.1.1.10'],'2.2.1':['2.2.1.1'],'3.2.1':['3.2.1.2'],'3.2.2':[approved]},
    methods:{'1.1.1.5.1':edge},notes:{'1.1.1.5.1':note,'2.1.1.9.1':'旧版等权','2.2.1.1.1':'旧参数'},
    details:{[edge+'.1']:periodic}
  });
  const legacy=new Map([[oldKey,old]]);const migrated=boot(legacy).g;
  assert.equal(legacy.get(oldKey),old);assert.ok(legacy.has(migrated.key));
  assert.equal(migrated.state.notes['1.1.1.5.1'],note);
  assert.ok(has(periodic,migrated)&&has(edge,migrated));
  for(const x of ['2.1.1.9','2.1.1.10','2.2.1.1','3.2.1.2',approved])assert.ok(!has(x,migrated),x);
  assert.ok(!migrated.state.notes['2.1.1.9.1']&&!migrated.state.notes['2.2.1.1.1']);
  const history=migrated.state.history;
  assert.ok(history.length>0&&history[0].record.answers['3.2.2'].includes(approved));
  assert.equal(history[0].record.notes['2.2.1.1.1'],'旧参数');
  assert.equal(boot(legacy).g.state.history.length,history.length,'重复迁移');
});
scenario('S19','旧版未选或失效的 MACE 方法不能出现在当前路径',()=>{
  const values=new Map([['model-guide-d-v1',JSON.stringify({answers:{'1.1.1':[noExternal],'1.2.1':['1.2.1.5']},methods:{[network]:mace},notes:{[network]:'旧版 MACE'}})]]);
  const migrated=boot(values).g;
  assert.ok(!has(mace,migrated)&&!has(network,migrated));
  migrated.choose(graph,true);assert.ok(!has(mace,migrated)&&!has(network,migrated));
});
scenario('S20','另建方案后旧记录只留历史，可重新加载',()=>{
  use(graph,periodic);g.setProject('name','项目一');g.setField(graph,'pbc','ac');
  g.startNew();
  const newGuide=boot(new Map(store)).g;
  assert.ok(!has(graph,newGuide)&&!has(periodic,newGuide));
  const old=newGuide.state.history[0].record;
  assert.equal(old.project.name,'项目一');assert.equal(old.fields[graph].pbc,'ac');
});
scenario('S21','上下游选择移除旧结果并保存历史归属',()=>{
  use('1.2.1.1.1.1',ols,qr,'2.2.1.1');g.setNote('2.2.1.1.1','旧拟合系数');
  use('3.2.1.2');g.setNote('3.2.1.2.1','旧训练集的独立检验');
  withdraw('1.2.1.1');use(gini);refresh();
  assert.ok(!has('2.2.1.1')&&!has('3.2.1.2'));
  assert.ok(!g.state.notes['2.2.1.1.1']&&!g.state.notes['3.2.1.2.1']);
  assert.ok(g.state.history.some(h=>h.record.notes['2.2.1.1.1']==='旧拟合系数'&&h.record.notes['3.2.1.2.1']==='旧训练集的独立检验'));
});
scenario('S22','规划顺序先定义验收目标和判据，再学习和独立评价',()=>{
  const steps=g.flow();
  assert.ok(steps.indexOf('3.1.1')<steps.indexOf('2.1.1')&&steps.indexOf('plan')<steps.indexOf('2.1.2'));
  assert.ok(steps.indexOf('2.2.1')<steps.indexOf('review')&&steps.indexOf('review')<steps.indexOf('3.2.2'));
  assert.equal(g.next(),'project');
});
const original=tests.filter(t=>t.id.startsWith('T')).map(t=>t.id);
check('原场景分工',()=>assert.deepEqual([...original,...delegate].sort(),Array.from({length:32},(_,i)=>'T'+String(i+1).padStart(2,'0'))));
report.scenarios={ran:tests.length,passed:tests.filter(t=>t.ok).length,original,acceptanceSuite:delegate};
report.notes=[
  '成对尝试含满足所需上级的自动选择。遇到单选会改选，已选项不重复撤回。无可定型通过训练失败触发。',
  '没有伪造验收前提。涉及完整通过、限定通过和未通过的尝试单列，需在验收专测中构造有效记录。',
  '共同生效表示程序状态，可包含需要复核的组合，不代表所有科学前提成立。',
  '组合刷新复核同时检查写入会话和独立读取会话。声明联动的 requires 仅核对来源前提已具备，其他前置仍须独立满足。',
  '顺序差异数按无序对计。上游变更导致旧实测数据退出是允许的行为，刷新漂移另作失败检查。',
  '来源仅核对数据格式，未访问网址。测试未执行页面排版、真实训练或实验。',
];
json('scenarios',tests);
json('metrics',report);
console.log(JSON.stringify(report,null,2));
if(report.failures.length)process.exitCode=1;
