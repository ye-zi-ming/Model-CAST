(() => {
  'use strict';

  window.modelBranches = ({g,element,link,go,draw}) => {
    const {nodes,children,ancestor,parent,depthOf,levelName} = g;
    const label = id => nodes[id].title;
    const byId = id => document.getElementById(id);
    const route = (text,id,cls='subtle-link') => link(text,g.routeHref(id),cls);
    const periodic = '1.1.1.5.1.2.1.2';

    function button(text,action,cls) {
      const b=element('button',text,cls);
      b.type='button';
      b.onclick=action;
      return b;
    }
    function badge(id) {
      const level=levelName(depthOf(id));
      const chip=element('span',level+' · '+id,'level-chip');
      chip.dataset.level=level;
      return chip;
    }
    function heading(section,id) {
      const path=element('p',undefined,'breadcrumbs');
      const q=ancestor(id,3);
      path.append(label(ancestor(id,1))+' / '+label(ancestor(id,2))+' / ');
      path.append(q===id?label(q):route(label(q),q));
      section.append(path,badge(id),element('h2',label(id)),element('p',nodes[id].description,'lead'));
      references(section,id);
    }
    function references(host,id) {
      const node=nodes[id], refs=new Map();
      for (const [title,url] of [...(node.refs||[]),[node.sourceLabel,node.source],[node.referenceLabel,node.reference]]) {
        if (url && /^https?:\/\//i.test(url) && !refs.has(url)) refs.set(url,title||'方法出处');
      }
      if (!refs.size) return;
      const detail=element('details',undefined,'branch-refs');
      detail.id='refs-'+id;
      detail.append(element('summary','参考资料（'+refs.size+'）'));
      for (const [url,title] of refs) {
        const a=link(title,url,'subtle-link');
        a.target='_blank';
        a.rel='noopener noreferrer';
        detail.append(a);
      }
      host.append(detail);
    }
    function labelled(host,caption,control,id) {
      const text=element('label',caption);
      text.htmlFor=control.id=id;
      host.append(text,control);
    }
    function check(id,checked,disabled,action) {
      const input=element('input');
      input.type='checkbox';
      input.id=id;
      input.checked=!!checked;
      input.disabled=!!disabled;
      input.onchange=()=>action(input);
      return input;
    }

    // Rebuilding the route can add/remove controls in earlier cards. Preserve
    // expanded reference lists, keyboard focus and the edited control's position.
    function redraw(anchor,fallback) {
      const open=Array.from(document.querySelectorAll('#branch-page details[open][id]'),d=>d.id);
      const before=byId(anchor)?.getBoundingClientRect().top;
      draw();
      for (const id of open) {
        const detail=byId(id);
        if (detail) detail.open=true;
      }
      const target=byId(anchor)||byId(fallback);
      if (!target) return;
      target.focus({preventScroll:true});
      const adjust=()=>{
        if (target.isConnected && before!==undefined) window.scrollBy(0,target.getBoundingClientRect().top-before);
      };
      adjust();
      requestAnimationFrame(adjust);
    }
    function reviewLink(section,q) {
      const action={
        '2.2.1':'填写实际停止原因与被测模型',
        '3.1.2':'登记各项验收判据',
        '3.2.1':'为验收判据关联证据',
        '3.2.2':'先填写或核对验收记录'
      }[q];
      if (action) section.append(route(action,q==='3.1.2'?'plan':'review','nav-link branch-review-link'));
    }
    function warnings(host,id) {
      const list=g.warnings().filter(w=>w.id===id || w.id?.startsWith(id+'.') || id.startsWith(w.id+'.'));
      host.replaceChildren();
      host.hidden=!list.length;
      for (const text of new Set(list.map(w=>w.text))) host.append(element('p',text,'callout'));
    }
    function footer(host,current) {
      const next=g.next();
      host.replaceChildren();
      const q=ancestor(current,3);
      const pending=g.selected(q).filter(d=>{
        if (g.status(d).automatic) return false;
        const missingAnswer=(children[d]||[]).some(e=>!g.state.notes[e]?.trim() && !g.methodsFor(e).length);
        const keys=g.fieldsFor(d);
        const preset=d==='1.2.1.5' && g.methodsFor('1.2.1.5.1').length &&
          !keys.some(([key])=>g.state.fields[d]?.[key]?.trim());
        const missingField=!preset && keys.some(([key])=>{
          if (!g.chosen('1.2.1.5') && ['seedPlan','optimizationChecks'].includes(key)) return false;
          return !g.state.fields[d]?.[key]?.trim();
        });
        const missingAxes=d==='1.1.1.5' && g.activeDetail(parent(periodic))===periodic && !g.state.fields[d]?.pbc;
        return missingAnswer||missingField||missingAxes;
      });
      if (pending.length) {
        const panel=element('div',undefined,'branch-open-items');
        panel.append(element('span','本题有 '+pending.length+' 条支线仍有空项，按适用性填写。'));
        for (const d of pending) {
          if(d===current)panel.append(element('span','当前 · '+label(d),'muted'));
          else panel.append(route('继续填写 · '+label(d),d));
        }
        host.append(panel);
      }
      if (next && next!==current && next!=='summary' && !pending.includes(next)) {
        host.append(route((pending.length?'先跳到 · ':'继续 · ')+g.caption(next),next));
      }
      host.append(route('查看方案清单','summary','nav-link'));
    }
    function pickerView(section,q) {
      heading(section,q);
      reviewLink(section,q);
      if (g.records.has(q)) section.append(element('p','按实际情况登记，尚未取得的结果请留空。','callout'));
      const groups=window.modelEngine.groups(q);
      const feedback=element('div');
      warnings(feedback,q);
      section.append(feedback);
      if (groups.some(group=>g.groupInfo(q,group).multiple)) {
        const minimum=groups.every(group=>!g.groupInfo(q,group).required)?'本题至少选一项。':'';
        section.append(element('p',minimum+'可在此页连续勾选，再进入各支线填写。展开名称可查看适用条件。','muted'));
      }
      for (const group of groups) {
        const info=g.groupInfo(q,group);
        const block=element('section',undefined,'choice-group');
        const chosen=group.ids.filter(g.chosen).length;
        const title=element('h3',info.label);
        title.append(element('small',(info.multiple?'多选':'单选')+' · '+(info.required?'必选':'可选')+(chosen?' · 已选 '+chosen+' 项':''),'branch-group-note'));
        block.append(title);
        for (const d of group.ids) {
          const row=element('div',undefined,'choice-row'), s=g.status(d);
          const blocked=!!(s.disabled&&!s.other);
          if (s.selected) row.classList.add('branch-picked');
          if (info.multiple) {
            const input=check('pick-'+d,s.selected,blocked||s.automatic,control=>{
              g.choose(d,true);
              redraw(control.id,'enter-'+d);
            });
            input.setAttribute('aria-label','勾选或撤回 '+label(d));
            row.append(input);
          }
          const body=element('div',undefined,'branch-option');
          const about=element('details');
          about.id='about-'+d;
          about.append(element('summary',d+'　'+label(d)),element('p',nodes[d].description));
          const example=g.example(d);
          if (example) about.append(element('p','示例　'+example,'example'));
          references(about,d);
          body.append(about);
          if (s.reason && (blocked||s.automatic)) {
            const reason=element('p',s.reason,'branch-reason');
            reason.id='reason-'+d;
            body.append(reason);
          }
          const action=button(s.selected?'进入支线':s.other?'改选':'选择',()=>{
            if (!g.chosen(d)) g.choose(d,true);
            if (g.chosen(d)) go(d); else redraw('enter-'+d);
          });
          action.id='enter-'+d;
          action.disabled=blocked&&!s.selected;
          action.setAttribute('aria-label',action.textContent+' '+label(d));
          if (s.reason && (blocked||s.automatic)) {
            action.setAttribute('aria-describedby','reason-'+d);
            row.querySelector('input')?.setAttribute('aria-describedby','reason-'+d);
          }
          row.append(body,action);
          block.append(row);
        }
        section.append(block);
      }
      const bottom=element('div',undefined,'branch-bottom');
      footer(bottom,q);
      section.append(bottom);
    }
    function groupOptions(section,d) {
      const q=parent(d);
      const group=window.modelEngine.groups(q).find(group=>group.ids.includes(d));
      if (!group || !g.groupInfo(q,group).multiple || group.ids.length<2) return;
      const options=element('details',undefined,'branch-siblings');
      options.id='siblings-'+q;
      options.append(element('summary','增减同组选项 · 已选 '+group.ids.filter(g.chosen).length+' 项'));
      for (const id of group.ids) {
        const s=g.status(id);
        const row=element('div',undefined,'branch-sibling');
        const input=check('sibling-'+id,s.selected,id===d||s.automatic||(s.disabled&&!s.other),control=>{
          g.choose(id,true);
          if (!g.chosen(d)) {go(q);return;}
          redraw(control.id);
        });
        const title=element('label',label(id));
        title.htmlFor=input.id;
        row.append(input,title);
        if (id===d) row.append(element('small','当前支线','muted'));
        else if (s.selected) row.append(route('填写',id));
        if (s.reason && !s.other) row.append(element('small',s.reason,'branch-reason'));
        options.append(row);
      }
      section.append(options);
    }
    function fields(section,d,onEdit) {
      const rows=g.fieldsFor(d);
      if (!rows?.length) return;
      const custom=d==='1.2.1.5';
      const panel=element(custom?'details':'section',undefined,'branch-fields');
      if(custom) {
        panel.id='custom-network';
        panel.open=!g.methodsFor('1.2.1.5.1').length || rows.some(([k])=>g.state.fields[d]?.[k]?.trim());
        panel.append(element('summary','自定义网络 · 填写架构与验证计划'),
          element('p','可以直接设计网络，无需选择下方预设方法。若参考已有架构，请写明保留、替换和新增的模块。','muted'));
        const example=element('details',undefined,'branch-network-example');
        example.append(element('summary','查看配比与辅助特征的示例'),
          element('p','配比向量 B×D 与 D×32 的组分嵌入矩阵相乘，得到 B×32 的加权表示。辅助特征 B×C 经线性层与 SiLU 得到 B×32。另取不同组分的加权配对表示，按样品的配比与辅助信息调节各通道贡献。'),
          element('p','三路各有 32 个通道。拼接后为 B×96，经 64 维隐层后预测标量或二分类分数。对照同输入的普通 MLP 和关闭配对通路的版本，保持数据划分、选模与种子相同。'),
          element('p','仅用训练子集。先做单批前向与反向传播，检查输出形状、损失、梯度和一次参数更新。再在极小样本上确认网络可拟合，排查标签错位和无效梯度。最后从头初始化正式训练。'));
        panel.append(example);
      } else panel.append(element('h3',g.records.has(parent(d))?'实际记录':'方案设置'));
      for (const [key,title,placeholder,values] of rows) {
        const id='field-'+d+'-'+key, value=g.state.fields[d]?.[key] || '';
        const control=element(values?'select':'textarea');
        if (values) {
          control.add(new Option(placeholder||'请选择',''));
          for (const [v,text] of values) control.add(new Option(text,v));
          control.onchange=()=>{g.setField(d,key,control.value);redraw(id);};
        } else {
          control.rows=2;
          control.placeholder=placeholder||'';
          control.oninput=()=>{g.setField(d,key,control.value);onEdit();};
        }
        control.value=value;
        labelled(panel,title,control,id);
      }
      section.append(panel);
    }
    function periodicAxes(box) {
      const d=ancestor(periodic,4);
      const panel=element('fieldset',undefined,'branch-axes');
      panel.append(element('legend','周期方向（按晶胞基矢，可多选）'));
      const axes=[];
      const warning=element('p','请至少勾选一个周期方向。无周期请改选孤立体系。','branch-reason');
      const value=g.state.fields[d]?.pbc||'';
      warning.hidden=!!value;
      for (const key of 'abc') {
        const input=check('pbc-'+key,value.includes(key),false,control=>{
          const result=axes.filter(input=>input.checked).map(input=>input.value).join('');
          g.setField(d,'pbc',result);
          redraw(control.id);
        });
        input.value=key;
        axes.push(input);
        const title=element('label');
        title.append(input,document.createTextNode(key+' 轴'));
        panel.append(title);
      }
      panel.append(warning);
      box.append(panel);
    }
    function stepView(id,target,top) {
      const node=nodes[id], box=element('details',undefined,'step');
      box.id='step-'+id;
      box.open=top||target===id||target.startsWith(id+'.');
      const head=element('summary');
      head.append(badge(id),document.createTextNode(' '+label(id)));
      box.append(head,element('p',node.description));
      if (node.check) box.append(element('p','核验　'+node.check));
      if (id===periodic) periodicAxes(box);
      const options=children[id]||[];
      if (node.choiceLabel && options.length) {
        const control=element('select'), active=g.activeDetail(id);
        control.add(new Option('请选择',''));
        for (const child of options) control.add(new Option(label(child),child));
        control.value=active||'';
        control.disabled=!!g.status(id).disabled;
        control.onchange=()=>{g.setDetail(id,control.value);redraw(control.id);};
        labelled(box,node.choiceLabel,control,'choice-'+id);
        if (active) box.append(stepView(active,target,true));
        else for (const child of options) {
          const row=element('p',undefined,'muted');
          row.append(element('strong',label(child)+'　'),document.createTextNode(nodes[child].description));
          box.append(row);
        }
        if (control.disabled) box.append(element('p',g.status(id).reason,'muted'));
      } else for (const child of options) box.append(stepView(child,target,false));
      references(box,id);
      return box;
    }
    function methodView(card,e,target) {
      const all=children[e]||[];
      if (!all.length) return;
      const methods=all.filter(g.allowedMethod), unavailable=all.filter(f=>!g.allowedMethod(f));
      const selected=g.methodsFor(e), multiple=g.multipleMethods(e);
      const focusId='method-'+e;
      if (multiple && methods.length) {
        const set=element('fieldset',undefined,'branch-methods');
        set.id=focusId;
        set.append(element('legend','可参考的方法（可多选）'));
        for (const f of methods) {
          const row=element('label');
          const input=check('method-check-'+f,selected.includes(f),false,control=>{
            g.setMethod(e,f);
            redraw(control.id);
          });
          row.append(input,document.createTextNode(label(f)));
          set.append(row);
        }
        card.append(set);
      } else if (methods.length) {
        const control=element('select');
        control.add(new Option('请选择或自行填写',''));
        for (const f of methods) control.add(new Option(label(f),f));
        control.value=selected[0]||'';
        control.onchange=()=>{g.setMethod(e,control.value);redraw(focusId);};
        labelled(card,'可参考的方法（单选）',control,focusId);
      }
      if (methods.length>1) {
        const compare=element('details',undefined,'compare-methods');
        compare.id='compare-'+e;
        compare.append(element('summary','比较适用条件'));
        for (const f of methods) {
          const row=element('p');
          row.append(element('strong',label(f)+'　'),document.createTextNode(nodes[f].description));
          compare.append(row);
        }
        card.append(compare);
      }
      if (unavailable.length) {
        const reason=element('details',undefined,'compare-methods branch-unavailable');
        reason.id='blocked-'+e;
        reason.open=!methods.length||unavailable.includes(ancestor(target,6));
        reason.append(element('summary','当前不可选的方法（'+unavailable.length+'）'));
        for (const f of unavailable) reason.append(element('p',label(f)+'　'+(g.methodBlock(f)||'请先核对上游条件。'),'branch-reason'));
        card.append(reason);
      }
      const requested=ancestor(target,6);
      const preview=methods.includes(requested)&&!selected.includes(requested)?requested:'';
      for (const f of preview?[...selected,preview]:selected) {
        const node=nodes[f], detail=element('div',undefined,'method-detail');
        detail.id='step-'+f;
        const head=element('h4');
        head.append(badge(f),document.createTextNode(' '+label(f)+(f===preview?' · 预览，尚未采用':'')));
        detail.append(head,element('p',node.description));
        if (f===preview) detail.append(button('采用这个方法',()=>{
          g.setMethod(e,f);
          redraw(multiple?'method-check-'+f:focusId);
        }));
        if (children[f]?.length) {
          for (const child of children[f]) detail.append(stepView(child,target,true));
        } else {
          detail.append(element('p','实施　'+node.implementation),element('p','核验　'+node.check));
        }
        references(detail,f);
        card.append(detail);
      }
    }
    function questionCard(e,target,onEdit) {
      const card=element('section',undefined,'e-card');
      card.id='step-'+e;
      const title=element('h3');
      title.append(badge(e),document.createTextNode(' '+label(e)));
      card.append(title,element('p',nodes[e].description));
      const ex=g.example(e), hints=g.suggestions(e)||[];
      if (ex && ex!==hints.join(' ')) card.append(element('p','示例　'+ex,'example'));
      references(card,e);
      methodView(card,e,target);
      const input=element('textarea');
      input.rows=3;
      input.value=g.state.notes[e]||'';
      input.placeholder=nodes[e].placeholder||'';
      input.oninput=()=>{g.setNote(e,input.value);onEdit();};
      if (hints.length) {
        const block=element('div',undefined,'branch-suggestions');
        block.append(element('p','参考写法 · 追加后请按实际情况修改','muted'));
        for (const text of hints) {
          const row=element('div');
          row.append(element('p',text),button('追加',()=>{
            if (!input.value.split('\n').includes(text)) {
              input.value=input.value.trimEnd()+(input.value.trim()?'\n':'')+text;
              input.oninput();
            }
            input.focus();
            input.setSelectionRange(input.value.length,input.value.length);
          }));
          block.append(row);
        }
        card.append(block);
      }
      labelled(card,children[e]?.length?'我的补充或其他做法':'我的回答',input,'note-'+e);
      return card;
    }
    function branchView(section,d,target=d) {
      const q=parent(d), status=g.status(d);
      heading(section,d);
      const actions=element('div',undefined,'branch-actions');
      actions.append(route('返回同题选项',q));
      if (!status.automatic) actions.append(button('撤回本项',()=>{g.choose(d);go(q);},'undo-link'));
      section.append(actions);
      if (status.automatic && status.reason) section.append(element('p',status.reason,'callout'));
      reviewLink(section,q);
      groupOptions(section,d);
      const feedback=element('div'), bottom=element('div',undefined,'branch-bottom');
      const onEdit=()=>{warnings(feedback,d);footer(bottom,d);};
      section.append(feedback);
      fields(section,d,onEdit);
      for (const e of children[d]||[]) section.append(questionCard(e,target,onEdit));
      if (!children[d]?.length && !status.automatic) section.append(element('p',q==='3.2.2'?'这是人工登记的验收结论。判据、证据和适用范围请在验收记录中核对。':'此项作为路线选择记录。','callout'));
      onEdit();
      section.append(bottom);
    }
    return {pickerView,branchView};
  };
})();
