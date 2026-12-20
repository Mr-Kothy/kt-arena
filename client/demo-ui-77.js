// Terrain piece annotation editor (button "Dily" in the terrain editor). A top-down plan of one piece (stronghold, large / small ruin) with its walkable floors per level, doors,
// the model cut at a chosen height (walls, windows) and the existing Barred windows already drawn. You paint corrections and additions: floors (edges of the model), doors, windows (open / barred / solid with a
// height range), ladder spots (a segment on an edge from one level to another) and, since build 109, LADDER TOPS: the layer "Ladder top" paints (same brush / rectangle / line tools as floors) the places of a floor where the top of a ladder may rest.
// Everything is kept in this browser and exported as volkus-notes.json (cells in the grid of volkus-walk.js, cm in the frame of the piece).
// Build 109: the right half of the plan is a live 3D view of the piece with the game's own textured rendering: the game picture is painted with the camera aimed at the piece (the editor covers the game, so nothing is seen there)
// and copied into the preview; the painted ladder-top cells (and the brush under the mouse) are projected into it and only drawn where they are not hidden by the model. Drag = turn, wheel = zoom. The camera of the game is put back when the editor closes.
// Where a ladder stands is NOT painted: it is upright against the terrain, so the game derives it from the painted top (outward normal of the nearest outer edge of the piece).
// Build 110: (a) the cut slider starts exactly at the height of the picked floor (the button says 7.5 cm, the slider 75 mm; before there was an extra 15 mm); the plan itself is cut 2.5 mm above the stated height
// so the slab of the floor is not what is shown. (b) The placement of the piece for the 3D preview is built here (layout entry + footprint, the same piece frame as walkgeo.js) instead of calling the engine function walkPlacements,
// which was not reachable from the client and made the preview say that the piece is not in the layout.
// Build 111: in the 3D preview the layers Ladder and Window show the cursor too: the point under the mouse (at the height of the floor / the window), the segment being drawn and the ladder edges already drawn on that floor.
(() => {
const WK = typeof VOLKUS_WALK !== 'undefined' ? VOLKUS_WALK : null, VS = typeof VOLKUS_VIS !== 'undefined' ? VOLKUS_VIS : null;
if (!WK) return;
const LSK = 'kt-arena-terrain-notes-v1', CELL = WK.cellCm || 0.2032, IN = 2.54, MMIN = 25.4, LAD_MAX_CM = 3.5 * 2.54;
const BARRED = { 'large-ruin-1': [{ x: [3.9, 9.9], z: [9.2, 10.5], y: [23, 76] }, { x: [14.7, 15.6], z: [3.3, 8.5], y: [50, 86] }], 'large-ruin-2': [{ x: [8.2, 9.5], z: [9.2, 13.0], y: [46, 86] }, { x: [0.3, 6.7], z: [12.9, 13.6], y: [44, 85] }] };
let N = { version: 1, pieces: {} }; try { N = JSON.parse(localStorage.getItem(LSK)) || N; } catch (e) {}
if (!N.pieces) N.pieces = {};
const PE = id => { const p = N.pieces[id] || (N.pieces[id] = {}); p.floor = p.floor || {}; p.door = p.door || {}; p.windows = p.windows || []; p.ladders = p.ladders || []; p.ladderTop = p.ladderTop || {}; return p; };
const save = () => { try { localStorage.setItem(LSK, JSON.stringify(N)); } catch (e) {} };
const d64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
function unrle(s, total) { const src = d64(s), out = new Uint8Array(total); let i = 0, o = 0; while (i < src.length) { const v = src[i++]; if (v) { out[o++] = v; continue; } let n = 0, sh = 0, b; do { b = src[i++]; n += (b & 127) * 2 ** sh; sh += 7; } while (b & 128); o += n; } return out; }
const cache = {};
function info(id) { if (cache[id]) return cache[id]; const p = WK.pieces[id], I = { p, base: p.levels.map(L => d64(L.cells)), door: p.levels.map(L => L.door ? d64(L.door) : null), ob: p.ob ? d64(p.ob) : null, vis: null };
 const v = VS && VS.pieces && VS.pieces[id]; if (v && v.solid) I.vis = { nx: v.nx, ny: v.ny, nz: v.nz, solid: unrle(v.solid, Math.ceil(v.nx * v.ny * v.nz / 8)), cell: VS.cellIn || 0.08 }; return cache[id] = I; }
const ids = Object.keys(WK.pieces);
let pid = ids.find(i => WK.pieces[i].levels.length > 1) || ids[0], lv = 0, layer = 'floor', tool = 'brush', erase = false, bs = 3, sliceOn = true, sliceMm = 30, showOther = true, wType = 'open', wY0 = 20, wY1 = 80, ladTo = 1, selWin = -1, V = { s: 6, ox: 20, oy: 20 }, need = true, drag = null, hover = null, space = false, undo = [];
const isP = () => layer === 'floor' || layer === 'door' || layer === 'ladderTop';
const h = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
const Bt = (txt, fn, on) => { const b = h('button', 'width:auto;padding:5px 9px;margin:2px;font-size:13px', txt); b.onclick = fn; if (on) b.className = 'pri'; return b; };
const ov = h('div', 'position:fixed;inset:0;z-index:1000;background:#0d0e10;display:none;flex-direction:column;color:#ddd;font-family:sans-serif'), top = h('div', 'display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid #333'), mid = h('div', 'flex:1;display:flex;min-height:0'), left = h('div', 'width:250px;overflow:auto;padding:8px;border-right:1px solid #333;font-size:13px'), cvw = h('div', 'flex:1;display:flex;min-width:0'), planW = h('div', 'flex:1;position:relative;min-width:0'), cv = h('canvas', 'position:absolute;inset:0;width:100%;height:100%;touch-action:none'), right = h('div', 'width:290px;overflow:auto;padding:8px;border-left:1px solid #333;font-size:13px'), stat = h('div', 'font-size:12px;color:#9aa;margin-left:auto');
const pw = h('div', 'flex:0 0 46%;position:relative;min-width:0;border-left:1px solid #333;background:#111'), pcv = h('canvas', 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab'), pctx = pcv.getContext('2d');
planW.appendChild(cv); pw.appendChild(pcv); cvw.append(planW, pw); mid.append(left, cvw, right); ov.append(top, mid); document.body.appendChild(ov);
const ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
// persistent slice controls
const slCb = h('input'); slCb.type = 'checkbox'; slCb.checked = true; const slR = h('input'); slR.type = 'range'; slR.min = 0; slR.max = 200; slR.step = 1; slR.value = sliceMm; slR.style.width = '100%'; const slL = h('div', '');
const otCb = h('input'); otCb.type = 'checkbox'; otCb.checked = true; const bsR = h('input'); bsR.type = 'range'; bsR.min = 1; bsR.max = 15; bsR.value = bs; bsR.style.width = '100%'; const bsL = h('span', '');
let showPrev = true; const pvCb = h('input'); pvCb.type = 'checkbox'; pvCb.checked = true; pvCb.onchange = () => { showPrev = pvCb.checked; pw.style.display = showPrev ? '' : 'none'; fit(); pneed = true; };
slCb.onchange = () => { sliceOn = slCb.checked; need = true; }; slR.oninput = () => { sliceMm = +slR.value; slLab(); need = true; }; otCb.onchange = () => { showOther = otCb.checked; need = true; }; bsR.oninput = () => { bs = +bsR.value; bsL.textContent = bs + ' ' + T2('bunk', 'cells') + ' (' + (bs * 2.03).toFixed(1) + ' mm)'; };
const slLab = () => { slL.textContent = T2('Řez modelu ve výšce: ', 'Model cut at height: ') + sliceMm + ' mm (' + (sliceMm / MMIN).toFixed(2) + '″)'; };
const lvName = k => { const L = WK.pieces[pid].levels[k]; return (L.yCm < 1.5 ? T2('Země', 'Ground') : T2('Patro ', 'Floor ') + k) + ' · ' + L.yCm.toFixed(1) + ' cm'; };
function fit() { const p = WK.pieces[pid], w = cv.clientWidth || 800, hh = cv.clientHeight || 600; V.s = Math.max(2, Math.min((w - 40) / p.nx, (hh - 40) / p.nz)); V.ox = (w - p.nx * V.s) / 2; V.oy = (hh - p.nz * V.s) / 2; need = true; }
function setSlice() { const I = info(pid); slR.max = I.vis ? Math.round(I.vis.ny * I.vis.cell * MMIN) : 200; sliceMm = Math.min(+slR.max, Math.round(WK.pieces[pid].levels[lv].yCm * 10)); slR.value = sliceMm; slLab(); }
function ui() {
 top.innerHTML = ''; const sel = h('select', 'padding:5px;background:#1b1d20;color:#ddd;border:1px solid #444'); ids.forEach(i => { const o = h('option', '', i); o.value = i; if (i === pid) o.selected = true; sel.appendChild(o); }); sel.onchange = () => { pid = sel.value; lv = 0; selWin = -1; ladTo = Math.min(1, WK.pieces[pid].levels.length - 1); setSlice(); fit(); ui(); pneed = true; };
 top.append(h('b', '', T2('Díl terénu', 'Terrain piece')), sel);
 [['floor', T2('Podlaha / okraje', 'Floor / edges')], ['door', T2('Dveře', 'Doors')], ['window', T2('Okna', 'Windows')], ['ladder', T2('Žebřík', 'Ladder')], ['ladderTop', T2('Vršek žebříku', 'Ladder top')]].forEach(([k, t]) => top.appendChild(Bt(t, () => { layer = k; if (k === 'window') tool = 'rect'; if (k === 'ladder') tool = 'line'; if (k === 'ladderTop' && !['brush', 'rect', 'line', 'hand'].includes(tool)) tool = 'brush'; ui(); need = true; pneed = true; }, layer === k)));
 top.appendChild(Bt(T2('Zpět (Z)', 'Undo (Z)'), doUndo)); top.appendChild(Bt(T2('Zavřít (Esc)', 'Close (Esc)'), close)); top.appendChild(stat);
 left.innerHTML = '';
 const L = WK.pieces[pid].levels; left.appendChild(h('div', 'font-weight:bold;margin:4px 0', layer === 'ladder' ? T2('Žebřík vede Z patra:', 'Ladder from floor:') : layer === 'ladderTop' ? T2('Patro, kam žebřík dosáhne (vršek):', 'Floor the ladder top reaches:') : T2('Patro', 'Level')));
 L.forEach((x, k) => left.appendChild(Bt(lvName(k), () => { lv = k; if (ladTo === lv) ladTo = k === 0 ? Math.min(1, L.length - 1) : 0; setSlice(); ui(); need = true; pneed = true; }, lv === k)));
 if (layer === 'ladder') { left.appendChild(h('div', 'font-weight:bold;margin:8px 0 4px', T2('Do patra:', 'To floor:'))); const s2 = h('select', 'padding:5px;background:#1b1d20;color:#ddd;border:1px solid #444;width:100%'); L.forEach((x, k) => { const o = h('option', '', lvName(k)); o.value = k; if (k === ladTo) o.selected = true; s2.appendChild(o); }); s2.onchange = () => { ladTo = +s2.value; }; left.appendChild(s2); left.appendChild(h('div', 'color:#9aa;margin-top:6px', T2('Tažením nakresli úsečku podél hrany, kde může žebřík přisednout (spodní i horní konec).', 'Drag a segment along the edge where a ladder may attach.'))); }
 if (isP()) {
  left.appendChild(h('div', 'font-weight:bold;margin:8px 0 4px', T2('Nástroj', 'Tool')));
  [['brush', T2('Štětec (B)', 'Brush (B)')], ['rect', T2('Obdélník (R)', 'Rectangle (R)')], ['line', T2('Čára (L)', 'Line (L)')], ['hand', T2('Posun (H)', 'Pan (H)')]].forEach(([k, t]) => left.appendChild(Bt(t, () => { tool = k; ui(); }, tool === k)));
  left.appendChild(h('div', 'margin-top:6px', ''));
  left.appendChild(Bt(T2('Přidávat', 'Add'), () => { erase = false; ui(); }, !erase)); left.appendChild(Bt(T2('Mazat (E)', 'Erase (E)'), () => { erase = true; ui(); }, erase));
  left.appendChild(h('div', 'margin-top:6px', T2('Velikost štětce / čáry:', 'Brush / line size:'))); left.appendChild(bsR); left.appendChild(bsL); bsR.oninput();
  if (layer === 'ladderTop') {
   const Lv = L[lv], okLv = Lv.yCm >= 1.5 && Lv.yCm <= LAD_MAX_CM + 0.01;
   left.appendChild(h('div', 'color:#c9a6ff;margin-top:6px', T2('Fialově namaluj přesně místa, kam smí dosednout vršek žebříku (horní hrana patra, kde se dá vylézt). Žebřík stojí zvenku kolmo ke zdi, jeho směr hra odvodí z nejbližší vnější hrany.', 'Paint in purple exactly where the top of a ladder may rest (the upper edge of the floor where one can climb off). A ladder stands outside, upright against the wall; the game derives its direction from the nearest outer edge.')));
   left.appendChild(h('div', 'color:' + (okLv ? '#9aa' : '#ef6b5b') + ';margin-top:6px', okLv ? T2('Žebřík (3,25″) dosáhne jen na patra do 3,5″ (8,9 cm). Toto patro vyhovuje.', 'A ladder (3.25″) only reaches floors up to 3.5″ (8.9 cm). This floor qualifies.') : T2('Toto patro je mimo dosah žebříku (jen patra do 3,5″ = 8,9 cm).', 'This floor is out of reach for a ladder (only floors up to 3.5″ = 8.9 cm).')));
  } else left.appendChild(h('div', 'color:#9aa;margin-top:6px', layer === 'floor' ? T2('Zeleně je podlaha, na které lze stát. Přidej ji tam, kde chybí, nebo ji smaž tam, kde ji model nemá.', 'Green is floor a base can stand on. Add it where missing, erase where the model has none.') : T2('Oranžově jsou dveře (projdou i přes zeď).', 'Orange cells are doors.')));
 }
 if (layer === 'window') {
  left.appendChild(h('div', 'font-weight:bold;margin:8px 0 4px', T2('Nové okno (táhni obdélník)', 'New window (drag a rectangle)')));
  [['open', T2('Otevřené', 'Open')], ['bar', T2('Mříž (Barred)', 'Barred')], ['solid', T2('Plné (zeď)', 'Solid')]].forEach(([k, t]) => left.appendChild(Bt(t, () => { wType = k; ui(); }, wType === k)));
  const r = h('div', 'margin-top:6px'); const y0 = h('input', 'width:60px'), y1 = h('input', 'width:60px'); y0.type = y1.type = 'number'; y0.value = wY0; y1.value = wY1; y0.onchange = () => { wY0 = +y0.value; }; y1.onchange = () => { wY1 = +y1.value; };
  r.append(h('span', '', T2('Výška od ', 'Height from ')), y0, h('span', '', ' do '), y1, h('span', '', ' mm')); left.appendChild(r);
  left.appendChild(h('div', 'color:#9aa;margin-top:6px', T2('Výška je nad stolem. Pohledem zhora nejdřív najdi okno v řezu (posuvník níže), nakresli obdélník v místě otvoru a výšku doladíš v seznamu vpravo.', 'Heights are above the table. Find the window in the cut below, draw a rectangle on the opening and tune the heights in the list.')));
 }
 left.appendChild(h('div', 'font-weight:bold;margin:10px 0 4px', T2('Zobrazení', 'View')));
 const r1 = h('label', 'display:block'); r1.append(slCb, h('span', '', ' ' + T2('Ukázat řez modelu (zdi, okna)', 'Show model cut (walls, windows)'))); left.appendChild(r1); left.appendChild(slL); left.appendChild(slR);
 const r2 = h('label', 'display:block;margin-top:4px'); r2.append(otCb, h('span', '', ' ' + T2('Ukázat podlahy ostatních pater', 'Show floors of other levels'))); left.appendChild(r2);
 const r3 = h('label', 'display:block;margin-top:4px'); r3.append(pvCb, h('span', '', ' ' + T2('3D náhled s texturou', '3D preview with texture'))); left.appendChild(r3);
 left.appendChild(h('div', 'color:#9aa;margin-top:8px', T2('Plán: kolečko = zoom, pravé tlačítko nebo mezerník + tah = posun. 3D: tah = otáčení, kolečko = zoom.', 'Plan: wheel = zoom, right button or space + drag = pan. 3D: drag = turn, wheel = zoom.')));
 slLab(); lists();
}
function lists() {
 right.innerHTML = ''; const E = PE(pid);
 right.appendChild(h('div', 'font-weight:bold;margin-bottom:4px', T2('Okna (tento díl)', 'Windows (this piece)')));
 if (!E.windows.length) right.appendChild(h('div', 'color:#9aa', T2('Zatím žádná.', 'None yet.')));
 E.windows.forEach((w, i) => { const row = h('div', 'border:1px solid ' + (i === selWin ? '#f47d44' : '#333') + ';padding:4px;margin:3px 0'); const s = h('select', 'background:#1b1d20;color:#ddd;border:1px solid #444'); [['open', T2('Otevřené', 'Open')], ['bar', T2('Mříž', 'Barred')], ['solid', T2('Plné', 'Solid')]].forEach(([k, t]) => { const o = h('option', '', t); o.value = k; if (k === w.t) o.selected = true; s.appendChild(o); }); s.onchange = () => { w.t = s.value; save(); need = true; };
  const a = h('input', 'width:50px'), b = h('input', 'width:50px'); a.type = b.type = 'number'; a.value = w.y[0]; b.value = w.y[1]; a.onchange = () => { w.y[0] = +a.value; save(); }; b.onchange = () => { w.y[1] = +b.value; save(); };
  row.append(h('span', '', (i + 1) + '. '), s, h('span', '', ' y '), a, h('span', '', '–'), b, h('span', '', ' mm '), Bt('✖', () => { E.windows.splice(i, 1); selWin = -1; save(); lists(); need = true; }), Bt('◎', () => { selWin = i; const cx0 = (w.x[0] + w.x[1]) / 2 / CELL, cz0 = (w.z[0] + w.z[1]) / 2 / CELL; V.s = Math.max(V.s, 14); V.ox = cv.clientWidth / 2 - cx0 * V.s; V.oy = cv.clientHeight / 2 - cz0 * V.s; lists(); need = true; }));
  row.appendChild(h('div', 'color:#9aa;font-size:11px', 'x ' + w.x.map(v => v.toFixed(1)).join('–') + ' · z ' + w.z.map(v => v.toFixed(1)).join('–') + ' cm')); right.appendChild(row); });
 right.appendChild(h('div', 'font-weight:bold;margin:10px 0 4px', T2('Žebříky (tento díl)', 'Ladders (this piece)')));
 if (!E.ladders.length) right.appendChild(h('div', 'color:#9aa', T2('Zatím žádné.', 'None yet.')));
 E.ladders.forEach((l, i) => { const row = h('div', 'border:1px solid #333;padding:4px;margin:3px 0'); row.append(h('span', '', (i + 1) + '. ' + T2('z patra ', 'from ') + l.from + ' → ' + l.to + ' '), Bt('✖', () => { E.ladders.splice(i, 1); save(); lists(); need = true; pneed = true; })); right.appendChild(row); });
 right.appendChild(h('div', 'font-weight:bold;margin:10px 0 4px', T2('Vršky žebříků (tento díl)', 'Ladder tops (this piece)')));
 { let any = false; WK.pieces[pid].levels.forEach((Lv, k) => { const m = E.ladderTop[k] || {}; let n = 0; for (const i in m) if (m[i] === 1) n++; if (!n) return; any = true; right.appendChild(h('div', 'border:1px solid #333;padding:4px;margin:3px 0', lvName(k) + ': ' + n + ' ' + T2('buněk', 'cells'))); }); if (!any) right.appendChild(h('div', 'color:#9aa', T2('Zatím žádné.', 'None yet.'))); }
 right.appendChild(h('div', 'font-weight:bold;margin:12px 0 4px', T2('Uložení', 'Saving')));
 right.appendChild(h('div', 'color:#9aa;margin-bottom:4px', T2('Změny se ukládají v prohlížeči. Stáhni soubor volkus-notes.json a nahraj ho do content/kt3/killzones/ na GitHubu (nebo mi ho pošli).', 'Changes stay in this browser. Download volkus-notes.json and upload it to content/kt3/killzones/ on GitHub (or send it to me).')));
 right.appendChild(Bt(T2('Stáhnout JSON', 'Download JSON'), download)); right.appendChild(Bt(T2('Kopírovat', 'Copy'), copy));
 const f = h('input'); f.type = 'file'; f.accept = '.json'; f.style.display = 'none'; f.onchange = () => { const r = new FileReader(); r.onload = () => { try { imp(JSON.parse(r.result)); } catch (e) { toast(T2('Neplatný soubor', 'Invalid file')); } }; if (f.files[0]) r.readAsText(f.files[0]); }; right.appendChild(f); right.appendChild(Bt(T2('Načíst soubor', 'Load file'), () => f.click()));
 right.appendChild(Bt(T2('Smazat změny tohoto dílu', 'Clear this piece'), () => { if (confirm(T2('Opravdu smazat všechny změny tohoto dílu?', 'Really clear all changes of this piece?'))) { delete N.pieces[pid]; undo = []; save(); lists(); need = true; pneed = true; } }));
}
// ---- export / import ----
function rl(arr, nx) { arr.sort((a, b) => a - b); const out = []; let cur = null; for (const i of arr) { const z = (i / nx) | 0, x = i % nx; if (cur && cur[0] === z && cur[2] === x - 1) cur[2] = x; else { cur = [z, x, x]; out.push(cur); } } return out; }
const KEYS = ['floor', 'door', 'ladderTop'];
function expo() { const out = { version: 1, cellCm: CELL, note: 'cells: [z, x0, x1] runs in the grid nx*nz of volkus-walk.js; windows and ladders in cm (frame of the piece), y in mm above the table; ladderTop = cells where the top of a ladder may rest, per level', pieces: {} };
 for (const id of Object.keys(N.pieces)) { const E = N.pieces[id]; if (!WK.pieces[id]) continue; const p = WK.pieces[id], o = { nx: p.nx, nz: p.nz }; let any = false;
  for (const key of KEYS) for (const k of Object.keys(E[key] || {})) { const m = E[key][k], add = [], del = []; for (const i in m) (m[i] === 1 ? add : del).push(+i); if (!add.length && !del.length) continue; (o[key] = o[key] || {})[k] = { yCm: p.levels[k].yCm, add: rl(add, p.nx), del: rl(del, p.nx) }; any = true; }
  if (E.windows && E.windows.length) { o.windows = E.windows; any = true; } if (E.ladders && E.ladders.length) { o.ladders = E.ladders.map(l => ({ ...l, fromYCm: p.levels[l.from].yCm, toYCm: p.levels[l.to].yCm })); any = true; }
  if (any) out.pieces[id] = o; }
 return out; }
function download() { const b = new Blob([JSON.stringify(expo())], { type: 'application/json' }), a = h('a'); a.href = URL.createObjectURL(b); a.download = 'volkus-notes.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function copy() { const s = JSON.stringify(expo()); try { navigator.clipboard.writeText(s).then(() => toast(T2('Zkopírováno', 'Copied')), () => toast(T2('Nelze kopírovat, použij Stáhnout', 'Cannot copy, use Download'))); } catch (e) { toast(T2('Nelze kopírovat, použij Stáhnout', 'Cannot copy, use Download')); } }
function imp(j) { for (const id of Object.keys(j.pieces || {})) { if (!WK.pieces[id]) continue; const o = j.pieces[id], E = PE(id), nx = WK.pieces[id].nx; E.floor = {}; E.door = {}; E.ladderTop = {};
  for (const key of KEYS) for (const k of Object.keys(o[key] || {})) { const m = E[key][k] = {}; for (const [z, x0, x1] of o[key][k].add || []) for (let x = x0; x <= x1; x++) m[z * nx + x] = 1; for (const [z, x0, x1] of o[key][k].del || []) for (let x = x0; x <= x1; x++) m[z * nx + x] = 0; }
  E.windows = o.windows || []; E.ladders = (o.ladders || []).map(l => ({ from: l.from, to: l.to, a: l.a, b: l.b })); }
 save(); ui(); need = true; pneed = true; toast(T2('Načteno', 'Loaded')); }
// ---- drawing ----
const col = (r, g, b) => 0xff000000 | (b << 16) | (g << 8) | r;
function paintOff() { const I = info(pid), p = I.p, E = PE(pid), fE = E.floor[lv] || {}, dE = E.door[lv] || {}, tE = E.ladderTop[lv] || {}; if (off.width !== p.nx || off.height !== p.nz) { off.width = p.nx; off.height = p.nz; }
 const id = octx.createImageData(p.nx, p.nz), d = new Uint32Array(id.data.buffer), yMm = Math.round(sliceMm), iy = I.vis ? Math.min(I.vis.ny - 1, Math.floor((yMm + 2.5) / MMIN / I.vis.cell)) : 0, ground = p.levels[lv].yCm < 1.5;
 const effFloor = (k, i) => { const e = (PE(pid).floor[k] || {})[i]; return e !== undefined ? e === 1 : I.base[k][i] !== 255; };
 for (let z = 0; z < p.nz; z++) for (let x = 0; x < p.nx; x++) { const i = z * p.nx + x; let c = col(24, 26, 30);
  if (showOther) for (let k = 0; k < p.levels.length; k++) if (k !== lv && effFloor(k, i)) { c = col(36, 46, 70); break; }
  if (ground && I.ob && I.ob[i] && !effFloor(lv, i)) c = col(96, 76, 52);
  const fv = fE[i], dv = dE[i], fl = fv !== undefined ? fv === 1 : I.base[lv][i] !== 255, dr = dv !== undefined ? dv === 1 : !!(I.door[lv] && I.door[lv][i] === 1);
  if (dr) c = col(224, 140, 50); else if (fl) c = col(52, 124, 82);
  if (sliceOn && I.vis && x < I.vis.nx && z < I.vis.nz) { const k = (iy * I.vis.nz + z) * I.vis.nx + x; if ((I.vis.solid[k >> 3] >> (k & 7)) & 1) c = col(205, 205, 212); }
  if (tE[i] === 1) c = layer === 'ladderTop' ? col(190, 110, 240) : col(130, 84, 176);
  d[i] = c; }
 octx.putImageData(id, 0, 0); }
const sx = c => V.ox + c / CELL * V.s, sz = c => V.oy + c / CELL * V.s;
function draw() { const w = cv.width = cv.clientWidth, hh = cv.height = cv.clientHeight, p = WK.pieces[pid]; ctx.fillStyle = '#0d0e10'; ctx.fillRect(0, 0, w, hh); paintOff(); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, V.ox, V.oy, p.nx * V.s, p.nz * V.s);
 ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.beginPath(); const st = IN / CELL; for (let x = 0; x <= p.nx; x += st) { ctx.moveTo(V.ox + x * V.s, V.oy); ctx.lineTo(V.ox + x * V.s, V.oy + p.nz * V.s); } for (let z = 0; z <= p.nz; z += st) { ctx.moveTo(V.ox, V.oy + z * V.s); ctx.lineTo(V.ox + p.nx * V.s, V.oy + z * V.s); } ctx.stroke(); ctx.strokeStyle = '#555'; ctx.strokeRect(V.ox, V.oy, p.nx * V.s, p.nz * V.s);
 ctx.font = '11px sans-serif';
 for (const b of BARRED[pid] || []) { ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ef6b5b'; ctx.strokeRect(sx(b.x[0]), sz(b.z[0]), (b.x[1] - b.x[0]) / CELL * V.s, (b.z[1] - b.z[0]) / CELL * V.s); ctx.setLineDash([]); ctx.fillStyle = '#ef6b5b'; ctx.fillText(T2('mříž (stávající) ', 'barred (existing) ') + b.y[0] + '–' + b.y[1] + ' mm', sx(b.x[0]), sz(b.z[0]) - 3); }
 const E = PE(pid); E.windows.forEach((wn, i) => { const c = wn.t === 'open' ? '#62b8f0' : wn.t === 'bar' ? '#ef6b5b' : '#eeeeee'; ctx.fillStyle = wn.t === 'open' ? 'rgba(98,184,240,0.30)' : wn.t === 'bar' ? 'rgba(239,107,91,0.30)' : 'rgba(240,240,240,0.30)'; ctx.fillRect(sx(wn.x[0]), sz(wn.z[0]), (wn.x[1] - wn.x[0]) / CELL * V.s, (wn.z[1] - wn.z[0]) / CELL * V.s); ctx.strokeStyle = c; ctx.lineWidth = i === selWin ? 3 : 1.5; ctx.strokeRect(sx(wn.x[0]), sz(wn.z[0]), (wn.x[1] - wn.x[0]) / CELL * V.s, (wn.z[1] - wn.z[0]) / CELL * V.s); ctx.fillStyle = c; ctx.fillText((i + 1) + ' ' + wn.y[0] + '–' + wn.y[1], sx(wn.x[0]), sz(wn.z[0]) - 3); });
 E.ladders.forEach((l, i) => { const c = l.from === lv || l.to === lv ? '#b58cf0' : 'rgba(181,140,240,0.35)'; ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx(l.a[0]), sz(l.a[1])); ctx.lineTo(sx(l.b[0]), sz(l.b[1])); ctx.stroke(); ctx.fillStyle = c; ctx.fillText((i + 1) + ': ' + l.from + '→' + l.to, sx(l.a[0]) + 4, sz(l.a[1]) - 4); });
 ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.strokeStyle = '#fff';
 if (drag && drag.kind === 'rect') { const a = drag.a, b = drag.b; ctx.strokeRect(V.ox + Math.min(a[0], b[0]) * V.s, V.oy + Math.min(a[1], b[1]) * V.s, Math.abs(a[0] - b[0]) * V.s, Math.abs(a[1] - b[1]) * V.s); }
 if (drag && drag.kind === 'line') { ctx.beginPath(); ctx.moveTo(V.ox + drag.a[0] * V.s, V.oy + drag.a[1] * V.s); ctx.lineTo(V.ox + drag.b[0] * V.s, V.oy + drag.b[1] * V.s); ctx.stroke(); }
 ctx.setLineDash([]);
 if (hover && isP() && tool !== 'hand' && !drag) { const cxl = Math.floor(hover[0]) - Math.floor((bs - 1) / 2), czl = Math.floor(hover[1]) - Math.floor((bs - 1) / 2); ctx.strokeStyle = erase ? '#ef6b5b' : layer === 'ladderTop' ? '#c9a6ff' : '#6fd08c'; ctx.strokeRect(V.ox + cxl * V.s, V.oy + czl * V.s, bs * V.s, bs * V.s); }
}
// ---- live 3D preview: the game's own picture, aimed at the piece ----
const PV = { yaw: 0.7, pitch: 0.95, dist: 9 }; let pneed = true, lastP = 0, savedCam = null, pdrag = null;
pcv.addEventListener('pointerdown', e => { pcv.setPointerCapture(e.pointerId); pdrag = { x: e.clientX, y: e.clientY, yaw: PV.yaw, pitch: PV.pitch }; pcv.style.cursor = 'grabbing'; });
pcv.addEventListener('pointermove', e => { if (!pdrag) return; PV.yaw = pdrag.yaw + (e.clientX - pdrag.x) * 0.008; PV.pitch = Math.min(1.5, Math.max(0.25, pdrag.pitch + (e.clientY - pdrag.y) * 0.006)); pneed = true; });
const pend2 = () => { pdrag = null; pcv.style.cursor = 'grab'; }; pcv.addEventListener('pointerup', pend2); pcv.addEventListener('pointercancel', pend2);
pcv.addEventListener('wheel', e => { e.preventDefault(); PV.dist = Math.min(40, Math.max(3, PV.dist * Math.exp(e.deltaY * 0.001))); pneed = true; }, { passive: false });
// placement of the piece on the board (same piece frame as packages/engine/walkgeo.js): layout entry x, y, rot + footprint; odd = the grid is turned a quarter against the footprint
function plOf(id) { let e = null; try { e = LAYOUT.find(x => x.id === id); } catch (_) { e = null; } if (!e) return null; const p = WK.pieces[id]; let q = null; try { q = placementOf(VOLKUS.features.find(x => x.id === id), e); } catch (_) { q = null; }
 const wCm = (q && q.wCm) || e.wCm || p.footprintCm[0], hCm = (q && q.hCm) || e.hCm || p.footprintCm[1], gw = p.nx * CELL, odd = Math.abs(gw - p.footprintCm[1]) < Math.abs(gw - p.footprintCm[0]) - 1e-6;
 return { id, x: e.x, y: e.y, rot: e.rot || 0, wCm, hCm, odd }; }
function fromCm(pl, X, Z) { const a = pl.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), lx = pl.odd ? pl.wCm / 2 - Z : X - pl.wCm / 2, lz = pl.odd ? X - pl.hCm / 2 : Z - pl.hCm / 2, ix = lx / IN, iz = lz / IN; return [pl.x + ix * c - iz * s, pl.y + ix * s + iz * c]; }
function renderPrev(t) { if (!pneed || !showPrev || t - lastP < 120) return; pneed = false; lastP = t;
 const w = pcv.width = pcv.clientWidth, hh = pcv.height = pcv.clientHeight; if (w < 10 || hh < 10) return; pctx.fillStyle = '#111'; pctx.fillRect(0, 0, w, hh);
 const pl = plOf(pid), gc = document.getElementById('cv'); pctx.font = '13px sans-serif';
 if (!pl || !gc) { pctx.fillStyle = '#9aa'; pctx.fillText(T2('3D náhled není k dispozici (díl není v aktuálním rozložení).', '3D preview not available (the piece is not in the current layout).'), 14, 24); return; }
 const p = WK.pieces[pid], Lv = p.levels[lv], c = fromCm(pl, p.nx * CELL / 2, p.nz * CELL / 2);
 try { Object.assign(CAM, { yaw: PV.yaw, pitch: PV.pitch, dist: PV.dist, T: [c[0], c[1], Lv.yCm / IN] }); paint(performance.now()); } catch (e) { pctx.fillStyle = '#ef6b5b'; pctx.fillText(String(e && e.message || e), 14, 24); return; }
 const k = Math.min(w / gc.width, hh / gc.height), ox = (w - gc.width * k) / 2, oy = (hh - gc.height * k) / 2; pctx.drawImage(gc, ox, oy, gc.width * k, gc.height * k);
 const B = basis(), ZB = typeof zb !== 'undefined' ? zb : null, GW = typeof W !== 'undefined' ? W : gc.width, zy = Lv.yCm / IN + 0.03;
 const pr = (X, Z) => { const b = fromCm(pl, X, Z); return proj([b[0], b[1], zy], B); };
 const vis = q => { if (q[2] < 0.4) return false; if (!ZB) return true; const px = q[0] | 0, py = q[1] | 0; if (px < 0 || py < 0 || px >= GW) return true; const v = ZB[py * GW + px]; return !(v > 1 / Math.max(0.1, q[2] - 0.2)); };
 const quad = (ix, iz, n) => [pr(ix * CELL, iz * CELL), pr((ix + n) * CELL, iz * CELL), pr((ix + n) * CELL, (iz + n) * CELL), pr(ix * CELL, (iz + n) * CELL)];
 const m = PE(pid).ladderTop[lv] || {}; pctx.fillStyle = 'rgba(190,110,240,0.65)'; pctx.beginPath(); let nCells = 0;
 for (const key in m) { if (m[key] !== 1) continue; const i = +key, ix = i % p.nx, iz = (i / p.nx) | 0, q = quad(ix, iz, 1); if (q.some(a => a[2] < 0.4)) continue; const cx0 = (q[0][0] + q[2][0]) / 2, cy0 = (q[0][1] + q[2][1]) / 2, cz0 = (q[0][2] + q[2][2]) / 2; if (!vis([cx0, cy0, cz0])) continue; q.forEach((a, j) => { j ? pctx.lineTo(ox + a[0] * k, oy + a[1] * k) : pctx.moveTo(ox + a[0] * k, oy + a[1] * k); }); pctx.closePath(); if (++nCells > 40000) break; }
 pctx.fill();
 if (hover && isP() && tool !== 'hand') { const r0 = Math.floor((bs - 1) / 2), ix = Math.floor(hover[0]) - r0, iz = Math.floor(hover[1]) - r0; if (ix + bs > 0 && iz + bs > 0 && ix < p.nx && iz < p.nz) { const q = quad(ix, iz, bs); if (!q.some(a => a[2] < 0.4)) { pctx.strokeStyle = erase ? '#ef6b5b' : '#ffffff'; pctx.lineWidth = 2; pctx.beginPath(); q.forEach((a, j) => { j ? pctx.lineTo(ox + a[0] * k, oy + a[1] * k) : pctx.moveTo(ox + a[0] * k, oy + a[1] * k); }); pctx.closePath(); pctx.stroke(); } } }
 // ladder and window layers: the ladder edges of this piece, the segment being drawn and the cursor
 if (layer === 'ladder' || layer === 'window') {
  const P3 = (xc, zc, y) => { const b = fromCm(pl, xc, zc); return proj([b[0], b[1], y], B); };
  const seg = (a, b2, y, colr, lw) => { const p1 = P3(a[0], a[1], y), p2 = P3(b2[0], b2[1], y); if (p1[2] < 0.4 || p2[2] < 0.4) return; pctx.strokeStyle = colr; pctx.lineWidth = lw; pctx.beginPath(); pctx.moveTo(ox + p1[0] * k, oy + p1[1] * k); pctx.lineTo(ox + p2[0] * k, oy + p2[1] * k); pctx.stroke(); };
  const dot = (xc, zc, y, colr) => { const q = P3(xc, zc, y); if (q[2] < 0.4) return; const X = ox + q[0] * k, Y = oy + q[1] * k; pctx.strokeStyle = colr; pctx.fillStyle = colr; pctx.lineWidth = 2; pctx.beginPath(); pctx.arc(X, Y, 5, 0, 7); pctx.fill(); pctx.beginPath(); pctx.moveTo(X - 14, Y); pctx.lineTo(X + 14, Y); pctx.moveTo(X, Y - 14); pctx.lineTo(X, Y + 14); pctx.stroke(); };
  if (layer === 'ladder') {
   for (const l of PE(pid).ladders) seg(l.a, l.b, p.levels[l.from].yCm / IN + 0.05, l.from === lv ? '#b58cf0' : 'rgba(181,140,240,0.45)', 4);
   const yL = Lv.yCm / IN + 0.05;
   if (drag && drag.kind === 'line') { seg([drag.a[0] * CELL, drag.a[1] * CELL], [drag.b[0] * CELL, drag.b[1] * CELL], yL, '#ffffff', 3); dot(drag.a[0] * CELL, drag.a[1] * CELL, yL, '#ffffff'); }
   if (hover) dot(hover[0] * CELL, hover[1] * CELL, yL, '#ffd23f');
  } else {
   const yw = ((wY0 + wY1) / 2) / MMIN;
   for (const wn of PE(pid).windows) { const y0w = wn.y[0] / MMIN, y1w = wn.y[1] / MMIN; seg([wn.x[0], wn.z[0]], [wn.x[1], wn.z[0]], y1w, '#62b8f0', 2); seg([wn.x[1], wn.z[0]], [wn.x[1], wn.z[1]], y1w, '#62b8f0', 2); seg([wn.x[1], wn.z[1]], [wn.x[0], wn.z[1]], y1w, '#62b8f0', 2); seg([wn.x[0], wn.z[1]], [wn.x[0], wn.z[0]], y1w, '#62b8f0', 2); }
   if (drag && drag.kind === 'rect') { const x0 = Math.min(drag.a[0], drag.b[0]) * CELL, x1 = Math.max(drag.a[0], drag.b[0]) * CELL, z0 = Math.min(drag.a[1], drag.b[1]) * CELL, z1 = Math.max(drag.a[1], drag.b[1]) * CELL; for (const y of [wY0 / MMIN, wY1 / MMIN]) { seg([x0, z0], [x1, z0], y, '#ffffff', 2); seg([x1, z0], [x1, z1], y, '#ffffff', 2); seg([x1, z1], [x0, z1], y, '#ffffff', 2); seg([x0, z1], [x0, z0], y, '#ffffff', 2); } }
   if (hover) dot(hover[0] * CELL, hover[1] * CELL, yw, '#ffd23f');
  }
 }
 pctx.fillStyle = 'rgba(255,255,255,0.75)'; pctx.fillText(pid + ' · ' + lvName(lv), 10, hh - 10); }
function loop() { if (ov.style.display === 'none') return; if (need) { need = false; try { draw(); } catch (e) {} } try { renderPrev(performance.now()); } catch (e) {} requestAnimationFrame(loop); }
// ---- editing ----
function pt(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - V.ox) / V.s, (e.clientY - r.top - V.oy) / V.s]; }
function setCell(i, val, ch, seen) { if (seen.has(i)) return; seen.add(i); const m = PE(pid)[layer][lv] || (PE(pid)[layer][lv] = {}), prev = m[i]; if (prev === val) return; ch.push([i, prev]); m[i] = val; pneed = true; }
function stamp(q, ch, seen) { const p = WK.pieces[pid], r0 = Math.floor((bs - 1) / 2), cx0 = Math.floor(q[0]) - r0, cz0 = Math.floor(q[1]) - r0; for (let z = cz0; z < cz0 + bs; z++) for (let x = cx0; x < cx0 + bs; x++) if (x >= 0 && z >= 0 && x < p.nx && z < p.nz) setCell(z * p.nx + x, erase ? 0 : 1, ch, seen); }
function lineStamp(a, b, ch, seen) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let i = 0; i <= n; i++) stamp([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], ch, seen); }
function pushCells(ch) { if (ch.length) { undo.push({ k: 'cells', pid, layer, lv, ch }); save(); lists(); pneed = true; } }
function doUndo() { const u = undo.pop(); if (!u) return; const E = PE(u.pid); if (u.k === 'cells') { const m = E[u.layer][u.lv] || {}; for (let j = u.ch.length - 1; j >= 0; j--) { const [i, prev] = u.ch[j]; if (prev === undefined) delete m[i]; else m[i] = prev; } } else if (u.k === 'win') { const i = E.windows.indexOf(u.o); if (i >= 0) E.windows.splice(i, 1); } else if (u.k === 'lad') { const i = E.ladders.indexOf(u.o); if (i >= 0) E.ladders.splice(i, 1); } save(); lists(); need = true; pneed = true; }
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const q = pt(e);
 if (e.button === 1 || e.button === 2 || space || (isP() && tool === 'hand')) { drag = { kind: 'pan', x: e.clientX, y: e.clientY, ox: V.ox, oy: V.oy }; return; }
 if (layer === 'window' || (isP() && tool === 'rect')) drag = { kind: 'rect', a: q, b: q };
 else if (layer === 'ladder' || tool === 'line') drag = { kind: 'line', a: q, b: q };
 else { drag = { kind: 'paint', ch: [], seen: new Set() }; stamp(q, drag.ch, drag.seen); } need = true; pneed = true; });
cv.addEventListener('pointermove', e => { const q = pt(e); hover = q; const p = WK.pieces[pid], x = Math.floor(q[0]), z = Math.floor(q[1]);
 stat.textContent = x >= 0 && z >= 0 && x < p.nx && z < p.nz ? 'x ' + (q[0] * CELL).toFixed(2) + ' cm · z ' + (q[1] * CELL).toFixed(2) + ' cm · ' + T2('buňka ', 'cell ') + x + ',' + z : '';
 if (drag) { if (drag.kind === 'pan') { V.ox = drag.ox + e.clientX - drag.x; V.oy = drag.oy + e.clientY - drag.y; } else if (drag.kind === 'paint') stamp(q, drag.ch, drag.seen); else drag.b = q; } need = true; if (isP() || layer === 'ladder' || layer === 'window') pneed = true; });
cv.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; const q = pt(e), p = WK.pieces[pid], E = PE(pid);
 if (d.kind === 'paint') pushCells(d.ch);
 else if (d.kind === 'rect') { const x0 = Math.min(d.a[0], q[0]), x1 = Math.max(d.a[0], q[0]), z0 = Math.min(d.a[1], q[1]), z1 = Math.max(d.a[1], q[1]);
  if (layer === 'window') { if (x1 - x0 > 0.3 && z1 - z0 > 0.3) { const o = { t: wType, x: [+(x0 * CELL).toFixed(2), +(x1 * CELL).toFixed(2)], z: [+(z0 * CELL).toFixed(2), +(z1 * CELL).toFixed(2)], y: [wY0, wY1] }; E.windows.push(o); undo.push({ k: 'win', pid, o }); selWin = E.windows.length - 1; save(); lists(); } }
  else { const ch = [], seen = new Set(); for (let z = Math.max(0, Math.floor(z0)); z <= Math.min(p.nz - 1, Math.floor(z1)); z++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(p.nx - 1, Math.floor(x1)); x++) setCell(z * p.nx + x, erase ? 0 : 1, ch, seen); pushCells(ch); } }
 else if (d.kind === 'line') { if (layer === 'ladder') { if (Math.hypot(q[0] - d.a[0], q[1] - d.a[1]) > 1) { const o = { from: lv, to: ladTo, a: [+(d.a[0] * CELL).toFixed(2), +(d.a[1] * CELL).toFixed(2)], b: [+(q[0] * CELL).toFixed(2), +(q[1] * CELL).toFixed(2)] }; E.ladders.push(o); undo.push({ k: 'lad', pid, o }); save(); lists(); } } else { const ch = [], seen = new Set(); lineStamp(d.a, q, ch, seen); pushCells(ch); } }
 need = true; pneed = true; });
cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, k = Math.exp(-e.deltaY * 0.0015), s2 = Math.max(1.5, Math.min(60, V.s * k)), f = s2 / V.s; V.ox = mx - (mx - V.ox) * f; V.oy = my - (my - V.oy) * f; V.s = s2; need = true; }, { passive: false });
addEventListener('keydown', e => { if (ov.style.display === 'none') return; const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') { if (e.key === 'Escape') e.target.blur(); return; } const k = e.key.toLowerCase();
 if (k === 'escape') close(); else if (k === ' ') { space = true; e.preventDefault(); } else if (k === 'z' && !e.metaKey && !e.ctrlKey || (k === 'z' && (e.metaKey || e.ctrlKey))) { doUndo(); e.preventDefault(); } else if (k === 'b') { tool = 'brush'; ui(); } else if (k === 'r') { tool = 'rect'; ui(); } else if (k === 'l') { tool = 'line'; ui(); } else if (k === 'h') { tool = 'hand'; ui(); } else if (k === 'e') { erase = !erase; ui(); } });
addEventListener('keyup', e => { if (e.key === ' ') space = false; });
addEventListener('resize', () => { if (ov.style.display !== 'none') { fit(); pneed = true; } });
function open() { try { savedCam = JSON.parse(JSON.stringify(CAM)); } catch (e) { savedCam = null; } ov.style.display = 'flex'; setSlice(); ui(); fit(); pneed = true; loop(); }
function close() { ov.style.display = 'none'; drag = null; pdrag = null; if (savedCam) { try { Object.assign(CAM, savedCam); } catch (e) {} savedCam = null; } dirty = true; }
// button in the terrain editor
const host = document.getElementById('tools'), ob = h('button', 'width:auto;display:none', T2('✎ Díly', '✎ Pieces')); ob.id = 'annBtn'; ob.onclick = open; if (host) host.insertBefore(ob, host.firstChild); else { ob.style.cssText = 'position:fixed;left:12px;bottom:60px;z-index:36;width:auto;display:none'; document.body.appendChild(ob); }
const _r = render; render = function () { const r = _r.apply(this, arguments); try { ob.style.display = mode === 'editor' ? '' : 'none'; } catch (e) {} return r; };
})();
