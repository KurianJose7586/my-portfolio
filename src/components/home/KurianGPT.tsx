"use client";

// KurianGPT, the chat window. Loaded only when someone first opens it (client.tsx's GPT); after
// that it listens for "open-kurian-gpt" (with an optional question) and Ctrl/⌘+K itself.
// Plain questions go to /api/chat; the terminal's commands still answer on the spot.
// An answer can come with a tour: the window steps aside and the page shows what it said,
// one stop at a time (Home.tsx tags each stop with data-tour), circled, with a handwritten note.
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import { siteConfig } from "@/lib/data";
import { getEasterEggs, projectDetails, terminalCommands } from "@/lib/terminalData";
import { Avatar, SUGGEST } from "./client";
import g from "./gpt.module.css";

type Stop = { stop: string; note: string };
type Turn = { who: "you" | "gpt" | "cmd" | "err"; text: string; tour?: Stop[] };
type Tour = { stops: Stop[]; at: number; auto: boolean; say: string };

const COMMANDS = ["whoami", "projects", "research", "skills", "contact", "help"];
const HELP = `Ask anything about Kurian in plain words, or run one of these:

whoami        who he is
projects      everything he's built
research      the TriRank paper
skills        what he builds with
contact       how to reach him
open <name>   one project up close
clear         start over`;
const THINKING = ["reading Kurian's notes", "checking his GitHub", "finding it on the page"];

// Hand-drawn marks drawn in a 100×100 box: a loop for small things, a frame for big ones.
// Scaled to the stop's real size in pixels, because the drawing-on animation measures the line
// before any stretching, and a stretched line comes out as dashes.
const RING = "M52 6C84 4 98 26 96 52C94 80 70 96 46 95C18 94 3 74 5 48C7 22 28 7 60 10";
const FRAME = "M3 6C34 3 68 5 97 4C96 34 98 66 96 96C66 98 34 95 4 97C2 66 5 34 2 2";
const fit = (d: string, w: number, h: number) => d.replace(/(\d+) (\d+)/g, (_, x, y) => `${(x * w) / 100} ${(y * h) / 100}`);
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const dwell = (note: string) => 4500 + 45 * note.length; // long enough to read the note
const commands = terminalCommands as Record<string, { content: string }>;
const eggs = getEasterEggs();

// The commands answer here, without a round trip.
function local(q: string) {
  const k = q.toLowerCase();
  if (k === "help") return HELP;
  if (commands[k]) return commands[k].content.replace(" (Tab completes names)", "");
  const p = k.startsWith("open ") && projectDetails[k.slice(5).trim()];
  if (p) return `${p.title}\n\n${p.content}`;
  return k !== "pwd" ? eggs[k] : undefined; // pwd's joke is about the old terminal
}

// Replies are plain text: `commands` become buttons, addresses become links, "- " lines bullets.
const TOKENS = /(`[^`]+`|https?:\/\/\S*[^\s.,)]|[\w.+-]+@[\w-]+\.[\w.]*\w)/g;
function Rich({ text, run, pre }: { text: string; run: (q: string) => void; pre?: boolean }) {
  return text.split("\n").map((line, i) => {
    const bullet = !pre && /^\s*[-•]\s/.test(line);
    const indent = pre ? line.length - line.trimStart().length : 0; // a hanging indent, so wrapped lines stay under their own text
    return (
      <span key={i} className={bullet ? g.bullet : g.line} style={{ "--i": i, paddingLeft: indent ? `${indent}ch` : undefined } as CSSProperties}>
        {(bullet ? line.replace(/^\s*[-•]\s/, "") : line.trimStart())
          .split(TOKENS)
          .map((part, j) =>
            j % 2 === 0 ? (
              part
            ) : part.startsWith("`") ? (
              <button key={j} type="button" className={g.run} onClick={() => run(part.slice(1, -1))}>
                {part.slice(1, -1)}
              </button>
            ) : (
              <a key={j} href={part.includes("@") && !part.startsWith("http") ? `mailto:${part}` : part} target="_blank" rel="noreferrer">
                {part}
              </a>
            ),
          )}
      </span>
    );
  });
}

export default function KurianGPT({ first }: { first: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const lastQ = useRef("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [tour, setTour] = useState<Tour | null>(null);
  const [soon, setSoon] = useState<{ stops: Stop[]; wait: number } | null>(null); // a tour about to start
  const soonTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mark = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLParagraphElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const touring = tour !== null;

  const show = () => {
    const d = dlg.current;
    if (!d || d.open) return;
    setTour(null);
    d.showModal();
    if (matchMedia("(pointer: fine)").matches) field.current?.focus(); // no surprise keyboard on phones
  };

  async function send(raw: string) {
    const q = raw.trim().replace(/^ask\s+(["']?)(.+)\1$/i, "$2").trim();
    if (!q || busy) return;
    lastQ.current = q;
    if (q.toLowerCase() === "clear") return setTurns([]);
    const hit = local(q);
    if (hit) return setTurns((t) => [...t, { who: "you", text: q }, { who: "cmd", text: hit }]);
    // the server keeps the last 4000 characters of this
    const history = turns.map((t) => `${t.who === "you" ? "Visitor" : "KurianGPT"}: ${t.text}`).join("\n");
    setTurns((t) => [...t, { who: "you", text: q }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, history }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error(data.error || `HTTP ${res.status}`);
      const stops: Stop[] = Array.isArray(data.tour) ? data.tour : [];
      setTurns((t) => [...t, { who: "gpt", text: data.reply, tour: stops }]);
      // Time to read the answer, then the page shows it. Typing or closing calls it off; never on its own under reduced motion.
      if (stops.length && !reduced()) {
        const wait = Math.min(6000, 2000 + 20 * data.reply.length);
        setSoon({ stops, wait });
        soonTimer.current = setTimeout(() => startTour(stops, data.reply), wait);
      }
    } catch (e) {
      setTurns((t) => [...t, { who: "err", text: (e as Error).message }]);
    } finally {
      setBusy(false);
    }
  }

  function callOff() {
    clearTimeout(soonTimer.current);
    setSoon(null);
  }
  function startTour(stops: Stop[], reply: string) {
    callOff();
    dlg.current?.close();
    setTour({ stops, at: 0, auto: !reduced(), say: reply.split("\n")[0] });
  }
  const move = (by: number) => setTour((t) => t && { ...t, at: Math.min(Math.max(t.at + by, 0), t.stops.length - 1), auto: false });

  const onOpen = useEffectEvent((q?: string) => {
    show();
    if (q) send(q);
  });
  useEffect(() => {
    const open = (e: Event) => onOpen((e as CustomEvent<{ q?: string }>).detail?.q);
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      if (dlg.current?.open) dlg.current.close();
      else onOpen();
    };
    addEventListener("open-kurian-gpt", open);
    addEventListener("keydown", key);
    const id = setTimeout(() => onOpen(first)); // the open that loaded this window
    return () => {
      removeEventListener("open-kurian-gpt", open);
      removeEventListener("keydown", key);
      clearTimeout(id);
    };
  }, [first]);

  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => setStep((n) => n + 1), 1400);
    return () => clearInterval(id);
  }, [busy]);

  // One stop: open whatever hides it, bring it on screen, and keep the mark and note on it every frame
  // (the page scrolls, the phone's deck swipes, a card grows as it opens).
  useEffect(() => {
    if (!tour) return;
    const { stops, at, auto } = tour;
    const el = document.querySelector<HTMLElement>(`[data-tour="${CSS.escape(stops[at].stop)}"]`);
    if (!el?.getClientRects().length) {
      const id = setTimeout(() => setTour((t) => t && (t.at + 1 < t.stops.length ? { ...t, at: t.at + 1 } : null)));
      return () => clearTimeout(id);
    }
    let opened = false;
    for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) {
      if (!d.open) [d.open, opened] = [true, true];
    }
    const go = setTimeout(
      () => el.scrollIntoView({ behavior: reduced() ? "instant" : "smooth", block: el.offsetHeight > innerHeight * 0.6 ? "start" : "center", inline: "center" }),
      opened ? 450 : 0, // let a card finish opening first
    );
    let raf = 0;
    const follow = () => {
      const m = mark.current, n = note.current;
      if (m && n) {
        const r = el.getBoundingClientRect();
        // a loop for small things (wide enough to clear the corners), a frame for big ones and long rows
        const ring = r.width < Math.min(520, innerWidth * 0.6) && r.height < 240 && r.width < r.height * 4;
        // the drawn line wobbles up to 4% inside its box, so the gap grows with the size; kept on screen for full-width blocks
        const [px, py] = ring ? [r.width * 0.2 + 16, r.height * 0.3 + 14] : [10 + r.width * 0.045, 10 + r.height * 0.045];
        const left = Math.max(4, r.left - px);
        const [w, h] = [Math.round(Math.min(innerWidth - 4, r.right + px) - left), Math.round(r.height + 2 * py)];
        Object.assign(m.style, { left: `${left}px`, top: `${r.top - py}px`, width: `${w}px`, height: `${h}px` });
        const svg = m.firstElementChild!;
        if (svg.getAttribute("viewBox") !== `0 0 ${w} ${h}`) {
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          const d = fit(ring ? RING : FRAME, w, h);
          m.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
        }
        // the note goes under the mark if it clears the tour bar, over it if not, and always stays on screen
        const floor = (bar.current?.getBoundingClientRect().top ?? innerHeight) - 8;
        const below = r.bottom + py + 8;
        const y = below + n.offsetHeight < floor ? below : r.top - py - 8 - n.offsetHeight;
        const x = Math.min(Math.max(12, r.left), innerWidth - n.offsetWidth - 12);
        n.style.translate = `${x}px ${Math.min(Math.max(8, y), floor - n.offsetHeight)}px`;
      }
      raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
    const next = auto && at + 1 < stops.length ? setTimeout(() => setTour((t) => t && { ...t, at: t.at + 1 }), dwell(stops[at].note)) : undefined;
    return () => {
      clearTimeout(go);
      clearTimeout(next);
      cancelAnimationFrame(raf);
    };
  }, [tour]);

  // While touring: ← → walk the stops, Esc ends it, and the page's own dock and key step aside
  useEffect(() => {
    if (!touring) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowLeft") move(-1);
      else if (e.key === "Escape") setTour(null);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", key);
    document.documentElement.dataset.touring = "";
    return () => {
      removeEventListener("keydown", key);
      delete document.documentElement.dataset.touring;
    };
  }, [touring]);

  // keep the latest question at the top, so a long answer reads from its start
  useEffect(() => {
    const el = log.current;
    const mine = el?.querySelectorAll<HTMLElement>("[data-who=you]");
    const q = mine?.[mine.length - 1];
    if (el && q) el.scrollTo({ top: q.offsetTop - 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [turns]);

  const stop = tour?.stops[tour.at];
  return (
    <>
    {tour && stop && (
      <>
        <div ref={mark} key={`m${tour.at}`} className={g.mark} aria-hidden>
          <svg viewBox="0 0 100 100">
            <path pathLength={1} d={RING} />
            <path pathLength={1} d={RING} />
          </svg>
        </div>
        {stop.note && (
          <p ref={note} key={`n${tour.at}`} className={g.note} aria-hidden>
            {stop.note}
          </p>
        )}
        <div ref={bar} className={g.tourBar} role="region" aria-label="KurianGPT is showing you around">
          {tour.auto && tour.at + 1 < tour.stops.length && <i key={tour.at} className={g.tick} style={{ animationDuration: `${dwell(stop.note)}ms` }} />}
          <p className={g.say}>{tour.say}</p>
          <p className={g.tourLabel} aria-live="polite">
            <span className={g.sr}>
              Stop {tour.at + 1} of {tour.stops.length}: {stop.note}
            </span>
            <span aria-hidden>
              {tour.at + 1} / {tour.stops.length}
            </span>
          </p>
          <button type="button" onClick={() => move(-1)} disabled={tour.at === 0} aria-label="Previous stop">
            ←
          </button>
          <button type="button" onClick={() => move(1)} disabled={tour.at + 1 === tour.stops.length} aria-label="Next stop">
            →
          </button>
          <button type="button" className={g.tourBack} onClick={show}>
            Back to chat
          </button>
          <button type="button" onClick={() => setTour(null)} aria-label="End the tour">
            ✕
          </button>
        </div>
      </>
    )}
    <dialog ref={dlg} className={g.dialog} aria-labelledby="gpt-title" onClose={callOff} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className={g.box}>
        <header className={g.head}>
          <Avatar className={g.face} />
          <div>
            <h2 className={g.title} id="gpt-title">
              KurianGPT
            </h2>
            <p className={g.sub}>
              <i className={g.dot} /> notes + live GitHub
            </p>
          </div>
          {turns.length > 0 && (
            <button type="button" className={g.tool} onClick={() => (callOff(), setTurns([]))}>
              Clear
            </button>
          )}
          <button type="button" className={g.tool} onClick={() => dlg.current?.close()} aria-label="Close KurianGPT">
            ✕
          </button>
        </header>

        <div ref={log} className={g.log} role="log">
          {turns.length === 0 && (
            <div className={g.start}>
              <p className={g.hello}>Hi! Ask me anything about Kurian.</p>
              <ul className={g.suggest}>
                {SUGGEST.map((q) => (
                  <li key={q}>
                    <button type="button" onClick={() => send(q)}>
                      {q} <span aria-hidden>→</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className={g.cmds}>
                <span>or run</span>
                {COMMANDS.map((c) => (
                  <button key={c} type="button" className={g.run} onClick={() => send(c)}>
                    {c}
                  </button>
                ))}
              </p>
            </div>
          )}
          {turns.map((t, i) => (
            <div key={i} data-who={t.who} className={g[t.who]}>
              <span className={g.who}>{t.who === "you" ? "you" : t.who === "cmd" ? `$ ${turns[i - 1]?.text}` : "kuriangpt"}</span>
              {t.who === "you" ? (
                <p>{t.text}</p>
              ) : t.who === "err" ? (
                <p>
                  That didn&apos;t go through ({t.text}). Try again in a bit, or email{" "}
                  <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
                </p>
              ) : (
                <div className={g.text}>
                  <Rich text={t.text} run={send} pre={t.who === "cmd"} />
                  {!!t.tour?.length && (
                    <button
                      type="button"
                      className={`${g.replay} ${soon?.stops === t.tour ? g.soon : ""}`}
                      style={soon?.stops === t.tour ? { animationDuration: `${soon.wait}ms` } : undefined}
                      onClick={() => startTour(t.tour!, t.text)}
                    >
                      Show me on the page <span aria-hidden>↗</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          {busy && (
            <div className={g.thinking} aria-hidden>
              <span className={g.who}>kuriangpt</span>
              <p>
                {THINKING[step % THINKING.length]}
                <i className={g.caret} />
              </p>
            </div>
          )}
        </div>

        <form
          className={g.bar}
          onSubmit={(e) => {
            e.preventDefault();
            send(field.current!.value);
            field.current!.value = "";
          }}
        >
          <label className={g.sr} htmlFor="gpt-q">
            Ask KurianGPT
          </label>
          <span className={g.prompt} aria-hidden>
            &gt;
          </span>
          <input
            ref={field}
            id="gpt-q"
            name="q"
            autoComplete="off"
            enterKeyHint="send"
            placeholder="Ask about Kurian, or type help"
            onInput={callOff}
            onKeyDown={(e) => {
              if (e.key !== "ArrowUp" || e.currentTarget.value) return;
              e.preventDefault();
              e.currentTarget.value = lastQ.current;
            }}
          />
          <button className={g.send} aria-label="Send" disabled={busy}>
            →
          </button>
        </form>
        <p className={g.keys}>⌘K / Ctrl+K opens and closes · Esc closes · ↑ last question</p>
      </div>
    </dialog>
    </>
  );
}
