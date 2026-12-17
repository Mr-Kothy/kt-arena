export const wp=(name,type,atk,hit,n,c,rules='')=>({name,type:type==='m'?'melee':'ranged',atk,hit,dmg:[n,c],wr:rules?rules.split(' ').map(r=>{const[id,x]=r.split(':');return x===undefined?{id}:{id,x:Number(x)};}):[]});
export const op=(id,name,apl,move,save,wounds,baseMm,keywords,weapons,rules=[],actions=[])=>({id,name,apl,move,save,wounds,baseMm,keywords,weapons,rules,actions});
