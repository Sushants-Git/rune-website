import { useMemo, useState } from "react";
import { AGENTS, AGENT_SESSIONS } from "../data";
import AgentIcon from "./AgentIcon";
import { Hint, Prompt } from "./CommandPalette";

/* ⌘L, the list half of it: every agent session Rune can find, a tab per agent
   across the top, live ones first. From SessionPalette.swift.

   Typing filters titles, folders and accounts, and then what was said in the
   sessions — the ones found only by their transcript sort below the rest, with
   the line that matched under the title. The app waits for a pause before it
   searches transcripts; seven rows need no pause, so this does both at once.

   The preview pane the app draws beside the list is left out. On a page it
   would be a second panel to read, and the row already says what matched. */
export default function SessionPanel() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState(null); // null is "all"

  const matched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AGENT_SESSIONS.map((s) => ({ ...s, hits: [] }));

    const byName = [];
    const bySaid = [];
    for (const s of AGENT_SESSIONS) {
      const got = match(q, s.title);
      const elsewhere = [s.folder, s.account ?? ""].some((t) => t.toLowerCase().includes(q));
      if (got || elsewhere) byName.push({ ...s, hits: got?.hits ?? [] });
      else if (q.length > 1) {
        const said = match(q, s.said);
        if (said) bySaid.push({ ...s, hits: [], transcript: said });
      }
    }
    return [...byName, ...bySaid];
  }, [query]);

  const counts = useMemo(() => {
    const c = { all: matched.length };
    for (const a of AGENTS) c[a] = matched.filter((s) => s.agent === a).length;
    return c;
  }, [matched]);

  const rows = tab ? matched.filter((s) => s.agent === tab) : matched;
  const tabs = [null, ...AGENTS];

  function onKey(e) {
    // ⇥ / ⇧⇥ move between the tabs, the way the app does it.
    if (e.key === "Tab") {
      e.preventDefault();
      const i = tabs.indexOf(tab);
      setTab(tabs[(i + (e.shiftKey ? -1 : 1) + tabs.length) % tabs.length]);
    } else if (e.key === "Escape") {
      // Clear what you typed; with nothing typed, give the keyboard back, since
      // ⇥ is taken and a page should never trap you in a field.
      if (query) setQuery("");
      else e.currentTarget.blur();
    }
  }

  return (
    <div className="panel sessions" aria-label="The ⌘L agent sessions picker">
      <div className="pal__field">
        <Prompt />
        <input
          className="pal__input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKey}
          placeholder="Search sessions and what was said in them…"
          spellCheck="false"
          autoComplete="off"
          aria-label="Search agent sessions"
        />
      </div>

      <div className="sessions__tabs" role="tablist" aria-label="Agents">
        {tabs.map((a) => (
          <button
            key={a ?? "all"}
            className="sessions__tab"
            role="tab"
            aria-selected={tab === a}
            onClick={() => setTab(a)}
          >
            {a ?? "all"}
            <span>{counts[a ?? "all"]}</span>
          </button>
        ))}
      </div>

      <div className="panel__rule" />

      {rows.length === 0 ? (
        <p className="pal__empty">No sessions match</p>
      ) : (
        <ul className="pal__list sessions__list">
          {rows.map((s) => (
            <li className="pal__row sessions__row" key={s.id}>
              <AgentIcon agent={s.agent} />
              <span className="sessions__text">
                <span className="pal__name">
                  <Highlight text={s.title} hits={s.hits} />
                </span>
                <span className="pal__path">
                  {s.transcript ? (
                    <>
                      “<Highlight text={s.transcript.text} hits={s.transcript.hits} />”
                    </>
                  ) : (
                    [s.account, s.folder].filter(Boolean).join("  ·  ")
                  )}
                </span>
              </span>
              <span className="pal__spacer" />
              {s.live ? (
                <span className="pal__chip pal__chip--strong">[live]</span>
              ) : (
                <span className="pal__chip">{s.when}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="panel__rule" />

      <div className="pal__foot">
        <Hint keys={["⏎"]} label="resume" />
        <Hint keys={["⇥"]} label="agent" />
        <Hint keys={["esc"]} label="dismiss" />
      </div>
    </div>
  );
}

function Highlight({ text, hits }) {
  if (!hits?.length) return text;
  const set = new Set(hits);
  return [...text].map((ch, i) =>
    set.has(i) ? <mark key={i}>{ch}</mark> : <span key={i}>{ch}</span>
  );
}

/* Telescope-style matching, the one rule ⌘L uses everywhere
   (AgentHistory.matchRanges): the query as written, or else every word of it,
   each as written or — three letters or more — as its letters in order inside
   one word, with at most 8 letters between two of them. So `intersection`
   finds `interhihellosection`, but not the same letters strewn across a
   sentence. Returns the matched indices, or null. */
const MAX_GAP = 8;

function match(query, text) {
  const q = query.trim().toLowerCase();
  const t = text.toLowerCase();
  if (!q) return { text, hits: [] };

  const whole = t.indexOf(q);
  if (whole >= 0) return { text, hits: range(whole, q.length) };

  const hits = [];
  for (const word of q.split(/\s+/)) {
    const at = t.indexOf(word);
    if (at >= 0) hits.push(...range(at, word.length));
    else if (word.length >= 3) {
      const got = inOneWord(word, t);
      if (!got) return null;
      hits.push(...got);
    } else return null;
  }
  return { text, hits };
}

function inOneWord(word, t) {
  for (let start = 0; start < t.length; start++) {
    if (t[start] !== word[0]) continue;
    const hits = [start];
    let gap = 0;
    for (let i = start + 1; i < t.length && hits.length < word.length; i++) {
      if (/\s/.test(t[i])) break;
      if (t[i] === word[hits.length]) {
        hits.push(i);
        gap = 0;
      } else if (++gap > MAX_GAP) break;
    }
    if (hits.length === word.length) return hits;
  }
  return null;
}

function range(from, n) {
  return Array.from({ length: n }, (_, i) => from + i);
}
