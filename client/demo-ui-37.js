
{
const A=window.__ao;
if(A){
const CAP={'sweep-clear':2,'steal-intelligence':99,'scan-enemy-position':2,'trophies':2,'place-devices':2,'intercept-enemy-plans':99};
for(const k of Object.keys(CAP))A.IMPL[k]={cap:CAP[k]};
const oppo=(s,p)=>s.order.find(x=>x!==p);
const rad=o=>o.baseMm/2/25.4;
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const reveal=(s,ev,p)=>{const t=s.ao.tac[p];if(t&&!t.revealed){t.revealed=true;ev.push({t:'aoReveal',player:p,op:t.id});}};
const pts=(s,ev,p,n,cap)=>{const t=s.ao.tac[p];t.tpPts=t.tpPts||0;const k=Math.min(n,cap-t.tpPts);if(k<=0)return;t.tpPts+=k;reveal(s,ev,p);addVp(s,ev,p,k,'tac:'+t.id);};
const items=s=>{s.ao.items=s.ao.items||[];s.ao.iid=s.ao.iid||0;return s.ao.items;};
const addItem=(s,kind,owner,x,y,extra)=>{const it={id:'i'+(++s.ao.iid),kind,owner,x,y,carrier:null,...(extra||{})};items(s).push(it);return it;};
const mk=it=>({id:it.id,x:it.x,y:it.y});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const cnt=(s,p,k)=>{const c=(s.ao.cnt=s.ao.cnt||{});const key=s.tp+':'+p+':'+k;return c[key]||0;};
const bump=(s,p,k)=>{const c=(s.ao.cnt=s.ao.cnt||{});const key=s.tp+':'+p+':'+k;c[key]=(c[key]||0)+1;};
const ctlOf=(s,g,it)=>{try{return markerControl(s,g,mk(it));}catch(e){return null;}};
function killerOf(s,v){const f=s.fight;if(f&&f.attackerId&&f.defenderId){const id=v.id===f.attackerId?f.defenderId:v.id===f.defenderId?f.attackerId:null;const k=id&&s.operatives[id];if(k&&k.owner!==v.owner)return k;}
const c=s.current&&s.operatives[s.current];return c&&c.owner!==v.owner&&!c.removed?c:null;}
const _oi=onIncapacitated;onIncapacitated=function(s,ev,v){_oi(s,ev,v);if(!s.ao||!s.ao.tac)return;try{const g=GEO||defaultGeo,k=killerOf(s,v);
for(const it of items(s))if(it.carrier===v.id){it.carrier=null;it.x=v.pos.x;it.y=v.pos.y;}
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;
if(t.id==='trophies'&&k&&k.owner===p&&(t.placed||0)<6){t.placed=(t.placed||0)+1;addItem(s,'trophy',p,v.pos.x,v.pos.y);reveal(s,ev,p);}
else if(t.id==='steal-intelligence'&&k&&k.owner===p){addItem(s,'intel',p,v.pos.x,v.pos.y);reveal(s,ev,p);}
else if(t.id==='sweep-clear'&&v.owner!==p){t.swept=t.swept||{};for(const m of s.mission.markers)if(g.contests(s,v.id,m)){t.swept[m.id]=1;reveal(s,ev,p);}}}}catch(e){s.ao.err=String(e&&e.message);}};
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);
if(!s||!s.ao||!s.ao.tac||s.ao.ini||s.ao.sel||s.phase!=='firefight'||!s.current||s.react||s.fight||s.mode||!s.mission||s.tp<2)return base;
const o=s.operatives[s.current];if(!o||o.removed||aplEff(o)-o.spent<1)return base;const p=o.owner,t=s.ao.tac[p],q=oppo(s,p),g=geo||GEO||defaultGeo,out=[];if(!t)return base;
const inCr=g.inEnemyControlRange(s,o.id),add=(kind,marker)=>out.push({type:'aoAct',kind,operativeId:o.id,player:p,marker});
const its=items(s);
if(!inCr){
if(t.id==='sweep-clear')for(const m of s.mission.markers)if(g.contests(s,o.id,m)&&markerControl(s,g,m)===p&&!(t.cleared||{})[m.id])add('clear',m.id);
if(t.id==='scan-enemy-position'&&cnt(s,p,'scan')<2&&!its.some(i=>i.kind==='scanner'&&i.owner===p&&dist(i,o.pos)<=6))add('scan');
if(t.id==='trophies')for(const i of its)if(i.kind==='trophy'&&i.owner===p&&!i.carrier&&g.contests(s,o.id,mk(i))&&ctlOf(s,g,i)===p)add('claim',i.id);
if(t.id==='place-devices'&&its.filter(i=>i.kind==='device'&&i.owner===p).length<2)add('device');
if(t.id==='intercept-enemy-plans'&&cnt(s,p,'intercept')<2&&!its.some(i=>i.carrier===o.id))for(const e of alive(s,q))if(!e.intercepted&&dist(e.pos,o.pos)-rad(e)-rad(o)<=3)add('intercept',e.id);
if(t.id==='steal-intelligence'){const mine=its.filter(i=>i.carrier===o.id);if(mine.length<2&&!mine.some(i=>i.kind!=='intel'))for(const i of its)if(i.kind==='intel'&&i.owner===p&&!i.carrier&&g.contests(s,o.id,mk(i)))add('pickup',i.id);}
}
if(!inCr)for(const i of its)if(i.kind==='device'&&i.owner===q&&s.ao.tac[q]&&g.contests(s,o.id,mk(i)))add('disarm',i.id);
return out.length?[...base,...out]:base;};
const _aa=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='aoAct'){if(!legalActions(state,geo).some(a=>a.type==='aoAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],p=o.owner,t=s.ao.tac[p],its=items(s),g=geo||GEO||defaultGeo;
o.spent+=1;o.done.push(action.kind);
if(action.kind==='clear'){t.cleared=t.cleared||{};t.cleared[action.marker]=1;reveal(s,ev,p);}
else if(action.kind==='scan'){let n=0;for(const e of alive(s,oppo(s,p)))if(dist(e.pos,o.pos)-rad(e)<=4)n+=e.apl;addItem(s,'scanner',p,o.pos.x,o.pos.y,{pts:n});bump(s,p,'scan');reveal(s,ev,p);ev.push({t:'aoAct',player:p,operativeId:o.id,kind:'scan',n});}
else if(action.kind==='claim'){const i=its.findIndex(x=>x.id===action.marker);if(i>=0)its.splice(i,1);reveal(s,ev,p);pts(s,ev,p,1,2);}
else if(action.kind==='device'){addItem(s,'device',p,o.pos.x,o.pos.y);reveal(s,ev,p);}
else if(action.kind==='disarm'){const i=its.findIndex(x=>x.id===action.marker);if(i>=0){const own=its[i].owner;its.splice(i,1);reveal(s,ev,own);}}
else if(action.kind==='intercept'){const e=s.operatives[action.marker];e.intercepted=s.tp;addItem(s,'plan',p,o.pos.x,o.pos.y,{carrier:o.id});bump(s,p,'intercept');reveal(s,ev,p);ev.push({t:'aoAct',player:p,operativeId:o.id,kind:'intercept',target:e.id});}
else if(action.kind==='pickup'){const i=its.find(x=>x.id===action.marker);if(i)i.carrier=o.id;}
return{state:s,events:ev};}
return _aa(state,action,geo);};
const _met=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.mission&&s.ao.tac&&s.tp>1){try{const g=geo||GEO||defaultGeo,m=s.mission,its=items(s);
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
if(t.id==='sweep-clear'){let sc=0;const ck=t.cleared||{},sw=t.swept||{};
for(const mkr of m.markers){const mid=mkr.role==='centre'||mkr.role===q;const enemyC=alive(s,q).some(e=>g.contests(s,e.id,mkr));
if(mid&&ck[mkr.id]&&!enemyC)sc+=sw[mkr.id]?2:1;else if(sw[mkr.id]&&markerControl(s,g,mkr)===p)sc+=1;}
if(sc)pts(s,ev,p,sc,2);t.cleared={};t.swept={};}
if(t.id==='scan-enemy-position'){let sum=0;for(let i=its.length-1;i>=0;i--){const it=its[i];if(it.kind==='scanner'&&it.owner===p&&!it.carrier&&ctlOf(s,g,it)===p){sum+=it.pts||0;its.splice(i,1);}}
if(sum>=8)pts(s,ev,p,2,2);else if(sum>=6)pts(s,ev,p,1,2);}
if(t.id==='place-devices'){const used=new Set();let sc=0;for(const it of its.filter(x=>x.kind==='device'&&x.owner===p)){const cand=alive(s,q).filter(e=>dist(e.pos,it)-rad(e)<=4&&m.markers.some(mm=>g.contests(s,e.id,mm))&&!used.has(e.id))[0];if(cand){used.add(cand.id);sc++;}}if(sc)pts(s,ev,p,sc,2);}
if(t.id==='intercept-enemy-plans'){let sc=0;for(const it of its)if(it.kind==='plan'&&it.owner===p&&it.carrier&&s.operatives[it.carrier]&&!s.operatives[it.carrier].removed)sc++;if(sc)pts(s,ev,p,sc,99);}
if(t.id==='steal-intelligence'){const car=its.filter(it=>it.kind==='intel'&&it.owner===p&&it.carrier&&s.operatives[it.carrier]&&!s.operatives[it.carrier].removed).length;if(car)pts(s,ev,p,s.tp>=s.maxTp?car+1:1,99);}}
s.ao.items=its.filter(it=>it.kind!=='plan');}catch(e){s.ao.err=String(e&&e.message);}}
return _met(s,ev,geo);};
const L2={cs:{'act.clear':'Clear (vyčistit marker)','act.scan':'Scan Enemies (skenovat)','act.claim':'Claim Trophy (sebrat trofej)','act.device':'Place Device (položit zařízení)','act.disarm':'Zničit nepřátelské zařízení','act.intercept':'Intercept Enemy Plans (zachytit plány)','act.pickup':'Pick Up Marker (zvednout)'},en:{'act.clear':'Clear (clear marker)','act.scan':'Scan Enemies','act.claim':'Claim Trophy','act.device':'Place Device','act.disarm':'Destroy enemy device','act.intercept':'Intercept Enemy Plans','act.pickup':'Pick Up Marker'}};
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);
const _fmt=fmt;fmt=function(e){if(e.t==='aoAct'){if(e.kind==='scan')return'Hráč '+e.player+' skenuje: '+e.n+' Scan bodů';if(e.kind==='intercept')return'Hráč '+e.player+' zachytil plány: '+nm(e.target);}return _fmt(e);};
const IC={trophy:'T',intel:'I',scanner:'S',device:'D',plan:'P',flare:'F',ceremony:'C',ritual:'R',sabotage:'X'};
const _pt=paint;paint=function(now){_pt(now);try{if(mode!=='game'||PG||!S||!S.ao||!S.ao.items||!S.ao.items.length)return;const B=basis(),sc=cv.width/(innerWidth||cv.width),r=Math.max(6,Math.round(9*sc));
cx.save();cx.textAlign='center';cx.textBaseline='middle';cx.font='700 '+Math.round(r*1.2)+'px Barlow Condensed, Arial Narrow, sans-serif';
for(const it of S.ao.items){let x=it.x,y=it.y;if(it.carrier){const c=S.operatives[it.carrier];if(!c||c.removed)continue;x=c.pos.x+0.4;y=c.pos.y-0.4;}
const p=proj([x,y,0.1],B);cx.globalAlpha=(it.disabled||it.flared)?0.4:1;cx.beginPath();cx.arc(p[0],p[1],r,0,Math.PI*2);cx.fillStyle='rgba(12,13,15,.85)';cx.fill();cx.lineWidth=Math.max(1.5,2*sc);cx.strokeStyle=(OWN[it.owner]||{}).c||'#fff';cx.stroke();cx.fillStyle='#fff';cx.fillText(it.kind==='ceremony'?(it.anointed?'A':it.blooded?'B':'C'):(IC[it.kind]||'?'),p[0],p[1]+1);}
cx.restore();}catch(e){}};
window.__ao37={addItem};
}
}
