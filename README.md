# reverse-lines-dec30

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/GBNK619/reverse-lines-dec30/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/GBNK619/reverse-lines-dec30/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

A byte-exact solver for the make.fun "reverse the lines of a file" bounty. It reads the single `.in` file, reverses the order of its LF-terminated lines, and writes the matching `.out` file. The input is handled purely as bytes — never decoded, trimmed, or normalised — so CR, NUL, BOM, trailing blanks, and multi-byte UTF-8 inside lines survive untouched. The whole job is one pass to collect line offsets and one allocated output buffer filled in reverse, which keeps even a million-line input comfortably inside the time caps.

## Run it

```sh
node main.ts
```

The program takes no arguments. It reads the single `.in` file from the directory named by the `MAKEFUN_INPUT_DIR` environment variable (falling back to `/input`) and writes the same-id `.out` file into `MAKEFUN_OUTPUT_DIR` (falling back to `/output`), creating that directory if needed. Requires Node 22 (runs the TypeScript entry directly).

Built for [make.fun](https://make.fun/).
