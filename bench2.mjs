// Revision round: single-lookup Set (add-size) and rope concat vs join.
import { readFileSync } from "node:fs";
// regenerate the same input as bench.mjs
const N = 1_000_000;
const rows = [];
for (let i = 0; i < N / 2; i++) rows.push(`id${i},name${i},city${i % 977},${i * 7 % 100003}`);
const data = rows.concat(rows);
let seed = 42;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
for (let i = data.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1));
  [data[i], data[j]] = [data[j], data[i]];
}
const input = "id,name,city,score\n" + data.join("\n") + "\n";

function a2(text) { // split, single lookup, join
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  const seen = new Set(), out = [];
  for (const l of lines) if (seen.size < seen.add(l).size) out.push(l);
  return out.length ? out.join("\n") + "\n" : "";
}
function b2(text) { // indexOf scan, single lookup, join
  const seen = new Set(), out = [];
  let s = 0;
  while (s < text.length) {
    let e = text.indexOf("\n", s);
    if (e === -1) e = text.length;
    const l = text.slice(s, e);
    if (seen.size < seen.add(l).size) out.push(l);
    s = e + 1;
  }
  return out.length ? out.join("\n") + "\n" : "";
}
function b3(text) { // indexOf scan, single lookup, rope concat
  const seen = new Set();
  let out = "", s = 0;
  while (s < text.length) {
    let e = text.indexOf("\n", s);
    if (e === -1) e = text.length;
    const l = text.slice(s, e);
    if (seen.size < seen.add(l).size) out += l + "\n";
    s = e + 1;
  }
  return out;
}
function a3(text) { // split, single lookup, rope concat
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  const seen = new Set();
  let out = "";
  for (const l of lines) if (seen.size < seen.add(l).size) out += l + "\n";
  return out;
}
const expected = a2(input);
for (const [name, fn] of [["A2 split single-lookup join", a2], ["B2 scan single-lookup join", b2],
                          ["B3 scan single-lookup concat", b3], ["A3 split single-lookup concat", a3]]) {
  const ok = fn(input) === expected;
  let best = Infinity;
  for (let r = 0; r < 5; r++) {
    const t0 = performance.now(); fn(input);
    best = Math.min(best, performance.now() - t0);
  }
  console.log(`${name}: correct=${ok} best=${best.toFixed(1)}ms ${(N / best * 1000 / 1e6).toFixed(2)}M rows/s`);
}
