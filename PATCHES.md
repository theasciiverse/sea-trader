# Changes from upstream

This is the Asciiverse packaging of
[Sea Trader](https://github.com/zyishai/sea-trader) by Yishai Zehavi
(zyishai), a trading voyage through the 19th-century South China Sea in
TypeScript on Ink and XState, published on npm as `ctrader`. Upstream is
the `upstream` remote; the `asciiverse` branch started at upstream's tag
`v3.2.0` (2026-10-12) and is built from tag `v3.2.1` (2026-12-14, merged
on 2026-12-22), so our tags are `v3.2.1-av.N`. Upstream's LICENSE
(MIT) keeps the template's "[year] [fullname]" copyright line; the author
is Yishai Zehavi, as `package.json` says.

## The game

Unchanged: rules, numbers, texts and screens are upstream's. Only the
lettering of three titles is drawn by a different library (below), in the
same style.

## Saves, settings and logs

None to move. Sea Trader writes no files (a voyage lasts one sitting, and
the start screen's options live in memory) and makes no network
connections.

## Ours

- **Title lettering through figlet.js, its fonts built in**
  (`src/terminal/figlet-fonts.ts`, `src/figlet-fonts.d.ts`, `StartScreen`,
  `HelpScreen`, `ViewTitle`). The start and help screens drew "Sea Trader"
  and "How to play" with ink-big-text, which uses cfonts (GPL-3.0-or-later)
  and reads its font files from disk; the screen titles used figlet.js,
  which also read its "Standard" font from disk. Both now come from
  figlet.js with the "Small" (in capitals, as cfonts drew it) and
  "Standard" fonts imported as modules, so
  the single executable finds them and everything in it is under MIT or
  similar terms. "Small" is the figlet font cfonts' "simple" follows, so
  the lettering looks the same. ink-big-text stays in `package.json` and
  the lockfile for now, unused, so `npm ci` keeps working unchanged.

- **Drawn when `CI` is set** (`src/terminal/not-ci.ts`, imported first in
  `src/cli.tsx`). Ink draws only its last frame, at exit, when `CI` or a
  `CI_*` variable is in the environment, so a terminal started from such an
  environment (and our smoke test on GitHub's runners) got a blank screen;
  on Windows and macOS nothing showed at all. When standard output is a
  terminal, Sea Trader sets `CI=false` before Ink loads.

## Packaging

- `asciiverse/build.sh`: the release build with `bun build --compile`,
  one executable holding the Bun runtime, the game and its libraries.
  Bun was chosen over Node's single executable applications because it
  builds for Linux, macOS and Windows alike from the ES modules Ink needs
  (with top-level await, which Node's single executables do not take). It
  changes one line of `node_modules/yoga-wasm-web/dist/node.js` before
  bundling, so Ink's layout engine imports `yoga.wasm` (embedded by Bun)
  instead of reading it from disk; it fails if that line ever changes. It
  also empties Ink's `devtools.js`, which connects to React's developer
  tools when `DEV=true`, so they are not built in.
- `.github/workflows/asciiverse-release.yml`: builds Linux x86-64 and
  ARM64, macOS Apple silicon and Intel, and Windows x86-64 and (since
  v3.2.1-av.2, on windows-11-arm with Bun 1.3.14, the first Bun line with
  Windows ARM64) ARM64, smoke-tests
  Linux and macOS Apple silicon, and attaches archives and SHA256SUMS to
  the release. Upstream's own workflows (CI, and npm publishing from
  `master`) are left as they are; they never run on the `asciiverse`
  branch.
- `asciiverse/smoke.py`: the smoke test (80x32, empty HOME, scratch
  `XDG_STATE_HOME`, `CI=true`, checks that nothing is written).
- `asciiverse/record-preview.sh`, `asciiverse/drive.py`: record the
  100x30 preview, a scripted first trade, in a tmux pane.
- `asciiverse/README.md`: the package README, shipped in the archive.
- `asciiverse/sea-trader.toml`, `.md`, `.cast`: the catalog manifest,
  store page and 100x30 preview, drafts for `hub/catalog`.

## Not changed

- No session log: the game is React components and an XState machine, and
  a log would mean wiring a file writer through upstream's plugin hooks,
  which is game code, not packaging.
- macOS archives in v3.2.1-av.2 and v3.2.1-av.3 are carried over
  unchanged from v3.2.1-av.1 (Mac runners oversubscribed; no Mac-side
  change). The
  workflow's macos-carry job downloads them; the Mac matrix entries are
  kept, commented out.
- Windows ARM64 (v3.2.1-av.3): the v3.2.1-av.2 build stopped at its first
  screen with `TypeError: q is not a function`. Bun 1.3.14 still emits
  React's development JSX calls (`jsxDEV`) under the
  `process.env.NODE_ENV="production"` define, and React 18's production
  `jsx-dev-runtime` has no `jsxDEV`. `asciiverse/build.sh` now adds
  `--production` when Bun is 1.3 or later, which makes it emit the
  production calls; reproduced and checked with Bun 1.3.14 on Linux. The
  Bun 1.2.20 builds (every other target) are made as before.
