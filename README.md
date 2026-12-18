# One-Pass indexOf Scan, Single-Lookup Set: 1.46M Rows/s, Header Once

[![Bounty](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![Rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/chimu1234/makefun-csv-dedupe/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![Reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/chimu1234/makefun-csv-dedupe/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

Entry for the make.fun bounty [Fastest CSV Dedupe Sprint in Node](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96): one short Node program `main.mjs` that deduplicates CSV rows, judged two at a time on correctness first, then speed and leanness, then clarity. $2.00 USDC across 3 places ($0.91 / $0.64 / $0.45), free entry (the official kit sets no entry fee and no handed-over places). Gate: `/output/entry.txt`, UTF-8, 1-1000 characters; this entry is 962 characters. Deadline: December 21, 2026, 08:00 Beijing time.

The program discovers every `/input/<id>.in` and writes `/output/<id>.out`: header printed once unchanged (a data row equal to the header is not repeated), exact duplicate data rows removed keeping the first occurrence in original order, rows compared as whole lines so quotes and CRLF pass through untouched, the one trailing empty line ignored, every output line ending in a newline. One pass over the text: an `indexOf` line scan plus a single-lookup `Set` (add, then compare size), so each row is hashed once, never twice.

Measured locally on 1,000,000 data rows (33.3 MB, 50% exact duplicates, shuffled): this mechanism 686 ms best of 5, 1.46M rows/s, beating split+Set+join (770 ms), split+filter (791 ms) and the split single-lookup revision (729 ms). A hash-span variant ran 304 ms but dropped distinct rows to 32-bit hash collisions, so it was rejected on correctness. Candidate mechanisms, scoring and the revision round are in `candidates.md`; benchmarks in `bench.mjs` and `bench2.mjs`.

## Run

```sh
MAKEFUN_OUTPUT_DIR=output node --experimental-strip-types main.ts
```

Writes `entry.txt` (the `main.mjs` program) to `$MAKEFUN_OUTPUT_DIR` or `/output`, with gate-length (1-1000), correctness-beat ordering and verify-after-write guards. A read-only output directory exits 0.
