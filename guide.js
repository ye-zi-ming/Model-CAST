(() => {
  'use strict';
  const nodes=window.modelNodes, engine=window.modelEngine, policy=window.reusePolicy;
  const parent=id=>id.split('.').slice(0,-1).join('.');
  const depthOf=id=>id.split('.').length;
  const ancestor=(id,n)=>id.split('.').slice(0,n).join('.');
  const levelName=n=>String.fromCharCode(64+n);
  const ids=Object.keys(nodes).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  const children={};for(const id of ids)(children[parent(id)]||=[]).push(id);
  const questions=ids.filter(id=>depthOf(id)===3),records=new Set(['2.2.1','3.2.1','3.2.2']);
  const title=id=>id+' '+nodes[id].title;
  const caption=id=>({project:'任务卡',help:'使用指南',recommend:'模型推荐',adapt:'路线设置',library:'候选模型库',review:'验收记录',summary:'方案清单',plan:'判据计划',history:'变更历史'})[id]||title(id);
  const key='model-guide-d-v3',priorKey='model-guide-d-v2',oldKey='model-guide-d-v1',schema='model-navigation/3';
  const blank=()=>({schema,reuse:{settings:{}},planUpdated:'',answers:{},notes:{},fields:{},methods:{},details:{},project:{mode:'train'},review:{},rows:[],history:[],revision:1,notice:'',archiveWarning:''});
  const state=blank(), clone=x=>JSON.parse(JSON.stringify(x));
  const selected=q=>state.answers[q]||[], chosen=d=>selected(parent(d)).includes(d);
  const multipleMethods=e=>['1.1.1.1.1','3.2.1.2.1','1.3.2.1.1'].includes(e);
  const problem='2.1.2.1.1',solver='2.1.2.1.2',pbc='1.1.1.5.1.2.1';
  const conflicts=[
    [problem+'.1',solver+'.3','一般线性最小二乘请用 QR 或 SVD，不能直接对任意设计矩阵做对称特征分解。'],
    [problem+'.2',solver+'.1','本项 QR 用于最小二乘。实对称矩阵的特征问题可选对称特征分解。'],
    [problem+'.2',solver+'.2','该 SVD 条目返回最小二乘系数。实对称矩阵的特征问题可选对称特征分解。']
  ];
  const text=v=>typeof v==='string'&&v.trim();
  const context=window.modelContext({state,nodes,chosen,selected,methodsFor,activeMethod,parent,children});
  let storage=true,cached=null;
  function methodBlock(f){
    if(nodes[f]?.excludesAll?.every(chosen)&&!text(state.fields["1.1.1.8"]?.generatedStructure))return nodes[f].excludedReason;
    const mismatch=conflicts.find(([p,target])=>target===f&&chosen(parent(problem))&&state.methods[problem]?.includes(p));
    return mismatch?.[2]||context.block(f)||'';
  }
  const allowedMethod=f=>!methodBlock(f);
  function methodsFor(e){return chosen(parent(e))?(state.methods[e]||[]).filter(allowedMethod):[]}
  function activeMethod(e){return methodsFor(e)[0]||''}
  function onPath(id){
    const f=ancestor(id,6);
    if(!methodsFor(parent(f)).includes(f))return false;
    for(let n=id;depthOf(n)>6;n=parent(n))if(nodes[parent(n)].choiceLabel&&state.details[parent(n)]!==n)return false;
    return true;
  }
  const activeDetail=p=>onPath(p)?state.details[p]||'':'';
  const chosenDetails=f=>ids.filter(x=>x.startsWith(f+'.')&&nodes[parent(x)].choiceLabel&&activeDetail(parent(x))===x);
  function example(id){
    if(depthOf(id)!==5)return nodes[id].example;
    if(activeMethod(id))return '';
    const contextual=context.example(id);
    if(contextual!==undefined&&contextual!==null)return contextual;
    const available=(children[id]||[]).filter(allowedMethod);
    if(available.length!==(children[id]||[]).length)return available.length===1?nodes[available[0]].implementation:'';
    return nodes[id].example;
  }
  function fieldsFor(d){
    return (nodes[d]?.fields||[]).filter(([k])=>{
      if(d==='1.2.1.5'&&['direct','context','head','tune'].includes(state.reuse.route)&&k.startsWith('network')&&!state.fields[d]?.[k])return false;
      if(k==='oneHotColumns')return methodsFor('1.1.1.1.1').includes('1.1.1.1.1.1');
      if(k==='scaledColumns')return methodsFor('1.1.1.1.1').includes('1.1.1.1.1.2');
      if(k==='lossWeights')return state.fields[d]?.weightMode!=='equal';
      return true;
    });
  }
  function status(id){
    const dep=depthOf(id);
    if(dep<4)return {selected:dep===3&&selected(id).length>0,disabled:false,automatic:false,reason:''};
    if(dep===4){
      const q=parent(id),group=engine.groups(q).find(v=>v.ids.includes(id));
      const other=!group.multiple&&group.ids.find(x=>x!==id&&chosen(x));
      const reason=engine.blocked(id,state.answers,state)||engine.autoReason(id,state.answers);
      const automatic=!!engine.autoReason(id,state.answers);
      return {selected:chosen(id),disabled:!!(reason||other),automatic,other:reason?false:other,reason:reason||(other?'同组已选「'+nodes[other].title+'」，可改选。':'')};
    }
    const d=ancestor(id,4),e=ancestor(id,5),f=ancestor(id,6);
    const reason=!chosen(d)?'请先选中「'+nodes[d].title+'」。':dep>=6&&methodBlock(f)||dep>6&&!onPath(id)&&'请先选定上级方法和相应细项。'||'';
    const pick=dep===5?!!text(state.notes[id]):dep===6?methodsFor(e).includes(id):!!nodes[parent(id)].choiceLabel&&activeDetail(parent(id))===id;
    return {selected:!reason&&pick,disabled:!!reason,automatic:false,reason};
  }
  function relations(){
    const out=engine.relations(state.answers,state);
    const link=(from,to,type,active,description)=>out.push({from,to,type,active,description});
    for(const [from,to,msg] of conflicts)link(from,to,'excludes',activeMethod(problem)===from,msg);
    for(const f of ids)for(const from of nodes[f].excludesAll||[])link(from,f,'excludes',nodes[f].excludesAll.every(chosen)&&!!methodBlock(f),nodes[f].excludedReason);
    for(const [from,to] of [['1.1.2.1','3.1.2.1.1.1'],['1.2.1.2.1.1','1.3.2.1.1.1'],['1.2.1.2.1.1','1.3.2.1.1.2'],['1.2.1.4.1.2','2.1.2.4.1.1'],['1.1.2.1','1.3.2.1.1.2']]){
      link(from,to,'excludes',!!(status(from).selected&&methodBlock(to)&&(from!=='1.1.2.1'||to!=='1.3.2.1.1.2'||state.fields[from]?.labelType==='multiclass')),methodBlock(to)||'依任务类型和部件用途核对适用性，组合任务需分别说明。');
    }
    return out;
  }
  const ready=q=>{
    if(!engine.ready(q,state.answers,state))return false;
    if(q==='1.3.2'&&chosen('1.3.2.9')&&!['objectiveA','objectiveB','combination'].every(k=>text(state.fields['1.3.2.9']?.[k])))return false;
    if(q==='1.3.1'&&chosen('1.3.1.7')&&!['signalA','signalB'].every(k=>text(state.fields['1.3.1.7']?.[k])))return false;
    if(q==='3.1.1'&&((chosen('3.1.1.8')&&!state.fields['3.1.1.8']?.requirement)||(chosen('3.1.1.3')&&!state.fields['3.1.1.3']?.boundary)))return false;
    return true;
  };
  const groupInfo=(q,group)=>engine.groupInfo(q,group,state.answers);
  function flow(){
    const training=state.project.mode==='train',rule=state.project.mode==='rule';
    if(state.reuse.route==='collect')return ['project','recommend','adapt','3.1.1','3.1.2','plan','1.1.1','1.1.2','3.2.2'];
    const selecting=!state.reuse.route||state.reuse.pending;
    const fromExisting=['direct','context'].includes(state.reuse.route)&&!state.reuse.pending;
    return ['project','3.1.1','3.1.2','plan','1.1.1','1.1.2','recommend',...selecting?[]:['adapt'],...rule||fromExisting?[]:['1.2.1'],'1.2.2',
      ...training?['1.3.1','1.3.2','2.1.2','2.1.1','2.2.2','2.2.1']:[],'3.2.1','review','3.2.2'];
  }
  const complete=q=>q==='recommend'?!!state.reuse.route&&!state.reuse.pending&&!policy?.admissible(state,state.reuse.id,state.reuse.route):
    q==='adapt'?!!state.reuse.route&&!state.reuse.pending&&policy.required(state).every(k=>!!text(state.reuse.settings[k]))&&(state.reuse.parts||[]).every(c=>[c.name,c.source,c.route,c.link].every(text)&&(!['tune','head'].includes(c.route)||text(c.compare))):q==='project'?!!(text(state.project.name)&&text(state.project.task)):q==='plan'?state.rows.length>0&&window.modelAssessment.evaluate(state).checks.every(x=>x.plan):
    q==='review'?!!state.review.confirmed:ready(q);
  function next(){
    for(const q of flow()){
      if(complete(q))continue;
      if(q==='recommend'&&!state.project.material&&!state.project.goal&&!state.reuse.route)continue;
      if(q==='1.3.2'&&chosen('1.3.2.9'))return '1.3.2.9';
      if(q==='1.3.1'&&chosen('1.3.1.7'))return '1.3.1.7';
      if(q==='3.1.1'&&engine.ready(q,state.answers,state))return chosen('3.1.1.3')&&!state.fields['3.1.1.3']?.boundary?'3.1.1.3':'3.1.1.8';
      return q;
    }
    return 'summary';
  }
  function warnings(){
    const out=context.warnings();
    const warn=(id,text)=>out.push({id,text});
    if(methodsFor('1.1.1.5.1').includes('1.1.1.5.1.2')&&!activeDetail(pbc))warn('1.1.1.5','请明确孤立或周期体系。周期体系还需设置重复方向。');
    if(chosen('2.2.1.4')&&selected('3.1.1').some(id=>/^3\.1\.1\.[234]$/.test(id))&&!text(state.fields['2.2.1.4']?.newMapping))warn('2.2.1.4','目标包含新对象。请说明如何把未见样本映射到已学表示或分组，只有本批标签时不能直接外推。');
    if(chosen('2.2.2.7')&&!chosen('1.2.2.10'))warn('2.2.2.7','若推断时仍需多个模型，请补充 1.2.2.10 的合并规则。若只使用一份平均权重，说明其生成方式即可。');
    if(methodsFor('1.2.1.5.1').includes('1.2.1.5.1.4')){
      for(const d of ['1.1.1.5','1.1.1.4','1.1.2.2'])if(chosen(d))warn(d,'原子势需记录构型、边界与原子顺序。核对旋转后的能量和力，以及重排原子后力数组的对应关系。');
    }
    if(chosen('1.3.1.2')&&!chosen('1.3.1.3'))warn('1.3.1.2','若目标来自掩码或样本自身的变换，另选自监督信号并写清构造方式。');
    if(activeDetail(pbc)===pbc+'.2'&&!state.fields['1.1.1.5']?.pbc)warn('1.1.1.5','请勾选实际周期方向 a、b、c。');
    if(chosen('2.2.1.8')&&!['failureStep','failureEvidence','lastCheckpoint'].every(k=>text(state.fields['2.2.1.8']?.[k])))warn('2.2.1.8','训练失败原因待补。请注明异常步骤、日志和恢复点。');
    if(chosen('1.3.2.9')&&!ready('1.3.2'))warn('1.3.2.9','联合目标需要两项具体目标及组合规则。');
    if(chosen('1.3.1.7')&&!ready('1.3.1'))warn('1.3.1.7','请分别填写两项学习信号及各自来源。');

    if(selected('2.1.2').length>1&&!text(state.project.stages))warn('2.1.2','选择了多种学习方法，请在任务卡记录各阶段顺序和交接。');
    if(chosen('2.2.1.8')&&selected('3.2.1').length)warn('2.2.1.8','当前证据仅用于故障、对照或流程记录，不表示训练成功。');

    return out;
  }
  const copyRecord=()=>{const {history,notice,archiveWarning,...rest}=state;return clone(rest)};
  const snapshot=()=>clone(state);
  const hasResult=()=>state.rows.some(r=>r.evidence||r.observation||r.isolation)||state.review.artifact||state.review.dataset||state.review.stop||selected('2.2.1').length||selected('3.2.1').length||selected('3.2.2').length||state.review.model||state.review.confirmed||state.rows.some(r=>r.actual||r.ref);
  function archive(reason,old){
    state.history.unshift({date:new Date().toISOString(),reason,record:old});
    state.revision++;
    state.notice=reason+'。旧记录已归档，当前方案需重新核对。';
  }
  function removeBranch(d){
    for(const e of children[d]||[]){
      delete state.notes[e];delete state.methods[e];
      for(const p of Object.keys(state.details))if(p.startsWith(e+'.'))delete state.details[p];
    }
    delete state.fields[d];
  }
  function invalidateMethods(){
    const gone=[];
    for(const [e,items] of Object.entries(state.methods)){
      const keep=items.filter(f=>chosen(parent(e))&&allowedMethod(f));
      if(keep.length<items.length){
        gone.push(...items.filter(f=>!keep.includes(f)));
        delete state.notes[e];
        if(keep.length)state.methods[e]=keep;else delete state.methods[e];
      }
    }
    if(state.fields['1.1.1.1']){
      if(!methodsFor('1.1.1.1.1').includes('1.1.1.1.1.1'))delete state.fields['1.1.1.1'].oneHotColumns;
      if(!methodsFor('1.1.1.1.1').includes('1.1.1.1.1.2'))delete state.fields['1.1.1.1'].scaledColumns;
    }
    if(!methodsFor('1.1.1.5.1').includes('1.1.1.5.1.2'))delete state.details[pbc];
    if(activeDetail(pbc)!==pbc+'.2'&&state.fields['1.1.1.5'])delete state.fields['1.1.1.5'].pbc;
    return gone;
  }
  function dropEvidence(dropRun){
    for(const q of [...(dropRun?['2.2.1']:[]),'3.2.1','3.2.2']){
      for(const d of selected(q))removeBranch(d);
      delete state.answers[q];
    }
    if(dropRun)state.review={};
    else for(const k of ['reason','excluded','confirmed'])delete state.review[k];
    for(const row of state.rows)for(const k of ['actual','ref','isolation','observation','evidence'])delete row[k];
  }
  function commit(reason,kind,fn,recordPrior=false){
    const old=copyRecord(),had=hasResult(),conclusion=selected('3.2.2')[0];
    const hasEvidence=!!(selected('3.2.1').length||conclusion||state.review.confirmed||state.rows.some(r=>r.actual||r.ref||r.observation||r.evidence));
    const changesPlan=kind==='model'||kind==='scope'&&hasEvidence,affectsRun=kind==='run';
    if(kind==='scope')state.planUpdated=new Date().toISOString();
    if(kind!=='conclusion'){
      delete state.answers['3.2.2'];
      if(kind!=='confirm')state.review.confirmed=false;
    }
    if(changesPlan&&had)dropEvidence(kind==='model');
    if(affectsRun&&had&&(conclusion||state.rows.some(r=>r.ref||r.actual)))dropEvidence(false);
    fn();
    if(state.reuse.route&&!state.reuse.pending&&kind!=='conclusion'&&policy.admissible(state,state.reuse.id,state.reuse.route))state.reuse.pending=true;
    const res=engine.reconcile(state.answers,state);
    state.answers=res.answers;
    const gone=invalidateMethods();
    const lost=Object.entries(old.answers).flatMap(([q,ds])=>ds.filter(d=>!chosen(d)&&q!=='3.2.2'));
    const lostNotes=lost.filter(d=>old.fields[d]||(children[d]||[]).some(e=>old.notes[e]||old.methods[e]));
    for(const d of lost)removeBranch(d);
    const changed=gone.length||lostNotes.length;
    const removed=gone[0]||lostNotes[0];
    if(changed)reason+='，撤回关联记录「'+nodes[removed].title+'」';
    if((changesPlan&&had)||(affectsRun&&had&&(conclusion||old.rows.some(r=>r.ref||r.actual)))||conclusion||changed||recordPrior)archive(reason,old);
    else if(res.removed.length||res.added.length)state.notice=[...res.removed.map(v=>'已撤回 '+title(v.id)),...res.added.map(v=>'自动登记 '+title(v.id))].join('。');
    save();return {...res,gone};
  }
  function save(){
    const json=JSON.stringify(state);
    try{localStorage.setItem(key,json);cached=json;storage=true}
    catch{storage=false}
    if(typeof window.onModelChange==='function')window.onModelChange();
  }
  function load(raw,legacy=false){
    const clean=blank();
    const entries=val=>Object.entries(val||{}).filter(([k])=>!['__proto__','prototype','constructor'].includes(k));
    const strings=obj=>Object.fromEntries(entries(obj).filter(([,v])=>typeof v==='string'));
    clean.project={...clean.project,...strings(raw.project)};
    if(!['train','rule','external'].includes(clean.project.mode))clean.project.mode='train';
    clean.planUpdated=typeof raw.planUpdated==='string'?raw.planUpdated:'';
    if(raw.reuse?.route&&policy?.routes[raw.reuse.route]){
      clean.reuse={...strings(raw.reuse),settings:strings(raw.reuse.settings),parts:Array.isArray(raw.reuse.parts)?raw.reuse.parts.map(strings):[],pending:!!raw.reuse.pending};
      if(clean.reuse.edition!==policy.library.version||policy.admissible({...clean,answers:raw.answers||{}},clean.reuse.id,clean.reuse.route))clean.reuse.pending=true;
    }
    clean.review=strings(raw.review);
    clean.review.confirmed=raw.review?.confirmed===true;
    clean.rows=(Array.isArray(raw.rows)?raw.rows:[]).map(strings);
    for(const [d,x] of entries(raw.fields))if(nodes[d]&&depthOf(d)===4)clean.fields[d]=strings(x);
    for(const [e,x] of entries(raw.notes))if(nodes[e]&&depthOf(e)===5&&text(x))clean.notes[e]=x;
    for(const [e,v] of entries(raw.methods)){
      if(!nodes[e]||depthOf(e)!==5)continue;
      const candidates=(Array.isArray(v)?v:[v]).filter(f=>children[e]?.includes(f));
      clean.methods[e]=multipleMethods(e)?[...new Set(candidates)]:candidates.slice(0,1);
    }
    for(const [p,v] of entries(raw.details))if(nodes[p]?.choiceLabel&&children[p]?.includes(v))clean.details[p]=v;
    clean.answers=engine.reconcile(raw.answers||{},clean).answers;
    clean.revision=Number.isSafeInteger(raw.revision)?raw.revision:1;
    if(!legacy){
      if(Array.isArray(raw.history))clean.history=raw.history.filter(x=>x?.record&&typeof x.reason==='string');
      if(typeof raw.notice==='string')clean.notice=raw.notice;
      if(typeof raw.archiveWarning==='string')clean.archiveWarning=raw.archiveWarning;
    }
    Object.assign(state,clean);
    if(legacy){
      const before=copyRecord();
      before.answers=clone(raw.answers||{});
      archive('旧版仅迁移方案，训练与验收须重新绑定，旧样本权重请重新选择',before);
      dropEvidence(true);
      if(state.answers['2.1.1'])state.answers['2.1.1']=selected('2.1.1').filter(d=>!['2.1.1.9','2.1.1.10'].includes(d));
      for(const d of ['2.1.1.9','2.1.1.10'])removeBranch(d);
      state.answers=engine.reconcile(state.answers,state).answers;
    }
    invalidateMethods();
  }
  function refresh(){
    if(!storage)return;
    try{
      const raw=localStorage.getItem(key);
      if(raw&&raw===cached)return;
      if(raw){const parsed=JSON.parse(raw);if(parsed.schema!==schema)throw Error('版本不匹配');load(parsed);cached=raw}
      else if(cached!==null){Object.assign(state,blank());cached=null}
      else {
        const prior=localStorage.getItem(priorKey),old=localStorage.getItem(oldKey);
        if(prior){const v2=JSON.parse(prior);if(v2.schema!=='model-navigation/2')throw Error('旧版版本不匹配');load(v2);save()}
        else if(old){load(JSON.parse(old),true);save()}
      }
    }catch{storage=false}
  }
  function reset(){Object.assign(state,blank());save()}
  function startNew(){
    const old=copyRecord(),history=state.history,revision=state.revision;
    Object.assign(state,blank(),{history,revision});archive('已另建空白方案',old);state.notice='已创建新方案，上一个方案保存在变更历史。';save();
  }
  function dismiss(){state.notice='';save()}
  const category=id=>id.startsWith('3.2.2')?'conclusion':id.startsWith('3.2.1')?'evidence':id.startsWith('3.')?'scope':id.startsWith('2.2.1')?'run':'model';
  function choose(id,replace=false){
    refresh();
    const q=parent(id),group=engine.groups(q).find(x=>x.ids.includes(id));
    if(!group)return;
    const s=status(id);
    if(s.automatic||engine.blocked(id,state.answers,state)||(s.other&&!replace))return;
    const next=selected(q).filter(x=>group.multiple?x!==id:!group.ids.includes(x));
    if(!s.selected)next.push(id);
    return commit((s.selected?'撤回':'选择')+title(id),category(id),()=>{
      let keep=next;
      if(q==='1.1.1'&&!s.selected)keep=id==='1.1.1.8'?[id]:next.filter(x=>x!=='1.1.1.8');
      if(keep.length)state.answers[q]=keep;else delete state.answers[q];
      if(q==='3.2.1'&&s.selected)for(const row of state.rows)if(row.evidence===id){delete row.evidence;delete row.ref;delete row.actual;delete row.observation}
      if(q==='3.2.2')state.review.decidedAt=s.selected?'':new Date().toISOString();
    });
  }
  function setNote(e,value){
    refresh();if(!chosen(parent(e))||state.notes[e]===value)return;
    commit('修改'+title(e),category(e),()=>{if(text(value))state.notes[e]=value;else delete state.notes[e]});
  }
  function setField(d,k,v){
    refresh();if(!chosen(d)||state.fields[d]?.[k]===v)return;
    commit('修改'+title(d)+'的设置',category(d),()=>{(state.fields[d]||={})[k]=v});
  }
  function setMethod(e,f){
    refresh();if(!chosen(parent(e))||(f&&(!children[e]?.includes(f)||!allowedMethod(f))))return;
    const prev=methodsFor(e);
    const next=!f?[]:multipleMethods(e)?prev.includes(f)?prev.filter(v=>v!==f):[...prev,f]:[f];
    if(prev.join()===next.join())return;
    const removes=prev.some(v=>!next.includes(v));
    const obsolete=removes&&(state.notes[e]||state.fields[parent(e)]||prev.some(x=>chosenDetails(x).length));
    return commit('修改'+title(e)+'的方法',category(e),()=>{
      if(removes)delete state.notes[e];
      if(next.length)state.methods[e]=next;else delete state.methods[e];
    },obsolete).gone[0]||'';
  }
  function setDetail(p,id){
    refresh();if(!nodes[p]?.choiceLabel||!onPath(p)||(id&&!children[p].includes(id))||activeDetail(p)===id)return;
    const e=ancestor(p,5),was=activeDetail(p);
    commit('修改'+title(p),category(p),()=>{if(was)delete state.notes[e];if(id)state.details[p]=id;else delete state.details[p]},!!was);
  }
  function setProject(k,v){
    refresh();if(state.project[k]===v)return;
    // Pure terminal punctuation in prose has no effect on the model or evidence.
    const prose=x=>String(x||'').trim().replace(/[。！？]+$/u,'').trim();
    if(['name','task','decision','available','restricted','stages'].includes(k)&&prose(state.project[k])===prose(v)){
      state.project[k]=v;save();return;
    }
    commit('修改任务卡',k==='name'?'metadata':'model',()=>{
      state.project[k]=v;
      if(state.reuse.route&&['mode','taskType','task','available','unit','data'].includes(k))state.reuse.pending=true;
    });
  }
  const matchKeys=['material','goal','focus','labels','labelCount','resources','device','privacy','purpose','match','target','limit'];
  function setMatch(update){
    refresh();
    const p=state.project;
    const changes=Object.entries(update).filter(([k,v])=>matchKeys.includes(k)&&typeof v==='string'&&p[k]!==v);
    if(!changes.length)return;
    return commit('更新模型筛选条件','model',()=>{
      const before=p.goal;
      for(const [k,v] of changes)p[k]=v;
      if(!policy.choices(p.material).some(t=>t.id===p.goal))delete p.goal;
      if(before!==p.goal||changes.some(([k])=>k==='material')){
        for(const k of ['focus','match','target'])if(!(k in update))delete p[k];
      }
      if(changes.some(([k])=>k==='focus')&&!('match' in update))delete p.match;
      if(p.labels!=='labeled')delete p.labelCount;
      if(before!==p.goal&&!('resources' in update))delete p.resources;
      if(state.reuse.route)state.reuse.pending=true;
    });
  }
  function selectRoute(id,r,bring=false){
    refresh();
    const problem=policy.admissible(state,id,r);
    if(problem)return {error:problem};
    const t=policy.taskBy(state.project.goal),candidate=policy.byId(t,id);
    const before=state.reuse,previous=before.route;
    if(previous===r&&before.id===id&&!before.pending&&(!bring||['1.1.1','1.1.2','1.2.1'].every(q=>selected(q).length)))return {ok:true};
    const inputs=policy.expected(state,t,candidate);
    const family=candidate.family||[];
    const routeName=policy.routes[r][0];
    const res=commit('选用'+candidate.name+'，'+routeName,'model',()=>{
      state.project.mode=policy.modeOf(r);
      const keep=previous===r&&before.id===id&&before.goal===(t?.id||'')&&before.edition===policy.library.version;
      state.reuse={id,route:r,edition:policy.library.version,goal:t?.id||'',pending:false,
        name:candidate.name,version:candidate.version,source:candidate.source,family:family.map(title).join('、'),url:candidate.url||'',
        why:candidate.why,check:candidate.check,next:candidate.next,settings:keep?{...before.settings}:{},parts:keep?clone(before.parts||[]):[]};
      if(bring&&t){
        for(const [q,picks] of [['1.1.1',inputs.ins.slice(0,1)],['1.1.2',inputs.outs.slice(0,1)],['1.2.1',['direct','context'].includes(r)?[]:family]]){
          if(picks.length&&!selected(q).length)state.answers[q]=picks.slice();
        }
        if(chosen('1.1.2.1')&&['binary','multiclass','multilabel'].includes(state.project.taskType)&&!state.fields['1.1.2.1']?.labelType){
          (state.fields['1.1.2.1']||={}).labelType=state.project.taskType;
        }
      }
    },!!previous||!!(state.project.mode!==policy.modeOf(r)&&Object.keys(state.answers).some(q=>q.startsWith('2.')||q.startsWith('1.3.'))));
    return {...res,ok:true};
  }
  function clearRoute(){
    refresh();if(!state.reuse.route)return;
    commit('撤回模型路线，保留可兼容的方案选择','model',()=>{
      state.reuse={settings:{}};state.project.mode='train';
    },true);
  }
  function setReuseField(key,value){
    refresh();if(!state.reuse.route||!policy.required(state).includes(key)||state.reuse.settings[key]===value)return;
    const kind=['compare','pilot'].includes(key)?'evidence':'model';
    commit('修改路线设置中的'+policy.fields[key][0],kind,()=>{state.reuse.settings[key]=value});
  }
  function component(index,k,v){
    refresh();const d=state.reuse;
    if(!d.route||d.route==='collect'||d.pending)return;
    if(k==='add')return commit('新增流程组件','model',()=>{(d.parts||=[]).push({})});
    if(!d.parts?.[index])return;
    if(k==='remove')return commit('移除流程组件','model',()=>{d.parts.splice(index,1)},true);
    if(!['name','source','route','link','compare'].includes(k)||d.parts[index][k]===v)return;
    if(k==='route'&&v&&(!Object.hasOwn(policy.routes,v)||v==='collect'||(state.project.mode!=='train'&&policy.training.has(v))))return;
    commit('修改流程组件',k==='compare'?'evidence':'model',()=>{
      d.parts[index][k]=v;
      if(k==='route')delete d.parts[index].compare;
    });
  }
  function setReview(k,v){
    refresh();if(state.review[k]===v)return;
    const kind=k==='confirmed'?'confirm':['model','artifact','dataset','stop'].includes(k)?'run':'evidence';
    commit('修改验收记录',kind,()=>{state.review[k]=v});
  }
  function setRow(i,k,v){
    refresh();if(!state.rows[i]||state.rows[i][k]===v)return;
    const plan=['rule','cap','scope','threshold','group','unit','op','metric'].includes(k);
    commit(plan?'修改验收计划':'修改实际证据',plan?'scope':'evidence',()=>{
      const row=state.rows[i];row[k]=v;
      if(k==='evidence'){delete row.actual;delete row.observation;delete row.ref;delete row.isolation}
    });
  }
  function addRow(){refresh();commit('新增判据','scope',()=>{state.rows.push({op:['binary','multiclass','multilabel'].includes(state.project.taskType)?'ge':'le',part:'inside',scope:window.modelAssessment.scopes(state)[0]||'',cap:window.modelAssessment.capabilities(state)[0]||'',rule:selected('3.1.2')[0]||''})})}
  function removeRow(i){refresh();commit('移除判据','scope',()=>{state.rows.splice(i,1)})}
  function restoreDraft(index){
    refresh();
    const prior=state.history[index]?.record;
    if(!prior)return;
    const current=copyRecord(),history=state.history,revision=state.revision;
    const copy=clone(prior);
    delete copy.answers['3.2.2'];
    delete copy.review.decidedAt;copy.review.confirmed=false;
    load({...copy,history,revision});
    archive('从历史版本 '+prior.revision+' 复制为草稿',current);
    save();
  }
  const localFile=location.protocol==='file:'||!!window.singleGuide;
  const routeHref=(id='')=>localFile?'#branch/'+id:'route.html'+(id?'#'+id:'');
  const mapHref=(id='')=>localFile?'#'+(id||'map'):'index.html#'+(id||'map');
  const g={nodes,ids,parent,depthOf,ancestor,levelName,children,questions,records,state,key,title,caption,selected,chosen,methodsFor,activeMethod,multipleMethods,
    methodBlock,allowedMethod,example,suggestions:context.suggestions,fieldsFor,activeDetail,chosenDetails,status,relations,ready,groupInfo,flow,complete,next,warnings,
    component,setMatch,selectRoute,clearRoute,setReuseField,choose,setNote,setField,setMethod,setDetail,setProject,setReview,setRow,addRow,removeRow,refresh,reset,startNew,restoreDraft,dismiss,snapshot,routeHref,mapHref,
    get persistent(){return storage}};
  window.modelGuide=g;refresh();
})();
