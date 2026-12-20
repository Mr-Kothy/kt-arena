// UI contract: a list of the functions and page elements that the game must have. A later file may replace a function of an earlier one (the files wrap each other), and when one of them
// is lost by a mistake the button or panel silently disappears. This file checks the list 2 seconds after the start and, when something is missing, shows a red box in the bottom right corner
// (and keeps the list in window.__ktContract). The same list is described in docs/UI-CONTRACT.md: add a new function or element to both.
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
