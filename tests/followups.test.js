import test from'node:test';import assert from'node:assert/strict';
import{createGame,legalActions,applyAction,createGeo,isDoused}from'../packages/engine/index.js';
const gun={name:'gun',type:'ranged',atk:4,hit:3,dmg:[3,4],wr:[]};
const O=(id,owner,typeId,x,y,extra={})=>({id,owner,typeId,apl:3,move:6,wounds:20,save:6,weapons:[gun],baseMm:32,pos:{x,y},...extra});
const geo=createGeo([],{board:{w:30,h:22}}),use=(s,a)=>applyAction(s,a,geo).state;
const mk=(ops,extra={})=>{const s=createGame({seed:5,players:[{id:'A'},{id:'B'}],operatives:ops,firstInitiative:'A',teams:{A:'sanctifiers',B:'canoptek-circle'},startCp:3,reactions:true,...extra});s.deploy={assign:{A:'left',B:'right'}};return s;};
const toFire=s=>{s=use(s,{type:'passGambit',player:'A'});return use(s,{type:'passGambit',player:'B'});};
test('Doused is removed after a Blaze melee weapon is used against the target',()=>{const bm={name:'Flame sword',type:'melee',atk:4,hit:3,dmg:[2,3],wr:[{id:'blaze'}]};let s=toFire(mk([O('A0','A','persecutor',20,5,{weapons:[bm]}),O('B0','B','warrior',20,6.5)]));s.operatives.B0.doused={A:true};
s=use(s,{type:'activate',operativeId:'A0',order:'engage'});s=use(s,legalActions(s,geo).find(a=>a.kind==='fight'));let g=0;while((s.fight||s.react)&&g++<60){if(s.react)s=use(s,{type:'passReaction',player:s.react.player});else s=use(s,legalActions(s,geo)[0]);}
assert.equal(isDoused(s.operatives.B0,'A'),false);});
test('Matrix manipulator can also be used before a counteraction and ends with it',()=>{let s=mk([O('A0','A','confessor',5,5),O('B0','B','geomancer',23,8.5,{order:'engage'}),O('B1','B','warrior',22.2,7.4,{order:'engage'})],{equipment:{A:[],B:[{id:'matrix-manipulator'}]}});s.nodes={B:[{x:20,y:4},{x:30,y:4},{x:26,y:20}]};
s=use(s,{type:'passGambit',player:'B'});s=use(s,{type:'passGambit',player:'A'});s.operatives.B0.ready=false;s.operatives.B1.ready=false;s.active='B';
const mm=legalActions(s,geo).find(a=>a.ploy==='matrix-manipulator');assert.ok(mm);s=use(s,mm);assert.equal(s.manip.B,'B0');s=use(s,{type:'declineCounteract',player:'B'});assert.deepEqual(s.manip,{});assert.equal(s.manipUsed.B,true);});
