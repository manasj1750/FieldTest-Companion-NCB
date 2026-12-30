const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// CRC32 calculation table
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

function createPng(width, height, getPixel) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8); // 8-bit depth
  ihdr.writeUInt8(2, 9); // truecolor RGB
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);
  const ihdrChunk = makeChunk('IHDR', ihdr);

  const raw = Buffer.alloc(height * (1 + width * 3));
  let pos = 0;
  for (let y = 0; y < height; y++) {
    raw[pos++] = 0; // filter type 0: none
    for (let x = 0; x < width; x++) {
      const [r, g, b] = getPixel(x, y);
      raw[pos++] = r;
      raw[pos++] = g;
      raw[pos++] = b;
    }
  }

  const compressed = zlib.deflateSync(raw);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// 5x7 Basic Bitmap Font for rendering readable text onto pixel grid
const FONT = {
  'A': [0x1C, 0x22, 0x22, 0x3E, 0x22, 0x22, 0x22],
  'B': [0x3C, 0x22, 0x22, 0x3C, 0x22, 0x22, 0x3C],
  'C': [0x1E, 0x20, 0x20, 0x20, 0x20, 0x20, 0x1E],
  'D': [0x3C, 0x22, 0x22, 0x22, 0x22, 0x22, 0x3C],
  'E': [0x3E, 0x20, 0x20, 0x3C, 0x20, 0x20, 0x3E],
  'F': [0x3E, 0x20, 0x20, 0x3C, 0x20, 0x20, 0x20],
  'G': [0x1E, 0x20, 0x20, 0x2E, 0x22, 0x22, 0x1E],
  'H': [0x22, 0x22, 0x22, 0x3E, 0x22, 0x22, 0x22],
  'I': [0x1C, 0x08, 0x08, 0x08, 0x08, 0x08, 0x1C],
  'L': [0x20, 0x20, 0x20, 0x20, 0x20, 0x20, 0x3E],
  'M': [0x22, 0x36, 0x2A, 0x22, 0x22, 0x22, 0x22],
  'N': [0x22, 0x32, 0x2A, 0x26, 0x22, 0x22, 0x22],
  'O': [0x1C, 0x22, 0x22, 0x22, 0x22, 0x22, 0x1C],
  'P': [0x3C, 0x22, 0x22, 0x3C, 0x20, 0x20, 0x20],
  'R': [0x3C, 0x22, 0x22, 0x3C, 0x24, 0x22, 0x22],
  'S': [0x1E, 0x20, 0x20, 0x1C, 0x02, 0x02, 0x3C],
  'T': [0x3E, 0x08, 0x08, 0x08, 0x08, 0x08, 0x08],
  'U': [0x22, 0x22, 0x22, 0x22, 0x22, 0x22, 0x1C],
  'V': [0x22, 0x22, 0x22, 0x22, 0x14, 0x14, 0x08],
  'W': [0x22, 0x22, 0x22, 0x2A, 0x2A, 0x36, 0x22],
  'X': [0x22, 0x14, 0x08, 0x08, 0x14, 0x22, 0x22],
  'Y': [0x22, 0x22, 0x14, 0x08, 0x08, 0x08, 0x08],
  'Z': [0x3E, 0x02, 0x04, 0x08, 0x10, 0x20, 0x3E],
  '0': [0x1C, 0x22, 0x26, 0x2A, 0x32, 0x22, 0x1C],
  '1': [0x08, 0x18, 0x08, 0x08, 0x08, 0x08, 0x1C],
  '2': [0x1C, 0x22, 0x02, 0x0C, 0x10, 0x20, 0x3E],
  '3': [0x1C, 0x22, 0x02, 0x0C, 0x02, 0x22, 0x1C],
  '4': [0x04, 0x0C, 0x14, 0x24, 0x3E, 0x04, 0x04],
  '5': [0x3E, 0x20, 0x3C, 0x02, 0x02, 0x22, 0x1C],
  '6': [0x1C, 0x20, 0x20, 0x3C, 0x22, 0x22, 0x1C],
  '7': [0x3E, 0x02, 0x04, 0x08, 0x10, 0x10, 0x10],
  '8': [0x1C, 0x22, 0x22, 0x1C, 0x22, 0x22, 0x1C],
  '9': [0x1C, 0x22, 0x22, 0x1E, 0x02, 0x02, 0x1C],
  '-': [0x00, 0x00, 0x00, 0x3E, 0x00, 0x00, 0x00],
  ':': [0x00, 0x0C, 0x0C, 0x00, 0x0C, 0x0C, 0x00],
  '.': [0x00, 0x00, 0x00, 0x00, 0x00, 0x0C, 0x0C],
  ' ': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
  '|': [0x08, 0x08, 0x08, 0x08, 0x08, 0x08, 0x08],
  '#': [0x14, 0x14, 0x3E, 0x14, 0x3E, 0x14, 0x14],
};

function renderCard(variant) {
  const W = 800;
  const H = 600;
  // Initialize pixel buffer with slate workbench color
  const buffer = new Uint8Array(W * H * 3);

  function setPixel(x, y, r, g, b) {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const idx = (y * W + x) * 3;
    buffer[idx] = r;
    buffer[idx + 1] = g;
    buffer[idx + 2] = b;
  }

  function fillRect(x, y, w, h, r, g, b) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        setPixel(px, py, r, g, b);
      }
    }
  }

  function drawText(str, startX, startY, scale, r, g, b) {
    let curX = startX;
    const text = str.toUpperCase();
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const glyph = FONT[char] || FONT[' '];
      for (let row = 0; row < 7; row++) {
        const bits = glyph[row];
        for (let col = 0; col < 6; col++) {
          if ((bits >> (5 - col)) & 1) {
            fillRect(curX + col * scale, startY + row * scale, scale, scale, r, g, b);
          }
        }
      }
      curX += 7 * scale;
    }
  }

  // 1. Fill background workbench
  fillRect(0, 0, W, H, 226, 232, 240); // slate-200

  // 2. Draw Main Field Test Plastic Card / Cassette (White with subtle bevel)
  fillRect(70, 40, 660, 520, 255, 255, 255);
  // Card outer border
  for (let px = 70; px < 730; px++) {
    setPixel(px, 40, 148, 163, 184);
    setPixel(px, 559, 148, 163, 184);
  }
  for (let py = 40; py < 560; py++) {
    setPixel(70, py, 148, 163, 184);
    setPixel(729, py, 148, 163, 184);
  }

  // 3. Official Government Banner (Navy Blue Header)
  fillRect(70, 40, 660, 60, 15, 23, 42); // slate-900
  drawText("NARCOTICS CONTROL BUREAU - PRESUMPTIVE TEST STRIP", 90, 55, 2, 255, 255, 255);
  drawText("MINISTRY OF HOME AFFAIRS | EVIDENCE COMPANION STD-V1", 90, 78, 1, 148, 163, 184);

  // 4. Fiducial Corner Targets
  fillRect(80, 110, 15, 3, 30, 41, 59);
  fillRect(80, 110, 3, 15, 30, 41, 59);
  fillRect(705, 110, 15, 3, 30, 41, 59);
  fillRect(717, 110, 3, 15, 30, 41, 59);
  fillRect(80, 535, 15, 3, 30, 41, 59);
  fillRect(80, 523, 3, 15, 30, 41, 59);
  fillRect(705, 535, 15, 3, 30, 41, 59);
  fillRect(717, 523, 3, 15, 30, 41, 59);

  // 5. Left Section: Calibration Card
  fillRect(115, 130, 220, 380, 241, 245, 249); // slate-100
  // Inner border
  for (let px = 115; px < 335; px++) {
    setPixel(px, 130, 203, 213, 225);
    setPixel(px, 509, 203, 213, 225);
  }
  for (let py = 130; py < 510; py++) {
    setPixel(115, py, 203, 213, 225);
    setPixel(334, py, 203, 213, 225);
  }

  drawText("REFERENCE CALIBRATION CARD", 125, 145, 1, 15, 23, 42);
  drawText("ALIGN IN RETICLE BOX 1", 125, 160, 1, 71, 85, 105);

  // Calibration Patches:
  // Patch 1: Ref White (90% D65 calibrated)
  fillRect(135, 185, 180, 55, 238, 238, 238);
  drawText("D65 REF WHITE 90%", 145, 205, 1, 71, 85, 105);

  // Patch 2: 18% Neutral Gray
  fillRect(135, 255, 180, 55, 120, 120, 120);
  drawText("18% NEUTRAL GRAY", 145, 275, 1, 255, 255, 255);

  // Patch 3: Ref Black (3%)
  fillRect(135, 325, 180, 55, 24, 24, 24);
  drawText("REF BLACK 3%", 145, 345, 1, 203, 213, 225);

  // Patch 4: Cyan Spectral Reference
  fillRect(135, 395, 180, 55, 56, 189, 248);
  drawText("CYAN SPECTRAL REF", 145, 415, 1, 15, 23, 42);

  drawText("LOT: CAL-CARD-STD-99", 135, 475, 1, 100, 116, 139);

  // 6. Right Section: Reaction Well / Ampule Housing
  fillRect(380, 130, 310, 380, 248, 250, 252);
  for (let px = 380; px < 690; px++) {
    setPixel(px, 130, 203, 213, 225);
    setPixel(px, 509, 203, 213, 225);
  }
  for (let py = 130; py < 510; py++) {
    setPixel(380, py, 203, 213, 225);
    setPixel(689, py, 203, 213, 225);
  }

  drawText("REACTION WELL / AMPULE", 400, 145, 1, 15, 23, 42);
  drawText("ALIGN IN RETICLE BOX 2", 400, 160, 1, 71, 85, 105);

  // Reaction Well Liquid Colors:
  let wellColor = [226, 232, 240];
  let assayName = "ASSAY: UNKNOWN";
  let statusText = "STATUS: UNREACTED";
  let batchStr = "BATCH: EXP-2026-9281";

  if (variant === 'positive-a') {
    // Cobalt Blue
    wellColor = [29, 78, 216]; // Deep Cobalt Blue (Hue ~214°, Sat ~82%)
    assayName = "ASSAY: SUBSTANCE A COLORIMETRIC SCREEN";
    statusText = "RESULT: DEEP COBALT BLUE EVOLUTION";
    batchStr = "BATCH: EXP-2026-9281 | LOT 04A";
  } else if (variant === 'positive-b') {
    // Marquis Violet
    wellColor = [126, 34, 206]; // Deep Violet (Hue ~288°, Sat ~86%)
    assayName = "ASSAY: SUBSTANCE B COLORIMETRIC SCREEN";
    statusText = "RESULT: DEEP PLUM VIOLET EVOLUTION";
    batchStr = "BATCH: EXP-2026-8814 | LOT 12B";
  } else if (variant === 'negative') {
    // Unreacted Pale Straw Solvent
    wellColor = [254, 243, 199]; // Pale straw (Hue ~48°, Sat ~11%)
    assayName = "ASSAY: GENERAL CHEMICAL CONTROL";
    statusText = "RESULT: CLEAR SOLVENT BASELINE";
    batchStr = "BATCH: EXP-2026-NEG9 | LOT 01C";
  } else if (variant === 'inconclusive') {
    // Turbid muddy brownish
    wellColor = [133, 115, 101]; // Murky brownish (Hue ~32°, Sat ~22%)
    assayName = "ASSAY: MULTI-PURPOSE FIELD SCREEN";
    statusText = "RESULT: AMBIGUOUS TURBID PRECIPITATE";
    batchStr = "BATCH: EXP-2026-INC4 | LOT 08D";
  } else if (variant === 'underexposed') {
    // Underexposed positive A
    wellColor = [10, 30, 95];
    assayName = "ASSAY: SUBSTANCE A (UNDEREXPOSED)";
    statusText = "RESULT: POOR ILLUMINATION TEST";
    batchStr = "BATCH: EXP-2026-DARK | TEST";
  }

  // Draw Circular Ampule Well with Liquid
  const centerX = 535;
  const centerY = 310;
  const radius = 95;
  const radiusSq = radius * radius;

  for (let y = centerY - radius - 5; y <= centerY + radius + 5; y++) {
    for (let x = centerX - radius - 5; x <= centerX + radius + 5; x++) {
      const dx = x - centerX;
      const dy = y - centerY;
      const distSq = dx * dx + dy * dy;
      if (distSq <= radiusSq) {
        if (distSq >= (radius - 5) * (radius - 5)) {
          // Outer well border
          setPixel(x, y, 100, 116, 139);
        } else {
          // Liquid inside
          const rDist = Math.sqrt(distSq) / radius;
          // Add subtle specular highlight
          let r = wellColor[0];
          let g = wellColor[1];
          let b = wellColor[2];
          if (dx < -20 && dy < -20 && rDist < 0.6) {
            r = Math.min(255, r + 45);
            g = Math.min(255, g + 45);
            b = Math.min(255, b + 45);
          }
          setPixel(x, y, r, g, b);
        }
      }
    }
  }

  // Text annotations on right card
  drawText(assayName, 400, 435, 1, 15, 23, 42);
  drawText(statusText, 400, 455, 1, 30, 41, 59);
  drawText(batchStr, 400, 475, 1, 100, 116, 139);

  // 7. Underexposed variant: darken entire image
  if (variant === 'underexposed') {
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] = Math.floor(buffer[i] * 0.22); // reduce to 22% brightness
    }
  }

  return createPng(W, H, (x, y) => {
    const idx = (y * W + x) * 3;
    return [buffer[idx], buffer[idx + 1], buffer[idx + 2]];
  });
}

const cards = [
  { name: '1_Positive_Substance_A_CobaltBlue.png', variant: 'positive-a', desc: 'Presumptive Positive for Substance A (Cobalt Blue Hue ~214°)' },
  { name: '2_Positive_Substance_B_MarquisViolet.png', variant: 'positive-b', desc: 'Presumptive Positive for Substance B (Deep Violet Hue ~288°)' },
  { name: '3_Negative_Control_SolventBaseline.png', variant: 'negative', desc: 'Presumptive Negative Control (Clear solvent baseline, Sat ~11%)' },
  { name: '4_Inconclusive_Murky_Precipitate.png', variant: 'inconclusive', desc: 'Inconclusive Result (Turbid precipitate Hue ~32°, Sat ~22%)' },
  { name: '5_Poor_Lighting_Underexposed.png', variant: 'underexposed', desc: 'Poor Lighting / Low Lux (Triggers Quality: POOR warning)' },
];

const targetDirs = [
  path.join(__dirname, '..', 'public', 'test-cards'),
  path.join(__dirname, '..', 'test-cards'),
];

for (const card of cards) {
  console.log(`Generating ${card.name} (${card.variant})...`);
  const pngData = renderCard(card.variant);
  for (const dir of targetDirs) {
    fs.writeFileSync(path.join(dir, card.name), pngData);
  }
}

// Write README in test-cards
const readmeContent = `# FieldTest Companion Test Images

These high-resolution test cards can be used to test and demonstrate the **FieldTest Companion** application.

## How to Use:
1. **Upload via Browser:**
   - In Step 2 (Camera Capture), click **"Upload Test Photo"** and select any of the images below.
2. **Scan with Physical Camera:**
   - Open any of the test images on your computer screen or mobile phone, point your webcam / phone camera at the screen, and align the reticle frame.
3. **Built-in Demo Presets:**
   - In Step 2, you can also click the built-in preset buttons directly.

## Included Test Cards:
1. **1_Positive_Substance_A_CobaltBlue.png** - Presumptive positive reaction with deep cobalt blue liquid (Hue 214°, Saturation 82%).
2. **2_Positive_Substance_B_MarquisViolet.png** - Presumptive positive reaction with intense violet/purple liquid (Hue 288°, Saturation 86%).
3. **3_Negative_Control_SolventBaseline.png** - Negative control with clear unreacted solvent baseline (Saturation 11%).
4. **4_Inconclusive_Murky_Precipitate.png** - Inconclusive reaction with ambiguous brown/turbid hue (triggers mandatory retest/lab protocol).
5. **5_Poor_Lighting_Underexposed.png** - Extreme low-light condition (triggers "Calibration Quality: POOR" warning).
`;

fs.writeFileSync(path.join(__dirname, '..', 'test-cards', 'README.md'), readmeContent);
fs.writeFileSync(path.join(__dirname, '..', 'public', 'test-cards', 'README.md'), readmeContent);

console.log('All 5 test card images successfully generated!');
