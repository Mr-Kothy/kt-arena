// Usage: node tools/feedback.mjs <database-url> [id]   — lists feedback from the Firebase Realtime Database (or prints one entry with its saved game state size)
const url=(process.argv[2]||'').replace(/\/+$/,''),id=process.argv[3];
if(!url){console.error('Usage: node tools/feedback.mjs https://xxxx.firebasedatabase.app [id]');process.exit(1);}
const get=async p=>{const r=await fetch(url+'/'+p+'.json');if(!r.ok)throw new Error(p+' '+r.status);return r.json();};
if(id){const e=await get('feedback/'+id);console.log(JSON.stringify(e,null,1));const s=await get('feedbackState/'+id);console.log(s?'game state: '+s.length+' chars (feedbackState/'+id+')':'no game state');}
else{const all=(await get('feedback'))||{};const rows=Object.entries(all).sort((a,b)=>a[1].t-b[1].t);for(const[k,e]of rows)console.log(new Date(e.t).toLocaleString('cs-CZ'),'|',k,'|',e.kind,'| build',e.build,'|',e.user||'-','|',(e.game?'TP'+e.game.tp+' '+e.game.phase:e.mode),'|',e.text.replace(/\s+/g,' ').slice(0,100));console.log(rows.length+' entries');}
