// TWO-FINGER PAN ON TOUCH SCREENS (build 128). With two fingers on the board (phones, tablets) the map follows the middle point between the fingers (CAM.T moves so that the point of the table under the middle point stays under it);
// the pinch zoom of demo-ui-3 is unchanged (it keeps working at the same time), one finger still turns the camera, a mouse is not affected (only pointerType 'touch' and 'pen' are tracked). The target stays inside the board (x 0 to 30, y 0 to 22).
// The point of the table under a screen point is computed here from the camera basis (the same formula as unprojZ of demo-ui-51 with z = 0), so the wrappers of unproj do not run.
(()=>{
const tp=new Map();let mid=null;
const onTable=(sx,sy,B)=>{const d=[0,1,2].map(i=>B.f[i]+(sx-W/2)/FOC*B.r[i]-(sy-H/2)/FOC*B.u[i]);if(Math.abs(d[2])<1e-6)return null;const t=(0-B.eye[2])/d[2];if(t<=0)return null;return[B.eye[0]+t*d[0],B.eye[1]+t*d[1]];};
const scr=(x,y)=>{const r=cv.getBoundingClientRect();return[(x-r.left)*W/r.width,(y-r.top)*H/r.height];};
const midOf=()=>{const a=[...tp.values()];return[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2];};
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;tp.set(e.pointerId,[e.clientX,e.clientY]);mid=tp.size===2?midOf():null;},true);
cv.addEventListener('pointermove',e=>{if(!tp.has(e.pointerId))return;tp.set(e.pointerId,[e.clientX,e.clientY]);if(tp.size!==2){mid=null;return;}
 const m=midOf();if(!mid){mid=m;return;}
 try{const B=basis(),a=scr(mid[0],mid[1]),b=scr(m[0],m[1]),p0=onTable(a[0],a[1],B),p1=onTable(b[0],b[1],B);
  if(p0&&p1){CAM.T[0]=Math.min(30,Math.max(0,CAM.T[0]+p0[0]-p1[0]));CAM.T[1]=Math.min(22,Math.max(0,CAM.T[1]+p0[1]-p1[1]));dirty=true;}}catch(x){}
 mid=m;},true);
const end=e=>{if(!tp.has(e.pointerId))return;tp.delete(e.pointerId);mid=tp.size===2?midOf():null;};
cv.addEventListener('pointerup',end,true);cv.addEventListener('pointercancel',end,true);
})();
