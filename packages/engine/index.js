export{createGame,legalActions,applyAction,ACTIONS,defaultGeo}from'./game.js';export{createRng}from'./rng.js';export{shoot,classify,bestBlock,attackPool,wrMap}from'./dice.js';export{createGeo}from'./geo2d.js';export{buildTerrain,validateLayout,placementPolygon,placementOf,polysOverlap,TERRAIN_RULES}from'./terrain.js';export{KILL_TABLE,killGrade,killRow,MISSION_ACTIONS,CRIT_OP_NAMES,MARKER_R,markerControl,validateObjectives}from'./mission.js';export{NPO_CARDS,composeNpos,buildNpo,placeNpos,pickSpot,gridIn,jointCheck}from'./joint.js';export{npoAction,runNpo,route}from'./npo.js';
export{createPregame,pgAct,pregameToGame,validateRoster,validateEquipment,autoRoster,buildOperatives,optionsOf,groupsOf,maxOf,markerPlan,EQUIP_UNIVERSAL,MAX_EQUIP,START_CP}from'./pregame.js';
export{TEAM_GAMBITS,PLOY_DEFS,gambitCatalog,gambitActions,plSegs,plInMatrix,plWithin,plBenefit,plCheckNodes,plHas}from'./ploys.js';
export{EQ_IMPL,EQ_PIECES,eqCheck,eqPoly,eqHas}from'./equip.js';
export{FF_PLOYS,TEAM_FF,ffAvail,nodalOptions,plCheckAnimate,plOrator}from'./ploys.js';
export{hasBlaze,hasBlazeTok,isDoused,orbTargets,ORB_EXCLUDED}from'./blaze.js';
