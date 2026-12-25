// BUILD 198. MENU CARDS IN THE DESIGN OF THE GAME. demo-ui-123 made the cards of the wizard (rules, maps, crit ops, tac op modes, missions); this file turns every one of them into the same anatomy as the operative card and the windows of the game:
// header (name in Barlow Condensed bold on the gradient of .ch, small mono tag at the right, the (i) button), then the picture of a map or the .stats blocks (rule sets: crit ops / tac ops / primary op; maps: objectives / terrain pieces), then the text. Nothing is clipped any more:
// no fixed height, no clip-path, no line clamp - the cards of one row are as high as the highest of them. A selected card has the accent header like a pressed button, the top border turns accent. The stepper uses the chips of the top bar, the full-text window the frame of the windows (.win / .wh).
// The extras of build 195 (cut corners of the right panel, glow of the menu buttons, lines after the headings) are switched off again. The cards are converted after demo-ui-123 has built them (MutationObserver on #mright), the data stay in demo-ui-123.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const q=(s,r)=>(r||document).querySelector(s);
const css=document.createElement('style');
css.textContent='#mright{clip-path:none;background:rgba(14,15,18,.82)}#mnav button:hover{transform:none;box-shadow:none}.mt{text-shadow:none}.sec h2:after{display:none}.sec h2{display:block}'
+'.mg button{min-height:0;background:var(--panel2)}.mg button:hover{background:#262a30;border-color:var(--line)}'
+'.wz-steps{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 4px}'
+'.wz-step{flex:none;flex-direction:row;align-items:baseline;gap:8px;padding:4px 12px;margin:0;background:var(--panel2);border:1px solid var(--line);border-left:3px solid var(--line);color:var(--dim);clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%)}'
+'.wz-step span{font-size:15px;font-weight:600;letter-spacing:.07em}.wz-step i{font-family:var(--mono);font-size:12px;letter-spacing:0}.wz-step small{max-width:230px}'
+'.wz-step.cur{background:var(--acc);border-left-color:var(--acc2);color:#0c0d0f}.wz-step.done{border-left-color:var(--acc);color:var(--text)}'
+'.kc-grid{grid-template-columns:repeat(auto-fill,minmax(215px,1fr));align-items:stretch}'
+'.kc{height:auto;min-height:0;clip-path:none;overflow:visible;background:var(--panel);border:1px solid var(--line);border-top:4px solid var(--line);transition:background .12s}'
+'.kc:hover{background:#262a30}.kc.on:after{display:none}'
+'.kc.on{background:var(--panel2);border-top-color:var(--acc);box-shadow:inset 3px 0 0 var(--acc)}.kc.on .kh{background:var(--acc);color:#0c0d0f}.kc.on .kh .id{color:#2b1a10}.kc.on .kh .inf{border-color:#2b1a10;color:#0c0d0f}'
+'.kc .kh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:7px 10px 7px 12px;background:linear-gradient(90deg,rgba(255,255,255,.06),transparent)}'
+'.kc .kh .nm{flex:1;min-width:0;font-family:var(--hd);font-weight:700;font-size:22px;letter-spacing:.06em;text-transform:uppercase;line-height:1.05;white-space:normal;overflow:visible}'
+'.kc .kh .id{font-family:var(--mono);font-size:12px;color:var(--dim);white-space:nowrap}'
+'.kc .kh .inf{position:static;width:auto;height:auto;padding:0 8px;line-height:20px;border:1px solid var(--line);background:transparent;color:var(--acc);font-family:var(--hd);font-size:16px;cursor:help;align-self:center}.kc .kh .inf:hover{background:var(--acc);color:#0c0d0f}'
+'.kc .km{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:#14161a}.kc .km img{width:100%;display:block}'
+'.kc .stats{margin:0}.kc .kb{flex:1;padding:8px 12px}.kc .kb p{margin:0;font-size:13px;line-height:1.4;color:#c4cad0}'
+'#kcpop .pb{clip-path:none;background:rgba(18,20,23,.97);border:1px solid var(--line);border-top:3px solid var(--acc);box-shadow:0 6px 24px rgba(0,0,0,.5);padding:0 0 16px}'
+'#kcpop .ph{gap:12px;margin:0 0 4px;padding:8px 70px 8px 18px;background:linear-gradient(90deg,rgba(255,255,255,.06),transparent);border-bottom:1px solid var(--line);flex-direction:row-reverse;justify-content:flex-end}'
+'#kcpop .pn{font-family:var(--mono);font-size:13px;font-weight:400;color:var(--dim);-webkit-text-stroke:0;min-width:0;align-self:flex-start}.kc-x{display:none}'
+'#kcpop h3{font-size:26px;font-weight:700;letter-spacing:.06em}#kcpop .pt{font-family:var(--mono);font-size:12px;letter-spacing:0;color:var(--dim);text-transform:none}'
+'#kcpop .ps{margin:14px 18px 6px;font-size:14px;letter-spacing:.1em}#kcpop p{margin:0 18px 8px;font-size:14px;line-height:1.5;color:#c4cad0}#kcpop .x{right:12px;top:9px}';
document.head.appendChild(css);
const stats=cells=>{const s=E('div','stats');s.style.gridTemplateColumns='repeat('+cells.length+',1fr)';for(const[l,v]of cells){const d=E('div',v==='0'||v==='–'||v===T2('ne','no')?'low':'');d.appendChild(E('i','',l));d.appendChild(E('b','',v));s.appendChild(d);}return s;};
function conv(c){if(c.dataset.k)return;c.dataset.k='1';
 try{const nm=q('.nm',c),ds=q('.ds',c),md=q('.md',c),em=md?q('em',md):null,b=md?q('b',md):null,im=md?q('img',md):null,inf=q('.inf',c);
  const title=nm?nm.textContent:'',desc=ds?ds.textContent:'',tag=em?em.textContent:'',big=b?b.textContent:'',rule=/^20[0-9][0-9]$/.test(big);
  c.innerHTML='';
  const kh=E('div','kh');kh.appendChild(E('span','nm',title));kh.appendChild(E('span','id',inf?'№ '+big+(tag?' · '+tag:''):(tag||'')));if(inf)kh.appendChild(inf);c.appendChild(kh);
  let body=desc;
  if(im){const km=E('div','km');km.appendChild(im);c.appendChild(km);const n=desc.match(/[0-9]+/g)||[];c.appendChild(stats([[T2('OBJEKTIVY','OBJECTIVES'),n[0]||'0'],[T2('DÍLY TERÉNU','TERRAIN PIECES'),n[1]||'0']]));body='';}
  else if(rule){const parts=desc.split(' · '),n=(parts[1]||'').match(/[0-9]+/g)||[];body=parts[0];c.appendChild(stats([[T2('CRIT OPY','CRIT OPS'),n[0]||'0'],[T2('TAC OPY','TAC OPS'),n[1]||'0'],[T2('PRIMARY OP','PRIMARY OP'),big==='2024'?T2('ne','no'):T2('ano','yes')]]));}
  const kb=E('div','kb');if(body)kb.appendChild(E('p','',body));c.appendChild(kb);
 }catch(e){rep('ui-124 card',e);}}
const run=()=>{for(const c of document.querySelectorAll('.kc:not([data-k])'))conv(c);};
try{const r=document.getElementById('mright');if(r)new MutationObserver(run).observe(r,{childList:true,subtree:true});run();}catch(e){rep('ui-124 observe',e);}
})();
