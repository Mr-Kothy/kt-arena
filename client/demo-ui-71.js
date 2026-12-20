// operative-defaults.json is the master copy of the model settings. When its version is newer than the one this browser has applied, its calibrations and model assignments
// replace the local ones once (a broken local setting cannot survive); edits made later in the editor stay until the next version.
{
const VK='kt-arena-opdef-ver';
try{const v=OPDEF&&+OPDEF.ver||0;let have=0;try{have=+localStorage.getItem(VK)||0;}catch(e){}
 if(v>have){for(const k in(OPDEF.cal||{}))OPCAL[k]=JSON.parse(JSON.stringify(OPDEF.cal[k]));for(const k in(OPDEF.lib||{}))OPLIB[k]=OPDEF.lib[k].slice();
  saveOpCal();saveOpLib();try{localStorage.setItem(VK,String(v));}catch(e){}try{omCache.clear();}catch(e){}dirty=true;}}catch(e){console.error('opdef',e);}
}
