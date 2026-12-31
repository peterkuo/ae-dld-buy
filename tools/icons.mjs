// Dubai DLD Property Fees & LTV emblem icon generator (180, 192, 512 PNG)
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

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n - 0.5;
      const ny = (y + 0.5) / n - 0.5;
      const adx = Math.abs(nx);
      // Deep Dubai emerald-teal backdrop with ivory architectural roof + gold pillar/door
      let color = 0x0f766e;
      const inRoof = ny >= -0.32 && ny <= -0.04 && adx <= (ny + 0.34) * 1.15 && adx >= (ny + 0.25) * 1.15 - 0.09;
      const inWalls = ny > -0.06 && ny <= 0.30 && adx <= 0.28 && adx >= 0.20;
      const inBase = ny >= 0.24 && ny <= 0.30 && adx <= 0.32;
      const inDoor = ny >= 0.04 && ny <= 0.24 && adx <= 0.085;
      const inSpire = ny >= -0.38 && ny <= -0.28 && adx <= 0.03;
      if (inDoor || inSpire) color = 0xf59e0b; // warm gold accent
      else if (inRoof || inWalls || inBase) color = 0xf8fafc; // crisp ivory structure
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
