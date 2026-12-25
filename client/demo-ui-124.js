// BUILD 200. MENU CARDS AND BUTTONS IN THE DESIGN OF THE PLOYS DRAWER (demo-ui-22 / 46). demo-ui-123 builds the cards of the wizard; this file turns every one of them into a ploy card: the rounded card on the dark gradient with a shadow, the header filled with the accent colour (name in Barlow 600 upper-case, a boxed tag at the right,
// the (i) button), the text in the middle, a footer line above a thin rule. A selected card has the 2 px accent ring of a ploy that can be used. Maps show only the plan and the number 1-6; a map that is not available is dimmed.
// The stepper and the buttons of the menu use the normal button of the game (chamfered, accent bar at the left, .on = accent fill, unavailable = ghost); the headings are the h4 of the drawer. Cards are converted after demo-ui-123 builds them (MutationObserver on #mright).
// Build 200: the crit ops are a 3x3 grid (.g3) under the small stretched Random button (.wz-rnd). The SECRET TAC OP SCREEN (#aoq of demo-ui-35) marks every tac op with the colour of its archetype: Recon blue, Seek & Destroy red, Security green, Infiltration purple (a left bar of the button and a tag; the selected button gets the colour as its fill).
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const q=(s,r)=>(r||document).querySelector(s);
const BTN='font-family:var(--hd);text-transform:uppercase;letter-spacing:.07em;font-weight:600;font-size:15px;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-left:3px solid var(--acc);padding:6px 12px;cursor:pointer;clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)';
const css=document.createElement('style');
css.textContent='#mright{clip-path:none;background:rgba(14,15,18,.82)}#mnav button:hover{transform:none;box-shadow:none}.mt{text-shadow:none}.sec h2:after{display:none}.sec h2{display:block}'
+'.mg button{min-height:0;background:var(--panel2)}.mg button:hover{background:#262a30;border-color:var(--line)}'
+'.wz-h{font-family:var(--hd);font-size:13px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);margin:8px 0 2px;padding-bottom:2px;border-bottom:1px solid var(--line)}'
+'.wz-steps{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 4px}'
+'.wz-step{'+BTN+';flex:none;display:flex;flex-direction:row;align-items:baseline;gap:8px;margin:0;border-left-color:var(--line);color:var(--dim)}'
+'.wz-step span{font-size:15px;font-weight:600;letter-spacing:.07em}.wz-step i{font-style:normal;font-family:var(--hd);font-size:15px;letter-spacing:.07em}.wz-step small{font-family:var(--body);font-size:12px;letter-spacing:0;text-transform:none;max-width:240px}'
+'.wz-step.done{color:var(--text);border-left-color:var(--acc)}.wz-step.done:hover{background:#262a30}.wz-step.cur{background:var(--acc);color:#0c0d0f;border-color:var(--acc2)}.wz-step.cur i,.wz-step.cur small{color:#2b1a10}'
+'.wz-rnd{width:100%;text-align:center;padding:4px 12px;font-size:14px;margin:0 0 10px}.wz-rnd.on{background:var(--acc);color:#0c0d0f;border-color:var(--acc2)}'
+'.kc-grid{grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;align-items:stretch}.kc-grid.g3{grid-template-columns:repeat(3,1fr)}'
+'.kc{display:flex;flex-direction:column;height:auto;min-height:150px;padding:0;overflow:hidden;border-radius:6px;background:linear-gradient(180deg,#22262c,#14171b);border:1px solid var(--line);border-top:0;box-shadow:0 4px 12px rgba(0,0,0,.5);clip-path:none;cursor:pointer;transition:filter .12s}'
+'.kc:hover{filter:brightness(1.12);background:linear-gradient(180deg,#22262c,#14171b)}.kc.on:after{display:none}.kc.on{background:linear-gradient(180deg,#22262c,#14171b);box-shadow:0 0 0 2px var(--acc),0 6px 16px rgba(0,0,0,.6)}'
+'.kc.dis{opacity:.5;cursor:default}.kc.dis:hover{filter:none}.kc.dis .kh{background:var(--line);color:var(--dim)}.kc.dis .kh .nm,.kc.dis .kh .id{color:var(--dim);border-color:var(--dim)}'
+'.kc .kh{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--acc);color:#0c0d0f;padding:6px 8px;min-height:40px}'
+'.kc .kh .nm{flex:1;min-width:0;font-family:var(--hd);font-size:15px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;line-height:1.15;white-space:normal;overflow:visible;color:#0c0d0f}'
+'.kc .kh .id{font-family:var(--hd);font-style:normal;font-size:13px;font-weight:600;letter-spacing:.06em;padding:0 6px;border:1px solid #0c0d0f;color:#0c0d0f;white-space:nowrap;text-transform:uppercase}'
+'.kc .kh .inf{position:static;width:auto;height:auto;padding:0 7px;line-height:18px;border:1px solid #0c0d0f;background:transparent;color:#0c0d0f;font-family:var(--hd);font-size:14px;font-weight:600;cursor:help}.kc .kh .inf:hover{background:#0c0d0f;color:var(--acc)}'
+'.kc .kb{flex:1;display:block;padding:8px 9px;font-size:12.5px;line-height:1.35;color:#cfd4d9}.kc .kb p{margin:0;font-size:12.5px;line-height:1.35;color:#cfd4d9}.kc .kb img{width:100%;display:block;border:1px solid var(--line)}'
+'.kc .ks{margin:0 9px 9px;padding:5px 0 0;border-top:1px solid #2f343b;text-align:center;color:var(--dim);font-size:12.5px}'
+'#aoq .aoo .ar{float:right;font-style:normal;font-family:var(--hd);font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;padding:0 7px;border:1px solid var(--ac);color:var(--ac)}#aoq .aoo.on .ar{border-color:#0c0d0f;color:#0c0d0f}'
+'#kcpop .pb{clip-path:none;background:rgba(18,20,23,.97);border:1px solid var(--line);border-top:3px solid var(--acc);box-shadow:0 6px 24px rgba(0,0,0,.5);padding:0 0 16px}'
+'#kcpop .ph{gap:12px;margin:0 0 4px;padding:8px 70px 8px 18px;background:var(--acc);color:#0c0d0f;flex-direction:row-reverse;justify-content:flex-end}'
+'#kcpop .pn{font-family:var(--hd);font-size:14px;font-weight:600;color:#0c0d0f;-webkit-text-stroke:0;min-width:0;align-self:center;border:1px solid #0c0d0f;padding:0 7px}'
+'#kcpop h3{font-size:20px;font-weight:600;letter-spacing:.05em;color:#0c0d0f}#kcpop .pt{font-family:var(--body);font-size:12px;letter-spacing:0;color:#2b1a10;text-transform:none}'
+'#kcpop .ps{margin:14px 18px 6px;font-size:13px;font-weight:600;letter-spacing:.12em;color:var(--dim)}#kcpop p{margin:0 18px 8px;font-size:13.5px;line-height:1.4;color:#cfd4d9}#kcpop .x{right:12px;top:7px}';
document.head.appendChild(css);
function conv(c){if(c.dataset.k)return;c.dataset.k='1';
 try{const nm=q('.nm',c),ds=q('.ds',c),md=q('.md',c),em=md?q('em',md):null,b=md?q('b',md):null,im=md?q('img',md):null,inf=q('.inf',c),on=c.classList.contains('on'),dis=c.classList.contains('dis');
  const title=nm?nm.textContent:'',desc=ds?ds.textContent:'',tag=em?em.textContent:'',big=b?b.textContent:'',rule=/^20[0-9][0-9]$/.test(big);
  c.innerHTML='';
  const kh=E('div','kh');kh.appendChild(E('span','nm',(on?'\u2714 ':'')+title));const idt=inf?'\u2116 '+big:(rule?(big==='2024'?tag:''):((im||dis)?tag:''));if(idt)kh.appendChild(E('span','id',idt));if(inf)kh.appendChild(inf);c.appendChild(kh);
  const kb=E('div','kb');let foot='';
  if(im)kb.appendChild(im);
  else if(rule){const parts=desc.split(' \u00b7 ');kb.appendChild(E('p','',parts[0]));foot=parts[1]||'';}
  else{kb.appendChild(E('p','',desc));if(tag&&!dis)foot=tag;}
  c.appendChild(kb);if(foot)c.appendChild(E('div','ks',foot));
 }catch(e){rep('ui-124 card',e);}}
const run=()=>{for(const c of document.querySelectorAll('.kc:not([data-k])'))conv(c);};
try{const r=document.getElementById('mright');if(r)new MutationObserver(run).observe(r,{childList:true,subtree:true});run();}catch(e){rep('ui-124 observe',e);}
const AR=[['Recon','#4fb0e0'],['Seek & Destroy','#e5534b'],['Security','#5fb27a'],['Infiltration','#b07ae0']];
function arch(b){if(b.dataset.a)return;b.dataset.a='1';try{const t=((b.firstChild&&b.firstChild.nodeValue)||'').toLowerCase(),a=AR.find(x=>t.indexOf(x[0].toLowerCase())>=0);if(!a)return;
 b.style.setProperty('--ac',a[1]);b.style.setProperty('--c',a[1]);b.style.borderLeft='5px solid '+a[1];const em=document.createElement('em');em.className='ar';em.textContent=a[0];b.insertBefore(em,b.firstChild);}catch(e){rep('ui-124 arch',e);}}
try{const ov=document.getElementById('aoq');if(ov){const f=()=>{for(const b of ov.querySelectorAll('.aoo:not([data-a])'))arch(b);};new MutationObserver(f).observe(ov,{childList:true,subtree:true});f();}}catch(e){rep('ui-124 aoq',e);}
})();
