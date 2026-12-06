# AI Usage

## Tools and how I worked with them

- **Claude (Anthropic)** was my pair programmer. I decided what to build and set the quality bar; Claude
  proposed implementations and pre-tested them (builds and headless browser tests) in its own copy of the
  repo. I applied every change myself, reviewed it against the README's AI-shortcomings rules, tested it
  in the browser, the iOS Simulator and on my iPhone, and made every commit.
- I asked for the reasoning behind each change before accepting it, so I could judge it rather than
  paste it.
- I did not give the AI access to my GitHub account. Code reached the repo only through me.

## Decisions I made

- **Scope:** chose the feature set (water, steps, sleep, medication and vitamins, mindfulness, dark mode)
  and the bonus targets (public deploy and iOS).
- **Data:** health data never leaves the device. No server, no accounts, no API keys.
- **Quality bar:** every change had to follow the README rules: no over-engineering, no blanket
  try/catch, no single-use helpers, no outdated or vulnerable packages.
- **Demo:** an export/import round trip from my phone to the website (share sheet, AirDrop, import).

## Problems I caught in AI output, and the fixes

| Problem | How it was found | Fix |
|---|---|---|
| Notes analysis showed meaningless words ("lots") | I flagged it on the Insights tab | Stop-word list |
| After that fix, the card was still wrong: every average was a whole number | I reported the issue was still there | The AI's sample notes were each tied to one mood; redesigned so topics span moods |
| Words shown without context ("aced", "skipped") | I rejected the fix: single words meant nothing | Each word now shows its most typical note, e.g. "skipped": "Skipped the gym" |
| Weekly report showed "6.9 → 6.9, ▲ +0.1" and mixed decimals | Testing on the phone | Change computed from the rounded values; consistent decimals |
| iPhone: header under the Dynamic Island, content showing through the status bar, Export did nothing, dead file buttons, unreadable clock in dark mode | Testing in the Simulator and on my iPhone | Safe-area padding, status-bar backdrop, native share sheet, feature detection, status-bar plugin |
| Starter app opened a file picker on load, which browsers block (`SecurityError`) | DevTools console | Removed the startup call |
| Over-engineered code: single-use helpers, a double sort, a shadowed variable | Code review against the README rules | Inlined helpers, removed the extra sort, renamed the variable |
| Files written to the wrong path (`tracker.js` vs `trackers.js`, a duplicate `MoodTrend.jsx`) | Build errors; per-file counts from a script | Fixed paths; confirmed the duplicate was unused before deleting it |
| Capacitor CLI pulled in a vulnerable `tar@7` that `npm audit fix` couldn't fix | `npm audit` | npm override to `tar@^8.1.3`, after checking the CLI only uses `extract()`; verified with a fresh `cap add ios` |

## How it helped

- **Speed on unfamiliar ground:** upgrading the starter (12 vulnerabilities → 0; React 19, Vite 8,
  Tailwind 4, Recharts 3), Capacitor and Xcode setup, and reading build errors.
- **Architecture:** one generic entry format driven by a tracker config, a versioned save format with
  migration, and a single validation boundary for imports.
- **Analytics math:** Pearson correlation with a next-day lag, streaks and rolling averages.

## Security checks

- Imports are validated at one boundary. A test file with invalid and malicious entries
  (`test-data/invalid-entries-test.json`) imports 1 valid entry and skips 5.
- No secrets in the project; no server; all data stays in the browser or on the phone.
- Least privilege: Vercel's GitHub app can only see this repo; Capacitor CLI telemetry is off.

## Limitations

- **It can't see the running app.** Most of the bugs above only appeared when I looked at the real
  screen, so testing everything myself was essential.
- **Confident mistakes.** Wrong file paths, sample data that made an analysis meaningless, and a first
  fix that solved the wrong problem. Each looked fine until tested.
- **Fast-moving tools.** Capacitor, Xcode and Node requirements had to be checked against current docs
  instead of trusted from the model's memory.
