// MENU TEXTS FOR THE CATEGORY MAPS (build 119). The terrain editor is now called "Map editor" and is in its own category "Maps" of the menu (it is about the game maps), no longer under Settings > Tools.
// The elements are in shell.html (mnavmaps, mapsH, mapsD, meditT, meditS, button medit); their texts are set here with T2 (no loca keys) and set again when the language changes.
(() => {
const q = id => document.getElementById(id);
function fix() { const set = (id, t) => { const e = q(id); if (e) e.textContent = t; };
 set('mnavmaps', T2('Mapy', 'Maps')); set('mapsH', T2('Mapy', 'Maps'));
 set('mapsD', T2('Rozmístění terénu a objektivů na herní mapě: uprav mapu, ulož vlastní rozložení a zahraj ho.', 'Laying out terrain and objectives on a game map: edit the map, keep your own layout and play it.'));
 set('meditT', T2('Editor map', 'Map editor')); set('meditS', T2('terén · objektivy · vlastní rozložení', 'terrain · objectives · own layout')); }
fix(); const l = q('lsel'); if (l) l.addEventListener('change', () => setTimeout(fix, 0));
})();
