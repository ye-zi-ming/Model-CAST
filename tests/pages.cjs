// Smoke-test an isolated build or GitHub Pages. Never write to an existing browser profile.
'use strict';
const {chromium} = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  let launch = process.argv[2], server;
  const browser = await chromium.launch({channel:'msedge', headless:true});
  try {
    const ctx = await browser.newContext({acceptDownloads:true});
    // Check the real same-origin download path on a temporary loopback server.
    if (!launch) {
      const types = {'.html':'text/html; charset=utf-8', '.js':'text/javascript',
                     '.css':'text/css', '.png':'image/png', '.svg':'image/svg+xml'};
      server = require('node:http').createServer((req, res) => {
        const file = req.url === '/' ? 'index.html' : req.url.slice(1);
        const type = types[path.extname(file)];
        if (!type || !/^(assets\/)?[A-Za-z0-9.-]+$/.test(file) || file.includes('..'))
          return res.writeHead(404).end();
        fs.readFile(path.resolve('docs', file), (err, buf) => {
          if (err) return res.writeHead(404).end();
          res.writeHead(200, {'Content-Type': type}).end(buf);
        });
      });
      await new Promise((ok, fail) => server.on('error', fail).listen(0, '127.0.0.1', ok));
      launch = 'http://127.0.0.1:' + server.address().port + '/';
    }
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    p.setDefaultTimeout(10000);
    await p.goto(launch);
    await p.locator('.demo').waitFor();
    for (const width of [390, 1366]) {
      await p.setViewportSize({width, height:860});
      for (const i of [1, 2, 0]) {
        await p.locator('[data-example="' + i + '"]').click();
        assert.equal(await p.locator('.sample svg:visible').count(), 1);
        assert.equal(await p.locator('.sample h2').innerText(), ['显微图测粒径','表格预测强度','从晶体计算原子力'][i]);
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      }
      for (const name of ['settings', 'export', 'compare', 'task']) {
        await p.locator('[data-step="' + name + '"]').click();
        await p.locator('.preview img').evaluate(img => img.decode());
        assert.ok((await p.locator('.preview').getAttribute('href')).endsWith(name + '.png'));
      }
    }
    const pending = p.waitForEvent('download');
    await p.locator('.offline').click();
    const file = await pending;
    assert.equal(file.suggestedFilename(), 'Model-CAST.html');
    assert.ok(fs.readFileSync(await file.path()).equals(fs.readFileSync('docs/Model-CAST.html')));
    await p.locator('.start').click();
    await p.locator('#project-name').waitFor();
    assert.equal(await p.evaluate(() => window.modelGuide.ids.length), 325);
    const click = name => p.getByRole('link', {name, exact:true}).first().click();
    await click('使用指南');
    await p.locator('.guide-row').first().waitFor();
    assert.equal(await p.locator('.guide-row').count(), 6);
    await click('从任务卡开始');
    await p.getByRole('button', {name:'显微图测粒径'}).click();
    await click('比较并选择路线 →');
    await p.locator('#adopt-grounded-sam2').click();
    await p.locator('#setup-scale').fill('按显微图标尺换算');
    await click('方案清单');
    const exportPending = p.waitForEvent('download');
    await p.getByRole('button', {name:'导出文字清单'}).click();
    const plan = await exportPending;
    assert.match(plan.suggestedFilename(), /^Model-CAST-.*\.txt$/);
    const content = fs.readFileSync(await plan.path(), 'utf8');
    assert.ok(content.includes('按显微图标尺换算') && content.includes('草稿') && content.includes('Model-CAST'));
    assert.deepEqual(errors, []);
    console.log('Home, guide, offline download, 325 nodes, recommendation, settings and draft export OK.');
  } finally {
    server?.close();
    await browser.close();
  }
})().catch(e => {console.error(e); process.exitCode = 1;});
