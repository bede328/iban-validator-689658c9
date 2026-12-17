# Bulk IBAN Checksum Validator

[![make.fun u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/bede328/iban-validator-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/bede328/iban-validator-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Reads the single `.in` file from the input directory (`MAKEFUN_INPUT_DIR`,
default `/input`) and writes one answer line per input line to the matching
`.out` file in the output directory (`MAKEFUN_OUTPUT_DIR`, default
`/output`): `CC VALID`, `CC INVALID`, or `XX INVALID` when the first two
cleaned characters are not both ASCII letters.

The implementation (`main.mjs`, loaded by the one-line `main.ts`) is a
single-pass byte scan over the input buffer. It accumulates the mod-97
checksum over the IBAN body only and folds the four head characters in at
the end of the line, reduces the accumulator lazily while keeping it in
32-bit integer range, skips certainly-invalid lines with a native LF
search, and writes all answers into one preallocated buffer.

Run with Node.js 22: `node main.ts`. No dependencies.
