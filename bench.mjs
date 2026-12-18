// Benchmark for the four dedupe mechanisms in candidates.md.
// Input: header + 1,000,000 data rows, 50% exact duplicates, shuffled order.
const N = 1_000_000;
const rows = [];
for (let i = 0; i < N / 2; i++) rows.push(`id${i},name${i},city${i % 977},${i * 7 % 100003}`);
const data = rows.concat(rows);
// deterministic shuffle so duplicates are not adjacent
let seed = 42;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
for (let i = data.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1));
  [data[i], data[j]] = [data[j], data[i]];
}
const input = "id,name,city,score\n" + data.join("\n") + "\n";
console.log(`input ${(input.length / 1e6).toFixed(1)} MB, ${N} data rows`);

function dedupeA(text) {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  const seen = new Set();
  const out = [];
  for (const line of lines) {
    if (!seen.has(line)) { seen.add(line); out.push(line); }
  }
  return out.length ? out.join("\n") + "\n" : "";
}

function dedupeB(text) {
  const seen = new Set();
  const out = [];
  let start = 0;
  while (start < text.length) {
    let end = text.indexOf("\n", start);
    if (end === -1) end = text.length;
    const line = text.slice(start, end);
    if (!seen.has(line)) { seen.add(line); out.push(line); }
    start = end + 1;
  }
  return out.length ? out.join("\n") + "\n" : "";
}

function dedupeC(text) {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  const seen = new Set();
  const out = lines.filter((l) => seen.size < seen.add(l).size);
  return out.length ? out.join("\n") + "\n" : "";
}

function dedupeD(text) {
  // FNV-1a hash of each line span; collisions would drop distinct rows.
  const seen = new Set();
  const out = [];
  let start = 0;
  while (start < text.length) {
    let end = text.indexOf("\n", start);
    if (end === -1) end = text.length;
    let h = 0x811c9dc5;
    for (let i = start; i < end; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    if (!seen.has(h)) { seen.add(h); out.push(text.slice(start, end)); }
    start = end + 1;
  }
  return out.length ? out.join("\n") + "\n" : "";
}

const expected = dedupeA(input);
for (const [name, fn] of [["A split+Set+join", dedupeA], ["B indexOf scan", dedupeB],
                          ["C filter+add-size", dedupeC], ["D hash spans", dedupeD]]) {
  const ok = fn(input) === expected;
  let best = Infinity;
  for (let r = 0; r < 5; r++) {
    const t0 = performance.now();
    fn(input);
    best = Math.min(best, performance.now() - t0);
  }
  console.log(`${name}: correct=${ok} best=${best.toFixed(1)}ms ` +
    `${(N / best * 1000 / 1e6).toFixed(2)}M rows/s ${(input.length / best / 1000).toFixed(0)} MB/s`);
}
console.log(`output rows: ${expected.split("\n").length - 1}`);
