// LAST FILE (merged from the old demo-ui-78, 79 and 81). It must stay the file with the highest number: it wraps `render` last, so that the safety net sees everything before it.
// Part 1: error boundary and decision box (why End activation is not offered). Part 2: small fixes (drop-down lists above the annotation editor, Esc, rules text about the terrain). Part 3: the UI contract check
// (the list of functions and page elements that must exist, see docs/UI-CONTRACT.md).

// ---- part 1: safety net (old 78) ----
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
 freeSkip: () => T2('Přeskočit volnú akci', 'Skip the free action'), passReaction: () => T2('Nereagovat', 'No reaction'), rallyEnd: () => T2('Ukončit Rally', 'End Rally'), netSkip: () => T2('Přeskočit Network Counteract', 'Skip Network Counteract') };
function reason() {
 if (S.react) return T2('Čeká se na reakci hráče ' + (S.react.player || '?') + ' (rozhodnutí je v panelu).', 'Waiting for the reaction of player ' + (S.react.player || '?') + ' (see the panel).');
 if (S.fight) return T2('Probíhá souboj.', 'A fight is in progress.');
 if (S.blazePend) return T2('Operativec hoří (Blaze): nejdřív se musí rozhodnout.', 'The operative is burning (Blaze): a choice is needed first.');
 if (S.free) return T2('Čeká se na volnou akci spojence (Canoptek Control / Network Override).', 'A free action of an ally is pending (Canoptek Control / Network Override).');
 if (S.netChoose) return T2('Network Counteract: vyber Servitora, nebo ho přeskočí.', 'Network Counteract: pick a Servitor or skip.');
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

// ---- part 2: small fixes (old 79) ----
// 1) The custom drop-down list of demo-ui-32 (#csl, z-index 95) was drawn under the terrain annotation editor of demo-ui-77 (z-index 1000), so its selects could not be used.
// 2) Esc in the annotation editor also toggled the game menu (demo-ui-3 listens on document); now it only closes the editor.
// 3) The rules text "Stav v aplikaci" (terrain tab of the rules, demo-ui-24) was out of date (floors, Barred and 3D visibility exist now).
{
const st = document.createElement('style'); st.textContent = '#csl{z-index:1100!important}'; document.head.appendChild(st);
const annOpen = () => [...document.body.children].find(el => el.style && el.style.position === 'fixed' && el.style.zIndex === '1000' && el.style.display !== 'none') || null;
addEventListener('keydown', e => { if (e.key !== 'Escape') return; const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return; const o = annOpen(); if (!o) return; o.style.display = 'none'; e.stopPropagation(); e.preventDefault(); }, true);
const A = window.__ui24;
if (A && A.TABS) {
 const t = A.TABS.find(x => x[0] === 'volkus');
 if (t) { const orig = t[2];
  t[2] = () => orig().map(s => s[0] === 'Stav v aplikaci' ? ['Stav v aplikaci', [
   'Hotovo: Reposition, Dash, Fall Back a Charge; Control range, Cover, Obscured, Counteract, ploys a vybavení.',
   'Hotovo u terénu: chození po patrech strongholdů a ruin (lezení s cenou podle výšky, seskoky, dveře za +1″, žebříky z vybavení), překonávání nízkých zdí do 3″, Ceiling pro podstavy do 50 mm, 3D viditelnost z očí modelu skrz zdi a okna a Barred okna u obou velkých ruin.',
   'Chybí nebo není ověřeno: Jumping, bonus Accurate při střelbě z Vantage, Blocking, omezení nejvyššího patra Strongholdu B a rozšíření Compound Siege.'
  ]] : s); }
}
}

// ---- part 3: UI contract (old 81) ----
// A later file may replace a function of an earlier one (the files wrap each other), and when one of them is lost by a mistake the button or panel silently disappears. This check runs 2 seconds after the start
// and, when something is missing, shows a red box in the bottom right corner (and keeps the result in window.__ktContract; __ktCheck() runs it again). The list is described in docs/UI-CONTRACT.md: add to both.
{
const FN = ['render', 'renderMain', 'doApply', 'legalActions', 'applyAction', 'chips', 'renderCards', 'cardEl', 'unitCard', 'gambitPanel', 'reactPanel', 'ployButtons', 'paint', 'face', 'proj', 'fmt', 'lbl', 'btn', 'toast', 'showSec', 'createGame', 'markerControl', 'plShootFx', 'drawMove', 'drawZones', 'drawEqLabels'];
const IDS = ['panel', 'chips', 'cardL', 'cardR', 'wPanel', 'wLog', 'log', 'ployDr', 'ployTab', 'logTab', 'panTab', 'kbuild', 'fbbtn', 'menu', 'mnav', 'mright', 'toast', 'gloss'];
const kinds = x => { try { return typeof eval(x); } catch (e) { return 'missing'; } };
function check() {
 const missing = [];
 for (const f of FN) if (kinds(f) !== 'function') missing.push('function ' + f);
 for (const i of IDS) if (!document.getElementById(i)) missing.push('#' + i);
 window.__ktContract = { checked: FN.length + IDS.length, missing };
 if (!missing.length) return;
 try { console.error('UI contract: missing', missing); } catch (e) {}
 const b = document.createElement('div');
 b.id = 'ktContract';
 b.style.cssText = 'position:fixed;right:10px;bottom:34px;z-index:2000;max-width:46vw;background:#5a1414;color:#fff;border:1px solid #ff8a8a;padding:8px 10px;font:12px/1.4 monospace;white-space:pre-wrap';
 b.textContent = 'UI contract: missing\n' + missing.join('\n');
 b.onclick = () => b.remove();
 document.body.appendChild(b);
}
setTimeout(() => { try { check(); } catch (e) { console.error('contract', e); } }, 2000);
window.__ktCheck = check;
}
