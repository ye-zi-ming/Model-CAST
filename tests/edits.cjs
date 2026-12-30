const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'msedge'});try{
 const p=await b.newPage();p.setDefaultTimeout(3000);let errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'docs/Model-CAST.html')).href);
 const el=id=>p.locator('[id="'+id+'"]'),go=async id=>{await p.locator('[data-task="'+id+'"]').click();await p.waitForTimeout(30)};
 await el('project-name').fill('回归审查');await el('project-task').fill('连续量');await el('project-decision').fill('测试后果');await el('project-taskType').selectOption('regression');await el('project-mode').selectOption('external');
 await go('3.1.1');await el('pick-3.1.1.2').check();await el('pick-3.1.1.5').check();
 await go('3.1.2');await el('pick-3.1.2.1').check();await go('plan');await p.getByText('补齐未建行的判据类型').click();
 for(const [k,v] of Object.entries({metric:'MAE',unit:'eV',threshold:'0.60',group:'新样本'}))await el('row-0-'+k).fill(v);
 await go('3.2.1');await el('pick-3.2.1.2').check();await go('review');
 for(const [k,v] of Object.entries({model:'A',dataset:'B',artifact:'C',reason:'试用',scopeNote:'内部'}))await el('review-'+k).fill(v)
 await el('row-0-evidence').selectOption('3.2.1.2')
 for(const [k,v] of Object.entries({actual:'0.6',ref:'D',isolation:'独立'}))await el('row-0-'+k).fill(v)
 assert.match(await el('test-0').innerText(),/精度/);
 await el('row-0-actual').fill('0.60517');await el('confirm-record').check();assert.ok(await el('decide-3.2.2.1').isDisabled());
 await el('decide-3.2.2.3').click();
 await go('project');await el('project-decision').fill('测试后果。');
 await go('review');assert.equal(await el('row-0-actual').inputValue(),'0.60517');assert.ok(await p.getByText('当前人工结论').isVisible());
 await go('plan');await el('row-0-threshold').fill('0.61');await p.getByText('查看历史',{exact:true}).click();
 await p.locator('details summary').first().click();p.on('dialog',dialog=>dialog.accept());await p.getByText('复制此版本为待复核草稿').click();
 await p.locator('.summary-sheet').getByText('草稿 · 尚未登记结论').waitFor();
 assert.match(await p.locator('.summary-sheet').innerText(),/0.60517/);
 await p.locator('.summary-sheet a').filter({hasText:'填写 →'}).first().click();await p.locator('article').waitFor();
 assert.equal(errors.length,0);console.log('OK: automatically created plan rows, precision message, true failure, punctuation, archived plan, draft restore, pending deep link.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
