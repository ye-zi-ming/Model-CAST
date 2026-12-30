(() => {
  'use strict';
  // Decision support, never a remote model call or an assertion about model quality.
  const library=window.modelLibrary;
  const inputs={text:'文字或论文',image:'普通图像',micro:'显微或工业图像',video:'视频',table:'表格或特征列',series:'有时间顺序的读数',audio:'音频',formula:'只有化学式或材料配比',crystal:'晶体结构或 CIF',molecule:'分子结构或 SMILES',condition:'生成条件或设计约束',mixed:'图文等多种输入',other:'其他输入（手动选路）'};
  const routes={
    direct:['直接用已有权重或服务','固定模型及预处理，跳过拟合，在代表性样本上试跑。'],
    context:['用提示或本地参考数据','固定主权重。准备提示、索引、特征库或上下文样本，单独留出最终测试对象。'],
    head:['冻结主干，训练预测头','固定预训练表示，用自己的标签拟合预测头。只为新增部分设置训练参数。'],
    tune:['微调已有模型','从已有权重出发，注明更新范围和适配方法，保留原模型作同条件比较。'],
    fit:['沿用成熟算法或架构重新训练','不载入任务权重，按自己的数据和判据拟合。树模型等传统算法也适用。'],
    design:['修改或设计架构','明确已有方法的限制、新增模块、继承权重与验证假设，安排基线和消融。'],
    rule:['使用规则或机理计算','适用于固定公式、查表或枚举已经能解决问题的情况，跳过训练。'],
    collect:['先补数据或核对条件','暂存需要补充的信息，收集代表性样本或取得访问权限后再比较。']
  };
  const kinds={weight:'任务权重',backbone:'预训练主干',algorithm:'成熟算法',service:'在线服务',pipeline:'多组件流程',local:'自有资产',example:'训练案例 · 不含权重',custom:'自主方案'};
  const options={
    material:['推断时能提供什么？',inputs],
    purpose:['当前目标',{use:'优先解决实际问题',compare:'比较现有方法',research:'研究或改进模型架构'}],
    labels:['可以用于开发的数据',{labeled:'带标签或参考值的样本',normal:'只有正常品图像',unlabeled:'只有未标注样本',none:'暂无本地样本',unknown:'还不清楚'}],
    resources:['提示或辅助资料',{prompt:'能提供文字、点或框提示',library:'有可检索的文档或参考库',history:'有可用的历史序列',none:'暂时都没有'}],
    device:['运行资源',{cpu:'本机 CPU',gpu:'有 GPU 或其他加速设备',cloud:'只能调用在线服务',unknown:'尚未确定'}],
    privacy:['数据使用范围',{local:'仅本地，不外传',allow:'允许经授权的外部服务',unknown:'尚未确定'}],
    match:['现有权重与对象是否匹配？',{unknown:'未核对，先看限制',yes:'已核对目标、类别与适用范围',no:'有新类别、条件或领域差异'}]
  };
  const extra={
    '01':['文字和标签是什么？',{en:'英文正负情感',zh:'中文商品评论正负情感',science:'英文科研文本或自定义标签',new:'其他语言或新类别'}],
    '06':['要判断哪些类别？',{known:'与预训练类别一致',new:'我的新类别',digit:'单个 8×8 手写数字'}],
    '07':['识别对象与已有检测类别的关系',{known:'已核对通用数据集中的类别',new:'自有对象或新增缺陷类别',count:'要计数，还需处理重复与遮挡'}],
    '09':['要交付什么结果？',{prompt:'给点或框，获得轮廓或跟踪',auto:'自动分出每个对象',semantic:'给每个像素标类别',measure:'逐个测量尺寸或粒径'}],
    '13':['样品和成像条件',{graphene:'石墨烯类原子分辨图',bfo:'BFO 类原子分辨图',new:'其他材料或尺度'}],
    '15':['表格任务',{reg:'预测连续量',cls:'预测类别',glass:'合金玻璃形成二分类',concrete:'按七项配料与龄期预测抗压强度'}],
    '17':['需要哪一种输出？',{transcribe:'转写内容',speaker:'区分发言人',both:'带发言人的文字记录'}],
    '19':['目标值由什么方法确定？',{formation:'计算形成能',band:'计算带隙',exp:'实验带隙',other:'其他性质或参考口径'}],
    '20':['体系与可用结构',{bulk:'周期晶体，有晶胞和坐标',organic:'中性有机分子，有三维坐标',mof:'MOF 或吸附体系，有完整坐标',other:'其他体系，已有三维坐标',smiles:'只有 SMILES，暂无坐标'}],
    '21':['想预测什么？',{adsorb:'指定气体、温压下的吸附量',other:'其他多孔材料性质'}],
    '24':['振动性质的交付形式',{spectrum:'完整声子谱或态密度',peak:'单个峰位或标量'}]
  };
  const inputsByNode={text:[2],image:[3],micro:[3],video:[2,3,7],table:[1,7],series:[2,1,6],audio:[2,3,6],formula:[1,2,4],crystal:[4,5,7],molecule:[2,4,5,7],condition:[1,2,7,8],mixed:[7,2,3]};
  const training=new Set(['head','tune','fit','design']);
  const modeOf=r=>r==='rule'?'rule':training.has(r)?'train':'external';
  const local={id:'own',name:'我的模型或服务',kind:'local',source:'自行提供',version:'核对实际版本',why:'已有内部权重、训练产物或符合条件的服务。',check:'逐项核对目标、输入约定、权限与版本。',next:'在独立开发样本上试跑，记录基准结果。',routes:['direct','context','head','tune'],requires:'optional',family:[]};
  const free={id:'manual',name:'自行选择方案',kind:'custom',source:'用户定义',version:'自行登记',why:'可使用成熟算法、自主设计、规则或先补充数据。',check:'按任务核对可用信息和需求。',next:'说明选择依据和验证方法。',routes:['fit','design','rule','collect'],family:[]};
  const taskBy=id=>library.tasks.find(z=>z.id===id);
  const choices=material=>library.tasks.filter(t=>!material||t.inputs.includes(material));
  const byId=(task,id)=>id==='own'?local:id==='manual'?free:task?.candidates.find(c=>c.id===id);
  const nums=(ids,prefix)=>ids.map(v=>prefix+'.'+v);
  function expected(s,t,item){
    const {material,taskType,focus,goal}=s.project;
    const ci=item?.inputNodes||t?.inputNodes||[],co=item?.outputNodes||t?.outputNodes||[];
    const common=nums(inputsByNode[material]||[],'1.1.1');
    if(material==='video'&&goal==='05')common.unshift('1.1.1.7');
    let ins=ci.filter(k=>common.includes(k));if(!ins.length)ins=common.length?common:ci;
    let outs=co;
    if(goal==='15'||goal==='19'||goal==='01'||goal==='06'){
      if(['binary','multilabel','multiclass'].includes(taskType)||['cls','glass'].includes(focus)||['01','06'].includes(goal))outs=['1.1.2.1','1.1.2.4'];
      else if(taskType==='regression'||['reg','concrete','formation','band','exp'].includes(focus))outs=['1.1.2.2'];
    }
    if(goal==='24'&&focus==='peak')outs=['1.1.2.2'];
    if(goal==='24'&&focus==='spectrum')outs=['1.1.2.6','1.1.2.2','1.1.2.7'];
    if(goal==='09'&&focus==='measure')outs=['1.1.2.8','1.1.2.6','1.1.2.2'];
    return {ins,outs};
  }
  function conflict(s,t,item){
    if(!t)return '';
    const {ins,outs}=expected(s,t,item),selected=q=>s.answers[q]||[];
    if(selected('1.1.1').length&&ins.length&&!selected('1.1.1').some(d=>ins.includes(d)))return '已选输入表示与任务卡不一致，请核对 1.1.1 或调整任务。';
    if(selected('1.1.2').length&&outs.length&&!selected('1.1.2').some(d=>outs.includes(d)||d==='1.1.2.8'))return '已选输出与当前任务不一致，请核对 1.1.2 或调整任务。';
    return '';
  }
  function inputHint(s){
    const p=s.project,desc=[p.name,p.task,p.available].filter(Boolean).join(' '),ids=s.answers['1.1.1']||[];
    const signals=[
      [/文字生成.*(?:图|草图)|文生图|讲义.*音频|合成语音|文字转语音|语义检索|检索.*段落|影评|查找相关研究/,'text'],
      [/候选.*CIF|生成.*晶体|生成.*结构/i,'condition'],
      [/等温线图|图表问答|仪器截图|论文图表|图中文字/,'image'],
      [/原子柱|视野|划痕|晶形|STEM 图/,'micro'],[/仪器读数|预测未来|历史序列/,'series'],
      [/体相晶体/,'crystal'],[/分子向量/,'molecule'],
      [/显微|SEM图|TEM图|晶粒|粒径|颗粒图|微观图/i,'micro'],[/视频/,'video'],[/图像|图片|照片|手写/,'image'],
      [/语音|录音|音频/,'audio'],[/传感器|时间序列|时序|未来读数/,'series'],[/化学式|只有组成/,'formula'],[/晶体结构|CIF|晶胞|原子势/i,'crystal'],
      [/SMILES|分子结构/i,'molecule'],[/表格|配合比|配方|混凝土/,'table'],[/评论|论文|摘要|情感|文本|短评/,'text']];
    const material=p.material||signals.find(([pattern])=>pattern.test(desc))?.[1]||
      (ids.length===1?({'1.1.1.1':'table','1.1.1.3':'image'})[ids[0]]:'');
    const hints=[
      [/文字生成.*(?:图|草图)|文生图/,'14'],[/讲义.*音频|合成语音|文字转语音/,'18'],
      [/候选.*CIF|生成.*晶体|生成.*结构/i,'23'],[/等温线图|图表问答|论文图表/,'05'],
      [/仪器截图|图中文字/,'12'],[/原子柱|STEM 图/,'13'],[/按晶体形貌|主导晶形/,'06'],
      [/划痕|异常区域/,'11'],[/针状颗粒|通过文字描述/,'08'],[/查找相似样品|图文匹配/,'10'],
      [/查找相关研究/,'04'],[/分子向量/,'22'],[/仪器读数|预测未来/,'16'],[/参考能量和力/,'20'],
      [/外接框/,'07'],[/颗粒轮廓|粒径|分割/,'09'],[/影评/,'01'],
      [/吸附|孔隙率/,'21'],[/声子|振动谱/,'24'],[/力场|原子势|原子力|分子动力学|结构优化|应力/,'20'],[/带隙|形成能/,'19'],
      [/目标检测|框出|计数|定位目标/,'07'],[/分割|轮廓|粒径|尺寸/,'09'],[/OCR|文字识别/i,'12'],[/缺陷|异常位置/,'11'],[/手写|图像分类/,'06'],
      [/摘要|问答|提取字段|论文段落提取/,'02'],[/情感|短评|评论/,'01'],[/相似文献|论文推荐/,'04'],[/检索/,'03'],[/语音转|转写/,'17'],[/预测|强度/,'15'],[/预测|趋势/,'16']];
    const tasks=choices(material);
    const out=s.answers['1.1.2']||[];
    let key='';
    if(['micro','image'].includes(material)&&out.includes('1.1.2.1'))key='06';
    if(material==='table'&&out.some(x=>['1.1.2.1','1.1.2.2'].includes(x)))key='15';
    if(material==='text'&&out.includes('1.1.2.1'))key='01';
    const goal=p.goal||hints.find(([r,id])=>r.test(desc)&&tasks.some(t=>t.id===id))?.[1]||key;
    return {material,goal};
  }
  function taskMismatch(p){
    const k=p.taskType,f=p.focus,g=p.goal;
    if(!k||k==='other')return '';
    const need=(g==='01'&&['en','zh'].includes(f)||g==='15'&&f==='glass')?'binary':
      g==='06'&&f==='digit'?'multiclass':
      ((g==='15'&&['concrete','reg'].includes(f))||(g==='19'&&['formation','band','exp'].includes(f))||g==='20'||(g==='21'&&f==='adsorb')||(g==='24'&&f==='peak'))?'regression':'';
    if((need&&k!==need)||(k==='regression'&&(['01','06'].includes(g)||(g==='15'&&f==='cls'))))return '目标与任务类型不一致。请核对任务卡中的分类、回归或多任务选项。';
    return '';
  }
  const validCount=p=>p.labelCount==null||p.labelCount===''||(/^[1-9]\d*$/.test(String(p.labelCount).trim())&&Number.isSafeInteger(Number(p.labelCount)));
  function fitIssue(p,t,c){
    const f=p.focus,id=c.id;
    if(taskMismatch(p))return taskMismatch(p);
    if(t&&!(c.inputs||t.inputs).includes(p.material))return '输入形式不匹配。'+c.check;
    if(c.kind==='service'&&p.privacy!=='allow')return '在线服务需要确认数据允许外传，当前已排除。';
    if(p.device==='cloud'&&c.kind!=='service')return '仅选在线服务，尚未登记该权重的可用服务。';
    if(p.device==='cpu'&&c.cpu==='gpu')return '该参考配置需要加速设备。';
    if(c.kind==='example'&&c.only!==f)return '此案例的任务定义与当前目标不同。';
    if(t.id==='06'&&f==='known'&&p.taskType==='multilabel'&&id==='resnet50'&&p.labels!=='labeled')return 'ImageNet 单标签输出不可直接替代多标签预测。';
    if(t.id==='01'){
      if(id==='distilbert-sst2'&&['zh','science','new'].includes(f))return '该权重只覆盖英文正负情感。';
      if(id==='roberta-jd-zh'&&['en','science','new'].includes(f))return '该权重针对中文商品短评。';
      if(id==='scibert'&&['zh','en'].includes(f))return '面向英文科研语料，未优先用于此类评论。';
      if(id==='bert-zh'&&['en','science'].includes(f))return '请使用匹配文本语言的主干。';
    }
    if(t.id==='09'){
      if(f==='auto'&&id==='sam2'&&p.resources==='prompt')return '逐个对象提示不能单独完成全自动实例识别。请配套自动候选生成。';
      if(f==='prompt'&&id!=='sam2')return '只需点或框提示的交互式轮廓，请选择支持提示的分割器。';
      if(f==='semantic'&&id!=='segformer')return '实例掩膜不能直接替代逐像素语义类别。';
      if(['prompt','auto','measure'].includes(f)&&id==='segformer')return '仅有语义类别不能自动区分相邻实例。';
    }
    if(t.id==='13'&&f&&(f==='new'||id!=='atomai-'+f))return '原子分辨图的样品或成像条件不匹配。';
    if(t.id==='19'&&((f==='formation'&&id==='matgl-megnet')||(f==='band'&&['cgcnn','alignn'].includes(id))))return '该示例权重预测的是另一种物理量。';
    if(t.id==='15'&&((f==='glass'&&p.material!=='formula')||(f==='concrete'&&p.material!=='table')))return '请核对配方表或合金化学式的输入类型。';
    if(t.id==='20'&&p.material==='crystal'&&f==='mof'&&['mace-mp','chgnet','mattersim'].includes(id)&&p.match!=='yes'&&p.labels!=='labeled')return '对该 MOF 域缺乏已确认的适用性，请核查对应材料和计算基准。';
    if(t.id==='17'&&((f==='speaker'&&id==='whisper')||(f==='transcribe'&&id==='pyannote')))return '该组件单独提供的输出不同。';
    if(t.id==='20'){
      if(f==='smiles')return '原子势需要三维坐标，先生成并核对构象。';
      if(id==='mace-off'&&f&&f!=='organic')return '该示例权重面向中性有机分子。';
      if(['bulk','mof'].includes(f)&&p.material==='molecule'||f==='organic'&&p.material==='crystal')return '请先核对体系类型、周期边界与实际输入。';
    }
    if(t.id==='24'&&f==='spectrum'&&(id==='peak-rf'||p.material==='formula'))return '仅有组成或标量回归器不足以计算完整声子谱。';
    if(t.id==='15'&&(['reg','concrete'].includes(f)&&['binary','multiclass','multilabel'].includes(p.taskType)||['cls','glass'].includes(f)&&p.taskType==='regression'))return '请先统一任务卡中分类与回归的定义。';
    if(['01','06'].includes(t.id)&&p.taskType==='regression')return '当前目标是分类，请在任务卡核对输出类型。';
    return '';
  }
  function routeReason(p,t,c,r){
    const f=p.focus,id=c.id,trained=training.has(r),supported=p.labels==='labeled'&&validCount(p);
    if(!c.routes.includes(r))return '未核实此方法的这条使用路线。';
    if(c.id==='manual'||c.id==='own'){
      if(c.id==='own'&&['tune','head'].includes(r)&&p.device==='cloud')return '仅有推断服务时不能假定可访问内部权重。';
      if(r==='collect'||r==='rule'||r==='design'||r==='fit')return '';
    }else{
      const reason=fitIssue(p,t,c);if(reason)return reason;
      const custom=['new','science','digit'].includes(f)||t.id==='06'&&p.taskType==='multilabel'||t.id==='19'&&f==='exp'||p.material==='micro'&&['06','07','09'].includes(t.id);
      if(r==='direct'&&t.id==='19'&&p.focus==='other')return '请另找与目标性质匹配的检查点或按本任务重新拟合。';
      if(r==='direct'&&c.id==='pmtransformer'&&p.match!=='yes')return '只有预训练主干时不能直接预测吸附量，须先核对下游预测权重。';

      if(!trained&&c.needsMatch&&p.match==='no')return '已知现成权重不匹配目标，请先适配。';
      if(!trained&&c.needsMatch&&!['gdcount'].includes(id)&&custom&&['weight','pipeline'].includes(c.kind)){
        if(['06','07','09'].includes(t.id))return '通用权重未覆盖指定专用类别。可另选提示式方案或用本地标注适配。';
        if(t.id==='19')return '计算性质与实验值口径不同，不能直接交付实验预测。';
      }
      if(c.id==='sam2'&&['measure','auto'].includes(f)&&r==='context'&&p.resources==='none')return '需提示或额外的自动候选选择流程。';
      if(c.requires==='normal'&&!(p.labels==='normal'||supported))return '需要可用于建库的代表性正常样本。';
      if(!trained){
        if(c.requires==='context'&&!supported)return '需要同任务已标注的上下文示例。';
        if(c.requires==='library'&&p.resources!=='library')return '请确认有可检索的文档或特征库。';
        if(c.requires==='history'&&p.resources!=='history')return '请先提供足够的历史序列。';
        if(c.requires==='prompt'&&p.resources!=='prompt')return '缺少提示、点框或生成条件。';
        if(c.requires==='labeled'&&!supported)return '需要现成的标注样本。';
      }
    }
    if(trained&&!supported)return '此候选的监督训练需要同任务标签或参考值。';
    return '';
  }
  function examine(s){
    const p=s.project,t=taskBy(p.goal),candidateList=[],excluded=[],ask=[],notes=[];
    if(!p.material)ask.push('请先说明可提供的输入。');
    if(!t)ask.push(p.material==='other'?'目录还没有对应输入，可手动登记现有模型或设计方案。':'下一步，请选择期望输出。');
    if(t&&p.material&&!t.inputs.includes(p.material))ask.push('请重新选择与输入匹配的任务。');
    if(t&&extra[t.id]&&!p.focus)ask.push(extra[t.id][0]);
    if(t&&!p.labels)ask.push('有带标签的样本、正常样本，还是只有待预测的数据？');
    const issue=conflict(s,t);
    if(issue)ask.push(issue);
    if(t&&taskMismatch(p))ask.push(taskMismatch(p));
    if(p.labels==='labeled'&&!validCount(p))ask.push('独立标注数量须为正整数。无标注时请选择相应的数据状态。');
    if(t?.id==='20'&&p.focus==='smiles')ask.push('原子势还需要三维坐标。请先核对分子构象或改选分子特征提取。');
    if(t&&p.material&&t.inputs.includes(p.material)){
      if(p.focus==='new'&&t.id==='07'&&p.labels!=='labeled'&&p.resources!=='prompt')ask.push('可以提供目标的文字描述吗？若没有，请补充框标注或寻找专项权重。');
      if(t.candidates.every(c=>c.requires==='prompt')&&!p.resources)ask.push('能否提供文字、点、框或生成条件？');
      if(t.candidates.some(c=>c.requires==='history')&&!p.resources)ask.push('有用于预测的历史序列吗？');
      if(t.candidates.every(c=>c.requires==='library')&&!p.resources)ask.push('是否有参考库或待比较的文档？');
      if(p.goal==='21'&&p.match!=='yes')notes.push('复用预训练表示时另需带标签的下游数据。若有已训练的预测头，请在“对象、精度、设备与数据边界”中核对任务匹配情况。');
      if(!p.focus&&extra[t.id])notes.push('细分条件尚未确认。下面仅作初筛，先选择具体用途再采用。');
      if(p.labels==='labeled'&&p.labelCount&&validCount(p))notes.push('已报 '+p.labelCount+' 个带标注的独立样本。先按组留出，比较简单基线与低成本适配，再决定是否全量训练。');
      if(p.labels==='normal')notes.push('只有正常样本时可考虑异常检测，无法据此估计缺陷漏检率。');
      if(p.purpose==='research')notes.push('可以直接设计新架构，仍应选取成熟基线，预先约定消融和相同划分。');
      if(!p.device||p.device==='unknown')notes.push('尚未确定计算资源，需试测内存和耗时。');
      if(p.privacy!=='allow')notes.push('未明确允许外传，仅列本地运行方案。');
      if(p.privacy==='local'&&p.device==='cloud')ask.push('仅本地与只能用在线服务冲突，请调整运行条件。');
      if(p.material==='micro'&&['07','08','09','13'].includes(t.id))notes.push('显微样本先核对放大倍数、像素尺寸、遮挡和标注。测粒径必须有长度标定。');
      if(t.id==='19'&&p.material==='formula')notes.push('只有化学式不能直接运行需要晶体坐标的模型。若同组成有多个物相，先核对标签冲突。');
      if(t.id==='24'&&p.material==='formula'&&p.focus==='spectrum')ask.push('请补充晶胞与坐标，或改为有标签的单个峰位任务。');
      if(p.labels==='labeled'&&(!p.labelCount||+p.labelCount<=0))notes.push('补充有效标注数量及独立组数，不能根据文件总数判断训练是否充分。');
      if(p.labels==='none'||p.labels==='unlabeled')notes.push('缺少标签时可先试用合适的权重。没有参考证据时，不能声称已达标。');
      for(const c of t.candidates){
        const failed=fitIssue(p,t,c);
        const choices=c.routes.map(route=>({route,why:routeReason(p,t,c,route)}));
        const allowed=choices.filter(z=>!z.why).map(z=>z.route);
        if(failed||!allowed.length){excluded.push({c,reason:failed||choices[0].why});continue}
        const warnings=[];
        if(c.needsMatch&&p.match!=='yes')warnings.push('先核对适用范围，未确认权重匹配。');
        if(c.requires==='prompt'&&p.resources!=='prompt')warnings.push('需准备提示或定位条件。');
        if(c.requires==='normal')warnings.push('建库仅用已确认的正常样本。');
        if(p.device==='cpu')warnings.push('按 CPU 环境预估内存并实测延迟。');
        if(p.material==='micro')warnings.push('跨成像域需要独立试验。');
        if(t.id==='17'&&p.focus==='both')warnings.push('完整交付需同时使用转写与说话人分离。');
        let priority=allowed.includes('direct')&&p.match==='yes'?1:allowed.includes('context')?2:allowed.includes('direct')?3:4;
        if(p.purpose==='compare'&&c.kind==='algorithm')priority=1;
        if(t.id==='09'&&['auto','measure'].includes(p.focus)&&c.id==='grounded-sam2')priority=0;
        if(p.purpose==='use'&&allowed.includes('head')&&!allowed.includes('direct'))priority=2.5;
        if(allowed.includes('head')&&p.labels==='labeled')warnings.push('先冻结主干，用现有标注拟合简单预测头，避免未经比较就全量微调。');
        if(p.focus==='mof'&&c.id==='uma')priority=0;
        if(p.focus==='spectrum'&&c.id==='chgnet-phonons')priority=0;
        if(t.id==='07'&&p.focus==='known'&&c.id==='yolo')priority=0;
        if(p.device==='cpu'&&c.kind==='algorithm')priority=1;
        if(p.labels==='labeled'&&p.match==='no'&&allowed.includes('tune'))priority=1;
        if(p.focus==='known'&&t.id==='06'&&c.id==='resnet50')priority=0;
        candidateList.push({c,choices,allowed,warnings,priority});
      }
      candidateList.sort((a,b)=>a.priority-b.priority);
    }
    return {task:t,ask,notes,issue,candidates:candidateList,excluded};
  }
  window.reusePolicy={library,inputs,options,extra,routes,kinds,local,free,modeOf,taskBy,byId,choices,expected,conflict,inputHint,routeReason,examine,validCount,training};
})();

(() => {
  const R=window.reusePolicy;
  // Fields required to connect a specific decision with a reader-verifiable test.
  const fields={
    source:['模型来源与确切版本','仓库、权重编号与修订号，或服务模型 ID、日期。不要填密钥。'],
    domain:['适用范围与兼容性核查','训练对象、类别、物理量与单位、输入要求、模型和代码版本'],
    terms:['使用条件与运行资源','说明授权、访问条件、数据去向与实测内存或设备限制'],
    inference:['预处理与推断设置','输入变换、标签映射、后处理或阈值，注明哪些设置用开发数据选定'],
    context:['提示或参考数据版本','提示、点框、检索库、上下文样本或正常品特征库，注明与最终测试如何隔离'],
    frozen:['冻结与可训练部分','例如固定编码器和特征提取版本，只训练分类头'],
    update:['微调范围与设置','更新哪些层，是否采用适配器，学习率、更新量和停止条件'],
    compare:['对照与改善或退化','记录同一批数据上的原模型与适配后表现。输出不兼容时说明原因与替代基线。'],
    fit:['算法与初始化','代码版本、输入特征与目标，随机或其他初始化方式'],
    structure:['架构、继承与假设','沿用和更换的部件，继承哪些权重，为什么需要改动'],
    ablation:['基线与消融设计','对照方法、关闭的模块、相同划分和评价指标'],
    rule:['规则、公式和使用边界','说明确定性步骤、参数来源及例外处理'],
    collect:['需要补充什么','列出缺少的标签、标定、计算资源或权限，说明补充后如何验证'],
    scale:['尺寸标定与计量规则','像素对应的物理长度、成像倍率、粒径定义与遮挡处理'],
    physics:['体系和参考方法','化学元素、物相、周期边界、参考计算方法或实验条件，以及量纲约定'],
    pilot:['试跑与版本冻结记录','开发样本、判断依据、锁定的版本和参数。不可将调参样本再次作为最终检验。']
  };
  const pathFields={
    direct:['source','domain','terms','inference','pilot'],
    context:['source','domain','terms','context','inference','pilot'],
    head:['source','domain','terms','frozen','inference','pilot','compare'],
    tune:['source','domain','terms','update','inference','pilot','compare'],
    fit:['fit','inference','pilot'],design:['structure','ablation','inference','pilot'],rule:['rule','pilot'],collect:['collect']
  };
  function required(s){
    const keys=[...(pathFields[s.reuse?.route]||[])];
    if(keys.length&&s.reuse.route!=='collect'){
      if(s.project.goal==='09'&&s.project.focus==='measure')keys.splice(1,0,'scale');
      if(['19','20','21','24'].includes(s.project.goal))keys.splice(1,0,'physics');
    }
    return keys;
  }
  function admissible(s,id,route){
    const p=s.project,t=R.taskBy(p.goal),c=R.byId(t,id);
    if(!c||!R.routes[route]||!c.routes.includes(route))return '目录或可用路线已变化，请重新选择。';
    if(!['manual','own'].includes(id)){
      if(!p.material||!t)return '请补齐输入和目标。';
      if(R.extra[t.id]&&!Object.hasOwn(R.extra[t.id][1],p.focus))return '先补充细分条件，再选择具体模型。';
      if(!p.labels)return '请先填写可用样本，尚未清楚时可以选择“还不清楚”。';
      if(p.labels==='labeled'&&!R.validCount(p))return '请核对独立标注数量。';
      if(c.requires==='prompt'&&route==='context'&&p.resources!=='prompt')return '请先确认能提供提示或生成条件。';
      if(R.conflict(s,t,c))return R.conflict(s,t,c);
    }
    if(id==='own'&&p.device==='cloud'&&p.privacy!=='allow')return '使用在线服务前请先确认数据允许外传。';
    if(!['manual'].includes(id)&&p.device==='cloud'&&p.privacy==='local')return '仅本地与仅在线的条件冲突。';
    return R.routeReason(p,t,c,route);
  }
  function problems(s){
    const d=s.reuse;if(!d?.route)return [];
    if(d.route==='collect')return ['当前选择先补数据或核对条件，尚不能登记模型达标或未达标。'];
    const errors=[],reason=admissible(s,d.id,d.route);
    if(d.pending||d.edition!==R.library.version)errors.push('选择条件或候选库已变更，请重新确认模型路线。');
    for(const [i,part] of (d.parts||[]).entries()){
      const prefix='组件 '+(i+1);
      if(![part.name,part.source,part.link,part.route].every(v=>typeof v==='string'&&v.trim()))errors.push(prefix+' 请填写名称、来源与版本、使用方式及输入输出关系。');
      if(R.training.has(part.route)&&s.project.mode!=='train')errors.push(prefix+' 涉及训练，请把需要训练的部分设为主路线。');
      if(['tune','head'].includes(part.route)&&!part.compare?.trim())errors.push(prefix+' 请记录同条件的适配前后对照。');
    }
    if(d.id==='own'&&s.project.privacy==='local'&&s.project.device==='cloud')errors.push('运行条件冲突。');
    if(s.project.goal==='17'&&s.project.focus==='both'&&['whisper','pyannote'].includes(d.id)&&!d.parts?.length)errors.push('请在路线设置增加互补组件，同时覆盖转写与发言人识别。');
    if(s.project.mode!==R.modeOf(d.route))errors.push('当前执行方式和选定路线不一致。');
    if(reason)errors.push(reason);
    const need=required(s).filter(k=>!d.settings?.[k]?.trim());
    if(need.length)errors.push('请在路线设置补充'+need.map(k=>fields[k][0]).join('、')+'。');
    const c=R.byId(R.taskBy(s.project.goal),d.id);
    if(c?.family?.length&&s.answers['1.2.1']?.length&&!c.family.some(id=>s.answers['1.2.1'].includes(id)))errors.push('所选模型家族和候选不一致。请核对当前路线或其组成部件。');
    if((['tune','head'].includes(d.route)||(d.parts||[]).some(p=>['tune','head'].includes(p.route)))&&!s.answers['3.2.1']?.includes('3.2.1.4'))errors.push('适配路线需登记 3.2.1.4 的同条件对照证据。');
    return errors;
  }
  function describe(s){
    const d=s.reuse||{},p=s.project,t=R.taskBy(p.goal);
    const out=[];
    const put=(label,v)=>{if(v)out.push([label,v])};
    put('任务输入',R.inputs[p.material]);put('目标任务',t?.title);
    put('细分场景',R.extra[p.goal]?.[1]?.[p.focus]);
    for(const key of ['labels','resources','purpose','device','privacy','match'])put(({labels:'可用数据',resources:'辅助资料',purpose:'研究目的',device:'运行设备',privacy:'数据边界',match:'匹配声明'})[key],R.options[key][1][p[key]]);
    put('带标注的独立样本数',p.labelCount);put('实际对象与输出定义',p.target);put('精度、速度或使用条件',p.limit);
    if(!d.route){if(t)put('选路状态','已初筛，尚未采用。');return out}
    put('选定路线',R.routes[d.route]?.[0]);put('候选或方案',d.name);put('目录版本',d.edition);put('候选参考版本',d.version);
    if(d.family)put('模型家族',d.family);
    put('来源机构',d.source);put('参考来源',d.url);put('理由与前提',d.why);put('需核对',d.check);put('下一步',d.next);
    if(d.pending||d.edition!==R.library.version)put('状态','原选择已暂停，须按新条件重新确认。');
    for(const [key,values] of Object.entries(fields))put(values[0],d.settings?.[key]);
    for(const [i,x] of (d.parts||[]).entries()){
      put('组件 '+(i+1),[x.name,R.routes[x.route]?.[0],x.source,x.link,x.compare].filter(Boolean).join(' · ')||'待补');
    }
    return out;
  }
  Object.assign(R,{fields,required,admissible,problems,describe});
})();
