(() => {
  'use strict';
  window.modelReview=({g,element:el,link,go,draw,reuse})=>{
    const s=g.state,assess=window.modelAssessment, label=id=>g.nodes[id]?.title||id;
    const a=(id,text)=>link(text||g.caption(id),g.routeHref(id),'subtle-link');
    const add=(box,text,action,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=action;box.append(b);return b};
    const options=ids=>ids.map(k=>[k,label(k)]);
    const signs=[['le','不高于 ≤'],['lt','低于 <'],['ge','不低于 ≥'],['gt','高于 >'],['qual','逐例或文字判据']];
    function paintAgain(){
      const scroll=window.scrollY,id=document.activeElement?.id;
      draw();document.getElementById(id)?.focus({preventScroll:true});window.scrollTo(0,scroll);
    }
    function input(box,id,caption,value,hint,save,opts,rerender=false){
      const wrap=el('label',undefined,'form-field'),name=el('span',caption);
      const field=el(opts?'select':'input');
      field.id=id;
      if(opts){field.add(new Option(hint||'请选择',''));for(const [v,t] of opts)field.add(new Option(t,v))}
      else{field.type='text';field.placeholder=hint||'';field.autocomplete='off'}
      field.value=value||'';
      field.addEventListener(opts?'change':'input',()=>{save(field.value);if(rerender)paintAgain();else verdict()});
      wrap.append(name,field);box.append(wrap);return field;
    }
    const grid=section=>{const box=el('div',undefined,'field-grid');section.append(box);return box};
    function project(section){
      section.append(el('div','开始 · 任务卡','eyebrow'),el('h2','先定义要解决的问题'),el('p','先写用途和可接受的结果，再选择模型。导航记录方案并核对结果。实际建模与训练请在外部代码环境中完成。','lead'));
      let box=grid(section);
      const fill=(key,title,hint,opts)=>input(box,'project-'+key,title,s.project[key],hint,v=>g.setProject(key,v),opts,!!opts);
      fill('name','方案名称','例如 晶体能量与力预测');

      fill('taskType','任务类型 · 用于提前匹配指标','暂不指定',[['regression','连续量回归'],['binary','二分类'],['multiclass','互斥多分类'],['multilabel','多标签分类'],['other','其他或多任务']]);
      fill('task','任务与使用范围','谁将在什么条件下使用哪些输出？');
      reuse.intake(section);
      const advanced=el('div',undefined,'project-advanced');
      advanced.append(el('h3','补充数据、基线与运行条件'));
      section.append(advanced);box=grid(advanced);
      const mode=fill('mode','手动填写模式（采用推荐后自动调整）','选择路线',[['train','训练或微调'],['external','检验已有模型'],['rule','规则或枚举，无训练']]);mode.options[0].disabled=true;
      if(s.reuse?.route)mode.disabled=true;
      fill('available','输入与预测时点','推断时可获得哪些信息？');
      fill('restricted','仅训练或评测时可见的字段','如实验标签、未来读数和参考计算结果');
      fill('decision','成功与失败的后果','如何使用输出，哪些错误尤其重要？');
      fill('unit','独立样本与留出边界','按材料家族、骨架、批次或时间划分');
      fill('baseline','参照与基线','如均值预测、现有流程或原始模型');
      fill('data','数据来源与版本','清单版本、标签来源、单位及质控规则');
      if(s.project.mode==='train'){
        fill('split','开发与最终测试','哪些数据参与拟合、调参和独立测试？');
        fill('config','配置和随机性','代码、环境、配置文件、随机种子等');
        fill('rounds','验证候选产生方式','按所选算法判断',[['once','只求解一次，无连续候选'],['many','迭代产生多轮候选']]);
        fill('version','开发记录或配置标识','便于追溯到使用的数据、脚本和环境');
      }
      fill('stages','处理步骤与部件关系','各阶段的输入、方法、输出和先后次序');
      const selected=g.selected('3.1.1').concat(g.selected('3.1.2'));
      if(selected.length){
        const preview=el('div',undefined,'callout');
        preview.append(el('strong','已约定的范围与判据'),el('p',selected.map(label).join('、')));
        for(const r of s.rows)preview.append(el('p',[r.group,r.metric,signs.find(x=>x[0]===r.op)?.[1],r.threshold,r.unit].filter(Boolean).join(' ')));
        preview.append(a('plan','核对判据计划 →'));section.append(preview);
      }
      const tip=el('p','任务卡与清单只保存在当前浏览器。变更方案或判据会使原结论失效。请先导出需要保留的清单。','callout');
      section.append(tip);
      const actions=el('div',undefined,'action-row');
      actions.append(link('确定验收范围 →',g.routeHref('3.1.1'),'nav-link primary'),link('浏览完整总图',g.mapHref(),'subtle-link'));
      section.append(actions);
      const samples=el('section',undefined,'guide-samples');
      samples.append(el('h3','从示例了解路线'),el('p','仅说明如何填写，不预置训练结果或通过结论。','muted'));
      for(const [t,description,path] of [
        ['自定义神经网络 · 配比与辅助信息','方案示例：输入配比和其他可用信息，分别提取组分与配对特征。记录张量形状、融合方式和参数量，先检查单批反向传播。再用独立脚本训练，验证集早停，最后回填实测量。','1.2.1.5 1.3.2.1 2.1.2.2 2.1.1.4 2.2.2.3 2.2.2.6 3.2.1.2'],
        ['材料数据自检','按归一化配比检查同输入异标签。确认相同材料不跨数据集，检查未见元素、零邻居原子，按组报告最差误差和样本量。','1.1.1.1 1.1.1.5 2.1.1.13 3.1.2.4 3.2.1.5'],
        ['晶体结构与原子势','选择周期邻居图，设置晶胞轴。能量与力分别规定单位和误差门槛，按未见材料家族留出。','1.1.1.5 1.1.2.2 1.2.1.5 1.3.2.9 3.2.1.2'],
        ['晶系分类','使用互斥多分类，按材料分组。选择分类树的基尼划分，核对各类召回率和整体准确率。','1.1.2.1 1.2.1.2 2.1.2.3 3.1.2.1'],
        ['连续量回归','核对输入和响应的对应关系。列满秩可用 QR，遇到秩亏时检查 SVD。用独立样本比较误差。','1.1.1.1 1.2.1.1 2.1.2.1 3.1.2.1']
      ]){
        const detail=el('details');detail.append(el('summary',t),el('p',description));
        for(const d of path.split(' '))detail.append(a(d,label(d)),'　');
        samples.append(detail);
      }
      section.append(samples);
    }
    function verdict(){
      const box=document.getElementById('review-status');if(!box)return;
      const result=assess.evaluate(s);box.replaceChildren();
      // A changed model or test set moves evidence to history. Remove stale field values immediately.
      for(const [i,row] of s.rows.entries())for(const k of ['ref','actual','isolation','observation','evidence']){
        const control=document.getElementById('row-'+i+'-'+k);
        if(control&&control!==document.activeElement)control.value=row[k]||'';
      }
      for(const k of ['reason','excluded']){
        const control=document.getElementById('review-'+k);
        if(control&&control!==document.activeElement)control.value=s.review[k]||'';
      }
      result.checks.forEach((c,i)=>{
        const badge=document.getElementById('test-'+i);
        if(badge){
          const r=s.rows[i];
          const margin=Number(r.actual)-Number(r.threshold);
          let explain='';
          if(c.ok&&r.op!=='qual'){
            explain='　实测值减门槛为 '+Number(margin.toPrecision(6))+' '+r.unit+'。';
            if(Math.abs(margin)<=Math.max(1e-12,Math.abs(Number(r.threshold))*.01))explain+='接近或等于门槛，请对照原始精度、舍入方式和单位后再登记。';
          }
          badge.textContent=c.message+explain;badge.className=c.ok?(c.passed?'status pass':'status miss'):'status';}
      });
      const ack=document.getElementById('confirm-record');if(ack)ack.checked=!!s.review.confirmed;
      const issues=[...new Set([...result.common,...result.coverage])];
      if(issues.length){const list=el('ul');issues.forEach(v=>list.append(el('li',v)));box.append(list)}
      for(const id of g.children['3.2.2']){
        const why=g.status(id).reason,row=el('div',undefined,'verdict-row');
        const button=add(row,(g.chosen(id)?'撤回 · ':'登记 · ')+label(id),()=>{g.choose(id,true);paintAgain()},'');
        button.id='decide-'+id;button.disabled=!!(why&&g.status(id).disabled&&!g.status(id).other&&!g.chosen(id));
        if(button.disabled)row.append(el('span',why,'muted'));
        if(g.chosen(id))row.append(el('strong','当前人工结论','status pass'));
        box.append(row);
      }
    }
    function ledger(section,actual){
      section.append(el('div',actual?'核对 · 实际记录':'预设 · 测试前填写','eyebrow'),el('h2',actual?'验收记录':'逐项定义判据'),
        el('p',actual?'仅登记已有证据。工具比较数值并检查记录条件，证据真实性与科学适用性由填写人核对。':'一行对应一个具体范围、一项能力及其判据。能量和力应分开记录，所有列出的条件均为必需项。','lead'));
      const links=el('div',undefined,'action-row');
      for(const q of ['3.1.1','3.1.2',...(actual?['plan','3.2.1']:[])])links.append(a(q));
      section.append(links);
      const scopes=assess.scopes(s),caps=assess.capabilities(s),rules=g.selected('3.1.2');
      if(!scopes.length||!caps.length||!rules.length||!g.ready('3.1.1')){
        const tip=el('p','请先选择适用条件、能力和判定标准。如涉及群组、时间或使用约束，还需指定类型。','callout');
        for(const d of ['3.1.1.3','3.1.1.8'])if(g.chosen(d))tip.append(' ',a(d));section.append(tip);
      }
      if(actual){
        const info=el('div',undefined,'info-box');
        info.append(el('h3','本次测试对象'));
        if(s.project.mode==='train')info.append(a('2.2.1','登记实际训练状态'));
        const run=grid(info);
        const fill=(k,t,h)=>input(run,'review-'+k,t,s.review[k],h,v=>g.setReview(k,v));
        fill('model',s.project.mode==='rule'?'规则或程序版本':'被测模型与版本','可唯一定位的版本或检查点');
        fill('artifact','产物与运行标识','模型文件、程序或记录位置');
        fill('dataset','测试集或验证域版本','批次、组清单、时间或枚举范围');
        if(s.project.mode==='train')fill('stop','实际停止原因和最终对象','实际轮次、停止条件、采用哪个候选或组合');
        info.append(el('p','改变被测对象会将已有检验记录移至历史。请先确定对象，再登记证据。','muted'));
        section.append(info);
        if(s.rows.length>1){
          const shared=el('div',undefined,'callout');
          shared.append(el('p','同一测试集可复用首行的隔离核查说明。仅补充同一范围与对象下的空白栏，实测值和证据来源仍需逐项核对。'));
          add(shared,'复用首行隔离说明',()=>{
            const first=s.rows[0];
            if(!first.isolation?.trim()){alert('请先填写首行的边界核查。');return}
            s.rows.forEach((row,i)=>{if(i>0&&row.group===first.group&&row.scope===first.scope&&row.cap!=='cost'&&!row.isolation?.trim())g.setRow(i,'isolation',first.isolation)});
            paintAgain();
          });section.append(shared);
        }
        if(!g.selected('3.2.1').length)section.append(el('p','尚未登记取证方式。','callout'),a('3.2.1','选择已取得的证据 →'));
      }
      if(!actual){
        const memo=el('div',undefined,'callout');
        memo.append(el('strong','判据草稿与填写提示'));
        const selected=rules.map(id=>[id,s.notes[id+'.1']||g.example(id+'.1')]);
        for(const [id,note] of selected){
          const line=el('p');line.append(a(id,label(id)),'　',s.notes[id+'.1']?'已填说明　':'仅作示例　',note||'请补充指标、方向和单位。');memo.append(line);
        }
        memo.append(el('p','按每个指标单列记录。方案说明中的文字不会自动转换为判定值，需核对方向、单位与小数精度。','muted'));
        if(scopes.length&&caps.length&&rules.length){
          const options=el('div',undefined,'action-row');
          add(options,'补齐未建行的判据类型',()=>{
            for(const rule of rules)if(!s.rows.some(x=>x.rule===rule)){g.addRow();g.setRow(s.rows.length-1,'rule',rule)}
            paintAgain()
          });memo.append(options);
        }
        section.append(memo);
      }
      if(!s.rows.length)section.append(el('p','还没有判据行。','callout'));
      s.rows.forEach((r,i)=>{
        const panel=el('section',undefined,'info-box');
        const heading=el('div',undefined,'action-row spread');
        heading.append(el('h3','第 '+(i+1)+' 项'+(actual&&r.metric?' · '+r.metric:'')));
        if(!actual)add(heading,'删除本项',()=>{if(confirm('删除这条判据并归档受影响的记录？')){g.removeRow(i);draw()}});
        panel.append(heading);
        const box=grid(panel);
        const field=(k,t,h,opts,rerender=false)=>input(box,'row-'+i+'-'+k,t,r[k],h,v=>g.setRow(i,k,v),opts,rerender);
        if(!actual){
          field('scope','适用条件','选择条件',options(scopes));
          field('group','对象或子范围','例如 常温未见材料家族');
          field('cap','待验证能力','选择能力',caps.map(z=>[z,assess.capNames[z]]));
          field('rule','判据类型','选择判据',options(rules));
          field('metric','指标或核查项目','例如 各晶系召回率、每原子能量 MAE');
          field('op','通过规则','选择方向',signs,true);
          field('threshold',r.op==='qual'?'文字通过条件':'数值门槛',r.op==='qual'?'逐项写清满足条件的定义':'请输入数字');
          if(r.op!=='qual')field('unit','单位','如 %、meV/atom、eV/Å、1');
        }else{
          box.className='rule-text';box.textContent=[label(r.scope),r.group,assess.capNames[r.cap],label(r.rule),signs.find(x=>x[0]===r.op)?.[1],r.threshold,r.unit].filter(Boolean).join(' · ');
          if(!assess.check(s,r).plan)panel.append(a('plan','请先补齐或重新绑定计划 →'));
          const review=grid(panel),actualField=(k,t,h,opts,redraw)=>input(review,'row-'+i+'-'+k,t,r[k],h,v=>g.setRow(i,k,v),opts,redraw);
          actualField('part','本次拟确认范围','范围内',[['inside','范围内，须达标'],['outside','未达或未测，拟排除该范围']]);
          actualField('evidence','对应证据','请选择实际取得的证据',options(g.selected('3.2.1')),true);
          actualField('ref','证据位置与记录','报告、样本清单、日志或证明编号');
          if(r.cap!=='cost'&&r.scope!=='3.1.1.1')actualField('isolation','边界核查','与拟合及调参数据的隔离方式或独立条件');
          if(r.op==='qual'){
            actualField('observation','实际观察','记录核查结果、分母和不符合项');
            actualField('actual','按预定规则人工核查','尚未核查',[['met','满足'],['miss','不满足']]);
          }else actualField('actual','实测值（'+(r.unit||'同一单位')+'）','请输入数值，不含单位');
          panel.append(el('p',undefined,'status'));panel.lastChild.id='test-'+i;
        }
        section.append(panel);
      });
      if(!actual){
        const actions=el('div',undefined,'action-row');
        add(actions,'＋ 添加判据',()=>{g.addRow();draw();document.getElementById('row-'+(s.rows.length-1)+'-group')?.focus()});
        actions.append(a('1.1.1','继续选择输入 →'),a('review','已有结果，填写实测值'));
        section.append(actions);
      }else{
        const specify=grid(section);
        const note=(k,t,h)=>input(specify,'review-'+k,t,s.review[k],h,v=>g.setReview(k,v));
        note('scopeNote','本次结论的适用范围','明确对象、工况与适用边界');
        note('reason','判定依据、限制或待补项','指出通过依据、未达条件或缺失证据');
        note('excluded','限定通过时的排除范围','未获准的对象及原因');
        note('mapping','多项条件的对应关系','各指标针对哪些对象，如何联合判定');
        const ack=el('label',undefined,'attest'),checkbox=el('input');checkbox.type='checkbox';checkbox.id='confirm-record';
        checkbox.onchange=()=>{g.setReview('confirmed',checkbox.checked);verdict()};
        ack.append(checkbox,'已核对被测版本、所有必需条件与证据，确认记录完整且对应本次测试。');
        section.append(ack);
        const result=el('div',undefined,'review-status');result.id='review-status';section.append(result);
        section.append(link('查看方案清单 →',g.routeHref('summary'),'nav-link'));
      }
    }
    return {project,ledger,verdict};
  };
})();
