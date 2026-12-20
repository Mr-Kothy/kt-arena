// Small fixes found while reading every UI file.
// 1) The custom drop-down list of demo-ui-32 (#csl, z-index 95) was drawn under the terrain annotation editor of demo-ui-77 (z-index 1000), so its selects could not be used.
// 2) Esc in the annotation editor also toggled the game menu (demo-ui-3 listens on document); now it only closes the editor.
// 3) The rules text "Stav v aplikaci" (terrain tab of the rules, demo-ui-24) was years out of date (floors, Barred and 3D visibility exist now).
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
