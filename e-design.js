Object.assign(window.modelNodes, {
  "1.1.1.1.1": {
    "title": "确定特征及其编码",
    "description": "逐列说明含义、单位、缺失值处理及变换方法。同一样品的不同列可分别处理，最后按固定顺序合并。",
    "example": "温度以 K 计，按训练集统计量标准化。材料类别做独热编码。先放温度列，再按保存的类别顺序拼接各指示列。",
    "refs": [
      [
        "scikit-learn · 不同字段分别预处理",
        "https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html"
      ]
    ]
  },
  "1.1.1.2.1": {
    "title": "确定序列元素",
    "description": "序列中的一个位置代表什么？",
    "example": "以每分钟一次的温度读数为一个元素。从第 0 分钟到第 59 分钟取 60 个元素，第 60 分钟归入下一小时。",
    "refs": [
      [
        "Keras · 时间序列滑动窗口",
        "https://keras.io/api/data_loading/timeseries/"
      ]
    ]
  },
  "1.1.1.2.2": {
    "title": "表示顺序与时间间隔",
    "description": "位置只表示先后，还是要保留真实的时间间隔？",
    "example": "采样不规则时记录距上次观测的秒数。每台设备的每段序列首项单独标记，不沿用上一段的时间差。"
  },
  "1.1.1.3.1": {
    "title": "确定网格与通道",
    "description": "网格的每条轴和每个通道分别表示什么，格点间距是多少？",
    "example": "灰度显微图有行、列两条轴和一个灰度通道。分别记录相邻行、相邻列对应的物理距离及单位。"
  },
  "1.1.1.4.1": {
    "title": "定义集合元素与坐标",
    "description": "每个元素有哪些属性？若使用坐标，原点、坐标轴和单位如何约定？晶体还需给出晶胞、分数或笛卡尔坐标约定及周期方向。",
    "example": "对孤立分子记录元素类型，以分子质心为原点，沿实验室坐标轴给出以 Å 计的笛卡尔坐标，三个方向均无周期。",
    "refs": [
      [
        "ASE · Atoms 的晶胞轴、周期性与原子力",
        "https://ase.gitlab.io/ase/ase/atoms.html"
      ]
    ]
  },
  "1.1.1.5.1": {
    "title": "定义节点和边",
    "description": "哪些对象是节点？按化学键、几何距离还是其他关系连边？分别给出各类边的方向、类型、权重和构造条件。",
    "example": "分子中的每个原子作为节点，每条化学键作为无向边，边上记录键级。",
    "refs": [
      [
        "RDKit Book · 芳香性模型与规则",
        "https://www.rdkit.org/docs/RDKit_Book.html"
      ],
      [
        "ASE · 周期邻居表与晶胞平移",
        "https://ase.gitlab.io/ase/ase/neighborlist.html#ase.neighborlist.primitive_neighbor_list"
      ]
    ]
  },
  "1.1.1.6.1": {
    "title": "选择函数或场的表示",
    "description": "说明原始采样范围、单位和表示方式。需要统一网格时，如何插值、处理缺测并标记超出原始范围的点？",
    "example": "记录每条等温线的实测压力范围和吸附量单位。将范围内的吸附量线性插值到统一压力点，保留插值标记，范围外记为缺测。",
    "refs": [
      [
        "scikit-fda · 离散函数及插值",
        "https://fda.readthedocs.io/en/stable/auto_examples/plot_interpolation.html"
      ]
    ]
  },
  "1.1.1.7.1": {
    "title": "对齐多个输入",
    "description": "以哪些字段唯一标识一条样本？如何匹配各来源，处理缺项、重复记录和时间差？核验合并前后的行数及预测时可取得的信息。",
    "example": "实验记录以样品编号和测量批次为唯一键。每次实验只关联一份当时已知的结构，合并后核对实验记录总数，单列无匹配或多匹配的记录。",
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ],
      [
        "Keras · 多输入与多输出模型",
        "https://keras.io/guides/functional_api/"
      ]
    ]
  },
  "1.1.2.1.1": {
    "title": "确定类别与标签数量",
    "description": "列出候选标签及每个对象允许的标签数量。若训练概率分类器，互斥多分类可用多类交叉熵，多标签可对各标签分别计算二元交叉熵。",
    "example": "每个晶体结构只选一个晶系。分子可含多种官能团，分别输出各标签的判定，并记录每项判定阈值。",
    "refs": [
      [
        "scikit-learn · 预测指标与基线",
        "https://scikit-learn.org/stable/modules/model_evaluation.html"
      ],
      [
        "Keras · 多类交叉熵与稀疏标签",
        "https://keras.io/api/losses/probabilistic_losses/"
      ],
      [
        "PyTorch · 多标签任务的二元交叉熵",
        "https://docs.pytorch.org/docs/main/generated/torch.nn.BCEWithLogitsLoss.html"
      ]
    ]
  },
  "1.1.2.2.1": {
    "title": "定义数值输出的形状和单位",
    "description": "输出如何对应输入对象和坐标轴？若有约束或单位变换，哪种结果用于交付，哪种用于与参考值比较？",
    "example": "按输入原子顺序返回 N×3 的笛卡尔力数组，列依次为 x、y、z，单位为 eV/Å。比较前核对参考力与预测力是否采用相同的约束处理。",
    "refs": [
      [
        "ASE · Atoms 的晶胞轴、周期性与原子力",
        "https://ase.gitlab.io/ase/ase/atoms.html"
      ],
      [
        "ASE · 能量与长度单位",
        "https://ase.gitlab.io/ase/ase/units.html"
      ]
    ]
  },
  "1.1.2.3.1": {
    "title": "定义评分与返回范围",
    "description": "哪些候选可在同一基准下比较？分数越大还是越小越优？返回多少项，并列时怎么办？跨组成比较时需另定参考态与适用的稳定性指标。",
    "example": "对元素组成、原子数、总电荷相同且计算基准一致的候选构型，按总能量从低到高取前十名。与第十名在规定容差内并列的候选一同保留。",
    "refs": [
      [
        "Materials Project · 形成能与相图中的比较基准",
        "https://docs.materialsproject.org/methodology/materials-methodology/thermodynamic-stability/phase-diagrams-pds"
      ],
      [
        "scikit-learn · NDCG 的截断位置与并列得分",
        "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html"
      ]
    ]
  },
  "1.1.2.4.1": {
    "title": "选择不确定性表示",
    "description": "需要完整分布、指定分位数还是预测区间？采用区间时，如何核对端点顺序、实际覆盖率及宽度？",
    "example": "取明日气温预测分布的第 5 和第 95 百分位数作为名义 90% 中央预测区间。逐例检查下界不高于上界，在独立样本上统计观测落入区间的比例和平均宽度。",
    "refs": [
      [
        "scikit-learn · 分位数预测区间及其实际覆盖率",
        "https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html"
      ]
    ]
  },
  "1.1.2.5.1": {
    "title": "规定表示或分组的形式",
    "description": "需要低维坐标、簇标签还是分组层次？注明聚类所用特征空间与距离，并说明如何把各项结果对应到原始样本。",
    "example": "对标准化后的全维光谱按欧氏距离做 K 均值聚类，另取前两个主成分用于绘图。按同一光谱编号返回簇标签和两个绘图坐标。",
    "refs": [
      [
        "scikit-learn · 聚类方法的归纳与直推特性",
        "https://scikit-learn.org/stable/modules/clustering.html"
      ]
    ]
  },
  "1.1.2.6.1": {
    "title": "定义输出结构与合法条件",
    "description": "一个完整结果由哪些部分构成？各部分之间必须满足什么关系？",
    "example": "枚举给定碳数的烷烃构造异构体时，省略氢，碳骨架为连通无环图，边代表碳碳单键，节点度数至多为四。按图同构去重。",
    "refs": [
      [
        "IUPAC Gold Book · 烷烃定义",
        "https://goldbook.iupac.org/terms/view/A00222"
      ],
      [
        "NetworkX · 树的连通性与无环性",
        "https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_tree.html"
      ]
    ]
  },
  "1.1.2.7.1": {
    "title": "规定输出函数的查询方式",
    "description": "记录可接受的查询、返回值和单位。若返回采样曲线，注明有效域及插值与越界处理。核对端点、内部点和越界查询。",
    "example": "固定温度下输入 0 至 1 bar 的绝对压力，返回吸附量（mmol/g）。表内相邻点间线性插值，超出范围时提示不可用。",
    "refs": [
      [
        "scikit-fda · 离散函数及插值",
        "https://fda.readthedocs.io/en/stable/auto_examples/plot_interpolation.html"
      ]
    ]
  },
  "1.1.2.8.1": {
    "title": "定义输出字段及对应关系",
    "description": "各项输出如何对应同一对象或位置？怎样检查重复、缺失、单位不一致或区间上下界颠倒的记录？",
    "example": "为每个构型指定唯一编号，同一分子的不同构象分别编号。按构型核对能量和两个区间端点单位一致、下界不高于上界，单列缺项或重复记录。",
    "refs": [
      [
        "scikit-learn · 分位数预测区间及其实际覆盖率",
        "https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html"
      ]
    ]
  },
  "1.2.1.1.1": {
    "title": "确定响应分布与连接函数",
    "description": "响应能取哪些值？给定特征后，假定它服从什么分布？用什么连接函数把条件均值与线性预测子联系起来？",
    "example": "二元标签采用伯努利分布和 logit 连接。普通最小二乘回归采用恒等连接，若只估计系数，可以不指定完整的误差分布。",
    "placeholder": "记录响应范围、条件分布假设、连接函数及截距设置。",
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ],
      [
        "scikit-learn · LinearRegression",
        "https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html"
      ]
    ]
  },
  "1.2.1.2.1": {
    "title": "定义树节点的划分",
    "description": "以哪些特征和准则选择合法切分？叶节点存什么，怎样据此给出预测？",
    "example": "按温度阈值分支。对等权回归样本，采用平方误差时叶内取均值，采用绝对误差时可取中位数。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ]
    ]
  },
  "1.2.1.3.1": {
    "title": "选择核函数",
    "description": "什么相似性适合任务？标准实值核岭回归要求核函数对称，并对任意有限样本生成半正定的 Gram 矩阵。自定义核在有限数据上通过数值检查，仍需说明一般成立的依据。",
    "example": "对量纲不同的连续特征，在每个训练折内估计缩放参数，再用高斯核比较距离。",
    "refs": [
      [
        "scikit-learn · Pairwise metrics, Affinities and Kernels",
        "https://scikit-learn.org/stable/modules/metrics.html"
      ],
      [
        "scikit-learn · Kernel ridge regression",
        "https://scikit-learn.org/stable/modules/kernel_ridge.html"
      ]
    ]
  },
  "1.2.1.4.1": {
    "title": "定义距离与代表样本",
    "description": "用什么量比较两个对象？保留全部实例还是少量原型？",
    "example": "用训练光谱估计标准化参数，并用欧氏距离比较。三近邻法保留全部训练实例，最近质心法则每类只保留一个均值向量。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ],
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "1.2.1.5.1": {
    "title": "选择网络架构",
    "description": "输入中哪些部分需要交换信息？选择一种适用的网络架构或具体实现。若组合多个网络，请补充每个部件的作用及连接方式。",
    "example": "文本理解可用 Transformer 编码器。原子势可用等变消息传递网络，MACE 是其中一种实现。",
    "placeholder": "记录层数、表示维度等关键设置。若输入需转换为另一种结构，请写清转换过程。",
    "refs": [
      [
        "Vaswani 等 · Attention Is All You Need",
        "https://arxiv.org/html/1706.03762v7"
      ],
      [
        "Batatia 等 · MACE 高阶等变消息传递原始论文",
        "https://arxiv.org/abs/2206.07697"
      ]
    ]
  },
  "1.2.1.5.2": {
    "title": "确定对称性要求",
    "description": "重新排列、整体平移或旋转输入时，各输出应保持不变还是同步变换？核对输入描述符、网络或核函数以及输出的排列约定。",
    "example": "无外场时，分子整体平移或旋转不改变能量，旋转会让力矢量同步旋转。重排原子输入后，能量应不变，力数组应按相同方式重排。",
    "refs": [
      [
        "Batatia 等 · MACE 高阶等变消息传递原始论文",
        "https://arxiv.org/abs/2206.07697"
      ]
    ]
  },
  "1.2.1.6.1": {
    "title": "选择函数形式或基函数",
    "description": "哪些基本函数组成响应曲线？不同特征的影响能否相加？",
    "example": "假定温度与压力的影响相加，为每个变量分别拟合平滑样条。",
    "placeholder": "写出响应函数。若考虑交互项，说明如何与纯加性方案比较。",
    "refs": [
      [
        "scikit-learn · SplineTransformer",
        "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html"
      ]
    ]
  },
  "1.2.1.7.1": {
    "title": "定义随机变量与依赖关系",
    "description": "哪些变量可以观测，哪些是潜变量，它们之间怎样相互依赖？",
    "example": "在一阶隐马尔可夫模型中，按初始分布确定设备的初始隐藏状态。此后的状态只依赖前一状态，各时刻传感器读数按当前状态对应的观测分布产生。",
    "refs": [
      [
        "Poole 与 Mackworth · Sequential Probability Models",
        "https://artint.info/3e/html/ArtInt3e.Ch9.S6.html"
      ]
    ]
  },
  "1.2.1.7.2": {
    "title": "选择概率分布",
    "description": "各变量在给定其条件后服从什么分布？",
    "example": "用两个均值和方差可不同的一维高斯分布描述两种测量来源。选取非负混合权重 π₁ 和 π₂，满足 π₁+π₂=1，表示两种来源各自的概率。",
    "refs": [
      [
        "scikit-learn · Gaussian mixture models",
        "https://scikit-learn.org/stable/modules/mixture.html"
      ]
    ]
  },
  "1.2.1.8.1": {
    "title": "选择分解形式与维数",
    "description": "用什么基本成分表示数据？保留多少个成分，选择依据是什么？",
    "example": "把样品与频率构成的光谱矩阵分解为三个非负成分及各自的样品权重。",
    "refs": [
      [
        "scikit-learn · Decomposing signals in components",
        "https://scikit-learn.org/stable/modules/decomposition.html"
      ]
    ]
  },
  "1.2.1.9.1": {
    "title": "规定规则或表达式的语法",
    "description": "哪些变量、运算符或程序结构合法？怎样限制变量范围、量纲组合及表达式复杂度？",
    "example": "限定温度、压力和常数，只允许同量纲项相加减。规定可用的温压范围，排除分母可能为零的式子，并限制表达式的运算符数量。",
    "refs": [
      [
        "PySR · Features and Options",
        "https://ai.damtp.cam.ac.uk/pysr/v1.5.9/options"
      ]
    ]
  },
  "1.2.1.10.1": {
    "title": "划分已知与待学的动力学",
    "description": "哪些状态变量和方程已知，哪些系数或作用关系需要从数据中学？",
    "example": "以反应开始为 t=0，用该时刻的独立测量确定初始浓度。给定一级反应方程，只从后续浓度轨迹估计速率常数。",
    "refs": [
      [
        "OpenStax Chemistry 2e · Integrated Rate Laws",
        "https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws"
      ]
    ]
  },
  "1.2.1.11.1": {
    "title": "选择模型组合方式",
    "description": "各部件是并行投票、依次修正残差，还是按输入选择专家？",
    "example": "保留固定的机理公式，用小型网络预测参考值与机理预测之差。推断时将机理预测与网络预测的修正量相加。",
    "refs": [
      [
        "scikit-learn · Ensemble learning",
        "https://scikit-learn.org/stable/modules/ensemble.html"
      ],
      [
        "Ramakrishnan 等 · Δ-Machine Learning",
        "https://arxiv.org/abs/1503.04987"
      ]
    ]
  },
  "1.2.2.1.1": {
    "title": "规定计算与读出",
    "description": "已有参数怎样作用到输入，最后怎样将计算值转成所需结果？",
    "example": "将“合格”定义为正类，逻辑回归输出概率 p=σ(wᵀx+b)，其中 b 为截距。若还需类别标签，按预先约定的误判代价在验证集确定阈值，达到该阈值时输出正类。",
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ]
    ]
  },
  "1.2.2.2.1": {
    "title": "定义邻域与汇总方法",
    "description": "如何将选中的候选汇总为预测？若多个类别并列最高票，按什么规则决定？",
    "example": "对五近邻投票，最高票并列时只在并列类别中选最近的一个，若仍相同则按预定类别顺序决定。例如距离严格递增的五个邻居依次为 A、B、B、C、C，B 和 C 各两票，选择较近的 B。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "1.2.2.3.1": {
    "title": "处理缺失条件或规则冲突",
    "description": "若判断所需的特征缺失，或同时命中多条规则，怎样决定结果？",
    "example": "对支持缺失值的树，在训练中比较将缺失样本送往左右子树的效果，保存较优方向。若该节点训练时未见缺失，明确回退方向。若模型不接受缺失值，记录训练阶段确定的插补方法或拒绝预测的条件。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ],
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "1.2.2.4.1": {
    "title": "指定证据与查询变量",
    "description": "已知哪些观测，要查询哪些变量，哪些未观测变量需边缘化？",
    "example": "已知当前传感器读数，查询故障概率。将未测负载表示为低、中、高三档，对这三种负载状态求和。",
    "refs": [
      [
        "Poole 与 Mackworth · Exact Probabilistic Inference",
        "https://artint.info/3e/html/ArtInt3e.Ch9.S5.html"
      ]
    ]
  },
  "1.2.2.4.2": {
    "title": "选择概率推断算法",
    "description": "能否精确计算目标概率，还是需要近似？若采用消元，按候选顺序估计最大中间因子的变量数、各变量取值数和内存需求。",
    "example": "在规模较小的离散贝叶斯网络中，用变量消元计算条件概率。",
    "refs": [
      [
        "Poole 与 Mackworth · Exact Probabilistic Inference",
        "https://artint.info/3e/html/ArtInt3e.Ch9.S5.html"
      ]
    ]
  },
  "1.2.2.5.1": {
    "title": "规定生成单位与顺序",
    "description": "一次添加什么，按什么顺序构造完整对象，怎样识别结束？",
    "example": "构造一条无环烷烃骨架时，从单个碳开始，每步新增一个碳，以单键连到度小于 4 的已有碳，达到目标碳数即停止。若要求列全，还需遍历全部合法扩展并去重。",
    "refs": [
      [
        "Wolfram MathWorld · Alkane Graph",
        "https://mathworld.wolfram.com/AlkaneGraph.html"
      ]
    ]
  },
  "1.2.2.6.1": {
    "title": "选择采样算法",
    "description": "可以直接从分布取样，还是要通过多步随机过程产生样本？",
    "example": "从高斯混合分布无条件采样时，先按混合权重抽成分，再从对应高斯分布抽样。若已知部分观测，则按该观测下的成分后验权重和条件分布抽样。",
    "refs": [
      [
        "scikit-learn · Gaussian mixture models",
        "https://scikit-learn.org/stable/modules/mixture.html"
      ],
      [
        "Poole 与 Mackworth · Exact Probabilistic Inference",
        "https://artint.info/3e/html/ArtInt3e.Ch9.S5.html"
      ]
    ]
  },
  "1.2.2.7.1": {
    "title": "定义状态更新与停止条件",
    "description": "初始状态是什么？每一步用哪些预测量和更新规则，是否加入随机项？推断在什么条件下结束？",
    "example": "从高斯噪声图像开始，网络预测噪声，由 DDPM 采样器按指定时间表更新。记录推断步数与每步的随机项设置，完成最后一次更新后输出图像。",
    "refs": [
      [
        "Ho 等 · Denoising Diffusion Probabilistic Models",
        "https://arxiv.org/abs/2006.11239"
      ]
    ]
  },
  "1.2.2.8.1": {
    "title": "设定搜索空间和策略",
    "description": "哪些候选合法，以什么评分比较它们，如何控制搜索规模？",
    "example": "示例束宽为 5。每步展开合法词元，已生成结束符的序列单独保存，未完成序列按累计对数概率最多保留 5 条。没有未完成序列或达到长度上限时停止。返回已完成者中总分最高的一条，若无则报告未完成。此例不做长度修正。",
    "refs": [
      [
        "Hugging Face · Generation strategies",
        "https://huggingface.co/docs/transformers/en/generation_strategies"
      ],
      [
        "Hugging Face · Generation 参数文档",
        "https://huggingface.co/docs/transformers/en/main_classes/text_generation"
      ]
    ]
  },
  "1.2.2.9.1": {
    "title": "规定遍历与去重方法",
    "description": "从哪些状态出发扩展，怎样识别两个候选其实是同一对象？",
    "example": "从单个碳开始逐步加碳，按图同构去除重复的无标号烷烃碳骨架。这里只区分构造异构，不区分构象或立体异构。",
    "refs": [
      [
        "Wolfram MathWorld · Alkane Graph",
        "https://mathworld.wolfram.com/AlkaneGraph.html"
      ]
    ]
  },
  "1.2.2.10.1": {
    "title": "定义预测聚合规则",
    "description": "哪些预测可以直接比较？若采用投票或加权，请说明权重、归一化方式和最终输出规则。",
    "example": "核对同一构型与组成，将能量统一为相同参考零点下的结构总能量，单位为 eV。先换算每原子能量，无法对齐的结果不合并。用预定非负权重计算 ∑ᵢwᵢEᵢ/∑ᵢwᵢ，要求权重和大于零。",
    "refs": [
      [
        "MACE · 官方训练指南",
        "https://mace-docs.readthedocs.io/en/latest/guide/training.html"
      ],
      [
        "scikit-learn · Ensemble learning",
        "https://scikit-learn.org/stable/modules/ensemble.html"
      ]
    ]
  },
  "1.3.1.1.1": {
    "title": "定义参考答案与标注对象",
    "description": "标签对应整个样本还是其中的对象？参考值来自哪次测量、计算或人工标注？哪些条件和参数需要一致？",
    "example": "用构型编号匹配总能量（eV），按同一构型的原子顺序匹配力（eV/Å）。合并批次前核对参考计算方法、参数和能量基准。",
    "placeholder": "写明标签来源、单位、对象标识及跨批次一致性检查。",
    "refs": [
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ],
      [
        "MACE · 官方训练指南",
        "https://mace-docs.readthedocs.io/en/latest/guide/training.html"
      ]
    ]
  },
  "1.3.1.2.1": {
    "title": "确定可利用的观测关系",
    "description": "哪些重复、邻近或共现关系能提供信息？怎样区分独立样品和同一样品的重复观测？",
    "example": "把多个样品的红外光谱按波数对齐，比较不同峰强度随样品的共同变化。同一样品的重复测量保留相同的样品编号。"
  },
  "1.3.1.3.1": {
    "title": "设计自监督任务",
    "description": "哪些数据对模型可见？目标如何构造？若最终任务是预测未来，评测时哪些信息在预测时点已经可用？",
    "example": "重建缺测读数时，可用缺口两侧已知的观测。预测未来读数时，按时间划分训练和检验数据，输入只取预测时已知的信息。",
    "refs": [
      [
        "Devlin 等，BERT 掩码语言建模，§3.1",
        "https://arxiv.org/pdf/1810.04805"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "1.3.1.4.1": {
    "title": "定义配对或偏好信号",
    "description": "数据表明两项相似、某项优于另一项，还是只知道二者有关联？",
    "example": "同一样品的两条光谱可标为匹配，测量次序不表示偏好。若检验新样品，先按样品划分数据，再在各集合内分别构造样本对。",
    "refs": [
      [
        "Burges 等，Learning to Rank using Gradient Descent，ICML 2005",
        "https://www.microsoft.com/en-us/research/wp-content/uploads/2005/08/icml_ranking.pdf"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "1.3.1.5.1": {
    "title": "处理缺失或可疑标注",
    "description": "根据标注来源和复核依据，哪些位置参与训练、哪些忽略或降权？平均损失的分母怎么计算？",
    "example": "只在已核实的像素上计算分类损失，将损失和除以有效像素数。未标区域记为未知，不直接当作背景。有效像素数为零时跳过该项。",
    "refs": [
      [
        "Zhou，A brief introduction to weakly supervised learning，2018",
        "https://academic.oup.com/nsr/article-pdf/5/1/44/24164438/nwx106.pdf#page=1"
      ],
      [
        "PyTorch 2.8，CrossEntropyLoss、类别索引与软标签",
        "https://docs.pytorch.org/docs/2.8/generated/torch.nn.CrossEntropyLoss.html"
      ]
    ]
  },
  "1.3.1.6.1": {
    "title": "确定轨迹中可用的信号",
    "description": "能否按运行编号还原状态、动作、奖励和下一观测？每段记录因任务终止还是外部截断而结束？",
    "example": "若停机是任务定义的终点，TD 更新只用末步奖励。若设备仍在运行且仅因日志分段而截断，保留下一观测用于估计后续价值。",
    "placeholder": "写明轨迹标识、时间步、结束原因及末步是否计入后续价值。",
    "refs": [
      [
        "Gymnasium，终止和外部截断对价值更新的影响",
        "https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/"
      ]
    ]
  },
  "1.3.1.7.1": {
    "title": "对齐各项信号与目标",
    "description": "各项信号如何按样本、对象或时刻对应？缺少其中一项时，如何标识并处理相应的损失？",
    "example": "半监督学习中，只有已标注的光谱参与监督分类。若同一计算提供能量和力，按构型编号及原子顺序对齐，缺少力标签时跳过相应力损失，不能把力填成零。",
    "refs": [
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ],
      [
        "MACE · 官方训练指南",
        "https://mace-docs.readthedocs.io/en/latest/guide/training.html"
      ]
    ]
  },
  "1.3.2.1.1": {
    "title": "选择损失函数或划分准则",
    "description": "哪个输出或训练步骤需要评价？用什么量衡量预测偏差、类别区分或节点划分的效果？",
    "example": "连续量回归可用均方误差。互斥多分类神经网络可用多类交叉熵。分类树可比较划分前后加权基尼不纯度的下降量。",
    "placeholder": "写明输出或步骤、实际准则、权重和汇总方法。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ],
      [
        "PyTorch 2.8，CrossEntropyLoss、类别索引与软标签",
        "https://docs.pytorch.org/docs/2.8/generated/torch.nn.CrossEntropyLoss.html"
      ]
    ]
  },
  "1.3.2.2.1": {
    "title": "选择分布拟合准则",
    "description": "用似然、分布差异还是其他准则拟合？若观测之间存在依赖，如何描述联合分布或逐步条件分布？",
    "example": "独立观测可逐项累加负对数似然再最小化，离散值用概率质量，连续值用密度。依赖序列可按历史条件逐步计算下一项的负对数似然。",
    "refs": [
      [
        "Goodfellow 等，Deep Learning，第 5 章，最大似然估计",
        "https://www.deeplearningbook.org/contents/ml.html"
      ]
    ]
  },
  "1.3.2.3.1": {
    "title": "规定重建目标与损失计算区域",
    "description": "希望恢复哪些信息？计算损失时覆盖全部观测，还是只统计有参考值的遮挡或受扰位置？",
    "example": "遮住一段光谱，只在被遮住的频率点上计算重建误差。",
    "refs": [
      [
        "He 等，Masked Autoencoders Are Scalable Vision Learners，§3",
        "https://arxiv.org/pdf/2111.06377"
      ]
    ]
  },
  "1.3.2.4.1": {
    "title": "规定要保持的关系",
    "description": "怎样量化对关系、排序或变换规则的违反？若所有样本输出相同也能满足准则，如何保持区分能力？",
    "example": "拉近同一样品两次测量的表示，同时约束跨样品的表示方差，避免全部样本映射到同一向量。另检验不同样品是否仍可区分。",
    "refs": [
      [
        "Bardes 等 · VICReg 与常量表示",
        "https://arxiv.org/abs/2105.04906"
      ],
      [
        "Chen 等，SimCLR 对比式自监督学习，ICML 2020",
        "https://proceedings.mlr.press/v119/chen20j.html"
      ]
    ]
  },
  "1.3.2.5.1": {
    "title": "选择结构发现准则",
    "description": "当前阶段是降维、聚类还是提取成分？各阶段分别优化什么量，怎样判断结果稳定？",
    "example": "PCA 在给定维数下选择使投影方差总和最大的正交方向。若之后做 K 均值聚类，再单独记录簇数和簇内平方距离之和。",
    "placeholder": "按阶段逐项写明提取的结构、准则和稳定性检查。",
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
  "1.3.2.6.1": {
    "title": "规定实例保留准则",
    "description": "需保留全部参考实例，还是允许删减，同时保持后续查询所需的信息？",
    "example": "最近邻分类可保留全部训练实例。若改用少量原型，与完整实例方案在同一留出集上比较预测质量，并核对两者的存储量。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "1.3.2.7.1": {
    "title": "定义奖励和回报期限",
    "description": "每步多长时间，奖励各项的单位和权重是什么？回报累加到何时，是否折扣？哪些限制必须另行检查？",
    "example": "每步为 1 小时。按电价和用电量计算电费，按每超温 1 °C 持续 1 小时的费率计算惩罚。奖励取两项之和的相反数，一天内不折扣累加。另查硬性温度上限是否被违反。",
    "refs": [
      [
        "OpenAI Spinning Up，回报、轨迹和策略",
        "https://spinningup.openai.com/en/latest/spinningup/rl_intro.html"
      ],
      [
        "Achiam 等，Constrained Policy Optimization，ICML 2017",
        "https://proceedings.mlr.press/v70/achiam17a.html"
      ]
    ]
  },
  "1.3.2.8.1": {
    "title": "选择约束的实现方式",
    "description": "要求如何落实到模型表示、求解过程或损失项？怎样直接检查约束是否满足？",
    "example": "对互斥且完备的类别，可在类别维上使用 softmax，核对各概率非负且总和为 1。直接按总和归一化时，权重须非负且总和大于零。独立多标签的概率无需合计为 1。",
    "refs": [
      [
        "PyTorch 2.8，Softmax 的值域及归一化方向",
        "https://docs.pytorch.org/docs/2.8/generated/torch.nn.Softmax.html"
      ],
      [
        "PyTorch 2.8，BCEWithLogitsLoss",
        "https://docs.pytorch.org/docs/2.8/generated/torch.nn.BCEWithLogitsLoss.html"
      ]
    ]
  },
  "1.3.2.9.1": {
    "title": "规定各项目标的尺度与权衡",
    "description": "各项采用什么单位和归一化方式？哪些样本计入平均？缺标时怎么处理？权重或优先次序是否随阶段改变？",
    "example": "构型总能量误差除以该构型的原子数后，计算均方值，单位为 (eV/atom)²。力按有效分量计算均方误差，单位为 (eV/Å)²。前者以有能量标签的构型数为分母，后者以有力标签的分量数为分母。分母为零时跳过该项，按各项尺度和单位设定权重。",
    "placeholder": "写明各项单位、有效分母、缺标处理和阶段变化。",
    "refs": [
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ],
      [
        "MACE · 官方训练指南",
        "https://mace-docs.readthedocs.io/en/latest/guide/training.html"
      ],
      [
        "PyTorch 2.8，MSELoss 与平均方式",
        "https://docs.pytorch.org/docs/2.8/generated/torch.nn.MSELoss.html"
      ]
    ]
  }
});
