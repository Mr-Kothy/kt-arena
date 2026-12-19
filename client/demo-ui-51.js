// Orientation fix: large ruin C was shown about 3 degrees off (wall angle measured from the OBJ is -0.5, the old default was 2.5).
try{if(MAP&&MAP.C&&MAP.C.y===2.5){MAP.C.y=-0.5;saveMap();omCache.clear();dirty=true;}}catch(e){}
// Walkable buildings (opt-in: add ?walk=1 to the address). Moves and deployments then use the floors of strongholds and large/small ruins
// (engine: createWalkGeo) and the move ghost finds its path over floors and through doors (createWalkNav).
{
const on=()=>{try{return new URLSearchParams(location.search).get('walk')==='1';}catch(e){return false;}};
const wrap=()=>{if(!on()||typeof WALKENG==='undefined'||typeof VOLKUS_WALK==='undefined')return;
const ex=(S&&S.eq&&S.eq.terrain)||[],t=[...TERRAIN,...ex];geo=WALKENG.createWalkGeo(t,{board:BOARD,escape:gameKind==='joint'&&JM===3?{owner:'A'}:undefined},VOLKUS_WALK,LAYOUT);};
const _rb=rebuild,_sg=syncGeo,_pw=pfWorld,_pn=pfNav;
rebuild=function(){_rb();wrap();};
syncGeo=function(){const b=geo;_sg();if(geo!==b)wrap();};
pfWorld=function(S0,g,id,o){const W=_pw(S0,g,id,o);if(g&&g.walk)W.walkId=id;return W;};
pfNav=function(W,cap){if(!W.walkId||!geo.walk||typeof WALKENG==='undefined')return _pn(W,cap);const a=S.operatives[W.walkId];
return WALKENG.createWalkNav(geo.walk,geo.places,W,a.baseMm,a.heightMm||0,geo.startFloor(a),cap===undefined?14:cap);};
wrap();
window.__ktWalk=on();
}
