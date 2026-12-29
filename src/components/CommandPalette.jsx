import { useEffect, useMemo, useRef, useState } from "react";
import { WORKSPACES, fuzzy } from "../data";
import AgentIcon from "./AgentIcon";
import Badge from "./Badge";

/* The ⌘K switcher, working the way it does in the app: type to filter by the
   name on the row and nothing else, ↑/↓ to move, ⏎ to pick, ⎋ to clear.

   Filtering uses the same scoring function the terminal uses, ported from
   SwitcherPalette.swift, so `usl` really does find `usr-local` here too. */
export default function CommandPalette({
  onPick,
  onClose,
  onTakeover,
  onHighlight,
  inputRef,
  currentId,
  scripted = false,
  scriptSelection = 0,
  openToken = 0,
}) {
  const [query, setQuery] = useState("");
  const [ownSelection, setOwnSelection] = useState(0);
  const [bells, setBells] = useState({});
  const listRef = useRef(null);

  // While the demo is driving, the highlighted row comes from outside.
  const selection = scripted ? scriptSelection : ownSelection;
  const setSelection = scripted ? () => {} : setOwnSelection;

  const rows = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return WORKSPACES.map((w) => ({ ...w, hits: [] }));

    return WORKSPACES.map((w, index) => {
      const got = fuzzy(trimmed, w.name);
      return got ? { ...w, hits: got.hits, score: got.score, index } : null;
    })
      .filter(Boolean)
      .sort((a, b) => (a.score !== b.score ? b.score - a.score : a.index - b.index));
  }, [query]);

  // Filtering can shrink the list out from under the selection.
  useEffect(() => {
    setOwnSelection((s) => Math.min(s, Math.max(rows.length - 1, 0)));
  }, [rows.length]);

  /* Keep the highlighted row in view by scrolling the list, and only the list.

     This was `row.scrollIntoView({ block: "nearest" })`, which scrolls the
     nearest scrollable ancestor — and when the list is short enough not to
     overflow, that ancestor is the document. So every step of the opening
     demo, which walks the highlight down five rows, scrolled the page back up
     to the panel while you were reading something further down. */
  useEffect(() => {
    const list = listRef.current;
    const row = list?.children[selection];
    if (!list || !row) return;

    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }, [selection]);

  /* Every ⌘K starts on the workspace you are in, which the parent hands over as
     `scriptSelection`. Opening on the first row instead would mean the window
     behind the palette jumped somewhere else before you had pressed anything.

     Only ⌘K bumps the token. Typing must not, or the reset lands mid-word and
     clears the query out from under you. */
  useEffect(() => {
    if (!openToken) return;
    setQuery("");
    setOwnSelection(scriptSelection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openToken]);

  // Taking over some other way (clicking in, typing while the demo runs) keeps
  // the row the demo was on rather than snapping back to the top.
  const wasScripted = useRef(scripted);
  useEffect(() => {
    if (wasScripted.current && !scripted) setOwnSelection(scriptSelection);
    wasScripted.current = scripted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scripted]);

  // Whatever is highlighted is what the terminal behind shows, so moving the
  // selection is also a preview. Reported by id so a re-render of the same row
  // doesn't churn the parent.
  const highlighted = rows[selection] ?? null;
  useEffect(() => {
    onHighlight?.(highlighted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlighted?.id]);

  function handleKey(e) {
    if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")) {
      e.preventDefault();
      if (rows.length) setSelection((s) => (s + 1) % rows.length);
    } else if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "p")) {
      e.preventDefault();
      if (rows.length) setSelection((s) => (s - 1 + rows.length) % rows.length);
    } else if (e.key === "ArrowRight" && e.target.selectionStart === query.length) {
      /* → rings you when that agent stops; twice, every time it stops. Only at
         the end of the query, so it never competes with moving the caret
         through what you typed — the same rule the app follows. */
      e.preventDefault();
      const row = rows[selection];
      if (row?.agent) {
        setBells((b) => ({ ...b, [row.id]: NEXT_BELL[b[row.id] ?? "off"] }));
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (rows[selection]) onPick?.(rows[selection]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      // Escape clears what you typed; a second one puts the palette away, which
      // is the order you'd want when you're halfway through a search.
      if (query) {
        setQuery("");
        setSelection(0);
      } else {
        onClose?.();
      }
    }
  }

  return (
    <div className="panel">
      <div className="pal__field">
        <Prompt />
        <input
          ref={inputRef}
          className="pal__input"
          value={query}
          onChange={(e) => {
            onTakeover?.();
            setQuery(e.target.value);
            setOwnSelection(0);
          }}
          onFocus={() => onTakeover?.()}
          onKeyDown={handleKey}
          placeholder="Search workspaces…"
          spellCheck="false"
          autoComplete="off"
          role="combobox"
          aria-label="Search workspaces"
          aria-expanded={rows.length > 0}
          aria-controls="pal-list"
          aria-activedescendant={rows[selection] ? `pal-${rows[selection].id}` : undefined}
        />
      </div>

      <div className="panel__rule" />

      {rows.length === 0 ? (
        <p className="pal__empty">No workspaces match</p>
      ) : (
        <ul id="pal-list" className="pal__list" ref={listRef} role="listbox" aria-label="Workspaces">
          {rows.map((row, i) => (
            <li
              key={row.id}
              id={`pal-${row.id}`}
              className="pal__row"
              data-sel={i === selection}
              role="option"
              aria-selected={i === selection}
              /* No hover-to-select. The highlighted row drives the window
                 behind the palette, so letting a passing cursor move it would
                 repaint the terminal every time the mouse crossed the list. */
              onClick={() => onPick?.(row)}
            >
              <AgentIcon agent={row.agent} program={row.program} />

              {/* A pinned row is already at the top; the star says why it's
                  there, rather than leaving you to work it out. */}
              {row.pinned && <Star />}
              <span className="pal__name">
                <Highlight text={row.name} hits={row.hits} />
              </span>
              <span className="pal__path">{row.path}</span>
              <span className="pal__spacer" />

              <Badge activity={row.activity} headline={row.headline} detail={row.detail} elapsed={row.elapsed} />
              {bells[row.id] && bells[row.id] !== "off" && (
                <Bell always={bells[row.id] === "always"} />
              )}
              {row.id === currentId && <Here />}
            </li>
          ))}
        </ul>
      )}

      <div className="panel__rule" />

      {/* The same six as hintBar() in SwitcherPalette.swift. Arrows moving a
          selection and ⏎ taking it are what every list on the machine already
          does, so they are left out. `esc` says dismiss rather than close,
          because ⌘W closes a workspace and two hints both labelled close would
          be a riddle in the one place that exists to answer them. */}
      <div className="pal__foot">
        <Hint keys={["⌘R"]} label="rename" />
        <Hint keys={["⌘P"]} label="pin" />
        <Hint keys={["→"]} label="notify" />
        <Hint keys={["←"]} label="detach" />
        <Hint keys={["⌘W"]} label="close" />
        <Hint keys={["esc"]} label="dismiss" />
      </div>
    </div>
  );
}

/* off → once → always → off. Two different bells, because they promise
   different things: the ringing one says "every time". */
const NEXT_BELL = { off: "once", once: "always", always: "off" };

function Highlight({ text, hits }) {
  if (!hits?.length) return text;
  const set = new Set(hits);
  return [...text].map((ch, i) =>
    set.has(i) ? <mark key={i}>{ch}</mark> : <span key={i}>{ch}</span>
  );
}

export function Hint({ keys, label }) {
  return (
    <span className="pal__hint">
      {keys.map((k) => (
        <span className="pal__key" key={k}>
          {k}
        </span>
      ))}
      {label}
    </span>
  );
}

/* The `›` before the search field, in the accent — a shell prompt, which is
   what the field is standing in for. PalettePrompt in SwitcherPalette.swift. */
export function Prompt() {
  return (
    <span className="pal__prompt" aria-hidden="true">
      ›
    </span>
  );
}

export function Star() {
  return (
    <span className="pal__star" aria-label="Pinned">
      ★
    </span>
  );
}

/* Where you are: a dot in the accent rather than the word "current", which was
   the widest thing on the row and repeated what the row mostly implied. */
export function Here() {
  return <i className="pal__here" title="The workspace you came from" aria-label="Current" />;
}

function Bell({ always }) {
  const hint = always
    ? "Notifies you every time this agent stops"
    : "Notifies you the next time this agent stops";
  return (
    <svg className="pal__bell" width="12" height="12" viewBox="0 0 16 16" aria-label={hint}>
      <title>{hint}</title>
      <path
        fill="currentColor"
        d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5v2.6L2.2 10.9a.7.7 0 0 0 .6 1.1h10.4a.7.7 0 0 0 .6-1.1L12.5 8.6V6A4.5 4.5 0 0 0 8 1.5ZM6.2 13a1.9 1.9 0 0 0 3.6 0Z"
      />
      {always && (
        <path
          d="M1.2 4.2a6 6 0 0 0 0 4.6M14.8 4.2a6 6 0 0 1 0 4.6"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}
