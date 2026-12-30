# Strategy

## First-to-pass rationale

This is a first-valid-wins bounty: the first entry that passes every
grader case takes the prize, and there is no partial credit for speed
beyond the per-case time caps or for elegance. So the strategy is to
ship the simplest design that is correct by construction on every
stated edge case, validate it byte-for-byte against all kit examples
plus hand-computed synthetic cases, and submit immediately rather
than optimising further. Any cleverness that risks a subtle mismatch
(string decoding, regex splitting, library line readers) is a net
loss here.

## Byte-offset approach

- Read the whole input once as a `Buffer` (`readFileSync`). Never
  decode it: only LF (`0x0A`) ends a line, and every other byte —
  CR, VT, FF, NUL, a leading BOM, trailing blanks/tabs, UTF-8
  continuation bytes, combining marks, the UTF-8 encodings of
  U+0085/U+2028/U+2029 — is line content preserved byte-for-byte.
  Working on bytes makes all of those cases correct by construction.
- Collect line-start offsets with a `Buffer.indexOf(10, pos)` loop.
  `indexOf` on a Buffer is a fast native scan, so finding up to a
  million line starts is cheap.
- Trailing-LF rule: a final LF terminates the last line instead of
  starting a new empty one, so the phantom start offset after a
  trailing LF is dropped. That makes `a\nb` and `a\nb\n` both yield
  `b\na\n`, while `a\n\n` (a real empty second line) yields `\na\n`.
- Allocate one output Buffer up front: input length when the input
  ends with LF (old LFs are replaced one-for-one), input length + 1
  otherwise (the final output line still gets its terminating LF).
  Copy each line's byte range in reverse order with `Buffer.copy`,
  writing one LF byte after each line. No string concatenation, no
  array of line strings, no `unshift`/splice-from-front (quadratic),
  no recursion, no spreading lines as arguments, no per-line file
  opens or awaits — one read, one write (`writeFileSync`).
- Empty input is special-cased to still write an empty `.out` file.

## Complexity

O(n) time in the input size (one native scan for offsets, one copy
of each byte) and O(n + lines) memory: the input buffer, the output
buffer, and one number per line. At the stated bounds (10,000,000
bytes, 1,000,000 lines) that is roughly 20 MB of buffers plus an
offset array — well within limits, and the single-pass design keeps
the largest cases far under their 7–10 s caps and tiny cases under
the 1.5 s cap (Node startup dominates there).

## Edge cases

- Empty input → empty output file (still written).
- Single LF → single LF (one empty line).
- `a\n\n` → `\na\n` (trailing empty line is real, kept).
- No trailing LF (`a\nb`) → `b\na\n` (final LF always added).
- CRLF (`a\r\nb`) → `b\na\r\n`: the CR stays attached to its line.
- CR alone, VT, FF inside a line: preserved, never a line break.
- BOM (U+FEFF) at file start or mid-file: preserved as content.
- NUL and other control bytes: preserved.
- Blanks/tabs at line ends: preserved, no trimming.
- Unicode separators U+0085, U+2028, U+2029 and all scripts /
  combining marks: preserved byte-for-byte, never split.
- 1,000,000 lines and a run of 999,996 empty lines: offset array
  plus one allocated buffer, no quadratic behaviour.
- A single line up to 2,000,000 bytes: one `Buffer.copy`.

## Validation

Results from local runs against the kit examples and synthetic
edge cases are appended below after validation.

### Results (2026-12-30, local Node v24.22.1; grader runs Node 22)

All 16 kit examples compared byte-for-byte with `cmp` against the
reference outputs: 16/16 identical, exit 0 every run.

- ex1-brief, ex2-brief, ex3-brief: identical (0.162 s / 0.177 s / 0.162 s).
- p1-practice (1,048,576 bytes in): identical, 0.158 s.
- p2-largest (10,000,000 bytes in): identical, 0.402 s.
- p3-empty-lines (1,000,097 bytes in): identical, 0.243 s.
- p4-one-line (2,000,000 bytes in): identical, 0.146 s.
- p5-paragraphs (202,135 bytes in): identical, 0.157 s.
- s1-empty-file, s2-newlines, s3-empty-last, s4-no-newline,
  s5-corners, s6-wide-line, s7-windows, s8-blank-lines: all
  identical, 0.140–0.155 s each.

14 synthetic edge cases checked against hand-computed expected
bytes: 14/14 identical, exit 0, empty stdout — empty input, single
LF, double LF, `a\n\n` → `\na\n`, no trailing LF, trailing LF,
CRLF, CR alone, BOM at file start, embedded NUL, trailing
blanks/tabs, VT/FF inside a line, U+2028 inside a line, and a
single line with no LF.

No fixes were needed after validation; the shipped `main.ts` is
the first version written.

Validated locally before submission.
