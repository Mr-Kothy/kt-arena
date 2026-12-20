// Movement test: the game is a real game for the camera and the input handlers (inGame, no background spin, menu mode off), the move search is limited so Move 99 stays fast,
// and the textured Volkus models are (re)applied to the terrain exactly as in a normal game.
{const b=document.getElementById('kmove');if(b)b.addEventListener('click',()=>{try{inGame=true;bgSpin=false;Object.assign(CAM,CAM0);syncMenu();
 if(!LIB.volkus)libLoad('volkus');else if(LIB.volkus.state==='ready')libReady('volkus');
 omCache.clear();dirty=true;}catch(e){}});
const _mb=pfMaxBudget;pfMaxBudget=function(s,g,id){const v=_mb(s,g,id);return s&&s.moveTest?Math.min(v,30):v;};}
