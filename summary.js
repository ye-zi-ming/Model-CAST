(() => {
  'use strict';
  const g=window.modelGuide, assay=window.modelAssessment;
  const el=(tag,t,cls)=>{const v=document.createElement(tag);v.textContent=t||'';if(cls)v.className=cls;return v};
  const projectNames={name:'方案',task:'用途',taskType:'任务类型',mode:'路线',available:'可用信息',restricted:'非推断字段',decision:'成功与失败的影响',rounds:'候选生成',version:'配置标识',unit:'独立样本',data:'数据版本',baseline:'基线',split:'划分边界',config:'配置与随机性',stages:'步骤与部件'};
  const modeNames={train:'训练或微调',external:'检验已有模型',rule:'规则或枚举'};
  const runNames={model:'被测版本',artifact:'产物或运行记录',dataset:'测试集或验证域',stop:'实际停止原因与最终对象',scopeNote:'适用范围',excluded:'排除范围',reason:'依据或待补项',mapping:'多项条件对应关系',decidedAt:'登记时间（UTC）'};
  function download(name,body,type){
    const url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  function describe(s,isHistory=false){
    const names=id=>g.nodes[id]?.title||id||'未指定';
    const rows=[];
    const add=(k,t)=>{if(t)rows.push([k,String(t)])};
    const write=(f,t)=>{if(t&&String(t).trim())add('p',f+'　'+t)};
    add('small','Model-CAST　模型开发导航');
    add('h2',(s.project.name||'未命名方案')+' · 版本 '+s.revision);
    const decision=s.answers['3.2.2']?.[0];
    add('strong',(isHistory?'历史快照，已退出当前方案 · ':'')+(decision?'人工登记 · '+names(decision):'草稿 · 尚未登记结论'));
    add('small','本清单记录填写者提供的方案与证据。程序不验证原始数据的真实性，也不代替科学评审。');
    for(const [k,label] of Object.entries(projectNames))if(s.project.mode==='train'||!['config','rounds','version','split'].includes(k))write(label,k==='taskType'?({binary:'二分类',multiclass:'互斥多分类',multilabel:'多标签分类',regression:'连续量回归',other:'其他或多任务'})[s.project.taskType]:k==='mode'?modeNames[s.project.mode]:k==='rounds'?({once:'一次性求解',many:'多轮候选'})[s.project.rounds]:s.project[k]);
    const selection=window.reusePolicy.describe(s);
    if(selection.length){
      add('h3','模型推荐与适配依据');
      for(const [k,t] of selection)write(k,t);
      if(!isHistory&&s.reuse?.route)for(const issue of window.reusePolicy.problems(s))rows.push(['small',issue,'adapt']);
    }
    write('计划最后编辑时间（UTC）',s.planUpdated);
    for(const [title,qids] of [
      ['验收计划',['3.1.1','3.1.2']],['设计',['1.1.1','1.1.2','1.2.1','1.2.2','1.3.1','1.3.2']],
      ['训练计划',['2.1.2','2.1.1','2.2.2']],['实际训练状态',['2.2.1']],['已登记证据',['3.2.1']]
    ]){
      const active=qids.flatMap(q=>s.answers[q]||[]).filter(d=>d!=='2.2.2.9');
      if(title==='实际训练状态'&&s.answers['2.2.2']?.includes('2.2.2.9'))active.push('2.2.2.9');
      if(!active.length)continue;
      add('h3',title);
      for(const d of active){
        if(!g.nodes[d])continue;
        add('h4',d+'　'+names(g.parent(d))+' · '+names(d));
        for(const [k,label,,opts] of isHistory?g.nodes[d].fields||[]:g.fieldsFor(d)){
          const v=s.fields[d]?.[k];if(v)write(label,opts?.find(x=>x[0]===v)?.[1]||v);
        }
        for(const e of g.children[d]||[]){
          const methods=s.methods[e]||[];
          for(const f of methods)write('方法',names(f));
          if(s.notes[e])write(names(e),s.notes[e]);
          else if(!methods.length)rows.push(['small','待补　'+names(e),e]);
        }
        if(d==='1.1.1.5'&&s.details['1.1.1.5.1.2.1']){
          const id=s.details['1.1.1.5.1.2.1'];write('边界',names(id));
          if(id.endsWith('.2'))write('晶胞周期轴',s.fields[d]?.pbc?.split('').join('、')||'待补');
        }
      }
    }
    add('h3','测试对象与核验记录');
    for(const [k,label] of Object.entries(runNames))if(k!=='decidedAt'||decision)write(label,s.review[k]);
    if(!s.rows.length)add('small','尚未填写逐项判据。');
    s.rows.forEach((r,i)=>{
      const op={le:'≤',lt:'<',ge:'≥',gt:'>',qual:'文字条件'}[r.op]||'';
      add('h4',(i+1)+' · '+(r.metric||'未填写指标')+'　'+(r.part==='outside'?'拟排除':'范围内'));
      write('条件',[names(r.scope),r.group,assay.capNames[r.cap],names(r.rule)].filter(Boolean).join(' · '));
      write('标准',[op,r.threshold||'待补',r.unit].filter(Boolean).join(' '));
      write('实测',r.op==='qual'?[r.observation,({met:'满足',miss:'不满足'})[r.actual]].filter(Boolean).join(' · ')||'待补':[r.actual||'待补',r.unit].filter(Boolean).join(' '));
      write('证据',[names(r.evidence),r.ref,r.isolation].filter(Boolean).join(' · '));
      write('核对',assay.check(s,r).message);
    });
    if(!isHistory){
      const todo=g.flow().filter(id=>!g.complete(id)&&!['3.2.2','review'].includes(id));
      const warn=g.warnings();const pending=[];
      for(const d of g.questions.flatMap(g.selected)){
        if(d==='1.2.1.5'&&g.methodsFor('1.2.1.5.1').length&&!Object.values(s.fields[d]||{}).some(Boolean))continue;
        for(const [k,name] of g.fieldsFor(d))if(!s.fields[d]?.[k]?.trim()){
          if(!g.chosen('1.2.1.5')&&['seedPlan','optimizationChecks'].includes(k))continue;
          pending.push([d,name]);
        }
      }
      if(todo.length||warn.length||pending.length){
        add('h3','待检查事项');
        if(todo.length)write('尚未选齐',todo.map(g.caption).join('、'));
        if(pending.length){
          for(const d of new Set(pending.map(([id])=>id)))rows.push(['small','按适用性补充 · '+names(d)+'　'+pending.filter(([id])=>id===d).map(([,name])=>name).join('、'),d]);
        }
        for(const item of warn)write(item.id,item.text);
      }
    }
    return rows;
  }
  function render(container,history=false){
    const s=g.state;
    const paper=el('section','','summary-sheet');
    const tools=el('div','','action-row no-print');
    const btn=(label,action)=>{const b=el('button',label);b.onclick=action;tools.append(b)};
    const fill=(box,rows)=>{for(const [tag,t,id] of rows){
      const line=el(tag,t);
      if(id&&!history){const a=el('a','填写 →','subtle-link no-print');a.href=g.routeHref(id);line.append('　',a)}
      box.append(line);
    }};
    const name='Model-CAST-'+(s.project.name||'方案').replace(/[^a-zA-Z0-9_\u3400-\u9fff-]/g,'_')+'-v'+s.revision;
    if(history){
      paper.append(el('h2','变更历史'),el('p','以下快照保留已退出当前方案的设置和旧结论，仅供追溯。','muted'));
      if(!s.history.length)paper.append(el('p','暂无历史记录。'));
      else btn('导出含历史的备份',()=>download(name+'-backup.json',JSON.stringify(s,null,2),'application/json'));
      paper.append(tools);
      s.history.forEach(({date,reason,record},index)=>{
        const detail=el('details','','archive-entry');
        const when=new Date(date).toLocaleString('zh-CN',{timeZone:'America/Chicago',hour12:false});
        detail.append(el('summary','版本 '+record.revision+' · '+(record.project.name||'未命名方案')+' · '+when+'（芝加哥）'),el('p',reason,'callout'));
        detail.ontoggle=()=>{
          if(detail.open&&detail.childElementCount===2){
            if(!reason.includes('旧版仅迁移')){
              const restore=el('button','复制此版本为待复核草稿','no-print');
              restore.onclick=()=>{
                if(!confirm('当前记录将归档，所选版本复制为草稿。历史结论不会自动恢复，需要重新核对。'))return;
                g.restoreDraft(index);location.assign(g.routeHref('summary'));
              };detail.append(restore);
            }
            fill(detail,describe(record,true));
          }
        };
        paper.append(detail);
      });
    }else{
      const rows=describe(s);
      btn('导出文字清单',()=>download(name+'.txt','\uFEFF'+rows.map(([tag,v])=>tag.startsWith('h')?'\n'+v:v).join('\n'),'text/plain;charset=utf-8'));
      btn('打印或存为 PDF',()=>window.print());
      const a=el('a','查看变更历史（'+s.history.length+'）','subtle-link');a.href=g.routeHref('history');tools.append(a);
      paper.append(tools);fill(paper,rows);
    }
    container.replaceChildren(paper);
  }
  window.renderRouteSummary=render;
})();
