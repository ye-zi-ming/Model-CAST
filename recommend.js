// All matching runs offline. The catalogue is independent of the numbered question tree.
(() => {
  'use strict';
  window.modelPicker=({g,element:el,link,go,draw})=>{
    const R=window.reusePolicy,s=g.state, name=id=>g.nodes[id]?.title||id;
    const href=(id,label,css='subtle-link')=>link(label||g.caption(id),g.routeHref(id),css);
    const btn=(label,fn,cls='')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b};
    const labelMap={direct:'直接使用',context:'提示或参考数据',head:'只训练预测头',tune:'微调已有模型',fit:'复用方法重新训练',design:'自主设计',rule:'规则或机理',collect:'先补数据'};
    const setupHeads={direct:'核对现成模型',context:'准备提示与参考数据',head:'定义特征和预测头',tune:'设定微调与对照',fit:'确定算法与初始化',design:'记录新架构与假设',rule:'核对规则与边界',collect:'记录待补条件'};
    const examples=[
      ['显微图测粒径',{material:'micro',goal:'09',focus:'measure',labels:'labeled',labelCount:'50',resources:'prompt',match:'no',privacy:'local',device:'gpu',purpose:'use',target:'显微图中每个晶粒的轮廓和粒径',limit:'与人工标注对照，按试样留出'}],
      ['表格预测强度',{material:'table',goal:'15',focus:'concrete',labels:'labeled',resources:'none',match:'unknown',privacy:'local',device:'cpu',purpose:'compare',target:'七项配料与龄期预测抗压强度',limit:'按配比留出，核对 MAE 与严重高估率'}],
      ['从晶体计算原子力',{material:'crystal',goal:'20',focus:'bulk',labels:'unlabeled',resources:'none',match:'unknown',privacy:'local',device:'gpu',purpose:'use',target:'给定晶体结构，计算能量与原子力',limit:'检查参考方法、力误差与未见材料体系'}]
    ];
    function onceChanged(id){
      const old=document.getElementById(id), top=old?.getBoundingClientRect().top, open=[...document.querySelectorAll('details[open][id]')].map(x=>x.id);
      draw();
      for(const key of open){const node=document.getElementById(key);if(node?.tagName==='DETAILS')node.open=true}
      const field=document.getElementById(id);if(field){field.focus({preventScroll:true});if(top!==undefined)window.scrollBy(0,field.getBoundingClientRect().top-top)}
    }
    function tip(node,msg,cls='muted'){if(msg)node.append(el('p',msg,cls))}
    function block(title,cls=''){
      const box=el('section',undefined,cls);box.append(el('h3',title));return box;
    }
    function fact(label,text){const p=el('p');p.append(el('strong',label+'　'),text);return p}
    function source(c){
      const a=link(c.kind==='example'?'原始数据说明':'官方资料 ↗',c.url,'subtle-link');
      a.target='_blank';a.rel='noopener noreferrer';return a;
    }
    function selected(root){
      if(!s.reuse.route)return;
      const b=el('div',undefined,'chosen-route');
      b.append(el('strong',(s.reuse.pending?'待复核　':'当前路线　')+s.reuse.name+' · '+labelMap[s.reuse.route]),href(s.reuse.pending?'recommend':'adapt',s.reuse.pending?'重新核对':'打开设置'));
      root.append(b);
    }
    function changeProfile(obj){
      if((s.reuse.route||s.project.goal)&&!confirm('用所选条件替换当前筛选设置？已有实测记录会归档，原有支线仍需核对。'))return;
      g.setMatch({material:'',goal:'',focus:'',match:'',labels:'',labelCount:'',resources:'',privacy:'',device:'',target:'',limit:'',purpose:'',...obj});
      onceChanged('match-material');
    }
    function createHints(host){
      const hint=R.inputHint(s);host.replaceChildren();
      if(s.project.goal||!hint.material)return;
      const target=R.taskBy(hint.goal);
      const friendly='根据描述，可能是「'+R.inputs[hint.material]+(target?' / '+target.title:'')+'」。';
      if(!hint.goal&&hint.material===s.project.material)return;
      host.append(el('span',friendly),btn('按此初筛',()=>{g.setMatch({material:hint.material,goal:hint.goal});onceChanged('match-material')}));
    }
    function controls(host,compact){
      const p=s.project,task=R.taskBy(p.goal),form=el('div',undefined,'field-grid model-filters');
      function select(box,key,caption,labels,hint='请选择'){
        const wrap=el('label',undefined,'form-field'),input=el('select');input.id='match-'+key;
        wrap.append(el('span',caption),input);input.add(new Option(hint,''));
        for(const [v,label] of Object.entries(labels))input.add(new Option(label,v));
        input.value=p[key]||'';
        input.onchange=()=>{g.setMatch({[key]:input.value});onceChanged(input.id)};
        box.append(wrap);return input;
      }
      function type(box,key,caption,hint){
        const wrap=el('label',undefined,'form-field'),input=el('input');input.type='text';input.id='match-'+key;
        input.value=p[key]||'';input.placeholder=hint;input.autocomplete='off';
        if(key==='labelCount')input.inputMode='numeric';
        wrap.append(el('span',caption),input);box.append(wrap);
        input.oninput=()=>{g.setMatch({[key]:input.value});refreshPanel()};
      }
      const filters=el('div',undefined,'match-controls');
      const hintBox=el('div',undefined,'hint-choice');filters.append(hintBox);
      createHints(hintBox);
      const prompt=()=>{createHints(hintBox);refreshPanel()};
      for(const id of ['project-name','project-task','project-available'])document.getElementById(id)?.addEventListener('input',prompt);
      select(form,'material',...R.options.material,'选择实际可提供的输入');
      const goals=R.choices(p.material);
      const goalSelect=select(form,'goal','希望模型做什么？',Object.fromEntries(goals.map(t=>[t.id,t.title])),p.material?'选择期望的输出':'先选输入，或浏览候选库');
      goalSelect.disabled=!p.material||!goals.length;
      if(task&&R.extra[task.id]){
        const [title,original]=R.extra[task.id],labels={...original};
        if(task.id==='15'){if(p.material!=='formula')delete labels.glass;else delete labels.concrete}
        if(task.id==='20'){
          if(p.material!=='molecule'){delete labels.organic;delete labels.smiles}
          else{delete labels.bulk;delete labels.mof}
        }
        if(task.id==='06'&&p.material!=='image')delete labels.digit;
        select(form,'focus',title,labels,'选择具体情境');
      }
      if(task||!compact){
        select(form,'labels',...R.options.labels);
        if(p.labels==='labeled')type(form,'labelCount','独立标注样本有多少？','按独立对象统计，未知可留空');
        if(task?.candidates.some(c=>['library','prompt','history'].includes(c.requires))){
          select(form,'resources',...R.options.resources);
        }
        select(form,'purpose',...R.options.purpose,'优先解决实际问题');
      }
      filters.append(form);
      if(task||!compact){
        if(task)tip(filters,task.ask,'muted');
        const settings=el('details',undefined,'match-more');settings.id='match-more';
        settings.open=!compact;
        settings.append(el('summary','对象、精度、设备与数据边界'));
        const advanced=el('div',undefined,'field-grid');
        type(advanced,'target','实际对象与输出定义',task?.example||'例如 特定气氛下的样品');
        type(advanced,'limit','精度、速度或使用条件','如按批次留出、每张图耗时上限');
        select(advanced,'device',...R.options.device,'未指定');
        select(advanced,'privacy',...R.options.privacy,'未确认时不推荐在线接口');
        if(task?.candidates.some(c=>c.needsMatch))select(advanced,'match',...R.options.match,'未核对，先看限制');
        settings.append(advanced);
        tip(settings,'系统按选项做本地初筛。自由文字用于提示和记录，类别覆盖、数值精度与设备适配仍需实际核对。');
        filters.append(settings);
      }
      host.append(filters);
      const panel=el('div',undefined,'match-results');panel.id='match-results';host.append(panel);
      function refreshPanel(){panel.replaceChildren();if(compact)preview(panel);else proposals(panel)}
      refreshPanel();
    }
    function preview(host){
      const r=R.examine(s);
      if(r.ask.length)tip(host,r.ask.join('　'),'match-ask');
      if(!s.project.goal){
        if(!s.project.material){
          const presets=el('div',undefined,'quick-examples');presets.append(el('span','试填示例'));
          for(const [title,obj] of examples)presets.append(btn(title,()=>changeProfile(obj)));
          host.append(presets);
        }
        return;
      }
      if(!r.ask.length&&r.candidates.length){
        const names=r.candidates.slice(0,3).map(row=>row.c.name);
        const label=s.project.purpose==='research'?'建议先设对照，再设计新架构。':'可以先比较以下候选。';
        tip(host,label,'choice-note');host.append(el('strong',names.join('、')));
      }else if(!r.candidates.length&&!r.ask.length)tip(host,'暂无可以照此使用的目录项。可查看未匹配原因、核对自有权重或先补数据。','match-ask');
      host.append(href('recommend',r.ask.length?'核对条件与路线 →':'比较并选择路线 →','nav-link primary'));
    }
    function intake(section){
      const box=el('section',undefined,'intake');
      const heading=el('div',undefined,'choice-top');heading.append(el('h3','先看看能否复用已有模型'),href('library','查看 '+R.library.tasks.length+' 类任务'));
      box.append(heading);tip(box,'选输入和目标即可初筛，无需先知道模型名称。也可以直接设计新架构。');
      selected(box);controls(box,true);
      if(!s.project.goal)box.append(href('recommend','我想自主设计或使用自己的模型 →'));
      section.append(box);
    }
    function modelFacts(c,t){
      const info=el('div',undefined,'match-facts');
      info.append(fact('类型',R.kinds[c.kind]),fact('来源',c.source),fact('参考版本',c.version));
      info.append(fact('适用输入',(c.inputs||t.inputs).map(k=>R.inputs[k]).join('、')));
      if(c.reference)info.append(fact('使用边界',c.reference));
      info.append(fact('运行条件',c.compute),fact('许可核对',c.license),fact('代表性检验',t.metric),source(c));
      return info;
    }
    function adopt(id,r,bring){
      const problem=R.admissible(s,id,r);
      if(problem){alert(problem);return}
      const changing=s.reuse.route&&(s.reuse.route!==r||s.reuse.id!==id||s.reuse.pending);
      const hasTraining=Object.keys(s.answers).some(q=>q.startsWith('2.')||q.startsWith('1.3.'));
      const changeMode=R.modeOf(r)!=='train'&&hasTraining;
      if((changing||changeMode||g.selected('3.2.1').length||g.selected('3.2.2').length||g.selected('2.2.1').length||s.review.model)&&
        !confirm('采用此路线会归档原方案并撤回不再适用的训练或验收记录。未冲突的输入、输出及方法保留，请在清单中核对。继续吗？'))return;
      const result=g.selectRoute(id,r,bring);if(result.error){alert(result.error);return}
      go('adapt');
    }
    function modelRow(host,row,task,rank){
      const {c,allowed,warnings,choices}=row,card=el('section',undefined,'candidate');
      card.dataset.candidate=c.id;
      const top=el('div',undefined,'choice-top');
      top.append(el('h4',c.name),el('span',c.kind==='example'?'训练案例 · 不含权重':'参考方案 · 需本地验证','catalog-tag'));
      card.append(top,el('p',c.version,'candidate-version'),el('p',c.why),fact('核对条件',c.check),fact('先做什么',c.next));
      if(warnings.length)tip(card,warnings.join(' '),'match-ask');
      const details=el('details',undefined,'candidate-info');details.id='more-'+c.id;
      details.append(el('summary','来源、适用限制与验收建议'),modelFacts(c,task));
      for(const z of choices)if(z.why)tip(details,labelMap[z.route]+' · '+z.why,'muted');
      card.append(details);
      const actions=el('div',undefined,'match-actions');
      const pick=el('select');pick.id='route-'+c.id;pick.setAttribute('aria-label',c.name+' 的使用路线');
      for(const r of allowed)pick.add(new Option(R.routes[r][0],r));
      const intro=el('p',undefined,'muted');
      const button=btn('采用此方案',()=>adopt(c.id,pick.value,!!document.getElementById('bring-choices')?.checked),'primary');
      button.id='adopt-'+c.id;
      const show=()=>{
        const why=R.admissible(s,c.id,pick.value);
        intro.textContent=why||R.routes[pick.value][1];button.disabled=!!why;
      };
      pick.onchange=show;show();actions.append(pick,button);card.append(actions,intro);host.append(card);
    }
    function alternative(host,r,c=R.free){
      const line=el('div',undefined,'explicit-route');
      const action=btn(labelMap[r],()=>adopt(c.id,r,false));action.id='manual-'+c.id+'-'+r;
      const reason=R.admissible(s,c.id,r);
      action.disabled=!!reason;
      line.append(action,el('span',reason||R.routes[r][1]));host.append(line);
    }
    function proposals(host){
      const report=R.examine(s),{task,candidates,excluded,ask,notes}=report;
      if(ask.length)tip(host,ask.join('　'),'callout');
      if(task&&candidates.length){
        const menu=el('div',undefined,'route-nudge');
        const active=candidates.filter(x=>x.allowed.some(r=>!R.admissible(s,x.c.id,r)));
        if(active.length){
          const preferred=active.slice(0,3);
          menu.append(el('strong','可先试验的路线'));
          preferred.forEach(v=>{
            const r=v.allowed.find(k=>!R.admissible(s,v.c.id,k));
            const jump=btn(v.c.name+' · '+labelMap[r],()=>{
              const holder=document.getElementById('additional');if(holder)holder.open=true;
              document.getElementById('route-'+v.c.id)?.closest('.candidate')?.scrollIntoView({block:'center'});
            },'jump-model');
            menu.append(jump);
          });
          menu.append(btn('比较自主设计和其他路线',()=>host.querySelector('.other-routes')?.scrollIntoView({block:'start'}),'jump-model'));
          host.append(menu);
        }
      }
      if(report.issue){const a=el('div',undefined,'action-row');a.append(href('1.1.1','核对输入'),href('1.1.2','核对输出'));host.append(a)}
      if(task&&s.project.target)host.append(fact('你要解决的问题',s.project.target));
      if(s.project.limit)host.append(fact('试验时需要核对',s.project.limit));
      const manual=block('也可以自己决定','other-routes');
      if(s.project.purpose==='research'){
        tip(host,'当前目的是研究新架构。可先确定创新假设，把已有算法或权重保留作同条件对照。','callout');
        host.append(btn('直接进入自主设计',()=>adopt('manual','design',false),'primary'));
      }
      if(task){
        const b=block('建议先比较','result-header');
        b.append(el('p','依据输入、任务、可用数据和运行约束筛选。排列仅表示尝试顺序，不是性能排名。','muted'));
        if(candidates.length){
          const use=el('label',undefined,'carry'),check=el('input');check.type='checkbox';check.id='bring-choices';check.checked=true;
          use.append(check,'只给空题带入建议的输入和输出，需要训练时再带入模型家族。已有选择保留。');b.append(use);
        }
        host.append(b);
        if(!candidates.length)tip(host,'没有满足当前条件的候选。请核对下方原因，或选用自有方案、补充样本。','match-ask');
        else if(!candidates.some(x=>x.allowed.includes('direct')))tip(host,'没有匹配的直接推断路线。下列方案需参考数据、额外设置或训练。','match-ask');
        const other=el('details',undefined,'other-candidates');other.id='additional';
        if(candidates.length>3)other.append(el('summary','其余可比较方案（'+(candidates.length-3)+'）'));
        candidates.forEach((c,i)=>modelRow(i<3?host:other,c,task,i));
        if(candidates.length>3)host.append(other);
        if(excluded.length){
          const more=el('details',undefined,'other-candidates');more.id='excluded';more.open=!candidates.length;
          more.append(el('summary','这次为什么没有推荐？（'+excluded.length+'）'));
          for(const {c,reason} of excluded)more.append(fact(c.name,reason));
          host.append(more);
        }
        if(notes.length){const notesBox=el('div',undefined,'reuse-notes');for(const n of notes)tip(notesBox,n);host.append(notesBox)}
      }
      const own=el('details',undefined,'other-candidates');own.id='local-model';own.append(el('summary','我已持有其他模型或服务'));
      for(const r of R.local.routes)alternative(own,r,R.local);manual.append(own);
      for(const r of ['fit','design','rule','collect'])alternative(manual,r);
      if(s.project.labels!=='labeled')tip(manual,'如果是监督任务，先准备独立的标签和测试样本。缺少标签本身并不要求开发新架构。');
      host.append(manual);
    }
    function recommend(section){
      section.append(el('div','设计模型 / 选择开发路线','eyebrow'),el('h2','现有模型能完成这个任务吗？'),
        el('p','先比对已有权重、可复用的部件和成熟算法。确认路线后，后面的步骤会随之调整。','lead'));
      const nav=el('div',undefined,'choice-top');nav.append(href('project','返回任务卡'),href('library','浏览全部候选'));section.append(nav);
      selected(section);
      if(s.reuse.route)section.append(btn('撤回当前路线',()=>{if(confirm('原路线归档后将恢复常规训练流程。是否继续？')){g.clearRoute();draw()}}));
      controls(section,false);
    }
    function setup(section){
      const d=s.reuse;
      if(!d.route||d.pending){
        section.append(el('h2','请先确认模型路线'),href('recommend','前往模型推荐 →','nav-link primary'));return;
      }
      const c=R.byId(R.taskBy(s.project.goal),d.id);
      section.append(el('div',R.routes[d.route][0],'eyebrow'),el('h2',setupHeads[d.route]),el('strong',d.name),
        el('p',R.routes[d.route][1],'lead'),href('recommend','比较或改选其他路线'));
      if(c?.family?.length&&g.selected('1.2.1').length&&!c.family.some(id=>g.chosen(id))){
        const note=el('p','原模型家族与候选不同，请返回核对。','callout');note.append(' ',href('1.2.1','调整模型家族'));section.append(note);
      }
      if(c?.url){
        const tipBox=el('div',undefined,'callout');tipBox.append(fact('参考版本',d.version),fact('使用边界',d.check),fact('先做什么',d.next),source(c));section.append(tipBox);
      }
      if(R.taskBy(s.project.goal))tip(section,'验收建议　'+R.taskBy(s.project.goal).metric,'muted');
      if(d.route==='collect')tip(section,'补齐后重新进入模型推荐。此时可保留草稿或记录证据不足。','callout');
      else if(R.training.has(d.route)){
        tip(section,({head:'明确哪些特征固定。只对下游预测器填写学习信号、更新算法和训练结果。',tune:'先保存原模型的对照分数，记录哪些层更新。若原输出定义不同，说明采用的替代基线。',fit:'只复用训练方法，不带入旧权重。划分开发和测试数据后再拟合。',design:'用相同数据与判据比较既有模型、新设计和移除新增模块后的版本。'})[d.route],'callout');
      }
      const panel=el('div',undefined,'field-grid setup-grid');section.append(panel);
      for(const key of R.required(s)){
        const [title,placeholder]=R.fields[key],wrap=el('label',undefined,'form-field'),v=el('textarea');
        v.id='setup-'+key;v.rows=3;v.placeholder=placeholder;v.value=d.settings[key]||'';
        v.oninput=()=>g.setReuseField(key,v.value);
        wrap.append(el('span',title),v);panel.append(wrap);
      }
      if(d.route!=='collect'){
        const combo=block('配套组件（可选）','other-routes');
        tip(combo,'检测、分割、检索和预测可以组合。若有需要训练的组件，请将其中一个设为主路线，再逐项补充其他组件。');
        for(const [i,item] of (d.parts||[]).entries()){
          const sub=el('div',undefined,'field-grid setup-grid');
          const parts=[['name','组件 '+(i+1)+' · 名称','例如 SAM 2'],['route','使用方式','请选择'],['source','来源与版本','仓库、权重、版本和许可'],['link','交接关系','输入、输出和如何交给下一步']];
          if(['head','tune'].includes(item.route))parts.push(['compare','组件对照','与原版在同一留出集上比较']);
          for(const [key,caption,hint] of parts){
            const wrap=el('label',undefined,'form-field'),v=el(key==='route'?'select':'textarea');
            v.id='part-'+i+'-'+key;
            if(key==='route'){
              v.add(new Option(hint,''));
              for(const [k,entry] of Object.entries(R.routes))if(k!=='collect'&&(s.project.mode==='train'||!R.training.has(k)))v.add(new Option(entry[0],k));
              v.onchange=()=>{g.component(i,key,v.value);onceChanged(v.id)};
            }else{v.rows=2;v.placeholder=hint;v.oninput=()=>g.component(i,key,v.value)}
            v.value=item[key]||'';wrap.append(el('span',caption),v);sub.append(wrap);
          }
          combo.append(sub,btn('移除组件 '+(i+1),()=>{if(confirm('移除此组件并归档原记录？')){g.component(i,'remove');draw()}}));
        }
        const add=btn('＋ 添加组件',()=>{const i=d.parts?.length||0;g.component(i,'add');draw();document.getElementById('part-'+i+'-name')?.focus()});
        add.id='add-part';combo.append(add);section.append(combo);
      }
      const set=el('div',undefined,'action-row');
      set.append(href('3.1.1','核对验收范围'),href('plan','制定判据'));
      if(['tune','head'].includes(d.route)||(d.parts||[]).some(v=>['tune','head'].includes(v.route)))set.append(href('3.2.1.4','对照证据'));
      if(d.route==='collect')set.append(href('recommend','补齐后重新比较'));
      else if(R.training.has(d.route))set.append(href('1.2.1','模型家族'),href('2.1.2','训练方案'));
      else set.append(href('1.2.2','推断步骤'));
      set.append(href('summary','查看方案清单','nav-link'));section.append(set);
    }
    function nudge(section,id){
      const t=R.taskBy(s.project.goal),active=s.reuse.route&&!s.reuse.pending;
      if(!t&&!s.reuse.route&&!['1.1.2','1.2.1'].includes(id.slice(0,5)))return;
      const box=el('div',undefined,'route-nudge');
      if(!t&&!active){
        const m=R.inputHint(s);
        if(m.material&&m.goal)box.append(fact('可能的任务',R.taskBy(m.goal).title));
      }
      if(id.startsWith('3.1.2')&&t)tip(box,t.metric,'choice-note');
      else if(active)tip(box,s.reuse.name+' · '+R.routes[s.reuse.route][1],'choice-note');
      else{
        const names=R.examine(s).candidates.slice(0,3).map(x=>x.c.name);
        tip(box,names.length?'可比较 '+names.join('、')+'。':'在确定架构前，先确认现成权重能否解决问题。','choice-note');
      }
      box.append(href(active?'adapt':'recommend',active?'查看路线设置':'比较可用方案 →'));
      section.insertBefore(box,section.querySelector('.choice-group,.branch-fields,.e-card,.branch-bottom')||null);
    }
    function reminder(section){
      const p=R.problems(s);
      if(!p.length)return;
      const box=el('div',undefined,'callout');
      tip(box,p[0],'choice-note');box.append(href(s.reuse.pending?'recommend':'adapt',s.reuse.pending?'重新核对条件':'补全路线设置'));
      section.append(box);
    }
    function library(section){
      section.append(el('div','可独立更新的候选目录　'+R.library.version,'eyebrow'),el('h2','候选模型库'));
      tip(section,'同一模型可用于多个任务。目录提供选型依据，不含外部权重或执行服务。仅在点击资料链接时联网。','lead');
      const search=el('input');search.type='search';search.id='catalog-search';search.placeholder='检索任务、模型、版本或机构';search.setAttribute('aria-label',search.placeholder);
      const back=href('recommend','返回模型推荐'),total=el('p','','muted'),list=el('div');
      section.append(back,search,total,list);
      function render(){
        const q=search.value.trim().toLowerCase();list.replaceChildren();let nt=0,nc=0;
        for(const t of R.library.tasks){
          const hits=t.candidates.filter(c=>[t.title,t.example,c.name,c.id,c.version,c.source,c.why].join(' ').toLowerCase().includes(q));
          if(!hits.length)continue;
          nt++;nc+=hits.length;
          const item=el('details',undefined,'catalog-task');item.open=!!q;
          item.append(el('summary',t.id+'　'+t.title+'（'+hits.length+'）'));
          tip(item,t.ask,'match-ask');tip(item,t.metric);
          for(const c of hits){
            const b=el('details',undefined,'catalog-entry');b.append(el('summary',c.name+'　'+R.kinds[c.kind]),el('p',c.why),fact('限制',c.check),fact('可选路线',c.routes.map(r=>labelMap[r]).join('、')),modelFacts(c,t));item.append(b);
          }
          const act=el('div',undefined,'match-actions');
          for(const kind of t.inputs)act.append(btn('用'+R.inputs[kind]+'筛选',()=>{
            if((s.reuse.route||g.selected('3.2.1').length)&&!confirm('更换任务时旧结果会归档，继续吗？'))return;
            g.setMatch({material:kind,goal:t.id});go('recommend');
          }));
          item.append(act);list.append(item);
        }
        total.textContent=nt+' 类任务，'+nc+' 条目录记录';
      }
      search.oninput=render;render();
    }
    return {intake,recommend,setup,nudge,reminder,library};
  };
})();
