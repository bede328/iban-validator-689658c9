// Fastest Bulk IBAN Checksum Validator.
//
// Single-pass byte scan over the input Buffer:
// - Head-deferred mod-97: only the body (chars after the first four) is
//   accumulated; the head always expands to 6 digits, so at end of line
//   total % 97 == ((body % 97) * 27 + headValue) % 97  (10^6 % 97 == 27).
// - Lazy reduction kept in int32 range: acc is reduced mod 97 only once it
//   passes 21,000,000, so the next step (x100 + 35) can never overflow a
//   signed 32-bit integer and V8 keeps the arithmetic in fast SMI form.
// - Byte tables map digits/letters (both cases) to value and multiplier;
//   anything else is space, LF, or invalid.
// - A line that is certainly invalid is skipped with the native
//   Buffer.indexOf LF search instead of a byte-by-byte scan.
// - Answers are written as bytes into one preallocated Buffer.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
let buf = readFileSync(inDir + '/' + name);
// The spec ends every line with LF; guard anyway so the scan loops below
// can rely on an LF terminator without bounds checks.
if (buf.length > 0 && buf[buf.length - 1] !== 10) {
  buf = Buffer.concat([buf, Buffer.from([10])]);
}
const n = buf.length;

// VAL: digit 0-9, letter 10-35 (both cases). MUL: 10 digit, 100 letter,
// 0 otherwise. UP: uppercase byte for ASCII letters, else 0.
const VAL = new Uint8Array(256);
const MUL = new Uint8Array(256);
const UP = new Uint8Array(256);
for (let c = 48; c <= 57; c++) { VAL[c] = c - 48; MUL[c] = 10; }
for (let c = 65; c <= 90; c++) { VAL[c] = c - 55; MUL[c] = 100; UP[c] = c; }
for (let c = 97; c <= 122; c++) { VAL[c] = c - 87; MUL[c] = 100; UP[c] = c - 32; }

let cap = n + 64;
let out = Buffer.allocUnsafe(cap);
let o = 0;
let i = 0;

while (i < n) {
  // One answer line is at most 11 bytes ("CC INVALID\n").
  if (o + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2 + 64);
    out.copy(bigger, 0, 0, o);
    out = bigger;
    cap = out.length;
  }

  // First cleaned character must be an ASCII letter.
  let b = buf[i];
  while (b === 32) b = buf[++i];
  const cc1 = UP[b];
  if (cc1 === 0) {
    out[o] = 88; out[o + 1] = 88; out[o + 2] = 32;
    out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65;
    out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10;
    o += 11;
    if (b !== 10) i = buf.indexOf(10, i);
    i++;
    continue;
  }
  const v1 = VAL[b];

  // Second cleaned character must be an ASCII letter.
  b = buf[++i];
  while (b === 32) b = buf[++i];
  const cc2 = UP[b];
  if (cc2 === 0) {
    out[o] = 88; out[o + 1] = 88; out[o + 2] = 32;
    out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65;
    out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10;
    o += 11;
    if (b !== 10) i = buf.indexOf(10, i);
    i++;
    continue;
  }
  const v2 = VAL[b];

  // Two check digits.
  b = buf[++i];
  while (b === 32) b = buf[++i];
  const d1 = b - 48;
  let ok = d1 >= 0 && d1 <= 9;
  let d2 = 0;
  if (ok) {
    b = buf[++i];
    while (b === 32) b = buf[++i];
    d2 = b - 48;
    ok = d2 >= 0 && d2 <= 9;
  }

  let valid = false;
  if (ok) {
    i++;
    let acc = 0;
    let cnt = 4;
    for (;;) {
      b = buf[i++];
      const m = MUL[b];
      if (m >= 10) {
        acc = acc * m + VAL[b];
        if (acc > 21000000) acc %= 97;
        if (++cnt > 34) {
          ok = false;
          i = buf.indexOf(10, i - 1) + 1;
          break;
        }
      } else if (b === 10) {
        break;
      } else if (b === 32) {
        continue;
      } else {
        ok = false;
        i = buf.indexOf(10, i - 1) + 1;
        break;
      }
    }
    if (ok && cnt >= 15) {
      const head = (v1 * 100 + v2) * 100 + d1 * 10 + d2;
      valid = ((acc % 97) * 27 + head) % 97 === 1;
    }
  } else {
    if (b !== 10) i = buf.indexOf(10, i);
    i++;
  }

  out[o] = cc1; out[o + 1] = cc2; out[o + 2] = 32;
  if (valid) {
    out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76; out[o + 6] = 73;
    out[o + 7] = 68; out[o + 8] = 10;
    o += 9;
  } else {
    out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65;
    out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10;
    o += 11;
  }
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
