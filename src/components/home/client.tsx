"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { getOrCreateSessionId, presenceFetch, presenceHeartbeat } from "@/lib/session";

// Other visitors' cursors and click stamps, as on the old home page. Browser-only.
const RemoteCursors = dynamic(() => import("@/components/RemoteCursors"), { ssr: false });
const InteractionEffects = dynamic(() => import("@/components/InteractionEffects"), { ssr: false });
// The chat window loads the first time someone opens it.
const KurianGPT = dynamic(() => import("./KurianGPT"), { ssr: false });

export const SUGGEST = ["What are the smart glasses for?", "What's TriRank about?", "Is he open to internships?", "What is he shipping this week?"];
const openGPT = (q?: string) => window.dispatchEvent(new CustomEvent("open-kurian-gpt", { detail: { q } }));

let top = 10; // the last thing you grabbed sits on top

// Scrapbook item you can drag. Moves with `translate`, so the CSS `rotate` stays put.
export function Drag({ className, style, children }: { className: string; style: CSSProperties; children: ReactNode }) {
  return (
    <div
      className={className}
      style={style}
      onPointerDown={(e) => {
        const el = e.currentTarget;
        // where the CSS lets a finger scroll (the phone camera roll), a finger scrolls
        if (e.pointerType !== "mouse" && getComputedStyle(el).touchAction !== "none") return;
        const [x0, y0] = (el.style.translate || "0px 0px").split(" ").map(parseFloat);
        const sx = e.clientX - x0;
        const sy = e.clientY - (y0 || 0);
        el.setPointerCapture(e.pointerId);
        el.style.zIndex = String(++top);
        el.dataset.held = "";
        const move = (m: PointerEvent) => (el.style.translate = `${m.clientX - sx}px ${m.clientY - sy}px`);
        const up = () => {
          delete el.dataset.held;
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerup", up);
          el.removeEventListener("pointercancel", up);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
      }}
    >
      {children}
    </div>
  );
}

// Poke the hero photo: it swaps to the angry-filter version (made by ../design-refs/angry-filter.py), wobbles
// and talks back from beside his head. Zones are boxes in % of the photo, checked in order; the last one catches the rest.
// Poking the same zone again moves on to its next line.
const POKES = [
  { x: [48, 90], y: [0, 10], lines: ["ouch", "hey, careful with the hair", "my hair isn't messy enough for you?", "it took years to get it this messy", "ok now it's too messy"] },
  { x: [50, 84], y: [10, 32], lines: ["ouch", "no amaze", "that's my face", "personal space pls", "I'm telling GitHub"] },
  { x: [44, 92], y: [56, 84], lines: ["hey, that's Mona", "she's shy", "get your own at DevFest"] },
  { x: [0, 100], y: [0, 100], lines: ["hey!", "rude", "ok that tickles", "I'm trying to look professional here"] },
];

export function Poke({ className, madClass, bubbleClass, children }: { className: string; madClass: string; bubbleClass: string; children: ReactNode }) {
  const [said, setSaid] = useState<{ id: number; text: string } | null>(null);
  const counts = useRef<number[]>([]);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <div
      className={`${className} ${said ? madClass : ""}`}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        const i = POKES.findIndex((z) => x >= z.x[0] && x <= z.x[1] && y >= z.y[0] && y <= z.y[1]);
        const n = (counts.current[i] = (counts.current[i] ?? -1) + 1);
        setSaid({ id: Date.now(), text: POKES[i].lines[n % POKES[i].lines.length] });
        clearTimeout(calm.current);
        calm.current = setTimeout(() => setSaid(null), 2200);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (const img of e.currentTarget.querySelectorAll("img"))
          img.animate([{ rotate: "0deg" }, { rotate: "-3deg", scale: "1.03 0.97" }, { rotate: "2.5deg" }, { rotate: "-1.5deg" }, { rotate: "0deg" }], { duration: 380, easing: "ease-out" });
      }}
    >
      {children}
      {said && (
        <span key={said.id} className={bubbleClass} aria-hidden>
          {said.text}
        </span>
      )}
    </div>
  );
}

// The waving cartoon of Kurian. Holds still on its first frame under reduced motion.
export function Avatar({ className }: { className: string }) {
  return (
    <video
      className={className}
      autoPlay
      loop
      muted
      playsInline
      aria-hidden
      onPlay={(e) => matchMedia("(prefers-reduced-motion: reduce)").matches && e.currentTarget.pause()}
      // 168 KB: fetched only as it nears the screen, so it never competes with the hero
      ref={(el) => {
        if (!el) return;
        const io = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            el.src = "/waving-avatar-final.webm";
            io.disconnect();
          },
          { rootMargin: "600px" },
        );
        io.observe(el);
        return () => io.disconnect();
      }}
    />
  );
}

// Counts up to its number the first time it scrolls into view. The server renders the final text,
// so without JavaScript (or with reduced motion) the number just sits there.
export function Count({ to, className }: { to: string; className: string }) {
  return (
    <span
      className={className}
      ref={(el) => {
        const m = to.match(/\d+/);
        if (!el || !m || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const pre = to.slice(0, m.index);
        const post = to.slice(m.index! + m[0].length);
        const end = Number(m[0]);
        el.textContent = pre + 0 + post;
        const io = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            io.disconnect();
            const t0 = performance.now();
            const tick = (t: number) => {
              const k = Math.min(1, (t - t0) / 1400);
              el.textContent = pre + Math.round(end * (1 - (1 - k) ** 4)) + post;
              if (k < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          },
          { threshold: 0.6 },
        );
        io.observe(el);
        return () => io.disconnect();
      }}
    >
      {to}
    </span>
  );
}

const ist = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false });

// Kurian's local time, ticking. Filled in on the client so the server and browser never disagree.
export function Clock() {
  return (
    <time
      ref={(el) => {
        if (!el) return;
        const tick = () => (el.textContent = ist.format(new Date()));
        tick();
        const id = setInterval(tick, 15000);
        return () => clearInterval(id);
      }}
    >
      --:--
    </time>
  );
}

// The footer's letter pile (decorative). Marks itself `data-in` once a third of it is on screen,
// so CSS can drop the letters in, once.
export function Toss({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div
      className={className}
      aria-hidden
      ref={(el) => {
        if (!el) return;
        el.dataset.armed = "";
        const io = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            el.dataset.in = "";
            io.disconnect();
          },
          { threshold: 0.3 },
        );
        io.observe(el);
        return () => io.disconnect();
      }}
    >
      {children}
    </div>
  );
}

// Hands a question to KurianGPT. Terminal.tsx listens for this event, opens, and asks it.
export function Ask({ className, btnClass, chipsClass }: { className: string; btnClass: string; chipsClass: string }) {
  return (
    <>
      <form
        className={className}
        onSubmit={(e) => {
          e.preventDefault();
          openGPT(String(new FormData(e.currentTarget).get("q") ?? "").trim());
          e.currentTarget.reset();
        }}
      >
        <label htmlFor="ask-kuriangpt">Your question</label>
        <input id="ask-kuriangpt" name="q" autoComplete="off" placeholder="what is he building right now?" onFocus={() => import("./KurianGPT")} />
        <button className={btnClass}>
          Ask <span aria-hidden>→</span>
        </button>
      </form>
      <ul className={chipsClass} aria-label="Or tap a question">
        {SUGGEST.map((q) => (
          <li key={q}>
            <button type="button" onClick={() => openGPT(q)}>
              {q}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

// Any button that opens KurianGPT.
export function OpenGPT({ className, children }: { className: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => openGPT()} onPointerEnter={() => import("./KurianGPT")}>
      {children}
    </button>
  );
}

// Until the chat window has loaded, this catches the first open (a click, a question or Ctrl/⌘+K)
// and loads it; from then on the window listens for itself. The orb is the desktop's way in.
export function GPT({ orbClass, labelClass }: { orbClass: string; labelClass: string }) {
  const [first, setFirst] = useState<string | null>(null);
  useEffect(() => {
    if (first !== null) return;
    const open = (e: Event) => setFirst((e as CustomEvent<{ q?: string }>).detail?.q?.trim() ?? "");
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      setFirst("");
    };
    addEventListener("open-kurian-gpt", open);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("open-kurian-gpt", open);
      removeEventListener("keydown", key);
    };
  }, [first]);
  return (
    <>
      <OpenGPT className={orbClass}>
        <span aria-hidden>&gt;_</span>
        <span className={labelClass}>Ask KurianGPT</span>
      </OpenGPT>
      {first !== null && <KurianGPT first={first} />}
    </>
  );
}

// Phones: the three things you'd reach for, under the thumb. It rises once the hero has
// scrolled away and steps aside for the footer, which has its own form.
export function Dock({ className, askClass }: { className: string; askClass: string }) {
  return (
    <nav
      className={className}
      aria-label="Shortcuts"
      ref={(el) => {
        if (!el) return;
        // steps aside where the page has its own way to do the same: the hero, the KurianGPT band, the footer
        const parts = ["header", "#kuriangpt", "#contact"].flatMap((q) => document.querySelector(q) ?? []);
        const seen = new Map<Element, boolean>();
        const io = new IntersectionObserver((es) => {
          es.forEach((e) => seen.set(e.target, e.isIntersecting));
          const on = parts.every((p) => !seen.get(p));
          el.dataset.on = String(on);
          el.inert = !on;
        });
        parts.forEach((p) => io.observe(p));
        return () => io.disconnect();
      }}
      data-on="false"
      inert
    >
      <a href="#work">Work</a>
      <button type="button" className={askClass} onClick={() => openGPT()}>
        Ask KurianGPT
      </button>
      <a href="#contact">Say hi</a>
    </nav>
  );
}

// The phone menu: the giant words on the accent (24). A native popover; a link closes it.
// It grows out of the button: the click hands the CSS the button's box (--t --r --b --l).
export function Menu({ className, panelClass, links }: { className: string; panelClass: string; links: [string, string][] }) {
  return (
    <>
      <button
        className={className}
        popoverTarget="menu"
        aria-label="Open the menu"
        onClick={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          const { clientWidth: w, clientHeight: h } = document.documentElement;
          const box = { t: b.top, r: w - b.right, b: h - b.bottom, l: b.left };
          for (const [k, v] of Object.entries(box)) document.getElementById("menu")?.style.setProperty(`--${k}`, `${v}px`);
        }}
      >
        Menu
      </button>
      <div id="menu" popover="auto" className={panelClass}>
        <button popoverTarget="menu" popoverTargetAction="hide">
          Close <span aria-hidden>✕</span>
        </button>
        <nav aria-label="Menu">
          {links.map(([href, label]) => (
            <a key={href} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })} onClick={() => document.getElementById("menu")?.hidePopover()}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}

// The contact form. /api/contact emails Kurian; the round arrow is the send button.
export function ContactForm({ className, sendClass, noteClass }: { className: string; sendClass: string; noteClass: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  return (
    <form
      className={className}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setState("sending");
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        }).catch(() => null);
        if (res?.ok) form.reset();
        setState(res?.ok ? "sent" : "failed");
      }}
    >
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Your email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        The idea
        <textarea name="message" required rows={3} />
      </label>
      <button className={sendClass} disabled={state === "sending"} aria-label="Send">
        →
      </button>
      <p className={noteClass} role="status">
        {state === "sent" ? "Sent! I'll write back soon." : state === "failed" ? "That didn't send. Email me instead?" : ""}
      </p>
    </form>
  );
}

// Who else is here: the presence heartbeat (which also turns on the shared cursors), the live
// count and this visit's number. Renders nothing until the numbers arrive, or if presence is down.
export function Live({ className }: { className: string }) {
  const [online, setOnline] = useState<number | null>(null);
  const [visit, setVisit] = useState<number | null>(null);
  return (
    <>
      <span
        className={className}
        ref={(el) => {
          if (!el) return;
          const sessionId = getOrCreateSessionId();
          const beat = () => presenceHeartbeat().then((n) => n !== null && setOnline(n));
          const bye = () =>
            navigator.sendBeacon("/api/active-users", new Blob([JSON.stringify({ sessionId, _method: "DELETE" })], { type: "application/json" }));
          beat();
          const id = setInterval(beat, 8000);
          document.addEventListener("visibilitychange", beat);
          window.addEventListener("pagehide", bye);
          presenceFetch("/api/visits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) })
            .then((d) => d ?? presenceFetch("/api/visits"))
            .then((d) => typeof d?.visits === "number" && setVisit(d.visits));
          return () => {
            clearInterval(id);
            document.removeEventListener("visibilitychange", beat);
            window.removeEventListener("pagehide", bye);
          };
        }}
      >
        {online !== null && `${online} ${online === 1 ? "person" : "people"} here right now`}
        {online !== null && visit !== null && " · "}
        {visit !== null && `visit no. ${visit}`}
      </span>
      <RemoteCursors />
      <InteractionEffects />
    </>
  );
}
