const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const context=await browser.newContext({viewport:{width:1366,height:768}});const page=await context.newPage(),errors=[];
 page.on('pageerror',err=>errors.push(err.message));page.on('request',r=>{if(/^http/.test(r.url()))errors.push('offline used network: '+r.url())})
 await page.goto(pathToFileURL(path.resolve(process.argv[2]||'docs/Model-CAST.html')).href);
 await page.evaluate(()=>location.hash='map');await page.waitForSelector('#viewport:visible');
 const metrics=await page.evaluate(()=>{
   const g=window.modelGuide,m=document.querySelectorAll('[data-node]'),failures=[];
   const act=(id)=>{if(!g.chosen(id))g.choose(id,true)};
   for(const id of g.ids){
     const node=document.querySelector('[data-node="'+id+'"]'),n=g.nodes[id];
     if(!node){failures.push([id,'no DOM']);continue}
     node.querySelector('.dm-name').click();
     const dialog=document.getElementById('detail');
     if(!dialog.open||!dialog.textContent.includes(n.title)||!dialog.textContent.includes(n.description)||dialog.textContent.includes('undefined'))failures.push([id,'content']);
     if(n.example&&g.depthOf(id)<5&&!dialog.textContent.includes(n.example))failures.push([id,'example']);
     dialog.close();
   }
   const cases=[],article=document.createElement('article'),e=(tag,text,cls)=>{let el=document.createElement(tag);el.textContent=text||'';if(cls)el.className=cls;return el};
   const br=window.modelBranches({g,draw:()=>{},go:()=>{},element:e,link:(text,href)=>{let el=e('a',text);el.href=href;return el}});
   for(const id of g.ids.filter(x=>g.depthOf(x)===4)){
     g.reset();
     if(id==='2.2.2.9')act('2.2.1.8');else act(id);
     if(!g.chosen(id))continue;
     article.replaceChildren();br.branchView(article,id);
     for(const child of g.children[id]||[])if(!article.textContent.includes(g.nodes[child].title))failures.push([child,'E']);
     if(!article.textContent.includes(g.nodes[id].title)||article.textContent.includes('undefined'))failures.push([id,'D']);
     cases.push(id);
   }
   let methods=0;
   for(const f of g.ids.filter(x=>g.depthOf(x)===6)){
     g.reset();let d=g.ancestor(f,4);act(d);g.setMethod(g.parent(f),f);
     article.replaceChildren();br.branchView(article,d,f);
     for(const text of [g.nodes[f].title,g.nodes[f].implementation,g.nodes[f].check]){
       if(!article.textContent.includes(text))failures.push([f,'F']);
     }
     methods++;
   }
   g.reset();return {nodes:m.length-1,branches:cases.length,methods,failures};
 });
 console.log(JSON.stringify({...metrics,errors}));assert.equal(metrics.nodes,325);assert.equal(metrics.methods,47);assert.equal(metrics.branches,117);assert.equal(errors.length,0);assert.equal(metrics.failures.length,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
