
{
const st=document.createElement('style');
st.textContent=
'html body #ployDr.bs{width:min(780px,98vw);max-height:60vh}'
+'#ployDr.bs .ph{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:8px 12px}'
+'#ployDr.bs .ph .sw{display:flex;gap:8px;justify-content:center}'
+'#ployDr.bs .ph .sw button{font-size:0!important;padding:5px 18px;min-width:140px;line-height:1.2}'
+'#ployDr.bs .ph .sw button::after{content:attr(data-n);font-size:15px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}'
+'#ployDr.bs .ph .cpn{justify-self:end;margin:0}'
+'#ployDr.bs .pcs{grid-template-columns:repeat(4,1fr);gap:10px}'
+'#ployDr.bs .pl{display:flex;flex-direction:column;min-height:215px;padding:0;overflow:hidden;border-radius:6px;background:linear-gradient(180deg,#22262c,#14171b);border:1px solid var(--line);border-top:0;box-shadow:0 4px 12px rgba(0,0,0,.5)}'
+'#ployDr.bs .pl .n{background:var(--acc);color:#0c0d0f;padding:6px 8px;min-height:40px;align-items:center;font-size:14px;line-height:1.15}'
+'#ployDr.bs .pl .n i{border-color:#0c0d0f;color:#0c0d0f}'
+'#ployDr.bs .pl .d{display:block;flex:1;padding:8px 9px;font-size:12.5px;line-height:1.35;color:#cfd4d9;margin:0}'
+'#ployDr.bs .pl .s{margin:0 9px 9px;padding:5px 0 0;border-top:1px solid #2f343b;text-align:center;color:var(--dim)}'
+'#ployDr.bs .pl button{align-self:stretch;margin:0 9px 9px;text-align:center}'
+'#ployDr.bs .pl.use{box-shadow:0 0 0 2px var(--acc),0 6px 16px rgba(0,0,0,.6)}'
+'body.mob #ployDr.bs .pcs{grid-template-columns:1fr 1fr}body.mob #ployDr.bs .ph .sw button{min-width:0;padding:5px 10px}';
document.head.appendChild(st);
}
