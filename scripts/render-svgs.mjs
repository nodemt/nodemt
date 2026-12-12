// Renders every static SVG on the profile README (light and dark) and writes README.md around them.
// The Writing block between the WRITING markers is kept as is; render-writing.mjs owns it.
// usage: npm i --prefix scripts && node scripts/render-svgs.mjs
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { THEMES, PAD, esc, n, measure, wrap, delay, box, plate, svg, card, chip, writeAll, picture, ROOT } from "./lib.mjs";

const SITE = "https://mehmettalhairmak.me";
const NAME = "Mehmet Talha Irmak";
const ROLE = "Full Stack Software Developer";

// ---------- hero ----------

const HERO_ALT =
  `${NAME}, ${ROLE} based in Türkiye. Backend services, mobile applications, and AWS infrastructure.`;

function hero(t) {
  const W = 1200, H = 455;
  const availability = "Open to New Opportunities";
  const availabilityW = Math.ceil(measure(availability, 17, 0, 1) + 46);
  const route = [[0, 166], [0, 0], [102, 102], [204, 0], [204, 166]];
  const dots = route.slice(1).flatMap(([endX, endY], i) => {
    const [x, y] = route[i];
    const steps = Math.round(Math.hypot(endX - x, endY - y) / 11);
    return Array.from({ length: steps + 1 }, (_, j) => {
      if (i > 0 && j === 0) return "";
      return `<circle class="pop" ${delay(.18 + i * .15 + j * .012)} cx="${n(x + (endX - x) * j / steps)}" cy="${n(y + (endY - y) * j / steps)}" r="3.6"/>`;
    });
  }).join("");
  const body = `
<defs>
  <linearGradient id="background" x2="1" y2=".5">
    <stop stop-color="${t.paper}"/><stop offset="1" stop-color="${t.canvas}"/>
  </linearGradient>
  <linearGradient id="name"><stop stop-color="${t.title}"/><stop offset="1" stop-color="${t.acc}"/></linearGradient>
  <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
    <circle cx="7" cy="7" r="1.2" fill="${t.acc}" opacity=".22"/>
  </pattern>
  <radialGradient id="fade"><stop stop-color="#fff"/><stop offset=".61" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
  <mask id="dot-field"><rect x="780" y="57" width="376" height="343" fill="url(#fade)"/></mask>
</defs>
${plate(t, W, H, "url(#background)")}
<g class="s">
  <g class="up" ${delay(.08)}>
    <rect x="60" y="54" width="${Math.ceil(measure(ROLE, 21, 0, 1) + 36)}" height="44" rx="22" fill="${t.soft}" stroke="${t.rule}"/>
    <text x="78" y="82" font-size="21" font-weight="600" fill="${t.acc}">${esc(ROLE)}</text>
  </g>
  <g class="up" ${delay(.18)} font-size="89" font-weight="600" letter-spacing="-4" fill="url(#name)">
    <text x="54" y="197">Mehmet Talha</text>
    <text x="54" y="283">Irmak</text>
  </g>
  <g class="up" ${delay(.32)}>
    <rect x="60" y="313" width="${availabilityW}" height="39" rx="10" fill="${t.surface}" stroke="${t.rule}"/>
    <circle cx="77" cy="333" r="5" fill="${t.status}"/>
    <text x="90" y="339" font-size="17" font-weight="600" fill="${t.ink}">${esc(availability)}</text>
  </g>
  <text x="60" y="400" class="up" ${delay(.42)} font-size="23" fill="${t.muted}">Backend services, mobile apps, and AWS infrastructure.</text>
</g>
<rect x="780" y="57" width="376" height="343" fill="url(#dots)" mask="url(#dot-field)"/>
<g transform="translate(863 145)" fill="${t.acc}">${dots}</g>`;
  return svg({ W, H, body, label: HERO_ALT });
}

// ---------- fig. 1: request path ----------

const FIG_ALT =
  "Figure 1, the shape of most things I ship: a client calls the API and gets an answer in under 50 ms; the API writes to storage and enqueues slow work on RabbitMQ or BullMQ; background workers consume the queue and persist results to PostgreSQL, Redis, DynamoDB or S3.";

function requestPath(t) {
  const W = 1200, H = 440, R = W - PAD;
  const T = 6, D = 2.2; // loop period, and when the loop starts after the entry animation
  const pct = (s) => n((s / T) * 100);

  const nw = 200, nh = 110, ny = 128, gap = (R - PAD - 4 * nw) / 3;
  const nx = [0, 1, 2, 3].map((i) => n(PAD + i * (nw + gap)));
  const NODES = [
    ["01 CLIENT", "Mobile & web", "React Native · Next.js"],
    ["02 API", "Services", "NestJS · Go · Node.js"],
    ["03 QUEUE", "Broker", "RabbitMQ · BullMQ"],
    ["04 WORKERS", "Jobs", "Go · Node.js · Lambda"],
  ];
  const data = { x: nx[1], y: 318, w: R - nx[1], h: 72 };

  const ySend = ny + 34, yMid = ny + 54, yBack = ny + 74, yBot = ny + nh;
  const xApi = nx[1] + 100, xJobs = nx[3] + 100;

  // Every timed event in the loop, in seconds from its start.
  const P = {
    req: [[nx[0] + nw, ySend], [nx[1], ySend], 0, 0.5],
    write: [[xApi, yBot], [xApi, data.y], 0.6, 1.0],
    enq: [[nx[1] + nw, yMid], [nx[2], yMid], 0.7, 1.2],
    res: [[nx[1], yBack], [nx[0] + nw, yBack], 1.1, 1.6],
    consume: [[nx[2] + nw, yMid], [nx[3], yMid], 3.0, 3.5],
    persist: [[xJobs, yBot], [xJobs, data.y], 4.7, 5.2],
  };
  const HITS = [
    ["api", nx[1], ny, nw, nh, 0.5], ["data1", data.x, data.y, data.w, data.h, 1.0],
    ["queue", nx[2], ny, nw, nh, 1.2], ["client", nx[0], ny, nw, nh, 1.6],
    ["jobs", nx[3], ny, nw, nh, 3.5], ["data2", data.x, data.y, data.w, data.h, 5.2],
  ];

  const kf = [];
  for (const [id, [[x1, y1], [x2, y2], t0, t1]] of Object.entries(P)) {
    const a = pct(t0), b = pct(t1), at = (x, y) => `transform:translate(${x}px,${y}px)`;
    kf.push(`@keyframes p-${id}{0%,${a}%{${at(x1, y1)};opacity:0}${n(a + 0.01)}%{opacity:1}${b}%{${at(x2, y2)};opacity:1}${n(b + 1.5)}%,100%{${at(x2, y2)};opacity:0}}`);
    kf.push(`.p-${id}{animation:p-${id} ${T}s linear ${D}s infinite}`);
  }
  for (const [id, , , , , at] of HITS) kf.push(`.h-${id}{animation:hit ${T}s linear ${n(D + at)}s infinite}`);
  // Opacity windows: the queued message, the 50 ms label, the job's progress bar.
  const win = (id, t0, t1) =>
    `@keyframes w-${id}{0%,${pct(t0)}%{opacity:0}${n(pct(t0) + 0.5)}%,${pct(t1)}%{opacity:1}${n(pct(t1) + 2)}%,100%{opacity:0}}.w-${id}{animation:w-${id} ${T}s linear ${D}s infinite}`;
  kf.push(win("queued", 1.2, 3.0), win("fast", 1.6, 2.6));
  kf.push(`@keyframes w-bar{0%,${pct(3.5)}%{stroke-dashoffset:1;opacity:1}${pct(4.7)}%{stroke-dashoffset:0;opacity:1}${pct(5.0)}%,100%{stroke-dashoffset:0;opacity:0}}.w-bar{stroke-dasharray:1;animation:w-bar ${T}s linear ${D}s infinite}`);

  const css = `
@keyframes hit{0%{opacity:1}10%,100%{opacity:0}}
${kf.join("\n")}`;

  const node = ([kind, title, sub], x, i) => `
${box(x, ny, nw, nh, `class="draw" fill="none" stroke="${t.ink}" stroke-width="1.5" ${delay(0.2 + i * 0.12)}`)}
<g class="up" ${delay(0.5 + i * 0.12)}><text x="${x + 16}" y="${ny + 26}" class="m" font-size="10.5" letter-spacing="1.5" fill="${t.muted}">${kind}</text><text x="${x + 16}" y="${ny + 60}" class="s" font-size="22" font-weight="600" fill="${t.ink}">${esc(title)}</text><text x="${x + 16}" y="${ny + 84}" class="m" font-size="12" fill="${t.muted}">${esc(sub)}</text></g>`;

  // Edges: sync solid, async dashed. Each draws in, then its arrowhead pops.
  const edge = (x1, y1, x2, y2, async, d) => {
    const ang = Math.atan2(y2 - y1, x2 - x1), a = 7;
    const head = `M${n(x2 - a * Math.cos(ang - 0.5))} ${n(y2 - a * Math.sin(ang - 0.5))}L${x2} ${y2}L${n(x2 - a * Math.cos(ang + 0.5))} ${n(y2 - a * Math.sin(ang + 0.5))}`;
    const line = async
      ? `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${t.ink}" stroke-width="1.5" stroke-dasharray="5 5" class="up" ${delay(d)}/>`
      : `<path d="M${x1} ${y1}L${x2} ${y2}" pathLength="1" stroke="${t.ink}" stroke-width="1.5" class="draw" style="animation-delay:${d}s;animation-duration:.5s"/>`;
    return `${line}<path d="${head}" fill="none" stroke="${t.ink}" stroke-width="1.5" class="pop" ${delay(d + 0.4)}/>`;
  };
  const tag = (x, y, s, d, anchor = "middle") => `<text x="${n(x)}" y="${y}" text-anchor="${anchor}" class="m up" font-size="11" fill="${t.muted}" ${delay(d)}>${s}</text>`;
  const mid = (a, b) => (a + b) / 2;

  const edges = `
${edge(nx[0] + nw, ySend, nx[1], ySend, false, 1.1)}
${edge(nx[1], yBack, nx[0] + nw, yBack, false, 1.2)}
<text x="${n(mid(nx[0] + nw, nx[1]))}" y="${yMid + 4}" text-anchor="middle" class="m up" font-size="12" fill="${t.ink}" ${delay(1.5)}>&lt; 50 ms</text>
<g class="loop w-fast"><text x="${n(mid(nx[0] + nw, nx[1]))}" y="${yMid + 4}" text-anchor="middle" class="m" font-size="12" fill="${t.acc}">&lt; 50 ms</text></g>
${edge(nx[1] + nw, yMid, nx[2], yMid, true, 1.3)}${tag(mid(nx[1] + nw, nx[2]), yMid - 10, "enqueue", 1.5)}
${edge(nx[2] + nw, yMid, nx[3], yMid, true, 1.4)}${tag(mid(nx[2] + nw, nx[3]), yMid - 10, "consume", 1.6)}
${edge(xApi, yBot, xApi, data.y, false, 1.5)}${tag(xApi + 10, 284, "write", 1.7, "start")}
${edge(xJobs, yBot, xJobs, data.y, true, 1.6)}${tag(xJobs + 10, 284, "persist", 1.8, "start")}`;

  // Queue depth cells (one lights while a message waits) and the job progress bar.
  const cells = [0, 1, 2, 3, 4].map((i) => `<rect x="${nx[2] + nw - 16 - (i + 1) * 12 + 4}" y="${ny + 18}" width="8" height="8" fill="none" stroke="${t.muted}"/>`).join("");
  const extras = `
<g class="up" ${delay(0.9)}>${cells}</g>
<rect x="${nx[2] + nw - 16 - 12 + 4}" y="${ny + 18}" width="8" height="8" fill="${t.acc}" class="loop w-queued"/>
<path d="M${nx[3] + 16} ${ny + 98}H${nx[3] + nw - 16}" stroke="${t.muted}" stroke-opacity=".35" stroke-width="3" class="up" ${delay(0.9)}/>
<path d="M${nx[3] + 16} ${ny + 98}H${nx[3] + nw - 16}" pathLength="1" stroke="${t.acc}" stroke-width="3" class="loop w-bar"/>`;

  const packets = Object.keys(P).map((id) => `<rect x="-5" y="-5" width="10" height="10" fill="${t.acc}" class="loop p-${id}"/>`).join("");
  const hits = HITS.map(([id, x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${t.acc}" stroke-width="2.5" class="loop h-${id}"/>`).join("");

  const legendX = R - 7.2 * 5; // "async" in 12px Plex Mono is 5 × 7.2 wide
  const body = `${plate(t, W, H)}
<g class="up m" font-size="14" fill="${t.muted}" ${delay(0.1)}>
<text x="${PAD}" y="78" letter-spacing="1.5">FIG. 1 — THE SHAPE OF MOST THINGS I SHIP</text>
<path d="M${legendX - 150} 73h28" stroke="${t.ink}" stroke-width="1.5"/><text x="${legendX - 114}" y="78" font-size="12">sync</text>
<path d="M${legendX - 46} 73h28" stroke="${t.ink}" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${R}" y="78" font-size="12" text-anchor="end">async</text>
</g>
${NODES.map((nd, i) => node(nd, nx[i], i)).join("")}
${box(data.x, data.y, data.w, data.h, `class="draw" fill="none" stroke="${t.ink}" stroke-width="1.5" ${delay(0.7)}`)}
<g class="up" ${delay(1.0)}><text x="${data.x + 16}" y="${data.y + 26}" class="m" font-size="10.5" letter-spacing="1.5" fill="${t.muted}">05 DATA</text><text x="${data.x + 16}" y="${data.y + 54}" class="s" font-size="22" font-weight="600" fill="${t.ink}">Storage</text><text x="${data.x + 130}" y="${data.y + 53}" class="m" font-size="12" fill="${t.muted}">PostgreSQL · Redis · DynamoDB · S3</text></g>
${edges}
${extras}
<g class="up m" font-size="12" fill="${t.muted}" ${delay(1.9)}>
<text x="${PAD}" y="${data.y + 28}"><tspan fill="${t.acc}">§2</tspan> Slow work off the request path.</text>
<text x="${PAD}" y="${data.y + 54}"><tspan fill="${t.acc}">§3</tspan> Events over entanglement.</text>
</g>
${hits}
${packets}`;

  return svg({ W, H, css, body, label: FIG_ALT });
}

// ---------- cards ----------

const PROJECTS = [
  { slug: "dotquit", path: "/dotquit", name: "DotQuit", period: "Open source · Swift", desc: "Native macOS utility that quits apps when their last window closes." },
  { slug: "app-intelligence-mcp", name: "App Intelligence MCP", period: "Open source · Go", desc: "MCP server for App Store keyword rankings and saved Mixpanel reports." },
  { slug: "simless", name: "sim.less", period: "Neon Apps · Backend", desc: "Backend development for a travel eSIM app." },
  { slug: "primeclass", name: "Primeclass", period: "Neon Apps · Full Stack", desc: "CMS and CRM development for an airport hospitality service." },
  { slug: "yuksi", name: "Yuksi", period: "Dec 2025 – Feb 2026", desc: "Contributed to an unreleased React Native app and coordinated delivery across mobile, web, and backend work." },
  { slug: "8thsense", name: "8thSense", period: "Eight · iOS & Android", desc: "Worked on an industrial monitoring app and related AWS services." },
  { slug: "lubrivision", name: "LubriVision", period: "Eight · iOS & Android", desc: "Worked on a mobile app for oil analysis reports and equipment condition monitoring." },
];

const SYSTEMS = [
  { repo: "social-engine-nest", name: "Social Engine", stack: "NestJS", desc: "NestJS social backend that keeps HTTP responses under 50ms." },
  { repo: "realtime-messaging-api-node", name: "Realtime Messaging API", stack: "Node.js · Socket.IO", desc: "REST + Socket.IO messaging with presence, retries and scheduled messages." },
  { repo: "rss-aggregator-go", name: "RSS Aggregator", stack: "Go", desc: "Concurrent Go scraper with a WebSocket push hub." },
  { repo: "nestjs-media-guard", name: "Secure Media Guard", stack: "NestJS", desc: "NestJS microservice for authorised, multi-variant image delivery." },
];

const PRINCIPLES = [
  ["Money and state change atomically, or not at all.", "BananaUltra › Edge Functions", "/work/bananaultra/edge"],
  ["Keep slow work off the request path.", "Social Engine › BullMQ", "/work/social-engine/queue"],
  ["Separate concurrent fetching from live updates.", "RSS Aggregator", "/work/rss-aggregator"],
  ["A frame budget is a real budget.", "8thSense", "/work/8thsense"],
  ["Make the toolchain boring.", "8thSense", "/work/8thsense"],
  ["Reduce friction, then reduce cost.", "BananaUltra › Cloudflare R2", "/work/bananaultra/r2"],
];

function projectCard(t, p, i, art) {
  return card(t, {
    W: i === 0 ? 1200 : 600, H: 404, art,
    meta: p.period, title: p.name, desc: p.desc,
    action: "View Project", label: `${p.name}. ${p.desc} ${p.period}.`,
  });
}

const systemCard = (t, s) =>
  card(t, {
    H: 258, meta: s.stack, title: s.name, titleSize: s.name.length > 16 ? 36 : 42, desc: s.desc,
    action: "View on GitHub", label: `${s.name}, ${s.stack}. ${s.desc}`,
  });

const principleCard = (t, [text, where]) =>
  card(t, { H: 206, meta: where, title: text, titleSize: 28, action: "View Example", label: `${text} Tested in ${where}.` });

// ---------- bill of materials ----------

const BOM = [
  ["Languages", ["TypeScript", "JavaScript", "Go", "Python", "Swift", "Kotlin", "SQL"]],
  ["Mobile & web", ["React Native", "Expo", "EAS", "React", "Next.js", "Zustand", "Redux Toolkit", "React Query", "D3.js"]],
  ["Services", ["Node.js", "Express", "NestJS", "Go (Gin)", "FastAPI"]],
  ["Messaging", ["RabbitMQ", "BullMQ", "WebSocket", "Socket.IO", "SQS", "SNS"]],
  ["Data", ["PostgreSQL", "MySQL", "MongoDB", "Redis", "DynamoDB", "ElasticSearch"]],
  ["AWS", [
    ["IaC & ops", ["CDK", "CloudFormation", "CloudWatch"]],
    ["Compute", ["Lambda", "EC2", "Amplify"]],
    ["APIs & auth", ["API Gateway", "AppSync", "Cognito"]],
    ["Storage", ["S3", "RDS", "DynamoDB"]],
    ["Messaging", ["SNS", "SES"]],
  ]],
  ["Cloud", ["Google Cloud Run", "Terraform", "Docker", "Cloudflare R2"]],
  ["Platforms", ["Supabase", "Firebase", "Appwrite", "RevenueCat", "Sentry", "Mixpanel"]],
];
const qtyOf = (parts) => (Array.isArray(parts[0]) ? parts.reduce((s, [, ps]) => s + ps.length, 0) : parts.length);
const BOM_TOTAL = BOM.reduce((s, [, parts]) => s + qtyOf(parts), 0);
const BOM_ALT = "Bill of materials. " + BOM.map(([asm, parts]) => `${asm}: ${Array.isArray(parts[0]) ? parts.map(([g, ps]) => `${g} ${ps.join(", ")}`).join("; ") : parts.join(", ")}.`).join(" ");

function billOfMaterials(t) {
  const W = 1200, R = W - PAD;
  const col = { item: PAD, asm: 132, parts: 380, qty: R }, partsW = 1040 - col.parts, groupW = 120;
  const size = 16, lh = 26, headY = 84;

  // Lay out every row first: AWS lists one sub-assembly per line, the rest wrap their parts.
  let y = headY + 16;
  const rows = BOM.map(([asm, parts], i) => {
    const grouped = Array.isArray(parts[0]);
    const lines = grouped
      ? parts.flatMap(([g, ps]) => wrap(ps, size, partsW - groupW, " · ").map((l, j) => [j ? "" : g, l]))
      : wrap(parts, size, partsW, " · ").map((l) => ["", l]);
    const row = { i, asm, lines, grouped, qty: qtyOf(parts), top: y, base: y + 30 };
    y += lines.length * lh + 20;
    return row;
  });
  const footY = y + 34, H = footY + 56;

  const rowEls = rows.map((r) => {
    const d = 0.4 + r.i * 0.09;
    const parts = r.lines.map(([g, l], j) => {
      const yy = r.base + j * lh;
      const label = g ? `<text x="${col.parts}" y="${yy}" class="m" font-size="11" letter-spacing="1" fill="${t.muted}">${esc(g.toUpperCase())}</text>` : "";
      return `${label}<text x="${col.parts + (r.grouped ? groupW : 0)}" y="${yy}">${esc(l)}</text>`;
    });
    const rule = r.i < rows.length - 1 ? `<path d="M${PAD} ${r.top + r.lines.length * lh + 20}H${R}" pathLength="1" stroke="${t.muted}" stroke-opacity=".35" class="draw" ${delay(d + 0.1)}/>` : "";
    return `<g class="up" ${delay(d)}>
<text x="${col.item}" y="${r.base}" class="m" font-size="13" fill="${t.muted}">${String(r.i + 1).padStart(2, "0")}</text>
<text x="${col.asm}" y="${r.base}" class="s" font-size="18" font-weight="600" fill="${t.ink}">${esc(r.asm)}</text>
<g class="s" font-size="${size}" fill="${t.ink}">${parts.join("")}</g>
<text x="${col.qty}" y="${r.base}" text-anchor="end" class="m" font-size="14" fill="${t.ink}">${r.qty}</text>
</g>${rule}`;
  }).join("\n");

  const head = [["ITEM", col.item, "start"], ["ASSEMBLY", col.asm, "start"], ["PARTS", col.parts, "start"], ["QTY", col.qty, "end"]]
    .map(([s, x, a]) => `<text x="${x}" y="${headY}" text-anchor="${a}">${s}</text>`).join("");
  const endD = 0.5 + rows.length * 0.09;

  const body = `${plate(t, W, H)}
<g class="up m" font-size="11" letter-spacing="1.5" fill="${t.muted}" ${delay(0.15)}>${head}</g>
<path d="M${PAD} ${headY + 14}H${R}" pathLength="1" stroke="${t.ink}" stroke-width="1.5" class="draw" ${delay(0.2)}/>
${rowEls}
<path d="M${PAD} ${y}H${R}M${PAD} ${y + 4}H${R}" stroke="${t.ink}" class="up" ${delay(endD)}/>
<g class="up" ${delay(endD + 0.1)}><text x="${col.asm}" y="${footY}" class="m" font-size="11" letter-spacing="1.5" fill="${t.muted}">TOTAL, ${rows.length} ASSEMBLIES</text><text x="${col.qty}" y="${footY}" text-anchor="end" class="m" font-size="14" fill="${t.acc}">${BOM_TOTAL}</text></g>`;

  return svg({ W, H, body, label: BOM_ALT });
}

// ---------- footer: a drawing's title block ----------

const FOOTER_ALT = "Visit the full portfolio at mehmettalhairmak.me.";

function footer(t) {
  const W = 1200, H = 140;
  const body = `${plate(t, W, H)}
<g class="s" font-weight="600">
  <text x="34" y="57" font-size="19" fill="${t.muted}">Full Portfolio</text>
  <text x="34" y="96" font-size="29" fill="${t.ink}">mehmettalhairmak.me</text>
  <text x="1160" y="87" text-anchor="end" font-size="32" fill="${t.acc}">↗</text>
</g>`;
  return svg({ W, H, body, label: FOOTER_ALT });
}

const CHIPS = {
  site: { text: "Portfolio", href: SITE },
  resume: { text: "Download CV", icon: "↓", solid: true, href: `${SITE}/Mehmet-Talha-Irmak-CV.pdf` },
  linkedin: { text: "LinkedIn", href: "https://linkedin.com/in/mehmettalhairmak" },
  email: { text: "mtalhairmak@gmail.com", href: "mailto:mtalhairmak@gmail.com" },
  articles: { text: "All articles on Medium", href: "https://medium.com/@mehmetirmaakk" },
};

const a = (href, inner) => `<a href="${href}">${inner}</a>`;
const chipLink = (key) => a(CHIPS[key].href, picture(`assets/chip/${key}`, CHIPS[key].text, 'height="40"'));

async function readme() {
  // Keep whatever the Writing workflow last put between the markers.
  const current = await readFile(join(ROOT, "README.md"), "utf8").catch(() => "");
  const writing = current.match(/<!-- WRITING:START -->[\s\S]*?<!-- WRITING:END -->/)?.[0] ?? "<!-- WRITING:START -->\n<!-- WRITING:END -->";

  return `<!-- Generated by scripts/render-svgs.mjs — edit the data there, not this file. The Writing block is refreshed hourly by scripts/render-writing.mjs. -->

<p>${a(SITE, picture("assets/hero", HERO_ALT))}</p>

<p>
${["site", "resume", "linkedin", "email"].map(chipLink).join("\n")}
</p>

I build backend services with Python and TypeScript, mobile apps with React Native, and infrastructure on AWS. My open-source work includes Go services and native macOS software.

**Open to Full Stack, Backend, and Mobile Developer roles** in İstanbul, Kocaeli, and remotely. Available to start immediately.

## Projects

<p>
${PROJECTS.map((p, i) =>
  a(`${SITE}${p.path ?? `/work/${p.slug}`}`, picture(`assets/work/${p.slug}`, `${p.name}. ${p.desc} ${p.period}.`, `width="${i === 0 ? "98.5%" : "49%"}"`))
).join("\n")}
</p>

## Open-source Systems

<p>
${SYSTEMS.map((s) => a(`https://github.com/nodemt/${s.repo}`, picture(`assets/systems/${s.repo}`, `${s.name}, ${s.stack}. ${s.desc}`, 'width="49%"'))).join("\n")}
</p>

## Engineering Approach

<p>${picture("assets/fig-request-path", FIG_ALT)}</p>

<p>
${PRINCIPLES.map(([text, where, path], i) => a(`${SITE}${path}`, picture(`assets/principles/${i + 1}`, `${text} Tested in ${where}.`, 'width="49%"'))).join("\n")}
</p>

## Writing

${writing}

<p>${chipLink("articles")}</p>

## Technologies

<p>${picture("assets/bom", BOM_ALT)}</p>

<p>${a(SITE, picture("assets/footer", FOOTER_ALT))}</p>
`;
}

// ---------- render ----------

const artwork = await Promise.all(PROJECTS.map(async ({ slug }) => {
  const vector = slug === "dotquit" || slug === "primeclass";
  const ext = vector ? "svg" : "webp";
  const data = await readFile(join(ROOT, "assets", "project-art", `${slug}.${ext}`));
  return `data:image/${vector ? "svg+xml" : "webp"};base64,${data.toString("base64")}`;
}));
const files = [];
for (const [name, t] of Object.entries(THEMES)) {
  const out = async (base, render) => files.push([`assets/${base}-${name}.svg`, await render]);
  await out("hero", hero(t));
  await out("fig-request-path", requestPath(t));
  await out("bom", billOfMaterials(t));
  await out("footer", footer(t));
  for (const [i, p] of PROJECTS.entries()) await out(`work/${p.slug}`, projectCard(t, p, i, artwork[i]));
  for (const s of SYSTEMS) await out(`systems/${s.repo}`, systemCard(t, s));
  for (const [i, pr] of PRINCIPLES.entries()) await out(`principles/${i + 1}`, principleCard(t, pr));
  for (const [key, c] of Object.entries(CHIPS)) await out(`chip/${key}`, chip(t, c));
}
await writeAll(files);
await writeFile(join(ROOT, "README.md"), await readme());
console.log("wrote README.md");
