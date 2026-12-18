
{
const st=document.createElement('style');
st.textContent='select.cs-h{display:none!important}.cs{display:inline-block;position:relative;vertical-align:middle}'
+'.csb{display:inline-flex!important;align-items:center;justify-content:space-between;gap:12px;width:100%;min-width:120px;padding:6px 12px!important;text-align:left;background:var(--panel2)!important;color:var(--text)!important;border:1px solid var(--line)!important;border-left:3px solid var(--acc)!important;clip-path:none!important;font-family:var(--hd);font-size:15px;letter-spacing:.05em;text-transform:uppercase;cursor:pointer;white-space:nowrap}'
+'.csb i{font-style:normal;color:var(--acc);font-size:13px}.csb:hover,.csb.open{border-color:var(--acc)!important}.csb:disabled{opacity:.45;cursor:default}'
+'#csl{position:fixed;z-index:95;display:none;background:rgba(16,18,21,.99);border:1px solid var(--line);border-top:3px solid var(--acc);box-shadow:0 10px 30px rgba(0,0,0,.65);max-height:44vh;overflow-y:auto}'
+'.csi{display:block!important;width:100%;text-align:left;padding:7px 16px 7px 12px!important;border:0!important;border-left:3px solid transparent!important;background:transparent!important;clip-path:none!important;color:var(--text)!important;font-family:var(--hd);font-size:15px;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;cursor:pointer}'
+'.csi:hover,.csi.hv{background:var(--panel2)!important}.csi.on{border-left-color:var(--acc)!important;color:var(--acc)!important}';
document.head.appendChild(st);
const list=document.createElement('div');list.id='csl';document.body.appendChild(list);
let cur=null,curBtn=null;
const close=()=>{list.style.display='none';if(curBtn)curBtn.classList.remove('open');cur=null;curBtn=null;};
const choose=(sel,i)=>{sel.selectedIndex=i;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));if(sel.__csr)sel.__csr();};
function open(sel,b){if(cur===sel){close();return;}close();cur=sel;curBtn=b;b.classList.add('open');list.innerHTML='';
[...sel.options].forEach((o,i)=>{const it=document.createElement('button');it.type='button';it.className='csi'+(i===sel.selectedIndex?' on':'');it.textContent=o.text;it.disabled=o.disabled;it.onclick=()=>{choose(sel,i);close();};list.appendChild(it);});
list.style.display='block';const r=b.getBoundingClientRect();list.style.minWidth=r.width+'px';const h=list.offsetHeight;let y=r.bottom+2;if(y+h>innerHeight-8&&r.top-h-2>8)y=r.top-h-2;list.style.top=Math.max(8,y)+'px';list.style.left=Math.max(8,Math.min(r.left,innerWidth-list.offsetWidth-8))+'px';
const on=list.querySelector('.csi.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest'});}
function upgrade(sel){if(sel.__cs||!sel.parentNode)return;sel.__cs=true;
const wrap=document.createElement('span');wrap.className='cs';const b=document.createElement('button');b.type='button';b.className='csb';const lab=document.createElement('span'),ar=document.createElement('i');ar.textContent='▾';b.appendChild(lab);b.appendChild(ar);wrap.appendChild(b);
const w=sel.style.width;if(w&&w!=='auto')wrap.style.width=w;if(sel.style.margin)wrap.style.margin=sel.style.margin;if(sel.style.maxWidth)wrap.style.maxWidth=sel.style.maxWidth;if(sel.style.flex)wrap.style.flex=sel.style.flex;
sel.parentNode.insertBefore(wrap,sel);sel.classList.add('cs-h');
const refresh=()=>{const o=sel.options[sel.selectedIndex];lab.textContent=o?o.text:'';b.disabled=!!sel.disabled;};sel.__csr=refresh;refresh();
b.onclick=e=>{e.stopPropagation();open(sel,b);};
b.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=Math.max(0,Math.min(sel.options.length-1,sel.selectedIndex+(e.key==='ArrowDown'?1:-1)));if(n!==sel.selectedIndex)choose(sel,n);}};
try{new MutationObserver(refresh).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});}catch(e){}}
for(const prop of['value','selectedIndex']){try{const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,prop);Object.defineProperty(HTMLSelectElement.prototype,prop,{get:d.get,set(v){d.set.call(this,v);if(this.__csr)this.__csr();},configurable:true});}catch(e){}}
const scan=n=>{if(!n||n.nodeType!==1)return;if(n.tagName==='SELECT')upgrade(n);else if(n.querySelectorAll)n.querySelectorAll('select').forEach(upgrade);};
document.querySelectorAll('select').forEach(upgrade);
try{new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(scan);}).observe(document.body,{childList:true,subtree:true});}catch(e){}
document.addEventListener('pointerdown',e=>{if(cur&&!(e.target.closest&&(e.target.closest('#csl')||e.target.closest('.csb'))))close();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur){close();e.stopPropagation();}},true);
window.addEventListener('resize',close);window.addEventListener('blur',close);
}
