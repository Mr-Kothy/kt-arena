// 1) Eyes: every operative whose model has confirmed eyes in the model editor gets o.eye = {x, y, h} (inches: offset from the centre of the base and height above its floor), so the 3D line of sight of the engine
//    (walkworld.js) starts at the head of the model. 2) An emergency "End activation" button, shown only when the normal one is missing during an activation: it tries the action and, when the game refuses it, writes why.
{
const eyeOf=o=>{try{const nv=(OPLIB[o.typeId]||[]).length,v=nv?opVariant(o)%nv:0,c=OPCAL[v?o.typeId+'#'+v:o.typeId]||(v&&OPCAL[o.typeId])||null;return c&&c.eyeOk&&isFinite(c.eh)?{x:(c.ex||0)/25.4,y:(c.ez||0)/25.4,h:c.eh/25.4}:null;}catch(e){return null;}};
function eyes(s){if(!s||!s.operatives)return;for(const o of Object.values(s.operatives)){const e=eyeOf(o);if(e){if(!o.eye||o.eye.x!==e.x||o.eye.y!==e.y||o.eye.h!==e.h)o.eye=e;}else if(o.eye)delete o.eye;}}
const css=document.createElement('style');css.textContent='#endAct2{position:fixed;top:122px;left:50%;transform:translateX(-50%);z-index:36;width:auto!important;padding:7px 18px;display:none;font-size:14px}';document.head.appendChild(css);
const eb=document.createElement('button');eb.id='endAct2';eb.textContent=T2('Ukončit aktivaci (nouzově)','End activation (fallback)');document.body.appendChild(eb);
eb.onclick=()=>{let types=[];try{types=legalActions(S,geo).map(a=>a.type+(a.kind?':'+a.kind:''));console.log('legal actions',types);}catch(e){console.error('legalActions threw',e);toast('legalActions: '+(e&&e.message||e));return;}
 if(!types.some(t=>t.startsWith('endActivation')))toast(T2('Chybí endActivation. Možné akce: ','endActivation is missing. Possible: ')+types.join(', '));
 doApply({type:'endActivation',player:S.active||(S.operatives[S.current]||{}).owner});};
const _r=render;render=function(){try{eyes(S);}catch(e){}const r=_r.apply(this,arguments);
 try{const need=mode==='game'&&!PG&&S&&S.phase==='firefight'&&S.current&&!S.fight&&!S.react&&!pend,main=document.getElementById('endAct');eb.style.display=(need&&!(main&&main.style.display==='block'))?'block':'none';}catch(e){}return r;};
}
