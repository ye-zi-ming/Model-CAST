'use strict';
// Illustrations follow the three built-in task presets. They never change saved work.
const examples = [
  ['显微图测粒径', [['Grounding DINO + SAM 2', '用文字定位并分割'], ['SAM 2', '给出点或框，提取轮廓'], ['YOLO Segment', '用已有轮廓标注微调']],
    '标定像素尺寸，按试样检查漏检和粒径误差。'],
  ['表格预测强度', [['CatBoost', '用配料与龄期训练回归模型'], ['随机森林', '建立可比较的基线'], ['XGBoost', '在相同划分上比较预测效果']],
    '同一配比放在同一组，检查未见配比的误差和严重高估率。'],
  ['从晶体计算原子力', [['MACE-MP / MACE-MPA', '核对元素和参考计算方法'], ['CHGNet', '试算周期结构的能量和力'], ['MatterSim', '对照相同结构的计算结果']],
    '挑选未参与开发的材料体系，分别检查能量和原子力误差。']
];
function switchView(selector, show) {
  const buttons = document.querySelectorAll(selector);
  for (const button of buttons) button.addEventListener('click', () => {
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
    show(button);
  });
}
switchView('[data-example]', button => {
  const id = Number(button.dataset.example);
  const [title, options, note] = examples[id];
  document.querySelector('.sample h2').textContent = title;
  document.querySelectorAll('.sample svg').forEach((pic, index) => pic.toggleAttribute('hidden', id !== index));
  document.querySelectorAll('.plot li').forEach((row, index) => {
    row.querySelector('b').textContent = options[index][0];
    row.querySelector('span').textContent = options[index][1];
  });
  document.querySelector('.demo-caption p').textContent = note;
});
switchView('[data-step]', button => {
  const src = './assets/' + button.dataset.step + '.png';
  const title = button.querySelector('strong').textContent;
  const image = document.querySelector('.preview img');
  image.src = src;
  image.alt = title + '，点击放大';
  document.querySelector('figcaption span').textContent = button.querySelector('span').textContent + '　' + title;
  document.querySelectorAll('figure a').forEach(a => a.href = src);
});
