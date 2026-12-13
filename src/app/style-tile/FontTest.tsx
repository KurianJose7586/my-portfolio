"use client";

// Ranks candidate display fonts against the references on two measurements of the
// same word: width (ink box width ÷ height) and weight (share of the ink box that is
// ink). Reference values come from the images (design-refs/specs.md).
import { useEffect, useState } from "react";

type Ref = { id: string; text: string; ratio: number; ink: number };
type Font = { family: string; weight: string; stretch?: string; css: string };

const CAPS_REFS: Ref[] = [
  { id: "A1", text: "DON'T", ratio: 2.598, ink: 0.621 },
  { id: "B5", text: "WITHOUT", ratio: 3.635, ink: 0.661 },
  { id: "9", text: "INTO ACTION", ratio: 5.445, ink: 0.733 },
  { id: "1", text: "IDEAS", ratio: 2.17, ink: 0.668 },
];
const SENT_REFS: Ref[] = [{ id: "B8", text: "Letters", ratio: 3.934, ink: 0.536 }];

const g = (q: string) => `https://fonts.googleapis.com/css2?family=${q}&display=block`;
const fs = (q: string) => `https://api.fontshare.com/v2/css?f[]=${q}&display=block`;

const CAPS: Font[] = [
  { family: "Anton", weight: "400", css: g("Anton") },
  { family: "Tanker", weight: "400", css: fs("tanker@400") },
  { family: "Big Shoulders Display", weight: "900", css: g("Big+Shoulders+Display:wght@900") },
  { family: "Archivo", weight: "900", stretch: "extra-condensed", css: g("Archivo:wdth,wght@62..125,100..900") },
  { family: "Archivo", weight: "900", stretch: "condensed", css: g("Archivo:wdth,wght@62..125,100..900") },
  { family: "League Gothic", weight: "400", css: g("League+Gothic") },
  { family: "Sofia Sans Extra Condensed", weight: "900", css: g("Sofia+Sans+Extra+Condensed:wght@900") },
  { family: "Barlow Condensed", weight: "900", css: g("Barlow+Condensed:wght@900") },
  { family: "Antonio", weight: "700", css: g("Antonio:wght@700") },
  { family: "Oswald", weight: "700", css: g("Oswald:wght@700") },
  { family: "Bebas Neue", weight: "400", css: g("Bebas+Neue") },
];
const SANS: Font[] = [
  { family: "Archivo", weight: "900", css: g("Archivo:wdth,wght@62..125,100..900") },
  { family: "Inter Tight", weight: "900", css: g("Inter+Tight:wght@900") },
  { family: "Bricolage Grotesque", weight: "800", css: g("Bricolage+Grotesque:wght@800") },
  { family: "Satoshi", weight: "900", css: fs("satoshi@900") },
  { family: "Cabinet Grotesk", weight: "900", css: fs("cabinet-grotesk@900") },
  { family: "General Sans", weight: "700", css: fs("general-sans@700") },
];

const S = 200; // px size the canvas measures at
type Row = { name: string; loaded: boolean; track: number; err: number; ratios: number[]; inks: number[]; weightErr: number; score: number };

function rank(fonts: Font[], refs: Ref[], loaded: boolean[], minTrack: number): Row[] {
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 400;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  return fonts
    .map((f, i) => {
      ctx.font = `${f.weight} ${S}px "${f.family}"`;
      ctx.fontStretch = (f.stretch ?? "normal") as CanvasFontStretch;
      const ink = refs.map((r) => {
        const m = ctx.measureText(r.text);
        const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        // Weight: share of the ink box covered at 50% opacity or more.
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillText(r.text, 10 + m.actualBoundingBoxLeft, 10 + m.actualBoundingBoxAscent);
        const px = ctx.getImageData(10, 10, Math.ceil(w), Math.ceil(h)).data;
        let on = 0;
        for (let k = 3; k < px.length; k += 4) if (px[k] >= 128) on++;
        return { w, h, cover: on / (px.length / 4) };
      });
      // Letter spacing adds (n - 1) gaps to the ink width; pick the tracking in
      // [minTrack, +0.01em] that brings the mean error lowest.
      const errAt = (t: number) =>
        refs.reduce((sum, r, k) => sum + Math.abs((ink[k].w + (r.text.length - 1) * t * S) / ink[k].h / r.ratio - 1), 0) / refs.length;
      let track = 0;
      for (let t = minTrack; t <= 0.0101; t += 0.001) if (errAt(t) < errAt(track)) track = +t.toFixed(3);
      const name = `${f.family} ${f.weight}${f.stretch ? ` ${f.stretch}` : ""}`;
      const weightErr = refs.reduce((sum, r, k) => sum + Math.abs(ink[k].cover / r.ink - 1), 0) / refs.length;
      const err = errAt(track);
      return { name, loaded: loaded[i], track, err, ratios: ink.map((x) => x.w / x.h), inks: ink.map((x) => x.cover), weightErr, score: (err + weightErr) / 2 };
    })
    .sort((a, b) => Number(b.loaded) - Number(a.loaded) || a.score - b.score);
}

function Table({ title, refs, rows }: { title: string; refs: Ref[]; rows: Row[] }) {
  return (
    <table data-test={title}>
      <caption>{title}</caption>
      <thead>
        <tr>
          <th>Font</th>
          {refs.map((r) => (
            <th key={r.id}>
              {r.id} “{r.text}” {r.ratio.toFixed(2)}
            </th>
          ))}
          <th>Best tracking</th>
          <th>Width error</th>
          <th>Ink share</th>
          <th>Weight error</th>
          <th>Score</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name}>
            <td>{r.loaded ? r.name : `${r.name} (did not load)`}</td>
            {r.ratios.map((x, k) => (
              <td key={k}>{x.toFixed(2)}</td>
            ))}
            <td>{r.track.toFixed(3)}em</td>
            <td>{(r.err * 100).toFixed(1)}%</td>
            <td>{r.inks.map((x) => x.toFixed(2)).join(" · ")}</td>
            <td>{(r.weightErr * 100).toFixed(1)}%</td>
            <td>{(r.score * 100).toFixed(1)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function FontTest() {
  const [rows, setRows] = useState<{ caps: Row[]; sans: Row[] } | null>(null);

  useEffect(() => {
    let live = true;
    const all = [...CAPS, ...SANS];
    Promise.all(all.map((f) => document.fonts.load(`${f.weight} 50px "${f.family}"`).then((faces) => faces.length > 0))).then((loaded) => {
      if (live) setRows({ caps: rank(CAPS, CAPS_REFS, loaded.slice(0, CAPS.length), -0.02), sans: rank(SANS, SENT_REFS, loaded.slice(CAPS.length), -0.05) });
    });
    return () => {
      live = false;
    };
  }, []);

  const sheets = [...new Set([...CAPS, ...SANS].map((f) => f.css))];
  return (
    <>
      {sheets.map((href) => (
        <link key={href} rel="stylesheet" href={href} precedence="default" />
      ))}
      {rows ? (
        <>
          <Table title="Display: condensed caps" refs={CAPS_REFS} rows={rows.caps} />
          <Table title="Sentence-case heads" refs={SENT_REFS} rows={rows.sans} />
        </>
      ) : (
        <p>Measuring…</p>
      )}
    </>
  );
}
