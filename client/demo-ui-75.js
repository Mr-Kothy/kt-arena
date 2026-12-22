// Eyes and height: every operative whose model has confirmed eyes in the model editor gets o.eye = {x, y, h} (inches: offset from the centre of the base and height above its floor), so the 3D line of sight of the engine
// (walkworld.js) starts at the head of the model.
// Build 192: HEIGHT of the target. An operative whose model is loaded and whose size was set in the model editor (hSet, "Model height (mm)") gets o.heightMm = that height, so the points of the target for the visibility test, the 3D cover and the headroom of the floors use the real
// model. Operatives without a model (or without a set height) keep the default of the engine (a table by the diameter of the base, walkworld.js heightIn).
{
const calOf = o => { try { const nv = (OPLIB[o.typeId] || []).length, v = nv ? opVariant(o) % nv : 0; return OPCAL[v ? o.typeId + '#' + v : o.typeId] || (v && OPCAL[o.typeId]) || null; } catch (e) { return null; } };
const hasModel = o => { try { return (OPLIB[o.typeId] || []).length > 0 || !!OPM[o.typeId]; } catch (e) { return false; } };
const eyeOf = o => { const c = calOf(o); return c && c.eyeOk && isFinite(c.eh) ? { x: (c.ex || 0) / 25.4, y: (c.ez || 0) / 25.4, h: c.eh / 25.4 } : null; };
function eyes(s) { if (!s || !s.operatives) return; for (const o of Object.values(s.operatives)) { const e = eyeOf(o); if (e) { if (!o.eye || o.eye.x !== e.x || o.eye.y !== e.y || o.eye.h !== e.h) o.eye = e; } else if (o.eye) delete o.eye;
  const c = calOf(o); if (c && c.hSet === true && isFinite(c.hMm) && c.hMm >= 5 && hasModel(o)) { if (o.heightMm !== c.hMm) o.heightMm = c.hMm; o.hCal = true; } else if (o.hCal) { delete o.heightMm; delete o.hCal; } } }
const _r = render; render = function () { try { eyes(S); } catch (e) {} return _r.apply(this, arguments); };
}
