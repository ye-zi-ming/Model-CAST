const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
const file=process.argv[2]||'docs/Model-CAST.html';
const url=file.startsWith('http')?file:pathToFileURL(path.resolve(file)).href;
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 let errs=[],network=[];
 const c=await b.newContext({viewport:{width:1366,height:870},acceptDownloads:true}),p=await c.newPage();p.setDefaultTimeout(3000);
 p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))network.push(r.url())});p.on('dialog',d=>d.accept());
 const el=id=>p.locator('[id="'+id+'"]'),snap=async name=>p.screenshot({path:'tests/'+name+'.png'}),sel=async(k,v)=>{await el('match-'+k).selectOption(v);await p.waitForTimeout(20)},nav=async id=>{await p.locator('[data-task="'+id+'"]').click();await p.waitForTimeout(40)};
 const fresh=async()=>{await p.getByRole('button',{name:'新方案',exact:true}).click();await el('project-name').waitFor({state:'visible'})};
 const go=async id=>{await p.getByRole('link',{name:id,exact:true}).first().click();await p.waitForTimeout(40)};
 const fill=async(k,v)=>el(k).fill(v),use=async id=>{await el('adopt-'+id).click();await p.locator('.setup-grid').waitFor()};
 await p.goto(url);await p.waitForLoadState('load');await fill('project-name','晶粒测量');await fill('project-task','在显微图中分割颗粒并计算粒径');
 assert.ok(await p.getByText('按此初筛',{exact:true}).count()>0);
 await p.getByRole('button',{name:'显微图测粒径'}).click();await snap('sem');
 await nav('recommend');await el('match-results').waitFor();await el('match-results').scrollIntoViewIfNeeded();await p.locator('.candidate').first().evaluate(n=>n.scrollIntoView({block:'start'}));
 await snap('suggest');console.log('micro',await p.locator('.candidate h4').allInnerTexts());
 assert.equal(await el('route-grounded-sam2').inputValue(),'context');await use('grounded-sam2');
 assert.equal(await p.locator('[data-task="2.1.2"]').count(),0);assert.ok(await el('setup-scale').isVisible());
 await snap('setup');
 for(const k of ['source','scale','domain','terms','inference','pilot','context'])await fill('setup-'+k,'内部示例 '+k);
 await p.reload();assert.equal(await el('setup-scale').inputValue(),'内部示例 scale');
 await go('方案清单');let sheet=await p.locator('.summary-sheet').innerText();assert.ok(sheet.includes('内部示例 scale'));
 const dlPromise=p.waitForEvent('download');await p.getByText('导出文字清单').click();let dl=await dlPromise;const txt=fs.readFileSync(await dl.path(),'utf8');assert.ok(txt.includes('内部示例 scale'));console.log('export OK')
 await fresh();await sel('material','image');await sel('goal','07');await sel('focus','new');await sel('labels','labeled');await sel('resources','none');await nav('recommend');
 const routes=await el('route-yolo').locator('option').evaluateAll(a=>a.map(b=>b.value));assert.ok(routes.includes('tune')&&!routes.includes('direct'));
 await el('route-yolo').selectOption('tune');await use('yolo');assert.ok(await el('setup-update').isVisible());assert.equal(await p.locator('[data-task="2.1.2"]').count(),1)
 await nav('recommend');await sel('labels','none');assert.equal(await el('adopt-yolo').count(),0);assert.ok(await p.getByText(/原选择已暂停|选路条件已改变|重新核对条件|待复核/).count()>0);
 await fresh();await sel('material','formula');await sel('goal','19');await sel('focus','exp');await sel('labels','labeled');await nav('recommend');
 assert.ok(await el('adopt-case-gap').count());assert.deepEqual(await el('route-case-gap').locator('option').evaluateAll(opts=>opts.map(o=>o.value)),['fit']);assert.equal(await el('adopt-cgcnn').count(),0);
 await sel('material','crystal');await sel('focus','band');assert.equal(await el('route-matgl-megnet').inputValue(),'direct');await use('matgl-megnet');assert.ok(await el('setup-physics').isVisible());
 await fresh();await sel('material','table');await sel('goal','15');await sel('focus','reg');await sel('labels','labeled');await nav('recommend');
 assert.equal(await el('route-tabpfn').inputValue(),'context');await sel('labels','none');assert.equal(await el('adopt-tabpfn').count(),0);
 await p.locator('#manual-manual-design').click();await el('setup-structure').waitFor();assert.ok(await el('setup-ablation').isVisible());
 await fresh();await p.getByText('查看 24 类任务').click();await fill('catalog-search','YOLO');await p.waitForTimeout(50);
 assert.ok(await p.locator('.catalog-task').count()>=3);
 await p.setViewportSize({width:390,height:844});await snap('lib');assert.equal(await p.evaluate(()=>document.body.scrollWidth),390);
 await p.getByText('返回模型推荐',{exact:true}).click();await sel('material','crystal');await sel('goal','20');await sel('focus','bulk');await sel('labels','unlabeled');
 assert.ok(await el('adopt-mace-mp').isVisible());assert.equal(await p.evaluate(()=>document.body.scrollWidth),390);
 await el('adopt-mace-mp').click();await el('setup-source').waitFor();await p.reload();assert.equal(await p.evaluate(()=>document.body.scrollWidth),390);
 assert.deepEqual(errs,[]);assert.deepEqual(network,[]);console.log('UI success. No unsolicited network calls.')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
