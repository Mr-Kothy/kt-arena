// Equip objects in the operative model editor have no eyes: the eye section of the panel is removed (the eye marker in the preview is moved out of sight by a patch of demo-ui-9 in tools/build-demo.mjs).
// A ladder saved with the old automatic size (about 25 cm) gets its real height of 83 mm (3.25").
{
try{const c=OPCAL['eq-ladder'];if(c&&c.hMm>150){c.hMm=83;c.hSet=true;saveOpCal();}}catch(e){}
const _ro=renderOpModels;renderOpModels=function(P,add,h){_ro(P,add,h);
 try{if(opSel&&String(opSel).startsWith('eq-')){const kids=[...P.children];for(let i=0;i<kids.length;i++){const k=kids[i];if(k.className==='h'&&/^(Oči|Eyes)$/.test(k.textContent)){let j=i;do{kids[j].remove();j++;}while(j<kids.length&&kids[j].className!=='h');break;}}}}catch(e){}};
}
