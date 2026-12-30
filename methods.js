Object.assign(window.modelNodes, {
  "1.1.1.1.1.1": {
    "title": "独热编码",
    "description": "类别没有自然数值顺序时，可用独热编码表示。此例保留全部类别列，不合并稀有类别。",
    "implementation": "仅用训练集拟合 OneHotEncoder，保存各字段的类别顺序、是否删列、是否合并稀有类别及未知类别处理规则。",
    "check": "在上述完整编码下，同一字段的两个已知类别应激活不同列。再输入一个未见类别，核对是否按约定报错或回退。验证、测试和部署沿用同一列顺序。",
    "refs": [
      [
        "scikit-learn · OneHotEncoder",
        "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html"
      ]
    ]
  },
  "1.1.1.1.1.2": {
    "title": "数值标准化",
    "description": "连续特征单位或量级差别较大，且所用方法会受特征尺度影响。",
    "implementation": "用训练集各数值列的均值和标准差做变换，保存变换参数。交叉验证时在每折的训练部分单独拟合，验证部分沿用该折的参数。",
    "check": "核对非恒定训练列变换后的均值约为 0、标准差约为 1。恒定列单独处理，避免除以零。",
    "refs": [
      [
        "scikit-learn · StandardScaler",
        "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html"
      ],
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "1.1.1.2.1.1": {
    "title": "一个采样时刻作为一个元素",
    "description": "一个位置对应固定间隔的一次观测。若有多个同步通道，用同一向量记录该时刻的各通道值。",
    "implementation": "按设备和时间排列读数，把每分钟的温度和压力作为一个元素。若有缺测，保留其时间位置和缺测标记。",
    "check": "核对窗口首尾、缺测位置和设备编号，窗口不得跨设备。用于预测时再比对最后输入时刻、做出预测的时点和目标时刻，所有观测和插补依据都应在预测时可得。",
    "refs": [
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ],
      [
        "scikit-learn · TimeSeriesSplit",
        "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html"
      ]
    ]
  },
  "1.1.1.5.1.1": {
    "title": "带键类型的分子图",
    "description": "目标受原子及其化学连接关系影响，已有原子和成键记录。",
    "implementation": "构建原子特征表与键表，保存每条键的两端索引和键类型。对芳香体系，统一芳香性判定规则及键级表示。",
    "check": "重编号后同步更新原子表和边表，再用逆置换对齐原子编号。比对节点属性和带类型的连接关系。无向键交换两端不改变其含义。",
    "refs": [
      [
        "RDKit Book · 芳香性模型与规则",
        "https://www.rdkit.org/docs/RDKit_Book.html"
      ]
    ]
  },
  "1.1.1.5.1.2": {
    "title": "截断半径原子邻居图",
    "description": "以原子为节点，连接距离小于截断半径的邻居。周期体系中，同一个原子的不同晶胞镜像可分别成为邻居。",
    "implementation": "按坐标、晶胞、周期标记和截断半径搜索邻居。每条边保存起点 i、终点 j 和整数平移 (u,v,w)。用 rⱼ − rᵢ + u·a + v·b + w·c 复算位移，其中 a、b、c 是晶胞矢量。排除零位移的自身连接，保留截断内不同的周期镜像。",
    "check": "取边长 10 Å、各轴与笛卡尔轴平行的立方晶胞，两原子坐标为 (0.1,0,0) 和 (9.9,0,0) Å。截断为 0.5 Å。仅沿 a 周期时最近距离为 0.2 Å，应连边。关闭周期后距离为 9.8 Å，应断边。再用单原子晶胞，仅沿长 2 Å 的 a 轴周期，截断为 2.1 Å。完整有向邻居表应有两条自身镜像边，平移分别为 (1,0,0) 和 (−1,0,0)，无零平移自身边。",
    "source": "https://mace-docs.readthedocs.io/en/latest/guide/training.html#cutoff-radius",
    "sourceLabel": "MACE 截断半径说明",
    "reference": "https://ase.gitlab.io/ase/ase/neighborlist.html#ase.neighborlist.primitive_neighbor_list",
    "referenceLabel": "ASE 周期邻居表与晶胞位移",
    "refs": [
      [
        "ASE · 周期邻居表与晶胞平移",
        "https://ase.gitlab.io/ase/ase/neighborlist.html#ase.neighborlist.primitive_neighbor_list"
      ],
      [
        "MACE · 截断半径与消息传递",
        "https://mace-docs.readthedocs.io/en/latest/guide/training.html#cutoff-radius"
      ]
    ]
  },
  "1.1.1.5.1.2.1": {
    "title": "设置周期性边界条件",
    "description": "按坐标、晶胞、周期标记和截断半径搜索邻居。每条边保存起点 i、终点 j 和整数平移 (u,v,w)。用 rⱼ − rᵢ + u·a + v·b + w·c 复算位移，其中 a、b、c 是晶胞矢量。排除零位移的自身连接，保留截断内不同的周期镜像。",
    "check": "取边长 10 Å、各轴与笛卡尔轴平行的立方晶胞，两原子坐标为 (0.1,0,0) 和 (9.9,0,0) Å。截断为 0.5 Å。仅沿 a 周期时最近距离为 0.2 Å，应连边。关闭周期后距离为 9.8 Å，应断边。再用单原子晶胞，仅沿长 2 Å 的 a 轴周期，截断为 2.1 Å。完整有向邻居表应有两条自身镜像边，平移分别为 (1,0,0) 和 (−1,0,0)，无零平移自身边。",
    "choiceLabel": "这组结构采用哪类边界条件？",
    "refs": [
      [
        "ASE · 周期邻居表与晶胞平移",
        "https://ase.gitlab.io/ase/ase/neighborlist.html#ase.neighborlist.primitive_neighbor_list"
      ],
      [
        "ASE · 邻居表实现中的自身镜像保留条件",
        "https://ase.gitlab.io/ase/_modules/ase/neighborlist.html"
      ]
    ]
  },
  "1.1.1.5.1.2.1.1": {
    "title": "孤立体系（无周期）",
    "description": "关闭三个方向的周期性。仅在输入的原子之间搜索邻居。固定笛卡尔坐标和截断半径，增大空盒时不缩放原子位置，邻接关系应保持不变。",
    "refs": [
      [
        "ASE · 周期邻居表与晶胞平移",
        "https://ase.gitlab.io/ase/ase/neighborlist.html#ase.neighborlist.primitive_neighbor_list"
      ],
      [
        "ASE · Atoms 的晶胞轴、周期性与原子力",
        "https://ase.gitlab.io/ase/ase/atoms.html"
      ]
    ]
  },
  "1.1.1.5.1.2.1.2": {
    "title": "周期体系（指定重复方向）",
    "description": "按晶胞矢量 a、b、c 标记周期方向，至少指定一个。体相晶体通常三向周期。斜晶胞的矢量不一定与笛卡尔轴平行。逐一核对跨周期边界的镜像位移，非周期方向的平移系数应为零。",
    "refs": [
      [
        "ASE · Atoms 的晶胞轴、周期性与原子力",
        "https://ase.gitlab.io/ase/ase/atoms.html"
      ]
    ]
  },
  "1.2.1.1.1.1": {
    "title": "线性回归",
    "description": "恒等连接让连续响应的条件均值直接等于特征加权和加截距。若采用高斯响应模型，另需约定误差方差。",
    "implementation": "把每个样本作为特征矩阵的一行，将连续响应按相同行序排列，按最小二乘拟合系数和截距。",
    "check": "对一条样本沿用拟合时的特征变换和列顺序，手算特征加权和加截距，与模型预测核对。",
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
  "1.2.1.1.1.2": {
    "title": "二项逻辑回归",
    "description": "每个观测对应一个二元响应。logit 连接将正类对数几率写成特征的线性组合，正类概率也可用于排序或按阈值分类。",
    "implementation": "指定正类，最大化二项对数似然或等价地最小化二分类交叉熵，另记正则项。若采用迭代加权最小二乘，说明每步的权重和工作响应。直接对标签做一次普通最小二乘不能替代逻辑回归拟合。",
    "check": "核对正类概率对应的列，手算 p=1/(1+exp(−(wᵀx+b)))。若输出标签，另核对决策阈值及其选择依据。",
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ],
      [
        "scikit-learn · log_loss",
        "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html"
      ]
    ]
  },
  "1.2.1.1.1.3": {
    "title": "泊松回归",
    "description": "观测是固定暴露量下的非负整数计数。采用泊松响应和对数连接，估计的条件均值为正数，可以带小数。",
    "implementation": "在等长时间窗内记录计数，用对数连接拟合均值。若观察时长不同且期望计数与时长成正比，可在计数模型中加入对数时长作为固定偏移项。",
    "check": "核对真实目标均为非负整数，预测均值为正，并检查误差是否随拟合值系统变化。",
    "refs": [
      [
        "scikit-learn · Linear Models",
        "https://scikit-learn.org/stable/modules/linear_model.html"
      ]
    ]
  },
  "1.2.1.2.1.1": {
    "title": "分类树的基尼划分",
    "description": "样本带离散类别标签，每次分裂希望减少子节点中的类别混杂。",
    "implementation": "记节点中各类占比为 pₖ，基尼不纯度 G=1−∑ₖpₖ²。等权时按样本数计算占比，带权时按各类的权重和计算。选择加权不纯度下降最大的合法切分，叶节点取占比最高的类别。",
    "check": "对一个父节点，分别计算父、左、右节点的 G 和总权重 W。用 G父−(W左G左+W右G右)/W父 复算该节点的局部下降量。等权时每条样本权重取 1。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ],
      [
        "scikit-learn · DecisionTreeClassifier",
        "https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html"
      ]
    ]
  },
  "1.2.1.2.1.2": {
    "title": "回归树的平方误差划分",
    "description": "输出为连续数值，希望同一叶节点内的响应尽量接近。",
    "implementation": "在满足最小叶样本数等约束的切分中，分别按左右子节点的均值计算残差，选择两侧残差平方和合计最小的切分。若样本带权，改用加权均值和加权残差平方和。叶节点用相应均值预测。",
    "check": "取一条训练记录，沿条件找到其叶节点，用该叶所有训练目标和对应权重复算预测值。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ]
    ]
  },
  "1.2.1.3.1.1": {
    "title": "线性核",
    "description": "样本可以表示为同维向量，希望按内积度量相似关系。",
    "implementation": "对每对特征向量计算内积，得到训练核矩阵。",
    "check": "抽取样本对复算内积，并核对同一训练集上的核矩阵是否对称。查询集与训练集之间的矩形核矩阵只需核对行列对应关系和内积。",
    "refs": [
      [
        "scikit-learn · Pairwise metrics, Affinities and Kernels",
        "https://scikit-learn.org/stable/modules/metrics.html"
      ]
    ]
  },
  "1.2.1.3.1.2": {
    "title": "径向基函数核（RBF）",
    "description": "数值特征具有可解释的距离关系，较近的样本应更相似。",
    "implementation": "使用高斯核 K(x,z)=exp(−γ‖x−z‖²)，取 γ>0。每个验证折只用相应训练部分估计特征尺度，再将同一变换用于验证部分，按验证表现选择 γ。",
    "check": "核对 K(x,x)≈1。固定 γ，选取不会使核值下溢至零的两组距离，确认距离增加时核值减小。",
    "refs": [
      [
        "scikit-learn · Pairwise metrics, Affinities and Kernels",
        "https://scikit-learn.org/stable/modules/metrics.html"
      ],
      [
        "scikit-learn · 预测时可用信息与数据泄漏",
        "https://scikit-learn.org/stable/common_pitfalls.html"
      ]
    ]
  },
  "1.2.1.4.1.1": {
    "title": "欧氏距离近邻",
    "description": "数值特征可比较，预测应参考空间中相近的个体。",
    "implementation": "保存标准化参数、训练向量和标签。查询时沿用同一变换，按欧氏距离取最近的 k 个实例。k 为正整数，不能超过可选实例数。事先约定第 k 位等距时的取舍规则。",
    "check": "在小训练集上手算查询点到全部候选的距离，按约定处理等距情况，核对返回的实例及次序。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ],
      [
        "scikit-learn · StandardScaler",
        "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html"
      ]
    ]
  },
  "1.2.1.4.1.2": {
    "title": "欧氏距离与类别质心",
    "description": "每类只保留一个均值向量作为原型。此方案对各类按相同规则比较欧氏距离。",
    "implementation": "求每类训练向量的算术均值，为新样本计算到各均值的欧氏距离，取最近的一类。",
    "check": "在相同的特征空间内，将某个已知质心直接用于距离计算。若各质心互不重合，应返回这个质心所属的类别。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ]
    ]
  },
  "1.2.1.5.1.1": {
    "title": "多层感知机（MLP）",
    "description": "一条样本可用定长特征向量描述，需要拟合非线性关系。",
    "implementation": "建立输入层、带非线性激活的全连接隐藏层及与任务匹配的输出层。",
    "check": "输入 B 个样本，核对输出的批次维为 B，并逐一检查每个样本的目标形状。再用极小训练集检查损失能否下降。",
    "refs": [
      [
        "scikit-learn · Neural network models (supervised)",
        "https://scikit-learn.org/stable/modules/neural_networks_supervised.html"
      ]
    ]
  },
  "1.2.1.5.1.2": {
    "title": "卷积神经网络（CNN）",
    "description": "图像或一维信号的局部邻域有意义，类似特征可能出现在不同位置。",
    "implementation": "用共享卷积核提取局部特征，再接与分类或回归任务匹配的输出层。",
    "check": "对图案做整数平移，只比较步幅为 1 的单个卷积层中远离填充边界的位置，检查响应是否相应平移。",
    "refs": [
      [
        "Goodfellow 等 · Deep Learning 第 9 章卷积网络",
        "https://www.deeplearningbook.org/contents/convnets.html"
      ]
    ]
  },
  "1.2.1.5.1.3": {
    "title": "Transformer 编码器",
    "description": "序列中不同位置需要互相参考，任务允许读取整个输入序列。",
    "implementation": "将序列元素、位置表示和填充掩码送入编码器。若用于自回归生成，编码器可读取完整源序列，预测下一目标词元时只能读取已知的目标前缀。",
    "check": "关闭随机失活，追加已屏蔽的填充位置，核对有效位置的输出近似不变。若自回归生成目标序列，再固定源序列和目标前缀，修改当前及后续目标标签，检查当前预测不受影响。",
    "refs": [
      [
        "Vaswani 等 · Attention Is All You Need",
        "https://arxiv.org/html/1706.03762v7"
      ],
      [
        "PyTorch · TransformerEncoderLayer",
        "https://docs.pytorch.org/docs/2.12/generated/torch.nn.TransformerEncoderLayer.html"
      ]
    ]
  },
  "1.2.1.5.1.4": {
    "title": "等变消息传递原子势（MACE）",
    "description": "此处采用 MACE 从原子结构预测能量与力。若结构来自序列或其他表示，需说明如何还原元素和坐标，并核对晶胞与周期信息。变更输入后应重新核对这些条件。",
    "implementation": "核对元素、原子顺序、三维坐标和长度单位。周期体系还需晶胞和各轴周期标记。按截断半径构建邻居图，用高阶等变消息更新原子特征。将原子能量贡献求和得到总能量，对坐标取负梯度得到力。",
    "check": "将同一结构和周期晶胞一起旋转。若有外场或方向约束，先明确它们如何变换。在约定容差内检查能量不变、原子力同步旋转。预测精度另用独立留出构型的参考能量和力评价。",
    "excludedReason": "本例的 MACE 原子势需要具体构型。若整条流程无外部条件，请说明上游如何生成构型并将其传给势能模型。",
    "excludesAll": [
      "1.1.1.8"
    ],
    "source": "https://arxiv.org/abs/2206.07697",
    "sourceLabel": "MACE 原始论文",
    "reference": "https://github.com/ACEsuit/mace",
    "referenceLabel": "MACE 作者提供的实现",
    "refs": [
      [
        "Batatia 等 · MACE 高阶等变消息传递原始论文",
        "https://arxiv.org/abs/2206.07697"
      ],
      [
        "MACE · 官方训练指南",
        "https://mace-docs.readthedocs.io/en/latest/guide/training.html"
      ]
    ]
  },
  "1.2.1.5.1.4.1": {
    "title": "构建原子势并检验能量与力的一致性",
    "description": "核对元素、原子顺序、三维坐标和长度单位。周期体系还需晶胞和各轴周期标记。按截断半径构建邻居图，用高阶等变消息更新原子特征。将原子能量贡献求和得到总能量，对坐标取负梯度得到力。",
    "check": "将同一结构和周期晶胞一起旋转。若有外场或方向约束，先明确它们如何变换。在约定容差内检查能量不变、原子力同步旋转。预测精度另用独立留出构型的参考能量和力评价。",
    "refs": [
      [
        "Batatia 等 · MACE 高阶等变消息传递原始论文",
        "https://arxiv.org/abs/2206.07697"
      ],
      [
        "MACE · 官方实现中的 compute_forces",
        "https://raw.githubusercontent.com/ACEsuit/mace/main/mace/modules/utils.py"
      ],
      [
        "ASE · Atoms 的晶胞轴、周期性与原子力",
        "https://ase.gitlab.io/ase/ase/atoms.html"
      ]
    ]
  },
  "1.2.1.5.1.4.1.1": {
    "title": "用能量差分独立核验力",
    "description": "选一个力分量明显非零的原子，从同一构型出发只沿该坐标分别移动 +h 和 −h。固定其他坐标、晶胞和模型，不做结构优化。用与模型力对应的总能量计算 −[E(+h)−E(−h)]/(2h)，与该力分量对照。",
    "refs": [
      [
        "ASE · 原子力和应力的有限差分实现",
        "https://ase.gitlab.io/ase/_modules/ase/calculators/fd.html"
      ],
      [
        "MACE · 官方实现中的 compute_forces",
        "https://raw.githubusercontent.com/ACEsuit/mace/main/mace/modules/utils.py"
      ]
    ]
  },
  "1.2.1.5.1.4.1.1.1": {
    "title": "检查位移步长是否合适",
    "description": "将位移步长逐次减半，例如依次用 0.01、0.005、0.0025 Å。记录各步长的差分力与偏差，查看是否存在稳定区间。若步长缩小后波动增大，核对起始构型并尝试提高能量计算精度。",
    "refs": [
      [
        "SciPy · derivative 步长与数值精度",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.differentiate.derivative.html"
      ]
    ]
  },
  "1.2.1.5.1.4.1.2": {
    "title": "核对力与坐标的单位和方向",
    "description": "总能量用 eV、位移用 Å 时，差分力的单位为 eV/Å。核对原子编号、轴向和负号。单个分量只报绝对差。汇总多个分量时列明构型、原子、分量与总数，并报告最大绝对差和平均绝对差。",
    "refs": [
      [
        "ASE · 原子力和应力的有限差分实现",
        "https://ase.gitlab.io/ase/_modules/ase/calculators/fd.html"
      ]
    ]
  },
  "1.2.1.6.1.1": {
    "title": "样条回归",
    "description": "连续输入的响应随变量平滑弯曲，可用分段多项式表示。",
    "implementation": "在训练数据范围内选定样条次数和结点，将输入变成基函数列，再拟合各列系数。记录边界条件，以及超出训练范围后如何外推或拒绝预测。",
    "check": "从两侧逐渐靠近内部结点，比较左右函数值。若要求一阶或更高阶导数连续，逐阶核对直至要求的阶数。",
    "refs": [
      [
        "scikit-learn · SplineTransformer",
        "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html"
      ]
    ]
  },
  "1.2.1.7.2.1": {
    "title": "高斯混合模型",
    "description": "连续观测可来自多个分布，且数据没有明确的来源标签。",
    "implementation": "指定成分数及协方差形式。成分标签服从类别分布，给定标签后观测服从相应高斯分布。可用 EM 估计混合权重、均值和协方差。",
    "check": "检查各权重非负且总和约为 1，每个样本的成分后验概率之和约为 1。按成分汇总后验概率作为有效样本数，检查协方差是否近于奇异。若拟合退化，记录原因，调整正则化、初值或成分数后重新拟合。",
    "refs": [
      [
        "scikit-learn · Gaussian mixture models",
        "https://scikit-learn.org/stable/modules/mixture.html"
      ]
    ]
  },
  "1.2.1.8.1.1": {
    "title": "主成分分析（PCA）",
    "description": "希望用少数正交方向表示连续数据，并尽量保留方差。",
    "implementation": "按训练集均值中心化数据，用奇异值分解选主方向。例如事先约定保留 95% 的训练方差，就取首次达到该比例的 k 个方向。",
    "check": "对同一中心化训练矩阵，检查主方向近似正交，按顺序增加保留方向时重建平方误差应不升高。若用于预测，另在验证集比较各候选维数的预测效果。",
    "refs": [
      [
        "scikit-learn · Decomposing signals in components",
        "https://scikit-learn.org/stable/modules/decomposition.html"
      ],
      [
        "scikit-learn · PCA",
        "https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html"
      ]
    ]
  },
  "1.2.1.8.1.2": {
    "title": "非负矩阵分解（NMF）",
    "description": "用非负成分相加解释样本。送入 NMF 的矩阵 X 必须逐项非负。同一非恒定列减去自身均值后必有负数，不能直接用于 NMF。",
    "implementation": "若 X 有 n 个样本和 p 个特征，先选成分数 k，再拟合 n×k 的权重矩阵 W 与 k×p 的成分矩阵 H，使 WH 逼近 X。",
    "check": "核对实际分解矩阵的最小值和预处理顺序。若有负数，先核实其物理含义并重新选择变换或分解方法。核对 W、H 的形状和非负性，按相同指标比较候选成分数。",
    "refs": [
      [
        "scikit-learn · StandardScaler",
        "https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html"
      ],
      [
        "scikit-learn · Decomposing signals in components",
        "https://scikit-learn.org/stable/modules/decomposition.html"
      ]
    ]
  },
  "1.2.1.9.1.1": {
    "title": "限制运算符的符号回归",
    "description": "希望从数值样本寻找可阅读的显式公式，有可用变量及运算符清单。",
    "implementation": "先限定变量、运算及表达式复杂度，在开发数据上搜索并选定公式。用于最终检验的数据单独保留。",
    "check": "用独立测试样本代入公式，复核误差和量纲。若要保证整个范围内无奇点，需另用解析或区间方法检查分母，并注明可保证的范围。有限测试点不能证明整个区间安全。",
    "refs": [
      [
        "PySR · Features and Options",
        "https://ai.damtp.cam.ac.uk/pysr/v1.5.9/options"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "1.2.1.10.1.1": {
    "title": "一级动力学模型",
    "description": "在给定条件下，浓度下降速率可近似看作与当前浓度成正比。",
    "implementation": "给定初始浓度，按 c(t)=c₀exp(−kt) 拟合轨迹中的速率常数 k。",
    "check": "若 t 以秒计，k 应以 s⁻¹ 计，kt 无量纲。比较未参与拟合时刻的预测与实测浓度。若要判断能否推广到其他批次或条件，另留出相应批次或条件的轨迹。",
    "refs": [
      [
        "OpenStax Chemistry 2e · Integrated Rate Laws",
        "https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws"
      ]
    ]
  },
  "1.2.1.11.1.1": {
    "title": "随机森林回归示例",
    "description": "组合多棵回归树，利用样本或候选特征的随机性降低预测波动。分类森林还需注明按树投票还是先平均类别概率。",
    "implementation": "记录树的数量、是否自助采样和每次切分的候选特征数。若候选数小于特征总数，各节点随机抽取候选子集。本例取各树回归预测的算术平均。",
    "check": "对同一个回归样本取各树预测的算术平均值，核对它与森林预测一致。",
    "refs": [
      [
        "scikit-learn · RandomForestRegressor",
        "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html"
      ],
      [
        "scikit-learn · Ensemble learning",
        "https://scikit-learn.org/stable/modules/ensemble.html"
      ]
    ]
  },
  "1.2.1.11.1.2": {
    "title": "残差修正模型",
    "description": "已有机理模型提供基线，但训练数据表明它存在可学习的系统误差。",
    "implementation": "核对成对记录的输入、单位和参考零点，在训练数据上以“参考值减去机理预测”为目标拟合修正量。推断时将修正量加回机理预测。",
    "check": "在独立数据上比较机理基线和“基线加修正”的误差，检验修正是否带来改善。",
    "refs": [
      [
        "Ramakrishnan 等 · Δ-Machine Learning",
        "https://arxiv.org/abs/1503.04987"
      ]
    ]
  },
  "1.2.2.4.2.1": {
    "title": "变量消元",
    "description": "离散贝叶斯网络的结构与条件概率表已知，候选消元顺序下的中间表可以存储和计算。",
    "implementation": "固定证据。依次对每个待消去变量，先相乘所有含它的因子，再对该变量求和。将剩余因子相乘，核对总概率为正后归一化。",
    "check": "在小图上枚举全部状态并对照后验。若归一化分母为零，先排查数值下溢。确认该证据在模型下不可能时，停止计算并说明该条件后验未定义。",
    "refs": [
      [
        "Poole 与 Mackworth · Exact Probabilistic Inference",
        "https://artint.info/3e/html/ArtInt3e.Ch9.S5.html"
      ]
    ]
  },
  "1.2.2.9.1.1": {
    "title": "逐步枚举并按同构去重",
    "description": "要求列全有限范围内的无标号无环烷烃骨架。",
    "implementation": "从单个碳开始。对每棵已有碳树，逐个尝试把一个新碳连到每个度小于 4 的节点，每轮按图同构去重。任何含两个及以上碳的合法碳树都能删去一片叶子得到更小的合法树，逆向扩展因此可覆盖全部骨架。",
    "check": "检查每个骨架连通、无环且最大度数不超过 4。碳数为 6、7、8 时应分别有 5、9、18 种互不同构的骨架。这些算例用于检查实现，完整性的依据是删叶与逆向扩展。",
    "refs": [
      [
        "Wolfram MathWorld · Alkane Graph",
        "https://mathworld.wolfram.com/AlkaneGraph.html"
      ]
    ]
  },
  "1.3.2.1.1.1": {
    "title": "均方误差（MSE）",
    "description": "连续数值预测，较大偏差应受到更大的惩罚。",
    "implementation": "对齐预测和目标，按掩码保留有效分量，取平方差的平均。结构大小不同时，逐分量平均与先在各结构内平均再按结构等权会给出不同权重。",
    "check": "真实值 [1,3]、预测值 [2,1] 的等权 MSE 应为 2.5。核对分母仅计入有效分量，结构等权时另核对有效结构数。",
    "refs": [
      [
        "PyTorch 2.8，MSELoss 与平均方式",
        "https://docs.pytorch.org/docs/2.8/generated/torch.nn.MSELoss.html"
      ],
      [
        "Batatia 等，MACE 等变消息传递与能量和力损失函数",
        "https://arxiv.org/pdf/2206.07697"
      ]
    ]
  },
  "1.3.2.1.1.2": {
    "title": "二分类交叉熵",
    "description": "预测二元事件的概率，也可逐项处理多标签任务中的二元目标。",
    "implementation": "网络输出原始分数时，用接收 logits 的二元交叉熵，输入端不再做 sigmoid。多个标签分别计算，说明有效项和平均方式。",
    "check": "对正类标签，以自然对数计算未加权损失。正类概率由 0.6 增至 0.9 时，损失应从约 0.511 降到 0.105。这里用概率核对数值。",
    "refs": [
      [
        "PyTorch 2.8，BCEWithLogitsLoss",
        "https://docs.pytorch.org/docs/2.8/generated/torch.nn.BCEWithLogitsLoss.html"
      ]
    ]
  },
  "1.3.2.5.1.1": {
    "title": "K 均值准则",
    "description": "给定簇数，以最小化簇内平方欧氏距离之和为目标。先确认特征尺度和距离适用。交替更新可能收敛到局部最优解。",
    "implementation": "初始化各簇中心，将每个样本分配给最近中心，再用各簇样本均值更新中心。交替执行至满足停止条件，记录初始化和空簇处理规则。",
    "check": "无空簇且未重置中心时，完整一轮更新后目标值应在数值容差内不升高。比较多次初始化的最终目标值和分组稳定性。",
    "refs": [
      [
        "scikit-learn · 聚类方法的归纳与直推特性",
        "https://scikit-learn.org/stable/modules/clustering.html"
      ]
    ]
  },
  "2.1.2.1.1.1": {
    "title": "普通最小二乘与加权扩展",
    "description": "用线性预测拟合数值响应。普通最小二乘最小化残差平方和。若各观测的平方损失系数不同，则使用加权最小二乘。",
    "implementation": "设计矩阵 A 每行对应一条观测，响应为 b。需要截距时加入全 1 列，等权时求使 ‖Ax−b‖² 最小的系数 x。若损失权重 wᵢ≥0，将 A 的第 i 行（含截距列）和 bᵢ 同乘 √wᵢ，再求解。重采样频次与显式损失权重分开记。",
    "check": "特征 [0,1,2]、响应 [1,3,5] 的等权拟合应得到截距 1、斜率 2。仅拟合截距且响应 [0,2] 时，等权解为 1，权重 [1,3] 时为 1.5。",
    "refs": [
      [
        "statsmodels · 加权最小二乘 WLS",
        "https://www.statsmodels.org/stable/generated/statsmodels.regression.linear_model.WLS.html"
      ],
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ]
    ]
  },
  "2.1.2.1.1.2": {
    "title": "对称矩阵特征值问题",
    "description": "需要从实对称矩阵提取特征方向，例如从协方差矩阵提取主成分。",
    "implementation": "确认 S 是实对称矩阵，求 S v=λv 的单位正交特征向量。对协方差矩阵做主成分分析时，选取最大若干特征值对应的方向。",
    "check": "检查向量组是否正交归一。S 非零时用 ‖Sv−λv‖/(‖S‖‖v‖) 衡量残差，即使 λ=0 也适用。S 为零矩阵时核对绝对残差。",
    "refs": [
      [
        "SciPy · eigh 对称特征值分解与输入约束",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigh.html"
      ],
      [
        "scikit-learn · Decomposing signals in components",
        "https://scikit-learn.org/stable/modules/decomposition.html"
      ]
    ]
  },
  "2.1.2.1.2.1": {
    "title": "QR 分解求最小二乘",
    "description": "要求实数线性最小二乘系数。薄 QR 分解配合直接回代要求行数不少于列数且列满秩。接近秩亏时先核验有效秩。",
    "implementation": "对实数设计矩阵 A 作薄 QR 分解，解上三角方程 Rx=Qᵀb。加权时，A 和 b 均指按行乘过权重平方根后的量。",
    "check": "核对 ‖A−QR‖/‖A‖、QᵀQ≈I 和 Aᵀ(Ax−b)≈0。仅拟合截距时取 b=[1,3]，等权解为 2，残差 [1,−1] 非零且与常数列正交。",
    "refs": [
      [
        "SciPy · QR 分解及列主元置换",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.qr.html"
      ],
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ]
    ]
  },
  "2.1.2.1.2.1.1": {
    "title": "核验 QR 分解与最小二乘解",
    "description": "对实数设计矩阵 A 作薄 QR 分解，解上三角方程 Rx=Qᵀb。加权时，A 和 b 均指按行乘过权重平方根后的量。",
    "check": "核对 ‖A−QR‖/‖A‖、QᵀQ≈I 和 Aᵀ(Ax−b)≈0。仅拟合截距时取 b=[1,3]，等权解为 2，残差 [1,−1] 非零且与常数列正交。",
    "refs": [
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ],
      [
        "SciPy · QR 分解及列主元置换",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.qr.html"
      ]
    ]
  },
  "2.1.2.1.2.1.1.1": {
    "title": "检查特征列是否近似线性相关",
    "description": "先核对特征单位与尺度。列主元 QR 每步选择扣除已选列空间投影后剩余范数较大的列。检查 |rᵢᵢ| 相对首项的衰减，用奇异值复核有效秩。主元顺序不能衡量特征对预测的重要性。若首项为零，先检查是否为零矩阵。",
    "refs": [
      [
        "SciPy · QR 分解及列主元置换",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.qr.html"
      ],
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ]
    ]
  },
  "2.1.2.1.2.1.1.1.1": {
    "title": "按秩检查结果处理列顺序",
    "description": "若 A[:,p]=QR 且数值上列满秩，先解 Rz=Qᵀb，再用 x[p]=z 还原系数。用三列循环置换核对 Ax=A[:,p]z。若有效秩不足，改用 SVD 最小范数解，或在有依据时移除重复特征后重新拟合。",
    "refs": [
      [
        "SciPy · QR 分解及列主元置换",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.qr.html"
      ],
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ]
    ]
  },
  "2.1.2.1.2.2": {
    "title": "奇异值分解（SVD）求最小二乘",
    "description": "线性最小二乘问题可能有相关特征或未知数多于观测。SVD 能按阈值识别有效秩，在保留的奇异方向上求残差最小且系数欧氏范数最小的解。系数范数取决于特征尺度。",
    "implementation": "按数据精度和问题尺度选定相对阈值 τ，记录其值。调用 x, residuals, r, s = scipy.linalg.lstsq(A, b, cond=τ, lapack_driver=\"gelsd\")，读取解、有效秩 r 和奇异值 s。残差范数可直接算 ‖Ax−b‖。",
    "check": "固定较小的正阈值（如双精度示例中的 10⁻¹²）。将 2×2 单位阵第二列替换为第一列，秩应从 2 降到 1。若 b=[2,0]，最小范数解为 [1,1]。",
    "refs": [
      [
        "SciPy · 线性最小二乘求解器及有效秩",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html"
      ],
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ],
      [
        "LAPACK · DGELSD 的有效秩和阈值定义",
        "https://www.netlib.org/lapack/double/dgelsd.f"
      ]
    ]
  },
  "2.1.2.1.2.2.1": {
    "title": "求最小范数解并核验有效秩",
    "description": "按数据精度和问题尺度选定相对阈值 τ，记录其值。调用 x, residuals, r, s = scipy.linalg.lstsq(A, b, cond=τ, lapack_driver=\"gelsd\")，读取解、有效秩 r 和奇异值 s。残差范数可直接算 ‖Ax−b‖。",
    "check": "固定较小的正阈值（如双精度示例中的 10⁻¹²）。将 2×2 单位阵第二列替换为第一列，秩应从 2 降到 1。若 b=[2,0]，最小范数解为 [1,1]。",
    "refs": [
      [
        "SciPy · 线性最小二乘求解器及有效秩",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html"
      ],
      [
        "LAPACK · DGELSD 的有效秩和阈值定义",
        "https://www.netlib.org/lapack/double/dgelsd.f"
      ]
    ]
  },
  "2.1.2.1.2.2.1.1": {
    "title": "记录截断阈值与有效秩",
    "description": "对非零 m×n 矩阵，核对 gelsd 返回的有效秩 r 是否等于大于 τ 倍最大奇异值的项数。返回谱中有 min(m,n)−r 项被截断，有效零空间维数为 n−r。例如 2×3 矩阵秩为 2 时，返回谱中无截断项，仍有 1 个无法由数据确定的参数方向。",
    "refs": [
      [
        "LAPACK · DGELSD 的有效秩和阈值定义",
        "https://www.netlib.org/lapack/double/dgelsd.f"
      ],
      [
        "SciPy · 线性最小二乘求解器及有效秩",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html"
      ],
      [
        "LAPACK 用户指南 · 线性最小二乘与最小范数解",
        "https://www.netlib.org/lapack/lug/node27.html"
      ]
    ]
  },
  "2.1.2.1.2.2.1.1.1": {
    "title": "检验阈值附近的系数稳定性",
    "description": "当奇异值接近截断阈值时，固定设计矩阵与数值精度，在合理范围内将正的 cond 放大和缩小 10 倍。比较有效秩、系数和验证折预测。若系数剧变而预测接近，单个系数可能难以确定。冻结阈值后再用最终测试集评价。",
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
        "SciPy · 线性最小二乘求解器及有效秩",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.lstsq.html"
      ]
    ]
  },
  "2.1.2.1.2.3": {
    "title": "对称特征分解",
    "description": "目标是已定义的实对称矩阵特征值问题。",
    "implementation": "调用 scipy.linalg.eigh(S) 前，按矩阵尺度和数值精度核对 S≈Sᵀ。求解器会采用指定的三角区，不能依赖其报错来发现非对称输入。按目标选取最大或最小的特征值及对应方向。",
    "check": "核对 Sv≈λv 和向量正交归一。向量可整体变号，对重复或非常接近的特征值，比较整个特征子空间，如正交基 V 的投影矩阵 VVᵀ。",
    "refs": [
      [
        "SciPy · eigh 对称特征值分解与输入约束",
        "https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigh.html"
      ]
    ]
  },
  "2.1.2.2.1.1": {
    "title": "梯度下降",
    "description": "目标对参数可微，可以根据梯度更新连续参数。",
    "implementation": "计算目标梯度，按 θ←θ−η∇L 更新参数，并记录更新前后的目标值。",
    "check": "在 L(θ)=θ² 上从 θ=1 开始，取 η=0.1，第一次更新应得到 0.8。",
    "refs": [
      [
        "动手学深度学习 · 随机与小批量梯度下降",
        "https://d2l.ai/chapter_optimization/sgd.html"
      ]
    ]
  },
  "2.1.2.2.1.2": {
    "title": "Adam",
    "description": "梯度可计算，且希望根据各参数的梯度历史自适应调整更新幅度。",
    "implementation": "记录学习率 η、衰减系数 β₁ 和 β₂、稳定项 ε 及权重衰减方式。标准 Adam 分别对梯度和梯度平方作指数滑动平均，按步数校正初始偏差，得到 m̂ 和 v̂。最小化目标时按 θ←θ−ηm̂/(√v̂+ε) 更新。",
    "check": "以零初始矩、非零标量梯度 g 和无权重衰减的最小化任务测试首步。若 ε 在根号外，应有 Δθ=−ηg/(|g|+ε)。再换一个梯度核对第二步的两个矩与偏差校正，检查各量有限。",
    "refs": [
      [
        "PyTorch · Adam 更新公式及参数",
        "https://docs.pytorch.org/docs/2.9/generated/torch.optim.Adam.html"
      ]
    ]
  },
  "2.1.2.3.1.1": {
    "title": "分类树与回归树的贪心分裂",
    "description": "在当前节点枚举合法切分。按任务选择分类基尼或回归平方误差准则，并遵守叶节点最小样本数等限制。",
    "implementation": "对连续特征按相邻不同取值确定候选切分，排除子节点总权重为零的情形。分类时用加权类别比例计算 G=1−Σpₖ²，最小化两侧按总权重占比加权的 G。平方误差回归时各求子节点加权均值，最小化两侧加权残差平方和。等权时每条权重为 1。",
    "check": "对特征 [1,2,3,4]，分类标签 [甲,甲,乙,乙] 或回归响应 [0,0,2,2]，正权且每叶至少 2 条时均应在 2 与 3 之间分裂。再放宽叶样本限制，逐项复算不同权重下的候选得分，并列时核对所选切分属于最优集合。",
    "refs": [
      [
        "scikit-learn · 分类树与回归树",
        "https://scikit-learn.org/stable/modules/tree.html"
      ]
    ]
  },
  "2.1.2.4.1.1": {
    "title": "保留带标签的训练实例",
    "description": "按所选距离检索带标签的训练样本。若采用类别均值作为原型，请改记录质心估计过程。",
    "implementation": "将训练特征、类别标签和唯一标识逐行对齐，建立查询索引。一次建索引完成后检查记录数与可查询性。仅当另有迭代训练部件并能比较候选状态时，才考虑按验证表现早停。",
    "check": "用索引中只有一个零距离匹配的样本查询，确保 1 近邻返回其标识与标签。这只核验检索与映射，泛化能力需另用独立样本评价。",
    "refs": [
      [
        "scikit-learn · Nearest Neighbors",
        "https://scikit-learn.org/stable/modules/neighbors.html"
      ],
      [
        "scikit-learn · 分组与时间划分",
        "https://scikit-learn.org/stable/modules/cross_validation.html"
      ]
    ]
  },
  "2.1.2.5.1.1": {
    "title": "分类计数与相对频率",
    "description": "离散事件可以计数，希望估计固定条件下各结果的概率。",
    "implementation": "在每个条件组内累计各结果次数。总数大于零时按组内总数归一化，未出现的类别经验频率为零。整组无观测时频率未定义，按预定规则另行平滑、回退或标记缺失。",
    "check": "类别计数 [3,0,1] 应得 [0.75,0,0.25]，各项非负且和为 1。计数 [0,0,0] 时确认不会直接相除，另记采用的处理方式。",
    "refs": [
      [
        "加州大学伯克利分校 CS 188 · 按转移计数估计条件概率",
        "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mbl.html"
      ],
      [
        "Kevin Davis Ross · Beta–二项共轭模型",
        "https://bookdown.org/kevin_davisross/stat415-handouts/beta-binomial.html"
      ]
    ]
  },
  "2.1.2.6.2.1": {
    "title": "共轭更新",
    "description": "二元观测条件独立，共享同一成功概率，并为该概率选择 Beta 先验。",
    "implementation": "把成功次数和失败次数分别加到 Beta 先验的两个形状参数上。一次更新全部计数时记录计算完成标志，分批更新时按顺序接续后验，避免重复计数。",
    "check": "从 Beta(1,1) 开始，观察三次成功、一次失败，核对后验为 Beta(4,2)。",
    "refs": [
      [
        "Kevin Davis Ross · Beta–二项共轭模型",
        "https://bookdown.org/kevin_davisross/stat415-handouts/beta-binomial.html"
      ]
    ]
  },
  "2.1.2.7.1.1": {
    "title": "表格型时序差分 TD(0)",
    "description": "沿待评价策略采样，状态空间适合用表格表示，目标是估计该策略的状态价值 V(s)。",
    "implementation": "设学习率 α、折扣因子 γ。普通转移的目标 y=r+γV(s′)，任务真正终止时 y=r。若仅因外部时限截断且任务仍可继续，用重置前的下一状态保留后续价值。按 V(s)←V(s)+α[y−V(s)] 更新。",
    "check": "令 V(s)=2、V(s′)=4、r=1、γ=0.9、α=0.5。普通转移和外部截断时更新值均为 3.3，真正终止时为 1.5。",
    "refs": [
      [
        "加州大学伯克利分校 CS 188 · 时序差分与策略评价",
        "https://inst.eecs.berkeley.edu/~cs188/textbook/rl/mfl.html"
      ],
      [
        "Gymnasium，终止和外部截断对价值更新的影响",
        "https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/"
      ]
    ]
  },
  "2.1.2.8.1.1": {
    "title": "期望最大化（EM）",
    "description": "模型含潜变量，给定当前参数能计算隐状态条件分布，随后能更新参数。",
    "implementation": "以高斯混合为例，先算每个样本属于各成分的后验概率，再据此更新权重、均值和协方差。",
    "check": "精确且有效的 E 步和 M 步应使观测数据对数似然在数值容差内不下降。高斯混合还需检查协方差退化、近空分量及对初始值的敏感性。似然不下降不能单独证明全局最优。",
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
  "3.1.2.1.1.1": {
    "title": "平均绝对误差（MAE）",
    "description": "适用于差值具有实际含义的数值预测。无序类别的任意编号不能直接用于计算 MAE。",
    "implementation": "固定统计单位后，逐项取预测值与真实值之差的绝对值，再求平均。例如按构型总能量设 MAE ≤ 0.1 eV。若按每原子能量比较，先对每个构型分别归一化并另设门槛。",
    "check": "真实值为 [1,3]、预测值为 [2,1] 时，MAE 应为 1.5，单位与目标一致。",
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
  "3.2.1.2.1.1": {
    "title": "记录按组留出的测试对象",
    "description": "一个对象可能在数据中出现多次，目标是预测未见过的整组对象。",
    "implementation": "明确组标识的生成规则，保存每条测试记录到组的映射及划分版本。合并训练、验证、调参及其他影响模型选择的已知开发组。",
    "check": "核对最终测试组与全部已知开发组的交集为空，报告独立测试组数。无法核查预训练数据等潜在重叠时，说明限制，避免声称模型从未见过这些组。",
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
  "3.2.1.2.1.2": {
    "title": "记录按时间留出的测试对象",
    "description": "模型在历史数据上拟合，将来用于预测稍后的观测。",
    "implementation": "逐窗口记录开发数据截止时刻、模型更新时间、预测时刻、目标时刻和提前量。保留特征及训练标签的实际发布时间，必要时在开发和测试之间留出间隔。",
    "check": "逐次核对预测时可获得的特征、拟合时可获得的训练标签和预处理参数来源。检查滚动窗口、数据修订和延迟发布是否引入当时未知的信息。",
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
  }
});
