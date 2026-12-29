import { WORKSPACES } from "../data";
import AgentIcon from "./AgentIcon";
import Badge from "./Badge";
import { Hint, Prompt, Star } from "./CommandPalette";

/* The indicators, shown on the thing they appear on rather than described in a
   legend beside it. A row of ⌘K is small enough to reproduce exactly, so there
   is no reason to make anyone map a swatch back onto a screenshot.

   The same six rows as the switcher in the hero, so this is the panel you have
   already seen rather than a diagram of it. Between them they cover the whole
   vocabulary: three working with the clock running, one waiting on you, and two
   plain programs that say nothing at all. */
export default function StatusPanel() {
  const rows = WORKSPACES;

  return (
    <div className="panel statuspanel" aria-label="The ⌘K switcher">
      <div className="pal__field">
        <Prompt />
        <span className="pal__input pal__input--still">Search workspaces…</span>
      </div>

      <div className="panel__rule" />

      <ul className="pal__list">
        {rows.map((row) => (
          <li className="pal__row" key={row.id}>
            <AgentIcon agent={row.agent} program={row.program} />
            {row.pinned && <Star />}
            <span className="pal__name">{row.name}</span>
            <span className="pal__path">{row.path}</span>
            <span className="pal__spacer" />
            <Badge activity={row.activity} headline={row.headline} detail={row.detail} elapsed={row.elapsed} />
          </li>
        ))}
      </ul>

      <div className="panel__rule" />

      <div className="pal__foot">
        <Hint keys={["⌘R"]} label="rename" />
        <Hint keys={["⌘P"]} label="pin" />
        <Hint keys={["→"]} label="notify" />
        <Hint keys={["←"]} label="detach" />
        <Hint keys={["esc"]} label="dismiss" />
      </div>
    </div>
  );
}
