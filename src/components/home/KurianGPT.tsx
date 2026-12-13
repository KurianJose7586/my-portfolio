"use client";

// KurianGPT, the chat window. Loaded only when someone first opens it (client.tsx's GPT); after
// that it listens for "open-kurian-gpt" (with an optional question) and Ctrl/⌘+K itself.
// Plain questions go to /api/chat; the terminal's commands still answer on the spot.
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import { siteConfig } from "@/lib/data";
import { getEasterEggs, projectDetails, terminalCommands } from "@/lib/terminalData";
import { Avatar, SUGGEST } from "./client";
import g from "./gpt.module.css";

type Turn = { who: "you" | "gpt" | "cmd" | "err"; text: string };

const COMMANDS = ["whoami", "projects", "research", "skills", "contact", "help"];
const HELP = `Ask anything about Kurian in plain words, or run one of these:

whoami        who he is
projects      everything he's built
research      the TriRank paper
skills        what he builds with
contact       how to reach him
open <name>   one project up close
clear         start over`;
const THINKING = ["reading Kurian's notes", "checking the projects", "writing it up"];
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

  const show = () => {
    const d = dlg.current;
    if (!d || d.open) return;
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
    const history = turns.map((t) => (t.who === "you" ? `User ran: ${t.text}` : `Terminal: ${t.text}`)).join("\n");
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
      setTurns((t) => [...t, { who: "gpt", text: data.reply }]);
    } catch (e) {
      setTurns((t) => [...t, { who: "err", text: (e as Error).message }]);
    } finally {
      setBusy(false);
    }
  }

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

  // keep the latest question at the top, so a long answer reads from its start
  useEffect(() => {
    const el = log.current;
    const mine = el?.querySelectorAll<HTMLElement>("[data-who=you]");
    const q = mine?.[mine.length - 1];
    if (el && q) el.scrollTo({ top: q.offsetTop - 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [turns]);

  return (
    <dialog ref={dlg} className={g.dialog} aria-labelledby="gpt-title" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className={g.box}>
        <header className={g.head}>
          <Avatar className={g.face} />
          <div>
            <h2 className={g.title} id="gpt-title">
              KurianGPT
            </h2>
            <p className={g.sub}>
              <i className={g.dot} /> from Kurian&apos;s notes
            </p>
          </div>
          {turns.length > 0 && (
            <button type="button" className={g.tool} onClick={() => setTurns([])}>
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
  );
}
