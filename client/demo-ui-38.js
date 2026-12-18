
{
const A=window.__ao;
if(A){
for(const k of['flare-signal','blood-rites','ritual','sabotage'])A.IMPL[k]={cap:2};
const oppo=(s,p)=>s.order.find(x=>x!==p);
const rad=o=>o.baseMm/2/25.4;
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const side=(s,p)=>{const as=(s.deploy&&s.deploy.assign)||{};return as[p]||(p===s.order[0]?'left':'right');};
const reveal=(s,ev,p)=>{const t=s.ao.tac[p];if(t&&!t.revealed){t.revealed=true;ev.push({t:'aoReveal',player:p,op:t.id});}};
const pts=(s,ev,p,n,cap)=>{const t=s.ao.tac[p];t.tpPts=t.tpPts||0;const k=Math.min(n,cap-t.tpPts);if(k<=0)return;t.tpPts+=k;reveal(s,ev,p);addVp(s,ev,p,k,'tac:'+t.id);};
const items=s=>{s.ao.items=s.ao.items||[];s.ao.iid=s.ao.iid||0;return s.ao.items;};
const addItem=(s,kind,owner,x,y,extra)=>{const it={id:'i'+(++s.ao.iid),kind,owner,x,y,carrier:null,...(extra||{})};items(s).push(it);return it;};
const mk=it=>({id:it.id,x:it.x,y:it.y});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const inSide=(sd,x,m)=>sd==='left'?x<=15-m:x>=15+m;
function plcStart(s,ev){const q=[];if(s.tp<2)return;for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;
if(t.id==='flare-signal')q.push({p,kind:'flare',need:2});
if(t.id==='blood-rites'&&s.tp===2)q.push({p,kind:'ceremony',need:3});
if(t.id==='ritual'&&s.tp===2)q.push({p,kind:'ritual',need:1});}
if(q.length)s.ao.plc={q};else delete s.ao.plc;}
function plcCheck(s,p,kind,x,y){const q=oppo(s,p),sq=side(s,q),its=items(s);
if(!(x>0.5&&x<29.5&&y>0.5&&y<21.5))return'mimo hrací plochu';
if(kind==='flare'){if(!inSide(sq,x,2))return'Flare Site musí být celý v soupeřově území a víc než 2″ od centerline';if(y<=2||y>=20)return'víc než 2″ od neutrálních okrajů';if(its.some(i=>i.kind==='flare'&&i.owner===p&&dist(i,{x,y})<=3))return'víc než 3″ od tvých dalších Flare Site';}
if(kind==='ceremony'&&its.some(i=>i.kind==='ceremony'&&i.owner===p&&dist(i,{x,y})<4))return'Ceremony markery musí být aspoň 4″ od sebe';
if(kind==='ritual'){if(!inSide(sq,x,0.5))return'Ritual Site musí být celý v soupeřově území';if(y<5||y>17)return'nejméně 5″ od neutrálního okraje';}
return null;}
const _la=legalActions;legalActions=function(s,geo){
if(s&&s.ao&&s.ao.plc&&!s.ao.ini&&!s.ao.sel&&s.phase!=='ended'){const e=s.ao.plc.q[0];return[{type:'aoPlace',player:e.p,kind:e.kind}];}
const base=_la(s,geo);
if(!s||!s.ao||!s.ao.tac||s.ao.ini||s.ao.sel||s.ao.plc||s.phase!=='firefight'||!s.current||s.react||s.fight||s.mode||!s.mission||s.tp<2)return base;
const o=s.operatives[s.current];if(!o||o.removed||aplEff(o)-o.spent<1)return base;const p=o.owner,t=s.ao.tac[p];if(!t)return base;const g=geo||GEO||defaultGeo;if(g.inEnemyControlRange(s,o.id))return base;
const its=items(s),out=[],add=(kind,marker,extra)=>out.push({type:'aoAct',kind,operativeId:o.id,player:p,marker,...(extra||{})});
if(t.id==='flare-signal')for(const i of its)if(i.kind==='flare'&&i.owner===p&&!i.flared&&g.contests(s,o.id,mk(i)))add('flare',i.id);
if(t.id==='blood-rites')for(const i of its)if(i.kind==='ceremony'&&i.owner===p&&i.blooded&&!i.anointed&&g.contests(s,o.id,mk(i))&&markerControl(s,g,mk(i))===p)add('ritual',i.id);
if(t.id==='sabotage'&&its.filter(i=>i.kind==='sabotage'&&i.owner===p).length<2)add('sabotage',undefined,{needPos:true});
return out.length?[...base,...out]:base;};
const _aa=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='aoPlace'){if(!legalActions(state,geo).some(a=>a.type==='aoPlace'&&a.player===action.player&&a.kind===action.kind))throw new Error('illegal action: aoPlace');
if(typeof action.x!=='number')throw new Error('illegal action: klikni na mapu');
const s=structuredClone(state),ev=[],e=s.ao.plc.q[0],bad=plcCheck(s,e.p,e.kind,action.x,action.y);if(bad)throw new Error(bad);
addItem(s,e.kind,e.p,action.x,action.y);reveal(s,ev,e.p);e.need--;if(e.need<=0)s.ao.plc.q.shift();if(!s.ao.plc.q.length)delete s.ao.plc;return{state:s,events:ev};}
if(action&&action.type==='aoAct'&&(action.kind==='flare'||action.kind==='ritual'||action.kind==='sabotage')){
if(!legalActions(state,geo).some(a=>a.type==='aoAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],p=o.owner,its=items(s),g=geo||GEO||defaultGeo;
if(action.kind==='sabotage'){if(typeof action.x!=='number')throw new Error('klikni na mapu');const q=oppo(s,p),x=action.x,y=action.y;
if(dist(o.pos,{x,y})-rad(o)>2)throw new Error('marker musí být v control range operativce');if(!inSide(side(s,q),x,0.5))throw new Error('marker musí být celý v soupeřově území');
const ter=TERRAIN.filter(tt=>(tt.types||[]).includes('heavy')&&ptPoly([x,y],tt.poly)<=1);if(!ter.length)throw new Error('marker musí být do 1″ od Heavy terénu');
const free=ter.find(tt=>!its.some(i=>i.kind==='sabotage'&&i.owner===p&&i.terr===tt.id));if(!free)throw new Error('u tohoto terénu už máš Sabotage marker');
addItem(s,'sabotage',p,x,y,{terr:free.id});o.spent+=1;o.done.push('sabotage');reveal(s,ev,p);return{state:s,events:ev};}
o.spent+=1;o.done.push(action.kind);const i=its.find(x=>x.id===action.marker);
if(action.kind==='flare'&&i){i.flared=true;reveal(s,ev,p);pts(s,ev,p,1,2);}
if(action.kind==='ritual'&&i){i.anointed=true;reveal(s,ev,p);}
return{state:s,events:ev};}
const r=_aa(state,action,geo);if(action&&action.type==='aoChoose'&&r.state.ao&&r.state.tp>1&&!r.state.ao.ini)plcStart(r.state,r.events);return r;};
const _oi=onIncapacitated;onIncapacitated=function(s,ev,v){_oi(s,ev,v);if(!s.ao||!s.ao.tac)return;try{for(const p of s.order){const t=s.ao.tac[p];if(!t||t.id!=='blood-rites'||v.owner===p)continue;
let best=null,bd=3;for(const i of items(s))if(i.kind==='ceremony'&&i.owner===p&&!i.blooded){const d=dist(i,v.pos);if(d<=bd){bd=d;best=i;}}if(best){best.blooded=true;reveal(s,ev,p);}}}catch(e){s.ao.err=String(e&&e.message);}};
const _met=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.mission&&s.ao.tac&&s.tp>1){try{const g=geo||GEO||defaultGeo,its=items(s);
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
if(t.id==='sabotage'){let sc=0;for(const i of its)if(i.kind==='sabotage'&&i.owner===p){const c=markerControl(s,g,mk(i));if(c===q)i.disabled=true;else if(c===p)i.disabled=false;if(!i.disabled)sc++;}if(sc)pts(s,ev,p,sc,99);}
if(t.id==='ritual'){for(const i of its)if(i.kind==='ritual'&&i.owner===p){const sum=(list,own)=>list.filter(o=>g.contests(s,o.id,mk(i))&&(!own||!g.inEnemyControlRange(s,o.id))).reduce((a,o)=>a+o.apl,0);
const mine=sum(alive(s,p),true),theirs=sum(alive(s,q),false);if(mine>theirs){let n=1;if(!alive(s,q).some(o=>g.contests(s,o.id,mk(i))))n=2;pts(s,ev,p,n,2);}}}
if(t.id==='blood-rites'&&s.tp>=s.maxTp){let n=0;for(const i of its)if(i.kind==='ceremony'&&i.owner===p&&i.blooded)n+=i.anointed?2:1;if(n)pts(s,ev,p,n,99);}}}catch(e){s.ao.err=String(e&&e.message);}}
return _met(s,ev,geo);};
const _da=doApply;doApply=function(a,k){if(a&&a.type==='aoAct'&&a.needPos&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: umísti Sabotage marker (do 2″ od operativce, v soupeřově území, do 1″ od Heavy terénu).','Click the map to place the Sabotage marker.');render();return;}return _da(a,k);};
const PL={flare:['Flare Site',2],ceremony:['Ceremony marker',3],ritual:['Ritual Site',1]};
const _gp=gambitPanel;gambitPanel=function(add,h,L){if(S.ao&&S.ao.plc&&!S.ao.ini&&!S.ao.sel){const e=S.ao.plc.q[0],n=PL[e.kind];h(n[0]+' · '+T2('umístění','placement'));
add(E('p','hint',T2('Hráč '+e.p+': klikni na mapu a polož marker ('+e.need+' zbývá).','Player '+e.p+': click the map to place a marker ('+e.need+' left).')));
if(!smokeMode)smokeMode={type:'aoPlace',player:e.p,kind:e.kind};return;}_gp(add,h,L);};
const L2={cs:{'act.flare':'Flare (vystřelit)','act.ritual':'Blood Ritual (pomazat)'},en:{'act.flare':'Flare','act.ritual':'Blood Ritual'}};
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);
window.__ao38={plcStart};
}
}
