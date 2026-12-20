// LADDER PLACING IN THE TEST SCENARIO (build 112; works only with ?test=ladders in the address, see demo-ui-79). The button "Place ladder" in the top bar switches a mode in which a click on the board
// puts a ladder marker there (the same rule as the game: eqCheck, so only next to a marked edge of a building at least 2 inches tall, more than 2 inches from other ladders, in the territory of the side: left = player A, right = player B),
// a click on an existing ladder removes it, a right click ends the mode. A ring under the mouse shows whether the place is allowed (green) or not (red, with the reason). A click without moving only; dragging still turns the camera.
// In a normal game ladders are placed in the equipment step of the deployment with the same rule.
(()=>{
let isT=false;try{isT=new URLSearchParams(location.search).get('test')==='ladders';}catch(e){}
if(!isT)return;
setTimeout(()=>{
 let on=false,hov=null,res=null,down=null;
 const b=document.createElement('button');b.id='vtPlace';b.textContent=T2('Stavět žebřík','Place ladder');
 b.onclick=()=>{on=!on;b.classList.toggle('on',on);cv.style.cursor=on?'crosshair':'';hov=null;res=null;msg=on?T2('Klikni na zem u vyznačené hrany budovy: žebřík se postaví. Klik na žebřík ho odstraní. Pravé tlačítko ukončí stavění.','Click the ground next to a marked edge of a building to place a ladder; click a ladder to remove it. Right click ends the mode.'):'';dirty=true;try{render();}catch(e){}};
 const bar=document.getElementById('vtools');(bar||document.body).appendChild(b);
 const owner=q=>q[0]<15?'A':'B';
 const fnd=q=>S&&S.eq?S.eq.markers.find(m=>m.type==='ladder'&&Math.hypot(m.x-q[0],m.y-q[1])<=0.7):null;
 const chk=q=>{const x=Math.round(q[0]*100)/100,y=Math.round(q[1]*100)/100;let r;try{r=eqCheck(S,owner([x,y]),'ladder',x,y,0,geo);}catch(e){r={ok:false,reason:String(e&&e.message||e)};}return{...r,x,y};};
 cv.addEventListener('pointermove',e=>{if(!on||!S||!S.eq)return;const q=ground(e);hov=q;res=fnd(q)?{ok:true,rm:true,x:q[0],y:q[1]}:chk(q);dirty=true;},true);
 cv.addEventListener('pointerdown',e=>{if(!on||e.button!==0)return;down=[e.clientX,e.clientY];},true);
 cv.addEventListener('pointerup',e=>{if(!on||!down||e.button!==0)return;const moved=Math.abs(e.clientX-down[0])+Math.abs(e.clientY-down[1])>6;down=null;if(moved||!S||!S.eq)return;
  e.stopImmediatePropagation();try{cv.dispatchEvent(new PointerEvent('pointercancel',{pointerId:e.pointerId}));}catch(x){}
  const q=ground(e),old=fnd(q);
  if(old){S.eq.markers=S.eq.markers.filter(m=>m!==old);msg='';}
  else{const r=chk(q);if(!r.ok)msg=T2('Tady to nejde: ','Not here: ')+(typeof locErr==='function'?locErr(r.reason):r.reason);else{S.eq.markers.push({id:'eq-t-'+Date.now(),type:'ladder',owner:owner([r.x,r.y]),x:r.x,y:r.y,rot:0,inside:false,against:r.against});msg='';}}
  geoSig='';try{syncGeo();}catch(x){}dirty=true;try{render();}catch(x){}},true);
 addEventListener('pointerup',e=>{if(e.button===2&&on)b.click();},true);
 const _del=drawEqLabels;drawEqLabels=function(B){_del(B);try{if(!on||!hov||!res)return;const col=res.ok?'#6f6':'#f55',pts=ringPts(res.x!==undefined?res.x:hov[0],res.y!==undefined?res.y:hov[1],0.39,B,0.12);cx.save();cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.fillStyle=res.ok?'rgba(100,255,100,0.30)':'rgba(255,80,80,0.30)';cx.fill();cx.strokeStyle=col;cx.lineWidth=2;cx.stroke();
  const t=res.rm?T2('odstranit','remove'):res.ok?T2('žebřík','ladder'):(typeof locErr==='function'?locErr(res.reason):res.reason),q=proj([res.x!==undefined?res.x:hov[0],res.y!==undefined?res.y:hov[1],0.9],B);if(q[2]>0.4){cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle=res.ok?'#fff':'#faa';cx.fillText(t,q[0],q[1]);}cx.restore();}catch(e){}};
},0);
})();
