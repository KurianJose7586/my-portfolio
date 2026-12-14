import { Fragment, type CSSProperties } from "react";
import { Anton, Gochi_Hand, Inter_Tight } from "next/font/google";
import Image from "next/image";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { projectDetails } from "@/lib/projectDetails";
import { roleStop } from "@/lib/tour";
import { slug } from "@/lib/terminalData";
import { bioData, experienceData, featuredProjects, heroData, moreProjects, numbers, researchData, siteConfig, techArsenal } from "@/lib/data";
import { Ask, Avatar, Clock, ContactForm, Count, Dock, Drag, GPT, Live, Menu, OpenGPT, Poke, Toss } from "./client";
import s from "./home.module.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });
const hand = Gochi_Hand({ weight: "400", subsets: ["latin"], variable: "--font-hand", preload: false }); // the notes write in late anyway


// Experience grouped by the year each role started, between two bookends.
// Each card also shows the first highlight with a real figure in it (90%, 100+), if there is one.
const startYear = (period: string) => period.match(/\d{4}/)?.[0];
const track = [
  { y: "2023", items: [{ co: "Galgotias University", role: "B.Tech CSE, AI & ML", line: "Signed up for four years of AI & ML.", now: false }] },
  ...["2025", "2026"].map((y) => ({
    y,
    items: experienceData
      .filter((e) => startYear(e.period) === y)
      .reverse() // data.ts is newest first; the track reads left to right
      .map((e) => ({ co: e.company.split(" — ")[0], role: `${e.role} · ${e.period}`, line: e.description, proof: e.highlights.find((h) => /\d[%+]/.test(h)), now: e.period.includes("Present") })),
  })),
  { y: "2027", items: [{ co: "Graduation", role: "B.Tech, done", line: "The degree, finally.", now: false }] },
];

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
const tilts = ["-5deg", "4deg", "-8deg", "9deg", "-3deg", "6deg"];
const MORE_SHOWN = 6;
const sections: [string, string][] = [
  ["#work", "Work"],
  ["#about", "About"],
  ["#experience", "Experience"],
  ["#contact", "Contact"],
];

const place = (x: string, y: string, w: string, r: string) => ({ "--x": x, "--y": y, "--w": w, "--r": r }) as CSSProperties;
const two = (i: number) => String(i + 1).padStart(2, "0");
const external = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});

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

export default function Home() {
  return (
    <main id="top" className={`${anton.variable} ${interTight.variable} ${hand.variable} ${s.home}`}>
      <a className={s.skip} href="#work">
        Skip to the work
      </a>

      {/* hero: A1, B5, 1 */}
      <header className={s.hero}>
        <nav className={`${s.nav} ${s.mono}`} aria-label="Main">
          <a className={s.mark} href="#top" aria-label="Kurian Jose, back to the top">
            KJ
          </a>
          <span className={s.links}>
            {sections.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </span>
          <a className={s.navCta} href={siteConfig.resume} target="_blank" rel="noreferrer">
            Résumé <span aria-hidden>↗</span>
          </a>
          <Menu className={s.menuBtn} panelClass={s.menu} links={[...sections, ["#kuriangpt", "KurianGPT"], [siteConfig.resume, "Résumé ↗"]]} />
        </nav>
        <div className={s.slab} />
        <span className={s.cross} style={{ left: "calc(54vw - 6px)", top: "calc(64px + 4vw - 30px)" }} aria-hidden>
          +
        </span>
        <h1 className={s.name}>
          <span className={s.line}>
            <span>Kurian</span>
          </span>{" "}
          <span className={`${s.line} ${s.accentWord}`}>
            <span>Jose.</span>
          </span>
        </h1>
        <div className={s.intro}>
          <p className={s.mono}>
            {heroData.typewriter[0]} {heroData.typewriter[1]}
            <span className={s.open}>Open to internships and freelance AI work.</span>
          </p>
          <div className={s.heroBtns}>
            <a className={s.btn} href="#work">
              See the work <span aria-hidden>→</span>
            </a>
            <OpenGPT className={`${s.btn} ${s.btnGhost}`}>Ask KurianGPT</OpenGPT>
          </div>
        </div>
        <div className={s.figure}>
          <Poke className={s.poke} madClass={s.mad} bubbleClass={s.say}>
            <Image className={s.photo} src="/redesign/devfest-cutout.webp" alt="Kurian at DevFest Noida 2025, holding an Octocat plush" width={951} height={1417} sizes="(max-width: 767px) 80vw, 40vw" priority />
            <Image className={`${s.photo} ${s.angry}`} src="/redesign/devfest-angry.webp" alt="" width={951} height={1417} sizes="(max-width: 767px) 80vw, 40vw" />
          </Poke>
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
      </header>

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

      {/* work as numbered rows: B5, 11, 22. Each row opens in place. */}
      <section id="work" aria-labelledby="work-title">
        <div className={s.workHead}>
          <h2 className={s.title} id="work-title">
            Selected (work) ©24–26
          </h2>
          <p className={`${s.hand} ${s.openHint}`} aria-hidden>
            <span className={s.onWide}>tap a row to open it</span>
            <span className={s.onPhone}>swipe the cards, tap to open</span>
            <Arrow v="dive" className={s.doodle} />
          </p>
        </div>
        <div className={s.rows}>
          {featuredProjects.map((p, i) => (
            <details key={p.title} className={`${s.row} ${i === 1 ? s.rowHot : ""}`}>
              <summary>
                <span className={s.rowNum}>
                  {two(i)}
                  <small className={s.onPhone}> / {two(featuredProjects.length - 1)}</small>
                </span>
                <h3 className={s.rowTitle}>{p.title}</h3>
                {p.logo ? <Image className={s.rowPic} src={p.logo} alt="" width={96} height={96} /> : <span className={s.rowPic} />}
                <p className={s.rowLine}>{p.tagline}</p>
                <span className={s.rowGo} aria-hidden>
                  <b>+</b>
                  <span className={s.onPhone}>
                    <span className={s.whenShut}>Open it</span>
                    <span className={s.whenOpen}>Close</span>
                  </span>
                </span>
              </summary>
              <div className={s.rowMore}>
                <div className={s.rowStory} data-tour={`project:${slug(p.title)}`}>
                  <p className={s.body}>{p.description}</p>
                  {projectDetails[p.title] && (
                    <details className={s.writeup}>
                      <summary className={s.mono}>Read the write-up</summary>
                      <div className={s.prose}>
                        <Markdown remarkPlugins={[remarkGfm]}>{projectDetails[p.title].replace(/^# .*\n+/, "")}</Markdown>
                      </div>
                    </details>
                  )}
                </div>
                <div className={s.rowSide}>
                  {p.status && <p className={`${s.mono} ${s.status}`}>{p.status}</p>}
                  <div className={s.chips}>
                    {p.tech.map((t) => (
                      <span className={s.chip} key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                  {p.links.length > 0 && (
                    <div className={s.rowLinks}>
                      {p.links.map((l, j) => (
                        <a key={l.href} className={`${s.btn} ${j ? s.btnGhost : ""}`} href={l.href} {...external(l.href)}>
                          {l.label} <span aria-hidden>↗</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </details>
          ))}
        </div>
        <div className={s.deckBar} aria-hidden>
          <span />
        </div>

        {/* the rest as short rows (22), two columns, the first few showing */}
        <div className={s.moreHead}>
          <h3 className={s.head}>
            And a pile more<span className={s.stop}>.</span>
          </h3>
        </div>
        <ul className={s.more}>
          {moreProjects.slice(0, MORE_SHOWN).map((p, i) => (
            <MoreRow key={p.title} p={p} i={i} />
          ))}
        </ul>
        <details className={s.moreRest}>
          <summary className={`${s.btn} ${s.btnGhost}`}>
            <span className={s.whenShut}>Show {moreProjects.length - MORE_SHOWN} more</span>
            <span className={s.whenOpen}>Show fewer</span>
          </summary>
          <ul className={s.more}>
            {moreProjects.slice(MORE_SHOWN).map((p, i) => (
              <MoreRow key={p.title} p={p} i={i + MORE_SHOWN} />
            ))}
          </ul>
        </details>
      </section>

      {/* big numbers: A2, 23 */}
      <section className={s.stats} aria-label="Numbers">
        {numbers.map((x, i) => (
          <div className={s.stat} key={x.n} data-tour={`number:${i + 1}`}>
            <Count className={s.statNum} to={x.n} />
            <p className={s.statLine}>{x.label}</p>
          </div>
        ))}
      </section>

      {/* about, as a scrapbook: the personal layer */}
      <section className={s.scrap} id="about" aria-labelledby="about-title">
        <div className={s.scrapText} data-tour="about">
          <span className={s.label}>About</span>
          <h2 className={s.head} id="about-title">
            Off the{" "}
            <span className={s.circled}>
              laptop
              <Loop className={s.doodle} />
            </span>
            <span className={s.stop}>.</span>
          </h2>
          {bioData.content.map((t) => (
            <p className={s.body} key={t.slice(0, 20)}>
              {t}
            </p>
          ))}
          <p className={`${s.body} ${s.muted}`}>{bioData.footer}</p>
          <p className={`${s.hand} ${s.dragHint}`} aria-hidden>
            <span className={s.onWide}>go on, drag them around</span>
            <span className={s.onPhone}>straight from the camera roll</span>
            <Arrow v="up" className={s.doodle} />
          </p>
        </div>
        <div className={s.pile} data-tour="photos">
          {polaroids.map((p) => (
            <Drag key={p.src} className={`${s.polaroid} ${p.tall ? s.tall : ""}`} style={place(p.x, p.y, p.wd, p.r)}>
              <span className={s.tape} />
              <Image src={p.src} alt={p.cap} width={p.w} height={p.h} sizes="(max-width: 767px) 45vw, 25vw" draggable={false} />
              <span className={s.hand} aria-hidden>
                {p.cap}
              </span>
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

      {/* research on a black band (A1, A4, 22) */}
      <section className={s.research} id="research" aria-labelledby="research-title">
        <div className={s.researchText}>
          <span className={s.label}>Research · preprint 2026</span>
          <h2 className={s.head} id="research-title" data-tour="research">
            TriRank<span className={s.stop}>.</span>
            <span className={`${s.hand} ${s.firstAuthor}`} aria-hidden>
              first author!
              <Arrow v="left" className={s.doodle} />
            </span>
          </h2>
          <p className={s.body}>{researchData.description}</p>
          <div className={s.chips}>
            {researchData.tags.map((t) => (
              <span className={s.chip} key={t.label}>
                {t.label}: {t.value}
              </span>
            ))}
          </div>
          <p className={s.mono}>{researchData.authors.map((a) => a.replaceAll(" ", "\u00a0")).join("\u00a0· ")}</p>
          <a className={s.btn} href={researchData.link} target="_blank" rel="noreferrer">
            Read the paper <span aria-hidden>↗</span>
          </a>
        </div>
        <div className={s.score}>
          <span className={s.scoreNum} data-tour="score">
            {researchData.benchmark.score}
          </span>
          <span className={s.mono}>
            {researchData.benchmark.metric} · {researchData.benchmark.dataset}
          </span>
          <p className={s.baseline}>{researchData.benchmark.baseline}</p>
        </div>
      </section>

      {/* experience as a track (17): the rail fills up to now as you scroll */}
      <section className={s.track} id="experience" aria-labelledby="experience-title">
        <span className={s.label}>Experience</span>
        <h2 className={s.head} id="experience-title">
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
              <h3 className={s.trackNum}>{col.y}</h3>
              {col.items.map((it, i) => (
                <div key={it.co} data-tour={roleStop(it.co)} className={`${s.stub} ${col.y === "2026" && i === col.items.length - 1 ? s.stubHot : ""}`} style={{ "--r": i % 2 ? "1.2deg" : "-1.2deg" } as CSSProperties}>
                  <span className={s.stubCo}>{it.co}</span>
                  <span className={s.mono}>
                    {it.role}
                    {it.now && <b className={s.nowTag}> · now</b>}
                  </span>
                  <p className={s.stubLine}>{it.line}</p>
                  {"proof" in it && it.proof && <p className={`${s.stubLine} ${s.proof}`}>{it.proof}</p>}
                </div>
              ))}
            </li>
          ))}
        </ol>
      </section>

      {/* tools in the boxed grid of B5 */}
      <section className={s.tools} aria-labelledby="tools-title">
        <h2 className={`${s.label} ${s.toolsTitle}`} id="tools-title">
          What I build with
        </h2>
        {techArsenal.map((g) => (
          <div className={s.toolCell} key={g.category} data-tour={`tools:${slug(g.category)}`}>
            <h3 className={s.toolHead}>{g.category.replace(" // ", " / ").toLowerCase()}</h3>
            <div className={s.chips}>
              {g.skills.map((t) => (
                <span className={s.chip} key={t}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* KurianGPT: the terminal on the accent (21) */}
      <section className={s.terminal} id="kuriangpt" aria-labelledby="kuriangpt-title">
        <span className={s.label}>KurianGPT</span>
        <h2 className={s.head} id="kuriangpt-title">
          Ask KurianGPT.
        </h2>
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
        <Ask className={s.ask} btnClass={s.btn} chipsClass={s.askChips} />
        <Avatar className={s.avatar} />
      </section>

      {/* footer: B8 plus the Pinterest footers (one giant word on the bottom edge), and you can throw it */}
      <footer className={s.footer} id="contact">
        <div className={s.footTop} data-tour="contact">
          <h2 className={s.footHead}>
            Got a weird idea?
            <br />
            Let&apos;s build it<span className={s.stop}>.</span>
          </h2>
          <ContactForm className={s.form} sendClass={`${s.round} ${s.roundBig}`} noteClass={s.formNote} />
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
          <nav className={s.footCol} aria-label="Sections">
            <span className={s.label}>Pages</span>
            {sections.slice(0, 3).map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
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
            <a href="/arcade">Bored? The arcade&nbsp;→</a>
            <a href="/terminal">The terminal →</a>
          </div>
          <div className={s.footCol} data-tour="now">
            <span className={s.label}>Right now</span>
            <p>{siteConfig.availability}.</p>
            <p>
              India · <Clock /> IST
            </p>
            <Live className={s.live} />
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

      <GPT orbClass={s.orb} labelClass={s.orbLabel} />
      <Dock className={s.dock} askClass={s.dockAsk} />
    </main>
  );
}

function MoreRow({ p, i }: { p: (typeof moreProjects)[number]; i: number }) {
  const inner = (
    <>
      <span className={s.mono}>{two(i)} /</span>
      <span className={s.moreName}>{p.title}</span>
      <span className={s.moreLine}>
        {p.blurb}
        {p.badge && <b className={s.badgeChip}>{p.badge}</b>}
      </span>
      <span className={s.moreGo} aria-hidden>
        {p.href ? "↗" : ""}
      </span>
    </>
  );
  return <li data-tour={`more:${slug(p.title)}`}>{p.href ? <a className={s.moreRow} href={p.href} target="_blank" rel="noreferrer">{inner}</a> : <div className={s.moreRow}>{inner}</div>}</li>;
}
