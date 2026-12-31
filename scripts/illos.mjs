import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import catalog from "../assets/illos/catalog.json" with { type: "json" };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, "assets", "illos");
const START = "<!-- illos:start -->";
const END = "<!-- illos:end -->";

const PLACEMENTS = [
  {
    page: "public/writings/pi-resume-harness/index.html",
    slug: "data-pipeline",
    caption: "foreign sessions go in, one clean handoff comes out",
  },
  {
    page: "public/writings/karpathy-llm-notes/index.html",
    slug: "streaming-tokens",
    caption: "the answer arrives in pieces, not all at once",
  },
];

const bySlug = new Map(
  catalog.illustrations.filter((i) => i.svg).map((i) => [i.svg.split("/").pop().replace(/\.svg$/, ""), i]),
);

function source(slug) {
  const file = join(CACHE, `${slug}.svg`);
  if (existsSync(file)) return readFileSync(file, "utf8");

  const entry = bySlug.get(slug);
  if (!entry) throw new Error(`illos: no illustration named "${slug}"`);
  mkdirSync(CACHE, { recursive: true });
  return entry.svg;
}

async function fetchSvg(slug) {
  const entry = bySlug.get(slug);
  if (!entry) throw new Error(`illos: no illustration named "${slug}"`);
  const res = await fetch(entry.svg);
  if (!res.ok) throw new Error(`illos: ${entry.svg} returned ${res.status}`);
  const svg = await res.text();
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(join(CACHE, `${slug}.svg`), svg);
  return svg;
}

for (const { page, slug, caption } of PLACEMENTS) {
  const file = join(ROOT, page);
  const html = readFileSync(file, "utf8");
  const from = html.indexOf(START);
  const to = html.indexOf(END);
  if (from === -1 || to === -1) throw new Error(`illos: missing markers in ${page}`);

  const svg = existsSync(join(CACHE, `${slug}.svg`))
    ? source(slug)
    : await fetchSvg(slug);

  const inline = svg
    .replace(/^<\?xml[^>]*\?>\s*/, "")
    .replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');

  const block = [
    START,
    '    <figure class="illos">',
    `      ${inline.trim()}`,
    `      <figcaption>${caption}</figcaption>`,
    "    </figure>",
    `    ${END}`,
  ].join("\n");

  writeFileSync(file, html.slice(0, from) + block + html.slice(to + END.length));
  console.log(`illos: ${slug} into ${page}`);
}
