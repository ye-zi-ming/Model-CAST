(() => {
  'use strict';

  const guide = window.modelGuide;
  const {nodes, ids, parent, depthOf, ancestor, title, chosen, selected, state, status, questions, records} = guide;
  const engine = window.modelEngine;
  const byId = id => document.getElementById(id);
  const maxDepth = Math.max(...ids.map(depthOf));
  let map, camera, focus = '', depth = maxDepth;
  const viewport = byId('viewport'), world = byId('world');

  function el(tag,text,css) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (css) element.className = css;
    return element;
  }
  function button(text,action,css,id) {
    const item = el('button',text,css);
    item.type = 'button';
    item.dataset.action = action;
    if (id) item.dataset.id = id;
    return item;
  }
  function notify(text) {
    byId('notice').querySelector('span').textContent = text;
    byId('notice').hidden = !text;
  }
  function changeChoice(id,replace=false) {
    const update = guide.choose(id, replace);
    if (!update) return;
    focus = id;
    render();
    const actions = [...update.removed.map(x=>'已撤销 '+title(x.id)),...update.added.map(x=>'自动选择 '+title(x.id))];
    notify(actions.join('。')||state.notice);
    if (chosen(id)) {
      history.replaceState(null, '', '#' + id);
      location.assign(guide.routeHref(id));
    }
  }
  function render() {
    map.update(state.answers,status,guide.ready,focus);
    const links=guide.relations();
    const visible=byId('all-links').checked ? links : links.filter(l=>l.from===focus || l.to===focus || (l.active && status(l.from).selected));
    map.setLinks(visible);
    const num = Object.values(state.answers).reduce((n,arr)=>n+arr.length,0);
    const written = ids.filter(id=>depthOf(id)===5 && status(id).selected).length;
    byId('route').href = guide.routeHref(focus && nodes[focus] && depthOf(focus)>=4 && chosen(ancestor(focus,4)) ? ancestor(focus,4) : 'project');
    byId('progress').textContent = 'D 已选 '+num+' 项 · E 已答 '+written+' 项';
  }
  function showDialog(heading,items) {
    byId('detail-title').textContent=heading;
    byId('detail-content').replaceChildren(...items);
    if (!byId('detail').open) byId('detail').showModal();
  }
  function closeDialog() { if (byId('detail').open) byId('detail').close(); }
  function describe(id) {
    focus=id;
    render();
    if (id==='root') {
      showDialog('Model-CAST 模型开发导航',[el('p','先明确用途、留出策略和判据，再设计模型并记录实际结果。也可验证已有模型或纯规则系统。实线表示上下层归属，虚线表示跨题约束。')]);
      return;
    }
    const node=nodes[id], level=depthOf(id);
    const items=[];
    if (level>=4) {
      const trail=Array.from({length:level-1}, (_,i)=>nodes[ancestor(id,i+1)].title);
      items.push(el('p',trail.join(' / '),'breadcrumbs'));
    }
    items.push(el('p',node.description));
    const example=guide.example(id);
    if (example) items.push(el('p',(level===5?'示例回答　':'例如，')+example));
    if (level===4) {
      const s=status(id), actions=el('div',undefined,'actions');
      if (s.reason) items.push(el('p',s.reason,'notice'));
      if ((!s.disabled||s.other) && !s.automatic) {
        actions.append(button(s.selected?'撤回选择':s.other?'改选并进入支线':'选中并进入支线','choose','',id));
      }
      if (records.has(parent(id))) items.push(el('p','此项记录实际结果，请在取得相应证据后选择。'));
      if (!ids.some(k=>parent(k)===id)) items.push(el('p','此项在本版作为终点记录。'));
      if (s.selected) actions.append(routeLink('进入这条支线',id));
      if (actions.childElementCount) items.push(actions);
    }
    if (level===5) {
      const available=chosen(parent(id));
      if (!available) {
        items.push(el('p',status(id).reason,'notice'));
        if (state.notes[id]) items.push(el('p','此前的回答（暂未计入当前路线）　'+state.notes[id]));
        items.push(button('查看上一级选项','info','linklike',parent(id)));
      } else {
        items.push(routeLink('在路线页继续',id));
        const label=el('label','你的回答'); label.htmlFor='e-answer';
        const input=el('textarea'); input.id='e-answer';input.rows=3;input.value=state.notes[id]||'';
        items.push(label,input,button('保存回答','answer','',id));
        if (state.notes[id]) items.push(button('清除回答','erase','linklike',id));
      }
    }
    if (level >= 6) {
      if (node.implementation) items.push(el('p','实现　' + node.implementation));
      if (node.check) items.push(el('p','检验　' + node.check));
      if (chosen(ancestor(id,4))) {
        if (status(id).reason) items.push(el('p',status(id).reason,'notice'));
        items.push(routeLink('在支线中查看',id));
      }
      else items.push(button('查看 D 层选项','info','linklike',ancestor(id,4)));
    }
    if(level===3)items.push(routeLink('填写这道问题',id));
    if(id.startsWith('3.2.2.'))items.push(routeLink('核对实际证据','review'));
    if(node.refs?.length){
      const refs=el('details');refs.append(el('summary','参考资料（'+node.refs.length+'）'));
      for (const [name,url] of node.refs){
        const p=el('p'),a=el('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';p.append(a);refs.append(p)
      }
      items.push(refs);
    }
    const related=guide.relations().filter(edge=>edge.from===id || edge.to===id);
    if (related.length) {
      const list=el('details');list.append(el('summary','关联规则（'+related.length+'）'));
      for (const edge of related) {
        const other=edge.from===id ? edge.to : edge.from;
        const row=el('p',edge.description+' ');
        row.append(button('定位 '+other,'jump','linklike',other));list.append(row);
      }
      items.push(list);
    }
    showDialog(title(id),items);
  }
  function routeLink(label,id) {
    const link = el('a',label,'nav-link');
    link.href = guide.routeHref(id);
    return link;
  }
  function buildMap() {
    camera?.dispose?.();
    world.replaceChildren();
    const visibleNodes=Object.fromEntries(Object.entries(nodes).filter(([id])=>depthOf(id)<=depth));
    map=window.createDecisionMap(world,visibleNodes,engine,{info:describe,toggle:changeChoice});
    camera=window.createMapViewport(viewport,world,map.width,map.height,percent=>{
      byId('scale').textContent=Math.round(percent)+'%';
    });
    render();
  }
  function locate(id) {
    closeDialog();
    if (nodes[id] && depthOf(id)>depth) { depth=depthOf(id);byId('depth').value=String(depth);buildMap(); }
    const box=map.boxes[id];
    if (!box) return;
    focus=id;
    camera.focus(box,1.15);
    render();
    byId('results').hidden=true;
  }
  function focusStage(id) {
    const boxes=Object.entries(map.boxes).filter(([key])=>key===id || key.startsWith(id+'.')).map(([,b])=>b);
    const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
    const w=Math.max(...boxes.map(b=>b.x+b.w))-x,h=Math.max(...boxes.map(b=>b.y+b.h))-y;
    camera.focus({x,y,w,h},1.4);
    focus=id;render();
  }
  const search=byId('search'), results=byId('results');
  function matches() {
    const query=search.value.trim().toLowerCase();
    if (!query) return [];
    const norm=id=>nodes[id].title.toLowerCase();
    const ranked=ids.filter(id=>id.includes(query)||norm(id).includes(query)||String(nodes[id].example||'').toLowerCase().includes(query));
    const rank=id=>id===query||norm(id)===query?0:id.startsWith(query)||norm(id).includes(query)?1:2;
    return ranked.sort((a,b)=>rank(a)-rank(b)).slice(0,12);
  }
  search.addEventListener('input',()=>{
    const found=matches();
    results.replaceChildren(...found.map(id=>button(title(id),'jump','',id)));
    if (!found.length && search.value.trim()) results.append(el('p','没有找到匹配的节点。'));
    results.hidden=!search.value.trim();
  });
  byId('search-form').addEventListener('submit',e=>{ e.preventDefault();const id=matches()[0];if(id) locate(id); });
  search.addEventListener('keydown',e=>{
    if (e.key==='Escape') results.hidden=true;
    if (e.key==='ArrowDown'&&!results.hidden) {e.preventDefault();results.querySelector('button')?.focus();}
  });
  document.addEventListener('click',e=>{
    if (!e.target.closest('#search-form')) results.hidden=true;
    const target=e.target.closest('button[data-action],button[data-stage]');
    if (!target) return;
    if (target.dataset.stage) {focusStage(target.dataset.stage);return;}
    const {action,id}=target.dataset;
    if (action==='info') describe(id);
    if (action==='jump') locate(id);
    if (action==='choose') {changeChoice(id,true);closeDialog();}
    if (action==='answer' && chosen(parent(id))) {
      const answer=byId('e-answer').value.trim();
      if (!answer) {byId('e-answer').focus();return;}
      guide.setNote(id,answer);render();closeDialog();
    }
    if (action==='erase') {guide.setNote(id,'');render();closeDialog();}
    if (action==='reset') {guide.reset();focus='';notify('');render();closeDialog();camera.fit();}
  });
  byId('depth').addEventListener('change',e=>{depth=Number(e.target.value);focus='';buildMap();});
  byId('fit').addEventListener('click',()=>{ if (depth !== maxDepth) { depth=maxDepth;byId('depth').value=String(depth);buildMap(); } camera.fit();focus='';render();});
  byId('minus').addEventListener('click',()=>camera.zoom(.8));
  byId('plus').addEventListener('click',()=>camera.zoom(1.25));
  byId('all-links').addEventListener('change',render);
  byId('close').addEventListener('click',closeDialog);

  byId('dismiss').addEventListener('click',()=>notify(''));
  byId('restart').addEventListener('click',()=>showDialog('重置选择？',[el('p','这会清除本版全部路线、回答、方法和历史，无法撤销。如需保留，请先导出或在任务卡另建方案。'),button('确认清除','reset')]));
  byId('compare').href=guide.routeHref('recommend');
  byId('checklist').href=guide.routeHref('summary');
  const levelTitles = ['阶段','任务','公共问题','路线选项','具体问题','具体方法','实施核验','细项','深入检查'];
  byId('legend').replaceChildren();
  for (let n=1; n<=maxDepth; n++) {
    const level=guide.levelName(n);
    const chip=el('span',level + (levelTitles[n-1] ? ' ' + levelTitles[n-1] : ' 层'));
    chip.dataset.level=level;
    byId('legend').append(chip);
    if (n>=4) byId('depth').add(new Option(level+' 层',String(n)));
  }
  byId('depth').value=String(depth);
  function followMapLink() {
    if (location.hash.startsWith('#branch/')) return;
    if(byId('map-page').hidden){byId('map-page').hidden=false;requestAnimationFrame(()=>{if(nodes[location.hash.slice(1)])locate(location.hash.slice(1));else render()})}
    const id=location.hash.slice(1);
    if (nodes[id]) locate(id);
    if(id==='map'||nodes[id])render();
    if (id==='summary') location.replace(guide.routeHref('summary'));
  }
  buildMap();
  followMapLink();
  window.addEventListener('hashchange',followMapLink);
  function refreshMap() {
    guide.refresh();
    render();
  }
  window.addEventListener('pageshow',refreshMap);
  window.addEventListener('storage',e=>{ if (!e.key || e.key===guide.key) refreshMap(); });
})();
