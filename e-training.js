Object.assign(window.modelNodes, {
  "2.1.1.1.1": {
    "title": "确定训练、验证和测试范围",
    "description": "训练名单如何确定？用于早停或选模的记录与最终检验对象如何隔离？若采用嵌套交叉验证，分别说明内外折角色。",
    "example": "800 条训练记录用于拟合，100 条验证记录用于早停与选模，另留 100 条作最终测试。按母体结构分组，三组母体编号不重叠。",
    "placeholder": "说明划分规则、重叠核查和各折安排。无独立验证集时说明选模依据。",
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
  "2.1.1.2.1": {
    "title": "选取子集的条件",
    "description": "用哪些字段、单位和阈值筛选？比较筛选前后各组样本量，哪些条件缺少数据或标签？",
    "example": "候选集 800 条，其中 620 条满足 280 K ≤ T ≤ 320 K，这 620 条中有 600 条具备实测标签并用于拟合。逐温区列出缺测比例，检查高温端是否缺样。",
    "placeholder": "注明条件端点、缺测处理和各组入选比例。"
  },
  "2.1.1.3.1": {
    "title": "全批量更新",
    "description": "一次更新前应在全部有效训练样本上汇总什么量？若分块或加权计算，分母如何确定？",
    "example": "等权可微损失按样本数求平均。若分块，先累加各块的损失和梯度总和，再除以总样本数，核对结果与整批计算一致。",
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
  "2.1.1.4.1": {
    "title": "每次更新的有效批量",
    "description": "每次更新共用多少条样本？计入各设备的微批量和累积步数。若末批不足或重复补齐，如何计数与归一化？",
    "example": "每台设备取 8 条，累积 2 步，2 台设备同步且样本互异。完整更新用 8 × 2 × 2 = 32 条，末次按实际条数统计。",
    "refs": [
      [
        "PyTorch 混合精度指南 · 梯度累积与有效批量",
        "https://docs.pytorch.org/docs/2.9/notes/amp_examples.html"
      ],
      [
        "PyTorch 数据载入、抽样与批处理",
        "https://docs.pytorch.org/docs/2.9/data.html"
      ]
    ]
  },
  "2.1.1.5.1": {
    "title": "逐条更新的时机",
    "description": "当前观测何时可以用于预测？其标签何时可得？怎样安排评分和更新，确保预测时未使用未来信息？",
    "example": "设备读数到达时先保存预测。10 分钟后实测标签到达，先按标识匹配预测并评分，再用这条记录更新一次。",
    "refs": [
      [
        "River · 渐进式验证与标签延迟",
        "https://riverml.xyz/latest/api/evaluate/progressive-val-score/"
      ]
    ]
  },
  "2.1.1.6.1": {
    "title": "顺序与边界",
    "description": "按哪个字段排序？哪两段记录不能连成一段？",
    "example": "先按设备与轨迹段编号分组，再按采样时间排序。设备重启或采样中断后另起一段。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.1.7.1": {
    "title": "抽样规则",
    "description": "每轮是重排完整名单，还是按给定概率抽取？是否放回？何时重新排列？尾批处理后各样本实际出现几次？",
    "example": "每轮不放回地随机排列训练集，保留最后不足一批的记录，核对每个训练标识恰好出现一次。",
    "refs": [
      [
        "PyTorch 数据载入、抽样与批处理",
        "https://docs.pytorch.org/docs/2.9/data.html"
      ]
    ]
  },
  "2.1.1.8.1": {
    "title": "阶段安排",
    "description": "各阶段使用哪些记录，何时切换？样本难度或噪声评分依据什么数据和预定阈值？",
    "example": "训练前按重复测量的标准差给训练样本评分。前 5 轮只用评分不高于训练集评分中位数的记录，第 6 轮开始使用全部训练记录。",
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "2.1.1.9.1": {
    "title": "计权单位与损失汇总",
    "description": "哪些对象各算一份？加权损失如何归一化？用一个小批次核对训练和评价时各自的汇总口径。",
    "example": "每个分子等权时，先对分子内各原子的损失取平均，再对分子取平均。分子大小不同时，这与汇总所有原子的平均损失不同。",
    "placeholder": "若两条损失为 2、4，权重为 1、3，按权重和归一化得到 (2+12)/4 = 3.5。"
  },
  "2.1.1.10.1": {
    "title": "核对抽样频次与实际贡献",
    "description": "各组预期与实际抽中多少次？叠加每次抽取的损失系数后，各组占归一化权重的比例是多少？",
    "example": "一批中普通类与稀有类各抽到 4 次，每次损失系数分别为 1 和 3。若按权重总和归一化，稀有类的权重占 12/16，实际损失贡献还取决于逐条损失。",
    "refs": [
      [
        "PyTorch · CrossEntropyLoss 类别权重与归一化",
        "https://docs.pytorch.org/docs/2.9/generated/torch.nn.CrossEntropyLoss.html"
      ],
      [
        "PyTorch 数据载入、抽样与批处理",
        "https://docs.pytorch.org/docs/2.9/data.html"
      ]
    ]
  },
  "2.1.1.11.1": {
    "title": "单个样本的内容",
    "description": "每条记录包含哪些输入、标签、单位和分组标识？周期结构需注明晶胞与逐轴周期标记，联合拟合力时需核对原子顺序。",
    "example": "孤立分子的记录包括分子编号、元素、坐标（Å）和参考总能量（eV）。晶体另存晶胞（Å）与周期标记，力标签（eV/Å）按相同原子顺序排列。",
    "refs": [
      [
        "ASE · 周期邻居表与晶胞平移",
        "https://ase.gitlab.io/ase/ase/neighborlist.html"
      ]
    ]
  },
  "2.1.1.12.1": {
    "title": "组合样本的构造",
    "description": "哪些对象能组成一对或一个窗口？按预测时点、标签实际可用时点或分组划分，防止训练使用未来信息。已有历史可按应用条件复用。",
    "example": "用同一设备前 60 分钟的逐分钟读数预测第 61 分钟。只用截止时已取得标签的窗口拟合，随后按时间测试。若要推广到新设备，整台设备留出。",
    "placeholder": "标明预测时点、标签延迟、共享的历史和需要留出的时间间隔。",
    "refs": [
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "River · 渐进式验证与标签延迟",
        "https://riverml.xyz/latest/api/evaluate/progressive-val-score/"
      ]
    ]
  },
  "2.1.1.13.1": {
    "title": "数据变换",
    "description": "哪些变换需要从数据估计参数？每次划分都要在该次拟合部分重新估计，再应用于相应留出数据。",
    "example": "内层交叉验证按每个内层训练折计算均值和标准差。固定方案后在外层训练数据上重新估计并保存参数，再变换外层测试数据。",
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
  "2.1.1.14.1": {
    "title": "数据混合方式",
    "description": "各来源在什么阶段、按什么比例出现？如何合并各任务损失？区分样本占比与任务损失系数。",
    "example": "逐条更新时按 3∶1 的比例轮换两种来源。小批量更新时可在每 32 条中取 24 条主任务记录和 8 条辅助记录，按另定的系数合并两项平均损失。",
    "placeholder": "列出各阶段的来源配额、缺失标签处理和任务损失系数。",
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
  "2.1.2.1.1": {
    "title": "待求解的数学问题",
    "description": "输入的矩阵、观测和未知量各是什么？应满足什么方程或优化目标？核对所选求解器与问题是否对应。",
    "example": "回归可给定特征矩阵和响应，求最小二乘系数。主成分分析可给定实对称协方差矩阵，求方差最大的正交方向。",
    "placeholder": "写明已知量、待求量和目标，或补充这里未列出的数学问题。",
    "refs": [
      [
        "SciPy · eigh 对称特征值分解与输入约束",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigh.html"
      ],
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ]
    ]
  },
  "2.1.2.1.2": {
    "title": "直接求解算法",
    "description": "哪种算法能求解上述数学问题？核对矩阵的形状、对称性和有效秩。每个方法名仅指本页给定的求解用途。",
    "example": "特征矩阵列满秩时，用 QR 分解求最小二乘解。",
    "refs": [
      [
        "SciPy · QR 分解及列主元置换",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.qr.html"
      ],
      [
        "SciPy · 线性最小二乘求解器及有效秩",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html"
      ],
      [
        "SciPy · eigh 对称特征值分解与输入约束",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigh.html"
      ]
    ]
  },
  "2.1.2.2.1": {
    "title": "参数更新方法",
    "description": "每次更新用哪些样本估计目标或梯度？算法是否还需要先前的动量、矩估计或其他状态？",
    "example": "普通梯度下降沿当前目标的负梯度方向更新。全批量时使用完整拟合集，小批量时用当前批次估计梯度，逐条更新时只用当前样本。",
    "refs": [
      [
        "动手学深度学习 · 随机与小批量梯度下降",
        "https://d2l.ai/chapter_optimization/sgd.html"
      ],
      [
        "PyTorch · Adam 更新公式及参数",
        "https://docs.pytorch.org/docs/2.9/generated/torch.optim.Adam.html"
      ]
    ]
  },
  "2.1.2.2.2": {
    "title": "更新步长",
    "description": "若算法用步长，初始值是多少？按更新步数、完整轮次还是验证指标调整？何时首次调整？",
    "example": "按完整轮次计，梯度下降第 1 至 10 轮取 0.01，每完成 10 轮乘 0.5。第 11 轮起为 0.005，第 21 轮起为 0.0025。",
    "refs": [
      [
        "动手学深度学习 · 随机与小批量梯度下降",
        "https://d2l.ai/chapter_optimization/sgd.html"
      ],
      [
        "PyTorch · Adam 更新公式及参数",
        "https://docs.pytorch.org/docs/2.9/generated/torch.optim.Adam.html"
      ]
    ]
  },
  "2.1.2.3.1": {
    "title": "候选结构与选择准则",
    "description": "哪些修改满足约束？如何按任务目标比较候选并处理并列最优？",
    "example": "分类树可最大化按子节点权重计算的基尼不纯度下降。采用平方误差的回归树可最大化切分前后加权残差平方和的下降。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ]
    ]
  },
  "2.1.2.4.1": {
    "title": "实例或原型的选择",
    "description": "推断时查询哪些实例或原型？怎样从训练数据计算它们，怎样对应到标签？",
    "example": "普通近邻保留各训练向量和标签。欧氏最近质心分类在训练集确定的特征变换后，按类别分别求均值，保存变换参数和质心到类别的映射。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "2.1.2.5.1": {
    "title": "需要累计的统计量",
    "description": "从每条记录提取哪些量，怎样将它们汇总为模型参数？",
    "example": "在相同条件和统计窗口内，累计事件发生次数与有效试验总次数。总次数大于零时，两者之比为经验发生概率。",
    "refs": [
      [
        "加州大学伯克利分校 CS 188 · 按转移计数估计条件概率",
        "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mbl.html"
      ]
    ]
  },
  "2.1.2.6.1": {
    "title": "推断对象",
    "description": "目标是单一总体参数、各组独立参数，还是组间共享信息的分层参数？哪些观测支持这些假设？",
    "example": "假定各批次共享同一合格率且给定该参数后试验独立，可合并各批合格数和抽检数。若存在系统性批间差异，考虑分批或分层估计。",
    "refs": [
      [
        "Kevin Davis Ross · Beta–二项共轭模型",
        "https://bookdown.org/kevin_davisross/stat415-handouts/beta-binomial.html"
      ]
    ]
  },
  "2.1.2.6.2": {
    "title": "后验计算方法",
    "description": "怎样计算或近似这个后验分布？",
    "example": "合格率采用 Beta 先验，观测采用二项分布，按合格数和不合格数直接更新 Beta 分布的两个参数。",
    "refs": [
      [
        "Kevin Davis Ross · Beta–二项共轭模型",
        "https://bookdown.org/kevin_davisross/stat415-handouts/beta-binomial.html"
      ]
    ]
  },
  "2.1.2.7.1": {
    "title": "确定价值估计或策略改进的目标",
    "description": "更新的是状态价值 V(s)、动作价值 Q(s,a) 还是策略本身？给定策略时，如何估计从某一状态开始的长期回报？",
    "example": "评价固定策略的 V(s) 时，对非终止转移用本次奖励加折扣后的下一状态价值作为单步目标。若任务真正终止，目标只含本次奖励。",
    "refs": [
      [
        "加州大学伯克利分校 CS 188 · 时序差分与策略评价",
        "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html"
      ]
    ]
  },
  "2.1.2.8.1": {
    "title": "子方法与交接顺序",
    "description": "首步需要哪些初始值？每步接收、更新并交付哪些量？怎样判断可以进入下一轮？",
    "example": "先初始化混合权重、均值和协方差。E 步给出样本数 × 分量数的责任度矩阵，每行和为 1。M 步据此更新参数，供下一轮 E 步使用。",
    "refs": [
      [
        "scikit-learn · Gaussian mixture models",
        "https://scikit-learn.org/stable/modules/mixture.html"
      ],
      [
        "斯坦福大学 CS 229 · EM 算法与似然的单调性",
        "https://cs229.stanford.edu/notes2020spring/cs229-notes8.pdf"
      ]
    ]
  },
  "2.2.1.1.1": {
    "title": "得到的参数",
    "description": "各项参数对应哪个输入或部件？按什么特征顺序、单位和尺度使用？请给一个可复算的输入及输出。",
    "example": "输入为温度 T，按训练集统计量定义 x = (T − 300 K) / (10 K)。预测式 ŷ = 1.2 + 0.8x，输出无量纲。T = 310 K 时，x = 1，ŷ = 2.0。",
    "placeholder": "列明特征顺序、单位、变换参数、系数和一条核对结果。",
    "refs": [
      [
        "scikit-learn｜模型持久化与复现实验所需资料",
        "https://scikit-learn.org/stable/model_persistence.html"
      ],
      [
        "scikit-learn · LinearRegression",
        "https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html"
      ]
    ]
  },
  "2.2.1.2.1": {
    "title": "学到的结构",
    "description": "模型学到哪些节点、连接或规则？对分支结构，阈值相等时走哪一支，各分支返回什么结果？",
    "example": "根节点按温度分裂。T ≤ 320 K 时预测甲类，T > 320 K 时预测乙类。分别输入 319、320 和 321 K，预期依次得到甲、甲和乙。",
    "refs": [
      [
        "scikit-learn｜决策树的分裂规则与叶节点",
        "https://scikit-learn.org/stable/auto_examples/tree/plot_unveil_tree_structure.html"
      ]
    ]
  },
  "2.2.1.3.1": {
    "title": "保留下来的实例或原型",
    "description": "推断时读取哪些实例或原型？这些向量采用什么特征尺度，按哪种距离或相似度比较？",
    "example": "最近质心分类器保存三个类别的质心向量和类别名。按训练时的尺度变换新样本，用欧氏距离寻找最近的质心。",
    "refs": [
      [
        "scikit-learn｜NearestCentroid 的类别与质心",
        "https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestCentroid.html"
      ]
    ]
  },
  "2.2.1.4.1": {
    "title": "表示的维度与含义",
    "description": "获得了哪些表示？每个对象的坐标有几维？哪些量定义映射，哪些量是样本应用映射后的结果？",
    "example": "PCA 保留两条主轴，每个样品投影得到两个得分。按训练时的特征顺序、均值和所用的缩放参数处理新样品，再投影到同一组主轴上。",
    "refs": [
      [
        "scikit-learn · PCA",
        "https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html"
      ]
    ]
  },
  "2.2.1.5.1": {
    "title": "后验结果的表示",
    "description": "保留了哪些分布参数、样本或权重？给出所用观测模型、后验表示及适用的诊断结果。",
    "example": "给定共同合格率 p，各件产品的结果条件独立。若 p 的先验为 Beta(1, 1)，观测到 7 件合格、3 件不合格，则后验为 Beta(8, 4)。",
    "refs": [
      [
        "明尼苏达大学 Geyer｜二项观测与 Beta 后验",
        "https://www.stat.umn.edu/geyer/s06/5102/examp/potmed.html"
      ]
    ]
  },
  "2.2.1.6.1": {
    "title": "学到的决策信息",
    "description": "本次实际估计的是状态价值、动作价值，还是策略？请记录回报的计算方式、后续策略及表项或函数的含义。",
    "example": "用 TD(0) 评价给定策略 π，每个状态只保留一个 Vπ(s)，估计从该状态起继续执行 π 的预期折扣回报。另需记录折扣因子和终止条件。",
    "placeholder": "写明估计对象、策略、折扣因子和一条表项的含义。",
    "refs": [
      [
        "OpenAI Spinning Up，回报、轨迹和策略",
        "https://spinningup.openai.com/en/latest/spinningup/rl_intro.html"
      ]
    ]
  },
  "2.2.1.7.1": {
    "title": "各部件及组合方式",
    "description": "哪些部件组成同一个模型？请说明连接顺序、组合公式以及怎样核对一次完整预测。",
    "example": "随机森林回归模型包含 100 棵树。对同一个输入求出 100 个预测值，取算术平均并与整片森林的输出核对。",
    "refs": [
      [
        "scikit-learn · RandomForestRegressor",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html"
      ]
    ]
  },
  "2.2.1.8.1": {
    "title": "异常经过与可恢复性",
    "description": "异常如何影响训练或推断？根据什么判定没有可用状态？区分观察到的现象与已经查明的原因。",
    "example": "第 12 次更新后损失首次出现 NaN，随后预测也为 NaN。此前没有保存可恢复的有效权重。触发原因尚未查明。",
    "placeholder": "说明为何无法继续使用本次模型，尚不清楚的原因可标明待查。",
    "refs": [
      [
        "PyTorch｜保存与加载模型、检查点和最优权重",
        "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html"
      ]
    ]
  },
  "2.2.2.1.1": {
    "title": "完成标志",
    "description": "如何确认算法完成全部规定步骤？完成后还应核验哪些与解的质量有关的量？",
    "example": "最小二乘求解器正常返回，系数齐全且有限。另查有效秩与残差，对无约束普通最小二乘还可检查 Aᵀ(Ax−b) 在给定容差内是否接近零。",
    "refs": [
      [
        "SciPy · 线性最小二乘求解器及有效秩",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html"
      ]
    ]
  },
  "2.2.2.2.1": {
    "title": "监测量、尺度和阈值",
    "description": "怎样定义监测量及其尺度？接近零时怎样处理？连续满足几次才停止？",
    "example": "对无量纲目标 f，若 |fₜ−fₜ₋₁| / max(1, |fₜ|, |fₜ₋₁|) 连续 3 次小于 0.0001，则结束迭代。此处阈值仅作示例，需按问题尺度和所需精度设定。",
    "refs": [
      [
        "SciPy｜L-BFGS-B 的停止条件与数值尺度",
        "https://docs.scipy.org/doc/scipy/reference/optimize.minimize-lbfgsb.html"
      ]
    ]
  },
  "2.2.2.3.1": {
    "title": "验证早停的计数规则",
    "description": "什么情况算作一次有效改善？何时清零等待计数？与预算等其他停止条件同时使用时怎样处理？",
    "example": "分类任务每轮检查一次验证准确率。首轮建立基准，此后仅当准确率比基准高出至少 0.5 个百分点时更新基准并清零计数。连续 10 次未达要求或达到轮数上限时停止，以先触发者为准。",
    "placeholder": "补充计数起点、重置条件及与其他停止条件的先后关系。",
    "refs": [
      [
        "Keras｜EarlyStopping 的监测、等待及权重恢复",
        "https://keras.io/api/callbacks/early_stopping/"
      ]
    ]
  },
  "2.2.2.4.1": {
    "title": "预算上限",
    "description": "预算上限和计量单位是什么？按轮计算时，一轮包括多少样本或更新？恢复训练时怎样累计？",
    "example": "每轮固定更新 200 次，最多 100 轮，共 20 000 次更新。若从第 8 000 次更新处恢复，剩余预算为 12 000 次。"
  },
  "2.2.2.5.1": {
    "title": "状态标识与恢复核对",
    "description": "怎样唯一标识要保留的结果？如何在加载后确认所用版本和预测结果一致？",
    "example": "按运行编号和更新步保存检查点，另记实际停止轮和文件位置。若第 40 轮停止、恢复第 31 轮权重，则分别标明两个轮次，并用固定输入复查加载前后的预测。",
    "placeholder": "补充命名、存放和恢复核对规则，实际送验对象另行登记。",
    "refs": [
      [
        "PyTorch｜保存与加载模型、检查点和最优权重",
        "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html"
      ],
      [
        "Keras｜EarlyStopping 的监测、等待及权重恢复",
        "https://keras.io/api/callbacks/early_stopping/"
      ]
    ]
  },
  "2.2.2.6.1": {
    "title": "候选比较规则",
    "description": "使用哪一版验证数据，按什么指标和方向选择候选？若得分并列，怎样处理？如何追溯每个候选的得分及入选版本？",
    "example": "在固定验证集上比较同一回归目标的 MAE，越小越好。若得分相同，选较早的检查点。按运行编号和轮次保存评分表，标明入选项。",
    "placeholder": "记录验证集版本、指标、方向、并列规则和候选评分表的位置。",
    "refs": [
      [
        "PyTorch｜保存与加载模型、检查点和最优权重",
        "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.2.2.7.1": {
    "title": "纳入的状态与组合规则",
    "description": "按哪些规则纳入候选、赋予权重，并核对整套组合的一次预测？",
    "example": "对同一输入，三个回归模型的预测先还原为同一目标和单位，再取等权平均。若输出为 1、2、3 eV，组合结果应为 2 eV。",
    "refs": [
      [
        "scikit-learn｜VotingRegressor 的预测聚合",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingRegressor.html"
      ]
    ]
  },
  "2.2.2.8.1": {
    "title": "重拟合前锁定方案",
    "description": "哪些设置在选模后固定？若开发阶段使用验证早停，重拟合时怎样保证监测样本不参与该阶段的拟合？",
    "example": "选模后固定正则化强度和更新次数。若把原验证集并入训练，就按固定预算停止，不再用它独立监测。若仍需验证早停，则另留验证子集。最终测试集始终单独保留。",
    "placeholder": "写明固定设置及验证数据用途发生变化后的处理方式。",
    "refs": [
      [
        "Keras｜EarlyStopping 的监测、等待及权重恢复",
        "https://keras.io/api/callbacks/early_stopping/"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ],
      [
        "scikit-learn｜GridSearchCV 的重新拟合策略",
        "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html"
      ]
    ]
  }
});
