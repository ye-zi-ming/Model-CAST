[![Model-CAST · 模型开发导航，比较复用、微调与自主训练，再用独立数据验收](docs/assets/banner.svg)](https://ye-zi-ming.github.io/Model-CAST/)

<p align="center">
  <a href="https://ye-zi-ming.github.io/Model-CAST/Model-CAST.html"><b>开始使用 →</b></a>　 ·
  <a href="https://ye-zi-ming.github.io/Model-CAST/#guide">图解操作</a>　 ·
  <a href="https://ye-zi-ming.github.io/Model-CAST/Model-CAST.html#map">完整总图</a>　 ·
  <a href="https://ye-zi-ming.github.io/Model-CAST/Model-CAST.html#branch/library">候选模型库</a>　 ·
  <a href="https://ye-zi-ming.github.io/Model-CAST/#download">下载离线版</a>
</p>

**Model-CAST** 帮你把一个科研问题写成能交给同事复核的建模方案。你可以从一批显微图、一份实验表格或一个晶体结构开始，先看现有模型能做什么，再决定是否需要训练。

填完一条路线，你会得到一份包含**数据要求、模型选择、运行设置、验证方法和待补证据**的清单。页面免登录，支持离线使用。实际推断和训练需要在自己的代码或模型工具中完成。

[![真实界面 · 在任务卡中描述晶粒尺寸测量问题，或点选一个预设示例](docs/assets/workspace.png)](https://ye-zi-ming.github.io/Model-CAST/Model-CAST.html#branch/project)

## 第一次使用，试试测量晶粒直径

**1　打开[任务卡](https://ye-zi-ming.github.io/Model-CAST/Model-CAST.html#branch/project)，点「显微图测粒径」。**

不用上传图片。示例假设你有 50 个带标注的独立样本，可以提供提示，只在本地运行。展开「对象、精度、设备与数据边界」查看条件。如果已经在填另一个项目，先导出清单，再点「新方案」。

**2　点「比较并选择路线 →」。**

能用文字描述晶粒时，可以试试 Grounding DINO 找框、SAM 2 提取轮廓。如果已经有轮廓标注，可以用同一批留出试样比较微调 YOLO Segment 的效果。点开「来源、适用限制与验收建议」，检查每种方法的前提。

![候选方案 · 文字自动找框并分割颗粒，显示模型来源、标定要求和采用入口](docs/assets/compare.png)

**3　点「采用此方案」，约定怎样才算测得准。**

先记录版本、标尺和粒径定义。例如按轮廓面积计算等效圆直径，单独记录触边晶粒。在「验收范围」「判定标准」里说明要验证什么，再进入「判据计划」分别填写粒径误差和漏检率的上限。请按试样留出测试数据，避免把同一张原图的裁片分到训练集和测试集。

**4　在外部试跑，再回来核对。**

锁定配置后，用独立试样对照人工测量。把被测版本、检验数据、数值和证据填进「验收记录」。打开「方案清单」导出文字，或选择「打印或存为 PDF」。尚未开展实验时可以先导出草稿。

<details>
<summary><b>查看路线设置与清单导出的界面</b></summary>

![填写路线设置中的尺寸标定](docs/assets/settings.png)

![导出仍未登记实验结论的草稿](docs/assets/export.png)

</details>

## 换成自己的任务

| 手头有什么 | 想得到什么 | 可以先比较 | 验收时留意 |
| --- | --- | --- | --- |
| 英文短评 | 正负情感 | 现成情感分类器、针对新语料微调 | 按来源检查错误，核对正类含义 |
| 显微图像 | 每个晶粒的轮廓和直径 | 提示分割、带标注微调 | 像素标定、漏检、粘连和粒径误差 |
| 配料与龄期 | 混凝土抗压强度 | 随机森林、CatBoost、XGBoost | 按配比分组，单独检查严重高估 |
| 含晶胞和坐标的结构 | 能量和原子力 | MACE-MP、CHGNet、MatterSim | 参考计算方法、元素范围、能量与力的单位 |

在[模型推荐](https://ye-zi-ming.github.io/Model-CAST/Model-CAST.html#branch/recommend)里，选项会随输入、任务、样本、设备和数据使用范围变化。**325 个节点按选择展开，无需逐项填写。** 只想查一个名字，可直接到[候选模型库](https://ye-zi-ming.github.io/Model-CAST/Model-CAST.html#branch/library)搜索 YOLO 或 MACE。

| 你的情况 | 可选路线 | 下一步 |
| --- | --- | --- |
| 已有匹配的权重或服务 | 直接使用 | 固定模型版本和预处理，保留独立检验 |
| 需要点框提示、参考库或示例 | 提示或参考数据 | 记录提示和参考数据，隔离最终测试对象 |
| 已有特征提取器和新标签 | 冻结主干，训练预测头 | 说明哪些参数固定，哪些需要拟合 |
| 目标类别或数据分布有变化 | 微调已有模型 | 在同一批数据上比较原模型和微调版 |
| 方法成熟，缺少合适的权重 | 复用算法或架构重新训练 | 明确初始化、数据划分和训练方法 |
| 想验证新的架构假设 | 自主设计 | 指定基线，用消融实验检验新增部件的作用 |

也可改用确定性规则或先补数据。切换路线后，原有验收结论可能失效。请根据页面提示重新确认，旧记录可在「方案清单 → 查看变更历史」中追溯。

## 使用边界与数据保存

- **目录范围**　24 类任务，53 条外部方案和 5 条训练案例。同一个模型可以出现在多种任务中。训练案例需要自行实现和训练，目录不附权重。正式使用前请核实版本、访问条件和许可。
- **选型依据**　浏览器根据选项运行本地规则。文字描述只提供初筛线索，采用前由你确认。排序代表建议尝试的顺序。性能和适用范围要靠自己的独立检验确认。
- **离线使用**　在[项目首页](https://ye-zi-ming.github.io/Model-CAST/#download)点击「下载离线版」，用浏览器打开下载的单个 HTML。页面内置使用指南，外部资料链接需要联网。
- **保存与分享**　应用不主动上传表单。方案保存在当前浏览器，在线与离线记录不会自动同步。换设备、移动文件或清除站点数据前请先导出。不要填写密钥或保密内容，分享前请检查清单和历史记录。

## 开发与验证

直接打开根目录的 `index.html` 即可运行源码版。发布页面位于 `docs/`，其中 `Model-CAST.html` 同时用作在线应用和离线单文件。

```sh
# 在仓库根目录更新候选库和离线应用
python3 catalog.py
python3 bundle.py

# 无需浏览器的选型和路线检查
node tests/probes.cjs --strict
node tests/routing.cjs
```

完整检查需要 Python 3、Node.js 20+、Playwright 和本机 Microsoft Edge。使用隔离的无头浏览器，结果保存在已忽略的测试目录中。

```sh
npm install --no-save --package-lock=false playwright
sh run.sh
# 可选，联网检查目录中的外部资料
python3 tests/links.py
```

| 修改内容 | 位置 |
| --- | --- |
| 任务与候选资料 | [records/](records/) 和 [catalog.py](catalog.py) |
| 匹配规则、选择条件与后续设置 | [reuse-policy.js](reuse-policy.js) 和 [recommend.js](recommend.js) |
| 节点联动、状态管理与验收 | [engine.js](engine.js)、[guide.js](guide.js) 和 [assessment.js](assessment.js) |
| 浏览器流程与规则测试 | [tests/](tests/) |

自动化检查覆盖节点展示、路线联动、条件变更、验收记录和导出。测试使用模拟输入，不能据此判断某一模型的预测精度。

[报告问题](https://github.com/ye-zi-ming/Model-CAST/issues)时，请提供复现步骤和已脱敏的选项，避免附上原始实验数据。
