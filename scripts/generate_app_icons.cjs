const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

let crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[i] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4);
  data.copy(chunk, 8);
  const crc = crc32(chunk.subarray(4, 8 + len));
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

function createPngRgba(size) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.writeUInt8(8, 8); // 8-bit depth
  ihdr.writeUInt8(6, 9); // RGBA color type
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);
  const ihdrChunk = makeChunk('IHDR', ihdr);

  const raw = Buffer.alloc(size * (1 + size * 4));
  const center = size / 2;
  const radius = size * 0.44;

  let pos = 0;
  for (let y = 0; y < size; y++) {
    raw[pos++] = 0; // filter 0
    for (let x = 0; x < size; x++) {
      const dx = x - center;
      const dy = y - center;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= radius) {
        // Inside Shield Circle
        if (dist >= radius - 6) {
          // Gold / Cyan Outer Ring
          raw[pos++] = 59;  // R
          raw[pos++] = 130; // G
          raw[pos++] = 246; // B
          raw[pos++] = 255; // A
        } else {
          // Navy Background Gradient
          const grad = Math.min(1, Math.max(0, (y / size)));
          const r = Math.floor(10 + grad * 15);
          const g = Math.floor(25 + grad * 35);
          const b = Math.floor(65 + grad * 60);

          // Center Shield shape
          const inShield = Math.abs(dx) < size * 0.22 && dy > -size * 0.25 && dy < size * 0.28 && (dy < size * 0.05 || Math.abs(dx) < (size * 0.22 - (dy - size * 0.05) * 0.8));

          if (inShield) {
            // Gold Shield Center
            raw[pos++] = 224; // R
            raw[pos++] = 160; // G
            raw[pos++] = 40;  // B
            raw[pos++] = 255; // A
          } else {
            raw[pos++] = r;
            raw[pos++] = g;
            raw[pos++] = b;
            raw[pos++] = 255;
          }
        }
      } else {
        // Transparent outside
        raw[pos++] = 0;
        raw[pos++] = 0;
        raw[pos++] = 0;
        raw[pos++] = 0;
      }
    }
  }

  const compressed = zlib.deflateSync(raw);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const p192 = createPngRgba(192);
const p512 = createPngRgba(512);

fs.writeFileSync(path.join(__dirname, '..', 'public', 'icon-192.png'), p192);
fs.writeFileSync(path.join(__dirname, '..', 'public', 'icon-512.png'), p512);
console.log('App icons generated: icon-192.png and icon-512.png');
