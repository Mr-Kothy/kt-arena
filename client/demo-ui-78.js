// Safety net, loaded last so that it wraps everything else.
// 1) Error boundary: an exception in any render step no longer silently takes the rest of the screen with it (the End activation button, the panels); the message is shown in a red box at the bottom left
//    (click to hide) and in the console. Uncaught errors of event handlers are shown the same way.
// 2) Decision HUD: when the engine does not offer "End activation" (the normal button at the top is hidden), a small box under it says why (reaction, fight, Blaze, free action, Network Counteract, rally,
//    an unfinished move) and offers the actions that are possible. When the engine does offer it but the button is missing, the box carries the button itself.
(() => {
const seen = new Set();
const box = document.createElement('div'); box.id = 'ktErr';
box.style.cssText = 'position:fixed;left:12px;bottom:12px;max-width:62vw;z-index:2000;background:#3a1210;color:#ffd9d5;border:1px solid #ef6b5b;padding:8px 12px;font:12px/1.4 monospace;display:none;white-space:pre-wrap;cursor:pointer';
box.onclick = () => { box.style.display = 'none'; }; document.body.appendChild(box);
function report(tag, e) { const m = tag + ': ' + ((e && e.message) || e); try { console.error(tag, e); } catch (x) {} if (seen.has(m)) return; seen.add(m);
 box.textContent = m + (e && e.stack ? '\n' + String(e.stack).split('\n').slice(1, 4).join('\n') : '') + '\n' + T2('(klikni pro skrytí)', '(click to hide)'); box.style.display = 'block'; }
window.__ktReport = report;
addEventListener('error', ev => report('error', ev.error || ev.message));
addEventListener('unhandledrejection', ev => report('promise', ev.reason));
const hb = document.createElement('div'); hb.id = 'ktHud';
hb.style.cssText = 'position:fixed;top:122px;left:50%;transform:translateX(-50%);z-index:36;display:none;background:rgba(12,13,15,.94);border:1px solid #f47d44;border-top:3px solid #f47d44;padding:8px 12px;max-width:min(560px,92vw);text-align:center;font:13px sans-serif;color:#ddd';
document.body.appendChild(hb);
const Bt = (t, f, pri) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'width:auto;margin:3px;padding:6px 12px;font-size:14px'; if (pri) b.className = 'pri'; b.onclick = f; return b; };
const LAB = {
 blazeChoice: a => a.choice === 'apl' ? T2('Blaze: −1 APL a zhasnout', 'Blaze: −1 APL, put it out') : T2('Blaze: hodit (3+ zhasne)', 'Blaze: roll (3+ puts it out)'),
 freeSkip: () => T2('Přeskočit volnou akci', 'Skip the free action'), passReaction: () => T2('Nereagovat', 'No reaction'), rallyEnd: () => T2('Ukončit Rally', 'End Rally'), netSkip: () => T2('Přeskočit Network Counteract', 'Skip Network Counteract') };
function reason() {
 if (S.react) return T2('Čeká se na reakci hráče ' + (S.react.player || '?') + ' (rozhodnutí je v panelu).', 'Waiting for the reaction of player ' + (S.react.player || '?') + ' (see the panel).');
 if (S.fight) return T2('Probíhá souboj.', 'A fight is in progress.');
 if (S.blazePend) return T2('Operativec hoří (Blaze): nejdřív se musí rozhodnout.', 'The operative is burning (Blaze): a choice is needed first.');
 if (S.free) return T2('Čeká se na volnou akci spojence (Canoptek Control / Network Override).', 'A free action of an ally is pending (Canoptek Control / Network Override).');
 if (S.netChoose) return T2('Network Counteract: vyber Servitora, nebo ho přeskoč.', 'Network Counteract: pick a Servitor or skip.');
 if (S.rally) return T2('Probíhá Rally.', 'A Rally is in progress.');
 if (pend) return T2('Rozpracovaný pohyb: potvrď ho, nebo zruš.', 'A move is half-way: confirm or cancel it.');
 return '';
}
function hud() {
 const on = mode === 'game' && !PG && S && S.operatives && S.phase === 'firefight' && S.current && S.operatives[S.current];
 const main = document.getElementById('endAct');
 if (!on || (main && main.style.display === 'block')) { hb.style.display = 'none'; return; }
 let L; try { L = legalActions(S, geo); } catch (e) { report('legalActions', e); hb.style.display = 'none'; return; }
 const end = L.find(a => a.type === 'endActivation'), why = reason(); hb.innerHTML = '';
 if (why) { const d = document.createElement('div'); d.textContent = why; hb.appendChild(d); }
 if (pend) hb.appendChild(Bt(T2('Zrušit rozpracovaný pohyb', 'Cancel the move'), () => { pend = null; path = []; render(); }, true));
 else if (end) hb.appendChild(Bt(T2('Ukončit aktivaci', 'End activation'), () => doApply(end), true));
 for (const a of L) if (LAB[a.type]) hb.appendChild(Bt(LAB[a.type](a), () => doApply(a), !end));
 if (!end && !pend && !why) { const d = document.createElement('div'); d.textContent = T2('Hra teď nenabízí ukončení aktivace.', 'The game does not offer End activation right now.'); hb.appendChild(d); }
 if (!end) { const t = document.createElement('div'); t.style.cssText = 'font-size:11px;color:#8a9;margin-top:4px'; t.textContent = [...new Set(L.map(a => a.type + (a.kind ? ':' + a.kind : '')))].slice(0, 14).join(', '); hb.appendChild(t); }
 hb.style.display = 'block';
}
const _r = render; render = function () { let r; try { r = _r.apply(this, arguments); } catch (e) { report('render', e); } try { hud(); } catch (e) { report('hud', e); } return r; };
})();
