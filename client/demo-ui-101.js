// BUILD 159: THE START OF AN APPROVED OPS GAME BY THE RULES + SMALL MENU REPAIRS. Loaded after everything else (demo-ui-35 / 36 / 38 / 39 and the pregame of demo-ui-2).
// 1) CRIT OP IN THE PREGAME. The pregame of the engine (pregame.js, step 'crit') rolls a D3, so in Approved Ops the players saw one of the three Preliminary crit ops ("Crit op: Loot") while choosing operatives and equipment, and demo-ui-39 then drew another one of nine when the game started. By the rules (Approved Ops, step 1) ONE shared crit op is determined before the selection of operatives.
//    pgAct is wrapped here: in Approved Ops the step 'rollCrit' gives 1..9 (two D6 from the seed of the pregame, (a-1)*6+(b-1) modulo 9, the same as in demo-ui-39), the names for 4..9 come from the chosen pack (window.__ao39.CRIT / NAME) and are put into LOCA as crit.4..crit.9, and launchGame keeps the crit op of the pregame (cmInit is run again for it).
// 2) PRIMARY OP = A REQUIRED STRATEGIC GAMBIT OF THE FIRST TURNING POINT (demo-ui-35 no longer asks for it before the deployment). In turning point 1 a player who has not chosen yet cannot pass the gambits; the panel offers Crit op / Kill op / Tac op after "I am player X" (hot seat). The choice is secret (the log says only that it was made); the action is type 'aoGambit', kind 'primary', target crit|kill|tac, and it ends the turn of the gambit like useGambit.
// 3) EMPTY BUTTONS. A button of the main menu (#mnav) or a card of the hot seat / solo menu (.mcards) with no text is hidden every 0.5 s (the class kt-empty); the button reappears when its text is filled in later (language load). Which button was empty in build 158 is not known: this hides any.
(()=>{
const css=document.createElement('style');css.textContent='.kt-empty{display:none!important}';document.head.appendChild(css);
const sweep=()=>{try{for(const b of document.querySelectorAll('#mnav button,.mcards .mcard')){const empty=!b.textContent.trim()&&!b.querySelector('img,svg');b.classList.toggle('kt-empty',empty);}}catch(e){}};
sweep();setInterval(sweep,500);
const K=window.__ao39;
if(K&&typeof pgAct==='function'){
 const setNames=pack=>{const m=K.CRIT[pack]||K.CRIT[2025];for(let n=4;n<=9;n++){const nm=K.NAME[m[n]];if(!nm)continue;for(const lg of['cs','en']){LOCA[lg]=LOCA[lg]||{};LOCA[lg]['crit.'+n]=nm;}}};
 const _pg=pgAct;pgAct=function(pg,a,ctx){const r=_pg(pg,a,ctx);
  try{if(a&&a.type==='rollCrit'&&window.__AO&&window.__AO.on){const rng=createRng(pg.rng),x=rng.d6(),y=rng.d6();r.crit=((x-1)*6+(y-1))%9+1;r.rng=rng.state;setNames(window.__AO.pack);}}catch(e){}
  return r;};
 const _l=launchGame;launchGame=function(){const want=(window.__AO&&window.__AO.on&&typeof PG!=='undefined'&&PG)?PG.crit:null;_l();
  try{if(want&&S&&S.ao&&S.mission){S.mission.critOp=want;S.ao.cm=null;K.cmInit(S);S.ao.critDone=true;const k=K.CRIT[S.ao.pack]&&K.CRIT[S.ao.pack][want],name=k?K.NAME[k]:({1:'Secure',2:'Loot',3:'Transmission'})[want]||String(want);
   for(const e of log)if(e.t==='aoCrit'){e.n=want;e.name=name;}render();}}catch(e){}};
}
// ---- primary op as the required gambit of the first turning point ----
const PN={crit:'Crit op',kill:'Kill op',tac:'Tac op'};
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);
 try{if(!s||!s.ao||!s.ao.tac||s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch||s.phase!=='strategy'||s.tp!==1)return base;
  const pg=base.find(a=>a.type==='passGambit');if(!pg)return base;const p=pg.player;if(s.ao.primary&&s.ao.primary[p])return base;
  const out=base.filter(a=>a.type!=='passGambit');for(const k of['crit','kill','tac'])out.push({type:'aoGambit',player:p,kind:'primary',target:k});return out;}catch(e){return base;}};
const _aa=applyAction;applyAction=function(state,action,geo){
 if(action&&action.type==='aoGambit'&&action.kind==='primary'){if(!legalActions(state,geo).some(a=>a.type==='aoGambit'&&a.kind==='primary'&&a.player===action.player&&a.target===action.target))throw new Error('illegal action: primary op');
  const s=structuredClone(state);s.ao.primary=s.ao.primary||{};s.ao.primary[action.player]=action.target;s.passes=0;if(!s.rally)s.turn=nextP(s,s.turn);
  return{state:s,events:[{t:'aoGambit',player:action.player,kind:'primary'}]};}
 return _aa(state,action,geo);};
const _fmt=fmt;fmt=function(e){if(e&&e.t==='aoGambit'&&e.kind==='primary')return'Hráč '+e.player+' tajně vybral primary op';return _fmt(e);};
let ack=null;
const _gp=gambitPanel;gambitPanel=function(add,h,L){const pr=L.filter(a=>a.type==='aoGambit'&&a.kind==='primary');
 if(!pr.length||!S.ao||S.ao.ini){_gp(add,h,L);return;}
 _gp(add,h,L.filter(a=>!(a.type==='aoGambit'&&a.kind==='primary')));
 const p=pr[0].player,key=p+':'+Object.keys(S.ao.primary||{}).length;
 add(E('p','hint',T2('Hráč '+p+': povinný strategický gambit v 1. TP. Tajně vyber svůj primary op; z něj na konci získáš navíc polovinu VP.','Player '+p+': required strategic gambit of the 1st turning point. Choose your primary op in secret; at the end you score half of its VP again.')));
 if(ack!==key){add(btn(T2('Jsem hráč '+p+' – zobrazit volbu','I am player '+p+' – show the choice'),()=>{ack=key;render();},'pri'));return;}
 for(const a of pr)add(btn(PN[a.target],()=>{ack=null;doApply(a);},''));};
})();
