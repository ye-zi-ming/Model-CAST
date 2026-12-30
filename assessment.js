(() => {
  'use strict';
  const present=v=>typeof v==='string'&&!!v.trim();
  const number=v=>present(v)&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())&&Number.isFinite(Number(v));
  const scopes=s=>(s.answers['3.1.1']||[]).filter(d=>Number(d.split('.').pop())<=4);
  const capNames={'3.1.1.5':'单项任务','3.1.1.6':'完整任务','3.1.1.7':'不确定性或拒答',cost:'运行成本',constraint:'稳定性或领域约束'};
  function capabilities(s){
    const list=s.answers['3.1.1']||[], cats=list.filter(x=>capNames[x]);
    if(list.includes('3.1.1.8')){
      const kind=s.fields['3.1.1.8']?.requirement;
      if(['cost','both'].includes(kind))cats.push('cost');
      if(['constraint','both'].includes(kind))cats.push('constraint');
    }
    return cats;
  }
  function check(s,r){
    const has=(q,id)=>(s.answers[q]||[]).includes(id);
    const invalid=message=>({ok:false,message,plan:false});
    const wait=message=>({ok:false,message,plan:true});
    if(!scopes(s).includes(r.scope)||!capabilities(s).includes(r.cap)||!has('3.1.2',r.rule))return invalid('请绑定当前选中的范围、能力和判据。');
    if(!present(r.group)||!present(r.metric))return invalid('填写具体对象或子范围及检验指标。');
    const qual=r.op==='qual';
    if(qual&&!present(r.threshold))return invalid('写明逐例规则或文字通过条件。');
    if(!qual&&(!['ge','le','gt','lt'].includes(r.op)||!present(r.unit)||!number(r.threshold)))return invalid('请填写方向、有限数值门槛和单位。无量纲可填 1。');
    if(!has('3.2.1',r.evidence)||!present(r.ref))return wait('请先选择取证方式，再填写可核实的记录位置或编号。');
    const ev=Number(r.evidence.split('.').pop());
    if(r.cap==='cost'&&ev!==9)return wait('运行成本需要对应的实测成本记录。');
    if(r.cap!=='cost'&&ev===9)return wait('运行成本不能作为输出质量或领域约束的证据。');
    if(r.cap!=='cost'&&r.scope!=='3.1.1.1'){
      if(ev===1)return wait('当前建模样本不能代表新对象。');
      if(!present(r.isolation))return wait('写明新对象或新条件如何独立于拟合和选模。');
      if([4,7].includes(ev)&&![2,3,5,6,8].some(n=>has('3.2.1','3.2.1.'+n)))return wait('参考或评审还需配套留出、重复、边界、前瞻或完备性检验记录。');
      if(r.scope==='3.1.1.3'){
        const kind=s.fields['3.1.1.3']?.boundary;
        if(!kind)return wait('请指定按群组、时间或双重边界隔离。');
        if(ev===2||([4,7].includes(ev)&&![3,5,6,8].some(n=>has('3.2.1','3.2.1.'+n)))){
          const methods=s.methods['3.2.1.2.1']||[];
          if(kind!=='time'&&!methods.includes('3.2.1.2.1.1'))return wait('请在留出支线选用按组留出并核对组标识。');
          if(kind!=='group'&&!methods.includes('3.2.1.2.1.2'))return wait('请在留出支线选用按时间留出并核对时间边界。');
        }
      }
    }
    if(qual && (!['met','miss'].includes(r.actual)||!present(r.observation)))return wait('请填写实际观察与逐项人工判定。');
    if(!qual&&!number(r.actual))return wait('请填写同一单位下的有限实测值。');
    const v=Number(r.actual),t=Number(r.threshold);
    const passed=qual?r.actual==='met':({ge:v>=t,le:v<=t,gt:v>t,lt:v<t})[r.op];
    return {ok:true,plan:true,passed,message:passed?'满足该项条件':'该项未达标'};
  }
  function evaluate(s){
    const list=q=>s.answers[q]||[], r=s.review, p=s.project;
    const scope=scopes(s),cap=capabilities(s),rules=list('3.1.2');
    const common=[], coverage=[], checks=s.rows.map(row=>check(s,row));
    if(s.reuse?.route)common.push(...window.reusePolicy.problems(s));
    if(!present(p.name)||!present(p.task))common.push('在任务卡填写方案名称和用途。');
    if(!present(r.model)||!present(r.dataset)||!present(r.artifact))common.push('登记被测版本、测试集或验证域，以及产物或记录位置。');
    if(p.mode==='train'&&(!list('2.2.1').length||list('2.2.1').includes('2.2.1.8')||!present(r.stop)))common.push('需有有效训练状态与实际停止原因。检验已有模型时可切换到外部模型路线。');
    if(!scope.length||!cap.length||!rules.length)common.push('先选择范围、能力和判据。');
    if(list('3.1.1').includes('3.1.1.8')&&!['cost','constraint','both'].includes(s.fields['3.1.1.8']?.requirement))common.push('在 3.1.1.8 区分成本与领域约束。');
    if(!s.rows.length)common.push('至少建立一条验收判据记录。');
    if(!list('3.2.1').length)common.push('尚未选择实际取得的证据。');
    if(!present(r.scopeNote))common.push('说明本次核验的具体适用范围。');
    if(!present(r.reason))common.push('请记录判定理由和仍待验证的限制。');
    if(!r.confirmed)common.push('请核对所有条件与证据，确认记录对应当前版本。');
    if(s.rows.some((row,i)=>!checks[i].plan))coverage.push('有判据尚未定义完整。');
    for(const [items,key] of [[scope,'scope'],[cap,'cap'],[rules,'rule']]){
      if(items.some(id=>!s.rows.some(row=>row[key]===id)))coverage.push('存在尚未关联的范围、能力或判据。');
    }
    if((scope.length>1||cap.length>1||rules.length>1)&&!present(r.mapping))coverage.push('请写明多项要求的对应关系与必须同时满足的条件。');
    const inside=s.rows.map((x,i)=>i).filter(i=>s.rows[i].part!=='outside');
    const outside=s.rows.map((x,i)=>i).filter(i=>s.rows[i].part==='outside');
    const allPass=items=>items.length>0&&items.every(i=>checks[i].ok&&checks[i].passed);
    const full=common[0]||coverage[0]||(outside.length?'存在范围外的记录，请核对限定范围或改回范围内。':'')||(!allPass(inside)?'全部必需记录都须有对应证据且达标。':'');
    const partial=common[0]||coverage[0]||(!present(r.excluded)||!outside.length?'需写明未获准范围和原因，并列出范围外的未达或未测记录。':'')||
      (!allPass(inside)?'限定范围内的每一条记录均须达标。':'')||
      (outside.some(j=>inside.some(i=>s.rows[j].group.trim()===s.rows[i].group.trim()))?'限定通过必须区分清楚适用与排除的对象，不能只删去同一对象的未达指标。':'')||
      (outside.some(j=>!inside.some(i=>s.rows[i].cap===s.rows[j].cap&&s.rows[i].rule===s.rows[j].rule&&s.rows[i].metric.trim()===s.rows[j].metric.trim()&&s.rows[i].op===s.rows[j].op&&
        (s.rows[i].op==='qual'?s.rows[i].threshold.trim()===s.rows[j].threshold.trim():s.rows[i].unit.trim()===s.rows[j].unit.trim()&&Number(s.rows[i].threshold)===Number(s.rows[j].threshold))))?'限定范围应缩小对象范围，不能删除未验证的能力或必需指标。':'')||
      (allPass(outside)?'范围外各项也已达标，请核对范围划分。':'');
    const fail=common[0]||(!checks.some(c=>c.ok&&!c.passed)?'未通过需指出有证据的未达标项目。':'');
    return {common,coverage:[...new Set(coverage)],checks,blocks:{'3.2.2.1':full,'3.2.2.2':partial,'3.2.2.3':fail,'3.2.2.4':''}};
  }
  window.modelAssessment={check,evaluate,capabilities,capNames,scopes};
})();
