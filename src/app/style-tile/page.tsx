import { Fragment, type CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Anton, Gochi_Hand, Inter_Tight } from "next/font/google";
import Image from "next/image";
import { bioData, experienceData, featuredProjects, heroData, siteConfig } from "@/lib/data";
import FontTest from "./FontTest";
import { Avatar, Clock, Count, Drag, Toss } from "@/components/home/client";
import s from "./tile.module.css";

export const metadata: Metadata = { title: "Style tile", robots: { index: false, follow: false } };

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });
const hand = Gochi_Hand({ weight: "400", subsets: ["latin"], variable: "--font-hand" });

const swatches = [
  { name: "paper", hex: "#F3EFE7", note: "45–55% · page" },
  { name: "ink", hex: "#0B0A09", note: "20–30% · 17.3:1" },
  { name: "accent", hex: "var(--accent)", note: "10–15% · fills" },
  { name: "accent-deep", hex: "var(--accent-deep)", note: "small text · 4.5:1" },
  { name: "stone", hex: "#C9C2BA", note: "hairlines" },
  { name: "muted", hex: "#6B655F", note: "body · 5.0:1" },
];

// Funny, but every one is true: the talk, git blame the Constitution, the DevFest photo up top.
const stats = [
  { n: "10", label: "AI agents I bossed around on stage. At the same time." },
  { n: "2", label: "Indian laws rebuilt as git repos. Parliament, please slow down." },
  { n: "1", label: "Octocat plush, hugged at DevFest Noida. Evidence above." },
];

// Experience grouped by the year each role started, between two bookends.
const startYear = (period: string) => period.match(/\d{4}/)?.[0];
const track = [
  { y: "2023", items: [{ co: "Galgotias University", role: "B.Tech CSE, AI & ML", line: "Signed up for four years of AI & ML.", now: false }] },
  ...["2025", "2026"].map((y) => ({
    y,
    items: experienceData
      .filter((e) => startYear(e.period) === y)
      .reverse() // data.ts is newest first; the track reads left to right
      .map((e) => ({ co: e.company.split(" — ")[0], role: `${e.role} · ${e.period}`, line: e.description, now: e.period.includes("Present") })),
  })),
  { y: "2027", items: [{ co: "Graduation", role: "B.Tech, done", line: "The degree, finally.", now: false }] },
];
const tilts = ["-5deg", "4deg", "-8deg", "9deg", "-3deg", "6deg"];

// Captions are the gallery's own. x, y, w are % of the pile; r is the tilt.
const polaroids = [
  { src: "/gallery-photos/talk-agent-slide.jpg", w: 1600, h: 900, cap: "my talk: one human, ten AI agents", x: "2%", y: "4.4%", wd: "38%", r: "-4deg" },
  { src: "/gallery-photos/talk-crew-canvas.jpg", w: 1600, h: 900, cap: "ten agents, one canvas, my call", x: "44%", y: "1.7%", wd: "33%", r: "3deg" },
  { src: "/gallery-photos/me Hosting a Technical Workshop.jpeg", w: 932, h: 1076, cap: "hosting a tech workshop", x: "79%", y: "7.9%", wd: "17%", r: "6deg", tall: true },
  { src: "/gallery-photos/GDG hackathon wrap team pic.jpeg", w: 1428, h: 1071, cap: "gdg hackathon wrap-up!", x: "7%", y: "43.6%", wd: "34%", r: "2.5deg" },
  { src: "/gallery-photos/Community Team Group Photo - NVIDIA LAB.jpeg", w: 1600, h: 1200, cap: "gdg team meet @ nvidia lab", x: "45%", y: "40.1%", wd: "30%", r: "-5deg" },
];

// Every word on the tapes is a project title or a line from data.ts.
const tapeA = [heroData.typewriter[0].replace(".", ""), ...featuredProjects.map((p) => p.title)];
const tapeB = ["Kurian Jose", "AI engineer", "B.Tech AI & ML, Galgotias", "DevFest Noida 2025", "GDG", "Talks", "Hackathons"];

const place = (x: string, y: string, w: string, r: string) => ({ "--x": x, "--y": y, "--w": w, "--r": r }) as CSSProperties;

// Hand-drawn marks. pathLength=1 lets CSS draw them on.
function Loop({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden>
      <path pathLength={1} d="M150 10C110 2 40 4 14 24C-6 42 22 70 90 72C160 74 198 56 192 34C186 14 140 6 96 8" />
    </svg>
  );
}
// Arrows in Kurian's own style (from his sketch): one smooth stroke and a solid head turned to
// the stroke's last direction. `from` is the curve's last control point, `to` its end.
const arrows = {
  down: { vb: "0 0 100 70", d: "M94 10C64 2 26 12 14 54", from: [26, 12], to: [14, 54] },
  up: { vb: "0 0 160 100", d: "M4 78C44 72 76 96 108 72C128 57 141 34 148 10", from: [141, 34], to: [148, 10] },
  rise: { vb: "0 0 160 80", d: "M4 64C50 72 104 70 130 48C142 38 150 24 152 10", from: [150, 24], to: [152, 10] },
  left: { vb: "0 0 100 50", d: "M96 30C70 46 40 44 8 22", from: [40, 44], to: [8, 22] },
  dive: { vb: "0 0 90 90", d: "M6 10C40 4 70 20 72 76", from: [70, 20], to: [72, 76] },
};
function Arrow({ className, v }: { className: string; v: keyof typeof arrows }) {
  const { vb, d, from, to } = arrows[v];
  const k = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uy] = [(to[0] - from[0]) / k, (to[1] - from[1]) / k];
  const [tx, ty] = [to[0] + ux * 4, to[1] + uy * 4];
  const [bx, by] = [tx - ux * 15, ty - uy * 15];
  const f = (n: number) => n.toFixed(1);
  return (
    <svg className={className} viewBox={vb} aria-hidden>
      <path pathLength={1} d={d} />
      <path className={s.tip} d={`M${f(tx)} ${f(ty)}L${f(bx - uy * 8)} ${f(by + ux * 8)}L${f(bx + uy * 8)} ${f(by - ux * 8)}Z`} />
    </svg>
  );
}

// Design review page for the A + B redesign. Never ships: 404 in production builds.
export default function StyleTile() {
  if (process.env.NODE_ENV === "production") notFound();
  const work = featuredProjects.filter((p) => p.logo).slice(0, 3);
  const enestock = experienceData[0];

  return (
    <main id="top" className={`${anton.variable} ${interTight.variable} ${hand.variable} ${s.tile}`}>
      <div className={`${s.bar} ${s.mono}`}>
        <span>Style tile · A + B · v3</span>
        <span>Accent: orange, approved at Gate 1</span>
      </div>

      {/* 01 hero: A1, B5, 1 */}
      <section className={s.hero} aria-label="Hero">
        <nav className={`${s.nav} ${s.mono}`}>
          <span className={s.mark}>KJ</span>
          <span className={s.links}>
            <span>Work</span>
            <span>About</span>
            <span>Experience</span>
            <span>Contact</span>
          </span>
          <span className={s.navCta}>Résumé ↗</span>
        </nav>
        <div className={s.slab} />
        <span className={s.cross} style={{ left: "calc(54vw - 6px)", top: "calc(64px + 4vw - 30px)" }}>+</span>
        <h1 className={s.name}>
          <span className={s.line}>
            <span>Kurian</span>
          </span>
          <span className={`${s.line} ${s.accentWord}`}>
            <span>Jose.</span>
          </span>
        </h1>
        <div className={s.intro}>
          <p className={s.mono}>
            {heroData.typewriter[0]} {heroData.typewriter[1]}
          </p>
          <a className={s.btn} href="#work">
            See the work <span aria-hidden>→</span>
          </a>
        </div>
        <div className={s.figure}>
          <Image className={s.photo} src="/redesign/devfest-cutout.webp" alt="Kurian at DevFest Noida 2025, holding an Octocat plush" width={951} height={1417} sizes="(max-width: 767px) 80vw, 40vw" priority />
          <p className={`${s.hand} ${s.heroNote}`} aria-hidden>
            <span className={s.write}>hi, that&apos;s me!</span>
            <Arrow v="left" className={s.doodle} />
          </p>
          <div className={s.badge} aria-hidden>
            <svg viewBox="0 0 132 132">
              <defs>
                <path id="badge-ring" d="M66 66 m-54 0 a54 54 0 1 1 108 0 a54 54 0 1 1 -108 0" />
              </defs>
              <circle cx="66" cy="66" r="65" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
              <text style={{ font: "400 10.5px var(--mono)", letterSpacing: "0.18em" }}>
                <textPath href="#badge-ring">AI ENGINEER • LEAVES THE LAPTOP • KURIAN JOSE •</textPath>
              </text>
            </svg>
            <span className={s.badgeCore}>AI</span>
          </div>
        </div>
      </section>

      {/* tapes: slide in opposite directions as you scroll */}
      <div className={s.tapes} aria-hidden>
        {[tapeA, tapeB].map((words, i) => (
          <div key={i} className={`${s.strip} ${i ? s.stripB : s.stripA}`}>
            <span>
              {[...words, ...words, ...words].map((w, j) => (
                <Fragment key={j}>
                  {w} <b>✶</b>{" "}
                </Fragment>
              ))}
            </span>
          </div>
        ))}
      </div>

      <div className={s.grid}>
        {/* 02 colour */}
        <section className={`${s.cell} ${s.span4}`}>
          <span className={s.label}>02 / Colour</span>
          <div className={s.swatches}>
            {swatches.map((c) => (
              <div className={s.swatch} key={c.name}>
                <i style={{ background: c.hex }} />
                <span className={s.mono}>{c.name}</span>
                <span className={`${s.mono} ${s.muted}`} style={{ paddingRight: 12 }}>
                  {c.note}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 03 type */}
        <section className={`${s.cell} ${s.span8}`}>
          <span className={s.label}>03 / Type · Anton · Inter Tight · Space Mono · Gochi Hand</span>
          <h2 className={s.title}>Selected (work) ©24–26</h2>
          <p className={s.head}>
            I build AI that leaves the{" "}
            <span className={s.circled}>
              laptop
              <Loop className={s.doodle} />
            </span>
            <span className={s.stop}>.</span>
          </p>
          <p className={s.body}>{bioData.content[0]}</p>
          <p className={s.mono}>
            {enestock.company} · {enestock.period} · {enestock.role}
          </p>
        </section>

        {/* 04 buttons and chips */}
        <section className={`${s.cell} ${s.span6} ${s.newRow}`}>
          <span className={s.label}>04 / Buttons</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
            <a className={s.btn} href="#work">
              See the work <span aria-hidden>→</span>
            </a>
            <a className={`${s.btn} ${s.btnGhost}`} href={siteConfig.resume} target="_blank" rel="noreferrer">
              Résumé <span aria-hidden>↗</span>
            </a>
            <a className={s.round} href="#contact" aria-label="Get in touch">
              →
            </a>
          </div>
        </section>
        <section className={`${s.cell} ${s.span6}`}>
          <span className={s.label}>05 / Chips</span>
          <div className={s.chips}>
            {[...featuredProjects[0].tech, ...featuredProjects[1].tech.slice(0, 2)].map((t) => (
              <span className={s.chip} key={t}>
                {t}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* 06 work rows: B5, 11, 22 */}
      <section id="work">
        <div className={s.cell} style={{ borderBottom: 0 }}>
          <span className={s.label}>06 / Work as numbered rows: sticker and one-liner</span>
        </div>
        <div className={s.rows}>
          {work.map((p, i) => (
            <article key={p.title} className={`${s.row} ${i === 1 ? s.rowHot : ""}`}>
              <span className={s.rowNum}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={s.rowTitle}>{p.title}</h3>
              <Image className={s.rowPic} src={p.logo!} alt="" width={96} height={96} />
              <p className={s.rowLine}>{p.tagline}</p>
              <span className={s.rowGo} aria-hidden>
                ↗
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* 07 stats: A2, 23 */}
      <section>
        <div className={s.cell} style={{ borderBottom: 0 }}>
          <span className={s.label}>07 / Big numbers, the fun kind</span>
        </div>
        <div className={s.stats} style={{ borderTop: "var(--rule)" }}>
          {stats.map((x) => (
            <div className={s.stat} key={x.n}>
              <Count className={s.statNum} to={x.n} />
              <p className={s.statLine}>{x.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 08 scrapbook: the personal layer */}
      <section className={s.scrap} id="scrapbook">
        <div className={s.scrapText}>
          <span className={s.label}>08 / Scrapbook</span>
          <h2 className={s.head}>
            Off the laptop<span className={s.stop}>.</span>
          </h2>
          <p className={s.body}>Talks, hackathons and workshops.</p>
          <p className={`${s.hand} ${s.dragHint}`} aria-hidden>
            go on, drag them around
            <Arrow v="up" className={s.doodle} />
          </p>
        </div>
        <div className={s.pile}>
          {polaroids.map((p) => (
            <Drag key={p.src} className={`${s.polaroid} ${p.tall ? s.tall : ""}`} style={place(p.x, p.y, p.wd, p.r)}>
              <span className={s.tape} />
              <Image src={p.src} alt="" width={p.w} height={p.h} sizes="(max-width: 767px) 45vw, 25vw" draggable={false} />
              <span className={s.hand}>{p.cap}</span>
            </Drag>
          ))}
          <Drag className={s.sticker} style={place("77%", "43%", "19%", "-7deg")}>
            <Image src="/redesign/laugh-sticker.webp" alt="Kurian laughing after his talk" width={725} height={1099} sizes="(max-width: 767px) 40vw, 14vw" draggable={false} />
            <p className={`${s.hand} ${s.grin}`} aria-hidden>
              post-talk grin
              <Arrow v="rise" className={s.doodle} />
            </p>
          </Drag>
        </div>
      </section>

      {/* 09 experience as a track (17): the rail fills up to now as you scroll */}
      <section className={s.track} id="experience">
        <span className={s.label}>09 / Experience as a track</span>
        <h2 className={s.head}>
          Five roles, one degree to go<span className={s.stop}>.</span>
        </h2>
        <ol className={s.trackYears} style={{ "--total": track.flatMap((c) => c.items).length } as CSSProperties}>
          {track.map((col, k) => (
            <li
              key={col.y}
              className={`${s.trackYear} ${col.y === "2026" ? s.trackNow : ""} ${col.y === "2027" ? s.trackNext : ""}`}
              style={{ "--n": col.items.length, "--k": k } as CSSProperties}
            >
              <span className={s.node} aria-hidden />
              {col.y === "2026" && (
                <p className={`${s.hand} ${s.here}`} aria-hidden>
                  you are here!
                  <Arrow v="dive" className={s.doodle} />
                </p>
              )}
              <span className={s.trackNum}>{col.y}</span>
              {col.items.map((it, i) => (
                <div key={it.co} className={`${s.stub} ${col.y === "2026" && i === col.items.length - 1 ? s.stubHot : ""}`} style={{ "--r": i % 2 ? "1.2deg" : "-1.2deg" } as CSSProperties}>
                  <span className={s.stubCo}>{it.co}</span>
                  <span className={s.mono}>
                    {it.role}
                    {it.now && <b className={s.nowTag}> · now</b>}
                  </span>
                  <p className={s.stubLine}>{it.line}</p>
                </div>
              ))}
            </li>
          ))}
        </ol>
      </section>

      <div className={s.grid}>
        {/* 10 terminal: 21 */}
        <section className={`${s.cell} ${s.span12} ${s.terminal}`} id="kuriangpt">
          <span className={s.label}>10 / Terminal on the accent</span>
          <p className={s.head}>Ask KurianGPT.</p>
          <pre className={s.log}>
            {[
              "[ 00:00:01 ]  kurian@portfolio:~$ whoami",
              "[ 00:00:01 ]  AI ENGINEER. B.TECH CSE (AI & ML), GALGOTIAS, 2027.",
              `[ 00:00:02 ]  kurian@portfolio:~$ ask "what are you building?"`,
              `[ 00:00:03 ]  ${heroData.typewriter[1].toUpperCase()}`,
            ].map((line, i) => (
              <span key={i} style={{ "--i": i } as CSSProperties}>
                {line}
              </span>
            ))}
            <span style={{ "--i": 4 } as CSSProperties}>
              [ 00:00:03 ] <i className={s.cursor} />
            </span>
          </pre>
          <Avatar className={s.avatar} />
        </section>
      </div>

      {/* 11 footer: B8 plus the Pinterest footers (one giant word on the bottom edge), and you can throw it */}
      <footer className={s.footer} id="contact">
        <div className={s.footTop}>
          <p className={s.footHead}>
            Got a weird idea?
            <br />
            Let&apos;s build it<span className={s.stop}>.</span>
          </p>
          <a className={`${s.round} ${s.roundBig}`} href={`mailto:${siteConfig.email}`} aria-label="Email Kurian">
            →
          </a>
        </div>
        <div className={s.mailRow}>
          <a className={s.mail} href={`mailto:${siteConfig.email}`}>
            {siteConfig.email}
          </a>
          <p className={`${s.hand} ${s.sayHi}`} aria-hidden>
            say hi!
            <Arrow v="left" className={s.doodle} />
          </p>
        </div>
        <div className={s.footCols}>
          <nav className={s.footCol} aria-label="Pages">
            <span className={s.label}>Pages</span>
            <a href="#work">Work</a>
            <a href="#scrapbook">Scrapbook</a>
            <a href="#experience">Experience</a>
            <a href="#kuriangpt">KurianGPT</a>
          </nav>
          <div className={s.footCol}>
            <span className={s.label}>Elsewhere</span>
            <a href={siteConfig.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={siteConfig.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <a href={siteConfig.resume} target="_blank" rel="noreferrer">
              Résumé ↗
            </a>
          </div>
          <div className={s.footCol}>
            <span className={s.label}>Right now</span>
            <p>{siteConfig.availability}.</p>
            <p>
              India · <Clock /> IST
            </p>
          </div>
          <div className={s.footCol}>
            <span className={s.label}>© 2026 Kurian Jose</span>
            <p>No chatbot wrappers were harmed in the making of this site.</p>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
        <Toss className={s.toss}>
          {"KURIAN".split("").map((ch, i) => (
            <Drag key={i} className={s.letter} style={{ "--r": tilts[i], "--d": `${0.1 + i * 0.09}s` } as CSSProperties}>
              {ch}
            </Drag>
          ))}
          <p className={`${s.hand} ${s.tossHint}`}>
            these are throwable
            <Arrow v="down" className={s.doodle} />
          </p>
        </Toss>
      </footer>

      <section className={s.evidence}>
        <span className={s.label}>How the fonts were picked: same word, measured in the reference and here</span>
        <FontTest />
      </section>
    </main>
  );
}
