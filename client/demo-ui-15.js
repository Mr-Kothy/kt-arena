
{
const FONT='600 15px Barlow Condensed, DIN Condensed, Arial Narrow, sans-serif';
let hoverOp=null,LBL=[];
const st=document.createElement('style');
st.textContent='.wtag.team{border:1px dashed var(--tc)!important;background:transparent!important;color:var(--tc)}.wtag.team::before{content:attr(data-t)!important}'
+'#oppop{position:fixed;z-index:55;display:none;pointer-events:none;background:rgba(21,23,26,.96);border:1px solid var(--line);border-top:3px solid var(--c,var(--acc));padding:6px 11px 7px;box-shadow:0 8px 24px rgba(0,0,0,.6);font-family:var(--hd);letter-spacing:.04em;min-width:170px}'
+'#oppop .n{font-size:18px;font-weight:700;text-transform:uppercase;line-height:1.1}#oppop .t{font-size:12px;color:var(--dim);margin-bottom:4px}#oppop .s{display:flex;gap:12px;font-size:15px}#oppop .s i{font-style:normal;color:var(--dim);font-size:11px;display:block;letter-spacing:.12em}#oppop .s b{font-size:18px}'
+'#oppop .bar{height:5px;background:#2a2d32;margin-top:5px}#oppop .bar i{display:block;height:100%}'
+'.rrow{display:flex!important;flex-wrap:wrap;gap:6px;align-items:center}.rrow>span:first-child{flex:1 1 9em;min-width:0!important}#panel .rrow>button{flex:0 0 42px;width:42px!important;height:32px;padding:0!important;text-align:center!important}.rrow>b{flex:0 0 26px;text-align:center}.rrow>select{flex:1 1 100%;min-width:0;width:auto!important}'
+'.opgrid{display:grid!important;grid-template-columns:1fr 1fr;gap:5px}#panel .opgrid button.opb{width:100%!important;height:40px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:15px!important;padding:0 6px}';
document.head.appendChild(st);
const pop=document.createElement('div');pop.id='oppop';document.body.appendChild(pop);
const _ce15=cardEl;cardEl=function(o){const c=_ce15(o);try{const k=c.querySelector('.abk');if(k)k.textContent=T2('Přerušovaný obrys = pravidlo tohoto týmu · ⚡ = akce · plný obrys = obecné pravidlo zbraně','Dashed outline = rule of this team · ⚡ = action · solid outline = generic weapon rule');}catch(e){}return c;};
const _re15=rosterEditor;rosterEditor=function(add,h,p){_re15(function(el){if(el&&el.classList&&el.classList.contains('row')&&el.style&&el.style.alignItems==='center')el.classList.add('rrow');add(el);},h,p);};
function renameOps(root){if(!root||!root.querySelectorAll||!S||!S.operatives)return;for(const b of root.querySelectorAll('button')){if(b.children.length||b.dataset.opn)continue;const t=b.textContent,i=t.indexOf(' ');if(i<2)continue;const o=S.operatives[t.slice(0,i)];if(!o)continue;b.textContent=o.name;b.dataset.opn=o.id;b.classList.add('opb');if(b.parentNode&&b.parentNode.classList)b.parentNode.classList.add('opgrid');}}
const pnl=document.getElementById('panel');let gp=false;const run=()=>{gp=false;renameOps(document.getElementById('panel'));};
if(pnl){new MutationObserver(()=>{if(!gp){gp=true;requestAnimationFrame(run);}}).observe(pnl,{childList:true,subtree:true});}
const _pt15=paint;paint=function(now){
const live=S&&S.operatives&&mode==='game'&&!PG,names=new Map();if(live)for(const o of Object.values(S.operatives))names.set(o.name.slice(0,9)+' '+o.id,o.id);
const rec=[];if(live)cx.fillText=function(t,x,y,w){const id=typeof t==='string'?names.get(t):undefined;if(id!==undefined){rec.push({id,x,y});return;}return CanvasRenderingContext2D.prototype.fillText.call(cx,t,x,y,w);};
try{_pt15(now);}finally{if(live)delete cx.fillText;}
LBL=[];if(!live||(typeof bgClean==='function'&&bgClean()))return;
const sc=cv.width/(innerWidth||cv.width),fs=Math.max(10,Math.round(15*sc));cx.save();cx.textAlign='center';cx.textBaseline='alphabetic';
for(const r of rec){const o=S.operatives[r.id];if(!o||o.removed)continue;const hov=r.id===hoverOp,f=(hov?fs+1:fs);cx.font=FONT.replace('15px',f+'px');const w=cx.measureText(o.name).width+10*sc,hh=f+6*sc,x0=r.x-w/2,y0=r.y-f-1*sc,col=(OWN[o.owner]||{}).c||'#fff';
cx.globalAlpha=hov?1:0.55;cx.fillStyle=hov?'rgba(10,12,14,.9)':'rgba(10,12,14,.35)';cx.fillRect(x0,y0,w,hh);if(hov){cx.strokeStyle=col;cx.lineWidth=Math.max(1,2*sc);cx.strokeRect(x0,y0,w,hh);}
cx.fillStyle=hov?'#fff':'rgba(240,236,228,.95)';cx.fillText(o.name,r.x,r.y+3*sc);LBL.push({id:r.id,x0,y0,x1:x0+w,y1:y0+hh});}
cx.restore();};
const hit=e=>{if(mode!=='game'||PG||!S||!S.operatives)return null;const k=cv.width/(cv.clientWidth||cv.width),px=e.clientX*k,py=e.clientY*k;for(const l of LBL)if(px>=l.x0&&px<=l.x1&&py>=l.y0&&py<=l.y1)return l.id;
const q=ground(e);let best=null,bd=1e9;for(const o of Object.values(S.operatives)){if(o.removed||o.placed===false)continue;const d=Math.hypot(q[0]-o.pos.x,q[1]-o.pos.y)-(o.baseMm/2/25.4+0.3);if(d<0&&d<bd){bd=d;best=o.id;}}return best;};
const showPop=(id,e)=>{const o=S.operatives[id],col=(OWN[o.owner]||{}).c||'#888',apl=o.apl+(o.aplBonus||0)-(o.stun?1:0),inj=o.wounds<o.maxWounds/2,mv=inj?Math.max(4,o.move-2):o.move,f=Math.max(0,o.wounds/o.maxWounds);
pop.style.setProperty('--c',col);pop.innerHTML='';pop.appendChild(E('div','n',o.name));pop.appendChild(E('div','t',teamName(o.owner)+(inj?' · '+loc('tag.injured'):'')));
const s=E('div','s'),cell=(l,v)=>{const d=E('div','');d.appendChild(E('i','',l));d.appendChild(E('b','',v));s.appendChild(d);};cell(loc('stat.apl'),apl);cell(loc('stat.move'),mv+'″');cell(loc('stat.save'),o.save+'+');cell(loc('stat.wounds'),o.wounds+'/'+o.maxWounds);pop.appendChild(s);
const bar=E('div','bar'),bi=E('i');bi.style.width=Math.round(100*f)+'%';bi.style.background=f>0.5?'#5fb27a':f>0.25?'#ecc44a':'#e5534b';bar.appendChild(bi);pop.appendChild(bar);
pop.style.display='block';const w=pop.offsetWidth,hgt=pop.offsetHeight;pop.style.left=Math.min(innerWidth-w-8,e.clientX+16)+'px';pop.style.top=Math.min(innerHeight-hgt-8,e.clientY+16)+'px';};
cv.addEventListener('pointermove',e=>{if(e.buttons){if(hoverOp){hoverOp=null;pop.style.display='none';dirty=true;}return;}const id=hit(e);if(id!==hoverOp){hoverOp=id;dirty=true;}if(id)showPop(id,e);else pop.style.display='none';});
cv.addEventListener('pointerleave',()=>{if(hoverOp){hoverOp=null;dirty=true;}pop.style.display='none';});
cv.addEventListener('pointerdown',()=>{pop.style.display='none';});
window.__ui15={renameOps,hit};
}
