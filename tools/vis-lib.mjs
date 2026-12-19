// Voxel model of a terrain piece for 3D line of sight (tools/build-vis.mjs). The surface of the mesh is sampled densely and every cube it passes
// through is set. Index of a cube: (iy * nz + iz) * nx + ix; bit k is bit (k & 7) of byte (k >> 3).
export function voxelize(pos, tri, ext, cs) {
  const nx = Math.max(1, Math.ceil(ext[0] / cs)), ny = Math.max(1, Math.ceil(ext[1] / cs)), nz = Math.max(1, Math.ceil(ext[2] / cs)), bits = new Uint8Array(Math.ceil(nx * ny * nz / 8));
  const mark = (x, y, z) => { const ix = Math.min(nx - 1, Math.max(0, Math.floor(x / cs))), iy = Math.min(ny - 1, Math.max(0, Math.floor(y / cs))), iz = Math.min(nz - 1, Math.max(0, Math.floor(z / cs))), k = (iy * nz + iz) * nx + ix; bits[k >> 3] |= 1 << (k & 7); };
  for (let k = 0; k < tri.length; k += 3) {
    const A = tri[k] * 3, B = tri[k + 1] * 3, C = tri[k + 2] * 3, ax = pos[A], ay = pos[A + 1], az = pos[A + 2];
    const ux = pos[B] - ax, uy = pos[B + 1] - ay, uz = pos[B + 2] - az, vx = pos[C] - ax, vy = pos[C + 1] - ay, vz = pos[C + 2] - az;
    const L = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(vx - ux, vy - uy, vz - uz)), n = Math.max(1, Math.ceil(L / (cs * 0.35)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const s = i / n, t = j / n; mark(ax + ux * s + vx * t, ay + uy * s + vy * t, az + uz * s + vz * t); }
  }
  return { nx, ny, nz, bits };
}
// Zero bytes are stored as 0 + LEB128 run length, all other bytes as they are; the result is base64.
export function rleEncode(bits) {
  const o = []; let i = 0;
  while (i < bits.length) {
    if (bits[i] === 0) { let j = i; while (j < bits.length && bits[j] === 0) j++; o.push(0); let n = j - i; do { const b = n & 127; n = Math.floor(n / 128); o.push(n ? b | 128 : b); } while (n); i = j; } else o.push(bits[i++]);
  }
  return Buffer.from(o).toString('base64');
}
