(() => {
  'use strict';
  const definitions = {
    '1.1.1': [['原始输入或表示',1,6],['输入组合',7,7,true,false],['生成条件',8,8,true,false]],
    '1.1.2': [['各输出的用途与数据类型',1,7],['多输出的对应关系',8,8,true,false]],
    '1.2.1': [['模型表示、结构与假设',1,10],['组合关系',11,11,true,false]],
    '1.2.2': [['推断步骤',1,10]],
    '1.3.1': [['标注来源与信号构造',1,6],['联合信号',7,7,true,false]],
    '1.3.2': [['分项目标与约束',1,8],['多目标组合',9,9,true,false]],
    '2.1.1': [
      ['训练数据范围',1,2,false],['迭代更新粒度',3,5,false],['读取顺序与阶段',6,8,true,false],
      ['损失权重',9,9,true,false],['抽样概率与重采样',10,10,true,false],['学习单位',11,12,true,false],
      ['样本加工',13,13,true,false],['多来源数据',14,14,true,false]
    ],
    '2.1.2': [['求解与更新方式',1,5],['统计推断与策略学习',6,7,true,false],['分阶段或组合学习',8,8,true,false]],
    '2.2.1': [['实际取得的模型状态',1,7],['本次运行失败',8,8,true,false]],
    '2.2.2': [['预设停止条件',1,4],['拟保留或重拟合的模型',5,8],['本次运行结果（自动）',9,9,true,false]],
    '3.1.1': [['适用条件',1,4],['待验证的能力与要求',5,8]],
    '3.1.2': [['事先约定的判据',1,7]],
    '3.2.1': [['实际取得的证据',1,9]],
    '3.2.2': [['人工登记的验收结论',1,4,false]]
  };
  const byQuestion={},parents={};
  for(const [q,rows] of Object.entries(definitions)){
    byQuestion[q]=rows.map(([label,start,last,multiple=true,required=true])=>{
      const ids=[];
      for(let i=start;i<=last;i++){const id=q+'.'+i;parents[id]=q;ids.push(id)}
      return {label,ids,multiple,required};
    });
  }
  const groups=q=>byQuestion[q]||[];
  const list=(a,q)=>Array.isArray(a[q])?a[q]:[];
  const has=(a,id)=>list(a,parents[id]).includes(id);
  const failed='2.2.1.8',noModel='2.2.2.9',early='2.2.2.3',empty='1.1.1.8';
  const singleRun=a=>list(a,'2.1.2').length>0 && list(a,'2.1.2').every(x=>['2.1.2.1','2.1.2.4'].includes(x));
  const needsBatch=a=>has(a,'2.1.2.2');
  const noOutputs=['3.2.1.1','3.2.1.2','3.2.1.3','3.2.1.5','3.2.1.7'];
  const onlyCost=(a)=>list(a,'3.2.1').length>0 && list(a,'3.2.1').every(id=>id==='3.2.1.9');
  function blocked(id,a,record){
    const q=parents[id];
    if(!q)return '选项编号不存在。';
    if(record?.reuse?.route==='collect'&&q==='3.2.1')return '尚在补充数据，确认具体路线后再登记验收证据。';
    if(record?.project.mode!=='train' && record && (id.startsWith('2.') || ((record.project.mode==='rule'||record.reuse?.route)&&q.startsWith('1.3.')))){
      return '此路线跳过拟合。需要训练时请在任务卡选择“训练或微调”。';
    }
    if(id===noModel&&!has(a,failed))return '仅在本次训练失败时自动填写。';
    if(id===failed&&list(a,'2.2.1').some(d=>d!==failed))return '请先撤回已登记的有效模型状态，再记录本次失败。';
    if(has(a,failed)){
      if((q==='2.2.1'&&id!==failed)||noOutputs.includes(id))return '本次没有有效模型。请先撤回失败状态。';
      if(q==='3.2.2'&&id!=='3.2.2.4')return '本轮训练失败，不能以运行故障代替模型能力验收。';
    }
    if(id===early&&record?.project.rounds==='once')return '任务卡中声明仅一次求解。逐轮早停需有多轮验证候选。';
    if(id===early && singleRun(a))return '当前只有一次求解或实例保留。若另有迭代阶段，请先登记相应的学习方法。';
    if(q==='3.2.2' && id!=='3.2.2.4'){
      if(!list(a,'3.2.1').length)return '请先登记实际检验证据。';
      if(onlyCost(a)&&list(a,'3.1.1').some(d=>/^3\.1\.1\.[567]$/.test(d))&&!has(a,'3.1.1.8'))return '仅有运行成本不能判定模型输出能力。';
      if(!record)return '需要核对模型、范围、判据和实测结果。';
      return window.modelAssessment.evaluate(record).blocks[id]||'';
    }
    return '';
  }
  const autoReason=(id,a)=>id===noModel&&has(a,failed)?'训练失败，保留原计划，不登记有效定型结果。':'';
  function reconcile(input={},record){
    const answers={},added=[],removed=[];
    for(const [q,rows] of Object.entries(byQuestion)){
      const keep=[];
      for(const group of rows){
        const x=[...new Set(list(input,q).filter(v=>group.ids.includes(v)))];
        keep.push(...(group.multiple?x:x.slice(0,1)));
      }
      if(keep.length)answers[q]=keep;
    }
    if(has(answers,empty))answers['1.1.1']=[empty];
    if(has(answers,failed))answers['2.2.1']=[failed];
    for(const q of Object.keys(byQuestion)){
      if(!answers[q])continue;
      const keep=[];
      for(const d of answers[q]){
        const reason=blocked(d,answers,record?{...record,answers}:null);
        if(reason)removed.push({id:d,reason});else keep.push(d);
      }
      if(keep.length)answers[q]=keep;else delete answers[q];
    }
    if(has(answers,failed)&&!has(answers,noModel)){
      (answers['2.2.2']||=[]).push(noModel);added.push({id:noModel,reason:autoReason(noModel,answers)});
    }
    return {answers,added,removed};
  }
  function groupInfo(q,group,a){
    let required=group.required;
    if(group.ids[0]==='2.1.1.3')required=needsBatch(a);
    if(['1.1.1','1.1.2','1.2.1','1.3.1','1.3.2','2.1.2','2.2.1'].includes(q)&&groups(q).length>1){
      required=false;
    }
    return {...group,required};
  }
  function ready(q,a,record){
    const ids=list(a,q);
    if(!ids.length||ids.some(id=>parents[id]!==q||blocked(id,a,record)))return false;
    if(q==='2.2.2'&&has(a,failed))return has(a,noModel);
    return groups(q).every(gr=>{
      const count=ids.filter(x=>gr.ids.includes(x)).length;
      return (!groupInfo(q,gr,a).required||count)&& (gr.multiple||count<2);
    });
  }
  function relations(a={},record){
    const links=[];
    const add=(from,to,type,active,description)=>links.push({from,to,type,active:!!active,description});
    for(const from of ['2.1.2.1','2.1.2.4'])add(from,early,'excludes',has(a,from)&&singleRun(a),'没有逐轮候选时不使用验证早停。');
    add(failed,noModel,'auto',has(a,failed),'失败自动登记为无可用定型结果，保留预设计划。');
    for(const id of [...noOutputs,'3.2.2.1','3.2.2.2','3.2.2.3'])add(failed,id,'excludes',has(a,failed),'没有有效模型时不登记其输出检验或达标判断。');
    for(const id of ['3.2.2.1','3.2.2.2','3.2.2.3']){
      for(const from of ['3.1.1','3.1.2','3.2.1'])add(from,id,'requires',list(a,from).length,'有范围、判据及对应实测证据后方可登记结论。');
      add('3.2.1.9',id,'excludes',onlyCost(a)&&list(a,'3.1.1').some(x=>/^3\.1\.1\.[567]$/.test(x))&&!has(a,'3.1.1.8'),'仅有成本记录不能证明预测质量。');
    }
    return links;
  }
  window.modelEngine={groups,groupInfo,blocked,autoReason,reconcile,ready,relations,has,singleRun};
})();
