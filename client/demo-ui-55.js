// The walk path finder (createWalkNav) gets the ladders of the universal equipment, so the move preview can climb with them.
try{if(typeof WALKENG!=='undefined'&&WALKENG.createWalkNav){const _c=WALKENG.createWalkNav;
WALKENG.createWalkNav=function(walk,places,W,baseMM,heightMM,start,cap,ladders){return _c(walk,places,W,baseMM,heightMM,start,cap,ladders||((typeof S!=='undefined'&&S&&S.eq&&S.eq.markers)||[]).filter(m=>m.type==='ladder'));};}}catch(e){}
