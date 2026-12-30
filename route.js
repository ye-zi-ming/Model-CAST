(() => {
  'use strict';
  const g=window.modelGuide,{nodes,state:s,depthOf,ancestor}=g;
  const host=document.getElementById('branch-page'),mapPage=document.getElementById('map-page');
  const inline=!!mapPage;
  function element(tag,text,cls){
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function link(text,href,cls='nav-link'){
    const el=element('a',text,cls);el.href=href;return el;
  }
  const route=(id,label,cls='nav-link')=>link(label||g.caption(id),g.routeHref(id),cls);
  const go=id=>location.assign(g.routeHref(id));
  const params={g,element,link,go,draw};
  const branch=window.modelBranches(params),reuse=window.modelPicker(params),review=window.modelReview({...params,reuse});
  function nav(current){
    const side=element('aside',undefined,'route-nav');
    side.append(element('h2','填写路线'));
    const items=g.flow();
    const headings={'project':'研究需求','3.1.1':'预设验收','1.1.1':'方案设计','recommend':'选择开发路线','2.1.2':'训练与定型','3.2.1':'实际验收'};
    for(const id of items){
      if(headings[id])side.append(element('h3',headings[id]));
      const a=route(id,g.caption(id),'branch-link');
      if(id===current||current.startsWith(id+'.'))a.setAttribute('aria-current','page');
      a.dataset.task=id;side.append(a);
      const active=g.selected(id);
      if(active.length){
        const details=element('details',undefined,'nav-options');details.open=id===current||current.startsWith(id+'.');
        details.append(element('summary','查看已选 '+active.length+' 项'));
        for(const d of active){
          const sub=route(d,nodes[d].title,'branch-link');
          if(current===d)sub.setAttribute('aria-current','page');
          details.append(sub);
        }
        side.append(details);
      }
    }
    side.append(element('p','✓ 表示满足该步选择条件。具体参数与证据请在清单中复核。','muted'));
    return side;
  }
  function update(){
    const hint=document.getElementById('change-notice');
    if(!hint)return;
    const warning=g.persistent?'':'浏览器无法保存更改。请保持当前页面并及时导出文字清单。';
    const text=[warning,s.notice,s.reuse?.pending?'筛选条件已改变，请重新确认。':''].filter(Boolean).join(' ');
    hint.hidden=!text;hint.replaceChildren();
    if(text){
      hint.append(element('span',text));
      if(s.reuse?.pending)hint.append(route('recommend','重新选择','subtle-link'));
      if(s.history.length)hint.append(route('history','查看历史','subtle-link'));
      if(s.notice){const b=element('button','知道了');b.onclick=g.dismiss;hint.append(b)}
    }
    const version=document.getElementById('save-state');
    if(version)version.textContent='版本 '+s.revision+' · '+(g.persistent?'保存在本机':'仅当前页面');
    document.querySelectorAll('[data-task]').forEach(el=>el.classList.toggle('done',g.complete(el.dataset.task)));
  }
  window.onModelChange=update;
  function help(section){
    section.append(element('div','Model-CAST  /  使用指南','eyebrow'),
      element('h2','第一次用，从一张显微图开始'),
      element('p','假设你要测量图中每个晶粒的直径。先用示例走一遍选型流程，不需要上传显微图或准备代码。','lead'));
    const steps=[
      ['project','试填任务卡','在空白任务卡点“显微图测粒径”。示例只填筛选条件，其中的 50 个标注样本是假设值。已有方案时，请先导出清单，再点“新方案”。'],
      ['recommend','比较现成方案','点“比较并选择路线 →”，展开“来源、适用限制与验收建议”。能提供文字提示时，可先试“文字自动找框并分割颗粒”。已有轮廓标注时，可比较微调 YOLO Segment。'],
      ['adapt','记录实际配置','点“采用此方案”，记录权重版本、输入处理和运行条件。在“尺寸标定与计量规则”写清一像素对应的长度，以及如何定义粒径。若决定自行训练，可在“模型推荐”页底部选择“自主设计”。'],
      ['plan','先写下通过条件','先选验收范围和判据，再点“＋ 添加判据”。例如按试样留出，比较预测粒径与人工测量的平均绝对误差，事先约定单位、允许误差和漏检上限。'],
      ['review','在外部运行后回填','用自己的代码或模型工具完成推断或训练。保留独立测试对象、配置、原始输出和人工参考值，再回来登记证据。有微调时，用同一批测试对象比较原模型与微调版。'],
      ['summary','导出方案清单','随时可以导出文字清单或打印为 PDF。未做实验时保留草稿。修改筛选条件后，按提示复核旧方案与结论。']
    ];
    steps.forEach(([id,title,body],i)=>{
      const row=element('section',undefined,'guide-row');
      row.append(element('span','0'+(i+1)),element('h3',title),element('p',body),route(id,g.caption(id)+' →','subtle-link'));
      section.append(row);
    });
    section.append(element('p','数据保存在当前浏览器。请勿填写密钥、个人信息或未获准共享的研究内容。更换设备、网址或离线文件位置前，请先导出。','callout'));
    const links=element('div',undefined,'action-row');
    links.append(route('project','从任务卡开始','nav-link primary'),route('library','浏览候选模型库'),link('查看总图',g.mapHref()));
    section.append(links);
  }
  function draw(){
    const isRoute=!inline||location.hash.startsWith('#branch/');
    if(inline){
      mapPage.hidden=isRoute;host.hidden=!isRoute;
      if(!isRoute){document.title='Model-CAST · 模型开发总图';host.replaceChildren();return}
      document.getElementById('detail')?.close();
    }
    const requested=location.hash.slice(inline?'#branch/'.length:1);
    const special=['summary','history','plan','review','project','recommend','adapt','library','help'];
    const id=nodes[requested]&&depthOf(requested)>=3||special.includes(requested)?requested:'project';
    const d=nodes[id]&&depthOf(id)>=4?ancestor(id,4):'';
    const branchId=d&&g.chosen(d)?d:'';
    const current=branchId||(nodes[id]?ancestor(id,3):id);
    host.replaceChildren();
    const header=element('header',undefined,'topbar'),tools=element('nav',undefined,'tools');
    const brand=element('h1','Model-CAST ');brand.append(element('span','模型开发导航'));header.append(brand);
    const status=element('span','','muted');status.id='save-state';header.append(status);
    tools.append(route('help','使用指南'),route('project','任务卡'),route('recommend','模型推荐'),link('完整总图',g.mapHref()),route('review','验收记录'),route('summary','方案清单'));
    if(nodes[id])tools.append(link('图中定位',g.mapHref(id),'subtle-link'));
    const fresh=element('button','新方案');
    fresh.onclick=()=>{if(confirm('将当前方案归档，并开始新的空白方案？')){g.startNew();if(id==='project')draw();else go('project')}};
    tools.append(fresh);
    header.append(tools);host.append(header);
    const notice=element('div',undefined,'change-note');notice.id='change-notice';notice.setAttribute('role','status');host.append(notice);
    document.title=g.caption(current)+' · Model-CAST 模型开发导航';
    if(id==='summary'||id==='history'){
      const sheet=element('div');host.append(sheet);
      window.renderRouteSummary(sheet,id==='history');
    }else{
      const body=element('div',undefined,'route-body'),section=element('article',undefined,'route-content');
      body.append(nav(current),section);host.append(body);
      if(id==='help')help(section);
      else if(id==='project')review.project(section);
      else if(id==='recommend')reuse.recommend(section);
      else if(id==='library')reuse.library(section);
      else if(id==='adapt')reuse.setup(section);
      else if(id==='plan'||id==='review'){if(id==='review')reuse.reminder(section);review.ledger(section,id==='review');review.verdict()}
      else if(branchId)branch.branchView(section,branchId,id);
      else branch.pickerView(section,current);
      if(['1.1.2','1.2.1','2.1.2','3.1.2'].includes(current.slice(0,5)))reuse.nudge(section,current);
      if(s.reuse?.pending&&!special.includes(id))reuse.reminder(section);
      const target=document.getElementById('step-'+id);
      if(target&&depthOf(id)>=5)requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
    }
    update();
  }
  if(!inline&&location.protocol==='file:'){location.replace('index.html#branch/'+(location.hash.slice(1)||'project'));return}
  if(inline&&!location.hash)history.replaceState(null,'','#branch/project');
  window.addEventListener('hashchange',()=>{window.scrollTo(0,0);draw()});
  window.addEventListener('pageshow',()=>{g.refresh();draw()});
  window.addEventListener('storage',e=>{if(!e.key||e.key===g.key){g.refresh();draw()}});
  draw();
})();
