
{
const st=document.createElement('style');
st.textContent='html body #ployDr.bs{left:50%;right:auto;bottom:0;top:auto;width:min(1260px,98vw);max-height:66vh;z-index:40;transform:translate(-50%,100%);border:1px solid var(--line);border-bottom:0;border-top:3px solid var(--acc);background:rgba(14,16,19,.97);box-shadow:0 -8px 30px rgba(0,0,0,.55)}'
+'html body #ployDr.bs.open{transform:translate(-50%,0)}'
+'html body #ployDr.bs #ployTab{left:50%;right:auto;top:-33px;bottom:auto;width:auto;transform:translateX(-50%);writing-mode:horizontal-tb;padding:6px 26px;border:1px solid var(--line);border-bottom:0;border-top:3px solid var(--acc);border-left:1px solid var(--line);letter-spacing:.2em}'
+'html body.ployOpen #cardR{right:34px!important}html body.mob.ployOpen #cardR{right:30px!important}html body.mob #ployDr.bs{width:100vw}'
+'#ployDr.bs .pb{display:grid;grid-template-columns:1fr auto;gap:6px 18px;padding:8px 14px 12px;overflow:auto}'
+'#ployDr.bs .psec.s-strat{grid-column:1;grid-row:1}#ployDr.bs .psec.s-fac{grid-column:2;grid-row:1}#ployDr.bs .psec.s-ff{grid-column:1/3;grid-row:2}'
+'body.mob #ployDr.bs .pb{grid-template-columns:1fr}body.mob #ployDr.bs .psec.s-strat,body.mob #ployDr.bs .psec.s-fac,body.mob #ployDr.bs .psec.s-ff{grid-column:1;grid-row:auto}'
+'#ployDr.bs .pcs{display:flex;gap:10px;flex-wrap:wrap}#ployDr.bs h4{margin:2px 0 6px}'
+'#ployDr.bs .pl{flex:0 0 218px;min-height:150px;display:flex;flex-direction:column;margin:0;padding:8px 10px 9px;background:linear-gradient(180deg,#1d2024,#121417);border:1px solid var(--line);border-top:4px solid var(--acc);border-left:1px solid var(--line);box-shadow:0 3px 10px rgba(0,0,0,.45)}'
+'#ployDr.bs .pl .n{align-items:flex-start;gap:8px;font-size:17px;line-height:1.1}#ployDr.bs .pl .n i{flex:none;min-width:38px;text-align:center;border:1px solid var(--acc);padding:1px 6px;font-size:13px;letter-spacing:.08em}'
+'#ployDr.bs .pl .d{flex:1;font-size:12.5px;margin:6px 0}#ployDr.bs .pl .s{margin-top:auto;font-size:12px;border-top:1px solid #2a2e33;padding-top:4px}'
+'#ployDr.bs .pl.fac{border-style:dashed;border-color:var(--acc);background:linear-gradient(180deg,#22211a,#14130f)}#ployDr.bs .pl.fac .n i{background:var(--acc);color:#0c0d0f}'
+'#ployDr.bs .pl.use{box-shadow:0 0 0 1px var(--acc),0 4px 16px rgba(0,0,0,.6)}#ployDr.bs .pl.use button{align-self:flex-start}#ployDr.bs .pl.dim{opacity:.5}'
+'#ployDr.bs.open .pl{animation:plUp .38s cubic-bezier(.2,.8,.2,1) both}#ployDr.bs.open .pl:nth-child(2){animation-delay:.05s}#ployDr.bs.open .pl:nth-child(3){animation-delay:.1s}#ployDr.bs.open .pl:nth-child(4){animation-delay:.15s}#ployDr.bs.open .pl:nth-child(5){animation-delay:.2s}'
+'@keyframes plUp{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}'
+'body.mob #ployDr.bs .pl{flex:0 0 calc(50% - 6px);min-height:130px}';
document.head.appendChild(st);
const dr=document.getElementById('ployDr'),tab=document.getElementById('ployTab');
if(dr){dr.classList.add('bs');const lab=()=>{if(tab)tab.textContent=(dr.classList.contains('open')?'\u25bc ':'\u25b2 ')+'PLOYS';};lab();try{new MutationObserver(lab).observe(dr,{attributes:true,attributeFilter:['class']});}catch(e){}}
const done=new Set();
const _r44=render;render=function(){_r44();try{if(S&&S.phase==='deploy')done.clear();
if(mode!=='game'||PG||!S||S.phase!=='strategy'||!S.gam||nodeMode||pendOrator||S.react||S.rally)return;
const p=S.turn;for(const g of gambitCatalog(S,p)){if(!g.ok||g.cost!==0||!g.faction)continue;const k=S.tp+'|'+p+'|'+g.id;if(done.has(k))continue;done.add(k);
setTimeout(()=>{try{if(S&&S.phase==='strategy'&&S.turn===p&&!nodeMode&&!pendOrator&&!S.react)chooseGambit(g,legalActions(S,geo));}catch(e){}},80);break;}}catch(e){}};
}
