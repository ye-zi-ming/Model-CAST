(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const svg = tag => document.createElementNS(NS, tag);
  const parentOf = id => id.includes('.') ? id.slice(0, id.lastIndexOf('.')) : 'root';
  const midY = b => b.y + b.h / 2;
  const right = b => b.x + b.w;
  const compareId = (a, b) => a.localeCompare(b, 'en', {numeric: true});
  const pad = 24;
  const crossColors = {requires: '#495d88', excludes: '#9e4338', auto: '#147462'};
  let mapNumber = 0;

  // Alphabetical level names continue as AA, AB, ... after Z.
  function levelName(depth) {
    let name = '';
    for (let n = depth; n > 0; n = Math.floor((n - 1) / 26)) {
      name = String.fromCharCode(65 + (n - 1) % 26) + name;
    }
    return name;
  }

  function addLevelColors(depth) {
    if (depth <= 9) return;
    let style = document.getElementById('dm-additional-level-colors');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dm-additional-level-colors';
      document.head.append(style);
    }
    const previous = Number(style.dataset.maxDepth || 9);
    for (let i = previous + 1; i <= depth; i++) {
      const hue = Math.round((14 + (i - 10) * 137.508) % 360);
      // The selector also colors the corresponding item in the depth legend.
      style.sheet.insertRule('[data-level="' + levelName(i) + '"] {' +
        '--level-fill:hsl(' + hue + ' 60% 84%);' +
        '--level-stroke:hsl(' + hue + ' 33% 42%);' +
        '--level-ink:hsl(' + hue + ' 54% 19%); }');
    }
    style.dataset.maxDepth = String(Math.max(previous, depth));
  }

  window.createDecisionMap = function createDecisionMap(world, nodes, engine, hooks) {
    const instance = 'dmap-' + (++mapNumber);
    const ids = Object.keys(nodes).sort(compareId);
    const depth = Math.max(...ids.map(id => id.split('.').length));
    const levels = Array.from({length: depth}, (_, i) => levelName(i + 1));
    addLevelColors(depth);
    const widths = {root: 179, A: 116, B: 151, C: 145, D: 220, E: 192, F: 206, G: 195};
    for (const id of ids) {
      const n = id.split('.').length;
      if (n >= 8) {
        const level = levels[n - 1];
        widths[level] = Math.max(widths[level] || 204, Math.ceil(7.5 * id.length + 76));
      }
    }
    const xAt = {root: pad};
    for (const [level, parent, gap] of [['A','root',30], ['B','A',36], ['C','B',38], ['D','C',53]]) {
      xAt[level] = xAt[parent] + widths[parent] + gap;
    }
    const detailGap = 23;
    const widthThrough = {};
    for (let n = 4; n <= depth; n++) {
      widthThrough[n] = widths[levels[n - 1]] + (n === 4 ? 0 : widthThrough[n - 1] + detailGap);
    }
    const children = Object.create(null);
    const views = new Map();
    const groups = new Map();
    const bandOf = new Map();
    const bandGaps = [];
    const boxes = Object.create(null);
    for (const id of ids) (children[parentOf(id)] ||= []).push(id);
    for (const id of ids.filter(id => id.split('.').length === 3)) {
      for (const group of engine.groups(id)) {
        for (const option of group.ids) groups.set(option, group);
      }
    }

    world.classList.add('dm-world');
    // Measure at natural size even when the viewport starts collapsed or scaled.
    const measure = document.createElement('div');
    measure.className = 'dm-world';
    measure.style.cssText = 'visibility:hidden;pointer-events:none;left:-10000px;top:0;';
    measure.inert = true;
    const elements = document.createDocumentFragment();
    for (const id of ['root', ...ids]) {
      const tier = id === 'root' ? 0 : id.split('.').length;
      const level = tier ? levels[tier - 1] : 'root';
      const title = id === 'root' ? 'Model-CAST' : nodes[id].title;
      const fullTitle = id === 'root' ? title : id + ' ' + title;
      const box = document.createElement('div');
      box.className = tier >= 5 ? 'dm-node dm-detail' : 'dm-node';
      box.dataset.node = id;
      box.dataset.level = level;
      box.title = fullTitle;
      box.style.width = widths[level] + 'px';
      let input;
      if (level === 'D') {
        const group = groups.get(id);
        input = document.createElement('input');
        input.className = 'dm-check';
        input.type = group.multiple ? 'checkbox' : 'radio';
        input.name = instance + '-group-' + group.ids[0];
        input.setAttribute('aria-label', '选择或撤销 ' + fullTitle);
        input.addEventListener('click', () => hooks.toggle(id));
        box.append(input);
      }
      const button = document.createElement('button');
      button.className = 'dm-name';
      button.type = 'button';
      button.title = fullTitle;
      button.setAttribute('aria-label', '查看说明：' + fullTitle);
      button.addEventListener('click', () => hooks.info(id));
      if (id !== 'root') {
        const code = document.createElement('span');
        code.className = 'dm-id';
        code.textContent = id;
        button.append(code);
      }
      const label = document.createElement('span');
      label.className = 'dm-title';
      label.textContent = title;
      button.append(label);
      box.append(button);
      elements.append(box);
      views.set(id, {box, button, input, level, tier, fullTitle});
    }
    measure.append(elements);
    document.body.append(measure);
    const heights = new Map([...views].map(([id, v]) => [id, v.box.offsetHeight]));
    const setBox = (id, x, y) => {
      const view = views.get(id);
      const b = {x: Math.round(x), y: Math.round(y), w: widths[view.level], h: heights.get(id)};
      boxes[id] = b;
      view.box.style.left = b.x + 'px';
      view.box.style.top = b.y + 'px';
      return b;
    };
    // An option's rows reserve the full height of its visible descendants.
    // Measuring bottom-up preserves a clear horizontal corridor at every level.
    const branchHeight = new Map();
    const branchDepth = new Map();
    const childBlockHeight = new Map();
    for (const id of [...ids].reverse()) {
      if (id.split('.').length < 4) continue;
      const kids = children[id] || [];
      const h = kids.reduce((sum, child) => sum + branchHeight.get(child), 0)
        + Math.max(0, kids.length - 1) * 4;
      childBlockHeight.set(id, h);
      branchHeight.set(id, Math.max(heights.get(id), h));
      branchDepth.set(id, Math.max(views.get(id).tier, ...kids.map(child => branchDepth.get(child))));
    }
    function placeBranch(id, x, top) {
      const height = branchHeight.get(id);
      const box = setBox(id, x, top + (height - heights.get(id)) / 2);
      let y = top + (height - childBlockHeight.get(id)) / 2;
      for (const child of children[id] || []) {
        placeBranch(child, right(box) + detailGap, y);
        y += branchHeight.get(child) + 4;
      }
    }
    const questions = ids.filter(id => views.get(id).level === 'C');
    function planBands(lanes) {
      const laneDepths = Array(lanes).fill(depth <= 5 ? depth : 4);
      const bands = questions.map(id => {
        const options = children[id];
        const count = Math.min(lanes, options.length);
        const columns = Array.from({length: count}, (_, i) =>
          options.slice(Math.floor(i * options.length / count), Math.floor((i + 1) * options.length / count)));
        columns.forEach((column, i) => {
          laneDepths[i] = Math.max(laneDepths[i], ...column.map(d => branchDepth.get(d)));
        });
        const h = Math.max(...columns.map(column =>
          column.reduce((total, d) => total + branchHeight.get(d), 0) + (column.length - 1) * 6));
        return {id, columns, h};
      });
      // A deep branch reserves extra width only for its own lane. Column edges
      // still align across questions so the rule paths have unobstructed rails.
      let x = xAt.D;
      const starts = laneDepths.map(n => {
        const start = x;
        x += widthThrough[n] + 32;
        return start;
      });
      const width = x - 32 + pad;
      const height = pad + bands.reduce((h, band) => h + 13 + band.h + 16, 0) + 8;
      return {bands, starts, width, height};
    }
    // Keep the established D and E views. Deeper subtrees use
    // the lane count whose natural canvas best fits a desktop overview.
    let plan = planBands(depth === 4 ? 7 : 5);
    if (depth > 5) {
      const targetRatio = 16 / 10;
      const deviation = p => Math.abs(Math.log(p.width / p.height / targetRatio));
      const maxCount = Math.max(...questions.map(c => children[c].length));
      for (let n = 2; n <= maxCount; n++) {
        const candidate = planBands(n);
        if (deviation(candidate) < deviation(plan)) plan = candidate;
      }
    }
    const {width, height} = plan;
    let cursorY = pad;
    for (const {id: c, columns, h} of plan.bands) {
      const top = cursorY;
      const startY = top + 13;
      bandGaps.push(top - 5);
      for (const [i, column] of columns.entries()) {
        const x = plan.starts[i];
        let y = startY;
        for (const d of column) {
          placeBranch(d, x, y);
          bandOf.set(d, {busY: top + 3, lane: i});
          y += branchHeight.get(d) + 6;
        }
      }
      setBox(c, xAt.C, startY + (h - heights.get(c)) / 2);
      cursorY = startY + h + 16;
    }
    for (const level of ['B', 'A', 'root']) {
      const parents = level === 'root' ? ['root'] : ids.filter(id => views.get(id).level === level);
      for (const id of parents) {
        const kids = children[id];
        const center = (midY(boxes[kids[0]]) + midY(boxes[kids.at(-1)])) / 2;
        setBox(id, xAt[level], center - heights.get(id) / 2);
      }
    }
    bandGaps.push(cursorY);
    world.style.width = width + 'px';
    world.style.height = height + 'px';
    const drawing = svg('svg');
    drawing.classList.add('dm-lines');
    drawing.setAttribute('width', width);
    drawing.setAttribute('height', height);
    drawing.setAttribute('aria-hidden', 'true');
    const defs = svg('defs');
    for (const [type, color] of Object.entries(crossColors)) {
      const marker = svg('marker');
      marker.id = instance + '-' + type;
      for (const [key, value] of Object.entries({viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 5, markerHeight: 5, orient: 'auto'})) marker.setAttribute(key, value);
      const head = svg('polygon');
      head.setAttribute('points', '0,0 8,4 0,8');
      head.setAttribute('fill', color);
      marker.append(head);
      defs.append(marker);
    }
    const allEdges = svg('g');
    const selectedEdges = svg('g');
    const crossEdges = svg('g');
    drawing.append(defs, allEdges, selectedEdges, crossEdges);
    for (const id of ids) {
      const to = boxes[id];
      const from = boxes[parentOf(id)];
      const level = views.get(id).level;
      let d;
      if (level === 'D') {
        const {lane, busY} = bandOf.get(id);
        const firstRail = right(from) + 16;
        const optionRail = to.x - 16;
        d = 'M ' + right(from) + ' ' + midY(from) + ' H ' + firstRail;
        if (lane > 0) d += ' V ' + busY;
        d += ' H ' + optionRail + ' V ' + midY(to) + ' H ' + to.x;
      } else {
        const rail = (right(from) + to.x) / 2;
        d = 'M ' + right(from) + ' ' + midY(from) + ' H ' + rail + ' V ' + midY(to) + ' H ' + to.x;
      }
      const edge = svg('path');
      edge.setAttribute('d', d);
      edge.setAttribute('class', 'dm-tree-edge');
      edge.dataset.from = parentOf(id);
      edge.dataset.to = id;
      allEdges.append(edge);
      views.get(id).edge = edge;
    }
    const fragment = document.createDocumentFragment();
    fragment.append(drawing, ...Array.from(measure.children));
    measure.remove();
    world.append(fragment);

    function update(answers, getStatus, ready, focus) {
      const highlights = new Set();
      for (const id of ids) {
        const view = views.get(id);
        if (view.tier < 4) continue;
        const status = getStatus(id);
        if (view.input) {
          view.input.checked = Boolean(status.selected);
          view.input.disabled = Boolean(status.disabled || status.automatic);
          view.input.title = status.reason || view.fullTitle;
        }
        view.button.title = view.fullTitle + (status.reason ? '　' + status.reason : '');
        view.box.classList.toggle('is-disabled', Boolean(status.disabled));
        view.box.classList.toggle('is-automatic', Boolean(status.automatic));
        if (status.selected) {
          let key = id;
          while (key !== 'root' && !highlights.has(key)) {
            highlights.add(key);
            key = parentOf(key);
          }
          highlights.add('root');
        }
      }
      for (const [id, view] of views) {
        const on = highlights.has(id);
        view.box.classList.toggle('is-selected', on);
        view.box.classList.toggle('is-focused', id === focus);
        if (view.level === 'C' && typeof ready === 'function') view.box.classList.toggle('is-complete', Boolean(ready(id, answers)));
        if (view.edge) {
          view.edge.classList.toggle('is-selected', on);
          const target = on ? selectedEdges : allEdges;
          if (view.edge.parentNode !== target) target.append(view.edge);
        }
      }
    }

    function setLinks(links = []) {
      const fragment = document.createDocumentFragment();
      // Vertical corridors between card columns remain clear for the full height.
      // Changes of column use a horizontal corridor between two question bands.
      links.forEach((link, index) => {
        const from = boxes[link.from], to = boxes[link.to];
        if (!from || !to || !crossColors[link.type]) return;
        const drift = index % 5;
        const laneA = right(from) + 6 + drift;
        const laneB = to.x - 7 - drift;
        let d = 'M ' + right(from) + ' ' + midY(from) + ' H ' + laneA;
        if (from.x === to.x) {
          // Same-column links stay on one side rather than orbiting both cards.
          d += ' V ' + midY(to) + ' H ' + right(to);
        } else {
          const targetY = (midY(from) + midY(to)) / 2;
          const across = bandGaps.reduce((best, y) => Math.abs(y - targetY) < Math.abs(best - targetY) ? y : best) - drift;
          d += ' V ' + across + ' H ' + laneB + ' V ' + midY(to) + ' H ' + to.x;
        }
        const edge = svg('path');
        edge.setAttribute('d', d);
        edge.setAttribute('class', 'dm-cross-edge' + (link.active ? ' is-active' : ''));
        edge.setAttribute('stroke', crossColors[link.type]);
        edge.setAttribute('marker-end', 'url(#' + instance + '-' + link.type + ')');
        edge.dataset.from = link.from;
        edge.dataset.to = link.to;
        edge.dataset.type = link.type;
        const title = svg('title');
        title.textContent = link.description || (link.from + ' → ' + link.to);
        edge.append(title);
        fragment.append(edge);
      });
      crossEdges.replaceChildren(fragment);
    }
    return {width, height, boxes, update, setLinks};
  };
})();
