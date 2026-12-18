import{legalActions,applyAction}from'./game.js';import{createRng}from'./rng.js';import{polyX,inPoly,base}from'./geo2d.js';
const R_OF=o=>o.baseMm/2/25.4,PRIO=[];
const D=w=>w.atk*((7-Math.max(2,w.hit))/6)*(w.dmg[0]*0.6+w.dmg[1]*0.4);
const npoWithPos=(s,id,p)=>({...s,operatives:{...s.operatives,[id]:{...s.operatives[id],pos:{x:p[0],y:p[1]}}}});
const npoAlive=(s,f)=>Object.values(s.operatives).filter(o=>!o.removed&&f(o));
const dist=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y);
const npoBlocks=t=>t.passable===false||t.types.includes('wall')||(['heavy','light','vantage','blocking'].some(k=>t.types.includes(k))&&!t.types.includes('accessible')&&!t.types.includes('insignificant')&&!t.standable);
function expand(poly,d){const n=poly.length,c=poly.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0]);return poly.map((v,i)=>{const p=poly[(i+n-1)%n],q=poly[(i+1)%n];const nm=(a,b)=>{let ex=b[0]-a[0],ey=b[1]-a[1];const l=Math.hypot(ex,ey)||1;ex/=l;ey/=l;let nx=ey,ny=-ex;const mx=(a[0]+b[0])/2-c[0],my=(a[1]+b[1])/2-c[1];if(nx*mx+ny*my<0){nx=-nx;ny=-ny;}return[nx,ny];};
const n1=nm(p,v),n2=nm(v,q),k=1+n1[0]*n2[0]+n1[1]*n2[1];return[v[0]+d*(n1[0]+n2[0])/k,v[1]+d*(n1[1]+n2[1])/k];});}
function clear(p,q,blockers){for(const P of blockers){if(polyX(p,q,P))return false;if(inPoly([(p[0]+q[0])/2,(p[1]+q[1])/2],P))return false;if(inPoly([(3*p[0]+q[0])/4,(3*p[1]+q[1])/4],P)||inPoly([(p[0]+3*q[0])/4,(p[1]+3*q[1])/4],P))return false;}return true;}
export function route(geo,from,to,r){const T=(geo.terrain||[]).filter(npoBlocks),B=T.map(t=>expand(t.poly,r+0.01)),W=geo.board.w,H=geo.board.h;
const nodes=[from,to];for(const t of T)for(const v of expand(t.poly,r+0.02))if(v[0]>=r&&v[0]<=W-r&&v[1]>=r&&v[1]<=H-r)nodes.push(v);
const n=nodes.length,dd=Array(n).fill(Infinity),prev=Array(n).fill(-1),done=Array(n).fill(false);dd[0]=0;
for(let it=0;it<n;it++){let u=-1;for(let i=0;i<n;i++)if(!done[i]&&(u<0||dd[i]<dd[u]))u=i;if(u<0||dd[u]===Infinity)break;done[u]=true;if(u===1)break;
for(let v=0;v<n;v++){if(done[v])continue;const w=Math.hypot(nodes[u][0]-nodes[v][0],nodes[u][1]-nodes[v][1]);if(dd[u]+w<dd[v]&&clear(nodes[u],nodes[v],B)){dd[v]=dd[u]+w;prev[v]=u;}}}
if(dd[1]===Infinity)return null;const out=[];for(let v=1;v>=0;v=prev[v]){out.unshift(nodes[v]);if(v===0)break;}return out;}
function trimEnd(pts,c,d){const o=pts.slice();while(o.length>1&&Math.hypot(o[o.length-1][0]-c[0],o[o.length-1][1]-c[1])<d)o.pop();
if(o.length<pts.length&&o.length>=1){const P=o[o.length-1],L=pts[o.length];let lo=0,hi=1;for(let i=0;i<30;i++){const t=(lo+hi)/2,x=P[0]+(L[0]-P[0])*t,y=P[1]+(L[1]-P[1])*t;if(Math.hypot(x-c[0],y-c[1])>=d)lo=t;else hi=t;}o.push([P[0]+(L[0]-P[0])*lo,P[1]+(L[1]-P[1])*lo]);}return o;}
function walk(pts,limit){const out=[];let used=0,cur=pts[0];for(let i=1;i<pts.length;i++){const q=pts[i],len=Math.hypot(q[0]-cur[0],q[1]-cur[1]),rem=limit-used;if(rem<1)break;if(Math.ceil(len-1e-9)<=rem){out.push(q);used+=Math.ceil(len-1e-9);cur=q;}else{const t=Math.floor(rem)/len;out.push([cur[0]+(q[0]-cur[0])*t,cur[1]+(q[1]-cur[1])*t]);break;}}return out;}
const moveLimit=(o,kind,counteract)=>{const inj=o.wounds<o.maxWounds/2,mv=inj?Math.max(4,o.move-2):o.move;let l=kind==='dash'?3:kind==='charge'?mv+2:mv;if(counteract)l=Math.min(l,2);return l;};
const npoMarkers=s=>(s.joint&&s.joint.markers)||(s.mission&&s.mission.markers)||[];
function planRoute(s,geo,o,target,stop,kind,counteract){const r=R_OF(o),c=[target.pos.x,target.pos.y],rt=route(geo,[o.pos.x,o.pos.y],c,r);if(!rt)return null;const pts=trimEnd(rt,c,stop);if(pts.length<2)return null;
const lim=moveLimit(o,kind,counteract),cands=[];for(let l=lim;l>=1;l--){const path=walk(pts,l);if(!path.length)continue;const v=geo.validateMove(s,o.id,kind,path,{counteract});if(v.ok)cands.push({path,end:v.end});}
if(!cands.length)return null;if(kind==='charge')return cands[0].path;
for(const cd of cands){const tmp=npoWithPos(s,o.id,cd.end);if(geo.cover(tmp,target.id,o.id).cover)return cd.path;}return cands[0].path;}
function planGrid(s,geo,o,kind,counteract,score){const lim=moveLimit(o,kind,counteract);let best=null;for(let a=0;a<24;a++){const ang=a*Math.PI/12;for(let l=lim;l>=1;l--){const end=[o.pos.x+Math.cos(ang)*l,o.pos.y+Math.sin(ang)*l],path=[end];const v=geo.validateMove(s,o.id,kind,path,{counteract});if(!v.ok)continue;const sc=score(npoWithPos(s,o.id,v.end),v.end,l);if(!best||sc>best.sc)best={sc,path};}}return best;}
const targetsOf=(s,o)=>npoAlive(s,x=>x.owner!==o.owner);
function qualityAt(s,geo,o,end){const tmp=npoWithPos(s,o.id,end),en=targetsOf(tmp,o);let nonObs=false,cov=false;const ts=geo.shootTargets(tmp,o.id);for(const t of ts){if(!geo.cover(tmp,o.id,t).obscured)nonObs=true;}
for(const e of en)if(geo.cover(tmp,e.id,o.id).cover){cov=true;break;}let obj=false;for(const mk of npoMarkers(s)){if(geo.contests(tmp,o.id,mk))obj=true;}return{nonObs,cov,obj};}
function planMove(s,geo,o,kind,counteract){const en=targetsOf(s,o);if(!en.length)return null;const beh=o.behaviour;
if(kind==='charge'){let best=null;for(const e of en){const stop=R_OF(o)+R_OF(e)+0.6,p=planRoute(s,geo,o,e,stop,'charge',counteract);if(p){const len=p.reduce((a,q,i)=>a+Math.hypot(q[0]-(i?p[i-1][0]:o.pos.x),q[1]-(i?p[i-1][1]:o.pos.y)),0);if(!best||len<best.len)best={len,p};}}return best?best.p:null;}
if(beh==='marksman'){const b=planGrid(s,geo,o,kind,counteract,(st,end,l)=>{const q=qualityAt(st,geo,o,end);return(q.nonObs?4:0)+(q.cov?2:0)+(q.obj?1:0)-l*0.01;});
if(b&&b.sc>=1)return b.path;if(kind==='fallBack')return b?b.path:null;}
const close=en.reduce((a,e)=>dist(o,e)<dist(o,a)?e:a);return planRoute(s,geo,o,close,R_OF(o)+R_OF(close)+1.3,kind,counteract);}
const ORDER={brawler:['fight','charge','reposition','dash'],marksman:['fallBack','shoot','reposition','dash']};
function pickFight(s,geo,o,opts){const by={};for(const a of opts)(by[a.target]=by[a.target]||[]).push(a);const score=id=>{const t=s.operatives[id];return(t.wounds<t.maxWounds?4:0)+(npoMarkers(s).some(mk=>geo.contests(s,id,mk))?2:0)+(t.ready?1:0);};
const id=Object.keys(by).sort((a,b)=>score(b)-score(a)||(a<b?-1:1))[0];return by[id].sort((a,b)=>D(o.weapons[b.weapon])-D(o.weapons[a.weapon]))[0];}
function pickShoot(s,geo,o,opts){const by={};for(const a of opts)(by[a.target]=by[a.target]||[]).push(a);const sc=id=>{const t=s.operatives[id],c=geo.cover(s,o.id,id);return[c.obscured?0:1,c.cover?0:1,npoMarkers(s).some(mk=>geo.contests(s,id,mk))?1:0,-dist(o,t),t.wounds<t.maxWounds?1:0,t.ready?1:0];};
const cmp=(a,b)=>{const x=sc(a),y=sc(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return y[i]-x[i];return a<b?-1:1;};const id=Object.keys(by).sort(cmp)[0];return by[id].sort((a,b)=>D(o.weapons[b.weapon])-D(o.weapons[a.weapon]))[0];}
function chooseFor(s,geo,o,L,counteract){const mine=L.filter(a=>a.operativeId===o.id);
for(const kind of ORDER[o.behaviour]){const opts=mine.filter(a=>a.kind===kind&&(a.type==='performAction'||a.type==='counteract'));if(!opts.length)continue;
if(kind==='fight')return pickFight(s,geo,o,opts);if(kind==='shoot')return pickShoot(s,geo,o,opts);
const path=planMove(s,geo,o,kind,counteract);if(path)return{...opts[0],path};}return null;}
function canActNow(s,geo,o){const inCr=geo.inEnemyControlRange(s,o.id);if(o.behaviour==='brawler')return inCr||!!planMove(s,geo,o,'charge',false);return!inCr&&geo.shootTargets(s,o.id).length>0;}
function activationScore(s,geo,o){const can=canActNow(s,geo,o)?1:0,threat=Math.max(...o.weapons.map(D)),en=targetsOf(s,o),close=en.length?en.reduce((a,e)=>dist(o,e)<dist(o,a)?e:a):null;
const open=close&&!geo.cover(s,close.id,o.id).cover?1:0;return[can,can?threat:0,open,close?-dist(o,close):0];}
function fightChoice(s,L){const f=s.fight;if(f.step==='weapon'){const d=s.operatives[f.defenderId];return L.slice().sort((a,b)=>D(d.weapons[b.weapon])-D(d.weapons[a.weapon]))[0];}
const isA=f.turn===f.attackerId,me=isA?f.a:f.d,opp=isA?f.d:f.a,mo=s.operatives[f.turn],oo=s.operatives[isA?f.defenderId:f.attackerId],ow=oo.weapons[isA?f.dw:f.aw];
const threat=opp.n*ow.dmg[0]+opp.c*ow.dmg[1];const blocks=L.filter(a=>a.type==='fightBlock');
if(threat>=mo.wounds&&blocks.length)return blocks.sort((a,b)=>(b.blocks==='c'?1:0)-(a.blocks==='c'?1:0)||(b.die==='c'?1:0)-(a.die==='c'?1:0))[0];
const st=L.filter(a=>a.type==='fightStrike');return st.find(a=>a.die==='c')||st[0];}
export function npoAction(s,geo,npo='N'){if(s.phase==='ended')return null;if(s.react)return s.react.player===npo?{type:'passReaction',player:npo}:null;const L=legalActions(s,geo);if(!L.length)return null;
if(s.phase==='strategy')return s.turn===npo?L[0]:null;
if(s.fight){return s.operatives[L[0].operativeId]&&s.operatives[L[0].operativeId].owner===npo?fightChoice(s,L):null;}
if(s.active!==npo)return null;
if(s.current){const o=s.operatives[s.current];return chooseFor(s,geo,o,L,false)||L.find(a=>a.type==='endActivation');}
const act=L.filter(a=>a.type==='activate');
if(act.length){const ready=[...new Set(act.map(a=>a.operativeId))].map(id=>s.operatives[id]);const sc=ready.map(o=>({o,s:activationScore(s,geo,o)}));
sc.sort((a,b)=>{for(let i=0;i<a.s.length;i++)if(a.s[i]!==b.s[i])return b.s[i]-a.s[i];return a.o.id<b.o.id?-1:1;});const o=sc[0].o,can=sc[0].s[0]===1;
return act.find(a=>a.operativeId===o.id&&a.order===(can?'engage':'conceal'));}
const cs=L.filter(a=>a.type==='counteract');for(const o of new Set(cs.map(a=>s.operatives[a.operativeId]))){const c=chooseFor(s,geo,o,cs,true);if(c)return c;}
return L.find(a=>a.type==='declineCounteract');}
export function runNpo(state,geo,max=300){let s=state;const events=[];for(let i=0;i<max;i++){const a=npoAction(s,geo);if(!a)break;const r=applyAction(s,a,geo);s=r.state;events.push(...r.events);if(s.phase==='ended')break;}return{state:s,events};}
