// Generates assets/stats.svg from the GitHub GraphQL API. No dependencies.
// Usage: GITHUB_TOKEN=... node .github/scripts/stats.mjs [login]
import { writeFileSync, mkdirSync } from "node:fs";

const LOGIN = process.argv[2] || process.env.STATS_LOGIN || "yagofontanez";
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error("GITHUB_TOKEN is required");

const query = `query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100, privacy: PUBLIC) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount date } }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-stats" },
  body: JSON.stringify({ query, variables: { login: LOGIN } }),
});
const json = await res.json();
if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
const u = json.data.user;
const cc = u.contributionsCollection;

// ---- numbers
const allDays = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
let longest = 0, run = 0;
for (const d of allDays) { run = d.contributionCount > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
let current = 0, i = allDays.length - 1;
if (allDays[i]?.contributionCount === 0) i--; // today may not have activity yet
for (; i >= 0 && allDays[i].contributionCount > 0; i--) current++;
const stats = [
  [cc.contributionCalendar.totalContributions, "contributions"],
  [cc.totalCommitContributions + cc.restrictedContributionsCount, "commits"],
  [current, "day streak"],
  [longest, "longest streak"],
  [u.repositories.totalCount, "public repos"],
];

// ---- languages (bytes across public, non-fork repos)
const SKIP = new Set(["HTML", "CSS", "SCSS", "Less", "Dockerfile", "Makefile", "Procfile", "Batchfile"]);
const langs = new Map();
for (const r of u.repositories.nodes)
  for (const e of r.languages.edges) {
    if (SKIP.has(e.node.name)) continue;
    const cur = langs.get(e.node.name) || { size: 0, color: e.node.color || "#8b949e" };
    cur.size += e.size;
    langs.set(e.node.name, cur);
  }
const total = [...langs.values()].reduce((a, l) => a + l.size, 0) || 1;
let top = [...langs.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 6)
  .map(([name, l]) => ({ name, color: l.color, pct: (l.size / total) * 100 }));
const shown = top.reduce((a, l) => a + l.pct, 0);
if (shown < 99.5) top.push({ name: "other", color: "#30363d", pct: 100 - shown });

// ---- render
const W = 880, H = 430, X0 = 30;
const C = { g: "#00b86b", b: "#58a6ff", gr: "#8b949e", tx: "#c9d1d9", wh: "#f0f6fc", bg: "#0d1117", bar: "#161b22", line: "#30363d" };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const fmt = (n) => n.toLocaleString("en-US");
const prompt = (y, cmd) =>
  `<text x="${X0}" y="${y}" xml:space="preserve"><tspan fill="${C.g}">yago@bauru</tspan> <tspan fill="${C.b}">~</tspan> <tspan fill="${C.gr}">$</tspan> <tspan fill="${C.wh}">${esc(cmd)}</tspan></text>`;
const out = [];

out.push(prompt(70, "gh stats --last-year"));
const colW = (W - 2 * X0) / stats.length;
stats.forEach(([n, label], i) => {
  const x = X0 + i * colW;
  out.push(`<text x="${x}" y="112" fill="${C.wh}" style="font-size:26px;font-weight:700">${fmt(n)}</text>`);
  out.push(`<text x="${x}" y="134" fill="${C.gr}" style="font-size:12px">${label}</text>`);
});

// heatmap
const weeks = cc.contributionCalendar.weeks;
const days = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)).filter((n) => n > 0).sort((a, b) => a - b);
const q = (p) => days[Math.floor(p * (days.length - 1))] || 1;
const steps = [q(0.25), q(0.5), q(0.75)];
const shade = (n) => n === 0 ? "#161b22" : n <= steps[0] ? "#0e4429" : n <= steps[1] ? "#006d32" : n <= steps[2] ? "#26a641" : "#39d353";
const cell = 11, gap = 3, hx = X0 + 30, hy = 178;
const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
let lastMonth = -1;
weeks.forEach((w, wi) => {
  const x = hx + wi * (cell + gap);
  const first = w.contributionDays[0];
  const m = new Date(first.date + "T00:00:00Z").getUTCMonth();
  if (m !== lastMonth && wi < weeks.length - 2) {
    out.push(`<text x="${x}" y="${hy - 8}" fill="${C.gr}" style="font-size:11px">${months[m]}</text>`);
    lastMonth = m;
  }
  w.contributionDays.forEach((d) => {
    const wd = new Date(d.date + "T00:00:00Z").getUTCDay();
    out.push(`<rect x="${x}" y="${hy + wd * (cell + gap)}" width="${cell}" height="${cell}" rx="2" fill="${shade(d.contributionCount)}" opacity="0"><title>${d.date}: ${d.contributionCount}</title><animate attributeName="opacity" to="1" dur="0.3s" begin="${(0.3 + wi * 0.02).toFixed(2)}s" fill="freeze"/></rect>`);
  });
});
["mon", "wed", "fri"].forEach((l, i) =>
  out.push(`<text x="${X0}" y="${hy + (1 + i * 2) * (cell + gap) + 9}" fill="${C.gr}" style="font-size:10px">${l}</text>`));

// languages
const ly = hy + 7 * (cell + gap) + 46;
out.push(prompt(ly, "gh langs --top 6"));
const bx = X0, by = ly + 18, bw = W - 2 * X0, bh = 10;
out.push(`<clipPath id="bar"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="5"/></clipPath><g clip-path="url(#bar)">`);
let acc = 0;
for (const l of top) {
  const w = (l.pct / 100) * bw;
  out.push(`<rect x="${bx + acc}" y="${by}" width="0" height="${bh}" fill="${l.color}"><animate attributeName="width" to="${w.toFixed(1)}" dur="0.6s" begin="1.6s" fill="freeze"/></rect>`);
  acc += w;
}
out.push(`</g>`);
const perRow = 4, lw = bw / perRow;
top.forEach((l, i) => {
  const x = bx + (i % perRow) * lw, y = by + 36 + Math.floor(i / perRow) * 24;
  out.push(`<circle cx="${x + 5}" cy="${y - 4}" r="5" fill="${l.color}"/>`);
  out.push(`<text x="${x + 16}" y="${y}" xml:space="preserve"><tspan fill="${C.tx}">${esc(l.name.toLowerCase())}</tspan> <tspan fill="${C.gr}">${l.pct.toFixed(1)}%</tspan></text>`);
});

const updated = new Date().toISOString().slice(0, 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="github stats for ${LOGIN}">
<style>text{font-family:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;font-size:14px}</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
<path d="M0.5 12.5a12 12 0 0 1 12-12h${W - 25}a12 12 0 0 1 12 12v24h-${W - 1}z" fill="${C.bar}"/>
<line x1="0.5" y1="36.5" x2="${W - 0.5}" y2="36.5" stroke="${C.line}"/>
<circle cx="22" cy="18.5" r="6" fill="#ff5f57"/><circle cx="42" cy="18.5" r="6" fill="#febc2e"/><circle cx="62" cy="18.5" r="6" fill="#28c840"/>
<text x="${W / 2}" y="23" text-anchor="middle" fill="${C.gr}" style="font-size:12px">yago@bauru: ~/stats — zsh</text>
<text x="${W - 20}" y="23" text-anchor="end" fill="${C.gr}" style="font-size:11px">updated ${updated}</text>
${out.join("\n")}
</svg>`;

mkdirSync("assets", { recursive: true });
writeFileSync("assets/stats.svg", svg);
console.log(`assets/stats.svg written (${stats.map(([n, l]) => `${l}=${n}`).join(", ")})`);
