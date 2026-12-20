// LADDER PLACING IN THE TEST SCENARIO (build 112, changed in build 113, 121, 124, 126 and 127; works only with ?test=ladders in the address, see demo-ui-79). The button "Place ladder" in the top bar switches a mode in which the mouse cursor is replaced by a MODEL OF A LADDER
// (the library model lesenka-niz drawn by demo-ui-94: 3.25 inches tall, leaning 12 degrees to the wall; the ring and the reason stay here). Whenever the model was not drawn in the last half second (the library is still loading, the model was not found, the texture is not ready)
// the simple lines of a ladder are drawn here instead and the state of the library is written above the cursor (window.__ktLadInfo of demo-ui-94). The ladder snaps to the nearest place on a foot line of the ladder spots drawn in the tool "Pieces" (window.__ktLadSnap of demo-ui-93; the rule is eqCheck:
// on the line, more than 1 inch from doors, more than 2 inches from other ladders, in the territory of the side, left = player A, right = player B). Green ring = a click builds it there; red ring = it cannot be built here and the reason is written. A click on an existing ladder (within 0.7 inch) removes it, a right click ends the mode.
// Build 127: the marker built by a click keeps the direction of the ghost (marker.dir), so the placed model faces the same way as the ghost did. Dragging still turns the camera (a click without moving only). Pieces without spots keep the model rule of demo-ui-92 / demo-ui-91, without a snap to a line.
(()=>{
let isT=false;try{isT=new URLSearchParams(location.search).get('test')==='ladders';}catch(e){}
if(!isT)return;
setTimeout(()=>{
 let on=false,res=null,down=null;
 const setG=()=>{window.__ktLadGhost=on&&res?{x:res.x,y:res.y,n:res.n,ok:!!res.ok,rm:!!res.rm}:null;};
 const b=document.createElement('button');b.id='vtPlace';b.textContent=T2('Stavět žebřík','Place ladder');
 b.onclick=()=>{on=!on;b.classList.toggle('on',on);cv.style.cursor=on?'none':'';res=null;setG();msg=on?T2('Místo kurzoru je model žebříku: přiskočí k čáře, kam ho lze postavit. Klik ho postaví (zeleně), klik na hotový žebřík ho odstraní. Pravé tlačítko ukončí stavění.','The cursor is a ladder model that snaps to the line where it can stand. A click builds it (green), a click on a built ladder removes it. Right click ends the mode.'):'';dirty=true;try{render();}catch(e){}};
 const bar=document.getElementById('vtools');(bar||document.body).appendChild(b);
 const owner=x=>x<15?'A':'B';
 const fnd=q=>S&&S.eq?S.eq.markers.find(m=>m.type==='ladder'&&Math.hypot(m.x-q[0],m.y-q[1])<=0.7):null;
 const chk=q=>{const x=Math.round(q[0]*100)/100,y=Math.round(q[1]*100)/100;let r;try{r=eqCheck(S,owner(x),'ladder',x,y,0,geo);}catch(e){r={ok:false,reason:String(e&&e.message||e)};}return{...r,x,y};};
 const comp=q=>{const old=fnd(q);if(old){let n=old.dir||null;try{n=n||(window.__ktLadDir&&window.__ktLadDir(old.x,old.y))||[0,-1];}catch(e){n=[0,-1];}return{ok:true,rm:true,x:old.x,y:old.y,t:[1,0],n};}let sn=null;try{sn=window.__ktLadSnap&&window.__ktLadSnap(q,S);}catch(e){sn=null;}if(sn&&sn.ok)return sn;const r=chk(q);if(r.ok)return{...r,t:[1,0],n:[0,-1]};return{ok:false,reason:(sn&&sn.reason)||r.reason,x:q[0],y:q[1],t:(sn&&sn.t)||[1,0],n:(sn&&sn.n)||[0,-1]};};
 cv.addEventListener('pointermove',e=>{if(!on||!S||!S.eq)return;res=comp(ground(e));setG();dirty=true;},true);
 cv.addEventListener('pointerdown',e=>{if(!on||e.button!==0)return;down=[e.clientX,e.clientY];},true);
 cv.addEventListener('pointerup',e=>{if(!on||!down||e.button!==0)return;const moved=Math.abs(e.clientX-down[0])+Math.abs(e.clientY-down[1])>6;down=null;if(moved||!S||!S.eq)return;
  e.stopImmediatePropagation();try{cv.dispatchEvent(new PointerEvent('pointercancel',{pointerId:e.pointerId}));}catch(x){}
  const q=ground(e),old=fnd(q);
  if(old){S.eq.markers=S.eq.markers.filter(m=>m!==old);msg='';}
  else{const r=comp(q);if(!r.ok)msg=T2('Tady to nejde: ','Not here: ')+(typeof locErr==='function'?locErr(r.reason):r.reason);else{const mk={id:'eq-t-'+Date.now(),type:'ladder',owner:owner(r.x),x:r.x,y:r.y,rot:0,inside:false,against:r.against};if(r.n&&Math.hypot(r.n[0],r.n[1])>1e-6)mk.dir=[+r.n[0].toFixed(4),+r.n[1].toFixed(4)];S.eq.markers.push(mk);try{window.__ktLadAttach&&window.__ktLadAttach(mk);}catch(x){}msg='';}}
  res=comp(q);setG();geoSig='';try{syncGeo();}catch(x){}dirty=true;try{render();}catch(x){}},true);
 addEventListener('pointerup',e=>{if(e.button===2&&on)b.click();},true);
 const _del=drawEqLabels;drawEqLabels=function(B){_del(B);try{if(!on||!res)return;const col=res.rm?'#fa4':res.ok?'#7f7':'#f66',x=res.x,y=res.y,H=3.25;
  cx.save();cx.lineCap='round';
  const ring=[];for(let i=0;i<20;i++){const a=i/20*Math.PI*2;ring.push(proj([x+Math.cos(a)*0.39,y+Math.sin(a)*0.39,0.03],B));}
  if(ring.every(q=>q[2]>0.4)){cx.beginPath();ring.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.fillStyle=res.ok?'rgba(110,255,110,0.28)':'rgba(255,90,90,0.28)';cx.fill();cx.strokeStyle=col;cx.lineWidth=2;cx.stroke();}
  const drawn=performance.now()-(window.__ktLadOkT||0)<500;let info='';
  if(!drawn){const n=res.n||[0,-1],t=[-n[1],n[0]],L=Math.tan(12*Math.PI/180),w=0.28,P=(s,h)=>proj([x+t[0]*s-n[0]*L*h,y+t[1]*s-n[1]*L*h,h+0.03],B);
   cx.strokeStyle=col;cx.lineWidth=3;for(const s of[-w,w]){const p0=P(s,0),p1=P(s,H);if(p0[2]>0.4&&p1[2]>0.4){cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();}}
   cx.lineWidth=2;for(let i=1;i<=6;i++){const h=H*i/7,p0=P(-w,h),p1=P(w,h);if(p0[2]>0.4&&p1[2]>0.4){cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();}}
   try{info=window.__ktLadInfo?window.__ktLadInfo():'';if(window.__ktLadErr)info+=' | error: '+window.__ktLadErr;}catch(e){}}
  const txt=res.rm?T2('odstranit','remove'):res.ok?'':(typeof locErr==='function'?locErr(res.reason):res.reason),q=proj([x,y,H+0.25],B);
  if(q[2]>0.4){cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';let yy=q[1];
   if(txt){cx.strokeText(txt,q[0],yy);cx.fillStyle=res.ok?'#fff':'#faa';cx.fillText(txt,q[0],yy);yy-=16;}
   if(info){cx.font='bold 12px sans-serif';cx.strokeText(info,q[0],yy);cx.fillStyle='#ffd24a';cx.fillText(info,q[0],yy);}}
  cx.restore();}catch(e){}};
},0);
})();
