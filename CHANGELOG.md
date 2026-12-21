# Changelog

All notable changes to foreman-vision, newest first. Entries are dated; since 0.2.0 the version in `package.json`, which the About pop-up shows, is named in the entry that changes it.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## 2026-12-21

### Changed

- **A softer alert sound.** The alert is two short rising wooden ticks instead of the two-note kalimba chime, and the Settings hint says so.
- The version in `package.json` is now 0.4.1; the About pop-up shows it.

## 2026-11-30

### Changed

- **Hybrid cards show the tool and engine rows.** A Hybrid agent card is now as rich as a Kanban card: name and type, the fixed tool row (a faint "no command running" between tools) and the Claude/Codex engine row. Its first row never wraps; the type, fire and badges shorten instead. Compact cards keep the first row only.
- **Kanban columns scroll on their own.** The Kanban fills its pane instead of growing with its cards, so a long column scrolls inside itself while the Agents strip and the column heads stay put. A narrow window still scrolls sideways.
- The version in `package.json` is now 0.4.0; the About pop-up shows it.

## 2026-11-29

### Added

- **Claude and Codex engine markers.** foreman-vision reads foreman's per-session Codex state file (`codex-<sid>.json`, foreman 2.4.0 or later with its opt-in Codex mode). A Claude plaque hangs right of the clock on the main office wall; while the session's Codex mode is on, a Codex plaque hangs beside it when the wall has room, faded while Codex is cooling down or unusable. Both stay lit at night, and the wall decor moves off them.
- **Codex agents.** A `codex:codex-rescue` agent wears a small OpenAI knot by its head in the flat and isometric offices, and its desk tag sits above it. While foreman's board says `codex job <id> running`, the agent stays at work with a `codex` tool, and its monitor flame counts the whole job.
- **Engines on Kanban.** Each card has an engine row (Claude or Codex), and an Agents strip above the columns shows the floor's engines.
- **Codex model in the pop-up.** A Codex agent's pop-up shows its Codex task's model and effort: the model Codex ran, else the one requested, else the default `model` in Codex's `config.toml` (`$CODEX_HOME`, else `~/.codex`).
- `node src/cli.ts simulate --scenario codex` plays a foreman floor whose Codex state goes on, dim and off, with Claude and Codex agents, a running Codex job and a hand-back to Claude, next to a Claude-only floor.

### Changed

- The README's flat, isometric and Kanban images show the engine plaques, the Codex agents and the Kanban engine rows.
- The version in `package.json` is now 0.3.0; the About pop-up shows it.

## 2026-11-19

### Changed

- **Kanban shows one floor at a time.** It used to draw every session as a lane; now it shows the floor picked in the sidebar, and a floor change rides the elevator like the other views.
- **A fixed tool row on Kanban cards.** Each card keeps a bottom row for its current tool. Between tools it reads a faint "no command running", so the card no longer changes height, and each new text fades in.
- The version in `package.json` is now 0.2.0; the About pop-up shows it.

## 2026-11-03

### Added

- **Team seating.** Sub-agents of one team sit together. The team is the part of the type before its first `:` (`marketing:seo` and `marketing:social` are team `marketing`), or the whole type when it has none (`Explore`, `Plan`). A team fills a two-row block in one room: two desks at the front, the two right behind them, then it grows sideways. Its first member picks a room with a free 2×2 block when one exists; when the room is full, the rest of the team sits together in the main office. Nobody already seated changes desk, and a member that arrives late joins its seated teammates. `general-purpose`, `claude`, `unknown` and `workflow-subagent` sub-agents have no team and are seated at random as before.
- `node src/cli.ts simulate --scenario team` plays a foreman floor with marketing, caveman, Explore and general-purpose sub-agents.
- Three short isometric GIFs in the README: the monitor flames, the server-room fire and the medics.

### Fixed

- Walks still wander, but no longer turn back within a leg: an agent no longer walks past a door and comes back to it.
- A foreground sub-agent (such as the built-in `web-fetch`) no longer stays on its desk as abandoned: Claude Code sends it no SubagentStop, so its finished Agent call now stops it.

## 2026-10-30

### Added

- **Side-by-side agent pop-up.** Click an agent: its details, a card for its last tool call (status, time, a one-line result, a link that shows the call in the terminal) and its last five calls with ✓/✗ and their time sit on the left; its live terminal sits on the right.
- **A terminal that reads like the CLI.** Each tool call is paired with its result, and long results collapse to their first lines with `… +N lines (open)`. Read, Edit, Write, Grep and Glob show a summary (`140 lines read`, `+2 −1`, `3 results`), and a click opens an Edit, MultiEdit or Write as a red/green diff.
- **Answer the main agent's question from its pop-up.** In a foreman session, when the main agent asks you something (AskUserQuestion), its pop-up lists the options, lets you pick one or several or type your own answer, and sends it. The terminal's own dialog stays open until one of them answers. The pop-up's terminal also lists any unanswered question with its options. Nothing else is ever sent to an agent.
- The new answer hook, `hook/fv-ask.sh`, runs on `PermissionRequest` for `AskUserQuestion`. It talks only to the local server on 127.0.0.1, needs `curl` in the hook's shell, and does nothing when the server is not running.
- `node src/cli.ts doctor` reports `curl` and whether the answer hook is installed or comes with the plugin.
- `node src/cli.ts simulate --scenario ask` plays a demo in which you can answer questions from the pop-up.
- **About pop-up.** The ⓘ button in the header shows the foreman-vision version (with the commit in a clone, `plugin` in a plugin install), the foreman version or "not installed", links to both repositories and the credits.
- Turkish UI strings for all of the above.

### Changed

- The alert sound is a short two-note kalimba chime instead of the beep.
- **Update steps.** Plugin: run `claude plugin update foreman-vision@foreman-vision`, then `/reload-plugins` or restart Claude Code. Clone: pull, then run `node src/cli.ts install` again to add the answer hook. Then restart every Claude Code session that was already running, because a running session does not pick up new hooks.
- `node src/cli.ts install` now writes two hooks and reminds you to restart open sessions. `uninstall` removes both.
- `node src/cli.ts serve` writes its port to `~/.claude/foreman-vision/port` for the answer hook and removes the file on exit.
- The terminal now gets up to 400 lines and 20,000 characters of a tool result (it was 15 lines and 4,000 characters), plus the last line of a result that was cut.
- Scrollbars are thin and follow the theme colors.
- The README images and GIFs show the current UI, including the side-by-side pop-up answering the main agent's question.

### Fixed

- The agent pop-up's top corners are round again. The header no longer paints over them.
- The answer form fits two questions with their descriptions without scrolling. The last Other box no longer sits half under Send.

## 2026-10-29

First public release: the live pixel-art office view of your Claude Code sessions, installed as a Claude Code plugin or from a repo clone.

### Fixed

- `fv-server.sh start` returns when its output is piped.
