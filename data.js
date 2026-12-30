window.modelNodes = {
  "1": {
    "title": "设计模型",
    "description": "从使用需求和数据条件出发，定义输入、输出、模型表示和学习目标。先约定评价范围、参照基线和独立样本单位。",
    "refs": [
      [
        "Google · Framing an ML problem",
        "https://developers.google.com/machine-learning/problem-framing/ml-framing"
      ],
      [
        "Mitchell 等 · Model Cards for Model Reporting",
        "https://arxiv.org/abs/1810.03993"
      ]
    ]
  },
  "1.1": {
    "title": "定义输入与输出",
    "description": "写明模型在什么时点接收哪些对象、返回哪些结果。逐项核实输入届时能否取得，单独列出只在训练或评测时可见的标签、事后测量值等信息。",
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "1.1.1": {
    "title": "输入表示",
    "description": "一次调用需要外部条件吗？若需要，分别选择原始对象及其建模表示。例如从原子坐标构图，可同时选择点云和图，再设置周期边界。多种信息共同输入时，另选“组合输入”记录对齐方式。",
    "refs": [
      [
        "ASE · 周期邻居表与晶胞平移",
        "https://ase.gitlab.io/ase/ase/neighborlist.html#ase.neighborlist.primitive_neighbor_list"
      ],
      [
        "Keras · 多输入与多输出模型",
        "https://keras.io/guides/functional_api/"
      ],
      [
        "Keras · DCGAN 的潜变量采样示例",
        "https://keras.io/examples/generative/dcgan_overriding_train_step/"
      ]
    ]
  },
  "1.1.1.1": {
    "title": "标量、类别或特征向量",
    "description": "一条样本由一个数、一个类别，或一组各有固定含义的特征表示。",
    "example": "用温度、压力和密度三列数值描述一个样品。",
    "fields": [
      [
        "oneHotColumns",
        "独热编码的类别字段",
        "例如材料类别。未采用独热编码可留空"
      ],
      [
        "scaledColumns",
        "标准化的数值字段",
        "例如温度和压力。未标准化可留空"
      ],
      [
        "featureOrder",
        "送入模型的列顺序",
        "按字段列出拼接次序，类别展开顺序随编码器保存"
      ]
    ]
  },
  "1.1.1.2": {
    "title": "序列",
    "description": "一条样本由按顺序排列的元素组成，元素出现的位置或先后顺序有意义。",
    "example": "每分钟测一次温度，60 个读数构成一条时间序列。若还同步测量压力和密度，每个时刻可用含三个分量的向量表示。",
    "refs": [
      [
        "Keras · 时间序列滑动窗口",
        "https://keras.io/api/data_loading/timeseries/"
      ]
    ]
  },
  "1.1.1.3": {
    "title": "规则网格",
    "description": "数据排列在规则的格点上，相邻位置的关系由网格确定。",
    "example": "一张显微图像用行、列和各像素的亮度表示。"
  },
  "1.1.1.4": {
    "title": "集合或点云",
    "description": "元素次序改变仍表示同一对象。元素带空间坐标时可表示为点云。若还要按距离连边，同时选“图、树或关系数据”，在原子邻居图中设置周期边界。",
    "example": "重排团簇内的原子并同步重排元素类型和坐标。预测总能量应保持不变，预测力按逆置换恢复原子顺序后应在容差内一致。",
    "refs": [
      [
        "Qi 等 · PointNet 点云分类与分割",
        "https://arxiv.org/abs/1612.00593"
      ],
      [
        "ASE · Atoms 的晶胞轴、周期性与原子力",
        "https://ase.gitlab.io/ase/ase/atoms.html"
      ]
    ]
  },
  "1.1.1.5": {
    "title": "图、树或关系数据",
    "description": "节点表示对象，边表示对象间的关系。无向树是连通且无环的无向图。指定根后可表示层级关系。若采用有根有向树，还要约定边指向根或背离根。",
    "example": "分子图中，节点代表原子，边代表化学键。",
    "refs": [
      [
        "NetworkX · 树的连通性与无环性",
        "https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_tree.html"
      ]
    ]
  },
  "1.1.1.6": {
    "title": "函数、场或分布",
    "description": "研究对象是整条曲线、整个场或分布时，记录其定义域和表示方式，可用采样值或基函数系数编码。若只使用少数固定描述符，可选择特征向量。",
    "example": "把材料的一整条吸附等温线作为输入。",
    "refs": [
      [
        "scikit-fda · 离散函数及插值",
        "https://fda.readthedocs.io/en/stable/auto_examples/plot_interpolation.html"
      ]
    ]
  },
  "1.1.1.7": {
    "title": "组合输入",
    "description": "同时使用多种信息时，分别选择各分量的输入表示，再说明它们如何配对、预处理和融合。同一类型有多个输入时，分别命名。",
    "example": "分子图与温度、压力共同预测性质。选择图和特征向量，将图编码为一个向量，再与标准化后的温度、压力拼接。",
    "fields": [
      [
        "inputParts",
        "输入分量与来源",
        "逐行列出分量名称、数据来源及对应的表示"
      ],
      [
        "inputFusion",
        "各分量如何合并",
        "例如按构型与实验编号对齐，拼接图表示和实验条件"
      ]
    ],
    "refs": [
      [
        "Keras · 多输入与多输出模型",
        "https://keras.io/guides/functional_api/"
      ]
    ]
  },
  "1.1.1.8": {
    "title": "无外部条件",
    "description": "无条件生成时，用户不指定目标类别、属性或上下文。模型仍可使用内部噪声或随机采样。若要评估给定构型的能量和力，需提供结构输入。",
    "example": "从给定先验抽取潜变量，生成一个分子。记录采样分布、随机种子和生成设置。",
    "fields": [
      [
        "generationNoise",
        "内部随机性与复现设置",
        "记录潜变量来源、采样规则和随机种子。确定性过程可注明无随机采样"
      ],
      [
        "generatedStructure",
        "上游生成器提供的结构（若有）",
        "如将无条件生成的原子种类、坐标和晶胞交给下游原子势"
      ]
    ],
    "refs": [
      [
        "Keras · DCGAN 的潜变量采样示例",
        "https://keras.io/examples/generative/dcgan_overriding_train_step/"
      ]
    ]
  },
  "1.1.2": {
    "title": "输出表示",
    "description": "一次调用要交付哪些结果，各自用于什么决策？按用途选择输出，分别记录形状、单位和验收指标。若既返回类别概率又据此给出类别，可同时选择概率与类别。无论使用哪类模型，都要按任务说明重排、平移或旋转输入时，哪些量应保持不变、哪些量应随之变换。",
    "refs": [
      [
        "Keras · 多输入与多输出模型",
        "https://keras.io/guides/functional_api/"
      ],
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ]
    ]
  },
  "1.1.2.1": {
    "title": "类别、标签或离散选择",
    "description": "返回一个或多个离散标签，或从候选动作中做选择。无序类别的编号只标识类别，编号差没有固定意义。单标签分类可检查准确率和各类召回率。",
    "example": "预测样品所属晶系。交换晶系编号并同步改写参考与预测标签，分类准确率应保持不变。",
    "fields": [
      [
        "labelType",
        "标签关系",
        "请选择",
        [
          [
            "binary",
            "二分类"
          ],
          [
            "multiclass",
            "互斥多分类"
          ],
          [
            "multilabel",
            "多标签，可同时成立"
          ]
        ]
      ]
    ],
    "refs": [
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ],
      [
        "scikit-learn · MAE 回归损失",
        "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html"
      ]
    ]
  },
  "1.1.2.2": {
    "title": "数值或数值数组",
    "description": "逐个定义可作数值比较的预测量。注明输出对应整条样本、单个元素还是网格位置，并分别约定尺度和误差汇总方法。",
    "example": "同时预测总能量和原子力。每个构型的总能量误差除以该构型原子数后计算 MAE，力按所有原子的笛卡尔分量计算 MAE，两项分别报告。",
    "fields": [
      [
        "numericTargets",
        "各目标的形状和单位",
        "每个量单独一行，例如总能量为标量（eV），原子力为 N×3（eV/Å）"
      ],
      [
        "numericScale",
        "各目标的归一化与汇总单位",
        "例如能量误差按原子数归一化后对构型等权，力误差按所有原子分量等权"
      ],
      [
        "numericMetrics",
        "各目标的误差定义与判据",
        "例如分别记录能量 MAE（eV/原子）、力分量 MAE（eV/Å）及各自的验收上限"
      ]
    ],
    "refs": [
      [
        "ASE · Atoms 的晶胞轴、周期性与原子力",
        "https://ase.gitlab.io/ase/ase/atoms.html"
      ],
      [
        "ASE · 能量与长度单位",
        "https://ase.gitlab.io/ase/ase/units.html"
      ],
      [
        "Keras · 多输入与多输出模型",
        "https://keras.io/guides/functional_api/"
      ]
    ]
  },
  "1.1.2.3": {
    "title": "分数、排序或候选清单",
    "description": "说明需要每项分数、完整次序还是前 k 项。确定候选全集、排序方向、并列处理和 k 值。若要找全目标，可检验前 k 项召回率。若更关注靠前的位置，可考虑 NDCG@k。",
    "example": "从同一候选库返回得分最高的十种材料，统计其中包含的已知目标数占库内全部已知目标数的比例。",
    "refs": [
      [
        "scikit-learn · NDCG 的截断位置与并列得分",
        "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html"
      ],
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ]
    ]
  },
  "1.1.2.4": {
    "title": "概率分布或不确定性",
    "description": "返回结果的概率、预测分布或不确定性区间。若还交付点预测，分别检验点预测误差和不确定性表现。",
    "example": "给出明日气温的名义 90% 预测区间，再用独立时段的观测核验实际覆盖率和区间宽度。",
    "refs": [
      [
        "scikit-learn · 分位数预测区间及其实际覆盖率",
        "https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html"
      ]
    ]
  },
  "1.1.2.5": {
    "title": "学到的表示或分组",
    "description": "返回学习到的坐标、特征或分组。若还需处理未见样本，说明怎样用现有模型映射或分配新样本，并在新样本上单独验收。",
    "example": "为当前光谱生成二维坐标。若以后要投影新光谱，可保存训练集拟合的中心化参数和主成分方向，并在留出的光谱上核验投影。",
    "refs": [
      [
        "scikit-learn · 聚类方法的归纳与直推特性",
        "https://scikit-learn.org/stable/modules/clustering.html"
      ]
    ]
  },
  "1.1.2.6": {
    "title": "结构化对象",
    "description": "输出若干彼此关联的组成部分，结果内部的顺序、连接或空间关系具有意义。",
    "example": "生成一个同时包含原子和化学键的分子图。"
  },
  "1.1.2.7": {
    "title": "函数、规则或策略",
    "description": "一次调用交付可反复查询的函数、规则或策略。若只返回本次查询的数值，选择数值输出。训练后保存的模型状态另在执行学习与定型中记录。",
    "example": "给定材料特征、吸附质和温度，返回一条可在不同压力下查询的吸附等温线函数。"
  },
  "1.1.2.8": {
    "title": "复合输出",
    "description": "一次返回多种结果时，同时选择各项对应的输出类型。先逐项明确合法条件、指标和单位，再约定哪些条件必须同时满足。",
    "example": "返回候选结构、预测能量和能量预测区间。逐例核验结构合法性，在指定测试集上分别核验能量误差与区间覆盖率，最后按预定规则综合判断。",
    "fields": [
      [
        "outputParts",
        "分项输出及对应对象",
        "逐项写明字段与对象，例如每个构型对应结构、总能量和区间上下界"
      ],
      [
        "outputJointRule",
        "分项结果怎样合并判定",
        "列出逐例必查条件和样本集统计门槛，说明哪些必须同时满足"
      ]
    ],
    "refs": [
      [
        "Keras · 多输入与多输出模型",
        "https://keras.io/guides/functional_api/"
      ],
      [
        "scikit-learn · 分位数预测区间及其实际覆盖率",
        "https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html"
      ]
    ]
  },
  "1.2": {
    "title": "定义模型形式",
    "description": "确定用哪些模型或规则描述任务，再写清一次调用从输入到结果经过哪些计算。"
  },
  "1.2.1": {
    "title": "模型家族",
    "description": "哪些函数、结构或规则参与计算？可同时记录多个家族。若有多个部件，请说明各自的任务、输入输出和组合方式。",
    "refs": [
      [
        "scikit-learn · Ensemble learning",
        "https://scikit-learn.org/stable/modules/ensemble.html"
      ],
      [
        "scikit-learn · RandomForestRegressor",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html"
      ]
    ]
  },
  "1.2.1.1": {
    "title": "线性及广义线性模型",
    "description": "用特征加权和与截距构成线性预测子。广义线性模型用连接函数把响应的条件均值映射到这个预测子。",
    "example": "线性回归预测连续数值，逻辑回归预测类别概率。",
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ]
    ]
  },
  "1.2.1.2": {
    "title": "树模型",
    "description": "根据特征逐步分支，直到样本进入叶节点并得到预测。若多棵树共同预测，另记录各树结果的组合规则。",
    "example": "先按压力分支，再按温度分支，预测材料的吸附量。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ],
      [
        "scikit-learn · RandomForestRegressor",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html"
      ]
    ]
  },
  "1.2.1.3": {
    "title": "核方法",
    "description": "用核函数表示样本间的相似关系，并指定利用它学习的算法。线性核对应原特征空间中的内积，非线性核可表达更复杂的关系。",
    "example": "用高斯核做核岭回归，在开发数据上共同选择核宽度和正则化强度。",
    "fields": [
      [
        "kernelEstimator",
        "学习器与调参方案",
        "写明学习器、正则项及验证时搜索的参数范围。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Kernel ridge regression",
        "https://scikit-learn.org/stable/modules/kernel_ridge.html"
      ],
      [
        "scikit-learn · Pairwise metrics, Affinities and Kernels",
        "https://scikit-learn.org/stable/modules/metrics.html"
      ]
    ]
  },
  "1.2.1.4": {
    "title": "基于实例或原型的模型",
    "description": "保存已有样本或代表性样本，新结果由与它们的相似程度决定。",
    "example": "按光谱距离找到最接近的三个已知样品，判断未知样品的类别。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "1.2.1.5": {
    "title": "神经网络",
    "description": "把多层可学习的运算组合起来，通过数据确定各层权重。不同架构规定信息怎样传递和组合。",
    "example": "卷积神经网络从图像中学习局部形状，图神经网络在相邻节点之间传递信息。",
    "fields": [
      [
        "networkName",
        "网络名称与版本",
        "写明本次方案名称与可定位的配置版本"
      ],
      [
        "networkLayers",
        "模块、连接与预测头",
        "依次写出输入编码、交互模块、读出和预测头。注明层数、宽度与共享参数"
      ],
      [
        "networkShapes",
        "输入、隐层与输出形状",
        "以 B 表示批大小，列出各模块输入输出形状，检查拼接和广播维度"
      ],
      [
        "networkFusion",
        "激活、融合与正则化",
        "说明配比与辅助特征怎样结合，注明激活函数、归一化及丢弃比例"
      ],
      [
        "networkParameters",
        "可训练参数量与统计口径",
        "按单个网络统计，列明冻结层和共享权重。集成时另记模型个数"
      ],
      [
        "networkChecks",
        "结构验证与消融计划",
        "检查单批前向与梯度、极小样本拟合，并与同输入的基础网络及移除交互模块的版本对照"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Neural network models (supervised)",
        "https://scikit-learn.org/stable/modules/neural_networks_supervised.html"
      ],
      [
        "Batatia 等 · MACE 高阶等变消息传递原始论文",
        "https://arxiv.org/abs/2206.07697"
      ]
    ]
  },
  "1.2.1.6": {
    "title": "显式参数函数与基函数展开",
    "description": "先指定函数形式，或把多个基函数组合起来，再拟合未知参数。即使曲线随输入非线性变化，固定基函数后仍可能对系数线性。",
    "example": "用平滑连接的分段多项式拟合温度与响应之间的弯曲关系。",
    "fields": [
      [
        "parameterForm",
        "待估参数与求解方式",
        "写明哪些量已固定、对哪些未知参数线性，以及拟用的求解方法。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · SplineTransformer",
        "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html"
      ],
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ]
    ]
  },
  "1.2.1.7": {
    "title": "概率模型与潜变量模型",
    "description": "显式规定随机变量的分布与依赖关系，可按需引入不可直接观测的潜变量。概率假设可以和线性模型、神经网络等其他结构结合。",
    "example": "用高斯混合模型描述由两类未知来源产生的测量值。",
    "fields": [
      [
        "distributionParams",
        "分布参数及约束",
        "如使用高斯混合，记录成分数、协方差形式、正则化和退化处理。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ],
      [
        "scikit-learn · Gaussian mixture models",
        "https://scikit-learn.org/stable/modules/mixture.html"
      ]
    ]
  },
  "1.2.1.8": {
    "title": "子空间、因子分解或字典模型",
    "description": "用少量方向或因子表示数据，或从字典中为每条样本稀疏选取基本模式。过完备字典的模式总数可以多于原始特征数。",
    "example": "主成分分析从许多相关测量中提取少数变化方向。",
    "fields": [
      [
        "decompData",
        "实际输入矩阵与取值范围",
        "注明所用字段、变换顺序和范围。若采用 NMF，记录变换后的最小值。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Decomposing signals in components",
        "https://scikit-learn.org/stable/modules/decomposition.html"
      ]
    ]
  },
  "1.2.1.9": {
    "title": "规则、逻辑或程序模型",
    "description": "用可执行规则、逻辑表达式或程序描述计算过程。结构可以事先指定，也可以从数据中搜索。若固定公式只拟合系数，可另选显式参数函数。",
    "example": "符号回归根据测量数据寻找一个简短的数学表达式。",
    "refs": [
      [
        "PySR · Features and Options",
        "https://ai.damtp.cam.ac.uk/pysr/v1.5.9/options"
      ]
    ]
  },
  "1.2.1.10": {
    "title": "状态演化或机理模型",
    "description": "规定系统状态怎样随时间或条件变化，并从观测中确定方程的未知部分。",
    "example": "用浓度随时间的记录估计动力学方程中的速率常数。",
    "refs": [
      [
        "OpenStax Chemistry 2e · Integrated Rate Laws",
        "https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws"
      ]
    ]
  },
  "1.2.1.11": {
    "title": "集成与多部件组合",
    "description": "将多个预测器或不同原理的计算部件组合起来。请同时记录各部件的模型家族。若要表达高斯混合分布等概率结构，可选择“概率模型与潜变量模型”。",
    "example": "随机森林综合多棵决策树的预测。",
    "fields": [
      [
        "components",
        "部件与训练关系",
        "逐项记录部件名称、作用、输入输出及哪些参数固定、分开训练或联合训练。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Ensemble learning",
        "https://scikit-learn.org/stable/modules/ensemble.html"
      ],
      [
        "scikit-learn · Gaussian mixture models",
        "https://scikit-learn.org/stable/modules/mixture.html"
      ]
    ]
  },
  "1.2.2": {
    "title": "推断机制",
    "description": "一次查询或生成依次经过哪些步骤？可以选择多个机制，写清每步接收什么、输出什么，以及各步的先后关系。",
    "refs": [
      [
        "Vaswani 等 · Attention Is All You Need",
        "https://arxiv.org/html/1706.03762v7"
      ],
      [
        "Hugging Face · Generation strategies",
        "https://huggingface.co/docs/transformers/en/generation_strategies"
      ]
    ]
  },
  "1.2.2.1": {
    "title": "直接计算",
    "description": "将输入代入已确定的公式或计算网络，直接得到输出。此处只描述调用过程，参数可以预先给定，也可以来自不同训练算法。",
    "example": "把温度和压力代入拟合好的线性方程，算出吸附量。",
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ]
    ]
  },
  "1.2.2.2": {
    "title": "实例或原型匹配与汇总",
    "description": "比较查询对象与已存实例或原型的距离。分类可用近邻投票或取最近质心所属的类别，回归可汇总近邻的数值。",
    "example": "最近邻回归用邻近样本的测量值估计新样本的结果。",
    "fields": [
      [
        "neighborSelection",
        "候选与距离并列规则",
        "说明用哪些实例或原型、取几个，以及边界处等距时怎样选取。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "1.2.2.3": {
    "title": "树遍历或规则推理",
    "description": "树模型按条件逐级分支到叶节点。若采用规则表，记录命中的规则以及多条规则同时生效时的处理方式。",
    "example": "一条记录依次通过两个阈值判断，到达分类树的叶节点。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ]
    ]
  },
  "1.2.2.4": {
    "title": "条件化或边缘化",
    "description": "给定观测求条件概率。消去无须输出的变量时，对离散状态的联合概率求和，或对连续变量的联合密度积分。",
    "example": "给定传感器读数，求设备故障概率。若未知温度按连续量建模，对温度积分。若近似为若干温度区间，记录分箱边界后对区间概率求和。",
    "refs": [
      [
        "Poole 与 Mackworth · Exact Probabilistic Inference",
        "https://artint.info/3e/html/ArtInt3e.Ch9.S5.html"
      ],
      [
        "Pishro-Nik · Joint Probability Density Function",
        "https://www.probabilitycourse.com/chapter5/5_2_1_joint_pdf.php"
      ]
    ]
  },
  "1.2.2.5": {
    "title": "逐步构造或自回归生成",
    "description": "通过连续选择构造完整输出。自回归生成以已有前缀为条件预测下一步，需说明采用贪心选择、采样还是搜索。",
    "example": "文字生成器根据已有文本预测下一个词元。",
    "refs": [
      [
        "Vaswani 等 · Attention Is All You Need",
        "https://arxiv.org/html/1706.03762v7"
      ],
      [
        "Hugging Face · Generation strategies",
        "https://huggingface.co/docs/transformers/en/generation_strategies"
      ]
    ]
  },
  "1.2.2.6": {
    "title": "从模型分布采样",
    "description": "按学到的概率随机生成候选结果，多次运行可以产生不同样本。",
    "example": "用学到的分布生成一批可能的温度曲线。",
    "fields": [
      [
        "samplingProtocol",
        "采样条件与复现设置",
        "记录给定条件、抽样次数、随机种子和独立重复方式。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Gaussian mixture models",
        "https://scikit-learn.org/stable/modules/mixture.html"
      ],
      [
        "Hugging Face · Generation strategies",
        "https://huggingface.co/docs/transformers/en/generation_strategies"
      ]
    ]
  },
  "1.2.2.7": {
    "title": "迭代修正或状态演化",
    "description": "从初始状态出发，多次更新当前结果，逐渐得到所需输出。",
    "example": "扩散模型从噪声开始，多次去噪生成一幅图像。",
    "refs": [
      [
        "Ho 等 · Denoising Diffusion Probabilistic Models",
        "https://arxiv.org/abs/2006.11239"
      ]
    ]
  },
  "1.2.2.8": {
    "title": "搜索、规划或优化",
    "description": "按约束和评分比较候选答案或行动路径。说明采用精确搜索还是有限预算的近似搜索，以及允许的时间或候选数。",
    "example": "在多条候选序列中搜索模型评分较高的一条。",
    "refs": [
      [
        "Hugging Face · Generation strategies",
        "https://huggingface.co/docs/transformers/en/generation_strategies"
      ]
    ]
  },
  "1.2.2.9": {
    "title": "枚举结果",
    "description": "按确定规则遍历指定范围内所有合法对象。纯规则枚举可独立运行，无须训练。若模型参与排序或剪枝，请说明它是否可能排除合法对象。",
    "example": "指定碳数与成键规则，枚举全部无环烷烃碳骨架并按图同构去重。若另用模型排序，保留完整候选集以便核查。",
    "fields": [
      [
        "enumerationRole",
        "规则与模型的分工",
        "记录是否仅按规则枚举。若剪枝，请说明为何不会丢失应保留的对象。"
      ]
    ],
    "refs": [
      [
        "Wolfram MathWorld · Alkane Graph",
        "https://mathworld.wolfram.com/AlkaneGraph.html"
      ]
    ]
  },
  "1.2.2.10": {
    "title": "组合多个预测",
    "description": "把不同部件的输出做平均、投票、加权，或根据输入选择相应部件。",
    "example": "随机森林可以把多棵树给出的回归值取平均。",
    "fields": [
      [
        "predictionAlignment",
        "聚合前的对齐检查",
        "核对对象标识、目标定义及单位。分类核对标签顺序，能量核对参考零点和归一化。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · Ensemble learning",
        "https://scikit-learn.org/stable/modules/ensemble.html"
      ],
      [
        "scikit-learn · RandomForestRegressor",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html"
      ]
    ]
  },
  "1.3": {
    "title": "定义学习依据",
    "description": "确定模型从哪些信息学习、训练时优化什么或保留哪些实例。模型能在哪些条件下使用，另由验收证据判断。"
  },
  "1.3.1": {
    "title": "学习信号",
    "description": "数据里有哪些可用信息？分别考虑标签来源、覆盖范围和样本间关系。同一条信号可有多个属性，例如用无标注样本自行构造配对。",
    "refs": [
      [
        "Chen 等，SimCLR 对比式自监督学习，ICML 2020",
        "https://proceedings.mlr.press/v119/chen20j.html"
      ],
      [
        "Zhou，A brief introduction to weakly supervised learning，2018",
        "https://academic.oup.com/nsr/article-pdf/5/1/44/24164438/nwx106.pdf#page=1"
      ]
    ]
  },
  "1.3.1.1": {
    "title": "目标值或标签",
    "description": "一条样本或其中的对象有明确的参考值或标签，可用来衡量预测与参考之间的差异。",
    "example": "每个晶体结构都配有一次参考计算得到的总能量。",
    "refs": [
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ]
    ]
  },
  "1.3.1.2": {
    "title": "未标注观测",
    "description": "对没有外部标签的观测，可直接利用频数、共现或几何关系探索数据结构。若从观测中构造预测目标，可同时记录自监督信号。",
    "example": "从一批没有类别标记的光谱中发现相近的样品组。",
    "refs": [
      [
        "scikit-learn · 聚类方法的归纳与直推特性",
        "https://scikit-learn.org/stable/modules/clustering.html"
      ],
      [
        "Devlin 等，BERT 掩码语言建模，§3.1",
        "https://arxiv.org/pdf/1810.04805"
      ]
    ]
  },
  "1.3.1.3": {
    "title": "自监督信号",
    "description": "从样本自身构造目标，例如预测被遮住的内容，或学习匹配同一样本的两种变换。",
    "example": "遮住句中的一个词，让模型根据上下文恢复它。",
    "refs": [
      [
        "Devlin 等，BERT 掩码语言建模，§3.1",
        "https://arxiv.org/pdf/1810.04805"
      ],
      [
        "Chen 等，SimCLR 对比式自监督学习，ICML 2020",
        "https://proceedings.mlr.press/v119/chen20j.html"
      ]
    ]
  },
  "1.3.1.4": {
    "title": "关系或偏好",
    "description": "样本间的匹配、相似程度、有向关系或偏好可引导学习。注明顺序表示时间先后、优劣还是其他关系。",
    "example": "对同一任务的两个候选结构，专家依据同一评分标准标出优先选择的一项，或记录两者并列。",
    "refs": [
      [
        "Burges 等，Learning to Rank using Gradient Descent，ICML 2005",
        "https://www.microsoft.com/en-us/research/wp-content/uploads/2005/08/icml_ranking.pdf"
      ]
    ]
  },
  "1.3.1.5": {
    "title": "弱标注、部分标注或软目标",
    "description": "分别记录标注覆盖、粒度、可能的错误和目标表示。教师模型给出的概率属于软目标，其可信程度需要另行核验。",
    "example": "一幅图可能只标了部分区域，也可能只有整图类别。另一种做法是保存教师模型给出的类别概率，并另记抽样复核结果。",
    "fields": [
      [
        "coverage",
        "标注范围和粒度",
        "哪些样本、对象或像素有标注？标签细到哪一级？"
      ],
      [
        "encoding",
        "目标表示",
        "记录类别编号、概率分布或其他表示及含义。"
      ],
      [
        "reliability",
        "标签来源与可靠性",
        "说明标注者或教师模型、疑似错误及复核依据。"
      ]
    ],
    "refs": [
      [
        "Zhou，A brief introduction to weakly supervised learning，2018",
        "https://academic.oup.com/nsr/article-pdf/5/1/44/24164438/nwx106.pdf#page=1"
      ],
      [
        "Hinton 等，Distilling the Knowledge in a Neural Network，§2",
        "https://arxiv.org/pdf/1503.02531"
      ]
    ]
  },
  "1.3.1.6": {
    "title": "行为与结果记录",
    "description": "状态和动作可供模仿学习，后续观测可用于拟合状态变化。评估或改进策略时，说明如何从记录或外部目标得到奖励。",
    "example": "温度、调节动作和下一次温度可用于学习设备响应。若评价节能策略，还需记录能耗或说明如何估计能耗。",
    "refs": [
      [
        "OpenAI Spinning Up，回报、轨迹和策略",
        "https://spinningup.openai.com/en/latest/spinningup/rl_intro.html"
      ],
      [
        "Levine 等，Offline Reinforcement Learning，§2.4 分布偏移",
        "https://arxiv.org/pdf/2005.01643"
      ]
    ]
  },
  "1.3.1.7": {
    "title": "组合多种学习信号",
    "description": "逐项写出信号、来源、适用样本、训练阶段和学习目标。同一信号的多个属性只登记一次。更多信号可在对齐说明中补充。",
    "example": "用全部训练光谱做遮挡重建，再用有人工标签的训练光谱学习分类。",
    "fields": [
      [
        "signalA",
        "第一项信号及用途",
        "记录来源、适用样本、训练阶段和对应目标。"
      ],
      [
        "signalB",
        "第二项信号及用途",
        "同样写明来源、样本、阶段和目标，注明与第一项的联系。"
      ]
    ],
    "refs": [
      [
        "Zhou，A brief introduction to weakly supervised learning，2018",
        "https://academic.oup.com/nsr/article-pdf/5/1/44/24164438/nwx106.pdf#page=1"
      ],
      [
        "Chen 等，SimCLR 对比式自监督学习，ICML 2020",
        "https://proceedings.mlr.press/v119/chen20j.html"
      ]
    ]
  },
  "1.3.2": {
    "title": "学习准则",
    "description": "先说明主任务的学习目标，或实例查询需要保留的信息。再列出辅助目标、约束和组合方式。使用多项目标时逐项写清要优化的量。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ],
      [
        "Achiam 等，Constrained Policy Optimization，ICML 2017",
        "https://proceedings.mlr.press/v70/achiam17a.html"
      ]
    ]
  },
  "1.3.2.1": {
    "title": "拟合目标或判别边界",
    "description": "让数值预测接近参考值，或学出能区分不同类别的规则。按所用模型说明损失函数或划分准则。",
    "example": "最小二乘回归让预测残差的平方和尽可能小。",
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ],
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ]
    ]
  },
  "1.3.2.2": {
    "title": "拟合概率分布",
    "description": "让模型给出的概率规律与观测数据相符，条件分布还要考虑输入条件。",
    "example": "估计各月份的气温分布时，先划定互不重叠且覆盖取值范围的温度区间。每月各区间频数分别除以历年该月的有效记录数。",
    "refs": [
      [
        "Goodfellow 等，Deep Learning，第 5 章，最大似然估计",
        "https://www.deeplearningbook.org/contents/ml.html"
      ]
    ]
  },
  "1.3.2.3": {
    "title": "重建与去噪",
    "description": "从压缩、遮挡或受噪声干扰的输入中恢复原本的信息。",
    "example": "向测得的光谱人工加噪，训练模型恢复加噪前的光谱。若要判断能否去除真实仪器噪声，另用实际噪声条件下的独立数据检验。",
    "refs": [
      [
        "Vincent 等，Stacked Denoising Autoencoders，JMLR 2010",
        "https://www.jmlr.org/papers/v11/vincent10a.html"
      ]
    ]
  },
  "1.3.2.4": {
    "title": "保持关系、排序或对称性",
    "description": "按输出分别规定需保持的相似关系、偏好顺序或对称性。对称性要求可包括变换后数值不变，或输出随输入按已知方式变换。",
    "example": "将原子坐标和晶胞同时旋转时，若没有固定的外部方向，标量势能应不变，各原子力矢量应随之旋转。",
    "refs": [
      [
        "Burges 等，Learning to Rank using Gradient Descent，ICML 2005",
        "https://www.microsoft.com/en-us/research/wp-content/uploads/2005/08/icml_ranking.pdf"
      ],
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ]
    ]
  },
  "1.3.2.5": {
    "title": "发现潜在结构",
    "description": "提取能解释样本差异的组别、低维方向或少量基本成分。",
    "example": "按光谱变化把样品分组。要判断所得簇是否对应物理类别，还需独立的实验或领域证据。",
    "refs": [
      [
        "scikit-learn · 聚类方法的归纳与直推特性",
        "https://scikit-learn.org/stable/modules/clustering.html"
      ],
      [
        "scikit-learn · PCA",
        "https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html"
      ]
    ]
  },
  "1.3.2.6": {
    "title": "保留实例以供查询",
    "description": "实例学习可以没有显式优化目标。说明保存哪些实例及标签，采用何种距离或相似度检索，如何汇总查询结果。",
    "example": "最近邻分类器保留训练样本及其类别，供新样本匹配。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "1.3.2.7": {
    "title": "提高效用或累计回报",
    "description": "先区分模仿历史行动、评估给定策略和改进策略。若要提高预期回报，应核实历史记录对新策略所需状态和动作的覆盖。",
    "example": "用历史记录学习节能策略。若新策略频繁选择日志中罕见的动作，标明证据不足的范围，另用经过验证的仿真环境或独立试验评价。",
    "fields": [
      [
        "policyGoal",
        "待评估或改进的策略",
        "说明比较基线、决策任务和预期收益。"
      ],
      [
        "policyEvidence",
        "策略评价依据",
        "写明状态与动作的覆盖情况、未覆盖范围和独立评价方法。"
      ]
    ],
    "refs": [
      [
        "Levine 等，Offline Reinforcement Learning，§2.4 分布偏移",
        "https://arxiv.org/pdf/2005.01643"
      ],
      [
        "OpenAI Spinning Up，回报、轨迹和策略",
        "https://spinningup.openai.com/en/latest/spinningup/rl_intro.html"
      ]
    ]
  },
  "1.3.2.8": {
    "title": "纳入先验或领域约束",
    "description": "说明先验或约束在哪些条件下适用，哪些要求必须满足，哪些偏差进入损失。只加惩罚项通常不能保证严格满足约束。",
    "example": "拟合孤立系统的运动轨迹时，在损失中惩罚总能量漂移。另行规定允许的漂移范围，并对独立轨迹检查。"
  },
  "1.3.2.9": {
    "title": "联合或分级优化多项目标",
    "description": "列出至少两个具体目标，说明如何加权、分阶段处理或安排优先次序。不同目标可以采用同一种损失函数。",
    "example": "原子势的能量与力都可以用平方误差训练，两项的单位、归一化和权重分别规定。",
    "fields": [
      [
        "objectiveA",
        "目标一",
        "写明要预测或约束的量及对应准则。"
      ],
      [
        "objectiveB",
        "目标二",
        "写明另一项具体目标及对应准则。"
      ],
      [
        "combination",
        "目标组合规则",
        "填写权重、优先次序或阶段安排，更多目标可一并列入。"
      ]
    ],
    "refs": [
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ]
    ]
  },
  "2": {
    "title": "训练模型",
    "description": "按预定的独立样本单位划分数据，记录数据版本与可复现配置。预处理和选模只使用允许的开发数据，区分训练计划、实际结果和最终产物。",
    "refs": [
      [
        "scikit-learn · 数据泄漏与预处理",
        "https://scikit-learn.org/stable/common_pitfalls.html#data-leakage"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "MLflow · 实验、检查点和评估记录",
        "https://mlflow.org/docs/latest/ml/tracking/"
      ]
    ]
  },
  "2.1": {
    "title": "确定训练方案",
    "description": "拟合前先界定预期使用范围，确定独立留出的对象、数据划分和评价指标，再安排各阶段的训练数据与求解算法。选模前约定比较规则，最终检验时核对实际执行记录。",
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.1": {
    "title": "数据使用方式",
    "description": "哪些记录用于训练、验证和最终检验？怎样组织学习单位、取样和加权？若按批更新，记录每次更新的样本数。一次求解或一次建索引可不选更新批量，分块读取可在备注中记录。",
    "refs": [
      [
        "SciPy · QR 分解及列主元置换",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.qr.html"
      ],
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "2.1.1.1": {
    "title": "使用全部候选训练样本",
    "description": "先固定数据版本与质量标准，划出验证和测试部分。将候选训练名单上的全部记录用于本阶段拟合。",
    "example": "候选训练集 v1 含 800 条合格记录，全部参与本次拟合。",
    "fields": [
      [
        "trainRoster",
        "候选训练集与版本",
        "如 train-v1，800 条，附记录标识列表"
      ],
      [
        "splitUnit",
        "划分单位与分组键",
        "如按母体结构 ID 分组，相关构型不跨组"
      ],
      [
        "validationRoster",
        "验证集与用途",
        "如 val-v1，100 条，用于早停和选模"
      ],
      [
        "testRoster",
        "最终测试集与用途",
        "如 test-v1，100 条，仅用于最终评价"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "2.1.1.2": {
    "title": "使用候选训练样本的子集",
    "description": "从固定版本的候选训练名单中按预定条件筛出一部分样本参与拟合。分别说明筛选范围和预期使用范围。",
    "example": "候选训练集包含四个材料家族，本次只用其中一个家族拟合，另行测试向其他家族推广的能力。",
    "fields": [
      [
        "trainRoster",
        "候选训练集与版本",
        "如 train-v1，四个材料家族共 800 条"
      ],
      [
        "subsetRoster",
        "实际拟合子集",
        "如 train-v1-A，材料家族 A，共 260 条"
      ],
      [
        "splitUnit",
        "划分单位与分组键",
        "如母体结构 ID，先分组再筛训练子集"
      ],
      [
        "validationRoster",
        "验证集与用途",
        "注明用于选模或早停的独立记录或内折"
      ],
      [
        "testRoster",
        "最终测试集与用途",
        "列出最终留出对象或外折，注明是否跨家族"
      ],
      [
        "targetScope",
        "计划推广范围",
        "如家族 A 的新结构，或独立留出的其他家族"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.1.3": {
    "title": "全批量训练",
    "description": "每次参数更新使用本阶段实际纳入拟合的全部样本。可先筛选子集，也可分块计算后统一更新。",
    "example": "先从 800 条记录中选出 600 条，每次用这 600 条的总体梯度更新一次。",
    "refs": [
      [
        "动手学深度学习 · 随机与小批量梯度下降",
        "https://d2l.ai/chapter_optimization/sgd.html"
      ],
      [
        "PyTorch 混合精度指南 · 梯度累积与有效批量",
        "https://docs.pytorch.org/docs/2.9/notes/amp_examples.html"
      ]
    ]
  },
  "2.1.1.4": {
    "title": "小批量训练",
    "description": "每次用一部分训练样本计算更新。若梯度跨多个微批次累积，每次参数更新的有效批量包括所有参与累积的样本。",
    "example": "单设备每批取 32 条光谱，计算批内平均损失及其梯度，再更新模型参数。",
    "fields": [
      [
        "microBatch",
        "每设备微批量",
        "如每设备 8 条样本"
      ],
      [
        "accumSteps",
        "梯度累积步数",
        "如每处理 2 个微批次更新一次"
      ],
      [
        "syncWorkers",
        "同步设备数",
        "如 2 台设备，每台处理不同数据"
      ],
      [
        "tailBatch",
        "末批处理",
        "如保留不足批，按实际样本数归一化"
      ]
    ],
    "refs": [
      [
        "动手学深度学习 · 随机与小批量梯度下降",
        "https://d2l.ai/chapter_optimization/sgd.html"
      ]
    ]
  },
  "2.1.1.5": {
    "title": "逐样本更新",
    "description": "每使用一个学习单位就更新一次模型状态。既可以依次遍历已存记录，也可以在新观测到达时在线更新。",
    "example": "读取一条新记录后立即更新均值估计。",
    "refs": [
      [
        "River · 渐进式验证与标签延迟",
        "https://riverml.xyz/latest/api/evaluate/progressive-val-score/"
      ],
      [
        "动手学深度学习 · 随机与小批量梯度下降",
        "https://d2l.ai/chapter_optimization/sgd.html"
      ]
    ]
  },
  "2.1.1.6": {
    "title": "按原序或时序使用",
    "description": "在指定层级保持记录顺序，例如单条序列内部按时间排序。各窗口独立处理时，训练窗口之间仍可打乱。",
    "example": "窗口内按采样时间排列。若跨窗口传递隐状态，同一轨迹的窗口按时间衔接，切换轨迹时重置状态。",
    "fields": [
      [
        "sequenceLevel",
        "保持顺序的层级",
        "如同一轨迹的窗口内及相邻窗口间"
      ],
      [
        "stateReset",
        "状态重置边界",
        "如切换设备、轨迹中断或进入新的数据划分时"
      ]
    ],
    "refs": [
      [
        "PyTorch 数据载入、抽样与批处理",
        "https://docs.pytorch.org/docs/2.9/data.html"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.1.7": {
    "title": "打乱或随机抽样",
    "description": "只对训练部分安排随机顺序。随机排列保留完整名单，按概率抽取则可能改变各样本的出现次数。",
    "example": "保持每个输入窗口内部的时序，每轮只打乱相互独立的训练窗口。",
    "fields": [
      [
        "shuffleUnit",
        "随机化单位",
        "如样本、独立窗口或整条轨迹"
      ],
      [
        "shuffleRule",
        "随机化方式及随机种子",
        "如每轮不放回地全排列，固定初始种子并保存生成器状态"
      ]
    ],
    "refs": [
      [
        "PyTorch 数据载入、抽样与批处理",
        "https://docs.pytorch.org/docs/2.9/data.html"
      ]
    ]
  },
  "2.1.1.8": {
    "title": "分阶段安排样本",
    "description": "按预定阶段调整训练样本范围、来源比例或处理顺序。明确切换条件以及是否沿用模型与优化器状态。",
    "example": "先拟合低噪声记录，再加入其余训练样本。后一阶段沿用前一阶段的权重，重置优化器状态。",
    "fields": [
      [
        "stageData",
        "各阶段数据与比例",
        "按阶段列出名单、来源比例及取样顺序"
      ],
      [
        "stageChange",
        "切换条件",
        "如第 6 轮开始，或达到预设验证阈值时"
      ],
      [
        "stageCarry",
        "状态衔接",
        "写明权重、优化器、学习率计划的保留或重置方式"
      ]
    ]
  },
  "2.1.1.9": {
    "title": "设置损失权重",
    "description": "指定损失按什么单位汇总、每个单位等权还是加权，以及如何归一化。抽到样本的频次另行设置。",
    "example": "训练时可提高稀有类的抽取概率，每次抽中后的损失仍取等权。也可保持抽样不变，单独调整每条损失的系数。",
    "fields": [
      [
        "weightMode",
        "损失权重模式",
        "请选择",
        [
          [
            "equal",
            "各单位等权"
          ],
          [
            "weighted",
            "各单位加权"
          ]
        ]
      ],
      [
        "lossUnit",
        "计权单位",
        "如每个构型、每个原子或每个力分量"
      ],
      [
        "lossWeights",
        "各单位损失系数",
        "如全部为 1，或普通类 1、稀有类 3"
      ],
      [
        "weightDenominator",
        "归一化分母",
        "如样本总数或当前批次的权重总和"
      ]
    ],
    "refs": [
      [
        "PyTorch 数据载入、抽样与批处理",
        "https://docs.pytorch.org/docs/2.9/data.html"
      ],
      [
        "PyTorch · CrossEntropyLoss 类别权重与归一化",
        "https://docs.pytorch.org/docs/2.9/generated/torch.nn.CrossEntropyLoss.html"
      ]
    ]
  },
  "2.1.1.10": {
    "title": "非均匀抽样或重采样",
    "description": "通过抽取概率、重复抽取或分组配额改变训练中样本出现的频次。若同时对损失加权，核对两种设置叠加后的贡献。",
    "example": "稀有类只占训练集的 10%。有放回地先等概率选类别，再在类内均匀抽样，使二分类中两类期望各占一半。",
    "fields": [
      [
        "sampler",
        "抽样方案",
        "如先选类别再选样本，或按组分配固定配额"
      ],
      [
        "replacement",
        "是否放回",
        "明确在哪一层放回，是否允许同一样本重复出现"
      ],
      [
        "drawCount",
        "每轮抽取量",
        "如 800 次，另核对实际覆盖的唯一标识数"
      ],
      [
        "samplingShares",
        "抽取概率或配额",
        "如两类各以 0.5 的概率被选中，类内均匀抽取"
      ]
    ],
    "refs": [
      [
        "PyTorch 数据载入、抽样与批处理",
        "https://docs.pytorch.org/docs/2.9/data.html"
      ],
      [
        "PyTorch · CrossEntropyLoss 类别权重与归一化",
        "https://docs.pytorch.org/docs/2.9/generated/torch.nn.CrossEntropyLoss.html"
      ],
      [
        "statsmodels · 加权最小二乘 WLS",
        "https://www.statsmodels.org/stable/generated/statsmodels.regression.linear_model.WLS.html"
      ]
    ]
  },
  "2.1.1.11": {
    "title": "单个样本",
    "description": "以一条记录或一个对象构成一个学习单位。同一对象产生的多个样本可能相关，划分数据时需明确哪些样本应归入同一组。",
    "example": "每个构型及其能量构成一个样本。检验未见分子时，同一分子的多个构型归在同一组。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.1.12": {
    "title": "组合学习单位",
    "description": "将相关对象或相邻观测组合成学习单位。时序任务要写清采样间隔、回看长度、预测提前量和窗口重叠规则。",
    "example": "每小时读数一次，以上一段连续 24 个整点读数预测下一个整点的温度。窗口每次前移一小时，相邻窗口共享 23 个输入。",
    "fields": [
      [
        "joinKey",
        "配对或成窗依据",
        "如同一设备、同一连续采样段内按时间成窗"
      ],
      [
        "overlapRule",
        "重叠和隔离规则",
        "注明允许共享的历史、禁止跨越的分组及时间间隔"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.1.13": {
    "title": "特征加工与样本构造",
    "description": "按训练方案提取特征或构造输入和目标。与输入编码共用同一套变换，保存各步骤的参数和执行顺序。",
    "example": "用训练集的均值和标准差对各列特征做标准化。",
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "2.1.1.14": {
    "title": "联合使用多组数据",
    "description": "在同一训练方案中协调多组数据。分别记录来源、学习任务及可用标签，以统一标识核查不同来源之间的重复和与留出集的重叠。",
    "example": "同一来源中的有标签图像参与监督学习，无标签图像参与一致性训练。两组都按对象标识与留出集核对。",
    "fields": [
      [
        "sources",
        "来源及版本",
        "如实验批次、模拟方法与数据版本"
      ],
      [
        "tasks",
        "来源对应的任务",
        "如主任务预测能量，辅助任务预测原子力"
      ],
      [
        "labelMask",
        "可用标签与掩码",
        "如按构型标记是否有力，缺失项不计入相应损失"
      ],
      [
        "dedupKey",
        "跨来源重叠核查",
        "按对象标识比对各来源、训练与留出名单"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.2": {
    "title": "确定学习与求解方法",
    "description": "每个阶段需要确定哪些参数、结构、实例或分布？分别说明学习对象、具体算法及是否会产生可供验证比较的连续候选状态。多种方法并用时写清部件与顺序。",
    "refs": [
      [
        "Kevin Davis Ross · Beta–二项共轭模型",
        "https://bookdown.org/kevin_davisross/stat415-handouts/beta-binomial.html"
      ],
      [
        "加州大学伯克利分校 CS 188 · 时序差分与策略评价",
        "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html"
      ],
      [
        "斯坦福大学 CS 229 · EM 算法与似然的单调性",
        "https://cs229.stanford.edu/notes2020spring/cs229-notes8.pdf"
      ]
    ]
  },
  "2.1.2.1": {
    "title": "直接求解",
    "description": "将拟合或特征提取写成可直接求解的数学问题。一次求解中的数值步骤通常不产生可供验证早停的模型序列。若另有外层迭代，单列其候选比较规则。",
    "example": "用 QR 分解求解普通线性最小二乘问题。",
    "fields": [
      [
        "directStage",
        "求解对象及所处阶段",
        "如固定特征后一次求出回归系数，或作为外层迭代的一个子步骤"
      ]
    ],
    "refs": [
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.2.2": {
    "title": "迭代数值优化",
    "description": "从初始状态出发，反复更新未知量以优化目标。随机批次下损失可有短期波动，应结合总体趋势和预定停止条件判断。",
    "example": "对回归系数做梯度更新，按预定间隔记录训练损失，并在需要时比较验证误差。",
    "fields": [
      [
        "optimizerStage",
        "优化阶段与参数范围",
        "如第二阶段只更新预测头，保留其余权重"
      ],
      [
        "initialState",
        "初始化与随机性",
        "初值来源、随机种子、需恢复的优化器状态"
      ],
      [
        "optimizerSettings",
        "优化器设置",
        "注明算法、实现版本、动量或矩参数、数值稳定项和权重衰减"
      ],
      [
        "seedPlan",
        "重复训练与选模规则",
        "固定训练、验证、测试划分，预先记录种子列表、验证指标、早停条件及汇总方式"
      ],
      [
        "optimizationChecks",
        "更新与数据隔离检查",
        "说明梯度与参数更新如何核对，哪些数据用于拟合变换、选模和最终评价"
      ]
    ],
    "refs": [
      [
        "动手学深度学习 · 随机与小批量梯度下降",
        "https://d2l.ai/chapter_optimization/sgd.html"
      ]
    ]
  },
  "2.1.2.3": {
    "title": "离散结构构造或搜索",
    "description": "逐步添加、合并或替换离散部件，寻找符合学习准则的结构。",
    "example": "训练决策树时，在当前节点选取最能改善既定准则的合法特征与切分点。逐节点贪心选择不保证整棵树全局最优。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ]
    ]
  },
  "2.1.2.4": {
    "title": "保留实例、选择或估计原型",
    "description": "保存可直接检索的训练实例，选出代表样本，或由多个样本估计代表向量。若需要迭代学习原型，另列更新算法。",
    "example": "近邻分类可保留训练向量及其类别标签，最近质心分类可保存各类训练向量的均值。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "2.1.2.5": {
    "title": "统计汇总或递推估计",
    "description": "通过计数、求和等统计量估计模型，也可以逐步更新已有估计。",
    "example": "估计从 i 到 j 的转移概率，用 i→j 的次数除以从 i 出发的全部转移次数。涉及动作时在相同起点与动作下统计，分母须大于零。",
    "refs": [
      [
        "加州大学伯克利分校 CS 188 · 按转移计数估计条件概率",
        "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mbl.html"
      ]
    ]
  },
  "2.1.2.6": {
    "title": "贝叶斯后验推断",
    "description": "给定先验与观测似然，确定未知量的后验分布。可解析计算，也可用近似推断，记录最终保留的后验表示。",
    "example": "为反应速率常数给出先验，用测量误差模型构造似然，结合观测数据得到后验。",
    "fields": [
      [
        "prior",
        "先验与参数化",
        "如成功概率 p 服从 Beta(1,1)"
      ],
      [
        "likelihood",
        "似然与条件独立假设",
        "如给定同一 p 后各次试验独立"
      ],
      [
        "posteriorForm",
        "保留的后验表示",
        "如分布参数、相关样本及权重或近似分布"
      ]
    ],
    "refs": [
      [
        "Kevin Davis Ross · Beta–二项共轭模型",
        "https://bookdown.org/kevin_davisross/stat415-handouts/beta-binomial.html"
      ]
    ]
  },
  "2.1.2.7": {
    "title": "价值估计或策略改进",
    "description": "先区分评价给定策略与改进行动规则。记录生成样本的行为策略和要评价或改进的目标策略。二者不同时，先检查状态动作覆盖，再选择适用的离策略方法。",
    "example": "用待评价策略自身产生的状态转移和奖励记录，按同策略时序差分估计状态价值。",
    "fields": [
      [
        "behaviorPolicy",
        "行为策略",
        "记录产生轨迹的策略、版本和探索方式"
      ],
      [
        "targetPolicy",
        "目标策略",
        "注明待评价或改进的策略及其与行为策略的关系"
      ],
      [
        "coverage",
        "采样覆盖与处理",
        "目标策略可能选择的状态动作是否有数据支持？"
      ],
      [
        "returnParams",
        "回报定义与边界",
        "奖励定义、折扣因子、真正终止和外部截断的判据"
      ]
    ],
    "refs": [
      [
        "加州大学伯克利分校 CS 188 · 时序差分与策略评价",
        "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html"
      ]
    ]
  },
  "2.1.2.8": {
    "title": "组合多个求解步骤",
    "description": "在同一训练过程中组合多个求解步骤，明确每步估计的对象、交接量和迭代顺序。多个独立模型在推断时合并输出属于预测组合。",
    "example": "高斯混合模型的 EM 算法交替计算分量责任度和更新混合参数。",
    "fields": [
      [
        "stepOrder",
        "步骤与交接顺序",
        "如给定初值后，责任度计算与参数更新交替执行"
      ],
      [
        "outerStop",
        "外层停止条件",
        "注明每轮候选状态、停止指标与迭代上限"
      ]
    ],
    "refs": [
      [
        "斯坦福大学 CS 229 · EM 算法与似然的单调性",
        "https://cs229.stanford.edu/notes2020spring/cs229-notes8.pdf"
      ]
    ]
  },
  "2.2": {
    "title": "预设规则并记录训练结果",
    "description": "训练前约定何时停止、如何选模型。运行后记录实际产物、停止原因和送验版本。更换数据、模型或训练方案后，须复核旧结果和验收证据。",
    "refs": [
      [
        "scikit-learn｜模型持久化与复现实验所需资料",
        "https://scikit-learn.org/stable/model_persistence.html"
      ]
    ]
  },
  "2.2.1": {
    "title": "记录实际训练结果",
    "description": "本次运行实际得到哪些可用的模型状态？可同时登记多个组成部分。尚未运行或尚未登记时可留空。运行后确认没有可用状态时再选失败。验收已有模型时须指明来源和版本。"
  },
  "2.2.1.1": {
    "title": "参数或系数",
    "description": "记录本次拟合得到的数值，如系数、权重或概率表，并注明对应的特征或模型部件。需要同时保存结构时可一并选择。",
    "example": "线性回归得到各项特征的系数和截距。",
    "refs": [
      [
        "scikit-learn · LinearRegression",
        "https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html"
      ]
    ]
  },
  "2.2.1.2": {
    "title": "结构、规则或程序",
    "description": "得到一套可执行的结构、分支条件或表达式，结构本身也是学习结果。",
    "example": "训练结束后，得到包含分支阈值和叶节点的决策树。",
    "refs": [
      [
        "scikit-learn｜决策树的分裂规则与叶节点",
        "https://scikit-learn.org/stable/auto_examples/tree/plot_unveil_tree_structure.html"
      ]
    ]
  },
  "2.2.1.3": {
    "title": "实例、支持向量或原型",
    "description": "推断时仍需读取训练实例、支持向量或代表性原型。若还需拟合系数，请同时选择“参数或系数”。仅保存线性决策系数时可只选参数。",
    "example": "二分类核支持向量机保留支持向量、带符号的对偶系数、截距、核函数及其参数，并记录类别顺序。",
    "refs": [
      [
        "scikit-learn｜支持向量机的决策函数与支持向量",
        "https://scikit-learn.org/stable/modules/svm.html"
      ]
    ]
  },
  "2.2.1.4": {
    "title": "基底、嵌入或分组",
    "description": "记录学习得到的方向、坐标、特征表示或簇归属。只有当前样本的坐标或簇标签时，不能据此推定已能处理新对象。",
    "example": "主成分分析保留投影所需的主轴和预处理参数。若只保存了已知样品的二维投影，则只能直接查阅这些样品的结果。",
    "fields": [
      [
        "newMapping",
        "新对象的映射或分配规则",
        "列出变换、质心或分配规则。若仅描述当前对象，写明适用范围。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · PCA",
        "https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html"
      ]
    ]
  },
  "2.2.1.5": {
    "title": "后验分布或其近似",
    "description": "可用解析分布、近似分布、样本或加权粒子表示后验。多链马尔可夫链蒙特卡洛（MCMC）抽样时，还应检查链间一致性、有效样本量和目标估计的蒙特卡洛误差。",
    "example": "保存各条链去除预热阶段后的抽样结果，按关键参数报告 R̂ 和有效样本量，给出后验均值的蒙特卡洛标准误。解析后验不需要这些抽样诊断。",
    "refs": [
      [
        "Stan Reference Manual｜后验分析、R̂ 与有效样本量",
        "https://mc-stan.org/docs/reference-manual/analysis.html"
      ]
    ]
  },
  "2.2.1.6": {
    "title": "价值函数或策略",
    "description": "状态价值 V(s) 评估按给定策略从状态出发的预期回报，动作价值 Q(s,a) 评估先采取某动作后的预期回报，策略规定选择动作的规则或概率。请注明回报定义和后续策略。",
    "example": "若估计的是 Q(s,a)，可约定在允许的动作中选估计值最大的一个，并预先规定并列时的选择规则。只有 V(s) 时，还需要其他信息来比较动作。",
    "refs": [
      [
        "OpenAI Spinning Up，回报、轨迹和策略",
        "https://spinningup.openai.com/en/latest/spinningup/rl_intro.html"
      ]
    ]
  },
  "2.2.1.7": {
    "title": "同一模型的多个部件",
    "description": "记录构成同一个预测器的多个部件及其连接方式。若还要把多次独立训练的结果组合成最终模型，可另选“组合多个状态”。",
    "example": "梯度提升回归保存初始预测器、各轮拟合的树及学习率。在初始预测上依次加上各轮树输出乘以学习率的结果。",
    "refs": [
      [
        "scikit-learn｜梯度提升回归的初值与学习率",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html"
      ]
    ]
  },
  "2.2.1.8": {
    "title": "未得到有效状态",
    "description": "运行后确认没有可用模型时选择本项。可保留预设定型规则，并记录故障或基线检查。此类记录不能支持本次模型的预测能力通过验收。",
    "example": "训练中权重出现非有限值，检查后发现没有可恢复的有效状态。若可恢复较早的有效检查点，应记录恢复位置及可用状态。",
    "fields": [
      [
        "failureStep",
        "首次发现异常的步骤",
        "例如第 12 次参数更新。未能定位时填“尚未查明”。"
      ],
      [
        "failureEvidence",
        "异常证据及位置",
        "填写日志、行号或错误摘要。证据缺失时注明缺口。"
      ],
      [
        "lastCheckpoint",
        "最近的有效检查点及恢复情况",
        "注明编号与恢复检查结果。没有可用检查点时填“无”。"
      ]
    ]
  },
  "2.2.2": {
    "title": "预设停止与定型规则",
    "description": "训练前约定何时停止、如何保留或组合候选模型。多条规则并用时，写清适用阶段、触发顺序和优先级。运行后另记实际停止原因和送验版本。",
    "refs": [
      [
        "Keras｜EarlyStopping 的监测、等待及权重恢复",
        "https://keras.io/api/callbacks/early_stopping/"
      ]
    ]
  },
  "2.2.2.1": {
    "title": "规定步骤完成即停止",
    "description": "直接求解或有限步构建完成规定步骤后结束。本项仅说明计算何时结束，数值质量和模型表现另行检查。",
    "example": "QR 分解和回代均正常完成后结束求解，再核验矩阵分解及最小二乘解的质量。",
    "refs": [
      [
        "SciPy · 线性最小二乘求解器及有效秩",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html"
      ]
    ]
  },
  "2.2.2.2": {
    "title": "触发数值停止准则",
    "description": "预先约定参数、目标值或其他监测量满足什么条件时结束迭代。步长过小也可能造成目标值停滞，不能仅凭变化小断定已达到最优解。",
    "example": "目标值连续多次变化很小时停止，再依据求解方法检查梯度大小、约束违反量或其他诊断量。",
    "refs": [
      [
        "SciPy｜L-BFGS-B 的停止条件与数值尺度",
        "https://docs.scipy.org/doc/scipy/reference/optimize.minimize-lbfgsb.html"
      ]
    ]
  },
  "2.2.2.3": {
    "title": "按验证表现提前停止",
    "description": "在有连续候选状态的训练阶段，定期根据独立于该阶段拟合样本的验证数据判断是否提前停止。停止后采用哪次权重需另行约定。",
    "example": "若验证指标连续 10 次检查未达到最小改善量，则结束本阶段。可恢复表现最佳的检查点，或按计划保留末次有效状态。",
    "fields": [
      [
        "monitorData",
        "监测阶段及验证集",
        "注明在哪个阶段使用哪一版验证数据。"
      ],
      [
        "monitorMetric",
        "指标及改善方向",
        "例如回归 MAE 越小越好，分类准确率越大越好。"
      ],
      [
        "minDelta",
        "最小改善量及单位",
        "注明与哪次结果比较，以及相等时是否计为改善。"
      ],
      [
        "frequency",
        "检查频率",
        "例如每轮一次，或每 500 次参数更新一次。"
      ],
      [
        "patience",
        "允许连续未改善的检查次数",
        "例如连续 10 次未改善即停止。"
      ],
      [
        "restoreRule",
        "停止后的权重选择",
        "注明是否恢复最佳权重及对应的选择规则。"
      ]
    ],
    "refs": [
      [
        "Keras｜EarlyStopping 的监测、等待及权重恢复",
        "https://keras.io/api/callbacks/early_stopping/"
      ]
    ]
  },
  "2.2.2.4": {
    "title": "达到训练预算",
    "description": "约定轮数、更新次数、运行时间或其他资源的上限。若还使用早停或数值准则，请注明哪个条件先触发就停止，或写明其他优先规则。",
    "example": "训练上限为 100 轮。若第 40 轮已触发验证早停，实际停止原因记为验证早停，100 轮仍是预设上限。",
    "refs": [
      [
        "Keras｜EarlyStopping 的监测、等待及权重恢复",
        "https://keras.io/api/callbacks/early_stopping/"
      ]
    ]
  },
  "2.2.2.5": {
    "title": "保留直接解或末次有效状态",
    "description": "计划保留直接求解结果或最后一次有效更新。若还保留验证最优候选，须说明各自用于验收、备用还是组合。同一检查点可兼具多种身份。",
    "example": "保留含模型和优化器状态的末次有效检查点以便续训，另存验证最优权重用于验收。若两者相同，记录同一版本即可。",
    "fields": [
      [
        "lastStateRole",
        "直接解或末次状态的用途",
        "写明送验、备用或参与组合。若与其他候选重合，说明选择顺序。"
      ]
    ],
    "refs": [
      [
        "Keras｜EarlyStopping 的监测、等待及权重恢复",
        "https://keras.io/api/callbacks/early_stopping/"
      ]
    ]
  },
  "2.2.2.6": {
    "title": "保留验证选出的候选",
    "description": "按事先确定的验证判据比较候选模型或中间状态。可比较不同训练轮次，也可比较独立求解的多个候选。选择所用数据不能再作为独立最终测试集。",
    "example": "选择验证误差最小的一轮所保存的权重。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.2.2.7": {
    "title": "组合多个状态",
    "description": "说明组合的是预测值、兼容的模型参数，还是后验样本。若推断时分别运行多个模型并汇总输出，请同时选择“组合多个预测”。只使用一份平均权重时，按实际推断方式记录。",
    "example": "分别加载三个模型并平均预测，需要执行三次模型计算。若已将适合平均的检查点合成一份权重，推断时可只运行一个模型。",
    "fields": [
      [
        "combineTarget",
        "组合对象与推断方式",
        "注明组合的对象、兼容条件及推断时需调用的模型。"
      ]
    ],
    "refs": [
      [
        "scikit-learn｜VotingRegressor 的预测聚合",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingRegressor.html"
      ]
    ]
  },
  "2.2.2.8": {
    "title": "选定方案后重新拟合",
    "description": "选定方案后，计划在允许的开发数据上重新拟合。实际重拟合后须给新模型单独编号，注明证据评估的是选模流程还是最终模型。先前候选的验证得分不能直接作为新模型的测试成绩。",
    "example": "交叉验证确定正则化强度，再用全部开发数据重新拟合。为新模型登记独立版本，在预留的最终测试集上检验。",
    "fields": [
      [
        "refitData",
        "重新拟合使用的数据",
        "列出纳入的数据版本，注明原验证集是否并入及最终留出集。"
      ],
      [
        "refitStop",
        "重新拟合阶段的停止条件",
        "例如固定更新预算，或另留独立验证子集用于早停。"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "scikit-learn｜GridSearchCV 的重新拟合策略",
        "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html"
      ]
    ]
  },
  "2.2.2.9": {
    "title": "本次无可定型状态",
    "description": "登记本次运行没有取得有效状态时自动记录。先前预设的停止和定型规则仍作为计划保留，不代表本次已经取得模型。请在“未得到有效状态”下记录异常经过和证据。",
    "example": "所有候选均无效，也没有可用检查点。本次无法指定送验模型，仍保留下一次运行可参考的计划。"
  },
  "3": {
    "title": "验收模型",
    "description": "拟合前定义使用范围、判据与阈值。取得模型后逐条绑定测试条件、证据与结果，按核对过的范围人工登记结论。",
    "refs": [
      [
        "Mitchell 等 · Model Cards for Model Reporting",
        "https://arxiv.org/abs/1810.03993"
      ],
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ],
      [
        "MLflow · 实验、检查点和评估记录",
        "https://mlflow.org/docs/latest/ml/tracking/"
      ]
    ]
  },
  "3.1": {
    "title": "定义验收标准",
    "description": "在划分测试数据和选择模型前，写清适用范围、检验方案与通过条件。看过测试结果再修改标准时，保留修订前的约定，将新分析标为探索性，另取独立证据确认。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ],
      [
        "scikit-learn，嵌套与非嵌套交叉验证的比较",
        "https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html"
      ]
    ]
  },
  "3.1.1": {
    "title": "验收范围",
    "description": "模型将用于哪些对象和条件？在每个范围内分别验收什么能力或使用要求？多选时逐项说明对应关系，例如常温考核能量精度，高温另考核模拟稳定性。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.1.1.1": {
    "title": "给定的这批对象",
    "description": "使用范围限于当前指定的一批对象，例如整理、分组或解释现有样本。",
    "example": "为手头的这批光谱分组，只评价这些光谱上的结果。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ],
      [
        "scikit-learn，调整兰德指数与聚类标签置换",
        "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html"
      ]
    ]
  },
  "3.1.1.2": {
    "title": "相同条件下的新样本",
    "description": "评价同一来源和相近条件下的新观测。先区分原样重测和独立制备的新样品，再确定留出单位。原样重测只能直接支持对这些样品重测的结论。",
    "example": "在同一台仪器上测试独立制备的新样品。把同一样品的全部重复读数留在同一份数据中。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "3.1.1.3": {
    "title": "未见群组或未来时段",
    "description": "按组隔离检验对未见对象的泛化，按时间隔离检验对未来的预测。若目标是预测未来出现的新群组，两种边界都要满足。",
    "example": "测试集只收录指定日期后首次出现的分子骨架。来自同一骨架的构象不得同时进入开发集和最终测试集。",
    "fields": [
      [
        "boundary",
        "独立测试的边界",
        "请选择",
        [
          [
            "group",
            "未见群组"
          ],
          [
            "time",
            "未来时段"
          ],
          [
            "both",
            "群组与时间同时隔离"
          ]
        ]
      ]
    ],
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "3.1.1.4": {
    "title": "条件变化、外推或扰动",
    "description": "分别标明训练条件内罕见的样本、超出训练范围的外推和人为施加的扰动。针对每一项记录改变的因素和固定条件。",
    "example": "训练温度范围内的少见材料单列为稀有组。超出训练温度上限的构型单列为外推组。给光谱加噪则单列为扰动测试。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.1.1.5": {
    "title": "单项任务能力",
    "description": "检查一次预测、分类、生成、排序、表征或决策能否达到要求。",
    "example": "在单个构型上检查能量预测误差。若用于分子动力学模拟，再把轨迹稳定性和目标物性列为完整任务的检验项目。",
    "refs": [
      [
        "Fu 等，Forces are not Enough，机器学习力场在分子模拟中的评估",
        "https://arxiv.org/abs/2210.07237"
      ]
    ]
  },
  "3.1.1.6": {
    "title": "完整任务能力",
    "description": "从输入走到最终结果，检验多个步骤合在一起，或一整套输出是否满足要求。",
    "example": "指定碳原子数 n，要求程序无遗漏、无重复地列出分子式为 CₙH₂ₙ₊₂ 的无环烷烃构造异构体，不区分立体异构。",
    "refs": [
      [
        "IUPAC Gold Book，构造异构的定义",
        "https://goldbook.iupac.org/terms/view/C01285"
      ],
      [
        "OpenStax，有机化学第 3.2 节，烷烃与烷烃异构体",
        "https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_%28OpenStax%29/03%3A_Organic_Compounds-_Alkanes_and_Their_Stereochemistry/3.02%3A_Alkanes_and_Alkane_Isomers"
      ]
    ]
  },
  "3.1.1.7": {
    "title": "不确定性或拒答能力",
    "description": "预测区间要检验覆盖率、宽度及关键群组的表现。启用拒答时，另检验保留的比例和保留样本上的错误风险。",
    "example": "标称 90% 的预测区间按材料家族报告覆盖率和宽度。拒答策略另报保留率与保留样本的预测误差。",
    "fields": [
      [
        "uncertaintyTarget",
        "检验对象与分组",
        "例如区间覆盖和宽度、拒答后的误差，按材料家族分组"
      ]
    ],
    "refs": [
      [
        "Angelopoulos 与 Bates，共形预测教程第 3 节，边际覆盖和分组覆盖",
        "https://arxiv.org/pdf/2107.07511"
      ],
      [
        "Geifman 与 El-Yaniv，SelectiveNet，拒答与风险覆盖权衡",
        "https://proceedings.mlr.press/v97/geifman19a"
      ]
    ]
  },
  "3.1.1.8": {
    "title": "稳定性、约束与使用条件",
    "description": "分别说明时间、内存等运行成本和必须满足的领域约束。输出结构合法性与模拟稳定性需要对应的输出或轨迹证据，耗时记录只能支持运行表现。",
    "example": "在给定设备上检验推断耗时，同时对每个生成结构检验化学连接。两项分别记录证据。",
    "fields": [
      [
        "requirement",
        "需要核验的使用条件",
        "请选择",
        [
          [
            "cost",
            "运行成本"
          ],
          [
            "constraint",
            "稳定性或领域约束"
          ],
          [
            "both",
            "成本与约束均须满足"
          ]
        ]
      ]
    ]
  },
  "3.1.2": {
    "title": "判定标准",
    "description": "对每个适用范围和能力，分别规定指标、单位、比较方向、门槛与所需证据。定性要求写成可复核的通过条件。只选判据类型时，具体标准仍待填写。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.1.2.1": {
    "title": "绝对门槛",
    "description": "为指标设定明确的上限或下限，实测结果须达到该门槛。",
    "example": "在测试前约定晶系分类准确率的下限，或规定能量回归误差的上限。具体数值由应用需求决定。",
    "refs": [
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ]
    ]
  },
  "3.1.2.2": {
    "title": "相对标准",
    "description": "与指定基线、现行方法或参考精度比较。事先约定改善幅度或允许落后的幅度，在同一测试样本上配对评价。",
    "example": "对等权回归样本，平方误差可与训练集均值基线比较，MAE 可与训练集中位数基线比较。也可加入现行方法作为业务基线。",
    "fields": [
      [
        "baselineSpec",
        "对照方法与拟合条件",
        "例如仅用训练集估计中位数，两种方法共用同一测试清单"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ]
    ]
  },
  "3.1.2.3": {
    "title": "逐例与集合条件",
    "description": "逐个输出检验合法性，再对整个集合检验唯一性与完整性。明确约束适用于生成时、过滤后还是最终交付时。",
    "example": "逐个检查无环烷烃骨架的连通性、无环性和碳原子度数，再检查整批骨架之间是否重复、有无遗漏。",
    "refs": [
      [
        "Polykovskiy 等，MOSES，分子生成的有效性与唯一性",
        "https://www.frontiersin.org/journals/pharmacology/articles/10.3389/fphar.2020.565644/full"
      ]
    ]
  },
  "3.1.2.4": {
    "title": "分组、尾部或最差表现",
    "description": "分别规定不同群组、极端误差或最差情形的要求，避免总体均值掩盖局部失效。",
    "example": "要求各类材料分别达到误差门槛。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.1.2.5": {
    "title": "可靠性或统计判据",
    "description": "选定统计量、独立抽样单位和区间方法。采用置信界限时，预先规定置信水平及检验方向。同源构象或重测数据应考虑组内相关。",
    "example": "对独立同分布的二元判定结果，要求准确率的单侧 95% Wilson 置信下界至少为 85%。多次测量同一样品时另按独立样品处理相关性。",
    "fields": [
      [
        "statDesign",
        "抽样单位与统计方法",
        "例如每件独立样品一次判定，采用单侧 95% Wilson 下界"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "NIST 统计手册，比例的单侧置信限",
        "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm"
      ]
    ]
  },
  "3.1.2.6": {
    "title": "人工或领域评审",
    "description": "预先给出可执行的评审规则，让评审者据此判断模型结果。",
    "example": "请两名评审按同一量表独立判断生成描述是否符合原始图像。",
    "refs": [
      [
        "van der Lee 等，生成文本人工评价实践，评分一致性与顺序控制",
        "https://aclanthology.org/W19-8643.pdf"
      ]
    ]
  },
  "3.1.2.7": {
    "title": "综合判据",
    "description": "逐项列明必须满足的条件和允许折中的条件。前者分别核验证据，后者先约定尺度、方向和权重。缺少必要证据时不能确认整体达标。",
    "example": "能量误差和最大推断延迟均为必过项。分别用独立测试误差和同负载下的计时记录核验，任一必过项不达标就不满足整体要求。"
  },
  "3.2": {
    "title": "检验并作出判断",
    "description": "记录本次检验的模型、测试数据与划分版本、执行时间。逐项对照预定标准，区分证据支持的范围、已确认不达标的条件和仍待验证的部分。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.2.1": {
    "title": "取得证据",
    "description": "实际用了哪些测试对象、参照、重复方案或评审方法？这些证据可组合使用。说明每项结果支持哪条判据，单有检验方法名称不足以说明达标。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "3.2.1.1": {
    "title": "核验当前这批对象",
    "description": "检查参与建模的这批对象，结论限于本批。若核验依据也参与调参或分组，注明用途，不把它当作独立验证。",
    "example": "对照专家给定的分组，核验已经参加聚类的这些样品。",
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ],
      [
        "scikit-learn，调整兰德指数与聚类标签置换",
        "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_rand_score.html"
      ]
    ]
  },
  "3.2.1.2": {
    "title": "独立留出或外部检验",
    "description": "区分内部留出、独立批次和外部来源。测试对象不参与拟合、预处理参数估计、调参及选模。仅凭同源随机留出不能认定跨来源泛化。",
    "example": "目标是跨实验室预测时，留出未参与开发的实验室数据，并说明样品、仪器和测量协议与目标用途的关系。",
    "fields": [
      [
        "holdoutManifest",
        "留出对象清单及来源",
        "测试样本或组编号、来源批次、数据清单位置"
      ],
      [
        "holdoutIsolation",
        "隔离核查记录",
        "实际核对的开发数据、交集数量或时间检查记录，以及发现的例外"
      ]
    ],
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "3.2.1.3": {
    "title": "重复检验并估计波动",
    "description": "按预先确定的方案重复划分、训练或检验，观察结果对样本和划分的敏感程度。",
    "example": "嵌套交叉验证在内层选模，在外层评价整个选模流程。若存在群组或时间依赖，内外层都遵守相应隔离要求。",
    "fields": [
      [
        "repeatProtocol",
        "重复对象与次数",
        "划分、初始化或测量，注明重复次数以及使用的种子或清单"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "scikit-learn，嵌套与非嵌套交叉验证的比较",
        "https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html"
      ]
    ]
  },
  "3.2.1.4": {
    "title": "参考答案或基线对照",
    "description": "用参考值衡量误差，用基线比较不同方法。注明参照、基线和受测对象的来源。在开发对象上做的对照，只能直接说明这些对象上的表现。",
    "example": "在独立留出的材料上，以同一套电子结构计算为参照，分别计算候选模型和基线的能量误差，再比较差值。",
    "fields": [
      [
        "referenceRole",
        "参照或基线的角色与来源",
        "分别列明参考值的测定或计算方法、对照模型和对应的受测对象"
      ]
    ],
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ]
    ]
  },
  "3.2.1.5": {
    "title": "分组、边界或扰动测试",
    "description": "单独检验指定子群、接近使用边界的样本，或经过可控扰动的输入。",
    "example": "给光谱分级加入指定分布的噪声，保留未扰动对照。确认扰动未改变参考类别后，按噪声强度分别报告识别率。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.2.1.6": {
    "title": "端到端、仿真或前瞻检验",
    "description": "说明检验覆盖哪些流程步骤，数据来自仿真还是真实实验，以及使用已有记录还是前瞻采集。只测试入选对象可衡量其中的命中情况，通常无法估计漏选数。",
    "example": "按预定策略从 1,000 个候选中选 30 个，随后实测其中 25 个，命中 10 个。报告实测子集命中率 10/25，并交代另 5 个未测的原因。",
    "fields": [
      [
        "workflowCoverage",
        "流程边界与取证方式",
        "从哪个输入到哪个结果，仿真或实测，回顾或前瞻"
      ],
      [
        "workflowCounts",
        "任务计数与失败环节",
        "尝试、完成、失败、超时及未测数量，注明统计分母"
      ]
    ],
    "refs": [
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ],
      [
        "Fu 等，Forces are not Enough，机器学习力场在分子模拟中的评估",
        "https://arxiv.org/abs/2210.07237"
      ]
    ]
  },
  "3.2.1.7": {
    "title": "盲评、成对比较或专家复核",
    "description": "由评审者按照预定规则检查输出，可隐藏模型来源以减少主观偏差。",
    "example": "隐藏模型名称，随机安排候选的左右位置，按约定规则独立比较，允许平局或无法判断。",
    "refs": [
      [
        "van der Lee 等，生成文本人工评价实践，评分一致性与顺序控制",
        "https://aclanthology.org/W19-8643.pdf"
      ]
    ]
  },
  "3.2.1.8": {
    "title": "集合核对、穷举或形式证明",
    "description": "对照参考集合只能说明与该集合的一致性。穷举须覆盖所声明的整个有限域。形式证明须列明假设、待证性质和推导或工具记录。",
    "example": "将程序生成的 C₆H₁₄ 无环烷烃碳骨架与五种已知骨架逐一核对。结论限于这个分子式和约定的等价规则。",
    "fields": [
      [
        "verificationBasis",
        "核验依据及覆盖界限",
        "参考目录及完备性依据、穷举边界，或形式证明的前提及核验记录"
      ]
    ],
    "refs": [
      [
        "IUPAC Gold Book，构造异构的定义",
        "https://goldbook.iupac.org/terms/view/C01285"
      ],
      [
        "OpenStax，有机化学第 3.2 节，烷烃与烷烃异构体",
        "https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Organic_Chemistry_%28OpenStax%29/03%3A_Organic_Compounds-_Alkanes_and_Their_Stereochemistry/3.02%3A_Alkanes_and_Alkane_Isomers"
      ]
    ]
  },
  "3.2.1.9": {
    "title": "实测成本与运行表现",
    "description": "在指定设备、负载和样本规模下测量运行时间、峰值内存或失败率。此类证据可以检验资源和运行要求，不能单独证明预测准确或结构有效。",
    "example": "在目标设备上连续推断一批样本，记录延迟和峰值内存。",
    "fields": [
      [
        "benchmarkSetup",
        "设备、软件及工作负载",
        "硬件型号、软件版本、精度、输入规模和批量"
      ],
      [
        "benchmarkTiming",
        "计时与重复规则",
        "计时边界、预热次数、同步方法、重复次数和汇总方式"
      ]
    ],
    "refs": [
      [
        "PyTorch，基准测试中的预热、重复和加速器同步",
        "https://docs.pytorch.org/docs/stable/utils/benchmark.html"
      ]
    ]
  },
  "3.2.2": {
    "title": "验收结论",
    "description": "逐项对照本次模型、适用范围、判据和证据，记录人工判断。若模型、测试划分、适用范围、判据或证据改变，先复核再确认结论。旧结论只适用于当时的版本与条件。"
  },
  "3.2.2.1": {
    "title": "在预定范围内通过",
    "description": "预定范围内每个必需条件均有对应结果和可追溯依据，且全部达标。缺少必测组、判据或实测结果时，不能确认全范围通过。",
    "example": "所有指定材料家族均有独立测试结果，能量误差逐组达标。目标设备上实测最大延迟也满足事先约定的限制。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.2.2.2": {
    "title": "限定范围通过",
    "description": "明确指出获准使用的子范围及其全部必需条件的达标证据。对其余范围分别写明未通过或尚未验证的原因。若子范围是看过结果后划定的，须用独立证据确认。",
    "example": "预设常温与高温两组。常温组误差和耗时均达标，高温组缺少独立误差测试，暂限常温使用。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  },
  "3.2.2.3": {
    "title": "未通过",
    "description": "至少一项必需条件有明确的未达标证据。写明适用范围、失败判据、门槛和实际结果。只有无关证据时应选择证据不足。",
    "example": "若最大延迟必须不超过 20 ms，而同负载测试中出现 28 ms 的调用，则延迟要求未通过。这个结果不说明预测误差是否超标。"
  },
  "3.2.2.4": {
    "title": "证据不足，暂不能判定",
    "description": "已有证据不足以作出判断。注明缺少的对象、测量或未解决的冲突，以及下一步如何验证。没有任何证据时也可暂缓判断。",
    "example": "计划评估三个材料家族，目前只测了两个，第三个家族缺少独立测试。先补齐该组，再判定全范围表现。",
    "refs": [
      [
        "Mitchell 等，Model Cards for Model Reporting，使用范围、评价数据与分组表现",
        "https://arxiv.org/pdf/1810.03993"
      ]
    ]
  }
};
