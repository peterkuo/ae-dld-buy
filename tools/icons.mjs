// Bespoke Dubai property arch & geometric emblem icon for ae-dld-buy.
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

function isIconInk(nx, ny) {
  // Normalized coordinates [-1, 1] x [-1, 1]
  // Outer rounded frame border
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);
  const inOuter = Math.max(ax, ay) < 0.72;
  const inInner = Math.max(ax, ay) < 0.62;
  if (inOuter && !inInner && (ax + ay) < 1.34) return true;

  // Architectural pitched/stepped Dubai tower + arch silhouette inside
  // Stepped tower spire & roof
  if (ny >= -0.46 && ny < -0.28 && ax < 0.045) return true;
  if (ny >= -0.28 && ny < -0.10 && ax < 0.16) return true;
  if (ny >= -0.10 && ny < 0.44 && ax < 0.34) {
    // Cutout pointed arch doorway inside lower block
    if (ny > 0.06 && ax < 0.14) {
      const archY = 0.14 - Math.sqrt(Math.max(0, 0.14 * 0.14 - ax * ax));
      if (ny > archY + 0.05) return false;
    }
    return true;
  }
  // Base plinth line
  if (ny >= 0.42 && ny <= 0.48 && ax < 0.46) return true;
  return false;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = ((x + 0.5) / n) * 2 - 1;
      const ny = ((y + 0.5) / n) * 2 - 1;
      const ink = isIconInk(nx, ny);
      data.writeUIntBE(ink ? 0xf5f3ec : 0x2f5746, y * (n * 3 + 1) + 1 + x * 3, 3);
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
