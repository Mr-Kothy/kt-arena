// Teams 4 and 5 (Vespid Stingwings, XV26 Stealth Battlesuits): rule texts on the cards and the rules that can be done without touching the engine.
// - Vespids: neutron weapons get Piercing 1 when the shooter moved (or flew) in the same activation (the real rule lasts until the end of the turning point). Fly comes from the 'fly' rule (demo-ui-69).
// - Vespids, Communion points (s.comm[player]): each Ready step the old points are removed and the player gains D3, +1 with a living Oversight Drone. A Vespid (not the drone) may shoot only the closest enemy within 8 inches
//   (enemies within control range of another friendly Vespid are always allowed) unless 1 point is spent; the Strain Leader can do that once per activation for free (Communion Helm, 'helm' in o.done).
//   Warrior Instincts: a Warrior that did not spend a point has Accurate 1 on its neutron blaster (the state of the shot is o.shotPay, set just before the action).
// - XV26: Markerlight, ranged weapons get Severe against an enemy that a living Designator or MV75 Marker Drone of the shooter's team can see.
// - Drones of both teams: no mission, equipment or marker actions (and the Oversight Drone has no Shoot), APL 1 lower for marker control.
// - XV26 drones are ignored for the opponent's kill op (no kill, not counted in the starting number of operatives).
{
const T = window.__ui12 && window.__ui12.TIPS;
if (T) Object.assign(T, {
 'neutron-weapons': { cs: 'Neutronové zbraně (se slovem neutron v názvu) mají Piercing 1, pokud se operativec pohnul nebo letěl. Hra to zatím uplatňuje jen pro stejnou aktivaci. Společenství: každé kolo D3 bodů (+1 s zivým Oversight Dronem). Střelba je omezena na nejbližší cíl do 8″ (nepřátelé v dosahu kontroly jiného Vespida jdou vždy), jiný cíl stál 1 bod. Počet bodů je v nápovědě CP nahoře.', en: 'Neutron weapons (with neutron in the name) have Piercing 1 once the operative moved or flew; the game applies it for the same activation only so far. Communion: D3 points each turning point (+1 with a living Oversight Drone). Shooting is limited to the closest enemy within 8″ (enemies in control range of another Vespid are always allowed), any other target costs 1 point. The count is in the CP pop-up at the top.' },
 'communion-helm': { cs: 'Jednou za aktivaci smí Strain Leader zdarma střílet na jiný než nejbližší cíl (bez ztráty bodu Společenství). Hra to udělá sáma. Výběr strategického ploye (0 CP mimo dosah nepřátel) zatím není.', en: 'Once per activation the Strain Leader may shoot a target other than the closest for free (no Communion point lost). The game does it by itself. Choosing the strategy ploy (0 CP outside enemy control range) is not in yet.' },
 'evasive-drone': { cs: 'Dron smí jen Aerial Guidance, Charge, Dash, Fall Back, Fight a Reposition (hra to hlídá, Aerial Guidance zatím není) a pro ovládání markerů má APL o 1 nižší. S Conceal v krytu nejde zvolit za cíl (mimo 2″) a Piercing se proti němu ignoruje: zatím neimplementováno.', en: 'The drone can only Aerial Guidance, Charge, Dash, Fall Back, Fight and Reposition (the game enforces it; Aerial Guidance is not in yet) and counts 1 APL lower for marker control. It cannot be targeted on Conceal in cover (except within 2″) and ignores Piercing: not implemented yet.' },
 'ghost-rig': { cs: 'S Conceal ho soupeř nemůže zvolit za cíl, pokud není do 6″ od střelce. Zatím neimplementováno.', en: 'On Conceal the opponent cannot target it unless it is within 6″ of the shooter. Not implemented yet.' },
 'camouflaged': { cs: 'Proti němu se ignoruje Piercing a všechny krycí hody se berou jako kritické. Zatím neimplementováno.', en: 'Piercing is ignored against it and all cover saves count as critical successes. Not implemented yet.' },
 'warrior-instincts': { cs: 'Když při střelbě neutratíš bod Společenství, má jeho neutronová zbraň Accurate 1.', en: 'When you spend no Communion point on its shot, its neutron blaster has Accurate 1.' },
 'markerlight': { cs: 'Nepřátelé, které tento operativec vidí, jsou označení: ranged zbraně spojeneckých XV26 mají proti nim Severe. Hra to uplatňuje podle viditelnosti. Ambush marker a Focused Markerlight zatím nejsou.', en: 'Enemies this operative can see are marked: ranged weapons of friendly XV26 have Severe against them. The game uses plain visibility; the Ambush marker and Focused Markerlight are not in yet.' },
 'drone': { cs: 'Dron smí jen Charge, Dash, Fall Back, Fight, Reposition, Shoot a Photon Grenade Launcher (hra to hlídá, granatát zatím není). Pro ovládání markerů má APL o 1 nižší a ignoruje se pro soupeřův kill op.', en: 'The drone can only Charge, Dash, Fall Back, Fight, Reposition, Shoot and Photon Grenade Launcher (the game enforces it; the grenade launcher is not in yet). It counts 1 APL lower for marker control and is ignored for the opponent\'s kill op.' }
});
const XVD = new Set(['marker-drone', 'gun-drone']);
const VESP = 'vespids-stingwing';
const teamOf = (s, o) => (s.teams || {})[o.owner];
const isXvDrone = (s, o) => teamOf(s, o) === 'xv26-stealth-battlesuits' && XVD.has(o.typeId);
const isVespDrone = (s, o) => teamOf(s, o) === VESP && o.typeId === 'oversight-drone';
const isDrone = (s, o) => isXvDrone(s, o) || isVespDrone(s, o);
const isVespShooter = (s, o) => teamOf(s, o) === VESP && o.typeId !== 'oversight-drone';
const rad = o => o.baseMm / 2 / 25.4;
const gapo = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y) - rad(a) - rad(b);
const vis = (g, a, b) => { try { return g.visible(a, b) || g.visible(b, a); } catch (e) { return true; } };
const live = (s, o) => !o.removed && o.placed !== false;
const NO = new Set(['secure', 'loot', 'transmit', 'sabotage', 'ammoResupply', 'stunGrenade', 'smokeGrenade', 'sanctificationOrb', 'pickUpMarker', 'placeMarker']);
const MOVED = /reposition|dash|fall|charge|fly|repo/i;
function vespAllowed(s, o, g) {
 const all = Object.values(s.operatives).filter(x => live(s, x)), foes = all.filter(x => x.owner !== o.owner), friends = all.filter(x => x.owner === o.owner && x.id !== o.id && teamOf(s, x) === VESP);
 const engaged = new Set(), cand = [];
 for (const e of foes) { if (friends.some(f => gapo(f, e) <= 1 && vis(g, f, e))) engaged.add(e.id); else if (gapo(o, e) <= 8) cand.push(e); }
 let min = Infinity; for (const e of cand) min = Math.min(min, gapo(o, e));
 const ok = new Set(engaged); for (const e of cand) if (gapo(o, e) <= min + 1e-6) ok.add(e.id);
 return ok;
}
const canPay = (s, o) => ((s.comm || {})[o.owner] || 0) > 0 || (o.typeId === 'strain-leader' && !(o.done || []).includes('helm'));
const _fx = plShootFx;
plShootFx = function (s, att, tgt, w) {
 const r = _fx(s, att, tgt, w);
 try {
  const tm = (s.teams || {})[att.owner];
  if (tm === VESP && w && /^neutron/i.test(w.name || '') && (att.done || []).some(d => MOVED.test(String(d))) && !r.wr.some(x => x.id === 'piercing')) r.wr.push({ id: 'piercing', x: 1 });
  if (tm === VESP && att.typeId === 'warrior' && att.shotPay === false && w && /^neutron blaster/i.test(w.name || '') && !r.wr.some(x => x.id === 'accurate')) r.wr.push({ id: 'accurate', x: 1 });
  if (tm === 'xv26-stealth-battlesuits' && w && w.type === 'ranged' && !r.wr.some(x => x.id === 'severe')) {
   const g = (typeof GEO !== 'undefined' && GEO) || defaultGeo;
   if (Object.values(s.operatives).some(m => m.owner === att.owner && !m.removed && m.placed !== false && (m.typeId === 'designator' || m.typeId === 'marker-drone') && (g.visible(m, tgt) || g.visible(tgt, m)))) r.wr.push({ id: 'severe' });
  }
 } catch (e) {}
 return r;
};
const _la = legalActions;
legalActions = function (s, geo) {
 const base = _la(s, geo);
 try {
  const g = geo || (typeof GEO !== 'undefined' && GEO) || defaultGeo, cache = {};
  return base.filter(a => {
   const o = a && a.operativeId && s.operatives && s.operatives[a.operativeId];
   if (!o) return true;
   if (a.type !== 'performAction' && a.type !== 'counteract') return true;
   if (isDrone(s, o)) { if (NO.has(a.kind)) return false; if (a.kind === 'shoot' && isVespDrone(s, o)) return false; }
   if (a.kind === 'shoot' && isVespShooter(s, o) && !canPay(s, o)) { const ok = cache[o.id] || (cache[o.id] = vespAllowed(s, o, g)); if (!ok.has(a.target)) return false; }
   return true;
  });
 } catch (e) { return base; }
};
const _aa = applyAction;
applyAction = function (state, action, geo) {
 let ctx = null, st = state;
 try {
  if (action && (action.type === 'performAction' || action.type === 'counteract') && action.kind === 'shoot') {
   const o = state.operatives[action.operativeId];
   if (o && isVespShooter(state, o)) {
    const g = geo || (typeof GEO !== 'undefined' && GEO) || defaultGeo, pay = !vespAllowed(state, o, g).has(action.target);
    ctx = { pay, helm: pay && o.typeId === 'strain-leader' && !(o.done || []).includes('helm') && !(((state.comm || {})[o.owner] || 0) > 0 && false), p: o.owner, id: o.id };
    st = structuredClone(state); st.operatives[o.id].shotPay = pay;
   }
  }
 } catch (e) { ctx = null; st = state; }
 const r = _aa(st, action, geo);
 if (ctx && ctx.pay) {
  const s = r.state;
  if (ctx.helm) s.operatives[ctx.id].done.push('helm'); else { s.comm = s.comm || {}; s.comm[ctx.p] = Math.max(0, (s.comm[ctx.p] || 0) - 1); }
  r.events.push({ t: 'comm', player: ctx.p, left: (s.comm || {})[ctx.p] || 0, free: !!ctx.helm });
 }
 return r;
};
const _bt = beginTp;
beginTp = function (s, ev) {
 _bt(s, ev);
 try {
  s.comm = {};
  for (const p of s.order) if ((s.teams || {})[p] === VESP) {
   const rng = createRng(s.rng), d3 = Math.ceil(rng.d6() / 2); s.rng = rng.state;
   const drone = Object.values(s.operatives).some(o => o.owner === p && o.typeId === 'oversight-drone' && !o.removed && o.placed !== false);
   s.comm[p] = d3 + (drone ? 1 : 0); ev.push({ t: 'comm', player: p, gain: s.comm[p] });
  }
 } catch (e) {}
};
const _fmt = fmt;
fmt = function (e) {
 if (e && e.t === 'comm') return e.gain !== undefined ? 'Hráč ' + e.player + ' získal ' + e.gain + ' bodů Společenství' : 'Hráč ' + e.player + ' ' + (e.free ? 'využil Communion Helm (zdarma)' : 'utratil bod Společenství') + ', zbývá ' + e.left;
 return _fmt(e);
};
const _ch = chips;
chips = function () {
 _ch();
 try {
  const c = el('chips'), pop = c && c.querySelector('.cppop');
  if (!pop || !S || !S.comm) return;
  const ps = Object.keys(S.comm); if (!ps.length) return;
  const rw = E('div', 'cprow'); rw.appendChild(E('div', 'cplab', 'Communion'));
  const v = E('div', 'cpval');
  ps.forEach((p, i) => { if (i) v.appendChild(E('i', '', ':')); const b = E('b', '', String(S.comm[p])); b.style.color = (OWN[p] || {}).c || '#fff'; v.appendChild(b); });
  rw.appendChild(v); pop.appendChild(rw);
 } catch (e) {}
};
const _mc = markerControl;
markerControl = function (s, geo, mk) {
 const low = [];
 try { for (const o of Object.values(s.operatives)) if (!o.removed && isDrone(s, o)) { o.apl -= 1; low.push(o); } } catch (e) {}
 try { return _mc(s, geo, mk); } finally { for (const o of low) o.apl += 1; }
};
const _im = initMission;
initMission = function (s, a) {
 _im(s, a);
 try { for (const p of s.order) s.mission.startOps[p] = Object.values(s.operatives).filter(q => q.owner === p && !isXvDrone(s, q)).length; } catch (e) {}
};
const _oi = onIncapacitated;
onIncapacitated = function (s, ev, o) { if (isXvDrone(s, o)) return; return _oi(s, ev, o); };
}
