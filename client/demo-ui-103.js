// BUILD 161: EQUIPMENT DRAWN WITH THE MODELS FROM THE MODEL EDITOR. The assignments of the Equip set (client/operative-defaults.json, lib: eq-ammo, eq-mine, eq-comms, eq-razor-wire, eq-light-barricade, eq-heavy-barricade, eq-portable-barricade; the user's own ones are in localStorage kt-arena-oplib-v1) were only used by the editor.
// In the game demo-ui-7 / demo-ui-11 drew boxes (prisms) for every piece of equipment. This file wraps drawEqModels: for each marker (ammo, mine, comms) and each placed terrain piece (light and heavy barricade, portable barricade, razor wire) that has a model in the Equip library, the old drawing is switched off for it for the duration of the call
// (marker.gone = true, terrain.eq = false, restored right after, the same trick as demo-ui-66 uses for the ladders) and the model is drawn instead: size from its calibration (hMm of opCal), orientation from the calibration (y, p, q), turning by the rotation of the marker or by the long side of the barricade.
// The library models/models-team-equip.js is loaded on the first call. An untextured model (the Equip set has 10 of them without textures) is drawn flat, light grey; a textured one flat until its texture is loaded. Anything without an assigned model is still drawn as before.
// Not done here: the ladder (drawn by demo-ui-94 with its own model), smoke clouds and the grenade tokens (there is no board token for them).
(()=>{
if(typeof drawEqModels!=='function'||typeof libLoad!=='function'||typeof opLibFor!=='function'||typeof opCal!=='function')return;
const MK={ammo:'eq-ammo',mine:'eq-mine',comms:'eq-comms'};
const TR={'light-barricade':'eq-light-barricade','heavy-barricade':'eq-heavy-barricade','razor-wire':'eq-razor-wire','portable-barricade':'eq-portable-barricade'};
const modelOf=id=>{const L=libLoad('equip');if(!L||L.state!=='ready')return null;return opLibFor(id,0);};
function drawEqModel(id,x,y,rotDeg,B){const m0=modelOf(id);if(!m0)return false;
 const cal=opCal(id,0),m=oriented(m0,cal),k=((cal.hMm||25)/25.4)/m.ext[1],a=(rotDeg||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),ox=(cal.ox||0)/25.4,oz=(cal.oz||0)/25.4,vs=new Array(m.v.length/3);
 for(let i=0,j=0;i<m.v.length;i+=3,j++){const dx=m.v[i]*k+ox,dy=m.v[i+2]*k+oz;vs[j]=[x+dx*ca-dy*sa,y+dx*sa+dy*ca,m.v[i+1]*k+0.03];}
 if(m.txh&&m.txh.mips){drawTexMesh(m,vs,B,1);return true;}
 if(m.texUrl)texStart(m);
 const col=[172,170,162];for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],col,B);return true;}
const mid=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);
function polyRot(p,id){const e0=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),e1=Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),m=modelOf(id),longX=!m||m.ext[0]>=m.ext[2],useLong=longX;
 const a=e0>=e1===useLong?[p[0],p[1]]:[p[1],p[2]];return Math.atan2(a[1][1]-a[0][1],a[1][0]-a[0][0])*180/Math.PI;}
const _d=drawEqModels;drawEqModels=function(B){const hm=[],ht=[];
 try{if(typeof S!=='undefined'&&S&&S.eq){libLoad('equip');
  for(const m of S.eq.markers){if(m.gone||m.inside)continue;const id=MK[m.type];if(id&&modelOf(id)){m.gone=true;hm.push(m);}}
  for(const t of S.eq.terrain){if(!t.eq)continue;const id=TR[t.featureType];if(id&&modelOf(id)){t.eq=false;ht.push(t);}}}}catch(e){}
 try{_d(B);}finally{for(const m of hm)delete m.gone;for(const t of ht)t.eq=true;}
 try{for(const m of hm)drawEqModel(MK[m.type],m.x,m.y,m.rot||0,B);
  for(const t of ht){const id=TR[t.featureType],c=mid(t.poly);drawEqModel(id,c[0],c[1],polyRot(t.poly,id),B);}}catch(e){}};
})();
