// Eyes: every operative whose model has confirmed eyes in the model editor gets o.eye = {x, y, h} (inches: offset from the centre of the base and height above its floor), so the 3D line of sight of the engine
// (walkworld.js) starts at the head of the model.
{
const eyeOf = o => { try { const nv = (OPLIB[o.typeId] || []).length, v = nv ? opVariant(o) % nv : 0, c = OPCAL[v ? o.typeId + '#' + v : o.typeId] || (v && OPCAL[o.typeId]) || null; return c && c.eyeOk && isFinite(c.eh) ? { x: (c.ex || 0) / 25.4, y: (c.ez || 0) / 25.4, h: c.eh / 25.4 } : null; } catch (e) { return null; } };
function eyes(s) { if (!s || !s.operatives) return; for (const o of Object.values(s.operatives)) { const e = eyeOf(o); if (e) { if (!o.eye || o.eye.x !== e.x || o.eye.y !== e.y || o.eye.h !== e.h) o.eye = e; } else if (o.eye) delete o.eye; } }
const _r = render; render = function () { try { eyes(S); } catch (e) {} return _r.apply(this, arguments); };
}
