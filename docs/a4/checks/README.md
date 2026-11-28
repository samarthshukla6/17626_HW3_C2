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
npx vitest run tests/a4
rm -r tests/a4
```

The output line `AC-1 result: N/30 days pass` is the result, followed by the names found for the first failing days. If the agent renamed a domain function the check imports, fix only the import, never an expectation, and say so in the evidence file.

## AC-2, AC-3 screenshots and AC-5

Once, in this folder: `npm install` (installs Puppeteer with its own Chrome, and axe-core).

Then, from the `frontend` folder of the branch under test:

```sh
npm run build
npx vite preview --port 4173 --strictPort &
node <group repo>/docs/a4/checks/browser-checks.mjs http://localhost:4173 <label>
```

Use the mode as the label (`living`, `discarded`). The script prints the AC-2 ratios and the AC-5 counts, and saves the AC-3 screenshots to `out-<label>/` in this folder. `out-v2-baseline/` holds the screenshots from the V2 baseline.
