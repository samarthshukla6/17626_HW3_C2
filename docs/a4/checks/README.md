# A4-CR-4 acceptance checks

These checks belong to the group and measure the criteria in `docs/a4/quality-requirement.md`. The setup script removes `docs/a4` from every mode branch, so the implementing agents never see them. Run them yourself in Step 5, on your own working copy, outside the Claude Code session.

| File | Criterion | Kind |
| --- | --- | --- |
| `ac1-calendar-names.test.tsx` | AC-1 calendar day names | Automated, Vitest |
| `browser-checks.mjs` | AC-2 text size, AC-5 axe-core scan, AC-3 screenshots | Automated (AC-2, AC-5), screenshots for the manual AC-3 |
| none | AC-4 VoiceOver walkthrough | Manual, script in the quality requirement |

## AC-1

From the `frontend` folder of the branch under test:

```sh
mkdir -p tests/a4 && cp <group repo>/docs/a4/checks/ac1-calendar-names.test.tsx tests/a4/
npx vitest run tests/a4 --testTimeout=120000
rm -r tests/a4
```

The check reads all 30 days once as Jason and once as Melissa, and prints one line per parent (`AC-1 result as Jason: N/30 ...`, `AC-1 result as Melissa: N/30 ...`) followed by `AC-1 result: N/30 days pass`, the lower of the two. Names found for the first failing days are printed under each parent's line. The test passes only when both parents get 30/30.

Reading the name of every element is slow in jsdom (about 6 s per parent on a slower machine), so the test sets its own 120 s limit. The `--testTimeout` flag above does the same for older copies of the file. Without it, Vitest's 5 s default can report a timeout even though the result line says 30/30. Read the result line, not only pass or fail.

Phone and laptop sizes: jsdom has no viewport. On V2 and on both mode branches no component reads the window size (`matchMedia`, `innerWidth`), and the layout changes only through CSS, so the names are the same at 375×812 and 1440×900. If a later branch renders different markup by width, check the names at each size in Chrome's accessibility tree as well.

Results on 4 Dec 2026, with the file in this folder:

| Code under test | As Jason | As Melissa |
| --- | --- | --- |
| V2 (`a16be58`, the mode branches' starting point) | 0/30 | 0/30 |
| `a4-discarded-samarth` at `61127b0` | 30/30 | 30/30 |
| `a4-living-hzykevin` at `18c465b` | 30/30 | 30/30 | If the agent renamed a domain function the check imports, fix only the import, never an expectation, and say so in the evidence file.

## AC-2, AC-3 screenshots and AC-5

Once, in this folder: `npm install` (installs Puppeteer with its own Chrome, and axe-core).

Then, from the `frontend` folder of the branch under test:

```sh
npm run build
npx vite preview --port 4173 --strictPort &
node <group repo>/docs/a4/checks/browser-checks.mjs http://localhost:4173 <label>
```

Use the mode as the label (`living`, `discarded`). The script prints the AC-2 ratios and the AC-5 counts, and saves the AC-3 screenshots to `out-<label>/` in this folder. `out-v2-baseline/` holds the screenshots from the V2 baseline.
