// LATE UI ADDITIONS (must run before demo-ui-90, the safety net). Four independent blocks.
// 1) Right mouse button = cancel (a click without moving; a drag still turns the camera). What it cancels, in this order: the terrain annotation editor, the open game menu, a move in progress (drag, picked place,
//    unfinished move, placing mode), the Ploys drawer, the CP pop-up, the selected target. The browser context menu is switched off (except in text fields).
// 2) Turn glow at the top: only an indicator of whose turn it is. Player A = orange glow on the left, player B = blue glow on the right, whatever the camera does (the camera-dependent logic of demo-ui-22 is overridden).
// 3) Objective tokens: the grey disc and the text "obj-a" are replaced by a ring in the colour of the player who controls the marker, with a target mark in the middle; a status (secured, TX, looted) is a small label under it.
// 4) Button "See-through" (on by default, remembered): one switch for (a) the light outline of operatives that are hidden behind terrain (found with the depth buffer of the picture) and (b) the objective tokens of block 3.
//    When it is off, the objectives are the normal flat disc of the picture (without text) and no outlines are drawn.

window.__ktXray=(()=>{try{return localStorage.getItem('kt-arena-xray')!=='0';}catch(e){return true;}})();

// ---- block 1: right click ----
{
let rd=null;
const ann=()=>[...document.body.children].find(el=>el.style&&el.style.position==='fixed'&&el.style.zIndex==='1000'&&el.style.display!=='none')||null;
const isField=e=>{const t=e.target&&e.target.tagName;return t==='INPUT'||t==='TEXTAREA'||t==='SELECT';};
function cancelNow(){
 const a=ann();if(a){a.style.display='none';return;}
 const menu=document.getElementById('menu');
 if(menu&&menu.classList.contains('show')&&typeof inGame!=='undefined'&&inGame){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return;}
 let did=false;
 if(typeof mdrag!=='undefined'&&mdrag){mdrag=null;did=true;}
 if(typeof clickPrev!=='undefined'&&clickPrev){clickPrev=null;did=true;}
 if(typeof pend!=='undefined'&&pend){pend=null;path=[];did=true;}
 if(typeof smokeMode!=='undefined'&&smokeMode){smokeMode=null;did=true;}
 if(did){try{KT_WANT=null;if(geo&&geo.setWant)geo.setWant(null);}catch(e){}msg='';dirty=true;render();return;}
 const dr=document.getElementById('ployDr');
 if(dr&&dr.classList.contains('open')){dr.classList.remove('open');try{localStorage.setItem('kt-arena-ployopen','0');}catch(e){}return;}
 const cp=document.querySelector('.cpwrap.open .cpchip');if(cp){cp.click();return;}
 if(typeof selFoe!=='undefined'&&selFoe){selFoe=null;dirty=true;render();}
}
addEventListener('contextmenu',e=>{if(!isField(e))e.preventDefault();},true);
addEventListener('pointerdown',e=>{if(e.button===2&&!isField(e))rd=[e.clientX,e.clientY];},true);
addEventListener('pointerup',e=>{if(e.button!==2||!rd)return;const mv=Math.abs(e.clientX-rd[0])+Math.abs(e.clientY-rd[1]);rd=null;if(mv>6)return;try{cancelNow();}catch(x){}},true);
window.__ktCancel=cancelNow;
}

// ---- block 2: turn glow ----
{
const OR='rgba(245,130,55,.6)',BL='rgba(70,140,230,.6)',z0=c=>c.replace('.6)','0)');
const put=(el,cls,bg)=>{if(!el)return;if(el.className!==cls)el.className=cls;if(el.style.background!==bg)el.style.background=bg;};
function turnGlow(){const L=document.getElementById('tgL'),R=document.getElementById('tgR');if(!L||!R)return;
 let who=null;
 if(mode==='game'&&!PG&&S&&S.cp&&S.phase&&S.phase!=='ended')who=S.phase==='deploy'?(S.deploy.step==='zone'?S.initiative:S.deploy.cur):S.phase==='strategy'?S.turn:S.active;
 if(who==='A'){put(L,'on','linear-gradient(90deg,'+OR+','+z0(OR)+')');put(R,'','');}
 else if(who==='B'){put(R,'on','linear-gradient(270deg,'+BL+','+z0(BL)+')');put(L,'','');}
 else{put(L,'','');put(R,'','');}}
const _c89=chips;chips=function(){_c89.apply(this,arguments);try{turnGlow();}catch(e){}};
window.__ktTurnGlow=turnGlow;
window.__ktGlowPaint=()=>{try{turnGlow();}catch(e){}};
}

// ---- block 3: objective tokens ----
{
const ST=new Map();
const gameMk=()=>mode==='game'&&!PG&&S&&(S.mission?S.mission.markers:(S.joint?S.joint.markers:null));
const _ft=CanvasRenderingContext2D.prototype.fillText;
CanvasRenderingContext2D.prototype.fillText=function(t,x,y,w){
 if(typeof t==='string'&&t.charCodeAt(0)===0x25CE&&t.charAt(1)===' '&&gameMk()){const s=t.slice(2),i=s.indexOf(' [');ST.set(i<0?s:s.slice(0,i),i<0?'':s.slice(i+2,s.length-1));return;}
 return _ft.apply(this,arguments);};
const isDisc=p=>p.length===20&&Math.abs(Math.hypot(p[0][0]-p[10][0],p[0][1]-p[10][1])/2-MARKER_R)<1e-6;
const _pr=prism;prism=function(poly,z0,z1,col,B){if(window.__ktXray&&z0===0&&z1===0.08&&mode==='game'&&!PG&&poly&&isDisc(poly))return;return _pr.apply(this,arguments);};
function path(pts){cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();}
function token(B,mk,sc){let c=null;try{c=markerControl(S,geo,mk);}catch(e){}const col=(c&&OWN[c]&&OWN[c].c)||'#cfd4da',R=MARKER_R;
 path(ringPts(mk.x,mk.y,R,B,0.1));cx.fillStyle='rgba(10,12,14,0.22)';cx.fill();cx.lineWidth=Math.max(2,3.5*sc);cx.strokeStyle=col;cx.globalAlpha=1;cx.stroke();
 path(ringPts(mk.x,mk.y,R*0.62,B,0.1));cx.lineWidth=Math.max(1,1.6*sc);cx.globalAlpha=0.6;cx.stroke();cx.globalAlpha=1;
 cx.lineWidth=Math.max(1.5,2.2*sc);cx.beginPath();
 for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,p0=proj([mk.x+Math.cos(a)*R*0.38,mk.y+Math.sin(a)*R*0.38,0.1],B),p1=proj([mk.x+Math.cos(a)*R*0.86,mk.y+Math.sin(a)*R*0.86,0.1],B);cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);}
 cx.stroke();
 path(ringPts(mk.x,mk.y,R*0.14,B,0.1));cx.fillStyle=col;cx.fill();
 const st=ST.get(mk.id);
 if(st){const q=proj([mk.x,mk.y,0.2],B),f=Math.max(10,Math.round(12*sc));cx.font='bold '+f+'px sans-serif';cx.textAlign='center';const w=cx.measureText(st).width+10*sc,h=f+6*sc,y0=q[1]+14*sc;cx.fillStyle='rgba(10,12,14,.82)';cx.fillRect(q[0]-w/2,y0,w,h);cx.strokeStyle=col;cx.lineWidth=Math.max(1,1.5*sc);cx.strokeRect(q[0]-w/2,y0,w,h);cx.fillStyle='#fff';_ft.call(cx,st,q[0],y0+h-4*sc);}}
const _p89=paint;paint=function(now){ST.clear();_p89(now);try{if(window.__ktGlowPaint)window.__ktGlowPaint();if(!window.__ktXray)return;const mks=gameMk();if(!mks||!mks.length)return;const B=basis(),sc=cv.width/(innerWidth||cv.width);cx.save();for(const mk of mks)token(B,mk,sc);cx.restore();}catch(e){}};
}

// ---- block 4: See-through button, outlines of hidden operatives ----
{
const css=document.createElement('style');css.textContent='#xrayBtn{position:fixed;left:12px;top:78px;z-index:36;width:auto!important;padding:6px 12px;display:none;font-size:14px}';document.head.appendChild(css);
const b=document.createElement('button');b.id='xrayBtn';document.body.appendChild(b);
const lab=()=>{b.textContent=T2('Průhled: ','See-through: ')+(window.__ktXray?T2('zap','on'):T2('vyp','off'));b.className=window.__ktXray?'pri':'';};lab();
b.onclick=()=>{window.__ktXray=!window.__ktXray;try{localStorage.setItem('kt-arena-xray',window.__ktXray?'1':'0');}catch(e){}lab();dirty=true;};
const _r4=render;render=function(){const r=_r4.apply(this,arguments);try{b.style.display=(mode==='game'&&!PG&&S&&S.operatives)?'block':'none';}catch(e){}return r;};
function path(pts){cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();}
function drawHidden(){if(!window.__ktXray||mode!=='game'||PG||!S||!S.operatives||(typeof bgClean==='function'&&bgClean()))return;
 const B=basis(),sc=cv.width/(innerWidth||cv.width);cx.save();cx.setLineDash([5,4]);cx.lineWidth=Math.max(1.5,2*sc);
 for(const o of Object.values(S.operatives)){if(o.removed||o.placed===false)continue;
  const z=(typeof opLift==='function'?opLift(o):0),h=opH(o)+z,r=o.baseMm/2/25.4,mg=r+0.8,pts=[[o.pos.x,o.pos.y,z+0.15],[o.pos.x,o.pos.y,z+(h-z)*0.5],[o.pos.x,o.pos.y,h]];
  let hid=0,n=0;
  for(const P of pts){const q=proj(P,B);if(q[2]<0.5)continue;const px=q[0]|0,py=q[1]|0;if(px<0||py<0||px>=W||py>=H)continue;n++;if(zb[py*W+px]>1/Math.max(0.1,q[2]-mg))hid++;}
  if(!n||hid<n*0.5)continue;
  const col=(OWN[o.owner]||{}).c||'#fff',rb=ringPts(o.pos.x,o.pos.y,r+0.08,B,z+0.05),rt=ringPts(o.pos.x,o.pos.y,r*0.85,B,h);
  cx.strokeStyle=col;cx.fillStyle=col;cx.globalAlpha=0.9;path(rb);cx.stroke();path(rt);cx.globalAlpha=0.14;cx.fill();cx.globalAlpha=0.9;cx.stroke();
  let lo=0,hi=0;for(let i=1;i<rb.length;i++){if(rb[i][0]<rb[lo][0])lo=i;if(rb[i][0]>rb[hi][0])hi=i;}
  cx.beginPath();for(const i of[lo,hi]){cx.moveTo(rb[i][0],rb[i][1]);cx.lineTo(rt[i][0],rt[i][1]);}cx.stroke();}
 cx.restore();}
const _p4=paint;paint=function(now){_p4(now);try{drawHidden();}catch(e){}};
}
