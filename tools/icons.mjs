// Original geometric 8-axis radar emblem for MBTI Quick.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function mix(a, b, t) {
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
  const g = clamp(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
  const bl = clamp((a & 255) * (1 - t) + (b & 255) * t);
  return (r << 16) | (g << 8) | bl;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function pointInPoly(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1];
    const xj = pts[j][0], yj = pts[j][1];
    const hit = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi);
    if (hit) inside = !inside;
  }
  return inside;
}

mkdirSync('icons', { recursive: true });
const bg = 0x2f5d50;       // calm deep sage
const bgInner = 0x386c5d;  // soft radial lift
const cream = 0xf6f4ee;    // rice-paper strokes
const gridTint = 0x628e81; // subtle octagonal rings
const terra = 0xd2855c;    // warm terracotta node accent

const profileRadii = [0.34, 0.24, 0.30, 0.19, 0.32, 0.22, 0.27, 0.20];

for (const n of [180, 192, 512]) {
  const cx = n / 2;
  const cy = n / 2;
  const outer = n * 0.35;
  const ringR = [outer, outer * 0.62];
  const strokeThin = Math.max(1.2, n * 0.012);
  const strokeMain = Math.max(2.0, n * 0.022);
  const octOuter = Array.from({ length: 8 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 4;
    return [cx + Math.cos(a) * outer, cy + Math.sin(a) * outer];
  });
  const octInner = Array.from({ length: 8 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 4;
    return [cx + Math.cos(a) * ringR[1], cy + Math.sin(a) * ringR[1]];
  });
  const poly = profileRadii.map((r, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 4;
    return [cx + Math.cos(a) * (r * n), cy + Math.sin(a) * (r * n)];
  });

  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dr = Math.hypot(px - cx, py - cy) / (n * 0.65);
      let col = mix(bgInner, bg, Math.min(1, dr));

      // Subtle outer & inner octagons + 4 crossing axes
      let dGrid = Infinity;
      for (let k = 0; k < 8; k++) {
        const nk = (k + 1) % 8;
        dGrid = Math.min(
          dGrid,
          distToSegment(px, py, octOuter[k][0], octOuter[k][1], octOuter[nk][0], octOuter[nk][1]),
          distToSegment(px, py, octInner[k][0], octInner[k][1], octInner[nk][0], octInner[nk][1]),
          distToSegment(px, py, cx, cy, octOuter[k][0], octOuter[k][1])
        );
      }
      if (dGrid < strokeThin + 1) {
        const alpha = Math.max(0, Math.min(1, 1 - (dGrid - strokeThin * 0.5)));
        col = mix(col, gridTint, alpha * 0.85);
      }

      // Translucent filled cognitive profile polygon
      if (pointInPoly(px, py, poly)) {
        col = mix(col, cream, 0.24);
      }

      // Crisp profile border
      let dPoly = Infinity;
      for (let k = 0; k < 8; k++) {
        const nk = (k + 1) % 8;
        dPoly = Math.min(dPoly, distToSegment(px, py, poly[k][0], poly[k][1], poly[nk][0], poly[nk][1]));
      }
      if (dPoly < strokeMain + 1) {
        const alpha = Math.max(0, Math.min(1, 1 - (dPoly - strokeMain * 0.45)));
        col = mix(col, cream, alpha * 0.96);
      }

      // Small corner nodes (dominant axis highlighted in terracotta)
      for (let k = 0; k < 8; k++) {
        const isPrimary = k === 0 || k === 4;
        const nr = n * (isPrimary ? 0.032 : 0.02);
        const dn = Math.hypot(px - poly[k][0], py - poly[k][1]);
        if (dn < nr + 1) {
          const alpha = Math.max(0, Math.min(1, 1 - (dn - nr)));
          col = mix(col, isPrimary ? terra : cream, alpha);
        }
      }

      // Center anchor dot
      const dc = Math.hypot(px - cx, py - cy);
      if (dc < n * 0.024 + 1) {
        const alpha = Math.max(0, Math.min(1, 1 - (dc - n * 0.024)));
        col = mix(col, cream, alpha);
      }

      data.writeUIntBE(col, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-180.png, app-192.png, app-512.png');
