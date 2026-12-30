// Reverse the lines of a file, byte-exactly.
//
// Only LF (0x0A) ends a line. Everything else — CR, VT, FF, NUL, a BOM
// at the file start, trailing blanks/tabs, multi-byte UTF-8, combining
// marks, Unicode line separators — is ordinary line content and is
// preserved byte-for-byte. So the input is never decoded to a string:
// it is read as one Buffer, line-start offsets are collected, and line
// bytes are copied into one pre-allocated output Buffer in reverse
// order, each followed by a single LF byte.
//
// Trailing-LF rule: a final LF terminates the last line, it does not
// start an extra empty one, so the phantom start offset after a
// trailing LF is dropped. "a\nb" and "a\nb\n" therefore both produce
// "b\na\n". Empty input produces an empty output file; every non-empty
// output ends with exactly one LF after its last line.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) process.exit(0);
const id = inputName.slice(0, -3);

const input = readFileSync(join(inputDir, inputName));

mkdirSync(outputDir, { recursive: true });

if (input.length === 0) {
  writeFileSync(join(outputDir, id + ".out"), input);
  process.exit(0);
}

const trailingLf = input[input.length - 1] === 10;

// Collect the offset where each line starts.
const starts: number[] = [0];
let pos = input.indexOf(10, 0);
while (pos !== -1) {
  starts.push(pos + 1);
  pos = input.indexOf(10, pos + 1);
}
// Drop the phantom line start after a trailing LF.
if (trailingLf) starts.pop();

// Output is the input bytes minus the old LFs plus one LF per line:
// same length when the input ends with LF, one byte longer otherwise.
const output = Buffer.alloc(input.length + (trailingLf ? 0 : 1));

let outPos = 0;
for (let i = starts.length - 1; i >= 0; i--) {
  const start = starts[i];
  // Line content ends just before its LF: for non-last lines that LF
  // sits one byte before the next line's start; for the last line it
  // is the final byte when present, or the end of the buffer.
  const end =
    i + 1 < starts.length
      ? starts[i + 1] - 1
      : trailingLf
        ? input.length - 1
        : input.length;
  input.copy(output, outPos, start, end);
  outPos += end - start;
  output[outPos++] = 10;
}

writeFileSync(join(outputDir, id + ".out"), output);
