Object.assign(window.modelNodes, {
  "3.1.1.1.1": {
    "title": "限定待分析的对象",
    "description": "本批包含哪些独立对象？怎样处理重复测量与排除项？",
    "example": "批次 B01 按样品清单排除两件损坏样品，剩余 80 件各测两次。合并重测后对 80 件样品分组。",
    "placeholder": "批次及清单位置、保留与排除规则、独立对象数和记录数",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.1.1.2.1": {
    "title": "定义新样本的来源",
    "description": "什么样的新样本仍属于预期使用条件？",
    "example": "同一仪器、同一测量方法下，后续独立制备的样品。",
    "placeholder": "制备批次、测量协议、允许的差异和独立样本的定义",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "3.1.1.3.1": {
    "title": "确定要跨越的边界",
    "description": "按什么标识整组留出？若预测未来，什么时候作预测、提前多久、当时能用哪些特征和标签？双重留出时，两项如何同时满足？",
    "example": "以分子骨架为组，将同一骨架的全部构象放在同一侧。若还要预测未来，则按每个预测时刻限制可用数据。",
    "placeholder": "按组填写组标识与开发集隔离规则。按时间填写截止日、提前量与数据可用时刻。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "3.1.1.4.1": {
    "title": "定义边界和扰动范围",
    "description": "哪个因素发生变化？按什么标准划分稀有样本、已见边界、外推区间或扰动强度？",
    "example": "训练温度最高为 350 K。固定材料体系和压力，350 K 单列为边界，350 K < T ≤ 400 K 检验温度外推。"
  },
  "3.1.1.5.1": {
    "title": "定义单次任务",
    "description": "一次调用要返回什么，怎样与参考答案对应？",
    "example": "按构型编号配对预测总能量和参考总能量。两者均用 eV，使用同一能量零点。若比较每原子能量，各自除以该构型原子数。",
    "placeholder": "输出、参考值、配对标识、单位和归一化规则",
    "refs": [
      [
        "npj Computational Materials，合金原子势能量与力预测误差的分项报告，表 2",
        "https://www.nature.com/articles/s41524-024-01321-7"
      ],
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ]
    ]
  },
  "3.1.1.6.1": {
    "title": "定义任务完成条件",
    "description": "完整流程在哪一步算成功？哪些遗漏、多余结果、重复项或超时会判为失败？",
    "example": "对 C₆H₁₄ 的无环烷烃，先统计输出中的无效项和同构重复项，再将去重后的合法骨架与五种参考骨架双向比对。所有输出均合法且没有重复、遗漏和多余项才通过。",
    "refs": [
      [
        "IUPAC Gold Book，构造异构的定义",
        "https://goldbook.iupac.org/terms/view/C01285"
      ],
      [
        "OpenStax，有机化学第 3.2 节，烷烃与烷烃异构体",
        "https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_%28OpenStax%29/03%3A_Organic_Compounds-_Alkanes_and_Their_Stereochemistry/3.02%3A_Alkanes_and_Alkane_Isomers"
      ],
      [
        "Polykovskiy 等，MOSES，分子生成的有效性与唯一性",
        "https://www.frontiersin.org/journals/pharmacology/articles/10.3389/fphar.2020.565644/full"
      ]
    ]
  },
  "3.1.1.7.1": {
    "title": "定义预警和拒答规则",
    "description": "不确定度将影响什么决定？若触发转交，阈值如何确定？如何评价保留样本和转交成本？",
    "example": "在验证集上选定区间宽度上限，单位为 eV。超过上限就转交参考计算。在独立测试集上报告转交比例、保留样本 MAE 和额外耗时。",
    "placeholder": "预警依据、确定阈值用的数据、转交动作和后续核验",
    "refs": [
      [
        "Geifman 与 El-Yaniv，SelectiveNet，拒答与风险覆盖权衡",
        "https://proceedings.mlr.press/v97/geifman19a"
      ]
    ]
  },
  "3.1.1.8.1": {
    "title": "确定使用限制",
    "description": "运行成本在哪种设备、输入和批量下受限？限制的是每次调用、平均值还是指定分位数？若有领域约束，哪些输出或轨迹必须满足它？",
    "example": "在指定型号 GPU 上，批量为 1，每个结构 128 个原子。预热后每次端到端推断均不得超过 20 ms，按实测最大值判断。",
    "refs": [
      [
        "PyTorch，基准测试中的预热、重复和加速器同步",
        "https://docs.pytorch.org/docs/stable/utils/benchmark.html"
      ]
    ]
  },
  "3.1.2.1.1": {
    "title": "选定指标与门槛",
    "description": "当前任务用什么指标验收？说明统计单位、汇总方式和达标方向。类别没有自然顺序时，不能用任意编号之间的差值衡量错误。",
    "example": "晶系分类可用准确率和各晶系召回率。原子势可分别规定每原子能量误差上限（meV/原子）和力分量误差上限（eV/Å）。",
    "placeholder": "注明统计对象、汇总和缺失处理方式。多项指标分别记录。",
    "refs": [
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ],
      [
        "npj Computational Materials，合金原子势能量与力预测误差的分项报告，表 2",
        "https://www.nature.com/articles/s41524-024-01321-7"
      ],
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ]
    ]
  },
  "3.1.2.2.1": {
    "title": "选定基线与容差",
    "description": "以绝对差、相对改善率还是不劣容差比较？差值的方向和单位是什么？基线为零时怎样处理？",
    "example": "在相同测试集上，定义改善量为基线 MAE 减去候选 MAE，要求至少改善 0.02 eV。基线 MAE 为零时只报绝对差，不计算相对降幅。",
    "refs": [
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ],
      [
        "scikit-learn，交叉验证模型比较中的相关性与方差修正",
        "https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_stats.html"
      ]
    ]
  },
  "3.1.2.3.1": {
    "title": "定义逐例和集合检查规则",
    "description": "在什么阶段检查有效性？怎样认定两个结果等价？用什么参考集核对覆盖范围？",
    "example": "按无标号碳骨架图同构识别重复。先记录原始无效项数和合法结果中重复出现的次数，之后才去重并检查参考骨架覆盖率。",
    "placeholder": "逐例要求、等价规则、过滤前后计数和参考集合",
    "refs": [
      [
        "Polykovskiy 等，MOSES，分子生成的有效性与唯一性",
        "https://www.frontiersin.org/journals/pharmacology/articles/10.3389/fphar.2020.565644/full"
      ]
    ]
  },
  "3.1.2.4.1": {
    "title": "指定分组与汇总方式",
    "description": "按什么规则分组？按样本还是按组汇总？若考核尾部，选用哪一分位数？必测组没有样本时如何处理？",
    "example": "按材料家族分别列出独立样品数和组内 MAE，每个必测组都要达标。缺少必测组时记为证据不足。另报各组绝对误差的第 95 百分位数。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.1.2.5.1": {
    "title": "定义统计判据",
    "description": "用哪个统计量和置信界限判定？若检验预测区间，区分标称覆盖率、实测覆盖比例和总体覆盖率的置信下界。",
    "example": "标称 90% 的预测区间在 100 个独立同分布的测试样本中覆盖 92 个观测。实测覆盖率为 92%，单侧 95% Wilson 下界约为 86.4%，满足预设下界不低于 85% 的要求。",
    "refs": [
      [
        "Angelopoulos 与 Bates，共形预测教程第 3 节，边际覆盖和分组覆盖",
        "https://arxiv.org/pdf/2107.07511"
      ],
      [
        "NIST 统计手册，比例的单侧置信限",
        "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm"
      ]
    ]
  },
  "3.1.2.6.1": {
    "title": "制定评分量表",
    "description": "每个分数对应什么可观察特征？如何汇总、处理缺失信息和解决评审分歧？",
    "example": "按事先给出的结构规则，分别检查原子重叠、连接异常和字段缺失。每项合格记 1 分，否则记 0 分，须得 3 分。两人独立评分，分歧交第三人逐项裁定。",
    "refs": [
      [
        "van der Lee 等，生成文本人工评价实践，评分一致性与顺序控制",
        "https://aclanthology.org/W19-8643.pdf"
      ]
    ]
  },
  "3.1.2.7.1": {
    "title": "规定判据组合方式",
    "description": "各项如何组合？若某项只在筛选后的样本上评价，怎样处理被过滤的样本、缺失标签和空集合？",
    "example": "报告总生成数和有效率，要求有效率至少为 95%，且有效结构的能量 MAE 达标。有生成但无有效结构时，有效率为零且 MAE 无定义。有效结构缺参考标签时，能量项暂缺证据。",
    "refs": [
      [
        "Polykovskiy 等，MOSES，分子生成的有效性与唯一性",
        "https://www.frontiersin.org/journals/pharmacology/articles/10.3389/fphar.2020.565644/full"
      ]
    ]
  },
  "3.2.1.1.1": {
    "title": "记录本批对象的核验结果",
    "description": "本批核验依据来自哪里？如何对齐对象，并比较可能使用不同编号的分组？",
    "example": "用样品编号对齐聚类结果与独立实验分类，列出交叉计数表并计算调整兰德指数。簇编号重新排列不应改变评价。",
    "refs": [
      [
        "scikit-learn，调整兰德指数与聚类标签置换",
        "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html"
      ]
    ]
  },
  "3.2.1.2.1": {
    "title": "记录测试集来源与划分",
    "description": "测试集怎样形成？若目标同时要求未见群组和未来时段，怎样核验两种边界？说明数据与划分版本，并记录所有可能影响模型选择的接触。",
    "example": "对照开发清单，核实测试材料家族没有用于预处理、拟合或选模。若同时要求预测未来，再核对预测时刻可用的信息。",
    "placeholder": "说明划分规则、数据版本和例外处理。双重留出时分别说明两项检查。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "3.2.1.3.1": {
    "title": "记录重复方式与波动",
    "description": "哪些步骤发生变化，哪些保持固定？不同重复之间是否共享样本或训练折？结果如何波动？",
    "example": "按整组重复划分，分别保存每次划分、初始化种子和误差。若训练或测试对象有重叠，比较模型时应考虑相关性，不能直接当作多次独立试验。",
    "refs": [
      [
        "scikit-learn，交叉验证模型比较中的相关性与方差修正",
        "https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_stats.html"
      ]
    ]
  },
  "3.2.1.4.1": {
    "title": "记录参照与比较条件",
    "description": "怎样确认候选结果、参考值和基线对应同一输入？单位、坐标系和误差汇总规则是否一致？",
    "example": "逐一核对原子顺序、坐标、晶胞和周期边界，记录参考计算设置。将力转到同一坐标系，以 eV/Å 对应比较，分别说明按分量统计还是取误差矢量的范数。",
    "refs": [
      [
        "npj Computational Materials，合金原子势能量与力预测误差的分项报告，表 2",
        "https://www.nature.com/articles/s41524-024-01321-7"
      ],
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ]
    ]
  },
  "3.2.1.5.1": {
    "title": "记录专项测试条件",
    "description": "各组或各扰动区间有多少样本和独立对象？组内表现与实测最差值分别是多少？",
    "example": "对 350 K < T ≤ 400 K 的构型，列出独立轨迹数和构型数，按温度区间报告每原子能量 MAE 与本批最大绝对误差。",
    "placeholder": "分层边界、独立样本数、误差汇总方式及最差样本标识",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ],
      [
        "Fu 等，Forces are not Enough，机器学习力场在分子模拟中的评估",
        "https://arxiv.org/abs/2210.07237"
      ]
    ]
  },
  "3.2.1.6.1": {
    "title": "记录端到端任务结果",
    "description": "按预定成功规则计算成功比例。哪些任务未完成、失败或超时？记录失败发生的步骤和原因。",
    "example": "在 20 次无环烷烃骨架枚举任务中，16 次完全正确，2 次漏列，1 次出现多余项，1 次超时。全部尝试均计入分母，成功率为 16/20。逐次另记重复、无效与其他异常。",
    "refs": [
      [
        "Polykovskiy 等，MOSES，分子生成的有效性与唯一性",
        "https://www.frontiersin.org/journals/pharmacology/articles/10.3389/fphar.2020.565644/full"
      ]
    ]
  },
  "3.2.1.7.1": {
    "title": "记录人工评审结果",
    "description": "由谁按什么流程评审？初评一致性怎样，分歧如何裁决？",
    "example": "保存两人的逐项初评，报告一致率和适合该量表的一致性统计量。将分歧项交第三人裁决，分别保存裁决理由和最终评分。",
    "placeholder": "盲法、评分表、原始分歧与一致性、裁决及最终评分记录",
    "refs": [
      [
        "van der Lee 等，生成文本人工评价实践，评分一致性与顺序控制",
        "https://aclanthology.org/W19-8643.pdf"
      ]
    ]
  },
  "3.2.1.8.1": {
    "title": "限定验证域与性质",
    "description": "验证覆盖哪个域和哪些性质？参考集或证明从何而来？以什么规则识别等价结果？",
    "example": "注明无环烷烃参考目录的出处与版本。按无标号碳骨架图同构进行双向比对，列出输出遗漏的参考骨架和额外产生的骨架。另报无效项与重复数。",
    "refs": [
      [
        "OpenStax，有机化学第 3.2 节，烷烃与烷烃异构体",
        "https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_%28OpenStax%29/03%3A_Organic_Compounds-_Alkanes_and_Their_Stereochemistry/3.02%3A_Alkanes_and_Alkane_Isomers"
      ]
    ]
  },
  "3.2.1.9.1": {
    "title": "记录基准测试条件",
    "description": "是否含输入准备、传输与后处理？如何预热、计时和同步？怎样报告波动、最差表现与失败调用？",
    "example": "按指定负载预热 10 次，再测 100 次端到端调用。在异步设备上同步计时边界，报告延迟中位数、第 95 百分位数、实测最大值、峰值内存和失败数。",
    "refs": [
      [
        "PyTorch，基准测试中的预热、重复和加速器同步",
        "https://docs.pytorch.org/docs/stable/utils/benchmark.html"
      ]
    ]
  }
});
