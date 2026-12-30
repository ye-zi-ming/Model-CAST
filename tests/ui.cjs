const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const file=process.argv[2]||'docs/Model-CAST.html';
 const url=/^http/.test(file)?file:pathToFileURL(path.resolve(file)).href;
 const context=await browser.newContext({viewport:{width:1340,height:900},acceptDownloads:true}),p=await context.newPage();
 const errors=[];p.on('pageerror',e=>{console.log('page error',e);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')console.log('browser-error',m.text().slice(0,190))});p.setDefaultTimeout(2500)
 await p.goto(url);await p.waitForLoadState('load');const snap=name=>p.screenshot({path:'tests/'+name+'.png'});
 const by=id=>p.locator('[id="'+id+'"]'),fill=(id,v)=>by(id).fill(v),select=(id,v)=>by(id).selectOption(v),
 get=()=>p.evaluate(()=>window.modelGuide.snapshot());
 const open=async(id)=>{await p.evaluate(id=>{location.assign(window.modelGuide.routeHref(id))},id);await p.waitForFunction(id=>location.hash.endsWith(id)&&document.title.startsWith(window.modelGuide.caption(id)),id)};
 await snap('intro');console.log('landing',p.url(),await p.title());if(process.env.LANDING)return;
 await fill('project-name','内部测试 · 连续量');await fill('project-task','预测新材料连续性质');
 await open('3.1.1');await by('pick-3.1.1.2').check();await by('pick-3.1.1.5').check();
 await open('3.1.2');await by('pick-3.1.2.1').check();await open('plan');await p.getByRole('button',{name:'＋ 添加判据'}).click();
 for(const [k,v] of Object.entries({group:'独立批次',metric:'MAE',threshold:'0.10',unit:'eV'}))await fill('row-0-'+k,v);
 await snap('plan');await open('1.1.1');await by('enter-1.1.1.5').click();await select('method-1.1.1.5.1','1.1.1.5.1.2');await select('choice-1.1.1.5.1.2.1','1.1.1.5.1.2.1.2');
 for(const k of 'abc')await by('pbc-'+k).check();
 await snap('pbc');assert.equal((await get()).fields['1.1.1.5'].pbc,'abc');
 await open('1.1.2');await by('pick-1.1.2.2').check();
 await open('1.2.1');await by('enter-1.2.1.1').click();await select('method-1.2.1.1.1','1.2.1.1.1.1');
 await open('2.2.1');await by('pick-2.2.1.1').check();await open('3.2.1');await by('pick-3.2.1.2').check();
 await open('review');
 for(const [k,v] of Object.entries({model:'线性回归 A',artifact:'模拟文件',dataset:'模拟清单A',stop:'一次求解完成'}))await fill('review-'+k,v);
 await select('row-0-evidence','3.2.1.2');
 for(const [k,v] of Object.entries({ref:'测试报告 A',actual:'0.08',isolation:'与训练和验证集无交集'}))await fill('row-0-'+k,v);
 await fill('review-scopeNote','相同测量条件');await fill('review-reason','误差满足预定门槛');
 await by('confirm-record').check();await snap('review');
 await by('decide-3.2.2.1').click();assert.ok((await get()).answers['3.2.2'].includes('3.2.2.1'));await p.reload();assert.ok((await get()).answers['3.2.2'].includes('3.2.2.1'));
 await open('summary');const text=await p.locator('.summary-sheet').innerText();assert.ok(text.includes('0.08')&&text.includes('a、b、c'));await snap('sum');
 const downloaded=p.waitForEvent('download');await p.getByRole('button',{name:'导出文字清单'}).click();const dl=await downloaded;assert.ok(fs.readFileSync(await dl.path(),'utf8').includes('0.08'));
 await open('plan');await fill('row-0-threshold','0.05');
 const changed=await get();assert.ok(!changed.answers['3.2.2']&&!changed.rows[0].actual&&changed.history[0].record.rows[0].actual==='0.08');
 await open('history');await p.locator('.archive-entry summary').first().click();await p.locator('.archive-entry').first().getByText(/0\.08/).first().waitFor({state:'visible'});
 console.log('plan, PBC, run, conclusion, reload, export, history OK');
 await p.getByRole('link',{name:'完整总图'}).click();await by('viewport').waitFor({state:'visible'});await by('search').fill('MACE');await by('search').press('Enter');
 await snap('map');assert.ok(await p.locator('.dm-node').count()===326);
 await p.getByRole('link',{name:'分步填写'}).click();await p.waitForTimeout(200);
 await p.setViewportSize({width:390,height:844});await open('project');await snap('phone');
 for(const id of ['project','3.1.1','1.2.1','plan','review','summary','history']){
  await open(id);assert.ok(await p.evaluate(()=>document.body.scrollWidth<=window.innerWidth+2),id+' mobile width');
 }
 assert.equal(errors.length,0);console.log('map/search and mobile OK');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
