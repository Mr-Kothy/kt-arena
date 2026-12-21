// APPROVED OPS 2025, THE REMAINING TAC OPS (build 157). demo-ui-33 has the texts and demo-ui-35/36 the engine of 5 tac ops of the 2025 pack (Rout, Dominate, Martyrs, Sweep & Clear, Steal Intelligence) and of all 12 of the 2026 pack.
// This file adds the other seven cards of the 2025 deck (text from Approved-Ops-2025, pages 5 to 7), written the same way as demo-ui-36 (items in s.ao.items, per-player state in s.ao.tac[p], scoring in missionEndTp, actions as type 'aoAct'):
//   Infiltration: Plant Devices (action Plant Device, Device tokens on objective markers), Track Enemy (concealed operative within 6 inches that nobody can shoot back at)
//   Recon: Flank (revealed as a STRATEGIC GAMBIT, two flanks, control by APL), Retrieval (action Retrieve + Pick Up Marker, 1 VP per searched marker, 1 VP per carried marker at the end), Scout Enemy Movement (action Scout, monitored operatives)
//   Security: Plant Banner (action Plant Banner, click on the map; Pick Up Marker on the banner), Envoy (STRATEGIC GAMBIT every turning point after the first)
// Two of them need a STRATEGIC GAMBIT: this file adds the action type 'aoGambit' to the strategy phase (the panel of the gambits shows it; it ends the turn of the gambit like useGambit does: passes = 0, turn = next player).
// Nothing of this was run or tested in the game (written in build 157). Rules that the text of the PDF leaves open are listed in docs/rules-inventory.md, section 8b.
// Must come after demo-ui-36 and before demo-ui-39 (the wrappers of legalActions / applyAction / missionEndTp / paint go one over another in the order of the files).
(()=>{
const A=window.__ao,U=window.__ui33;
if(!A||!U||!U.TAC)return;
const o2=(arch,n,pack,rev,rules,act,vp,s)=>({arch,n,pack,rev,rules,act,vp,s});
U.TAC.push(
 o2('Infiltration','Plant Devices',2025,'poprvé, když tvůj operativec provede akci Plant Device.',null,'Plant Device (1 AP): objective marker, který aktivní operativec ovládá, získá tvůj Device token. Ne v 1. TP, v control range nepřítele ani u markeru, který tvůj Device token už má.','Na konci TP po 1.: má-li soupeřův objective marker tvůj Device token, 1 VP. Za každý další objective marker s tvým Device tokenem, který kontestují nepřátelé, 1 VP. Nejvýš 2 VP za TP.','Device tokeny na objective markerech, hlavně na soupeřově'),
 o2('Infiltration','Track Enemy',2025,'poprvé, když z této operace získáš VP.','Nepřátelský operativec je sledován (tracked), je-li platným cílem pro tvůj operativce do 6″ od něj. Ten tvůj operativec musí mít order Conceal, nesmí být platným cílem pro sledovaného nepřítele a nesmí být v control range nepřátel.',null,'Na konci TP po 1.: je-li sledován jeden nepřátelský operativec, 1 VP (ve 4. TP 2 VP). Jsou-li sledováni dva a víc, 2 VP. Nejvýš 2 VP za TP.','skrytí operátoři, které nikdo nevidí, sledují nepřátele'),
 o2('Recon','Flank',2025,'jako Strategic gambit.','Kolbiště se dělí na dvě křídla čárou ve středu mezi hráčskými okraji (jako centerline, jen kolmo). Operativec kontestuje křídlo, je-li celý v něm a celý v soupeřově území. Křídlo ovládáš, je-li součet APL tvých kontestujících operativců vyšší než u nepřátel.',null,'Po odhalení na konci TP po 1. za každé ovládané křídlo 1 VP. Ve 4. TP 2 VP za křídlo, které jsi ovládal i na konci 3. TP. Nejvýš 2 VP za TP.','dvě křídla, čtyři součty APL'),
 o2('Recon','Retrieval',2025,'poprvé, když z této operace získáš VP.','Operativci mohou provádět Pick Up Marker na tvých Retrieval markerech.','Retrieve (1 AP): ovládá-li aktivní operativec objective marker, který tvé týmy ještě neprohledaly, nese nyní tvůj Retrieval marker a objective marker je prohledaný. Ne v 1. TP, v control range nepřítele ani nese-li už nějaký marker.','Poprvé, když je každý objective marker tvým týmem prohledán, 1 VP. Na konci bitvy za každý tvůj Retrieval marker, který tví operativci nesou, 1 VP.','prohledávání objective markerů, které pak odnášíš'),
 o2('Recon','Scout Enemy Movement',2025,'poprvé, když tvůj operativec provede akci Scout.',null,'Scout (1 AP): vyber připraveného (ready) nepřátelského operativce, který je viditelný pro aktivního operativce a je od něj ve vzdálenosti víc než 6″. Je monitored do kroku Ready příští fáze Strategy. Ne s orderem Engage, v 1. TP ani v control range nepřítele.','Na konci TP po 1. za každého monitored nepřátelského operativce, který je viditelný pro nějakého tvého operativce, 1 VP (nemusí jej vidět ten, kdo provedl Scout). Nejvýš 2 VP za TP.','označování nepřátel, které pak musíš vidět'),
 o2('Security','Plant Banner',2025,'když provedeš akci Plant Banner.','Operativci mohou provádět Pick Up Marker na tvém Banner markeru.','Plant Banner (1 AP): polož svůj Banner marker do control range aktivního operativce, celý do soupeřova území a víc než 5″ od neutrálního okraje killzone. Ne v 1. TP, v control range nepřítele, ani pokud už akci v bitvě některý tvůj operativec provedl.','Na konci TP po 1.: je-li tvůj Banner celý v soupeřově území a ovládají ho tví operativci, 1 VP; když ho nekontestuje žádný nepřítel, 2 VP. Banner musí ležet v killzone, ne být nesený.','vlajka hluboko v soupeřově území'),
 o2('Security','Envoy',2025,'poprvé, když vybereš envoye.','Jako Strategic gambit v každém TP po 1. vyber jednoho svého operativce, který bude tvůj envoy do kroku Ready příští fáze Strategy. Nelze vybrat operativce, který byl envoyem v dřívějším TP, ani toho, který se ignoruje pro kill op.',null,'Na konci TP po 1.: je-li tvůj envoy celý v soupeřově území a mimo control range nepřátel, 1 VP; když navíc v tomto TP neztratil žádná zranění, 2 VP.','vyslanec v soupeřově území bez zranění')
);
for(const id of['plant-devices','track-enemy','flank','retrieval','scout-enemy-movement','plant-banner','envoy'])A.IMPL[id]={cap:2};
// ---- helpers (the same as in demo-ui-36) ----
const slugOf=A.slug||(n=>String(n).toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,''));
const oppo=(s,p)=>s.order.find(x=>x!==p);
const rad=o=>o.baseMm/2/25.4;
const MR=10/25.4;
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const side=(s,p)=>{const as=(s.deploy&&s.deploy.assign)||{};return as[p]||(p===s.order[0]?'left':'right');};
const whole=(o,sd)=>sd==='left'?o.pos.x+rad(o)<=15:o.pos.x-rad(o)>=15;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const edge=(a,b)=>dist(a.pos,b.pos)-rad(a)-rad(b);
const items=s=>{s.ao.items=s.ao.items||[];s.ao.iid=s.ao.iid||0;return s.ao.items;};
const addItem=(s,kind,owner,x,y,extra)=>{const it={id:'i'+(++s.ao.iid),kind,owner,x,y,carrier:null,...(extra||{})};items(s).push(it);return it;};
const mkOf=it=>({id:it.id,x:it.x,y:it.y});
const reveal=(s,ev,p)=>{const t=s.ao.tac[p];if(t&&!t.revealed){t.revealed=true;ev.push({t:'aoReveal',player:p,op:t.id});}};
const pts=(s,ev,p,n,cap)=>{const t=s.ao.tac[p];t.tpPts=t.tpPts||0;const k=Math.min(n,cap-t.tpPts);if(k<=0)return;t.tpPts+=k;reveal(s,ev,p);addVp(s,ev,p,k,'tac:'+t.id);};
const vis=(g,a,b)=>{try{return !!(g.visible(a,b));}catch(e){return false;}};
const targetsOf=(s,g,f)=>{try{return g.shootTargets(s,f.id,null)||[];}catch(e){return[];}};
const ctl=(s,g,m)=>{try{return markerControl(s,g,m);}catch(e){return null;}};
const MY=['plantDev','scout','retrieve','retPick','banner','bannerPick'];
// ---- legal actions: the gambits (Flank, Envoy) and the mission actions ----
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);
 try{
 if(!s||!s.ao||!s.ao.tac||s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch||s.phase==='ended'||!s.mission)return base;const g=geo||GEO||defaultGeo;
 if(s.phase==='strategy'){const pg=base.find(a=>a.type==='passGambit');if(!pg)return base;const p=pg.player,t=s.ao.tac[p];if(!t)return base;const out=[];
  if(t.id==='flank'&&!t.revealed)out.push({type:'aoGambit',player:p,kind:'flank'});
  if(t.id==='envoy'&&s.tp>=2&&t.envoyTp!==s.tp)for(const o of alive(s,p))if(!(t.envoyUsed||[]).includes(o.id))out.push({type:'aoGambit',player:p,kind:'envoy',target:o.id});
  return out.length?[...base,...out]:base;}
 if(s.phase!=='firefight'||!s.current||s.react||s.fight||s.mode||s.tp<2)return base;
 const o=s.operatives[s.current];if(!o||o.removed||aplEff(o)-o.spent<1)return base;const p=o.owner,t=s.ao.tac[p],q=oppo(s,p);if(!t)return base;
 if(g.inEnemyControlRange(s,o.id))return base;
 const its=items(s),out=[],add=(kind,marker,extra)=>out.push({type:'aoAct',kind,operativeId:o.id,player:p,marker,...(extra||{})}),carrying=its.some(i=>i.carrier===o.id);
 if(t.id==='plant-devices')for(const m of s.mission.markers)if(g.contests(s,o.id,m)&&ctl(s,g,m)===p&&!(t.dev||{})[m.id])add('plantDev',m.id);
 if(t.id==='scout-enemy-movement'&&o.order!=='engage')for(const e of alive(s,q))if(e.ready&&edge(o,e)>6&&vis(g,o,e))add('scout',e.id);
 if(t.id==='retrieval'){if(!carrying)for(const m of s.mission.markers)if(g.contests(s,o.id,m)&&ctl(s,g,m)===p&&!(t.searched||{})[m.id])add('retrieve',m.id);
  if(!carrying)for(const i of its)if(i.kind==='retrieval'&&i.owner===p&&!i.carrier&&g.contests(s,o.id,mkOf(i)))add('retPick',i.id);}
 if(t.id==='plant-banner'&&!t.bannerDone)add('banner',undefined,{needPos:true});
 if(!carrying)for(const i of its)if(i.kind==='banner'&&!i.carrier&&g.contests(s,o.id,mkOf(i)))add('bannerPick',i.id);
 return out.length?[...base,...out]:base;
 }catch(e){if(s&&s.ao)s.ao.err=String(e&&e.message);return base;}};
// ---- applying ----
const _aa=applyAction;applyAction=function(state,action,geo){
 if(action&&action.type==='aoGambit'){if(!legalActions(state,geo).some(a=>a.type==='aoGambit'&&a.player===action.player&&a.kind===action.kind&&a.target===action.target))throw new Error('illegal action: aoGambit');
  const s=structuredClone(state),ev=[],p=action.player,t=s.ao.tac[p];
  if(action.kind==='flank'){t.revealed=true;t.flankOn=true;ev.push({t:'aoReveal',player:p,op:t.id});}
  else{t.envoyUsed=(t.envoyUsed||[]).concat(action.target);t.envoyTp=s.tp;t.envoy=action.target;t.envoyW0=s.operatives[action.target].wounds;reveal(s,ev,p);ev.push({t:'aoGambit',player:p,kind:'envoy',target:action.target});}
  s.passes=0;if(!s.rally)s.turn=nextP(s,s.turn);return{state:s,events:ev};}
 if(action&&action.type==='aoAct'&&MY.includes(action.kind)){
  if(!legalActions(state,geo).some(a=>a.type==='aoAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
  const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],p=o.owner,q=oppo(s,p),t=s.ao.tac[p],its=items(s),g=geo||GEO||defaultGeo;
  if(action.kind==='banner'){if(typeof action.x!=='number')throw new Error('klikni na mapu');const x=action.x,y=action.y,H=(g.board&&g.board.h)||22,sq=side(s,q);
   if(dist(o.pos,{x,y})-rad(o)-MR>1)throw new Error('marker musí být v control range operativce');
   if(!(sq==='left'?x+MR<=15:x-MR>=15))throw new Error('Banner musí být celý v soupeřově území');
   if(!(y-MR>5&&H-y-MR>5))throw new Error('Banner musí být víc než 5″ od neutrálního okraje killzone');
   o.spent+=1;o.done.push('banner');addItem(s,'banner',p,x,y);t.bannerDone=true;reveal(s,ev,p);return{state:s,events:ev};}
  o.spent+=1;o.done.push(action.kind);
  if(action.kind==='plantDev'){t.dev=t.dev||{};t.dev[action.marker]=true;reveal(s,ev,p);ev.push({t:'aoAct',player:p,operativeId:o.id,kind:'plantDev',marker:action.marker});}
  else if(action.kind==='scout'){const e=s.operatives[action.marker];e.monitored=s.tp;reveal(s,ev,p);ev.push({t:'aoAct',player:p,operativeId:o.id,kind:'scout',target:e.id});}
  else if(action.kind==='retrieve'){t.searched=t.searched||{};t.searched[action.marker]=true;addItem(s,'retrieval',p,o.pos.x,o.pos.y,{carrier:o.id});reveal(s,ev,p);pts(s,ev,p,1,99);ev.push({t:'aoAct',player:p,operativeId:o.id,kind:'retrieve',marker:action.marker});}
  else if(action.kind==='retPick'||action.kind==='bannerPick'){const i=its.find(x=>x.id===action.marker);if(i)i.carrier=o.id;}
  return{state:s,events:ev};}
 return _aa(state,action,geo);};
// ---- scoring at the end of a turning point ----
const _met=missionEndTp;missionEndTp=function(s,ev,geo){
 if(s.ao&&s.mission&&s.ao.tac&&s.tp>1){try{const g=geo||GEO||defaultGeo,m=s.mission,its=items(s);
  for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
   if(t.id==='plant-devices'){const dv=t.dev||{};let sc=0;for(const mk of m.markers){if(!dv[mk.id])continue;if(mk.role===q)sc++;else if(alive(s,q).some(e=>g.contests(s,e.id,mk)))sc++;}if(sc)pts(s,ev,p,sc,2);}
   if(t.id==='track-enemy'){let n=0;for(const e of alive(s,q)){const eT=targetsOf(s,g,e);if(alive(s,p).some(f=>f.order==='conceal'&&!g.inEnemyControlRange(s,f.id)&&edge(f,e)<=6&&targetsOf(s,g,f).includes(e.id)&&!eT.includes(f.id)))n++;}
    if(n>=2)pts(s,ev,p,2,2);else if(n===1)pts(s,ev,p,s.tp===4?2:1,2);}
   if(t.id==='flank'&&t.revealed){const H=(g.board&&g.board.h)||22,sq=side(s,q),sp=side(s,p),inF=(o,f)=>f===0?o.pos.y+rad(o)<=H/2:o.pos.y-rad(o)>=H/2,prev=t.fl||{},cur={};let sc=0;
    for(const f of[0,1]){const a=alive(s,p).filter(o=>whole(o,sq)&&inF(o,f)).reduce((x,o)=>x+o.apl,0),b=alive(s,q).filter(o=>whole(o,sp)&&inF(o,f)).reduce((x,o)=>x+o.apl,0);cur[f]=a>b;if(a>b)sc+=(s.tp===4&&prev[f])?2:1;}
    t.fl=cur;if(sc)pts(s,ev,p,sc,2);}
   if(t.id==='scout-enemy-movement'){let sc=0;for(const e of alive(s,q))if(e.monitored===s.tp&&alive(s,p).some(f=>vis(g,f,e)))sc++;if(sc)pts(s,ev,p,sc,2);}
   if(t.id==='plant-banner'){for(const i of its)if(i.kind==='banner'&&i.owner===p&&!i.carrier&&(side(s,q)==='left'?i.x+MR<=15:i.x-MR>=15)&&ctl(s,g,mkOf(i))===p){const contested=alive(s,q).some(e=>g.contests(s,e.id,mkOf(i)));pts(s,ev,p,contested?1:2,2);}}
   if(t.id==='envoy'&&t.envoyTp===s.tp){const e=s.operatives[t.envoy];if(e&&!e.removed&&!g.inEnemyControlRange(s,e.id)&&whole(e,side(s,q)))pts(s,ev,p,e.wounds>=t.envoyW0?2:1,2);}
   if(t.id==='retrieval'&&s.tp>=s.maxTp){let n=0;for(const i of its)if(i.kind==='retrieval'&&i.owner===p&&i.carrier&&s.operatives[i.carrier]&&!s.operatives[i.carrier].removed&&s.operatives[i.carrier].owner===p)n++;if(n)pts(s,ev,p,n,99);}}
 }catch(e){s.ao.err=String(e&&e.message);}}
 return _met(s,ev,geo);};
// ---- the click for the Banner, the gambit buttons, texts, the letters on the board ----
const _da=doApply;doApply=function(a,k){if(a&&a.type==='aoAct'&&a.kind==='banner'&&a.needPos&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: umístí Banner (do control range operativce, celý v soupeřově území, víc než 5″ od neutrálního okraje).','Click the map to place the Banner.');render();return;}return _da(a,k);};
const _gp=gambitPanel;gambitPanel=function(add,h,L){const ex=L.filter(a=>a.type==='aoGambit');if(!ex.length||!S.ao||S.ao.ini||S.ao.sel||S.ao.plc||S.ao.ch){_gp(add,h,L);return;}
 _gp(add,h,L.filter(a=>a.type!=='aoGambit'));
 add(E('p','hint',T2('Tac op jako strategický gambit:','Tac op as a strategic gambit:')));
 for(const a of ex){const lab=a.kind==='flank'?T2('Flank: odhalit tac op','Flank: reveal the tac op'):T2('Envoy: ','Envoy: ')+a.target+' '+((S.operatives[a.target]||{}).name||'');add(btn(lab,()=>doApply(a),''));}};
const L3={cs:{'act.plantDev':'Plant Device (položit Device token)','act.scout':'Scout (označit nepřítele)','act.retrieve':'Retrieve (prohledat marker)','act.retPick':'Pick Up Marker (Retrieval)','act.banner':'Plant Banner (položit vlajku)','act.bannerPick':'Pick Up Marker (Banner)'},en:{'act.plantDev':'Plant Device','act.scout':'Scout','act.retrieve':'Retrieve','act.retPick':'Pick Up Marker (Retrieval)','act.banner':'Plant Banner','act.bannerPick':'Pick Up Marker (Banner)'}};
for(const k of Object.keys(L3))LOCA[k]=Object.assign(LOCA[k]||{},L3[k]);
const _fmt=fmt;fmt=function(e){if(e.t==='aoAct'){if(e.kind==='plantDev')return'Hráč '+e.player+' položil Device token na '+e.marker;if(e.kind==='scout')return'Hráč '+e.player+' označil monitored: '+nm(e.target);if(e.kind==='retrieve')return'Hráč '+e.player+' prohledal '+e.marker;}
 if(e.t==='aoGambit')return'Hráč '+e.player+' vybral envoye: '+nm(e.target);return _fmt(e);};
const LET={banner:'B',retrieval:'R'};
const _pt=paint;paint=function(now){_pt(now);try{if(mode!=='game'||PG||!S||!S.ao||!S.ao.tac)return;const B=basis(),sc=cv.width/(innerWidth||cv.width),r=Math.max(6,Math.round(9*sc));
 cx.save();cx.textAlign='center';cx.textBaseline='middle';cx.font='700 '+Math.round(r*1.2)+'px Barlow Condensed, Arial Narrow, sans-serif';
 const disc=(x,y,own,txt)=>{const p=proj([x,y,0.1],B);cx.beginPath();cx.arc(p[0],p[1],r,0,Math.PI*2);cx.fillStyle='rgba(12,13,15,.9)';cx.fill();cx.lineWidth=Math.max(1.5,2*sc);cx.strokeStyle=(OWN[own]||{}).c||'#fff';cx.stroke();cx.fillStyle='#fff';cx.fillText(txt,p[0],p[1]+1);};
 for(const it of (S.ao.items||[])){const L=LET[it.kind];if(!L)continue;let x=it.x,y=it.y;if(it.carrier){const c=S.operatives[it.carrier];if(!c||c.removed)continue;x=c.pos.x+0.4;y=c.pos.y-0.4;}disc(x,y,it.owner,L);}
 for(const p of S.order){const t=S.ao.tac[p];if(t&&t.dev)for(const mk of S.mission.markers)if(t.dev[mk.id])disc(mk.x+(p===S.order[0]?-0.9:0.9),mk.y+0.9,p,'D');}
 cx.restore();}catch(e){}};
window.__ao38={MY};
})();
