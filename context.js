(() => {
  'use strict';

  // Contextual examples are planning aids. They do not enter the evidence record.
  window.modelContext = g => {
    const on = id => g.chosen(id);
    const field = (id, key) => on(id) ? g.state.fields?.[id]?.[key] : undefined;
    const has = f => g.methodsFor(f.slice(0, f.lastIndexOf('.'))).includes(f);
    const count = (q, n) => {
      let total = 0;
      for (let i = 1; i <= n; i++) if (on(q + '.' + i)) total++;
      return total;
    };
    const hybrid = () => on('1.2.1.11') || count('1.2.1', 10) > 1;
    const composite = () => on('1.1.2.8') || count('1.1.2', 7) > 1;
    // The task card comes before output selection. Explicit output branches
    // take priority, including mixed outputs such as a class and a scalar.
    const labelType = () => {
      if (!on('1.1.2.1') && (on('1.1.2.2') || on('1.1.2.5') || on('1.1.2.6') || on('1.1.2.7'))) return '';
      const task = g.state.project?.taskType;
      return field('1.1.2.1','labelType') || (['binary','multiclass','multilabel'].includes(task) ? task : '');
    };
    const costOnly = () => field('3.1.1.8', 'requirement') === 'cost' &&
      !on('3.1.1.5') && !on('3.1.1.6') && !on('3.1.1.7');

    // Only read independent upstream selections here. Calling methodsFor() from
    // block() would recursively ask whether the candidate method is allowed.
    function block(f) {
      const from = (d, suffix) => on(d) && !!g.state.methods?.[d + '.1']?.includes(d + '.1.' + suffix);
      const mae = f === '3.1.2.1.1.1', mse = f === '1.3.2.1.1.1', bce = f === '1.3.2.1.1.2';
      if (f === '2.1.2.4.1.1' && from('1.2.1.4', '2') && !hybrid()) {
        return '最近质心按类保存均值及类别映射。若还要使用逐实例近邻，请另记相应部件及其数据。';
      }
      if (!mae && !mse && !bce) return '';
      if (mae && costOnly()) return '仅验收资源开销时，请给出延迟、吞吐量或内存的直接门槛。若还考核预测误差，请补选相应能力。';
      if (composite()) return '';
      if (mae && (labelType() || on('1.1.2.1') || (!count('1.1.2',7) && !hybrid() && (from('1.2.1.1','2') || from('1.2.1.2','1') || from('1.2.1.4','2'))))) return '此处 MAE 针对连续数值。类别编号没有默认距离，请用分类指标。若还交付连续数值，请分列输出。';
      if (mae && !on('1.1.2.2') && (on('1.1.2.5') || on('1.1.2.6') || on('1.1.2.7'))) {
        return '此方法度量标量预测误差。请按目标记录分组、结构或策略指标，数值输出可另列。';
      }
      if (hybrid()) return '';
      if ((mse || bce) && from('1.2.1.2', '1')) return '已选分类树基尼划分。请在回答中写明分裂准则。附加损失请注明所属目标或部件。';
      if (mse && (on('1.1.2.1') || labelType())) return '这里的均方误差用于连续响应。类别编码不宜直接相减。若评价概率，请明确概率输出、标签表示和评分规则。';
      if (bce && labelType() === 'multiclass') return '互斥多分类可用多类交叉熵。若明确拆成多个一对其余的二元任务，请另记各分类器及合并规则。';
      if (bce && g.state.project?.taskType==='regression' && !on('1.1.2.1') && !on('1.1.2.4') && !on('1.3.2.9')) {
        return '当前任务是连续量回归。若有额外的二元目标，请补选相应输出和目标，或调整任务卡。';
      }
      if (bce && !on('1.1.2.1') && (from('1.2.1.1', '1') || from('1.2.1.2', '2') || from('1.2.1.5', '4'))) {
        return '当前数值回归示例没有二元标签。另有二分类任务时，请分列相应输出及损失。';
      }
      return '';
    }

    function profile() {
      const gini = has('1.2.1.2.1.1'), regTree = has('1.2.1.2.1.2');
      const logistic = has('1.2.1.1.1.2'), linear = has('1.2.1.1.1.1'), poisson = has('1.2.1.1.1.3');
      const mace = has('1.2.1.5.1.4'), pca = has('1.2.1.8.1.1'), nmf = has('1.2.1.8.1.2');
      const centroid = has('1.2.1.4.1.2'), near = has('1.2.1.4.1.1'), gmm = has('1.2.1.7.2.1');
      const labels = labelType(), cls = !!labels || on('1.1.2.1') || gini || logistic || centroid;
      const num = on('1.1.2.2') || linear || regTree || poisson || mace ||
        (!cls && !count('1.1.2',7) && g.state.project?.taskType === 'regression');
      const mixed = hybrid() || composite(), weighted = field('2.1.1.9', 'weightMode') === 'weighted';
      const boundary = field('3.1.1.3', 'boundary'), requirement = field('3.1.1.8', 'requirement');
      const rbf=has('1.2.1.3.1.2'), network=on('1.2.1.5');
      return {gini,regTree,logistic,linear,poisson,mace,pca,nmf,centroid,near,gmm,labels,cls,num,mixed,weighted,boundary,requirement,rbf,network};
    }

    // Use the same examples for the visible text and buttons that insert a
    // proposed answer. Never invent a measured result or a pass threshold.
    function suggestions(e) {
      if (!['1.3.2.1.1','1.3.2.5.1','3.1.2.1.1','2.1.2.3.1','2.1.2.4.1',
            '1.2.1.5.1','1.2.1.11.1','1.2.2.10.1','2.1.2.1.1','2.1.2.1.2','2.1.2.2.1','2.2.2.3.1'].includes(e)) return [];
      const p = profile(), options = [];
      if (e==='1.2.1.5.1' && p.network && !g.methodsFor(e).length) {
        options.push('自定义网络以配比和辅助特征为输入。分别编码组分加权表示、配对交互与辅助特征，融合后预测。核对批维与各分支宽度，分别比较普通 MLP 与去掉配对通路的版本。');
      }
      if (e==='1.2.1.11.1' && p.cls) {
        options.push('随机森林分类器可用基尼不纯度分裂，记录树数、每次候选特征数、叶节点最少样本数与类别权重。对齐每棵树的类别列后平均概率，按约定阈值或最大概率判类。');
      }
      if (e==='1.2.1.11.1' && p.num) {
        options.push('梯度提升回归树（GBDT）从初始预测出发，逐轮用回归树拟合损失的负梯度。平方损失下可拟合残差，按学习率缩放后累加。预设候选轮次，按验证集 MAE 选轮次。');
      }
      if (e==='1.2.2.10.1' && p.network) {
        if (p.num) options.push('每个种子独立选取验证最优权重，先将各份预测还原到同一物理单位，再按预先规定的规则取平均。明确非负截断等约束位于哪个步骤。');
        if (p.cls) options.push('明确按 logits 还是概率聚合。以二分类为例，各网络先将 logits 转换为正类得分，再对同一批样本按标识取平均，最后应用固定阈值。');
      }
      if (e==='1.2.2.10.1' && p.cls && (!p.network || on('1.2.1.2'))) {
        options.push('分类森林按类别顺序对齐每棵树的概率并取均值。二分类以正类分数计算 ROC AUC，另外用预定阈值判断类别，不在测试集调整阈值。');
      }
      if (e==='1.2.2.10.1' && (p.regTree || (on('1.2.1.2') && p.num))) {
        options.push('若是平方损失 GBDT，输出是初始预测加上按步长缩放的各轮残差预测。若是回归随机森林，输出是各树预测的平均值。');
      }
      if (p.rbf && !p.cls && !has('2.1.2.1.1.2') && !has('2.1.2.1.2.3')) {
        if(e==='2.1.2.1.1') options.push('若选 RBF 核岭回归，构造 n×n 核矩阵 Kᵢⱼ=exp(−γ‖xᵢ−xⱼ‖²)。取 γ、α>0，求解 (K + αI)c = y − ȳ，其中 ȳ 仅用训练集估计。');
        if(e==='2.1.2.1.2') options.push('RBF 核岭回归可用 Cholesky 分解求解正则化方程，核对相对残差。也可用 sklearn.kernel_ridge.KernelRidge(kernel="rbf", alpha=α, gamma=γ) 拟合中心化响应。预测时加回训练均值，按验证集选择 α 和 γ。');
      }
      if (e==='2.1.2.2.1' && p.network) {
        options.push('先只取一批训练数据，核对输出与标签形状。清零梯度，前向计算损失，反向传播并确认梯度有限，再更新一次参数。检查微型训练集能否拟合，正式训练前重新初始化。');
      }
      if (e==='2.2.2.3.1' && p.network) {
        options.push('预先固定 3 个随机种子及相同划分。每轮用评估模式计算验证指标，连续 12 轮未改善则停止，恢复该种子最早的最佳权重。只在训练集拟合预处理，测试集不参与早停、选种子或调阈值。');
      }
      if (e === '1.3.2.1.1') {
        if (p.gini) options.push('分类树比较加权基尼不纯度下降，按子节点权重占比汇总。');
        if (p.regTree) options.push('平方误差回归树选择加权残差平方和下降最大的合法分裂。');
        if (p.cls && (!p.gini || hybrid())) {
          if (p.labels === 'multilabel') options.push('多标签任务对各标签分别计算二元交叉熵，未标注项不计入损失，注明标签权重与汇总分母。');
          else if (p.labels === 'multiclass') options.push('互斥多分类使用多类交叉熵，类别顺序固定。若接口接收 logits，直接传入未归一化分数。');
          else if (p.labels === 'binary' || p.logistic) options.push('二分类按同一正类定义最小化二元交叉熵，记录类别权重及概率与 logits 的接口约定。');
          else options.push('先区分二分类、互斥多分类与多标签。多类互斥时可使用多类交叉熵，多标签时可逐标签计算二元交叉熵。');
        }
        if (p.mace) options.push('能量与力分开计算损失。按构型汇总每原子能量误差平方，按有效分量汇总力误差平方，注明两项权重和单位。');
        else if (p.poisson) options.push('计数响应采用泊松负对数似然。暴露量不同时，在对数连接中加入相应的对数偏置。');
        else if (p.num && !p.regTree) options.push(p.weighted ? '在有效观测上按非负权重汇总平方误差，注明归一化分母。' : '连续值回归按相同单位对齐观测与预测，逐项计算平方误差并注明平均单位。');
      }
      if (e === '1.3.2.5.1') {
        if (p.pca) options.push('PCA 对训练数据中心化，在给定维数下选择保留方差最大的正交方向，按验证方案确定维数。');
        if (p.nmf) options.push('对非负输入拟合非负因子。若采用平方重建误差，记录秩、初始化和不同起点的重建误差。');
        if (p.gmm) options.push('按观测数据的混合对数似然拟合，检查成分有效样本量、协方差退化及正则化。');
      }
      if (e === '3.1.2.1.1') {
        if (p.requirement === 'cost' || p.requirement === 'both') {
          options.push('在指定设备、输入规模和并发条件下，分别设定预热后 P95 延迟上限（ms）与峰值内存上限（MiB）。');
          if (costOnly()) return options;
        }
        if (p.requirement === 'constraint' || p.requirement === 'both') options.push('逐项列出必须满足的领域约束，明确检查单位、容差和允许的违例比例。');
        if (p.cls) {
          if (p.labels === 'multilabel') options.push('分别列出各标签召回率与宏平均 F1 的下限，预先固定每个标签的判定阈值与缺失标签处理。');
          else if (p.labels === 'binary' || (!p.labels && p.logistic)) {
            options.push('按正类得分计算 ROC AUC，约定最低可接受值。另用预先固定或只在验证集选定的分类阈值，计算平衡准确率（两类召回率的均值）并报告混淆矩阵。');
            options.push('明确正类与分类阈值，分别规定召回率与精确率下限，报告各类样本数。');
          }
          else options.push('单标签分类设定准确率及各类召回率下限，报告混淆矩阵与各类样本数，类别不均衡时补充宏平均 F1。');
        }
        if (p.mace) {
          options.push('能量按每个构型的总能量差除以该构型原子数，取绝对值后在构型间平均，设定 MAE 上限（meV/原子）。');
          options.push('力按有效笛卡尔分量统计 MAE（eV/Å），另设最大分量绝对误差上限，先核对原子顺序与坐标系。');
        } else if (p.num) options.push('连续标量按独立测试样本统计 MAE，提前写明目标单位、归一化方式与允许上限。');
        if (on('1.1.2.3')) options.push('按每个查询的前 k 名计算召回率，预设 k、并列规则和无相关对象时的处理方法。');
        if (on('1.1.2.4') || on('3.1.1.7')) options.push('预测区间分别规定覆盖率下限与宽度上限。若输出类别概率，则另定校准或概率评分指标。');
        if (on('1.1.2.5')) options.push('对有独立参考分组的聚类任务，可设调整兰德指数下限。对降维任务另定留出样本的重建误差上限。');
        if (on('1.1.2.6')) options.push('对原始输出设结构合法率下限及重复率上限，另对去重集合核对遗漏和多余对象。');
        if (on('1.1.2.7')) options.push('对策略按固定起始条件统计累计回报与约束违例率，对可查询函数按预定定义域统计误差。');
      }
      if (e === '2.1.2.3.1') {
        if (p.gini || (p.cls && !p.regTree)) options.push('分类树用各类别权重占比计算基尼不纯度，选择加权不纯度下降最大的合法切分。等权时按样本数计算。');
        if (p.regTree || (p.num && !p.gini)) options.push('平方误差回归树按子节点加权均值计算残差，选择两侧加权残差平方和最小的合法切分。');
      }
      if (e === '2.1.2.4.1') {
        if (p.centroid) options.push('用训练数据拟合特征变换，在相同特征空间逐类求均值，保存类别映射、变换参数和各类质心。');
        if (p.near) options.push('保留经训练阶段变换后的特征与目标，保存相同的变换和距离约定，按验证数据确定邻居数。');
      }
      return options;
    }

    function example(e) {
      if (e.split('.').length !== 5) return undefined;
      const p = profile();
      switch(e) {
        case '1.2.1.5.1': case '1.2.1.11.1': case '1.2.2.10.1': {
          const tips=suggestions(e);
          if(tips.length)return tips.join(' ');
          break;
        }
        case '1.1.1.5.1':
          if (p.mace) return '为每个原子记录元素和坐标，按截断距离建边。周期结构另记晶胞、各方向周期标记及边跨越的晶胞平移。';
          break;
        case '1.1.2.1.1':
          if (p.labels === 'multiclass') return '晶系分类为互斥单标签任务。预先固定七个晶系的名称、编号与输出列的对应关系。';
          if (p.labels === 'multilabel') return '同一分子可含多种官能团。逐标签区分存在、不存在和未标注。';
          if (p.labels === 'binary') return '按预定义标准将样品分为合格与不合格，明确何者是正类以及如何处理未知标签。';
          break;
        case '1.1.2.2.1':
          if (p.mace) return '每个构型输出一个总能量（eV），另按输入原子顺序输出 N×3 的力数组（eV/Å）。';
          if (p.linear || p.regTree || g.state.project?.taskType==='regression') return '每个样品输出一个目标值，注明单位、反变换和缺失标记。';
          break;
        case '1.2.1.5.2':
          if (!p.mace && on('1.1.1.1')) return '明确字段和组分编号。若重排组分列，必须同步重排对应的嵌入表或变换参数。固定其他输入后核对两份预测。';
          break;
        case '1.2.1.2.1':
          if (p.cls && !p.num) return '分类树比较合法切分的基尼不纯度下降，叶节点保存各类别的样本权重占比。';
          if (p.cls && p.num) return '分类与连续回归分别声明切分准则和叶节点的输出。联合训练时另记如何汇总两种损失。';
          break;
        case '1.2.2.1.1':
          if (p.mace) return '在同一构型上汇总原子能量贡献，对坐标求总能量的负梯度得到原子力。';
          if (p.network && p.num && !p.cls) return '切换为评估模式，以训练时的列序和变换计算网络输出。若目标做过标准化，将输出还原为目标单位后再计算误差。';
          if (p.network && p.labels==='binary') return '评估模式下，单输出网络返回一个 logit。用 sigmoid 计算正类得分，按固定阈值判定类别。';
          if (p.linear) return '按拟合时的特征顺序和变换计算线性加权和，再加截距。';
          if (p.labels === 'multiclass') return '互斥分类网络输出各类分数，按固定类别顺序读出，约定并列决策。';
          if (p.labels === 'multilabel') return '逐标签将分数转换为概率，按验证期间约定的各标签阈值分别判断。';
          break;
        case '1.2.2.2.1':
          if (p.centroid) return '计算样本到每个类别质心的距离，选距离最小者，等距时按预设规则处理。';
          if (p.num && !p.cls) return '在训练特征空间找最近的 k 条记录，对其连续目标做平均，若加权须规定零距离的处理。';
          break;
        case '1.3.1.1.1':
          if (p.cls && !p.mace) return '逐样品记录标签来源、类别定义、标注覆盖及有争议标签的处理。';
          break;
        case '1.3.2.1.1': case '1.3.2.5.1': case '2.1.2.3.1': case '2.1.2.4.1': case '3.1.2.1.1': {
          const options = suggestions(e);
          if (options.length) return options.join(' ');
          break;
        }
        case '1.3.2.6.1':
          if (p.centroid) return '按训练集的类内均值保存质心，并保留特征变换。无需为最近质心推断保留全部原始实例。';
          break;
        case '2.1.1.1.1':
          if (on('2.2.2.3') || on('2.2.2.6')) return '分别登记拟合、验证早停或选模及独立测试使用的样本清单。若用嵌套验证，逐折保存内层与外层的索引。';
          break;
        case '2.1.1.11.1':
          if (p.mace || has('1.1.1.5.1.2')) return '一个样本含构型号、元素、坐标与单位、逐轴周期标记、适用时的晶胞、参考能量及按相同原子顺序对齐的力标签和掩码。';
          if (p.cls) return '一个样本含对象标识、预测时可用的特征和对应的类别标签，重复测量另带分组标识。';
          break;
        case '2.1.1.14.1':
          if (on('2.1.1.5')) return '逐样本更新时，按来源轮换或按约定概率选择来源，每次只用一条记录。另记各来源的损失权重。';
          if (on('2.1.1.3')) return '每次更新覆盖各来源全部训练样本。明确先按来源平均还是合并后按样本平均。';
          if (!on('2.1.1.4')) return '分别说明各来源参与的阶段、抽取比例或全量纳入方式，以及各自的损失权重。';
          break;
        case '2.1.2.1.1':
          if (has('2.1.2.1.2.3')) return '已知实对称矩阵 S，求满足 S v = λv 的特征值与正交归一的特征向量。';
          if (p.rbf && !p.cls) return suggestions(e)[0];
          if (p.weighted) return '加权最小二乘要求非负权重。按 √wᵢ 同时缩放设计矩阵第 i 行和响应，再最小化变换后的残差平方和。';
          break;
        case '2.1.2.1.2':
          if (has('2.1.2.1.1.2')) return '用对称特征分解求解，核对特征对的残差和特征向量的正交性。';
          if (p.rbf && !p.cls) return suggestions(e)[0];
          if (p.weighted) return '加权最小二乘先对设计矩阵和响应同时做平方根权重缩放，核对变换后矩阵的有效秩，再选 QR 或 SVD。';
          break;
        case '2.1.2.2.1': {
          const part = on('2.1.1.5') ? '当前一条记录' : on('2.1.1.3') ? '当前阶段全部训练样本' : on('2.1.1.4') ? '当前小批量样本' : '本次更新所用的数据';
          return '以'+part+'计算目标梯度。普通梯度下降沿负梯度更新，采用动量或自适应方法时另记优化器状态。';
        }
        case '2.2.1.1.1':
          if (p.mace) return '记录势模型权重文件、元素表、截断半径、原子能量基准、单位和配置版本。';
          if (p.network) return '逐种子登记实际参数量、最佳轮次及权重路径。连同训练拟合的变换参数和网络配置重载，对相同输入比较输出。';
          if (p.logistic) return '记录正类、特征顺序、变换、截距和系数，说明线性预测值对应正类对数几率。';
          if (p.gmm) return '记录各成分权重、均值、协方差形式及参数，附退化诊断。';
          break;
        case '2.2.1.3.1':
          if (p.near) return '保存实际索引的记录标识、特征与目标、训练变换、距离定义及邻居数。';
          break;
        case '2.2.1.6.1':
          if (has('2.1.2.7.1.1')) return '表格型 TD(0) 评估给定策略，记录各状态的 V(s)、策略版本、折扣与终止约定。此表不直接给出动作价值。';
          break;
        case '2.2.2.3.1': case '2.2.2.6.1':
          if(p.network && p.labels==='binary' && !p.num) return '在包含两类样本的固定验证集上逐轮计算 ROC AUC，取最大值。若并列，保留较早的权重。记录检查频率和停止条件。';
          if (p.cls && !p.num) return '固定验证集及宏平均 F1 的定义，按预设频率检查，以越大越好为方向，提前约定最小改善幅度、等待次数与候选选择规则。';
          if (p.mace) return '在验证集分开记录能量与力的误差，预先约定主指标、另一项的上限和候选取舍规则。';
          break;
        case '3.1.1.3.1':
          if (p.boundary === 'time') return '记录每次预测的截止时间、预测提前量、特征和标签可用时刻，按时间隔离训练、验证和最终测试。';
          if (p.boundary === 'both') return '同时留出完整的新群组和未来时段。测试组不参与拟合与选模，并逐时点核对可用特征和标签。';
          break;
        case '3.1.1.5.1':
          if (p.cls && !p.num) return '输入一个样品，按预定类别表返回分类结果，在相同样品上与独立标注比对。';
          break;
        case '3.1.1.8.1':
          if (p.requirement === 'constraint') return '对每个输出检查领域约束，注明硬性规则、允许误差和异常处理。';
          if (p.requirement === 'both') return '在目标设备测量耗时和内存，另按独立的物理或结构规则逐项检查输出。';
          break;
        case '3.1.2.5.1':
          if (p.cls && !p.num) return '以独立样品为单位估计分类准确率，先约定置信水平与单侧下界的计算方法，再规定下界须达到的门槛。';
          break;
        case '3.1.2.2.1':
          if (p.cls && !p.num) return '在同一测试集用相同指标和汇总方式比较多数类基线与新方法，按验证阶段预定的差值方向及门槛判断。';
          break;
        case '3.2.1.4.1':
          if (p.cls && !p.num) return '真实类别来自独立标注，参照方法使用相同的类别顺序和测试对象，跟踪缺失标注和无法分类的样品。';
          break;
        case '3.2.1.2.1':
          if (p.boundary === 'both' || p.boundary === 'time') return '记录各窗口的训练截止时刻、可用标签和特征、测试时段及划分版本。'+(p.boundary === 'both' ? '另查测试组与全部开发组无交集。' : '');
          break;
      }
      return undefined;
    }

    function warnings() {
      const p = profile(), list = [];
      // Only attach hints to active branches. A warning is not an automatic
      // exclusion: distinct columns, outputs and training stages may coexist.
      const hint = (id,text) => { if (on(id)) list.push({id,text}); };
      if (p.network) {
        if (on('2.1.2.2')) hint('2.1.2.2','先锁定验证与测试分组。可在相同划分下用 3 个预设种子独立训练，分别按验证指标选取检查点，再按预设规则汇总。切勿按测试结果挑选种子。');
        if (!p.mace && on('1.2.2.10')) hint('1.2.2.10','多种子模型要注明按概率、原始分数还是回到目标单位的数值取平均。记录随机种子与对应权重文件。');
      }
      if (p.rbf && !p.cls && on('2.1.2.1') && (has('2.1.2.1.1.1') || has('2.1.2.1.2.1') || has('2.1.2.1.2.2'))) {
        hint('2.1.2.1','核岭回归要解含 αI 的正则化核方程，直接对特征矩阵做普通最小二乘不是同一问题。若保留该方案，请说明用于哪个部件或等价变换。');
      }
      if (p.cls && has('1.2.1.11.1.1')) hint('1.2.1.11','已选的是回归森林示例。分类任务可在回答中改用随机森林分类器，汇总类别概率。若模型兼含回归部件，请分别记录。');
      if (p.nmf && has('1.1.1.1.1.2')) {
        hint('1.2.1.8','减均值标准化会使非恒定列出现负数。若同一列送入 NMF，请核对变换后的实际下界，改用有意义的非负表示。不同分支应注明各自输入。');
      }
      if (p.pca && has('1.3.2.5.1.1')) {
        hint('1.3.2.5','K 均值的聚类准则不等于 PCA 的方差准则。若先降维再聚类，请分别记录保留维数、聚类输入和簇数。');
      }
      if (p.mace) {
        if (!on('1.1.1.5') || !has('1.1.1.5.1.2')) {
          hint('1.2.1.5','MACE 需要元素、原子坐标和边界信息。请在 1.1.1.5 登记截断邻居图，或说明如何从现有输入解码结构和构图。');
        }
        if (count('1.1.2',8) && !on('1.1.2.2')) {
          hint('1.2.1.5','这条 MACE 支线输出能量与力。请补选数值输出，或说明这些量如何转成最终预测。');
        }
        if (on('1.3.2.1') && !on('1.3.2.9')) {
          hint('1.3.2.1','同时训练能量和力时，请在 1.3.2.9 记录两项损失的归一化、权重与缺标处理。只拟合单项时请注明目标。');
        }
      }
      if (on('1.1.1.4') && !on('1.1.1.5')) {
        hint('1.1.1.4','若从原子点云构造邻居图，可同时选 1.1.1.5，核对晶胞、周期方向及跨晶胞位移。直接使用点集时无需构图。');
      }
      if (on('1.1.2.4') && !on('3.1.1.7')) {
        hint('1.1.2.4','若用途依赖不确定性或拒答，请在 3.1.1.7 另列校准、覆盖或拒答判据，避免仅考核点预测。');
      }
      if (p.logistic && (has('2.1.2.1.1.1') || has('2.1.2.1.2.1') || has('2.1.2.1.2.2'))) {
        hint('2.1.2.1','二项逻辑回归通常按二项似然或交叉熵拟合，不能直接对标签做普通最小二乘。若用 QR 或 SVD 求解迭代中的加权子问题，请另列迭代方法和更新规则。');
      }
      if (p.logistic && p.labels === 'multiclass') {
        hint('1.2.1.1','二项逻辑回归只给出二类概率。对互斥多类请选择多项模型，或说明一对其余等二元任务的构造及决策合并。');
      }
      if (p.gini && on('1.1.2.2') && !on('1.1.2.1') && !p.mixed) {
        hint('1.2.1.2','基尼划分用离散标签。若目标为连续值，请改用回归树。若输出类别概率，请明确标签与概率列的对应关系。');
      }
      if ((p.regTree || p.linear) && on('1.1.2.1') && !on('1.1.2.2')) {
        hint(p.regTree ? '1.2.1.2' : '1.2.1.1','当前为数值回归方法。无序类别不可直接当作有距离的编号。若预测中间分数，请写明分数含义和分类规则。');
      }
      if (p.gmm && has('2.1.2.8.1.1')) {
        hint('2.1.2.8','拟合高斯混合模型时，除似然变化外还要核对各成分有效样本量、协方差退化、初始化与正则化，必要时重新拟合。');
      }
      if (has('1.2.1.5.1.3') && on('1.2.2.5')) {
        hint('1.2.2.5','区分可完整读取的源序列与仅可见前缀的目标序列。扰动未来目标，核对当前位置预测不受影响。');
      }
      if (on('1.2.2.9') && g.state.project?.mode === 'train') {
        hint('1.2.2.9','若仅按规则枚举对象，可在任务卡选择纯规则路线。若还用学习模型排序或剪枝，请标明部件并验证有无漏解。');
      }
      if (count('1.2.1',10)>1 && !on('1.2.1.11')) {
        const id = Array.from({length:10},(_,i)=>'1.2.1.'+(i+1)).find(on);
        hint(id,'多个家族可能描述同一模型，也可能是独立部件。请区分两种情形，组合模型可在 1.2.1.11 登记部件关系。');
      }
      if (on('2.1.1.6') && on('2.1.1.7')) {
        hint('2.1.1.7','请明确顺序与打乱各作用在哪一层，例如窗口内按时序、独立窗口间打乱。跨窗口延续状态时注明重置边界。');
      }
      if (on('2.1.1.10') && p.weighted) {
        hint('2.1.1.10','重采样和损失加权会共同改变预期贡献。请核对抽样概率、损失系数及归一化分母，避免重复放大同一群组。');
      }
      if (p.weighted && has('2.1.2.1.1.1')) {
        hint('2.1.2.1','损失加权的最小二乘应同时缩放矩阵行与响应，使用非负权重的平方根。变换后重新检查秩，重采样概率不能替代权重定义。');
      }
      if (on('2.1.2.7') && on('1.3.1.6')) {
        hint('2.1.2.7','请对照历史行为策略与目标策略。若不同，检查动作覆盖及离策略评估条件，勿直接把同策略 TD(0) 的价值作为目标策略表现。');
      }
      if (p.boundary && on('3.2.1.2')) {
        const group = has('3.2.1.2.1.1'), time = has('3.2.1.2.1.2');
        if (p.boundary !== 'time' && !group) hint('3.2.1.2','请补充分组留出的核查方式，列出测试组及其与全部开发组的交集。');
        if (p.boundary !== 'group' && !time) hint('3.2.1.2','请补充时间留出的核查方式，逐时点检查特征与标签可用时间。');
      }
      return list;
    }

    return {block,example,suggestions,warnings};
  };
})();
