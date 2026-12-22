
{
const PAL={engage:{fill:'#f35e27',ring:'#b03e14',ink:'#ffffff',dfill:'#82534e',dring:'#5d3a36',dink:'#e6cfc8'},conceal:{fill:'#2d6489',ring:'#103f60',ink:'#ffffff',dfill:'#4a5a66',dring:'#33414b',dink:'#cdd6dc'}},BONE={fill:'#c4a690',ring:'#6e4a3a',ink:'#2a221d'};
const TD={doused:{cs:'Doused: token od Sanctification orb. Zbraň s Blaze má proti takovému cíli navíc Seek a po použití se token odstraní.',en:'Doused: placed by Sanctification orbs. Blaze weapons also have Seek against it, and the token is removed after such a shot.'},
stun:{cs:'Snížené APL: operativec má dočasně méně akních bodů (například po Stun nebo po zhasnutí Blaze).',en:'Reduced APL: the operative temporarily has fewer action points (for example from Stun or from putting out Blaze).'},
orator:{cs:'Orator: operativec vybraný při Ministorum Sermon. Sanctifieři v jeho blízkosti mají prospěch ze Sermonu.',en:'Orator: the operative chosen by Ministorum Sermon. Sanctifiers close to it benefit from the Sermon.'},
injured:{cs:'Injured: zbývá méně než polovina zranění, Move je o 2 nižší a zbraně mají Hit o 1 horší.',en:'Injured: under half wounds left, so Move is 2 lower and weapon Hit is 1 worse.'},
ready:{cs:'Světlá strana tokenu značí připraveného operativce, tmavá už vyčerpaného.',en:'The light side of the token shows a ready operative, the dark side an expended one.'}};
let TOK=[],tokHover=false;
function tokensOf(o){const out=[{k:o.order==='conceal'?'conceal':'engage',ready:!!o.ready}];
if(o.blaze&&Object.values(o.blaze).some(Boolean))out.push({k:'blaze'});
if(o.doused&&Object.values(o.doused).some(Boolean))out.push({k:'doused'});
if(o.stun||(o.aplPen>0))out.push({k:'stun'});
if(S.sermon&&Object.values(S.sermon).includes(o.id))out.push({k:'orator'});
if(o.wounds<o.maxWounds/2)out.push({k:'injured'});
return out;}
const P=(a)=>{cx.beginPath();a.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();};
function glyph(k,ink){cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle=ink;cx.fillStyle=ink;
if(k==='engage'||k==='conceal'){cx.lineWidth=0.14;
if(k==='engage'){cx.beginPath();cx.arc(0,0,0.5,0,7);cx.stroke();for(const[a,b,c2,d]of[[-0.9,0,-0.25,0],[0.25,0,0.9,0],[0,-0.9,0,-0.25],[0,0.25,0,0.9]]){cx.beginPath();cx.moveTo(a,b);cx.lineTo(c2,d);cx.stroke();}}
else{cx.beginPath();cx.moveTo(-0.85,0);cx.quadraticCurveTo(0,-0.75,0.85,0);cx.quadraticCurveTo(0,0.75,-0.85,0);cx.stroke();cx.beginPath();cx.arc(0,0,0.24,0,7);cx.fill();}return;}
if(k==='blaze'){cx.beginPath();cx.moveTo(0,-0.9);cx.bezierCurveTo(0.5,-0.35,0.8,0.05,0.48,0.5);cx.bezierCurveTo(0.3,0.85,-0.3,0.85,-0.48,0.5);cx.bezierCurveTo(-0.75,0.05,-0.3,-0.2,0,-0.9);cx.fill();cx.fillStyle=BONE.fill;cx.beginPath();cx.arc(0,0.4,0.24,0,7);cx.fill();return;}
if(k==='doused'){cx.beginPath();cx.moveTo(0,-0.9);cx.bezierCurveTo(0.5,-0.2,0.68,0.15,0.46,0.5);cx.bezierCurveTo(0.3,0.85,-0.3,0.85,-0.46,0.5);cx.bezierCurveTo(-0.68,0.15,-0.5,-0.2,0,-0.9);cx.fill();return;}
if(k==='stun'){P([[0.15,-0.95],[-0.55,0.1],[-0.05,0.1],[-0.2,0.95],[0.55,-0.2],[0.05,-0.2]]);cx.fill();return;}
if(k==='orator'){cx.lineWidth=0.13;cx.beginPath();cx.arc(-0.5,0,0.16,0,7);cx.fill();for(const r of[0.42,0.72,1.0]){cx.beginPath();cx.arc(-0.5,0,r,-0.9,0.9);cx.stroke();}return;}
if(k==='injured'){cx.fillStyle='#8f1d18';P([[-0.18,-0.8],[0.18,-0.8],[0.18,-0.18],[0.8,-0.18],[0.8,0.18],[0.18,0.18],[0.18,0.8],[-0.18,0.8],[-0.18,0.18],[-0.8,0.18],[-0.8,-0.18],[-0.18,-0.18]]);cx.fill();}}
function drawTok(B,x,y,rad,t,col){const c=proj([x,y,0.05],B),ux=proj([x+rad,y,0.05],B),vy=proj([x,y+rad,0.05],B);
const a=ux[0]-c[0],b=ux[1]-c[1],cc=vy[0]-c[0],d=vy[1]-c[1];cx.save();cx.transform(a,b,cc,d,c[0],c[1]);
const ord=t.k==='engage'||t.k==='conceal',p=ord?PAL[t.k]:BONE,ready=ord?t.ready:true,fill=ready?p.fill:p.dfill,ring=ready?p.ring:p.dring,ink=ready?p.ink:p.dink,art=window.KT_TOKART;
cx.globalAlpha=0.97;cx.fillStyle=col;cx.beginPath();cx.arc(0,0,1.06,0,7);cx.fill();
if(art&&art.has(t.k))art.draw(cx,t.k,ready);else{cx.fillStyle=fill;cx.beginPath();cx.arc(0,0,0.98,0,7);cx.fill();cx.strokeStyle=ring;cx.lineWidth=0.14;cx.beginPath();cx.arc(0,0,0.9,0,7);cx.stroke();
glyph(t.k,ink);}cx.restore();
return{x:c[0],y:c[1],r:Math.max(6,(Math.hypot(a,b)+Math.hypot(cc,d))/2)};}
function drawTokens(B){TOK=[];if(!S||!S.operatives)return 0;
for(const o of Object.values(S.operatives)){if(o.removed||o.placed===false||!o.pos||o.pos.x<0)continue;const list=tokensOf(o),r=o.baseMm/2/25.4,col=(OWN[o.owner]||{}).c||'#fff';
list.forEach((t,i)=>{const th=2.35+i*0.82,x=o.pos.x+Math.cos(th)*(r+0.5),y=o.pos.y+Math.sin(th)*(r+0.5),h=(window.__tkDraw&&window.__tkDraw(B,x,y,0.36,t,col,th))||drawTok(B,x,y,0.36,t,col);TOK.push({...h,k:t.k,ready:t.ready,id:o.id});});}
return TOK.length;}
const _pt18=paint;paint=function(now){_pt18(now);if(mode!=='game'||PG||!S||!S.operatives||(typeof bgClean==='function'&&bgClean())){TOK=[];return;}try{drawTokens(basis());}catch(e){TOK=[];}};
const g=()=>document.getElementById('gloss');
cv.addEventListener('pointermove',e=>{if(e.buttons||!TOK.length){if(tokHover){tokHover=false;const q=g();if(q)q.style.display='none';}return;}
const k=cv.width/(cv.clientWidth||cv.width),px=e.clientX*k,py=e.clientY*k;let hit=null;for(const t of TOK)if(Math.hypot(px-t.x,py-t.y)<=t.r*1.15)hit=t;
const q=g();if(!hit){if(tokHover){tokHover=false;if(q)q.style.display='none';}return;}
tokHover=true;const op=document.getElementById('oppop');if(op)op.style.display='none';if(!q)return;
const X=(window.__ui12&&window.__ui12.TIPS)||{},isO=hit.k==='engage'||hit.k==='conceal',d=isO?X[hit.k]:(X[hit.k]||TD[hit.k]);if(!d)return;
const title=isO?loc('order.'+hit.k)+' · '+loc(hit.ready?'tag.ready':'tag.expended'):hit.k==='stun'?T2('Snížené APL','Reduced APL'):hit.k==='injured'?loc('tag.injured'):hit.k==='orator'?'Orator':hit.k==='doused'?loc('tag.doused'):loc('tag.blaze');
q.innerHTML='';q.appendChild(E('div','g-t',title));q.appendChild(E('div','g-cs',d.cs));if(isO){q.appendChild(E('hr'));q.appendChild(E('div','g-cs',TD.ready.cs));}q.appendChild(E('hr'));q.appendChild(E('div','g-en',d.en));q.style.display='block';
const w=q.offsetWidth,h=q.offsetHeight;q.style.left=Math.min(innerWidth-w-8,e.clientX+16)+'px';q.style.top=Math.min(innerHeight-h-8,e.clientY+16)+'px';});
cv.addEventListener('pointerleave',()=>{if(tokHover){tokHover=false;const q=g();if(q)q.style.display='none';}});
window.__ui18={tokensOf,drawTokens,TOK:()=>TOK,glyph,PAL,BONE};
}
