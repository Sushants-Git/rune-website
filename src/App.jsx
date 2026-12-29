import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Dither from "./components/Dither";
import Logo from "./components/Logo";
import { AppsPanel, TabStrip, WindowsPanel } from "./components/Pickers";
import Setup from "./components/Setup";
import SessionPanel from "./components/SessionPanel";
import StatusPanel from "./components/StatusPanel";
import TerminalDemo from "./components/TerminalDemo";
import { GHOSTTY, RELEASES, REPO } from "./data";
import useRelease from "./useRelease";

/* Two pages, and the whole router. `#/setup` is the one you land on after
   pressing Download; everything else is this page. A path would read better in
   the address bar, but it would also need the host to rewrite unknown paths
   back to index.html, and a hash needs nothing and cannot 404.

   The slash is what keeps it apart from the section anchors: `#install` scrolls
   this page, `#/setup` replaces it. */
const SETUP = "#/setup";

function useRoute() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return hash;
}

/* The four pickers and the tab strip, one at a time.

   They were five sections stacked down the page, each a heading, a paragraph
   and a panel — a long scroll of near-identical dark boxes. They are the same
   idea five times (press a key, get a list), so they share one heading and you
   flip between them by the key that opens each. */
const VIEWS = [
  {
    key: "⌘K",
    name: "Workspaces",
    note: (
      <>
        Every workspace, and whether its agent is working or what it needs from you.
      </>
    ),
    panel: <StatusPanel />,
    width: 560,
  },
  {
    key: "⌘L",
    name: "Sessions",
    note: (
      <>
        Every agent session on your Mac. Search them, <code>⏎</code> to resume.
      </>
    ),
    panel: <SessionPanel />,
    width: 560,
  },
  {
    key: "⌘J",
    name: "Windows",
    note: (
      <>
        Every window, and the workspaces inside it.
      </>
    ),
    panel: <WindowsPanel />,
    width: 720,
  },
  {
    key: "⌘;",
    name: "Apps",
    note: (
      <>
        Every other open app. <code>⏎</code> switches, <code>→</code> quits.
      </>
    ),
    panel: <AppsPanel />,
    width: 560,
  },
  {
    key: "⌘T",
    name: "Tabs",
    note: (
      <>
        Tabs and splits inside a workspace.
      </>
    ),
    panel: <TabStrip />,
    width: 720,
  },
];

function Tour() {
  const [at, setAt] = useState(0);
  const frame = useRef(null);
  const tabs = useRef([]);
  const views = useRef([]);
  const [box, setBox] = useState(null); // the dark shell: { width, height }
  const [pill, setPill] = useState(null); // the marker behind the chosen tab
  const [tallest, setTallest] = useState(null);

  // One dark shell holds all five lists and takes the size of the one showing.
  // Its width is the view's own (two of them are wider) held to the column, and
  // its height is measured — and watched, because the ⌘L list grows and
  // shrinks as you type in it and the column narrows with the window.
  useLayoutEffect(() => {
    const measure = () => {
      const room = frame.current.offsetWidth;
      VIEWS.forEach((v, i) => {
        views.current[i].style.width = `${Math.min(room, v.width)}px`;
      });
      // The shell is as tall as the tallest list and stays that tall: a
      // shorter list fills it, the way a real palette keeps its size when it has
      // fewer rows. Sizing it to each list left a hole of blank page under the
      // short ones. Lists stretch to the shell, so their own height is read
      // with that stretch switched off for the moment of measuring.
      frame.current.dataset.measuring = "";
      const height = Math.max(...views.current.map((el) => el.offsetHeight));
      delete frame.current.dataset.measuring;
      setBox({ width: Math.min(room, VIEWS[at].width), height });
      setTallest(height);
      const tab = tabs.current[at];
      setPill({ x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(frame.current);
    watch.observe(views.current[at]);
    return () => watch.disconnect();
  }, [at]);

  // Left and right walk the tabs, the way a tablist is expected to.
  const onKeyDown = (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (at + step + VIEWS.length) % VIEWS.length;
    setAt(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="section" id="pickers">
      <div className="section__head">
        <h2>Everything is a shortcut.</h2>
      </div>

      <div className="tour__tabs" role="tablist" aria-label="Rune's pickers" onKeyDown={onKeyDown}>
        {/* The one filled shape in the row. It slides to the tab you pick, so
            the choice moves from one to the next instead of blinking between
            them. */}
        {pill && (
          <span
            className="tour__pill"
            aria-hidden="true"
            style={{ translate: `${pill.x}px ${pill.y}px`, width: pill.width, height: pill.height }}
          />
        )}
        {VIEWS.map((v, i) => (
          <button
            type="button"
            role="tab"
            className="tour__tab"
            aria-selected={i === at}
            tabIndex={i === at ? 0 : -1}
            onPointerDown={() => setAt(i)}
            onClick={() => setAt(i)}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            key={v.key}
          >
            <span className="tour__key">{v.key}</span>
            {v.name}
          </button>
        ))}
      </div>

      {/* The notes share a cell and cross-fade; two lines are held for them so
          the shell under them never moves up or down. */}
      <div className="tour__notes">
        {VIEWS.map((v, i) => (
          <p className="section__note tour__note" data-on={i === at} aria-hidden={i !== at} key={v.key}>
            {v.note}
          </p>
        ))}
      </div>

      {/* Every list stays mounted inside the one shell. The one showing sits in
          place; the ones before it wait a little to the left and the ones after
          it a little to the right, so going forward the old list leaves left as
          the new one arrives from the right, and going back does the reverse. */}
      <div className="tour__frame" ref={frame} style={tallest ? { minHeight: tallest + 2 } : undefined}>
        {/* The same inked panel the hero window has, following the shell's size. */}
        {box && <Dither style={{ width: box.width + 2, height: box.height + 2 }} />}
        <div className="tour__shell" style={box ?? undefined}>
          {VIEWS.map((v, i) => (
            <div
              className="tour__view"
              role="tabpanel"
              data-side={i === at ? "on" : i < at ? "before" : "after"}
              inert={i !== at}
              ref={(el) => {
                views.current[i] = el;
              }}
              key={v.key}
            >
              {v.panel}
            </div>
          ))}
        </div>
      </div>

      <p className="section__note section__note--after tour__more">
        Every shortcut can be rebound.{" "}
        <a href={`${REPO}#keys`} target="_blank" rel="noreferrer">
          See the full list ↗
        </a>
      </p>
    </section>
  );
}

export default function App() {
  const release = useRelease();
  const route = useRoute();

  const onSetup = route === SETUP;

  /* A hash change scrolls to an element or, for one it doesn't recognise, does
     nothing at all — which on the way to a different page means arriving
     halfway down it. */
  useEffect(() => {
    if (onSetup) window.scrollTo({ top: 0 });
  }, [onSetup]);

  /* The dmg link is a download rather than a navigation: the browser fetches it
     and leaves the page where it is, so the page can move itself to the steps
     while the file lands. Deferred by a tick so the click's own default action
     is already underway. */
  function startDownload() {
    setTimeout(() => {
      window.location.hash = SETUP;
    }, 0);
  }

  if (onSetup) return <Setup version={release.version} downloadUrl={release.url} />;

  return (
    <div className="wrap">
      <header className="nav">
        <div className="nav__in">
          <a
            className="brand"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <Logo />
            ~/Rune
          </a>
        </div>
      </header>

      <main>
        {/* --- Hero ------------------------------------------------------- */}
        <section className="hero">
          <div className="hero__copy">
            <p className="label">
              built on{" "}
              <a href={GHOSTTY} target="_blank" rel="noreferrer">
                libghostty
              </a>
              <span className="label__emoji" aria-hidden="true">
                👻
              </span>
            </p>
            <h1>
              The terminal for humans{" "}
              <span className="mark">
                who run{" "}
                <span className="tone" data-text="agents">
                  agents
                </span>
              </span>
              .
            </h1>
            <p className="hero__sub">
              See what every agent is doing, and jump to any of them with one key.
            </p>

            <div className="hero__actions">
              <a className="btn" href={release.url} onClick={startDownload}>
                Download for macOS
              </a>
              <a className="btn btn--ghost" href={REPO} target="_blank" rel="noreferrer">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </svg>
                GitHub
              </a>
            </div>
          </div>

          <div className="demo">
            <Dither />
            <TerminalDemo />
          </div>
        </section>

        {/* --- The pickers ------------------------------------------------ */}
        <Tour />

        {/* --- Install ---------------------------------------------------- */}
        <section className="section" id="install">
          <div className="section__head">
            <h2>Install</h2>
          </div>
          <p className="section__note">
            macOS 13 or later, Apple Silicon and Intel. Updates itself.
          </p>

          <div className="hero__actions" style={{ marginBottom: "2rem" }}>
            <a className="btn" href={release.url} onClick={startDownload}>
              Download v{release.version}
            </a>
            <a className="btn btn--ghost" href={RELEASES} target="_blank" rel="noreferrer">
              All releases
            </a>
          </div>
        </section>
      </main>

      <footer className="foot">
        <span className="foot__mark">
          <Logo size={18} />
        </span>
        <a href={REPO} target="_blank" rel="noreferrer">
          Sushants-Git/Rune ↗
        </a>
      </footer>
    </div>
  );
}
