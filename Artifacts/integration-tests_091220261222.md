# Stage 8 — calculation-flow UI tests

1. Run each independent case in Chrome at both 1280×720 and 375×812. Set the viewport, navigate to `http://localhost:5173/`, click the controls in order, and take a Playwright accessibility snapshot. `Display` means the calculator's displayed value.
2. Compare the snapshot to the expected value exactly; do not infer a pass from source code.

| ID | Steps after navigation | Expected display |
|---|---|---|
| I01 | Click `7`, `+`, `3`, `=`; take a snapshot. | `10` |
| I02 | Click `2`, `−`, `5`, `=`; take a snapshot. | `-3` |
| I03 | Click `7`, `×`, `3`, `=`; take a snapshot. | `21` |
| I04 | Click `7`, `÷`, `2`, `=`; take a snapshot. | `3.5` |
| I05 | Click `2`, `+`, `3`, `×`, `4`, `=`; take a snapshot. | `20` |
| I06 | Click `1`, `.`, `2`, `5`, `+`, `2`, `.`, `5`, `=`; take a snapshot. | `3.75` |
| I07 | Click `1`, `.`, `.`, `2`; take a snapshot. | `1.2` |
| I08 | Click `9`, `+`, `3`, `C`; take a snapshot. | `0` |
| I09 | Click `1`, `÷`, `0`, `=`; take a snapshot. | `Infinity` |

## Result update — 9 December 2026

The prior Chromium Playwright run produced matching end values for related flows at both viewports, but used the Node API, reset with `C` rather than navigating before each case, and did not capture Playwright MCP accessibility snapshots. I07–I09 also used different click sequences. Consequently none of these exact scripted cases can be marked PASS. See `Artifacts/verification_091220261222.md` for actual displays and screenshots.

| ID | 1280×720 | 375×812 |
|---|---|---|
| I01 | BLOCKED | BLOCKED |
| I02 | BLOCKED | BLOCKED |
| I03 | BLOCKED | BLOCKED |
| I04 | BLOCKED | BLOCKED |
| I05 | BLOCKED | BLOCKED |
| I06 | BLOCKED | BLOCKED |
| I07 | BLOCKED | BLOCKED |
| I08 | BLOCKED | BLOCKED |
| I09 | BLOCKED | BLOCKED |
