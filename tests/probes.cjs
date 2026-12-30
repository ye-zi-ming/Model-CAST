// Independent fixed checks and exploratory probes for the model catalogue, no browser or state writes.
// Run from the release root: node tests/probes.cjs --strict [--verbose]
// Read only model-library.js and reuse-policy.js. No inference or remote lookups.
// One independent blank record per case. Sweep legitimate task/input pairs, every declared
// focus plus missing, 5 data states, 4 supports, 3 match states, 5 hardware/privacy pairs.
// Recommendation lists before choosing and their actual admissibility are separate checks.
// Route appearances are not counts of correct predictions. All known acceptance witnesses
// have verified input semantics and known permission for the intended service where needed.
// Exit 1 for a broken invariant, or also for a review flag with --strict. Ambiguous
// free-text hints are measured separately; a person must confirm inferred fields.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const args=new Set(process.argv.slice(2)),root=path.resolve(__dirname,'..');
const load=f=>fs.readFileSync(path.resolve(root,f),'utf8');
const ctx=vm.createContext({window:{}});
vm.runInContext(load('model-library.js'),ctx);
vm.runInContext(load('reuse-policy.js'),ctx);
const lib=ctx.window.modelLibrary,policy=ctx.window.reusePolicy;
const rows=[],issues=[],warnings=[],count={states:0,routes:0,questions:0};
const tasks=lib.tasks;
const base={material:'image',goal:'07',purpose:'use',device:'gpu',privacy:'local',labels:'labeled',labelCount:'100',resources:'prompt',match:'yes',focus:'known'};
const state=(overrides,answers={})=>({project:{...base,...overrides},answers,fields:{},methods:{},details:{},notes:{},rows:[],review:{}});
const run=(p,a)=>policy.examine(state(p,a));
const enumerate=r=>r.candidates.flatMap(item=>item.allowed.map(mode=>[item.c.id,mode].join('/')));
const has=(r,id,mode)=>r.candidates.some(c=>c.c.id===id&&(!mode||c.allowed.includes(mode)));
const report=(list,id,info)=>{if(list.length<35)list.push({id,...info})};
const invariant=(v,id,p,item)=>{if(!v)report(issues,id,{p,item})};
assert.equal(tasks.length,24);
const all=tasks.flatMap(t=>t.candidates),ids=all.map(c=>c.id),reachable=new Set(),feasible=new Set();
assert.equal(new Set(ids).size,ids.length);
// Do not use the engine's route predicates to define these expectations.
for(const t of tasks){
 const spec=policy.extra[t.id];
 const params=Array.from(new Set(['',...Object.keys(spec?.[1]||{})]));
 for(const material of t.inputs)for(const focus of params)
 for(const [labels,labelCount] of [['labeled','0'],['labeled','100'],['normal',''],['unlabeled',''],['none','']])
 for(const resources of ['prompt','library','history','none'])for(const match of ['yes','unknown','no'])
 for(const [device,privacy] of [['gpu','local'],['cpu','allow'],['cloud','allow'],['cloud','local'],['cloud','unknown']]){
  const p={material,goal:t.id,focus,labels,labelCount,resources,match,device,privacy},r=run(p);
  count.states++;const seen=new Set();
  for(const item of r.candidates){
   const c=item.c;invariant(!seen.has(c.id),'duplicate recommendation',p,c.id);seen.add(c.id);
   invariant((c.inputs||t.inputs).includes(material),'candidate input mismatch',p,c.id);
   invariant(c.kind!=='service'||privacy==='allow','service without permission',p,c.id);
   invariant(device!=='cloud'||c.kind==='service','local artifact on cloud-only path',p,c.id);
   invariant(!c.only||focus===c.only,'example outside declared focus',p,c.id);
   for(const m of item.allowed){
    count.routes++;reachable.add(c.id+'/'+m);
    const mode=c.id+'/'+m;
    if(!policy.admissible(state(p),c.id,m))feasible.add(mode);
    if(spec&&!focus)invariant(!!policy.admissible(state(p),c.id,m),'missing focus can still be committed',p,mode);
    invariant(c.kind!=='example'||m==='fit','teaching example used as pretrained model',p,mode);
    invariant(c.routes.includes(m),'route absent from catalogue',p,mode);
    invariant(c.kind!=='algorithm'||m!=='direct','algorithm treated as weights',p,mode);
    if(['tune','head','fit'].includes(m))invariant(labels==='labeled'&&labelCount!=='0','supervised fit without labels',p,mode);
    else{
     if(c.requires==='history')invariant(resources==='history','missing history',p,mode);
     if(c.requires==='context')invariant(labels==='labeled'&&labelCount!=='0','missing labeled examples',p,mode);
     if(c.requires==='library')invariant(resources==='library','missing library',p,mode);
     if(c.requires==='prompt')invariant(resources!=='none','missing prompt',p,mode);
     if(c.requires==='normal')invariant(['normal','labeled'].includes(labels),'missing normal set',p,mode);
    }
    if(['yolo','detr','resnet50','yolo-segment'].includes(c.id)&&m==='direct')invariant(focus!=='new'&&match!=='no','closed-set mismatch',p,mode);
    if(t.id==='09'&&focus==='semantic')invariant(!['yolo-segment','sam2','grounded-sam2','gdcount'].includes(c.id),'instance route for semantic target',p,mode);
    if(t.id==='20'&&focus==='smiles')invariant(false,'atomistic energy from SMILES alone',p,mode);
    if(t.id==='24'&&focus==='spectrum')invariant(c.id!=='peak-rf'&&material!=='formula','scalar regressor for full spectrum',p,mode);
    if(t.id==='19'&&focus==='exp'&&m==='direct')invariant(!['alignn','cgcnn','matgl-megnet'].includes(c.id),'DFT for experimental target',p,mode);
   }
  }
 }
}
function scenario(name,p,ok,attention=false,a={}){
 const result=run(p,a),pass=ok(result);
 const record={name,pass,choices:enumerate(result),ask:Array.from(result.ask)};
 rows.push(record);count.questions++;
 if(!pass)report(attention?warnings:issues,name,{p,choices:record.choices,ask:record.ask});
}
const risk=(name,p,ok)=>scenario(name,p,ok,true);
scenario('matched detector',{goal:'07',focus:'known'},r=>has(r,'yolo','direct'));
scenario('training without local labels',{goal:'15',material:'table',focus:'reg',labels:'none'},r=>!r.candidates.some(c=>c.c.kind==='algorithm'||c.c.id==='tabpfn'));
scenario('prompt detector',{goal:'08',focus:'',resources:'prompt',labels:'none'},r=>has(r,'grounding-dino','context')||has(r,'yolo-world','context'));
scenario('semantic mask branch',{goal:'09',focus:'semantic'},r=>has(r,'segformer'));
scenario('normality reference',{goal:'11',focus:'',resources:'none',labels:'normal'},r=>has(r,'patchcore','context'));
scenario('cloud authorization',{goal:'02',material:'text',focus:'',device:'cloud',privacy:'allow'},r=>has(r,'qwen-api','context'));
scenario('cloud disallowed',{goal:'02',material:'text',focus:'',device:'cloud',privacy:'local'},r=>!r.candidates.length&&r.ask.length);
scenario('time-series context',{goal:'16',material:'series',focus:'',resources:'history',labels:'none'},r=>has(r,'chronos')&&has(r,'timesfm'));
scenario('formula regression',{goal:'19',material:'formula',focus:'exp'},r=>has(r,'composition-rf','fit'));
scenario('molecular coordinates',{goal:'20',material:'molecule',focus:'organic'},r=>has(r,'mace-off','direct')&&!has(r,'mace-mp'));
scenario('structure and spectrum',{goal:'24',material:'crystal',focus:'spectrum'},r=>has(r,'chgnet-phonons','direct'));
scenario('manual output conflict is surfaced',{goal:'07',focus:'known'},r=>r.issue||r.ask.length,false,{'1.1.2':['1.1.2.7']});
risk('English binary model vs multiclass',{goal:'01',material:'text',focus:'en',taskType:'multiclass'},r=>!r.candidates.some(c=>c.allowed.includes('direct'))||r.ask.length);
risk('Chinese binary model vs multilabel',{goal:'01',material:'text',focus:'zh',taskType:'multilabel'},r=>!has(r,'roberta-jd-zh','direct')||r.ask.length);
risk('New vocabulary with prompts',{goal:'08',focus:'',resources:'prompt',labels:'none',match:'no'},r=>has(r,'grounding-dino','context')||has(r,'yolo-world','context'));
risk('Explicit point/box prompt vs no prompts',{goal:'09',focus:'prompt',resources:'none',labels:'none'},r=>!has(r,'yolo-segment','direct')||r.ask.length);
risk('No downstream MOF weights confirmed',{goal:'21',material:'crystal',focus:'adsorb',match:'unknown',labels:'none'},r=>!has(r,'pmtransformer','direct')||r.ask.length||r.candidates.find(x=>x.c.id==='pmtransformer')?.warnings.some(w=>/下游|预测头/.test(w)));
risk('No molecular geometry follow-up',{goal:'20',material:'molecule',focus:'smiles'},r=>!r.candidates.length&&(r.ask.length||r.notes.some(n=>/构象|坐标/.test(n))));
risk('Both speaker and dialogue',{goal:'17',material:'audio',focus:'both'},r=>has(r,'whisper')&&has(r,'pyannote')&&r.candidates.every(x=>x.warnings.some(v=>/同时|组合|配合/.test(v))));
for(const invalid of [0,'0.0','-1','abc','0.5'])risk('invalid label count '+invalid,{material:'table',goal:'15',focus:'reg',labels:'labeled',labelCount:invalid},r=>r.ask.length||!r.candidates.some(c=>c.c.kind==='algorithm'||c.c.id==='tabpfn'));
risk('Training-data-free direct mineral experiment absent geometry',{goal:'24',material:'formula',focus:'spectrum',labels:'none'},r=>!r.candidates.length);
risk('Material formation-only checkpoint as gap estimator',{goal:'19',material:'crystal',focus:'band',taskType:'regression'},r=>!has(r,'cgcnn','direct')&&!has(r,'alignn','direct')&&has(r,'matgl-megnet','direct'));
risk('Material gap checkpoint as formation energy',{goal:'19',material:'crystal',focus:'formation',taskType:'regression'},r=>!has(r,'matgl-megnet','direct')&&has(r,'cgcnn','direct'));
risk('Unavailable chemical geometry',{goal:'19',material:'formula',focus:'formation'},r=>!has(r,'cgcnn')&&!has(r,'matgl-megnet')&&!has(r,'alignn'));
risk('Custom class with labeled data',{goal:'07',material:'image',focus:'new',match:'no',resources:'none'},r=>has(r,'yolo','tune')&&!has(r,'yolo','direct'));
risk('Unseen UCI digits cannot use ImageNet class head',{goal:'06',material:'image',focus:'digit',taskType:'multiclass',labels:'none'},r=>!has(r,'case-digit')&&!has(r,'resnet50','direct'));
risk('Normal image reference library absent',{goal:'11',material:'micro',focus:'',labels:'none'},r=>!has(r,'patchcore','context'));
risk('Retrieval documents absent',{goal:'03',material:'text',focus:'',resources:'none'},r=>!r.candidates.length);
risk('Missing historical sensor sequence',{goal:'16',material:'series',focus:'',resources:'none'},r=>!r.candidates.length);
risk('No premise for remote service',{goal:'02',material:'text',focus:'',device:'cloud',privacy:'unknown'},r=>!has(r,'qwen-api'));
risk('New category with known class exemplar',{goal:'01',material:'text',focus:'new',labels:'labeled',match:'no'},r=>!r.candidates.some(x=>x.allowed.includes('direct'))&&r.candidates.some(x=>x.allowed.includes('head')));
for(const [goal,material,focus,taskType,id] of [
 ['15','formula','glass','multilabel','case-glass'],
 ['06','image','digit','binary','case-digit'],
 ['19','formula','exp','multiclass','case-gap']
]){
 const target={goal,material,focus,taskType};
 risk('Incompatible example output '+id,target,r=>!has(r,id,'fit')||!!policy.admissible(state(target),id,'fit'));
}
const declared=all.flatMap(c=>c.routes.map(m=>c.id+'/'+m));
const unavailable=declared.filter(x=>!reachable.has(x)),inadmissible=declared.filter(x=>!feasible.has(x));
if(unavailable.length||inadmissible.length)report(warnings,'declared route unreachable in sweep',{unavailable,inadmissible});
const hint={};
for(const t of tasks){
 const p=policy.inputHint(state({material:'',goal:'',focus:'',task:t.example}));
 if(t.id!==p.goal||!t.inputs.includes(p.material))hint[t.id]=[p.material,p.goal];
}
console.log(JSON.stringify({catalogue:lib.version,tasks:tasks.length,candidates:ids.length,...count,catalogueRoutes:declared.length,reachableRoutes:reachable.size,admissibleRoutes:feasible.size,unavailable,inadmissible,issues,review:warnings,freeTextHintCheck:{examples:tasks.length,unmatchedOrAmbiguous:hint},...(args.has('--verbose')?{rows}: {})},null,2));
if(issues.length||(args.has('--strict')&&warnings.length))process.exitCode=1;
