
{
const st=document.createElement('style');
st.textContent='*{scrollbar-width:thin;scrollbar-color:var(--acc) rgba(255,255,255,.05)}'
+'*::-webkit-scrollbar{width:9px;height:9px}*::-webkit-scrollbar-track{background:rgba(255,255,255,.04);border-left:1px solid var(--line)}'
+'*::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--acc),var(--acc2));border:2px solid #15171a;min-height:40px}*::-webkit-scrollbar-thumb:hover{background:var(--acc2)}*::-webkit-scrollbar-corner{background:transparent}'
+'.sec[data-sec=rules]>h2,.sec[data-sec=rules]>p.sd{display:none}'
+'#mright.wide{height:86vh!important;max-height:86vh!important;overflow:hidden!important;padding-top:18px;padding-bottom:18px}'
+'#mright.wide .sec[data-sec=rules].on{height:100%}'
+'.sec[data-sec=rules] .rl{height:100%;align-items:stretch!important}'
+'.sec[data-sec=rules] .rnav{position:static!important;align-self:stretch;overflow-y:auto;padding-right:6px;flex:0 0 205px}'
+'.sec[data-sec=rules] .rmain{display:flex;flex-direction:column;height:100%;min-height:0}'
+'.sec[data-sec=rules] .rsearch{flex:none}'
+'.sec[data-sec=rules] .rb{flex:1;min-height:0;overflow-y:auto;padding-right:8px}';
document.head.appendChild(st);
}
