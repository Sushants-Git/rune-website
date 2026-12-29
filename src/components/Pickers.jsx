import AgentIcon from "./AgentIcon";
import { Here, Hint, Prompt } from "./CommandPalette";

/* The other pictures: ⌘J, ⌘; and the tab strip.

   Drawn the way the ⌘K and ⌘L panels above them are, from the same rows and
   the same colours, rather than pasted in as screenshots. What each one holds
   is what the README's screenshots of 0.31 show: two windows and the
   workspaces of the first, four open apps, four tabs. */

const WINDOWS = [
  { name: "Window 1", count: "5 workspaces", sub: "Implement wide event logging", agent: "claude", here: true },
  { name: "Window 2", count: "1 workspace", sub: "design-system", agent: "opencode" },
];

const IN_WINDOW = [
  { name: "Find the memory spike using logs", path: "~/api", agent: "codex" },
  { name: "Implement wide event logging", path: "~/api", agent: "claude", here: true },
  { name: "Port the config parser to tree-sitter", path: "~/cli", agent: "pi" },
  { name: "nvim .", path: "~/.config", program: "neovim" },
  { name: "~", path: "", agent: null },
];

export function WindowsPanel() {
  return (
    <div className="panel windows" aria-label="The ⌘J picker">
      <div className="windows__cols">
        <div className="windows__col">
          <p className="windows__head">Windows</p>
          <ul>
            {WINDOWS.map((w, i) => (
              <li className="pal__row windows__row" data-sel={i === 0} key={w.name}>
                <AgentIcon agent={w.agent} />
                <span className="windows__text">
                  <span className="pal__name">
                    {w.name} <span className="pal__path">{w.count}</span>
                  </span>
                  <span className="pal__path">{w.sub}</span>
                </span>
                <span className="pal__spacer" />
                {w.here && <Here />}
              </li>
            ))}
          </ul>
        </div>

        <div className="windows__col">
          <p className="windows__head">Workspaces &amp; tabs</p>
          <ul>
            {IN_WINDOW.map((row) => (
              <li className="pal__row windows__row" key={row.name}>
                <AgentIcon agent={row.agent} program={row.program} />
                <span className="windows__text">
                  <span className="pal__name">{row.name}</span>
                  {row.path && <span className="pal__path">{row.path}</span>}
                </span>
                <span className="pal__spacer" />
                {row.here && <Here />}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel__rule" />

      <div className="pal__foot">
        <Hint keys={["←", "→"]} label="pane" />
        <Hint keys={["↑", "↓"]} label="preview" />
        <Hint keys={["⏎"]} label="open" />
        <Hint keys={["esc"]} label="dismiss" />
      </div>
    </div>
  );
}

/* Four apps as the Dock shows them, the same four as the README's screenshot. */
const APPS = [
  { name: "Finder", icon: "/apps/finder.png" },
  { name: "Google Chrome", icon: "/apps/chrome.png" },
  { name: "OrbStack", icon: "/apps/orbstack.png" },
  { name: "Slack", icon: "/apps/slack.png" },
  { name: "Figma", icon: "/apps/figma.png" },
  { name: "Spotify", icon: "/apps/spotify.png" },
];

export function AppsPanel() {
  return (
    <div className="panel apps" aria-label="The ⌘; picker">
      <div className="pal__field">
        <Prompt />
        <span className="pal__input pal__input--still">Search open apps…</span>
      </div>

      <div className="panel__rule" />

      <ul className="pal__list">
        {APPS.map((app, i) => (
          <li className="pal__row" data-sel={i === 0} key={app.name}>
            <img className="apps__icon" src={app.icon} alt="" width="20" height="20" />
            <span className="pal__name">{app.name}</span>
          </li>
        ))}
      </ul>

      <div className="panel__rule" />

      <div className="pal__foot apps__foot">
        <span className="pal__hint apps__count">6 apps</span>
        <Hint keys={["⏎"]} label="switch to" />
        <Hint keys={["→"]} label="quit" />
        <Hint keys={["esc"]} label="dismiss" />
      </div>
    </div>
  );
}

const TABS = [
  { name: "Implement wide event logging", agent: "claude" },
  { name: "Find the memory spike", agent: "codex" },
  { name: "π - parser", agent: "pi" },
  { name: "~", agent: null, here: true },
];

export function TabStrip() {
  return (
    <div className="strip" aria-label="A Rune window with four tabs">
      <div className="strip__bar">
        <span className="strip__lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {TABS.map((tab) => (
          <span className="strip__tab" data-sel={Boolean(tab.here)} key={tab.name}>
            <AgentIcon agent={tab.agent} />
            <span className="strip__name">{tab.name}</span>
            {tab.here && <span className="strip__x">×</span>}
          </span>
        ))}
        <span className="strip__plus" aria-hidden="true">
          +
        </span>
      </div>
      <div className="strip__body">
        {/* A shell that has been used, so the window is not an empty box. */}
        <p><span className="strip__prompt">→</span> <span className="strip__dir">~</span> cd api && git status -sb</p>
        <p className="strip__out">## main...origin/main [ahead 2]</p>
        <p className="strip__out"> M src/api/export.ts</p>
        <p className="strip__out"> M src/lib/csv.ts</p>
        <p className="strip__out">?? src/log/event.ts</p>
        <p><span className="strip__prompt">→</span> <span className="strip__dir">api</span> pnpm test export</p>
        <p className="strip__out">✓ 12 passed</p>
        <p><span className="strip__prompt">→</span> <span className="strip__dir">api</span> <i className="strip__caret" /></p>
      </div>
    </div>
  );
}
