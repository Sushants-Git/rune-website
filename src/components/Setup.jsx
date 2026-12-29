import { QUARANTINE, REPO } from "../data";
import Cmd from "./Cmd";
import Logo from "./Logo";

/* The page you land on when you press Download.

   The download has already started; this is what to do with the file once it
   arrives. Laid out the way Hunch's setup page is: the mark and one line on
   top, then four cards. The two quick steps sit side by side with a small
   drawing each, and the two that need a sentence more take the full width.

   The drawings are markup, not screenshots. A screenshot dates the moment
   macOS moves a button, and the last set still said Rune 0.13.8 in its title
   bar eighteen releases later. */
export default function Setup({ version, downloadUrl }) {
  return (
    <main className="su">
      <header className="su__head">
        <a href="#" aria-label="Back to Rune">
          <Logo size={56} />
        </a>
        <h1>Thanks for downloading</h1>
        <p className="su__lede">
          Your download should start by itself. If it didn't,{" "}
          <a href={downloadUrl}>download Rune {version} here</a>.
        </p>
      </header>

      <ol className="su__steps">
        <li>
          <div className="su__art" aria-hidden="true">
            <div className="su__bub su__file">
              <Logo size={22} />
              <span>
                Rune.dmg<small>17 MB · Done</small>
              </span>
            </div>
          </div>
          <div className="su__txt">
            <em />
            <h2>Open Rune.dmg</h2>
            <p>It's in Downloads. If there are several, open the newest.</p>
          </div>
        </li>

        <li>
          <div className="su__art" aria-hidden="true">
            <div className="su__app">
              <Logo size={44} />
              Rune
            </div>
            <span className="su__arrow">→</span>
            <div className="su__app">
              <svg className="su__folder" viewBox="0 0 44 38">
                <defs>
                  <linearGradient id="su-fold" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#7cc8ff" />
                    <stop offset="1" stopColor="#3f9bf2" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#su-fold)"
                  d="M0 7a5 5 0 0 1 5-5h10.3a4 4 0 0 1 3 1.35L21 6.5h17a6 6 0 0 1 6 6V32a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z"
                />
              </svg>
              Applications
            </div>
          </div>
          <div className="su__txt">
            <em />
            <h2>Drag Rune into Applications</h2>
            <p>Onto the folder beside it. Then eject the Rune disk.</p>
          </div>
        </li>

        <li className="su__wide">
          <div className="su__txt">
            <em />
            <h2>Allow Rune to open</h2>
            <p>
              macOS blocks apps without a paid Apple signature. Paste this into Terminal
              once.
            </p>
          </div>
          <div className="su__cmd">
            <Cmd cmd={QUARANTINE} />
          </div>
          <p className="su__or">Or do it without Terminal:</p>
          <div className="su__shots">
            <div className="su__shot">
              <div className="su__art" aria-hidden="true">
                <div className="su__stack">
                  <div className="su__bub su__side">
                    <div>General</div>
                    <div className="su__on">Privacy &amp; Security</div>
                    <div>Touch ID &amp; Password</div>
                  </div>
                  <span className="su__down">↓</span>
                  <span>Security</span>
                </div>
              </div>
              <p>
                <span>
                  Open Rune once, then open <b>System Settings</b> and click{" "}
                  <b>Privacy &amp; Security</b>. Scroll down to <b>Security</b>.
                </span>
              </p>
            </div>
            <div className="su__shot">
              <div className="su__art" aria-hidden="true">
                <div className="su__bub su__row">
                  <span>"Rune" was blocked to protect your Mac.</span>
                  <span className="su__key su__go">Open Anyway</span>
                </div>
              </div>
              <p>
                <span>
                  Click <b>Open Anyway</b> and confirm.
                </span>
              </p>
            </div>
          </div>
        </li>

        <li className="su__wide su__last">
          <div className="su__art" aria-hidden="true">
            <div className="su__bub su__keys">
              <kbd>⌘</kbd>
              <kbd>K</kbd>
            </div>
          </div>
          <div className="su__txt">
            <em />
            <h2>Open Rune</h2>
            <p>
              It uses the Ghostty config you already have. Press <b>⌘K</b> to see your
              workspaces.
            </p>
          </div>
        </li>
      </ol>

      <footer className="su__foot">
        <a href="#">← Back to the site</a> ·{" "}
        <a href={REPO} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </footer>
    </main>
  );
}
