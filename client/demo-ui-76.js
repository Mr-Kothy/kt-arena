// Photographic game board. The picture of the mat (client/boards/volkus.jpg, copied by the build to boards/volkus.jpg) is stretched over the 30 x 22 inch board as a textured mesh with the same rasteriser as the models
// (so it follows the quality level: Quality 1 and 2 use a coarser texture level). It replaces the checkered floor once it is loaded; until then (or without the picture, or with textures switched off) the old tiles stay.
// The drop zones are still marked by their dashed borders.
// Build 108: the surroundings of the board (the original drawSurround) are only drawn while window.__ktSurr is not false; the top bar button "Scenery" (demo-ui-89) switches it. The board picture itself is always drawn.
{
const BURL='boards/volkus.jpg',NX=30,NY=22,Z=0.004;
const V=[],uv=new Float32Array((NX+1)*(NY+1)*2),t=[];
for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=j*(NX+1)+i;V.push([i,j,Z]);uv[k*2]=i/NX;uv[k*2+1]=1-j/NY;}
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;t.push(a,b,d,a,d,c);}
const bm={t,uv,txh:{mips:null,started:false}};
let drawn=false;
function load(){const h=bm.txh;if(h.started)return;h.started=true;const im=new Image();
 im.onload=()=>{try{let w=im.width,hh=im.height,cur=document.createElement('canvas');cur.width=w;cur.height=hh;cur.getContext('2d').drawImage(im,0,0);const mips=[];
  for(;;){const d=cur.getContext('2d').getImageData(0,0,w,hh);mips.push({w,h:hh,d:new Uint32Array(d.data.buffer)});if(w<=16||hh<=16)break;const nx=document.createElement('canvas');w>>=1;hh>>=1;nx.width=w;nx.height=hh;const g=nx.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(cur,0,0,w,hh);cur=nx;}
  h.mips=mips;dirty=true;}catch(e){h.started=false;h.failed=true;}};
 im.onerror=()=>{h.failed=true;};im.src=BURL;}
const _ds=drawSurround;drawSurround=function(B){if(window.__ktSurr!==false)_ds(B);drawn=false;try{if(!TEXON||bm.txh.failed)return;if(!bm.txh.mips){load();return;}drawn=drawTexMesh(bm,V,B,1)===true;}catch(e){drawn=false;}};
// the checkered floor (unit squares on the table) is not drawn once the picture has been
const _f=face;face=function(P,col,B){if(drawn&&P.length===4&&P[0][2]===0&&P[1][2]===0&&P[2][2]===0&&P[3][2]===0&&P[2][0]-P[0][0]===1&&P[2][1]-P[0][1]===1)return;return _f(P,col,B);};
}
