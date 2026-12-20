// LADDER SPOTS OF THE PIECES (build 115, written from scratch; build 116: automatic foot, checks are warnings; build 117: the line is a RANGE; build 118: larger 3D; build 119: foot offset 2 cm, layout fixed; build 120: splitter; build 121: square 3D render, no example ladders). The button "Pieces" is in the panel of the TERRAIN MODELS (Menu > Settings > terrain models), not in the terrain editor.
// The tool shows only the floor of one upper level of a piece (by default the first floor) and nothing else. One ladder spot = ONE line that you drag along the edge of the floor: the TOP, i.e. the RANGE of places where the centre of the top of a ladder may rest (the ladder may stand anywhere on the line).
// The range is drawn as a thin band: the top line (purple), the foot line (orange) and a faint fill between them. No ladder model is drawn (build 121 removed the two example ladders at the ends).
// The FOOT is drawn by the tool at the same time: the foot line is the top line moved outward (to the side of the line where the floor of the level is missing) by the default offset of 2 cm (DEF_OFF). The offset (signed, in cm, along the left normal of the line) can be typed in the list or flipped to the other side, the foot then follows.
// What you draw counts. The checks only WARN (orange in the plan, in the list and in 3D) and never stop the saving: top not on the floor of the level, foot not on the ground floor, the strip swept by a ladder (width 1.3 cm, an estimate) along the whole range touches a voxel of the model (the red dot marks the first hit;
// the voxels are only the surface of the model and may be wrong at thin or decorative parts). Only a level that a ladder cannot reach (a floor higher than 3.5 inches = 8.9 cm) is refused.
// Layout: left panel 220 px, list 250 px, the rest of the window is shared by the drawing plan and the live 3D view; between them a SPLITTER (grey bar) changes the ratio (kept in kt-arena-ladder-split). The button "Big 3D" gives the 3D view the whole window.
// 3D view (build 121): the picture is rendered SQUARE (1:1, as large as the shorter side of the pane, 360 to 1000 px): while the picture is painted, the render size of the game (W, H, the pixel buffers and the canvas size) is switched to the square and put back afterwards. The ladder bands are drawn over it (green = fine, orange = warning, white = being drawn).
// Drag = turn, wheel = zoom. The camera is put back when the tool closes.
// Data are kept in this browser (localStorage kt-arena-ladder-spots-v1) and exported as volkus-ladder-spots.json: per piece a list of {level, yCm, footYCm, top:{a,b}, foot:{a,b}, offsetCm, warnings} in cm in the frame of the piece (as in volkus-walk.js); top and foot are the RANGE of the ladder centre.
(() => {
const WK = typeof VOLKUS_WALK !== 'undefined' ? VOLKUS_WALK : null, VS = typeof VOLKUS_VIS !== 'undefined' ? VOLKUS_VIS : null;
if (!WK) return;
const LSK = 'kt-arena-ladder-spots-v1', SPK = 'kt-arena-ladder-split', CELL = WK.cellCm || 0.2032, IN = 2.54, MMIN = 25.4, LAD_MAX_CM = 3.5 * 2.54, DEF_OFF = 2, WID = 1.3;
let D = { version: 1, pieces: {} }; try { D = JSON.parse(localStorage.getItem(LSK)) || D; } catch (e) {}
if (!D.pieces) D.pieces = {};
let ratio = 0.4; try { const r = parseFloat(localStorage.getItem(SPK)); if (r >= 0.12 && r <= 0.88) ratio = r; } catch (e) {}
const SP = id => D.pieces[id] || (D.pieces[id] = []);
const save = () => { try { localStorage.setItem(LSK, JSON.stringify(D)); } catch (e) {} };
const d64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
function unrle(s, total) { const src = d64(s), out = new Uint8Array(total); let i = 0, o = 0; while (i < src.length) { const v = src[i++]; if (v) { out[o++] = v; continue; } let n = 0, sh = 0, b; do { b = src[i++]; n += (b & 127) * 2 ** sh; sh += 7; } while (b & 128); o += n; } return out; }
const cache = {};
function info(id) { if (cache[id]) return cache[id]; const p = WK.pieces[id], I = { p, base: p.levels.map(L => d64(L.cells)), vis: null }; const v = VS && VS.pieces && VS.pieces[id];
 if (v && v.solid) I.vis = { nx: v.nx, ny: v.ny, nz: v.nz, solid: unrle(v.solid, Math.ceil(v.nx * v.ny * v.nz / 8)), cell: VS.cellIn || 0.08 }; return cache[id] = I; }
const ids = Object.keys(WK.pieces).filter(i => WK.pieces[i].levels.length > 1);
if (!ids.length) return;
let pid = ids[0], lv = 1, ghost = null, V = { s: 6, ox: 20, oy: 20 }, need = true, pneed = true, drag = null, hover = null, space = false, undo = [], showPrev = true, big = false, lastP = 0, savedCam = null, pdrag = null, note = '', gdrag = false;
const PV = { yaw: 0.7, pitch: 0.95, dist: 9 };
const h = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
const Bt = (txt, fn, on) => { const b = h('button', 'width:auto;padding:5px 9px;margin:2px;font-size:13px', txt); b.onclick = fn; if (on) b.className = 'pri'; return b; };
const ov = h('div', 'position:fixed;inset:0;z-index:1000;background:#0d0e10;display:none;flex-direction:column;color:#ddd;font-family:sans-serif'), top = h('div', 'display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid #333'), mid = h('div', 'flex:1;display:flex;min-height:0'), left = h('div', 'width:220px;flex:0 0 220px;overflow:auto;padding:8px;border-right:1px solid #333;font-size:13px'), planW = h('div', 'flex:1 1 0;position:relative;min-width:120px'), cv2 = h('canvas', 'position:absolute;inset:0;width:100%;height:100%;touch-action:none'), right = h('div', 'width:250px;flex:0 0 250px;overflow:auto;padding:8px;border-left:1px solid #333;font-size:13px'), stat = h('div', 'font-size:12px;color:#9aa;margin-left:auto');
const gut = h('div', 'flex:0 0 8px;cursor:col-resize;background:#3a3d44;border-left:1px solid #555;border-right:1px solid #555;touch-action:none'); gut.title = T2('Táhni pro změnu velikosti plánu a 3D náhledu', 'Drag to resize the plan and the 3D view');
const pw = h('div', 'flex:1.5 1 0;position:relative;min-width:120px;background:#111'), pcv = h('canvas', 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab'), pctx = pcv.getContext('2d');
planW.appendChild(cv2); pw.appendChild(pcv); mid.append(left, planW, gut, pw, right); ov.append(top, mid); document.body.appendChild(ov);
const ctx = cv2.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
function applySplit() { planW.style.flex = ratio + ' 1 0'; pw.style.flex = (1 - ratio) + ' 1 0'; }
function layoutNow() { left.style.display = big ? 'none' : ''; right.style.display = big ? 'none' : ''; planW.style.display = big ? 'none' : ''; gut.style.display = big || !showPrev ? 'none' : ''; pw.style.display = showPrev || big ? '' : 'none'; if (big) { pw.style.flex = '1 1 100%'; } else if (!showPrev) { planW.style.flex = '1 1 100%'; } else applySplit(); setTimeout(() => { fit(); pneed = true; need = true; }, 0); }
gut.addEventListener('pointerdown', e => { gdrag = true; gut.setPointerCapture(e.pointerId); e.preventDefault(); });
gut.addEventListener('pointermove', e => { if (!gdrag) return; const a = planW.getBoundingClientRect(), b = pw.getBoundingClientRect(), tot = (b.right - a.left); if (tot < 100) return; ratio = Math.min(0.88, Math.max(0.12, (e.clientX - a.left) / tot)); applySplit(); fit(); pneed = true; need = true; });
const gend = () => { if (!gdrag) return; gdrag = false; try { localStorage.setItem(SPK, String(ratio)); } catch (e) {} fit(); pneed = true; }; gut.addEventListener('pointerup', gend); gut.addEventListener('pointercancel', gend);
const lvName = k => { const L = WK.pieces[pid].levels[k]; return (L.yCm < 1.5 ? T2('Země', 'Ground') : T2('Patro ', 'Floor ') + k) + ' · ' + L.yCm.toFixed(1) + ' cm'; };
const mid2 = S => [(S[0][0] + S[1][0]) / 2, (S[0][1] + S[1][1]) / 2], dist = S => Math.hypot(S[1][0] - S[0][0], S[1][1] - S[0][1]);
function ext(S, e) { const dx = S[1][0] - S[0][0], dz = S[1][1] - S[0][1], L = Math.hypot(dx, dz) || 1e-9, ux = dx / L, uz = dz / L; return [[S[0][0] - ux * e, S[0][1] - uz * e], [S[1][0] + ux * e, S[1][1] + uz * e]]; }
function floorAt(k, X, Z) { const I = info(pid), p = I.p, ix = Math.floor(X / CELL), iz = Math.floor(Z / CELL); if (ix < 0 || iz < 0 || ix >= p.nx || iz >= p.nz) return k === 0; return I.base[k][iz * p.nx + ix] !== 255; }
function nearFloor(k, X, Z) { const I = info(pid), p = I.p, ix = Math.floor(X / CELL), iz = Math.floor(Z / CELL); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const a = ix + dx, b = iz + dz; if (a >= 0 && b >= 0 && a < p.nx && b < p.nz && I.base[k][b * p.nx + a] !== 255) return true; } return false; }
function solidAt(Vv, X, Y, Z) { const ix = Math.floor(X / IN / Vv.cell), iz = Math.floor(Z / IN / Vv.cell), iy = Math.floor(Y / MMIN / Vv.cell); if (ix < 0 || iz < 0 || iy < 0 || ix >= Vv.nx || iz >= Vv.nz || iy >= Vv.ny) return false; const k = (iy * Vv.nz + iz) * Vv.nx + ix; return ((Vv.solid[k >> 3] >> (k & 7)) & 1) === 1; }
// the foot: the top line moved along its left normal by off (cm)
function footFrom(T, o) { const dx = T[1][0] - T[0][0], dz = T[1][1] - T[0][1], L = Math.hypot(dx, dz) || 1e-9, nx = -dz / L * o, nz = dx / L * o; return [[T[0][0] + nx, T[0][1] + nz], [T[1][0] + nx, T[1][1] + nz]]; }
const footOf = s => footFrom(s.top, s.off);
// automatic offset of the foot: DEF_OFF (2 cm) towards the side where the level has no floor
function autoOff(k, T) { const dx = T[1][0] - T[0][0], dz = T[1][1] - T[0][1], Ln = Math.hypot(dx, dz) || 1e-9, nx = -dz / Ln, nz = dx / Ln; let sc = 0;
 for (let i = 0; i <= 4; i++) { const s = i / 4, X = T[0][0] + dx * s, Z = T[0][1] + dz * s; sc += (floorAt(k, X + nx * 1.2, Z + nz * 1.2) ? 1 : 0) - (floorAt(k, X - nx * 1.2, Z - nz * 1.2) ? 1 : 0); }
 return sc > 0 ? -DEF_OFF : DEF_OFF; }
// check of one spot: blocked (R) only when no ladder can reach the level; everything else is a warning (W). The strip swept by a ladder along the whole range is tested (ladder width added at both ends).
function check(k, T, F) { const p = WK.pieces[pid], I = info(pid), L = p.levels[k], G = p.levels[0], R = [], W = []; let hit = null;
 if (L.yCm < 1.5 || L.yCm > LAD_MAX_CM + 0.01) R.push(T2('Patro je mimo dosah žebříku (jen do 3,5″ = 8,9 cm).', 'This floor is out of reach for a ladder (only up to 3.5″ = 8.9 cm).'));
 const mt = mid2(T), mf = mid2(F), dd = Math.hypot(mf[0] - mt[0], mf[1] - mt[1]), len = Math.hypot(dd, L.yCm - G.yCm);
 if (len > LAD_MAX_CM + 0.01) W.push(T2('Žebřík by měl ' + (len / IN).toFixed(2) + '″ (má 3,5″).', 'The ladder would be ' + (len / IN).toFixed(2) + '″ (it has 3.5″).'));
 { const n = Math.max(1, Math.ceil(dist(T) / 0.2)); for (let i = 0; i <= n; i++) { const X = T[0][0] + (T[1][0] - T[0][0]) * i / n, Z = T[0][1] + (T[1][1] - T[0][1]) * i / n; if (!nearFloor(k, X, Z)) { W.push(T2('Vršek neleží na podlaze tohoto patra.', 'The top is not on the floor of this level.')); break; } } }
 const Fe = ext(F, WID / 2), Te = ext(T, WID / 2);
 { const n = Math.max(1, Math.ceil(dist(Fe) / 0.2)); for (let i = 0; i <= n; i++) { const X = Fe[0][0] + (Fe[1][0] - Fe[0][0]) * i / n, Z = Fe[0][1] + (Fe[1][1] - Fe[0][1]) * i / n; if (!floorAt(0, X, Z)) { W.push(T2('Pata nestojí na podlaze přízemí (ve zdi nebo v uzavřeném prostoru).', 'The foot is not on the ground floor (in a wall or closed space).')); break; } } }
 if (I.vis) { const n = Math.max(1, Math.ceil(dist(Te) / 0.25)), hT = L.yCm * 10, hF = G.yCm * 10;
  outer: for (let i = 0; i <= n; i++) { const s = i / n, a = [Te[0][0] + (Te[1][0] - Te[0][0]) * s, Te[0][1] + (Te[1][1] - Te[0][1]) * s], b = [Fe[0][0] + (Fe[1][0] - Fe[0][0]) * s, Fe[0][1] + (Fe[1][1] - Fe[0][1]) * s];
   for (let t = 0.2; t <= 0.97; t += 0.03) { const y = hT + (hF - hT) * t; if (y < hF + 8) continue; const X = a[0] + (b[0] - a[0]) * t, Z = a[1] + (b[1] - a[1]) * t; if (solidAt(I.vis, X, y, Z)) { hit = [X, Z, y]; break outer; } } }
  if (hit) W.push(T2('Podle voxelů model tudy prochází (platná je tvá čára).', 'By the voxels the model passes here (your line counts).')); }
 else W.push(T2('Díl nemá voxely, průchod modelem nelze zkontrolovat.', 'The piece has no voxels, the passage through the model cannot be checked.'));
 return { ok: !R.length, R, W, len, hit }; }
const RGB = c => !c.ok ? '239,107,91' : c.W.length ? '251,176,64' : '98,210,120';
function fit() { const p = WK.pieces[pid], w = cv2.clientWidth || 600, hh = cv2.clientHeight || 600, m = 18; V.s = Math.max(2, Math.min(w / (p.nx + 2 * m), hh / (p.nz + 2 * m))); V.ox = (w - p.nx * V.s) / 2; V.oy = (hh - p.nz * V.s) / 2; need = true; }
function ui() {
 top.innerHTML = ''; const sel = h('select', 'padding:5px;background:#1b1d20;color:#ddd;border:1px solid #444'); ids.forEach(i => { const o = h('option', '', i); o.value = i; if (i === pid) o.selected = true; sel.appendChild(o); }); sel.onchange = () => { pid = sel.value; lv = 1; ghost = null; fit(); ui(); pneed = true; };
 top.append(h('b', '', T2('Díly: žebříky', 'Pieces: ladders')), sel); top.appendChild(Bt(T2('Velké 3D', 'Big 3D'), () => { big = !big; layoutNow(); ui(); }, big)); top.appendChild(Bt(T2('Zpět (Z)', 'Undo (Z)'), doUndo)); top.appendChild(Bt(T2('Zavřít (Esc)', 'Close (Esc)'), close)); top.appendChild(stat);
 left.innerHTML = ''; const L = WK.pieces[pid].levels;
 left.appendChild(h('div', 'font-weight:bold;margin:4px 0', T2('Patro (vršek žebříku)', 'Level (top of the ladder)')));
 L.forEach((x, k) => { if (k > 0) left.appendChild(Bt(lvName(k), () => { lv = k; ghost = null; ui(); need = true; pneed = true; }, lv === k)); });
 left.appendChild(h('div', 'color:#c9a6ff;margin-top:8px', T2('Táhni čáru podel hrany podlahy: je to ROZSAH míst, kam se může žebřík postavit (střed vršku žebříku kdekoli na čáře). Po puštění se rozsah uloží.', 'Drag a line along the edge of the floor: it is the RANGE of places where a ladder may stand (the centre of the top anywhere on the line). The range is saved when you let go.')));
 left.appendChild(h('div', 'color:#f0a050;margin-top:6px', T2('PATA se kreslí sáma (oranžově, o patro níž, na straně bez podlahy patra, odsazení 2 cm). Odsazení jde v seznamu vpravo přepsat nebo přehodit.', 'The FOOT draws itself (orange, one level down, on the side where the level has no floor, offset 2 cm). The offset can be typed or flipped in the list on the right.')));
 left.appendChild(h('div', 'color:#9aa;margin-top:6px', T2('Platí to, co nakreslíš. Kontroly jen varují (oranžově) a nic neblokují: vršek mimo podlahu, pata mimo zem, nebo že model podle voxelů tudy prochází (červený bod).', 'What you draw counts. The checks only warn (orange) and block nothing: top off the floor, foot off the ground, or the model passing by the voxels (red dot).')));
 const m = h('div', 'margin-top:8px;min-height:40px;white-space:pre-wrap;color:' + (ghost && (!ghost.ok || ghost.W.length) ? '#fbb040' : '#6fd08c'), ghost ? (ghost.ok ? (ghost.W.length ? ghost.W.join('\n') : T2('OK', 'OK')) + '\n' + T2('Délka žebříku ', 'Ladder length ') + (ghost.len / IN).toFixed(2) + '″' : ghost.R.join('\n')) : note); left.appendChild(m);
 const r3 = h('label', 'display:block;margin-top:10px'), cb = h('input'); cb.type = 'checkbox'; cb.checked = showPrev; cb.onchange = () => { showPrev = cb.checked; layoutNow(); }; r3.append(cb, h('span', '', ' ' + T2('3D náhled s texturou', '3D preview with texture'))); left.appendChild(r3);
 left.appendChild(h('div', 'color:#9aa;margin-top:8px', T2('Šedý proužek mezi plánem a 3D: táhni ho pro změnu velikosti. Plán: kolečko = zoom, pravé tlačítko nebo mezerník + tah = posun. 3D: tah = otáčení, kolečko = zoom. Esc = zrušit rozkreslenou čáru, pak zavřít.', 'The grey bar between the plan and the 3D view: drag it to resize. Plan: wheel = zoom, right button or space + drag = pan. 3D: drag = turn, wheel = zoom. Esc = cancel the line, then close.')));
 lists(); }
function lists() { right.innerHTML = ''; right.appendChild(h('div', 'font-weight:bold;margin-bottom:4px', T2('Uložené rozsahy (tento díl)', 'Saved ranges (this piece)')));
 const a = SP(pid); if (!a.length) right.appendChild(h('div', 'color:#9aa', T2('Zatím žádné.', 'None yet.')));
 a.forEach((s, i) => { const c = check(s.lv, s.top, footOf(s)), row = h('div', 'border:1px solid rgb(' + RGB(c) + ');padding:4px;margin:3px 0'); row.append(h('span', '', (i + 1) + '. ' + lvName(s.lv) + ' · ' + T2('rozsah ', 'range ') + (dist(s.top) / IN).toFixed(1) + '″ · ' + (c.len / IN).toFixed(2) + '″ ' + (!c.ok ? '✖' : c.W.length ? '⚠' : '✔') + ' '), Bt('✖', () => { undo.push({ k: 'del', pid, s, i }); a.splice(i, 1); save(); lists(); need = true; pneed = true; }), Bt('◎', () => { lv = s.lv; const m2 = mid2(s.top); V.s = Math.max(V.s, 14); V.ox = cv2.clientWidth / 2 - m2[0] / CELL * V.s; V.oy = cv2.clientHeight / 2 - m2[1] / CELL * V.s; ui(); need = true; pneed = true; }));
  const o = h('div', 'margin-top:3px'), inp = h('input', 'width:62px'); inp.type = 'number'; inp.step = 0.1; inp.value = +s.off.toFixed(2); inp.onchange = () => { const v = parseFloat(inp.value); if (isFinite(v)) { s.off = v; save(); lists(); need = true; pneed = true; } };
  o.append(h('span', '', T2('odsazení paty ', 'foot offset ')), inp, h('span', '', ' cm '), Bt('⇄', () => { s.off = -s.off; save(); lists(); need = true; pneed = true; })); row.appendChild(o);
  if (c.W.length || c.R.length) row.appendChild(h('div', 'color:#fbb040;font-size:11px', c.R.concat(c.W).join(' '))); right.appendChild(row); });
 right.appendChild(h('div', 'font-weight:bold;margin:12px 0 4px', T2('Uložení', 'Saving')));
 right.appendChild(h('div', 'color:#9aa;margin-bottom:4px', T2('Změny jsou v prohlížeči. Stáhni volkus-ladder-spots.json a pošli mi ho (nebo ho nahraj do content/kt3/killzones/).', 'Changes stay in this browser. Download volkus-ladder-spots.json and send it to me (or upload it to content/kt3/killzones/).')));
 right.appendChild(Bt(T2('Stáhnout JSON', 'Download JSON'), download)); right.appendChild(Bt(T2('Kopírovat', 'Copy'), copy));
 const f = h('input'); f.type = 'file'; f.accept = '.json'; f.style.display = 'none'; f.onchange = () => { const r = new FileReader(); r.onload = () => { try { imp(JSON.parse(r.result)); } catch (e) { toast(T2('Neplatný soubor', 'Invalid file')); } }; if (f.files[0]) r.readAsText(f.files[0]); }; right.appendChild(f); right.appendChild(Bt(T2('Načíst soubor', 'Load file'), () => f.click()));
 right.appendChild(Bt(T2('Smazat vše u tohoto dílu', 'Clear this piece'), () => { if (confirm(T2('Opravdu smazat všechny rozsahy tohoto dílu?', 'Really clear all ranges of this piece?'))) { D.pieces[pid] = []; undo = []; save(); lists(); need = true; pneed = true; } })); }
function expo() { const out = { version: 3, cellCm: CELL, note: 'ladderSpots per piece: level = index of the floor of the TOP, top = line along the edge = the RANGE of the centre of the top of a ladder (the ladder may stand anywhere on it), foot = the top line moved by offsetCm along its left normal (-dz, dx)/length to where the foot stands one level down (ground); cm in the frame of the piece (as volkus-walk.js); warnings = automatic checks that the author overrode', pieces: {} };
 const sv = pid; for (const id of Object.keys(D.pieces)) { const p = WK.pieces[id]; if (!p || !D.pieces[id].length) continue; pid = id; out.pieces[id] = { nx: p.nx, nz: p.nz, ladderSpots: D.pieces[id].map(s => { const F = footOf(s), c = check(s.lv, s.top, F); return { level: s.lv, yCm: p.levels[s.lv].yCm, footYCm: p.levels[0].yCm, top: { a: s.top[0], b: s.top[1] }, foot: { a: F[0].map(v => +v.toFixed(2)), b: F[1].map(v => +v.toFixed(2)) }, offsetCm: +s.off.toFixed(2), warnings: c.W }; }) }; } pid = sv; return out; }
function download() { const b = new Blob([JSON.stringify(expo())], { type: 'application/json' }), a = h('a'); a.href = URL.createObjectURL(b); a.download = 'volkus-ladder-spots.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function copy() { const s = JSON.stringify(expo()); try { navigator.clipboard.writeText(s).then(() => toast(T2('Zkopírováno', 'Copied')), () => toast(T2('Nelze kopírovat, použij Stáhnout', 'Cannot copy, use Download'))); } catch (e) { toast(T2('Nelze kopírovat, použij Stáhnout', 'Cannot copy, use Download')); } }
function imp(j) { for (const id of Object.keys(j.pieces || {})) { if (!WK.pieces[id]) continue; D.pieces[id] = (j.pieces[id].ladderSpots || []).map(s => { const T = [s.top.a, s.top.b]; let o = s.offsetCm; if (o === undefined) { const dx = T[1][0] - T[0][0], dz = T[1][1] - T[0][1], L = Math.hypot(dx, dz) || 1e-9; o = (s.foot.a[0] - T[0][0]) * (-dz / L) + (s.foot.a[1] - T[0][1]) * (dx / L); } return { lv: s.level, top: T, off: o }; }); } save(); ui(); need = true; pneed = true; toast(T2('Načteno', 'Loaded')); }
function doUndo() { const u = undo.pop(); if (!u) return; if (u.k === 'add') { const a = SP(u.pid), i = a.indexOf(u.s); if (i >= 0) a.splice(i, 1); } else if (u.k === 'del') SP(u.pid).splice(Math.min(u.i, SP(u.pid).length), 0, u.s); save(); lists(); need = true; pneed = true; }
for (const id of Object.keys(D.pieces)) D.pieces[id] = (D.pieces[id] || []).map(s => { if (s.off === undefined && s.foot) { const dx = s.top[1][0] - s.top[0][0], dz = s.top[1][1] - s.top[0][1], L = Math.hypot(dx, dz) || 1e-9; return { lv: s.lv, top: s.top, off: (s.foot[0][0] - s.top[0][0]) * (-dz / L) + (s.foot[0][1] - s.top[0][1]) * (dx / L) }; } return s; });
// ---- plan ----
const col = (r, g, b) => 0xff000000 | (b << 16) | (g << 8) | r;
const sx = c => V.ox + c / CELL * V.s, sz = c => V.oy + c / CELL * V.s;
function line(a, b, c, w, dash) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(sx(a[0]), sz(a[1])); ctx.lineTo(sx(b[0]), sz(b[1])); ctx.stroke(); ctx.setLineDash([]); }
// the range: a faint band between the top line and the foot line and the two lines (no ladder model)
function strip(T, F, rgb, w) { ctx.fillStyle = 'rgba(' + rgb + ',0.12)'; ctx.beginPath(); ctx.moveTo(sx(T[0][0]), sz(T[0][1])); ctx.lineTo(sx(T[1][0]), sz(T[1][1])); ctx.lineTo(sx(F[1][0]), sz(F[1][1])); ctx.lineTo(sx(F[0][0]), sz(F[0][1])); ctx.closePath(); ctx.fill(); line(T[0], F[0], 'rgba(' + rgb + ',0.8)', 1, [4, 3]); line(T[1], F[1], 'rgba(' + rgb + ',0.8)', 1, [4, 3]); line(T[0], T[1], '#c79cff', w || 3); line(F[0], F[1], '#f0a050', w || 3); }
function draw() { if (big) return; const w = cv2.width = cv2.clientWidth, hh = cv2.height = cv2.clientHeight, I = info(pid), p = I.p; ctx.fillStyle = '#0d0e10'; ctx.fillRect(0, 0, w, hh);
 if (off.width !== p.nx || off.height !== p.nz) { off.width = p.nx; off.height = p.nz; } const id = octx.createImageData(p.nx, p.nz), d = new Uint32Array(id.data.buffer), base = I.base[lv]; for (let i = 0; i < d.length; i++) d[i] = base[i] !== 255 ? col(52, 124, 82) : 0; octx.putImageData(id, 0, 0);
 ctx.imageSmoothingEnabled = false; ctx.drawImage(off, V.ox, V.oy, p.nx * V.s, p.nz * V.s);
 ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.beginPath(); const st = IN / CELL, g0 = -Math.ceil(18 / st) * st; for (let x = g0; x <= p.nx + 18; x += st) { ctx.moveTo(V.ox + x * V.s, 0); ctx.lineTo(V.ox + x * V.s, hh); } for (let z = g0; z <= p.nz + 18; z += st) { ctx.moveTo(0, V.oy + z * V.s); ctx.lineTo(w, V.oy + z * V.s); } ctx.stroke(); ctx.strokeStyle = '#555'; ctx.strokeRect(V.ox, V.oy, p.nx * V.s, p.nz * V.s);
 ctx.font = '11px sans-serif'; const dot = (hit, r) => { if (!hit) return; ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(sx(hit[0]), sz(hit[1]), r, 0, 7); ctx.fill(); };
 SP(pid).forEach((s, i) => { if (s.lv !== lv) return; const F = footOf(s), c = check(s.lv, s.top, F); strip(s.top, F, RGB(c)); dot(c.hit, 4); ctx.fillStyle = '#fff'; ctx.fillText(String(i + 1), sx(s.top[0][0]) + 4, sz(s.top[0][1]) - 4); });
 if (drag && drag.kind === 'top' && ghost) { strip([drag.a, drag.b], ghost.F, RGB(ghost), 3); dot(ghost.hit, 6); }
 if (hover) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx(hover[0]) - 12, sz(hover[1])); ctx.lineTo(sx(hover[0]) + 12, sz(hover[1])); ctx.moveTo(sx(hover[0]), sz(hover[1]) - 12); ctx.lineTo(sx(hover[0]), sz(hover[1]) + 12); ctx.stroke(); } }
// ---- 3D preview ----
function plOf(id) { let e = null; try { e = LAYOUT.find(x => x.id === id); } catch (_) { e = null; } if (!e) return null; const p = WK.pieces[id]; let q = null; try { q = placementOf(VOLKUS.features.find(x => x.id === id), e); } catch (_) { q = null; }
 const wCm = (q && q.wCm) || e.wCm || p.footprintCm[0], hCm = (q && q.hCm) || e.hCm || p.footprintCm[1], gw = p.nx * CELL, odd = Math.abs(gw - p.footprintCm[1]) < Math.abs(gw - p.footprintCm[0]) - 1e-6; return { id, x: e.x, y: e.y, rot: e.rot || 0, wCm, hCm, odd }; }
function fromCm(pl, X, Z) { const a = pl.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), lx = pl.odd ? pl.wCm / 2 - Z : X - pl.wCm / 2, lz = pl.odd ? X - pl.hCm / 2 : Z - pl.hCm / 2, ix = lx / IN, iz = lz / IN; return [pl.x + ix * c - iz * s, pl.y + ix * s + iz * c]; }
pcv.addEventListener('pointerdown', e => { pcv.setPointerCapture(e.pointerId); pdrag = { x: e.clientX, y: e.clientY, yaw: PV.yaw, pitch: PV.pitch }; pcv.style.cursor = 'grabbing'; });
pcv.addEventListener('pointermove', e => { if (!pdrag) return; PV.yaw = pdrag.yaw + (e.clientX - pdrag.x) * 0.008; PV.pitch = Math.min(1.5, Math.max(0.25, pdrag.pitch + (e.clientY - pdrag.y) * 0.006)); pneed = true; });
const pend2 = () => { pdrag = null; pcv.style.cursor = 'grab'; }; pcv.addEventListener('pointerup', pend2); pcv.addEventListener('pointercancel', pend2);
pcv.addEventListener('wheel', e => { e.preventDefault(); PV.dist = Math.min(40, Math.max(3, PV.dist * Math.exp(e.deltaY * 0.001))); pneed = true; }, { passive: false });
// square render buffers (pixel buffers, z-buffer and the sky of the game for one size), made once per size
const pc = { S: 0 };
function prevBuf(S) { if (pc.S !== S) { pc.S = S; pc.img = cx.createImageData(S, S); pc.buf32 = new Uint32Array(pc.img.data.buffer); pc.zb = new Float32Array(S * S); const sW = W, sH = H; W = S; H = S; try { pc.BG = buildBG(); } finally { W = sW; H = sH; } } return pc; }
function renderPrev(t) { if (!pneed || !(showPrev || big) || t - lastP < 120) return; pneed = false; lastP = t;
 const w = pcv.width = pcv.clientWidth, hh = pcv.height = pcv.clientHeight; if (w < 10 || hh < 10) return; pctx.fillStyle = '#111'; pctx.fillRect(0, 0, w, hh); pctx.font = '13px sans-serif';
 const pl = plOf(pid), gc = document.getElementById('cv');
 if (!pl || !gc) { pctx.fillStyle = '#9aa'; pctx.fillText(T2('3D náhled není k dispozici (díl není v aktuálním rozložení).', '3D preview not available (the piece is not in the current layout).'), 14, 24); return; }
 const p = WK.pieces[pid], Lv = p.levels[lv], G = p.levels[0], c = fromCm(pl, p.nx * CELL / 2, p.nz * CELL / 2), S = Math.max(360, Math.min(1000, Math.floor(Math.min(w, hh))));
 const sv = { W, H, FOC, img, buf32, zb, BG, cw: gc.width, ch: gc.height, m: mode, s: typeof SHOWM !== 'undefined' ? SHOWM : null };
 try {
  const b = prevBuf(S); gc.width = S; gc.height = S; W = S; H = S; FOC = S * 1.12; img = b.img; buf32 = b.buf32; zb = b.zb; BG = b.BG; mode = 'editor'; if (sv.s !== null) SHOWM = true;
  Object.assign(CAM, { yaw: PV.yaw, pitch: PV.pitch, dist: PV.dist, T: [c[0], c[1], Lv.yCm / IN] }); paint(performance.now());
  const k = Math.min(w / S, hh / S), ox = (w - S * k) / 2, oy = (hh - S * k) / 2; pctx.imageSmoothingQuality = 'high'; pctx.drawImage(gc, ox, oy, S * k, S * k);
  const B = basis(), P3 = (X, Z, y) => { const bb = fromCm(pl, X, Z); const q = proj([bb[0], bb[1], y], B); return [ox + q[0] * k, oy + q[1] * k, q[2]]; };
  const seg = (a, b2, c2, lw) => { if (a[2] < 0.4 || b2[2] < 0.4) return; pctx.strokeStyle = c2; pctx.lineWidth = lw; pctx.beginPath(); pctx.moveTo(a[0], a[1]); pctx.lineTo(b2[0], b2[1]); pctx.stroke(); };
  const yT = Lv.yCm / IN + 0.02, yF = G.yCm / IN + 0.02;
  // the range: a thin band between the top line and the foot line (no ladder model)
  const band = (T, F, rgb, lw) => { const t0 = P3(T[0][0], T[0][1], yT), t1 = P3(T[1][0], T[1][1], yT), f0 = P3(F[0][0], F[0][1], yF), f1 = P3(F[1][0], F[1][1], yF);
   if ([t0, t1, f0, f1].some(q => q[2] < 0.4)) return; pctx.fillStyle = 'rgba(' + rgb + ',0.16)'; pctx.beginPath(); pctx.moveTo(t0[0], t0[1]); pctx.lineTo(t1[0], t1[1]); pctx.lineTo(f1[0], f1[1]); pctx.lineTo(f0[0], f0[1]); pctx.closePath(); pctx.fill();
   seg(t0, f0, 'rgb(' + rgb + ')', 1); seg(t1, f1, 'rgb(' + rgb + ')', 1); seg(t0, t1, '#c79cff', lw); seg(f0, f1, '#f0a050', lw); };
  const hitDot = hh2 => { if (!hh2) return; const q = P3(hh2[0], hh2[1], hh2[2] / MMIN); if (q[2] < 0.4) return; pctx.fillStyle = '#ff2020'; pctx.beginPath(); pctx.arc(q[0], q[1], 6, 0, 7); pctx.fill(); pctx.strokeStyle = '#fff'; pctx.lineWidth = 2; pctx.stroke(); };
  SP(pid).forEach(s => { if (s.lv !== lv) return; const F = footOf(s), c2 = check(s.lv, s.top, F); band(s.top, F, RGB(c2), 3); hitDot(c2.hit); });
  if (drag && drag.kind === 'top' && ghost) { band([drag.a, drag.b], ghost.F, '255,255,255', 3); hitDot(ghost.hit); }
  if (hover && !big) { const q = P3(hover[0], hover[1], Lv.yCm / IN + 0.03); if (q[2] > 0.4) { pctx.strokeStyle = '#ffd23f'; pctx.fillStyle = '#ffd23f'; pctx.lineWidth = 2; pctx.beginPath(); pctx.arc(q[0], q[1], 5, 0, 7); pctx.fill(); pctx.beginPath(); pctx.moveTo(q[0] - 14, q[1]); pctx.lineTo(q[0] + 14, q[1]); pctx.moveTo(q[0], q[1] - 14); pctx.lineTo(q[0], q[1] + 14); pctx.stroke(); } }
  pctx.fillStyle = 'rgba(255,255,255,0.75)'; pctx.fillText(pid + ' · ' + lvName(lv), 10, hh - 10);
 } catch (e) { pctx.fillStyle = '#ef6b5b'; pctx.fillText(String(e && e.message || e), 14, 24); }
 finally { gc.width = sv.cw; gc.height = sv.ch; W = sv.W; H = sv.H; FOC = sv.FOC; img = sv.img; buf32 = sv.buf32; zb = sv.zb; BG = sv.BG; mode = sv.m; if (sv.s !== null) SHOWM = sv.s; dirty = true; } }
function loop() { if (ov.style.display === 'none') return; if (need) { need = false; try { draw(); } catch (e) {} } try { renderPrev(performance.now()); } catch (e) {} requestAnimationFrame(loop); }
// ---- editing ----
const pt = e => { const r = cv2.getBoundingClientRect(); return [(e.clientX - r.left - V.ox) / V.s * CELL, (e.clientY - r.top - V.oy) / V.s * CELL]; };
function ghostFor(T) { const o = autoOff(lv, T), F = footFrom(T, o), c = check(lv, T, F); return { F, off: o, ...c }; }
cv2.addEventListener('contextmenu', e => e.preventDefault());
cv2.addEventListener('pointerdown', e => { cv2.setPointerCapture(e.pointerId); const q = pt(e);
 if (e.button === 1 || e.button === 2 || space) { drag = { kind: 'pan', x: e.clientX, y: e.clientY, ox: V.ox, oy: V.oy }; return; } drag = { kind: 'top', a: q, b: q }; ghost = null; need = true; });
cv2.addEventListener('pointermove', e => { const q = pt(e); hover = q; stat.textContent = 'x ' + q[0].toFixed(2) + ' cm · z ' + q[1].toFixed(2) + ' cm';
 if (drag) { if (drag.kind === 'pan') { V.ox = drag.ox + e.clientX - drag.x; V.oy = drag.oy + e.clientY - drag.y; } else if (drag.kind === 'top') { drag.b = q; if (Math.hypot(q[0] - drag.a[0], q[1] - drag.a[1]) > 0.6) ghost = ghostFor([drag.a, q]); else ghost = null; } } need = true; pneed = true; });
cv2.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; const q = pt(e);
 if (d.kind === 'top') { if (Math.hypot(q[0] - d.a[0], q[1] - d.a[1]) > 0.6) { const T = [d.a, q], g = ghostFor(T); ghost = g; if (g.ok) { const s = { lv, top: T.map(a => [+a[0].toFixed(2), +a[1].toFixed(2)]), off: +g.off.toFixed(2) }; SP(pid).push(s); undo.push({ k: 'add', pid, s }); save(); note = T2('Uloženo.', 'Saved.'); } } else ghost = null; ui(); }
 need = true; pneed = true; });
cv2.addEventListener('wheel', e => { e.preventDefault(); const r = cv2.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, k = Math.exp(-e.deltaY * 0.0015), s2 = Math.max(1.5, Math.min(60, V.s * k)), f = s2 / V.s; V.ox = mx - (mx - V.ox) * f; V.oy = my - (my - V.oy) * f; V.s = s2; need = true; }, { passive: false });
addEventListener('keydown', e => { if (ov.style.display === 'none') return; const t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return; const k = e.key.toLowerCase();
 if (k === 'escape') { e.stopPropagation(); if (drag && drag.kind === 'top') { drag = null; ghost = null; need = true; pneed = true; } else if (big) { big = false; layoutNow(); ui(); } else close(); } else if (k === ' ') { space = true; e.preventDefault(); } else if (k === 'z') { doUndo(); e.preventDefault(); } }, true);
addEventListener('keyup', e => { if (e.key === ' ') space = false; });
addEventListener('resize', () => { if (ov.style.display !== 'none') { fit(); pneed = true; } });
function open() { try { savedCam = JSON.parse(JSON.stringify(CAM)); } catch (e) { savedCam = null; } if (!WK.pieces[pid] || WK.pieces[pid].levels.length < 2) pid = ids[0]; lv = Math.min(lv, WK.pieces[pid].levels.length - 1) || 1; ghost = null; note = ''; big = false; ov.style.display = 'flex'; ui(); layoutNow(); loop(); }
function close() { ov.style.display = 'none'; drag = null; pdrag = null; gdrag = false; if (savedCam) { try { Object.assign(CAM, savedCam); } catch (e) {} savedCam = null; } dirty = true; try { render(); } catch (e) {} }
// the button "Pieces" in the panel of the terrain models (not the terrain editor)
const _rm = renderModels; renderModels = function (P, add, hd) { _rm(P, add, hd); try { if (typeof opMode !== 'undefined' && opMode) return; hd(T2('Díly (žebříky)', 'Pieces (ladders)')); add(btn(T2('Díly', 'Pieces'), open)); } catch (e) {} };
})();
