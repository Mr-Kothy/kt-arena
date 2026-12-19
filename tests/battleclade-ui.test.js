import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
// demo-ui-53 (Battleclade actions) runs on top of the engine globals; here they are replaced by small stand-ins
const load=()=>{const src=fs.readFileSync(new URL('../client/demo-ui-53.js',import.meta.url),'utf8'),ctx={window:{__opact:{KINDS:{}},__ui12:{TIPS:{}}},console,structuredClone,Math,Object,Set,Array,JSON,Error};vm.createContext(ctx);
vm.runInContext(`let GEO=null;const defaultGeo={inEnemyControlRange:()=>false,visible:()=>true,contests:()=>true,cover:()=>({cover:false,obscured:true}),shootTargets:()=>[]};
const aplEff=o=>o.apl;const eqHas=()=>false;const eqEndActivation=()=>{};const createRng=(st)=>({state:st,d6(){return 2}});
let advanced=0;function removeDead(s,ev){}function advance(s,ev){advanced++;}function settle(s,ev){}
function actionOpts(s,T,k){return[{type:'counteract',kind:k,operativeId:T.id}];}
let legalActions=function(s,geo){const out=[];if(s.current)out.push({type:'endActivation',operativeId:s.current});if(s.free)out.push({type:'freeSkip',player:'A'});return out;};
let applyAction=function(st,a,geo){const s=structuredClone(st);if(a.type==='endActivation'){const o=s.operatives[a.operativeId];o.ready=false;s.current=null;}if(a.type==='freeSkip')s.free=null;return{state:s,events:[]};};
let plShootFx=(s,a,t,w)=>({wr:[],defReroll:false});let plMeleeFx=()=>[];let createGame=o=>o;
let lbl=a=>'x';let fmt=e=>null;const LOCA={};const nm=id=>id;const loc=k=>k;const T2=(a,b)=>b;let unitCard=()=>{};let doApply=()=>{};const E=()=>({appendChild(){}});const btn=()=>({style:{}});`,ctx);
vm.runInContext(src,ctx);return{run:c=>{const v=vm.runInContext(c,ctx);return v===undefined?v:JSON.parse(JSON.stringify(v));},ctx};};
const op=(id,type,extra={})=>({id,owner:'A',typeId:type,name:id,baseMm:25,pos:{x:id.charCodeAt(0)%10,y:5},apl:2,wounds:8,maxWounds:8,spent:0,done:[],ready:true,placed:true,keywords:['BATTLECLADE','SERVITOR'],...extra});
const state=()=>({phase:'firefight',tp:1,order:['A','B'],current:'u',cp:{A:2,B:2},teams:{A:'battleclade',B:'sanctifiers'},rng:1,equipment:{},mission:{markers:[{id:'m1',x:3,y:3}]},
 operatives:{u:op('u','servitor-underseer',{apl:3,keywords:['BATTLECLADE','SERVITOR','SERVITOR UNDERSEER']}),a:op('a','auto-proxy'),g:op('g','gun'),e:{...op('e','confessor'),owner:'B',keywords:[]}}});
test('Battleclade: Transfer Power, then Network Counteract with another Servitor after the activation',()=>{const{run,ctx}=load();ctx.S0=state();
 let r=run("applyAction(S0,legalActions(S0).find(a=>a.kind==='transferPower'))");assert.equal(r.state.operatives.u.transferred,true);assert.equal(r.state.operatives.u.spent,1);
 ctx.S1=r.state;r=run("applyAction(S1,{type:'endActivation',operativeId:'u'})");assert.equal(r.state.netChoose.stage,'pick');assert.equal(r.state.operatives.u.ready,false);
 ctx.S2=r.state;const L=run('legalActions(S2)');assert.deepEqual(L.filter(a=>a.type==='netPick').map(a=>a.operativeId+a.order),['aengage','aconceal','gengage','gconceal']);assert.ok(L.some(a=>a.type==='netSkip'));
 r=run("applyAction(S2,legalActions(S2).find(a=>a.type==='netPick'&&a.operativeId==='g'&&a.order==='engage'))");assert.deepEqual(r.state.free,{op:'g',by:'u',net:true});assert.equal(r.state.operatives.g.counteracted,true);assert.equal(r.state.netChoose.stage,'act');
 ctx.S3=r.state;r=run("applyAction(S3,{type:'freeSkip',player:'A'})");assert.equal(r.state.netChoose,null);assert.equal(run('advanced'),1,'the firefight goes on after the free action');});
test('Battleclade: Datacoronal Accumulator and Network Override (twice per activation, different Servitors)',()=>{const{run,ctx}=load();ctx.S4=state();
 const kinds=run('legalActions(S4)').filter(a=>a.type==='opAct').map(a=>a.kind+(a.mode?':'+a.mode:''));assert.ok(kinds.includes('datacoronal')&&kinds.includes('override:dash')&&kinds.includes('override:counter'));
 let r=run("applyAction(S4,legalActions(S4).find(a=>a.kind==='datacoronal'))");assert.equal(r.events[0].n.cp,true);assert.equal(r.state.cp.A,3);
 r=run("applyAction(S4,legalActions(S4).find(a=>a.kind==='override'&&a.mode==='dash'&&a.marker==='g'))");assert.deepEqual(r.state.free,{op:'g',by:'u',dash:true});assert.deepEqual(r.state.operatives.u.ovUsed,['g']);
 ctx.S5={...r.state,free:null};const again=run('legalActions(S5)').filter(a=>a.kind==='override').map(a=>a.marker);assert.ok(!again.includes('g')&&again.includes('a'),'the same Servitor cannot be chosen twice');});
