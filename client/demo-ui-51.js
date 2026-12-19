// Walkable buildings (opt-in: add ?walk=1 to the address). Moves and deployments then use the floors of strongholds and large/small ruins
// (engine: createWalkGeo). Navigation still treats the buildings as solid blocks (geo.terrain keeps the plain polygons), so the drag-to-move
// ghost does not route through doors yet.
{
const on=()=>{try{return new URLSearchParams(location.search).get('walk')==='1';}catch(e){return false;}};
const wrap=()=>{if(!on()||typeof WALKENG==='undefined'||typeof VOLKUS_WALK==='undefined')return;
const ex=(S&&S.eq&&S.eq.terrain)||[],t=[...TERRAIN,...ex],g=WALKENG.createWalkGeo(t,{board:BOARD,escape:gameKind==='joint'&&JM===3?{owner:'A'}:undefined},VOLKUS_WALK,LAYOUT);g.terrain=t;geo=g;};
const _rb=rebuild,_sg=syncGeo;
rebuild=function(){_rb();wrap();};
syncGeo=function(){const b=geo;_sg();if(geo!==b)wrap();};
wrap();
window.__ktWalk=on();
}
