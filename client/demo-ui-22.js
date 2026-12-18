
{
const st=document.createElement('style');
st.textContent='#logo{display:none!important}#chips{align-items:center}#kbuild{display:none!important}#menu.show~#kbuild{display:block!important}'
+'.cpwrap{position:relative;display:inline-block}.cpchip{cursor:pointer}'
+'.cppop{display:none;position:absolute;left:0;top:calc(100% + 6px);z-index:40;min-width:230px;padding:10px 16px 12px;text-align:center;background:rgba(14,16,19,.96);border:1px solid var(--acc);border-top:3px solid var(--acc);box-shadow:0 0 22px rgba(244,125,68,.35),0 8px 24px rgba(0,0,0,.6)}'
+'.cpwrap:hover .cppop,.cpwrap.open .cppop{display:block}'
+'.cprow+.cprow{margin-top:10px;padding-top:8px;border-top:1px solid var(--line)}.cplab{font-family:var(--hd);letter-spacing:.2em;text-transform:uppercase;font-size:14px;color:var(--acc)}'
+'.cpval{display:flex;justify-content:center;align-items:baseline;gap:14px;font-family:var(--hd);font-weight:700}.cpval b{font-size:40px;line-height:1.05;text-shadow:0 0 12px currentColor}.cpval i{font-style:normal;font-size:28px;color:var(--dim)}'
+'.cpsub{display:flex;justify-content:center;gap:48px;font-family:var(--mono);font-size:11px;color:var(--dim)}'
+'#wLog{left:0!important;top:62px!important;transform:translateX(-100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);border-left:0;z-index:16}#wLog.open{transform:none}'
+'#wLog.min .wbody{display:block}#wLog .wc{display:none}#wLog .wh{cursor:default}#wLog #log{height:min(60vh,520px)}'
+'#logTab{position:absolute;right:-30px;top:10px;width:30px;padding:12px 0;writing-mode:vertical-rl;text-orientation:mixed;clip-path:none;border-left:0;border-right:3px solid var(--acc);background:rgba(18,20,23,.94);letter-spacing:.18em;font-size:15px;line-height:1}'
+'#logClose{padding:0 8px;font-size:16px;line-height:20px;clip-path:none;background:transparent;border:1px solid var(--line)}';
document.head.appendChild(st);
const wl=document.getElementById('wLog');
if(wl){wl.classList.remove('min');const hd=wl.querySelector('.wh'),tab=document.createElement('button');tab.id='logTab';tab.textContent='LOG';
const set=o=>{wl.classList.toggle('open',o);try{localStorage.setItem('kt-arena-logopen',o?'1':'0');}catch(e){}};
tab.onclick=()=>set(!wl.classList.contains('open'));wl.appendChild(tab);
if(hd){const cl=document.createElement('button');cl.id='logClose';cl.textContent='‹';cl.onclick=()=>set(false);hd.appendChild(cl);}
wl.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('.wh'))e.stopImmediatePropagation();},true);
try{if(localStorage.getItem('kt-arena-logopen')==='1')wl.classList.add('open');}catch(e){}}
let cpOpen=false;
const ownC=p=>(OWN[p]||{}).c||'#fff';
function topBar(){const c=el('chips');if(!c||mode!=='game'||PG||!S||!S.operatives||!S.cp)return;c.innerHTML='';
const add=(t,cls,col)=>{const s=E('span','chip '+(cls||''),t);if(col)s.style.setProperty('--c',col);c.appendChild(s);return s;};
if(S.phase==='deploy')add(loc('chip.deploy'));else add(loc('chip.tp',{a:S.tp,b:S.maxTp}));
if(S.phase!=='deploy')add(loc(S.phase==='strategy'?'chip.strategy':S.phase==='firefight'?'chip.firefight':'chip.ended'));
if(S.phase!=='ended'){const p=S.phase==='deploy'?(S.deploy.step==='zone'?S.initiative:S.deploy.cur):S.phase==='strategy'?S.turn:S.active;if(p)add(loc('chip.turn',{p}),'who',ownC(p));}
const M=S.mission,J=S.joint,cpT=loc('chip.cp',{v:Object.entries(S.cp).map(([k,v])=>k+' '+v).join(' · ')});
if(M){const w=E('span','cpwrap'+(cpOpen?' open':''));const ch=E('span','chip cpchip',cpT+' ▾');ch.onclick=()=>{cpOpen=!cpOpen;w.classList.toggle('open',cpOpen);};w.appendChild(ch);
const pop=E('div','cppop');const row=(lab,a,b)=>{const r=E('div','cprow');r.appendChild(E('div','cplab',lab));const v=E('div','cpval');const x=E('b','',String(a));x.style.color=ownC('A');const y=E('b','',String(b));y.style.color=ownC('B');v.appendChild(x);v.appendChild(E('i','',':'));v.appendChild(y);r.appendChild(v);const sb=E('div','cpsub');sb.appendChild(E('span','','A'));sb.appendChild(E('span','','B'));r.appendChild(sb);return r;};
pop.appendChild(row('VP',M.vp.A,M.vp.B));pop.appendChild(row('Kill grade',M.grade.A,M.grade.B));w.appendChild(pop);c.appendChild(w);}
else add(cpT);
if(J){const np=Object.values(S.operatives).filter(o=>o.owner==='N');add(loc('chip.npo',{a:np.filter(o=>!o.removed).length,b:np.length}));add(loc('chip.escaped',{a:J.escaped,b:J.startPlayerOps}));if(J.mission===2)add(loc('chip.sab',{a:Object.keys(J.sabotaged).length,b:J.markers.length}));}}
const _c22=chips;chips=function(){_c22();try{topBar();}catch(e){}};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t|0,a[1]+(b[1]-a[1])*t|0,a[2]+(b[2]-a[2])*t|0];
const isL=c=>(c[0]===78&&c[1]===92&&c[2]===102)||(c[0]===70&&c[1]===84&&c[2]===94),isR=c=>(c[0]===120&&c[1]===82&&c[2]===60)||(c[0]===110&&c[1]===74&&c[2]===54);
const GL=[70,140,230],GR=[245,130,55];
const _f22=face;face=function(P,col,B){if(P.length===4&&P[0][2]===0&&P[2][2]===0&&col&&col.length===3&&(isL(col)||isR(col))){
const hl=PG||mode!=='game'||(S&&S.phase==='deploy');if(!hl){const left=isL(col),i=P[0][0],j=P[0][1],base=((i+j)&1)?[70,78,80]:[62,70,72],ZN=(S.deploy&&S.deploy.zones)||VOLKUS.dropZones,z=(left?ZN.left:ZN.right)||{x0:0,x1:6,y0:0,y1:22},xc=i+0.5,yc=j+0.5,ds=[];
if(z.x0<=0.01)ds.push(xc);if(z.x1>=29.99)ds.push(30-xc);if(z.y0<=0.01)ds.push(yc);if(z.y1>=21.99)ds.push(22-yc);const d=ds.length?Math.min(...ds):(left?xc:30-xc),a=0.62*Math.pow(Math.max(0,1-d/3.2),1.7);
return _f22(P,mixc(base,left?GL:GR,a),B);}}return _f22(P,col,B);};
window.__ui22={topBar};
}
