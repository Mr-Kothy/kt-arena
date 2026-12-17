export default{id:'volkus',name:'Killzone: Volkus',ruleset:'kt3',boardInches:{w:30,h:22},closeQuarters:false,
features:[
{id:'stronghold-a',type:'stronghold',footprintCm:[18,13],heightCm:15,provisional:true,note:'three barrel containers are Blocking and Heavy'},
{id:'stronghold-b',type:'stronghold',footprintCm:[19.5,19.5],heightCm:19,provisional:true},
{id:'large-ruin-1',type:'large-ruin',footprintCm:[16,10.5],heightCm:14.5,provisional:true},
{id:'large-ruin-2',type:'large-ruin',footprintCm:[16,11],heightCm:14.5,provisional:true},
{id:'small-ruin-1',type:'small-ruin',footprintCm:[14,6.5],heightCm:7,provisional:true,note:'conflicting measurements'},
{id:'small-ruin-2',type:'small-ruin',footprintCm:[13.5,9],heightCm:11.5,provisional:true,note:'conflicting measurements'},
{id:'heavy-rubble-1',type:'heavy-rubble',footprintCm:[7,4],heightCm:4,provisional:true,note:'placeholder size'},{id:'heavy-rubble-2',type:'heavy-rubble',footprintCm:[7,4],heightCm:4,provisional:true,note:'placeholder size'},
{id:'light-rubble-1',type:'light-rubble',footprintCm:[5,3],heightCm:2,provisional:true,note:'placeholder size'},{id:'light-rubble-2',type:'light-rubble',footprintCm:[5,3],heightCm:2,provisional:true,note:'placeholder size'},{id:'light-rubble-3',type:'light-rubble',footprintCm:[5,3],heightCm:2,provisional:true,note:'placeholder size'}],
layout:[{id:'stronghold-a',x:9.5,y:6.5,rot:0},{id:'stronghold-b',x:20.5,y:15.5,rot:0},{id:'large-ruin-1',x:20.5,y:5.5,rot:0},{id:'large-ruin-2',x:9.5,y:16.5,rot:0},{id:'small-ruin-1',x:16,y:10,rot:0},{id:'small-ruin-2',x:10.5,y:12.5,rot:0},{id:'heavy-rubble-1',x:12,y:1.8,rot:0},{id:'heavy-rubble-2',x:18,y:20.2,rot:0},{id:'light-rubble-1',x:6.5,y:10.5,rot:0},{id:'light-rubble-2',x:24,y:8.5,rot:0},{id:'light-rubble-3',x:15,y:15.5,rot:0}],
objectives:[{id:'obj-c',role:'centre',x:15,y:12.4},{id:'obj-a',role:'A',x:13.7,y:19},{id:'obj-b',role:'B',x:15.8,y:3}],
layoutNote:'Illustrative layout, not the official Volkus map. Edit it in the terrain editor.',
notes:['Kit has 14 pieces (2 buildings, 2 large ruins, 2 small ruins, 8 scatter); rules define 11 features.','Footprints are 2D simplifications: strongholds and ruins are solid blocks without interior levels.']};
