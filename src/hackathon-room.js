/* Sasol AI Indaba 2.0 - 3D hackathon room.
   Built by scripts/build.mjs into dist/hackathon-room.js together with:
   - src/map-data.js        (palette, background image)
   - src/hackathon-data.js  (teams, members, crew)
   - the shared WebGL engine from src/ai-indaba-map.js (ENGINE START ... ENGINE END)
   Edit the data file to change teams and names, then run `npm run build`. */
import { palette, BACKGROUND_IMAGE } from './map-data.js';
import { hackTeams, hackCrew, hackJudges, HACK_ROLES } from './hackathon-data.js';

const ROOM = { width: 36, depth: 26 };
const TABLE = { w: 5.2, d: 2.0, top: 0.75 };
// 5 team tables; the judges' table sits in the centre slot of the front row (0, 6).
const TABLE_CENTERS = [[-11, -4.5], [0, -4.5], [11, -4.5], [-11, 6], [11, 6]];
const SEAT_X = [-1.95, -0.65, 0.65, 1.95];
const SEAT_Z = 1.45;
const WALKS = {
  outer: { loop: true, points: [[-15.5, -9], [15.5, -9], [15.5, 9.4], [-15.5, 9.4]] },
  middle: { loop: false, points: [[-15.5, 0.75], [15.5, 0.75]] },
  west: { loop: false, points: [[-5.5, -9], [-5.5, 9.4]] },
  east: { loop: false, points: [[5.5, -9], [5.5, 9.4]] }
};
const ACTIVITIES = {
  typing: 'Coding on a laptop',
  discussing: 'Discussing the idea with the team',
  pointing: 'Pointing out a detail on the prototype',
  thinking: 'Thinking through the next step',
  celebrating: 'Celebrating a feature that works'
};
const JUDGE_ACTIVITIES = {
  typing: 'Writing scores on the score sheet',
  discussing: 'Comparing notes with the other judges',
  pointing: 'Pointing out a strong point in a solution',
  thinking: 'Weighing up the solutions',
  celebrating: 'Impressed by a demo'
};
const SKINS = [0x8d5524, 0xc68642, 0x5c3a21, 0xe0ac69, 0x3d2314, 0xf1c27d, 0x6b4226];
const SHIRTS = [palette.navy, palette.cyan, palette.magenta, 0xf2e34a, 0xf4f6fb, palette.purple, 0xe86f2c, 0x2fa36b, 0x2b6cb0];
const PANTS = [0x1b2233, 0x2b3f5c, 0x3a3a3a, 0x5a4632, 0x22313f];
const HAIRS = [0x111111, 0x2b1a10, 0x3b2a1a, 0x0d0d0d];
const PART_KEYS = ['legL', 'legR', 'shinL', 'shinR', 'shoeL', 'shoeR', 'torso', 'uarmL', 'uarmR', 'farmL', 'farmR', 'handL', 'handR', 'neck', 'head', 'hair', 'hairBack', 'badge'];
const PART_SHAPE = { handL: 'sphere', handR: 'sphere', head: 'sphere', hair: 'sphere', neck: 'cylinder' };

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const roomCss = `
.presets{grid-template-columns:repeat(3,1fr)}
.map-label.team{padding:5px 10px;border-radius:999px;font-size:12px;border-color:var(--team);box-shadow:0 0 0 2px rgba(0,0,0,.25),0 0 18px color-mix(in srgb,var(--team) 45%,transparent)}
.map-label.screen{padding:10px 18px;border:0;border-radius:6px;background:transparent;box-shadow:none;font-size:20px;letter-spacing:.08em;text-shadow:0 0 14px #74d6de}
.map-label.screen small{display:block;margin-top:4px;color:#9fd9df;font-size:11px;letter-spacing:.14em}
.backlink{position:absolute;z-index:6;right:18px;top:60px;padding:8px 12px;border:1px solid var(--line);border-radius:999px;color:#dce5f4;background:rgba(9,14,27,.76);font-size:11px;font-weight:700;text-decoration:none}
.backlink:hover{border-color:rgba(102,197,206,.6)}
.members{margin:10px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:11px;color:#dce5f4}
.members li{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.members button{all:unset;cursor:pointer}.members button:hover{color:#74d6de}
@media(max-width:760px){.backlink{display:none}}
`;

/* @engine */

class HackathonRoom extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    const builders = hackTeams.reduce((n, t) => n + t.members.length, 0);
    this.shadowRoot.innerHTML = `<style>${css}${roomCss}</style><div class="shell">
      <canvas aria-label="Interactive three-dimensional view of the AI Indaba hackathon room" tabindex="0"></canvas>
      <div class="label-layer"></div>
      <div class="brand"><div class="eyebrow">Sasolburg · 3 December 2026</div><h1>AI Indaba Hackathon</h1><p class="subtitle">${hackTeams.length} teams building AI solutions live</p></div>
      <div class="toolbar"><label for="find">Find a team or person</label><select id="find"><option value="">Choose a team or person…</option></select>
        <div class="presets"><button data-preset="overview">Overview</button><button data-preset="top">Top view</button><button data-preset="screen">Screen</button></div></div>
      <div class="details" aria-live="polite"><span class="detail-tag">Hackathon room</span><h2 class="detail-title">Select a team or a person</h2><p class="detail-copy">Click a table to see what the team is building, or click a person to see their name and role.</p></div>
      <div class="hint">Drag: orbit · Shift + drag: pan · Scroll: zoom</div>
      <div class="status"><b>${hackTeams.length}</b> tables · <b>${builders}</b> builders · <b>${hackJudges.length}</b> judges · <b>${hackCrew.length}</b> mentors &amp; crew</div>
      <a class="backlink" href="#">← Venue map</a>
    </div>`;
    this.objects = []; this.pickables = []; this.labels = []; this.people = []; this.spinners = []; this.bars = [];
    this.camera = { yaw: 0.62, pitch: 0.78, distance: 46, target: [0, 0, 1] };
    this.activePointers = new Map();
  }

  connectedCallback() {
    if (this.running) return;
    this.running = true;
    const root = this.shadowRoot;
    this.canvas = root.querySelector('canvas');
    this.select = root.querySelector('select');
    this.details = root.querySelector('.details');
    this.labelLayer = root.querySelector('.label-layer');
    this.reduceMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const back = root.querySelector('.backlink'), mapUrl = this.getAttribute('map-url');
    if (mapUrl) back.href = mapUrl; else back.remove();
    try { this.renderer = new MiniRenderer(this.canvas); } catch (e) {
      this.details.innerHTML = '<span class="detail-tag">Browser support</span><h2 class="detail-title">WebGL 2 unavailable</h2><p class="detail-copy">Open this page in a current Chrome, Edge, Firefox or Safari browser.</p>';
      return;
    }
    this.build();
    this.populate();
    this.events();
    this.loop();
  }

  disconnectedCallback() { this.running = false; cancelAnimationFrame(this.raf); }

  add(o, pick = false) { this.objects.push(o); if (pick) this.pickables.push(o); return o; }
  label(text, pos, cls = '', sub = '') {
    const el = document.createElement('div');
    el.className = `map-label ${cls}`;
    el.textContent = text;
    if (sub) { const s = document.createElement('small'); s.textContent = sub; el.append(s); }
    this.labelLayer.append(el);
    const l = { el, pos }; this.labels.push(l); return l;
  }

  /* ---------- Room ---------- */
  build() {
    const W = ROOM.width, D = ROOM.depth;
    this.add({ x: 0, y: -0.6, z: 0, w: W + 1.2, h: 1, d: D + 1.2, color: 0x061a33 });
    this.add({ x: 0, y: -0.05, z: 0, w: W, h: 0.1, d: D, color: 0x1d3150 });
    for (let x = -16; x <= 16; x += 2) this.add({ x, y: 0.01, z: 0, w: 0.03, h: 0.02, d: D - 0.4, color: 0x2a4266 });
    for (let z = -12; z <= 12; z += 2) this.add({ x: 0, y: 0.01, z, w: W - 0.4, h: 0.02, d: 0.03, color: 0x2a4266 });
    // walls: tall at the back (north) and west, low kerbs elsewhere so the camera can see in
    this.add({ x: 0, y: 2.2, z: -D / 2 - 0.1, w: W + 0.4, h: 4.4, d: 0.2, color: 0x233a5c });
    this.add({ x: -W / 2 - 0.1, y: 2.2, z: 0, w: 0.2, h: 4.4, d: D + 0.4, color: 0x1f3454 });
    this.add({ x: 0, y: 0.2, z: D / 2 + 0.1, w: W + 0.4, h: 0.4, d: 0.2, color: 0x233a5c });
    this.add({ x: W / 2 + 0.1, y: 0.2, z: 0, w: 0.2, h: 0.4, d: D + 0.4, color: 0x233a5c });
    this.screen();
    this.whiteboards();
    this.coffee();
    this.prizes();
    hackTeams.forEach((team, i) => this.table(team, i));
    this.judges();
    this.buildCrew();
  }

  screen() {
    const z = -ROOM.depth / 2 + 0.05;
    this.add({ x: 0, y: 2.7, z, w: 10.4, h: 4.2, d: 0.14, color: 0x0b1220 });
    this.add({ x: 0, y: 2.7, z: z + 0.09, w: 9.8, h: 3.7, d: 0.04, color: 0x2a1458 });
    for (let i = 0; i < 6; i++) this.add({ x: -3.75 + i * 1.5, y: 1.35, z: z + 0.12, w: 1.1, h: 0.12, d: 0.03, color: hackTeams[i % hackTeams.length].color });
    this.label('AI INDABA HACKATHON', [0, 3.3, z + 0.2], 'screen', 'BUILD SPRINT IN PROGRESS');
    this.add({ x: 0, y: 0.15, z: z + 1.2, w: 6, h: 0.3, d: 2, color: 0x2b3f5c });
  }

  whiteboards() {
    const x = -ROOM.width / 2 + 0.08;
    for (const z of [-6, 4]) {
      this.add({ x, y: 1.55, z, w: 0.06, h: 1.4, d: 3, color: 0xf4f6fb });
      for (let i = 0; i < 4; i++) this.add({ x: x + 0.05, y: 1.95 - i * 0.28, z: z - 0.9 + rand(z + i) * 0.4, w: 0.02, h: 0.05, d: 0.6 + rand(i * 3 + z) * 1.2, color: [palette.navy, palette.magenta, 0x2fa36b][i % 3] });
      this.add({ x: x + 0.05, y: 1.6, z: z + 0.9, w: 0.02, h: 0.5, d: 0.5, color: palette.cyan });
    }
  }

  /* Judges' table in the centre of the team tables: 5 judges facing the teams. */
  judges() {
    const n5 = Math.min(hackJudges.length, 5), cx = 0, cz = 6, w = n5 * 1.4 + 0.8, d = 1.2, top = TABLE.top, id = 'judges';
    this.add({ x: cx, y: top - 0.025, z: cz, w, h: 0.05, d, color: 0x1f4f87, id }, true);
    this.add({ x: cx, y: top / 2, z: cz - d / 2 + 0.03, w: w - 0.1, h: top - 0.05, d: 0.04, color: 0x163a66 });
    this.add({ x: cx, y: top * 0.62, z: cz - d / 2 + 0.005, w: 2.2, h: 0.22, d: 0.01, color: 0xf2e34a });
    for (const dx of [-1, 1]) this.add({ shape: 'cylinder', x: cx + dx * (w / 2 - 0.2), y: top / 2, z: cz + 0.35, w: 0.08, h: top, d: 0.08, color: 0x8c98aa });
    this.label("Judges' table", [cx, 2.2, cz], '');
    hackJudges.slice(0, 5).forEach((j, n) => {
      const x = cx + (n - (n5 - 1) / 2) * 1.4, z = cz + 0.85, heading = Math.PI;
      this.chair(x, z, heading);
      // score sheets, pen and name card in front of each judge
      this.add({ x: x - 0.1, y: top + 0.006, z: cz - 0.05, w: 0.3, h: 0.01, d: 0.4, ry: 0.15 * ((n % 3) - 1), color: 0xffffff });
      this.add({ x: x + 0.12, y: top + 0.008, z: cz + 0.02, w: 0.3, h: 0.012, d: 0.4, ry: -0.2, color: 0xf4f6fb });
      this.add({ x: x + 0.3, y: top + 0.02, z: cz - 0.05, w: 0.03, h: 0.03, d: 0.22, color: 0x172037 });
      this.add({ x, y: top + 0.08, z: cz - 0.38, w: 0.4, h: 0.14, d: 0.02, color: 0xf2e34a });
      if (n === 2) this.add({ x: x + 0.05, y: top + 0.05, z: cz + 0.12, w: 0.34, h: 0.025, d: 0.24, color: 0x9aa3b2 });
      this.addPerson({ name: j.name, role: j.role || 'Judge', task: 'Assessing the hackathon solutions', team: null, judge: true, x, z, heading, seated: true, seatIndex: n });
    });
  }

  /* Prize table at the front-left of the room. */
  prizes() {
    const cx = -11.5, cz = 11.2, w = 3.4, d = 1.1, top = TABLE.top, id = 'prizes';
    this.add({ x: cx, y: top / 2, z: cz, w, h: top, d, color: 0x6f2dbd, id }, true);
    this.add({ x: cx, y: top + 0.01, z: cz, w: w + 0.06, h: 0.03, d: d + 0.06, color: 0xf4f6fb });
    const gold = 0xf2c230, silver = 0xc9d1dc, bronze = 0xc56b08;
    // three trophies: gold in the middle (tallest), silver and bronze either side
    [[0, gold, 1], [-0.75, silver, 0.8], [0.75, bronze, 0.68]].forEach(([dx, c, s]) => {
      const x = cx + dx, y = top + 0.03;
      this.add({ x, y: y + 0.06 * s, z: cz, w: 0.3 * s, h: 0.12 * s, d: 0.3 * s, color: 0x22252c });
      this.add({ shape: 'cylinder', x, y: y + 0.24 * s, z: cz, w: 0.07 * s, h: 0.26 * s, d: 0.07 * s, color: c });
      this.add({ shape: 'cylinder', x, y: y + 0.48 * s, z: cz, w: 0.34 * s, h: 0.26 * s, d: 0.34 * s, color: c });
      this.add({ shape: 'sphere', x: x - 0.2 * s, y: y + 0.5 * s, z: cz, w: 0.12 * s, h: 0.16 * s, d: 0.05 * s, color: c });
      this.add({ shape: 'sphere', x: x + 0.2 * s, y: y + 0.5 * s, z: cz, w: 0.12 * s, h: 0.16 * s, d: 0.05 * s, color: c });
    });
    // gift boxes with ribbons
    [[-1.4, -0.25, 0x66c5ce], [1.35, -0.25, 0xf22cc2], [1.35, 0.3, 0x2fa36b]].forEach(([dx, dz, c], n) => {
      const sz = 0.3 + n * 0.04, x = cx + dx, z = cz + dz, y = top + 0.03 + sz / 2;
      this.add({ x, y, z, w: sz, h: sz, d: sz, color: c });
      this.add({ x, y, z, w: sz + 0.01, h: sz + 0.01, d: 0.05, color: 0xffffff });
      this.add({ x, y, z, w: 0.05, h: sz + 0.01, d: sz + 0.01, color: 0xffffff });
    });
    // medals and prize envelopes
    for (let i = 0; i < 3; i++) this.add({ shape: 'cylinder', x: cx - 0.75 + i * 0.75, y: top + 0.035, z: cz + 0.38, w: 0.16, h: 0.02, d: 0.16, color: [gold, silver, bronze][i] });
    this.add({ x: cx - 1.35, y: top + 0.035, z: cz + 0.3, w: 0.36, h: 0.015, d: 0.22, ry: 0.2, color: 0xf3eee0 });
    this.label('Prizes', [cx, 1.95, cz], '');
  }

  coffee() {
    this.add({ x: 13.5, y: 0.5, z: 11.3, w: 3.2, h: 1, d: 0.9, color: 0x3b2f2a });
    this.add({ x: 13.5, y: 1.03, z: 11.3, w: 3.3, h: 0.06, d: 1, color: 0xe9e4d4 });
    this.add({ shape: 'cylinder', x: 12.6, y: 1.3, z: 11.35, w: 0.35, h: 0.5, d: 0.35, color: 0x22252c });
    for (let i = 0; i < 5; i++) this.add({ shape: 'cylinder', x: 13.3 + i * 0.32, y: 1.12, z: 11.2, w: 0.12, h: 0.13, d: 0.12, color: 0xffffff });
    this.label('Coffee & snacks', [13.5, 1.9, 11.3], '');
  }

  table(team, i) {
    const [cx, cz] = TABLE_CENTERS[i], id = `team-${team.id}`, T = TABLE;
    team.center = [cx, cz];
    this.add({ x: cx, y: T.top - 0.025, z: cz, w: T.w, h: 0.05, d: T.d, color: 0xe9e4d4, id }, true);
    this.add({ x: cx, y: T.top + 0.002, z: cz, w: T.w - 0.2, h: 0.01, d: 0.5, color: team.color, id });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.add({ shape: 'cylinder', x: cx + dx * (T.w / 2 - 0.2), y: T.top / 2, z: cz + dz * (T.d / 2 - 0.2), w: 0.08, h: T.top, d: 0.08, color: 0x8c98aa });
    // team sign at the end of the table
    const sx = cx + T.w / 2 + 0.35;
    this.add({ shape: 'cylinder', x: sx, y: 1.25, z: cz, w: 0.07, h: 2.5, d: 0.07, color: 0xd9deea });
    this.add({ x: sx, y: 2.35, z: cz, w: 0.06, h: 0.55, d: 1.7, color: team.color, id }, true);
    const l = this.label(team.name, [sx, 2.95, cz], 'team');
    l.el.style.setProperty('--team', `#${team.color.toString(16).padStart(6, '0')}`);
    // turntable + prototype in the middle of the table
    this.add({ shape: 'cylinder', x: cx, y: T.top + 0.04, z: cz, w: 1.1, h: 0.06, d: 1.1, color: 0x2b3f5c, id });
    this.prototype(team, cx, cz, id);
    // 8 chairs, laptops and builders
    let seat = 0;
    for (const side of [-1, 1]) for (const dx of SEAT_X) {
      const x = cx + dx, z = cz + side * SEAT_Z, heading = side < 0 ? 0 : Math.PI;
      this.chair(x, z, heading);
      this.laptop(x, z, heading, team.color, seat);
      const name = team.members[seat];
      if (name) this.addPerson({ name, role: HACK_ROLES[seat % HACK_ROLES.length].role, task: HACK_ROLES[seat % HACK_ROLES.length].task, team, x, z, heading, seated: true, seatIndex: seat });
      seat++;
    }
  }

  chair(x, z, h) {
    const f = (d) => [x + Math.sin(h) * d, z + Math.cos(h) * d];
    const [bx, bz] = f(-0.27);
    this.add({ shape: 'cylinder', x, y: 0.21, z, w: 0.07, h: 0.42, d: 0.07, color: 0x5a6376 });
    this.add({ shape: 'cylinder', x, y: 0.03, z, w: 0.5, h: 0.04, d: 0.5, color: 0x2a2f3a });
    this.add({ x, y: 0.44, z, w: 0.5, h: 0.07, d: 0.48, ry: h, color: 0x31394a });
    this.add({ x: bx, y: 0.8, z: bz, w: 0.5, h: 0.62, d: 0.07, ry: h, color: 0x31394a });
  }

  laptop(x, z, h, color, n) {
    const f = (d) => [x + Math.sin(h) * d, z + Math.cos(h) * d];
    const [lx, lz] = f(0.72), [sx, sz] = f(0.86);
    this.add({ x: lx, y: TABLE.top + 0.012, z: lz, w: 0.36, h: 0.025, d: 0.25, ry: h, color: 0x9aa3b2 });
    this.add({ x: sx, y: TABLE.top + 0.13, z: sz, w: 0.36, h: 0.24, d: 0.02, ry: h, color: 0x9aa3b2 });
    const glow = [0x9fe3ea, 0xcfe8ff, 0xb8f0c8, 0xf6d9ff][n % 4];
    const [gx, gz] = f(0.848);
    this.add({ x: gx, y: TABLE.top + 0.13, z: gz, w: 0.31, h: 0.2, d: 0.005, ry: h, color: glow });
    if (n % 3 === 0) { const [cx2, cz2] = f(0.55); this.add({ shape: 'cylinder', x: cx2 + 0.25, y: TABLE.top + 0.06, z: cz2, w: 0.09, h: 0.11, d: 0.09, color: n % 2 ? 0xffffff : color }); }
  }

  /* A small model of what each team is building, spinning on a turntable. */
  prototype(team, cx, cz, id) {
    const top = TABLE.top + 0.07, parts = [];
    const p = (ox, y, oz, w, h, d, color, shape) => parts.push({ ox, oz, o: this.add({ shape, x: cx + ox, y: top + y, z: cz + oz, w, h, d, color, id }) });
    switch (team.prototype) {
      case 'pump':
        p(0, 0.04, 0, 0.7, 0.08, 0.45, 0x5a6376);
        p(-0.1, 0.27, 0, 0.32, 0.4, 0.32, team.color, 'cylinder');
        p(0.2, 0.3, 0, 0.42, 0.09, 0.09, 0xd9deea);
        p(-0.1, 0.55, 0, 0.14, 0.14, 0.14, 0xf2e34a, 'sphere');
        break;
      case 'camera':
        p(0, 0.3, 0, 0.05, 0.6, 0.05, 0xd9deea, 'cylinder');
        p(0, 0.63, 0.06, 0.18, 0.13, 0.3, 0x22252c);
        p(0, 0.63, 0.22, 0.09, 0.09, 0.04, palette.cyan);
        p(0.32, 0.08, -0.1, 0.3, 0.16, 0.34, team.color, 'sphere');
        break;
      case 'docs':
        for (let i = 0; i < 3; i++) p(0, 0.04 + i * 0.07, 0, 0.42 - i * 0.04, 0.06, 0.3, [0xe9e4d4, team.color, 0x66c5ce][i]);
        p(0, 0.55, 0, 0.2, 0.2, 0.2, 0xcfe8ff, 'sphere');
        this.bobber = this.bobber || [];
        this.bobber.push(parts[parts.length - 1]);
        break;
      case 'plant':
        p(-0.1, 0.13, 0, 0.5, 0.26, 0.34, 0x8c98aa);
        p(0.22, 0.32, -0.08, 0.1, 0.64, 0.1, 0xd9deea, 'cylinder');
        p(-0.3, 0.2, 0.2, 0.24, 0.24, 0.24, team.color, 'sphere');
        break;
      case 'calendar':
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) p(-0.2 + c * 0.2, 0.05 + (r + c) % 2 * 0.05, -0.2 + r * 0.2, 0.16, 0.08 + (r * 3 + c) % 3 * 0.05, 0.16, [team.color, 0xf4f6fb, palette.navy][(r + c) % 3]);
        break;
      case 'chart':
        for (let i = 0; i < 4; i++) { p(-0.27 + i * 0.18, 0.1, 0, 0.13, 0.2, 0.13, i === 3 ? team.color : 0xd9deea); this.bars.push({ q: parts[parts.length - 1].o, base: top, i }); }
        break;
      default:
        p(0, 0.2, 0, 0.3, 0.3, 0.3, team.color, 'sphere');
    }
    this.spinners.push({ cx, cz, parts, speed: 0.35 + rand(cx + cz) * 0.3 });
  }

  /* ---------- People ---------- */
  addPerson(cfg) {
    const i = this.people.length, id = `person-${i + 1}`;
    const o = { id, ...cfg, parts: {}, phase: i * 1.7, base: 0, offset: rand(i) * 40 };
    o.skin = SKINS[(i * 5 + 2) % SKINS.length];
    const shirt = cfg.team && i % 4 === 0 ? cfg.team.color : SHIRTS[(i * 7 + 3) % SHIRTS.length];
    const pant = PANTS[(i * 3 + 1) % PANTS.length], hair = HAIRS[i % HAIRS.length];
    o.longHair = i % 3 === 0;
    const colors = { legL: pant, legR: pant, shinL: pant, shinR: pant, shoeL: 0x15181f, shoeR: 0x15181f, torso: shirt, uarmL: shirt, uarmR: shirt, farmL: o.skin, farmR: o.skin, handL: o.skin, handR: o.skin, neck: o.skin, head: o.skin, hair, hairBack: hair, badge: cfg.team ? 0xffffff : 0xf2e34a };
    if (i % 2) { colors.farmL = shirt; colors.farmR = shirt; }
    for (const key of PART_KEYS) o.parts[key] = this.add({ shape: PART_SHAPE[key], x: 0, y: 0, z: 0, w: 0, h: 0, d: 0, color: colors[key], id });
    o.hit = { id, x: cfg.x, y: 0.8, z: cfg.z, w: 0.8, h: 1.6, d: 0.8 };
    this.pickables.push(o.hit);
    o.activity = 'typing';
    this.people.push(o);
    this.pose(o, 0);
    return o;
  }

  buildCrew() {
    const tracks = {};
    hackCrew.forEach((c, n) => {
      const cfg = { name: c.name, role: c.role, task: '', team: null, x: 0, z: 0, heading: 0, seated: false };
      if (c.where.startsWith('walk:')) {
        const key = c.where.slice(5), wp = WALKS[key] || WALKS.outer;
        tracks[key] ??= this.track(wp.points, wp.loop);
        const t = tracks[key];
        cfg.walk = { track: t, dist: (n * 13.7) % t.total, speed: 0.9 + rand(n + 5) * 0.4, offset: (rand(n) - 0.5) * 0.5 };
        cfg.task = 'Walking between the tables to help the teams';
      } else if (c.where.startsWith('whiteboard')) {
        Object.assign(cfg, { x: -ROOM.width / 2 + 0.85, z: c.where.endsWith('1') ? -6.3 : 3.6, heading: -Math.PI / 2, writing: true, task: 'Sketching ideas on the whiteboard' });
      } else {
        Object.assign(cfg, { x: 13, z: 10.35, heading: 0, task: 'Keeping the builders fuelled at the coffee station' });
      }
      const o = this.addPerson(cfg);
      if (o.walk) this.stepWalker(o, 0);
    });
  }

  track(points, loop) {
    const pts = loop ? [...points, points[0]] : points, lens = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); lens.push(l); total += l; }
    return { pts, lens, total, loop };
  }

  pointOn(t, dist) {
    let s = t.loop ? ((dist % t.total) + t.total) % t.total : dist % (2 * t.total), back = false;
    if (!t.loop && s > t.total) { s = 2 * t.total - s; back = true; }
    for (let i = 0; i < t.lens.length; i++) {
      if (s <= t.lens[i] || i === t.lens.length - 1) {
        const a = t.pts[i], b = t.pts[i + 1], k = t.lens[i] ? Math.min(1, s / t.lens[i]) : 0, dx = b[0] - a[0], dz = b[1] - a[1];
        return { x: a[0] + dx * k, z: a[1] + dz * k, heading: Math.atan2(back ? -dx : dx, back ? -dz : dz) };
      }
      s -= t.lens[i];
    }
  }

  stepWalker(o, dt) {
    const w = o.walk;
    if (!this.reduceMotion) w.dist += dt * w.speed;
    const p = this.pointOn(w.track, w.dist);
    o.heading = p.heading;
    o.x = p.x + Math.cos(p.heading) * w.offset;
    o.z = p.z - Math.sin(p.heading) * w.offset;
    if (!this.reduceMotion) o.phase += dt * w.speed * 5.2;
  }

  /* Seated builders switch between activities every few seconds. */
  activityAt(o, t) {
    if (this.reduceMotion) return 'typing';
    const slot = Math.floor((t + o.offset) / 6), r = rand(slot * 17.3 + o.offset);
    if (r < 0.5) return 'typing';
    if (r < 0.7) return 'discussing';
    if (r < 0.84) return 'pointing';
    if (r < 0.96) return 'thinking';
    return 'celebrating';
  }

  /* Local pose: [side, height, forward, width, height, depth] per body part. */
  pose(o, t) {
    const L = {}, k = t * 9 + o.phase;
    if (o.seated) {
      o.activity = this.activityAt(o, t);
      Object.assign(L, {
        legL: [-0.1, 0.54, 0.2, 0.16, 0.15, 0.46], legR: [0.1, 0.54, 0.2, 0.16, 0.15, 0.46],
        shinL: [-0.1, 0.27, 0.43, 0.14, 0.5, 0.15], shinR: [0.1, 0.27, 0.43, 0.14, 0.5, 0.15],
        shoeL: [-0.1, 0.04, 0.52, 0.15, 0.08, 0.26], shoeR: [0.1, 0.04, 0.52, 0.15, 0.08, 0.26],
        torso: [0, 0.92, -0.02, 0.44, 0.62, 0.26], badge: [0.1, 1.02, 0.12, 0.09, 0.12, 0.02],
        uarmL: [-0.28, 1.0, 0.02, 0.11, 0.34, 0.13], uarmR: [0.28, 1.0, 0.02, 0.11, 0.34, 0.13],
        neck: [0, 1.27, -0.02, 0.1, 0.1, 0.1], head: [0, 1.43, -0.01, 0.27, 0.31, 0.27],
        hair: [0, 1.52, -0.03, 0.29, 0.17, 0.3], hairBack: o.longHair ? [0, 1.38, -0.14, 0.27, 0.3, 0.08] : null
      });
      const typeL = [-0.24, 0.84, 0.24, 0.1, 0.1, 0.4], typeR = [0.24, 0.84, 0.24, 0.1, 0.1, 0.4];
      L.farmL = typeL; L.farmR = typeR;
      L.handL = [-0.2, 0.83 + Math.max(0, Math.sin(k)) * 0.035, 0.5, 0.11, 0.08, 0.13];
      L.handR = [0.2, 0.83 + Math.max(0, Math.sin(k + 2)) * 0.035, 0.5, 0.11, 0.08, 0.13];
      switch (o.activity) {
        case 'discussing':
          L.farmR = [0.3, 0.95, 0.24, 0.1, 0.1, 0.36];
          L.handR = [0.32 + Math.sin(t * 4 + o.phase) * 0.05, 0.98 + Math.sin(t * 6 + o.phase) * 0.06, 0.45, 0.11, 0.11, 0.11];
          L.head = [0.03, 1.43, 0.0, 0.27, 0.31, 0.27];
          break;
        case 'pointing':
          L.uarmR = [0.27, 1.05, 0.12, 0.11, 0.24, 0.2];
          L.farmR = [0.24, 1.04, 0.42, 0.1, 0.1, 0.46];
          L.handR = [0.22, 1.03, 0.69, 0.1, 0.1, 0.12];
          break;
        case 'thinking':
          L.farmR = [0.2, 1.06, 0.2, 0.1, 0.36, 0.1];
          L.handR = [0.12, 1.25, 0.17, 0.11, 0.11, 0.11];
          break;
        case 'celebrating': {
          const lift = Math.abs(Math.sin(t * 5 + o.phase)) * 0.06;
          L.uarmL = [-0.31, 1.33, 0, 0.11, 0.34, 0.13]; L.uarmR = [0.31, 1.33, 0, 0.11, 0.34, 0.13];
          L.farmL = [-0.32, 1.63 + lift, 0, 0.1, 0.3, 0.1]; L.farmR = [0.32, 1.63 + lift, 0, 0.1, 0.3, 0.1];
          L.handL = [-0.32, 1.82 + lift, 0, 0.12, 0.12, 0.12]; L.handR = [0.32, 1.82 + lift, 0, 0.12, 0.12, 0.12];
          break;
        }
        default: break;
      }
    } else {
      const walking = !!o.walk && !this.reduceMotion, sw = walking ? Math.sin(o.phase) : 0, bob = walking ? Math.abs(Math.cos(o.phase)) * 0.04 : 0;
      o.activity = o.walk ? 'walking' : o.writing ? 'writing' : 'standing';
      Object.assign(L, {
        legL: [-0.1, 0.45 + bob, sw * 0.15, 0.16, 0.84, 0.19], legR: [0.1, 0.45 + bob, -sw * 0.15, 0.16, 0.84, 0.19],
        shinL: null, shinR: null,
        shoeL: [-0.1, 0.04, sw * 0.18 + 0.04, 0.16, 0.08, 0.28], shoeR: [0.1, 0.04, -sw * 0.18 + 0.04, 0.16, 0.08, 0.28],
        torso: [0, 1.18 + bob, 0, 0.44, 0.62, 0.26], badge: [0.1, 1.28 + bob, 0.14, 0.09, 0.12, 0.02],
        uarmL: [-0.29, 1.27 + bob, -sw * 0.1, 0.11, 0.34, 0.13], uarmR: [0.29, 1.27 + bob, sw * 0.1, 0.11, 0.34, 0.13],
        farmL: [-0.29, 0.98 + bob, -sw * 0.16, 0.1, 0.3, 0.11], farmR: [0.29, 0.98 + bob, sw * 0.16, 0.1, 0.3, 0.11],
        handL: [-0.29, 0.8 + bob, -sw * 0.2, 0.11, 0.11, 0.11], handR: [0.29, 0.8 + bob, sw * 0.2, 0.11, 0.11, 0.11],
        neck: [0, 1.53 + bob, 0, 0.1, 0.1, 0.1], head: [0, 1.7 + bob, 0, 0.27, 0.31, 0.27],
        hair: [0, 1.79 + bob, -0.02, 0.29, 0.17, 0.3], hairBack: o.longHair ? [0, 1.65 + bob, -0.13, 0.27, 0.3, 0.08] : null
      });
      if (o.writing) {
        const wx = this.reduceMotion ? 0 : Math.sin(t * 2.2 + o.phase) * 0.18, wy = this.reduceMotion ? 0 : Math.sin(t * 7 + o.phase) * 0.04;
        L.uarmR = [0.28, 1.42, 0.16, 0.11, 0.11, 0.34];
        L.farmR = [0.28 + wx * 0.5, 1.6, 0.34, 0.1, 0.34, 0.1];
        L.handR = [0.28 + wx, 1.8 + wy, 0.36, 0.11, 0.11, 0.11];
      }
    }
    const c = Math.cos(o.heading), s = Math.sin(o.heading);
    for (const key of PART_KEYS) {
      const q = o.parts[key], l = L[key];
      if (!l) { q.w = q.h = q.d = 0; continue; }
      const [sx, y, f, w, h, d] = l;
      q.x = o.x + f * s + sx * c; q.z = o.z + f * c - sx * s; q.y = o.base + y; q.ry = o.heading;
      q.w = w; q.h = h; q.d = d;
    }
    o.hit.x = o.x; o.hit.z = o.z; o.hit.y = o.seated ? 0.8 : 0.95; o.hit.h = o.seated ? 1.6 : 1.9;
  }

  update(dt, t) {
    for (const o of this.people) { if (o.walk) this.stepWalker(o, dt); this.pose(o, t); }
    if (this.reduceMotion) return;
    for (const sp of this.spinners) {
      const a = t * sp.speed, c = Math.cos(a), s = Math.sin(a);
      for (const p of sp.parts) { p.o.x = sp.cx + p.ox * c + p.oz * s; p.o.z = sp.cz - p.ox * s + p.oz * c; p.o.ry = a; }
    }
    for (const b of this.bars) { const h = 0.12 + (b.i + 1) * 0.07 + Math.max(0, Math.sin(t * 1.3 + b.i)) * 0.12; b.q.h = h; b.q.y = b.base + h / 2; }
    for (const b of this.bobber || []) b.o.y = TABLE.top + 0.62 + Math.sin(t * 2) * 0.06;
  }

  /* ---------- UI ---------- */
  populate() {
    const g0 = document.createElement('optgroup'); g0.label = 'Teams';
    for (const t of hackTeams) g0.append(new Option(`${t.name} - ${t.project}`, `team-${t.id}`));
    this.select.append(g0);
    for (const t of hackTeams) {
      const g = document.createElement('optgroup'); g.label = t.name;
      for (const o of this.people.filter((p) => p.team === t)) g.append(new Option(`${o.name} (${o.role})`, o.id));
      this.select.append(g);
    }
    const gj = document.createElement('optgroup'); gj.label = 'Judges';
    for (const o of this.people.filter((p) => p.judge)) gj.append(new Option(`${o.name} (${o.role})`, o.id));
    this.select.append(gj);
    const g1 = document.createElement('optgroup'); g1.label = 'Mentors & crew';
    for (const o of this.people.filter((p) => !p.team && !p.judge)) g1.append(new Option(`${o.name} (${o.role})`, o.id));
    this.select.append(g1);
  }

  events() {
    this.select.addEventListener('change', () => this.select.value && this.focus(this.select.value));
    this.shadowRoot.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => this.preset(b.dataset.preset)));
    this.details.addEventListener('click', (e) => { const b = e.target.closest('[data-person]'); if (b) this.focus(b.dataset.person); });
    this.canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.camera.distance = clamp(this.camera.distance * Math.exp(e.deltaY * 0.001), 4, 80); }, { passive: false });
    this.canvas.addEventListener('pointerdown', (e) => { this.canvas.setPointerCapture(e.pointerId); this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.dragged = false; });
    this.canvas.addEventListener('pointermove', (e) => this.pointerMove(e));
    this.canvas.addEventListener('pointerup', (e) => this.pointerUp(e));
    this.canvas.addEventListener('pointercancel', (e) => this.activePointers.delete(e.pointerId));
  }

  pointerMove(e) {
    const old = this.activePointers.get(e.pointerId);
    if (!old) { this.hovered = this.pick(e.clientX, e.clientY); this.canvas.style.cursor = this.hovered ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - old.x, dy = e.clientY - old.y;
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (Math.abs(dx) + Math.abs(dy) > 3) this.dragged = true;
    if (this.activePointers.size === 1) {
      if (e.shiftKey) { this.follow = null; const s = this.camera.distance * 0.0018, c = Math.cos(this.camera.yaw), n = Math.sin(this.camera.yaw); this.camera.target[0] -= (dx * c + dy * n) * s; this.camera.target[2] -= (dy * c - dx * n) * s; }
      else { this.camera.yaw -= dx * 0.006; this.camera.pitch = clamp(this.camera.pitch - dy * 0.005, 0.12, 1.45); }
    } else if (this.activePointers.size === 2) {
      const p = [...this.activePointers.values()], dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      if (this.lastPinch) this.camera.distance = clamp(this.camera.distance * (this.lastPinch / dist), 4, 80);
      this.lastPinch = dist;
    }
  }

  pointerUp(e) {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) this.lastPinch = 0;
    if (!this.dragged) { const id = this.pick(e.clientX, e.clientY); if (id) this.focus(id); }
  }

  cameraEye() { const c = this.camera, p = Math.cos(c.pitch); return [c.target[0] + c.distance * p * Math.sin(c.yaw), c.target[1] + c.distance * Math.sin(c.pitch), c.target[2] + c.distance * p * Math.cos(c.yaw)]; }
  matrices() { const aspect = this.renderer.resize(), eye = this.cameraEye(), view = lookAt(eye, this.camera.target), projection = perspective(Math.PI / 4.2, aspect, 0.1, 400); return { view, projection, vp: mul(projection, view) }; }
  project(pos, vp) {
    const q = transform(vp, [...pos, 1]); if (q[3] <= 0) return null;
    const x = q[0] / q[3], y = q[1] / q[3], z = q[2] / q[3];
    return { x: (x * 0.5 + 0.5) * this.canvas.clientWidth, y: (1 - (y * 0.5 + 0.5)) * this.canvas.clientHeight, visible: z > -1 && z < 1 && Math.abs(x) < 1.2 && Math.abs(y) < 1.2 };
  }

  pick(clientX, clientY) {
    if (!this.vp) return null;
    const rect = this.canvas.getBoundingClientRect(), mx = clientX - rect.left, my = clientY - rect.top, hits = [];
    for (const o of this.pickables) {
      const pts = [];
      for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) pts.push(this.project([o.x + sx * o.w, o.y + sy * o.h, o.z + sz * o.d], this.vp));
      const vis = pts.filter(Boolean); if (!vis.length) continue;
      const xs = vis.map((p) => p.x), ys = vis.map((p) => p.y), minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      if (mx >= minX && mx <= maxX && my >= minY && my <= maxY) hits.push({ id: o.id, area: (maxX - minX) * (maxY - minY) });
    }
    hits.sort((a, b) => a.area - b.area);
    return hits[0]?.id || null;
  }

  tweenTo(target, distance) {
    this.tween = { from: { target: [...this.camera.target], distance: this.camera.distance }, to: { target, distance }, start: performance.now(), duration: this.reduceMotion ? 0 : 800 };
  }

  focus(id) {
    this.selected = id; this.select.value = id;
    if (id.startsWith('team-')) {
      const team = hackTeams.find((t) => `team-${t.id}` === id); if (!team) return false;
      this.follow = null;
      this.tweenTo([team.center[0], 0.8, team.center[1]], 11);
      const members = this.people.filter((p) => p.team === team);
      this.details.innerHTML = `<span class="detail-tag">${esc(team.name)}</span><h2 class="detail-title">${esc(team.project)}</h2><p class="detail-copy">${esc(team.description)}</p><ul class="members">${members.map((m) => `<li><button data-person="${m.id}">${esc(m.name)}</button></li>`).join('')}</ul>`;
      this.dispatchEvent(new CustomEvent('teamselect', { detail: { id: team.id, name: team.name, project: team.project }, bubbles: true, composed: true }));
      return true;
    }
    if (id === 'judges' || id === 'prizes') {
      this.follow = null;
      const j = id === 'judges';
      this.tweenTo(j ? [-2.5, 0.8, 11] : [-11.5, 0.8, 11.2], 8);
      this.details.innerHTML = j
        ? `<span class="detail-tag">Judging</span><h2 class="detail-title">Judges' table</h2><p class="detail-copy">${hackJudges.length} judges score each solution on its idea, impact and demo.</p><ul class="members">${this.people.filter((p) => p.judge).map((m) => `<li><button data-person="${m.id}">${esc(m.name)}</button></li>`).join('')}</ul>`
        : `<span class="detail-tag">Awards</span><h2 class="detail-title">Prize table</h2><p class="detail-copy">Trophies, medals and prizes for the winning hackathon teams.</p>`;
      return true;
    }
    const o = this.people.find((p) => p.id === id); if (!o) return false;
    this.follow = o;
    this.tweenTo([o.x, 1, o.z], 6.5);
    this.renderPersonDetails(o);
    this.dispatchEvent(new CustomEvent('personselect', { detail: { id: o.id, name: o.name, role: o.role, team: o.team?.name ?? null }, bubbles: true, composed: true }));
    return true;
  }

  renderPersonDetails(o) {
    const doing = o.seated ? (o.judge ? JUDGE_ACTIVITIES : ACTIVITIES)[o.activity] : o.task;
    const team = o.team ? `${o.team.name} · ${o.team.project}` : o.judge ? "Judges' table" : 'Hackathon crew';
    this.details.innerHTML = `<span class="detail-tag">${esc(o.role)}</span><h2 class="detail-title">${esc(o.name)}</h2><p class="detail-copy"><strong>${esc(team)}</strong><br>${o.seated ? `${esc(o.task)}.<br>Right now: ${esc(doing)}.` : `${esc(doing)}.`}</p>`;
    this.shownActivity = o.activity;
  }

  preset(name) {
    this.follow = null; this.selected = null; this.select.value = '';
    const P = { overview: [0.62, 0.78, 46, [0, 0, 1]], top: [0, 1.42, 44, [0, 0, 0.5]], screen: [0, 0.32, 24, [0, 1.6, -6]] }[name];
    if (!P) return;
    this.camera.yaw = P[0]; this.camera.pitch = P[1];
    this.tweenTo(P[3], P[2]);
    this.details.innerHTML = `<span class="detail-tag">Camera view</span><h2 class="detail-title">${{ overview: 'Overview', top: 'Top view', screen: 'Main screen' }[name]}</h2><p class="detail-copy">Click a table to see what the team is building, or click a person to see their name and role.</p>`;
  }

  resetView() { this.preset('overview'); }

  updateTween(now) {
    if (!this.tween) return;
    const t = this.tween.duration ? clamp((now - this.tween.start) / this.tween.duration, 0, 1) : 1, e = 1 - (1 - t) ** 3;
    for (let i = 0; i < 3; i++) this.camera.target[i] = this.tween.from.target[i] + (this.tween.to.target[i] - this.tween.from.target[i]) * e;
    this.camera.distance = this.tween.from.distance + (this.tween.to.distance - this.tween.from.distance) * e;
    if (t === 1) this.tween = null;
  }

  updateLabels(vp) {
    for (const l of this.labels) {
      const p = this.project(l.pos, vp), show = !!p?.visible;
      l.el.classList.toggle('hidden', !show);
      if (show) { l.el.style.left = `${p.x}px`; l.el.style.top = `${p.y}px`; l.el.style.transform = `translate(-50%,-50%) scale(${clamp(38 / this.camera.distance, 0.7, 1.15)})`; }
    }
    if (!this.tag) { this.tag = document.createElement('div'); this.tag.className = 'map-label person hidden'; this.labelLayer.append(this.tag); }
    const id = (this.hovered?.startsWith('person-') && this.hovered) || (this.selected?.startsWith('person-') && this.selected);
    const o = id && this.people.find((p) => p.id === id), p = o && this.project([o.x, o.seated ? 1.85 : 2.15, o.z], vp);
    if (!p?.visible) { this.tag.classList.add('hidden'); return; }
    if (this.tag.dataset.id !== id) { this.tag.dataset.id = id; this.tag.textContent = o.name; const s = document.createElement('small'); s.textContent = o.team ? `${o.role} · ${o.team.name}` : o.role; this.tag.append(s); }
    this.tag.classList.remove('hidden');
    this.tag.style.left = `${p.x}px`; this.tag.style.top = `${p.y}px`; this.tag.style.transform = 'translate(-50%,-100%)';
  }

  loop(now = performance.now()) {
    if (!this.running || !this.renderer) return;
    this.raf = requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.1, Math.max(0, (now - (this.lastFrame ?? now)) / 1000)); this.lastFrame = now;
    this.update(dt, now / 1000);
    this.updateTween(now);
    if (this.follow) {
      const goal = [this.follow.x, 1, this.follow.z];
      if (this.tween) this.tween.to.target = goal; else for (let i = 0; i < 3; i++) this.camera.target[i] += (goal[i] - this.camera.target[i]) * Math.min(1, dt * 4);
      if (this.follow.seated && this.follow.activity !== this.shownActivity && this.selected === this.follow.id) this.renderPersonDetails(this.follow);
    }
    const { view, projection, vp } = this.matrices(); this.vp = vp;
    this.renderer.render(this.objects, projection, view, this.selected, this.hovered);
    this.updateLabels(vp);
  }
}

if (!customElements.get('hackathon-room')) customElements.define('hackathon-room', HackathonRoom);
export { HackathonRoom };
