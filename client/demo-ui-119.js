// BUILD 192/193. THE MOVE PREVIEW (the line and the text at it) in the design of the rest of the interface: a dark outline under an accent line with a thin dotted centre, soft rings, and the captions as chamfered chips (Barlow Condensed, upper-case name of the action in the accent colour, cost and AP in white).
// How: while drawMove (demo-ui-1 and the layers of demo-ui-51, 66, 73 above it) runs, four methods of the canvas context are replaced by this file and put back afterwards: stroke (the green / yellow / red lines of the plan are drawn in the accent / light accent / red colour with an outline),
// fill (the end ring gets the same colours), strokeText and fillText. Build 193: ONLY text set in the font 'bold 13px sans-serif' (the caption of the plan of demo-ui-1 and the labels of climbs and doors of demo-ui-51) becomes a chip, at most 6 per call, never an empty text;
// every other text drawn during the move preview (build 192 turned all of them into empty boxes running diagonally) is drawn as before.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const P=CanvasRenderingContext2D.prototype;
const norm=s=>{try{const c=document.createElement('canvas').getContext('2d');c.fillStyle=s;return c.fillStyle;}catch(e){return s;}};
const ACC='#f47d44',ACC2='#ffb487',BAD='#e5534b',LINE='#2c3036',INK='#e9e5dc';
const SM={},FM={};SM[norm('#6f6')]=ACC;SM[norm('#fd4')]=ACC2;SM[norm('#f55')]=BAD;
FM[norm('rgba(100,255,100,0.25)')]='rgba(244,125,68,0.22)';FM[norm('rgba(255,220,80,0.25)')]='rgba(232,195,74,0.22)';FM[norm('rgba(255,80,80,0.25)')]='rgba(229,83,75,0.22)';
const FW=norm('#fff'),FE=norm('#faa'),CAP=norm('#000')&&'bold 13px sans-serif';
const FONT='600 15px "Barlow Condensed","DIN Condensed","Arial Narrow",sans-serif';
function chip(c,text,x,y,bar,err){c.save();try{c.setLineDash([]);c.globalAlpha=1;c.font=FONT;try{c.letterSpacing='1px';}catch(e){}c.textAlign='left';c.textBaseline='middle';
 const segs=String(text).split(' · ').map((s,i)=>i===0?s.toUpperCase():s),pad=10,gap=16,h=26,ws=segs.map(s=>c.measureText(s).width);
 let w=pad*2+4;for(const k of ws)w+=k;w+=(segs.length-1)*gap;
 const Wc=c.canvas.width,cut=7;let x0=Math.round(x-w/2),y1=Math.round(y-12),y0=y1-h;x0=Math.max(4,Math.min(Wc-w-4,x0));if(y0<4){y0=4;y1=y0+h;}const x1=x0+w;
 c.strokeStyle=bar;c.globalAlpha=0.7;c.lineWidth=1;c.beginPath();c.moveTo(x,y1);c.lineTo(x,y1+9);c.stroke();c.globalAlpha=1;
 c.beginPath();c.moveTo(x0+cut,y0);c.lineTo(x1,y0);c.lineTo(x1,y1-cut);c.lineTo(x1-cut,y1);c.lineTo(x0,y1);c.lineTo(x0,y0+cut);c.closePath();
 c.fillStyle='rgba(18,20,23,0.94)';c.fill();c.strokeStyle=LINE;c.lineWidth=1;c.stroke();
 c.fillStyle=bar;c.fillRect(x0,y0+cut,4,h-cut);
 let tx=x0+pad+4;segs.forEach((s,i)=>{c.fillStyle=(err||i===0)?bar:INK;c.fillText(s,tx,y0+h/2+1);tx+=ws[i];if(i<segs.length-1){c.fillStyle=LINE;c.fillRect(Math.round(tx+gap/2),y0+7,1,h-14);tx+=gap;}});
 }finally{c.restore();}}
let busy=false,count=0,inChip=false;
function install(){const c=cx;
 c.stroke=function(){const w=c.lineWidth,nc=SM[c.strokeStyle];
  if(nc&&(w===4||w===2)){const ww=w===4?4.5:3;c.save();c.lineCap='round';c.lineJoin='round';c.setLineDash([]);c.strokeStyle='rgba(8,9,11,0.85)';c.lineWidth=ww+5;P.stroke.call(c);c.strokeStyle=nc;c.lineWidth=ww;P.stroke.call(c);
   if(w===4){c.strokeStyle='rgba(255,255,255,0.55)';c.lineWidth=1.2;c.setLineDash([2,9]);P.stroke.call(c);}c.restore();return;}
  return P.stroke.apply(c,arguments);};
 c.fill=function(){const nf=FM[c.fillStyle];if(nf){c.save();c.fillStyle=nf;P.fill.apply(c,arguments);c.restore();return;}return P.fill.apply(c,arguments);};
 c.strokeText=function(){if(!inChip&&c.font===CAP&&count<6)return;return P.strokeText.apply(c,arguments);};
 c.fillText=function(t,x,y){if(inChip||c.font!==CAP||count>=6||!String(t).trim())return P.fillText.apply(c,arguments);
  count++;const fs=c.fillStyle,err=fs===FE,bar=err?BAD:(fs===FW?ACC:(typeof fs==='string'?fs:ACC));inChip=true;try{chip(c,t,x,y,bar,err);}finally{inChip=false;}};}
const KEYS=['stroke','fill','strokeText','fillText'];
const _dm=drawMove;drawMove=function(B){if(busy)return _dm.apply(this,arguments);busy=true;count=0;const keep={};
 try{for(const k of KEYS)keep[k]=Object.prototype.hasOwnProperty.call(cx,k)?cx[k]:undefined;install();return _dm.apply(this,arguments);}
 catch(e){rep('ui-119 move',e);throw e;}
 finally{for(const k of KEYS){if(keep[k]!==undefined)cx[k]=keep[k];else delete cx[k];}busy=false;}};
})();
