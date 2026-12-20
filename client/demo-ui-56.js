// Clicking a floor of a building: the preview says why the floor cannot be reached in this move (no climb link into it in the terrain data / too expensive).
{
const _g=pfGhost;pfGhost=function(S0,g,id,nav,W,q){const r=_g(S0,g,id,nav,W,q);
 try{const w=typeof KT_WANT!=='undefined'?KT_WANT:null;if(w&&g.walk&&r&&r.end){
  let reached=false;if(r.ok&&r.plan&&r.plan.steps&&r.plan.steps.length){const v=g.validateMove(S0,id,r.plan.steps[0].kind,r.plan.steps[0].path);reached=!!(v.ok&&v.lv&&v.lv.piece===w.piece&&v.lv.level===w.level)&&!r.clipped;}
  if(!reached){const wp=g.walk.pieces[w.piece],into=((wp&&wp.links)||[]).filter(l=>l.to===w.level),y=wp&&wp.levels[w.level]?(wp.levels[w.level].yCm/2.54).toFixed(1):'?';
   r.why=T2('Patro '+y+'″ ','Floor '+y+'″ ')+(into.length?T2('je v tomto pohybu moc daleko (cena pohybu s lezením)','is too far for this move (move cost with climbing)'):T2('nemá v datech terénu žádné spojení (lezení nahoru max 3,4″)','has no climb link in the terrain data (a climb up is 3.4″ at most)'));}}}catch(e){}
 return r;};
const _dm=drawMove;drawMove=function(B){_dm(B);
 try{const g=mdrag&&mdrag.ghost;if(g&&g.why&&g.end){const q=proj([g.end[0],g.end[1],0.9],B);cx.save();cx.font='bold 12px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.fillStyle='#ffe58a';cx.strokeText(g.why,q[0],q[1]+52);cx.fillText(g.why,q[0],q[1]+52);cx.restore();}}catch(e){}};
}
