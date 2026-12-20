// LOOK OF THE PLOYS DRAWER AND FONTS (merged from the old demo-ui-46 and 47). Only CSS: block 1 sets the compact drawer and the font sizes, block 2 overrides the width, the header and the cards of the drawer (it must stay second).
{
const st=document.createElement('style');
st.textContent=
'html body #ployDr.bs{width:min(720px,98vw);max-height:46vh}'
+'html body #ployDr.bs .pb{display:flex;flex-direction:column;gap:6px;padding:8px 12px 10px}'
+'#ployDr.bs .pcs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}'
+'#ployDr.bs .pl{flex:none;width:auto;min-height:0;padding:6px 9px 8px;gap:4px;cursor:help}'
+'#ployDr.bs .pl .n{font-size:14px}#ployDr.bs .pl .s{border-top:0;padding-top:0;margin-top:2px}'
+'#ployDr.bs .pl button{margin:2px 0 0;align-self:flex-start}'
+'body.mob #ployDr.bs .pcs{grid-template-columns:1fr 1fr}body.mob #ployDr.bs .pl{flex:none}'
+'.tmbox .tp{display:none!important}'
+'#gloss .g-t,.rcard b,.dcard b,#oppop .n{font-size:16px;font-weight:600}'
+'#ployDr .pl .n,.acts .an,.tmbox .tn,.tmpop .r b{font-size:15px;font-weight:600}'
+'.dtxt,.dhelp,#gloss .g-cs,#gloss .g-en,.bd .bh,.pl .s,.acts .ab,.tmpop .r,.abil .ab,.ri,.rcard .en,.actb,.hint{font-size:13px;font-weight:400;line-height:1.4}'
+'.abh,.acts .ah,.tmpop h5,#ployDr h4,.actb th,.acst i,.drow i,.cplab,.abil summary{font-size:12px;font-weight:600;letter-spacing:.1em}'
+'.abk,.acts .ap,.cpsub,.tmbox .tp,#kbuild,.abil .ab i,.rop .st,.oq-s,#accName{font-size:11px;font-weight:400}'
+'#ployDr .ph button,.pl button,.rnav button,.rtabs button,#panel .opgrid button.opb,#panel .opgrid button.opb.pl,.ctab,#logTab,#panTab,#ployTab,.csb,.csi{font-size:15px;font-weight:600}'
+'.wtag{font-size:12px;font-weight:600}.stats i{font-size:11px;font-weight:600}.wp{font-size:13px}.wp th{font-weight:600}'
+'body.mob .tmbox .tn{font-size:13px}body.mob .stats i{font-size:10px}body.mob .wp{font-size:11px}';
document.head.appendChild(st);
}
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
