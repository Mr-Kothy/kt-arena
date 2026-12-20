// Teams 4 and 5 (Vespid Stingwings, XV26 Stealth Battlesuits): rule texts on the cards and the first rules that can be done without touching the engine.
// - Vespids: neutron weapons get Piercing 1 when the shooter moved (or flew) in the same activation (the real rule lasts until the end of the turning point).
// - XV26: Markerlight, ranged weapons get Severe against an enemy that a living Designator or MV75 Marker Drone of the shooter's team can see.
{
const T = window.__ui12 && window.__ui12.TIPS;
if (T) Object.assign(T, {
 'neutron-weapons': { cs: 'Neutronové zbraně (se slovem neutron v názvu) mají Piercing 1, pokud se operativec pohnul nebo letěl. Hra to zatím uplatňuje jen pro stejnou aktivaci. Společenství (Communion) a omezení na nejbližší cíl zatím nejsou.', en: 'Neutron weapons (with neutron in the name) have Piercing 1 once the operative moved or flew. The game applies it for the same activation only so far. Communion points and the closest-target limit are not in yet.' },
 'communion-helm': { cs: 'Jednou za aktivaci smíš zdarma utratit 1 bod Společenství. Při výběru operativců zvolíš jeden strategický ploy týmu, který pak mimo dosah nepřátel stál 0 CP. Zatím neimplementováno.', en: 'Once per activation you may spend 1 Communion point for free. When picking operatives you also pick one team strategy ploy that costs 0 CP while the leader is outside enemy control range. Not implemented yet.' },
 'evasive-drone': { cs: 'Dron smí jen Aerial Guidance, Charge, Dash, Fall Back, Fight a Reposition. Pro ovládání markerů má APL o 1 nižší, s Conceal v krytu nejde zvolit za cíl (mimo 2″) a Piercing se proti němu ignoruje. Zatím neimplementováno.', en: 'The drone can only Aerial Guidance, Charge, Dash, Fall Back, Fight and Reposition. It counts 1 APL lower for marker control, cannot be targeted on Conceal in cover (except within 2″) and ignores Piercing. Not implemented yet.' },
 'ghost-rig': { cs: 'S Conceal ho soupeř nemůže zvolit za cíl, pokud není do 6″ od střelce. Zatím neimplementováno.', en: 'On Conceal the opponent cannot target it unless it is within 6″ of the shooter. Not implemented yet.' },
 'camouflaged': { cs: 'Proti němu se ignoruje Piercing a všechny krycí hody se berou jako kritické. Zatím neimplementováno.', en: 'Piercing is ignored against it and all cover saves count as critical successes. Not implemented yet.' },
 'warrior-instincts': { cs: 'Když při střelbě nepoužiješ body Společenství, má jeho neutronová zbraň Accurate 1. Zatím neimplementováno.', en: 'When you spend no Communion points on its shot, its neutron blaster has Accurate 1. Not implemented yet.' },
 'markerlight': { cs: 'Nepřátelé, které tento operativec vidí, jsou označení: ranged zbraně spojeneckých XV26 mají proti nim Severe. Hra to uplatňuje podle viditelnosti. Ambush marker a Focused Markerlight zatím nejsou.', en: 'Enemies this operative can see are marked: ranged weapons of friendly XV26 have Severe against them. The game uses plain visibility; the Ambush marker and Focused Markerlight are not in yet.' },
 'drone': { cs: 'Dron smí jen Charge, Dash, Fall Back, Fight, Reposition, Shoot a Photon Grenade Launcher. Pro ovládání markerů má APL o 1 nižší a ignoruje se pro soupeřův kill op. Zatím neimplementováno.', en: 'The drone can only Charge, Dash, Fall Back, Fight, Reposition, Shoot and Photon Grenade Launcher. It counts 1 APL lower for marker control and is ignored for the opponent\'s kill op. Not implemented yet.' }
});
const MOVED = /reposition|dash|fall|charge|fly|repo/i;
const _fx = plShootFx;
plShootFx = function (s, att, tgt, w) {
 const r = _fx(s, att, tgt, w);
 try {
  const tm = (s.teams || {})[att.owner];
  if (tm === 'vespids-stingwing' && w && /^neutron/i.test(w.name || '') && (att.done || []).some(d => MOVED.test(String(d))) && !r.wr.some(x => x.id === 'piercing')) r.wr.push({ id: 'piercing', x: 1 });
  if (tm === 'xv26-stealth-battlesuits' && w && w.type === 'ranged' && !r.wr.some(x => x.id === 'severe')) {
   const g = (typeof GEO !== 'undefined' && GEO) || defaultGeo;
   if (Object.values(s.operatives).some(m => m.owner === att.owner && !m.removed && m.placed !== false && (m.typeId === 'designator' || m.typeId === 'marker-drone') && (g.visible(m, tgt) || g.visible(tgt, m)))) r.wr.push({ id: 'severe' });
  }
 } catch (e) {}
 return r;
};
}
