# Contributing

Run `node --test grid.test.js` with Node 22+ and open index.html in Chrome.
The six sample slots should match orbit-01 through orbit-06 in order.
Skip slot 2 and check that the downloaded JSON contains a null id there.
Changing grid settings should clear stale results.

For alignment reports, include browser version, pixel dimensions, row and column
counts, crop bounds and gap settings. Reproduce with geometric shapes where possible.
Never attach personal screenshots, card art, account identifiers or credentials.
For sensitive reports use GitHub private vulnerability reporting when enabled.

Keep the core dependency-free. Add regression tests for math changes.
The repository ignores new files by default. Explicitly allow reviewed source files
in .gitignore. Do not force-add local fixtures.
