# Candidates — Fastest CSV Dedupe Sprint in Node

Kit facts: judged-text contest. Repo `main.ts` (node22) writes `/output/entry.txt`,
1–1000 chars; the text is the `main.mjs` program itself. Judge order:
correctness (header once unchanged, exact duplicate data rows removed keeping
first occurrence + original order, whole-line compare, one trailing empty line
ignored, every output line ends in newline; reads `/input/<id>.in`, writes
`/output/<id>.out`) > speed on large inputs > leanness > clarity.

Edge decisions (from the brief, not guessed format):
- `<id>` is unknown, so the program discovers every `*.in` in `/input` and
  writes the matching `.out` — a hardcoded id would fail criterion 1.
- Header seeded into the seen-set, so a data row equal to the header is not
  printed twice ("header printed once").
- Exactly one trailing empty line dropped; interior empty lines are rows,
  first kept, later duplicates removed.
- CRLF untouched: whole-line compare keeps `\r` part of the line, output
  preserves it. No quote/escape parsing — rows compare as whole lines.
- Empty input -> empty output; header-only without trailing newline ->
  header plus newline.

## Candidate mechanisms (benchmarked in bench.mjs, 1,000,000 rows, 50% duplicates)

A. split + Set + join: one read, `split("\n")`, Set membership, push kept
   lines, one `join("\n")` write. Fewest passes, clearest.
B. indexOf scan: walk newline offsets, slice each line, Set, collect slices.
   Avoids building the split array but slices anyway; more code.
C. split + filter with Set.add size trick: `lines.filter(l => seen.size <
   seen.add(l).size)` — leanest text, but allocates a closure call per row
   and hides the header/trailing rules.
D. Buffer byte scan + hash set of line hashes: fastest in theory, but hash
   collisions risk correctness and the text reads as over-engineered;
   clarity criterion punishes it.

## Scoring vs judge order

Correctness: A/B/C all implement the edge rules identically; D risks
collision-driven row loss. Speed: measured below. Leanness: C shortest,
A close. Clarity: A clearest. Winner picked on measured speed among the
correct three, then revised once for leanness without losing the edge rules.

## Measured (bench.mjs / bench2.mjs, 1,000,000 rows, 33.3 MB, 50% duplicates, best of 5)

- A split+Set+join (has+add): 770.3 ms, 1.30M rows/s, correct
- B indexOf scan (has+add): 699.3 ms, 1.43M rows/s, correct
- C split+filter add-size: 790.9 ms, 1.26M rows/s, correct
- D hash spans: 303.7 ms but correct=false (32-bit collisions drop rows) — rejected
- Revision A2 split single-lookup join: 729.4 ms, 1.37M rows/s, correct
- Revision B2 scan single-lookup join: 686.4 ms, 1.46M rows/s, correct — winner
- Revision B3 scan single-lookup concat: 695.4 ms, 1.44M rows/s, correct
- Revision A3 split single-lookup concat: 715.8 ms, 1.40M rows/s, correct

Winner B2 written as the entry program (962 chars with its comment header,
inside the 1000-char gate). Correctness fixtures all pass: quoted commas,
header repeated as data, interior empty lines, header-only, empty input,
CRLF preserved, missing final newline, trailing empty line ignored.
