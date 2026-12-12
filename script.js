/*
  Flappy Worlds Upgraded — v2.0
  NEW FEATURES:
    • Hollow Knight-inspired welcome screen with animated canvas background
    • Leaderboard (localStorage, best score per player)
    • Spooky map theme (HK-inspired dark cavern)
    • Desert: pyramids, moving sand, scorpion food
    • Galaxy: varied planets, star food
    • Volcano: animated volcanoes, salt food
    • Spooky: mask shard food
    • Speed increases by 0.02% per point (smooth)
    • Food collectibles (every 2 pts) that destroy nearest pipe with pixel disintegration
    • Shield power-up (every 5 pts, 50% chance, 5s protection)
    • Audio placeholders for pipe-crush and shield-pickup
*/

// ─── Canvas & DOM ─────────────────────────────────────────────────────────────
const canvas  = document.getElementById("gameCanvas");
const ctx     = canvas.getContext("2d");
const app     = document.querySelector(".app");
const $       = (id) => document.getElementById(id);

// Welcome canvas (NEW)
const welcomeCanvas = $("welcomeCanvas");
const wctx = welcomeCanvas ? welcomeCanvas.getContext("2d") : null;

const screens = {
  welcome: $("welcomeScreen"),
  menu:    $("menuScreen"),
  game:    $("gameScreen"),
  over:    $("gameOverScreen"),
  leaderboard: $("leaderboardScreen"),
};

const ui = {
  mapGrid:            $("mapGrid"),
  birdGrid:           $("birdGrid"),
  startBtn:           $("startBtn"),
  restartBtn:         $("restartBtn"),
  backMenuBtn:        $("backMenuBtn"),
  pauseBtn:           $("pauseBtn"),
  resumeBtn:          $("resumeBtn"),
  pauseMenuBtn:       $("pauseMenuBtn"),
  pauseOverlay:       $("pauseOverlay"),
  scoreText:          $("scoreText"),
  bestScoreText:      $("bestScoreText"),
  menuBestScore:      $("menuBestScore"),
  finalScore:         $("finalScore"),
  finalBest:          $("finalBest"),
  soundToggleMenu:    $("soundToggleMenu"),
  soundToggleGame:    $("soundToggleGame"),
  // NEW
  playerNameInput:    $("playerNameInput"),
  playerNameDisplay:  $("playerNameDisplay"),
  welcomePlayBtn:     $("welcomePlayBtn"),
  welcomeLeaderboardBtn: $("welcomeLeaderboardBtn"),
  leaderboardCloseBtn:$("leaderboardCloseBtn"),
  leaderboardList:    $("leaderboardList"),
  trophyBtn:          $("trophyBtn"),
  shieldHud:          $("shieldHud"),
  shieldTimerText:    $("shieldTimerText"),
};

// ─── Map Definitions ──────────────────────────────────────────────────────────
const MAPS = {
  normal: {
    id: "normal",
    title: "Normal World",
    sub: "Sun glow, hills, soft clouds.",
    sky: ["#78c7f7", "#eaf8ff"],
    haze: "rgba(255,255,255,0.24)",
    ground: "#263f2c",
    groundTop: "#73ad64",
    layerA: "#95cc7c",
    layerB: "#5a9d58",
    layerC: "#3f7545",
    obstacle: "#d5dce5",
    obstacle2: "#9aa7b5",
    obstacleEdge: "#687487",
    glow: "rgba(255,255,255,0.22)",
    particle: "#effbff",
    trailBoost: "#b9f3ff",
    music: "normal",
    preview: "normal",
    foodColor: "#a3e635",   // default food colour
    foodLabel: "leaf",
  },
  desert: {
    id: "desert",
    title: "Desert World",
    sub: "Dunes, pyramids, warm adventure.",
    sky: ["#c86b31", "#ffdca2"],
    haze: "rgba(255,210,135,0.26)",
    ground: "#6e4527",
    groundTop: "#c4863d",
    layerA: "#daa253",
    layerB: "#b87535",
    layerC: "#85522f",
    obstacle: "#c8975b",
    obstacle2: "#8a613a",
    obstacleEdge: "#624630",
    glow: "rgba(255,213,144,0.28)",
    particle: "#ffd18a",
    trailBoost: "#ffd391",
    music: "desert",
    preview: "desert",
    foodColor: "#c0392b",
    foodLabel: "scorpion",
  },
  galaxy: {
    id: "galaxy",
    title: "Galaxy Dark",
    sub: "Synthwave space and neon gates.",
    sky: ["#020617", "#251052"],
    haze: "rgba(129,140,248,0.16)",
    ground: "#07081c",
    groundTop: "#3e276b",
    layerA: "#211a51",
    layerB: "#121734",
    layerC: "#0a0e22",
    obstacle: "#8e6dff",
    obstacle2: "#21d7ff",
    obstacleEdge: "#d8b4fe",
    glow: "rgba(80,220,255,0.62)",
    particle: "#9df7ff",
    trailBoost: "#74f7ff",
    music: "galaxy",
    preview: "galaxy",
    foodColor: "#fbbf24",
    foodLabel: "star",
  },
  volcano: {
    id: "volcano",
    title: "Volcano Dark",
    sub: "Lava edges, embers, cinematic danger.",
    sky: ["#07080e", "#35100c"],
    haze: "rgba(255,92,31,0.18)",
    ground: "#070607",
    groundTop: "#8b1d13",
    layerA: "#2b1211",
    layerB: "#17090a",
    layerC: "#090507",
    obstacle: "#2d2727",
    obstacle2: "#171313",
    obstacleEdge: "#ff6a21",
    glow: "rgba(255,99,38,0.52)",
    particle: "#ff8a3d",
    trailBoost: "#ff6a21",
    music: "volcano",
    preview: "volcano",
    foodColor: "#f1f5f9",
    foodLabel: "salt",
  },
  // NEW – Hollow Knight-inspired spooky map
  spooky: {
    id: "spooky",
    title: "Spooky Hollow",
    sub: "Dark cavern, glowing wisps, forgotten souls.",
    sky: ["#050810", "#0d1528"],
    haze: "rgba(100,140,200,0.14)",
    ground: "#05070f",
    groundTop: "#12203a",
    layerA: "#0c1630",
    layerB: "#080e1e",
    layerC: "#050810",
    obstacle: "#1a2540",
    obstacle2: "#0d1528",
    obstacleEdge: "#4a7aff",
    glow: "rgba(60,120,255,0.55)",
    particle: "#90b8ff",
    trailBoost: "#6090ff",
    music: "spooky",
    preview: "spooky",
    foodColor: "#e2e8f0",
    foodLabel: "mask shard",
  },
};

const BIRDS = {
  sparrow: {
    id: "sparrow",
    title: "Sparrow",
    sub: "Golden-brown agile trail.",
    body: "#9a672b", body2: "#e8c58b", wing: "#5c3b20",
    accent: "#f5d28b", beak: "#d89431", comb: null, trail: "#d9a64f",
  },
  duck: {
    id: "duck",
    title: "Duck",
    sub: "Warm yellow-orange trail.",
    body: "#d7b42f", body2: "#fff08a", wing: "#a97e20",
    accent: "#fff5ad", beak: "#ef7d2d", comb: null, trail: "#ffc542",
  },
  chicken: {
    id: "chicken",
    title: "Chicken",
    sub: "White-red feather trail.",
    body: "#f4f7fa", body2: "#cfd8e3", wing: "#dbe2eb",
    accent: "#ffffff", beak: "#ef8a32", comb: "#d13d35", trail: "#f4f7fa",
  },
};

const CONFIG = {
  width:          canvas.width,
  height:         canvas.height,
  groundHeight:   92,
  gravity:        0.42,
  flap:          -7.72,
  obstacleWidth:  82,
  baseGap:        190,
  minGap:         126,
  spawnDistance:  245,
  baseSpeed:      2.75,
};

// ─── State ────────────────────────────────────────────────────────────────────
let selectedMap  = "galaxy";
let selectedBird = "sparrow";
let state        = "welcome";   // welcome | menu | playing | paused | gameOver
let rafId        = 0;
let frame        = 0;
let score        = 0;
let playerName   = "";
let bestScore    = Number(localStorage.getItem("flappyWorldsUpgradedBest") || 0);
let muted        = localStorage.getItem("flappyWorldsUpgradedMuted") === "true";

// World elements
let player, obstacles, particles, ambience, layers, floatingRuins;

// NEW: collectibles
let foodItems    = [];   // active food pickups
let shieldItem   = null; // active shield pickup

// NEW: shield state
let shieldActive = false;
let shieldTimer  = 0;    // countdown in frames (60fps → 300 = 5s)

// NEW: pixel disintegration effects
let crushEffects = []; // [{pixels:[{x,y,vx,vy,r,color,life}], done:bool}]

// Welcome screen animation
let welcomeFrame = 0;
let welcomeRafId = 0;
let wisps = [];

// ─── Leaderboard helpers ──────────────────────────────────────────────────────
function getLeaderboard() {
  try {
    return JSON.parse(localStorage.getItem("flappyWorldsLeaderboard") || "[]");
  } catch { return []; }
}

function saveToLeaderboard(name, sc) {
  if (!name) return;
  const lb = getLeaderboard();
  const existing = lb.find(e => e.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    if (sc > existing.score) existing.score = sc;
  } else {
    lb.push({ name, score: sc });
  }
  lb.sort((a,b) => b.score - a.score);
  localStorage.setItem("flappyWorldsLeaderboard", JSON.stringify(lb.slice(0, 20)));
}

function renderLeaderboard() {
  const lb = getLeaderboard();
  ui.leaderboardList.innerHTML = "";
  if (!lb.length) {
    ui.leaderboardList.innerHTML = '<p class="lb-empty">No scores yet. Be the first!</p>';
    return;
  }
  lb.slice(0, 10).forEach((entry, i) => {
    const row = document.createElement("div");
    row.className = `lb-row rank-${i + 1}`;
    row.style.animationDelay = `${i * 0.05}s`;
    row.innerHTML = `
      <span class="lb-rank">${i === 0 ? "👑" : i + 1}</span>
      <span class="lb-name">${escapeHTML(entry.name)}</span>
      <span class="lb-score">${entry.score}</span>
    `;
    ui.leaderboardList.appendChild(row);
  });
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

// ─── Welcome Screen ───────────────────────────────────────────────────────────
function initWisps() {
  wisps = Array.from({ length: 28 }, (_, i) => ({
    x: Math.random() * 560,
    y: Math.random() * 860,
    r: 2 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.25 - Math.random() * 0.45,
    a: 0.2 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    hue: 200 + Math.random() * 40,
  }));
}

function drawWelcomeCanvas() {
  if (!wctx) return;
  const W = welcomeCanvas.width;
  const H = welcomeCanvas.height;

  // Deep cave background
  const bg = wctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#030509");
  bg.addColorStop(0.5, "#07101e");
  bg.addColorStop(1, "#030509");
  wctx.fillStyle = bg;
  wctx.fillRect(0, 0, W, H);

  // Atmospheric far-back glow (blue, like a cave exit)
  const glow = wctx.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.4, W * 0.55);
  glow.addColorStop(0, "rgba(60,100,200,0.22)");
  glow.addColorStop(0.5, "rgba(30,60,140,0.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  wctx.fillStyle = glow;
  wctx.fillRect(0, 0, W, H);

  // Distant cave stalactites (very faint)
  wctx.fillStyle = "rgba(15,25,50,0.85)";
  for (let i = 0; i < 12; i++) {
    const sx = (i * 58 + 22) % W;
    const sh = 60 + Math.sin(i * 1.7) * 35;
    wctx.beginPath();
    wctx.moveTo(sx - 12, 0);
    wctx.lineTo(sx + 12, 0);
    wctx.lineTo(sx, sh);
    wctx.fill();
  }

  // Ground silhouettes (dark hills)
  wctx.fillStyle = "rgba(8,12,25,0.9)";
  wctx.beginPath();
  wctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 30) {
    const y = H * 0.72 + Math.sin((x + welcomeFrame * 0.25) / 90) * 28
                       + Math.sin((x + welcomeFrame * 0.15) / 170) * 18;
    if (x === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  wctx.lineTo(W, H);
  wctx.lineTo(0, H);
  wctx.fill();

  // Mid-ground darker layer
  wctx.fillStyle = "rgba(4,6,14,0.95)";
  wctx.beginPath();
  for (let x = 0; x <= W; x += 25) {
    const y = H * 0.82 + Math.sin((x - welcomeFrame * 0.18) / 80) * 20
                       + Math.cos((x) / 130) * 14;
    if (x === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  wctx.lineTo(W, H);
  wctx.lineTo(0, H);
  wctx.fill();

  // Foreground dark rocks/boulders
  wctx.fillStyle = "rgba(3,4,10,1)";
  wctx.beginPath();
  for (let x = 0; x <= W; x += 20) {
    const y = H * 0.9 + Math.sin((x + welcomeFrame * 0.08) / 60) * 12
                      + Math.sin(x / 95) * 10;
    if (x === 0) wctx.moveTo(x, y);
    else wctx.lineTo(x, y);
  }
  wctx.lineTo(W, H);
  wctx.lineTo(0, H);
  wctx.fill();

  // Wisps / floating spirits
  wisps.forEach(w => {
    w.x += w.vx + Math.sin(welcomeFrame * 0.02 + w.phase) * 0.4;
    w.y += w.vy;
    if (w.y < -20) { w.y = H + 20; w.x = Math.random() * W; }
    if (w.x < -20) w.x = W + 20;
    if (w.x > W + 20) w.x = -20;

    const alpha = w.a * (0.5 + Math.sin(welcomeFrame * 0.04 + w.phase) * 0.35);
    const gr = wctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r * 3.5);
    gr.addColorStop(0, `hsla(${w.hue}, 85%, 72%, ${alpha})`);
    gr.addColorStop(0.4, `hsla(${w.hue}, 75%, 55%, ${alpha * 0.45})`);
    gr.addColorStop(1, `hsla(${w.hue}, 70%, 40%, 0)`);
    wctx.fillStyle = gr;
    wctx.beginPath();
    wctx.arc(w.x, w.y, w.r * 3.5, 0, Math.PI * 2);
    wctx.fill();
  });

  // Top dark vignette
  const topVig = wctx.createLinearGradient(0, 0, 0, 140);
  topVig.addColorStop(0, "rgba(0,0,0,0.9)");
  topVig.addColorStop(1, "rgba(0,0,0,0)");
  wctx.fillStyle = topVig;
  wctx.fillRect(0, 0, W, 140);

  // Bottom dark vignette
  const botVig = wctx.createLinearGradient(0, H - 100, 0, H);
  botVig.addColorStop(0, "rgba(0,0,0,0)");
  botVig.addColorStop(1, "rgba(0,0,0,0.85)");
  wctx.fillStyle = botVig;
  wctx.fillRect(0, H - 100, W, 100);

  welcomeFrame++;
}

function welcomeLoop() {
  drawWelcomeCanvas();
  welcomeRafId = requestAnimationFrame(welcomeLoop);
}

function startWelcomeScreen() {
  if (!welcomeCanvas) return;
  const rect = app.getBoundingClientRect();
  welcomeCanvas.width  = rect.width  || 480;
  welcomeCanvas.height = rect.height || 720;
  initWisps();
  welcomeLoop();
}

function stopWelcomeScreen() {
  cancelAnimationFrame(welcomeRafId);
}

// ─── Audio Engine ─────────────────────────────────────────────────────────────
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.musicTimers = [];
    this.musicOscs = [];
    this.currentMusic = null;
    this.volume = 0.48;
  }

  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = muted ? 0 : this.volume;
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.58;
    this.musicGain.connect(this.master);
    this.master.connect(this.ctx.destination);
  }

  setMuted(value) {
    muted = value;
    localStorage.setItem("flappyWorldsUpgradedMuted", String(muted));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.035);
    }
    updateSoundButtons();
  }

  envelopeGain(gainNode, start, peak, end, dur) {
    gainNode.gain.cancelScheduledValues(start);
    gainNode.gain.setValueAtTime(0.0001, start);
    gainNode.gain.exponentialRampToValueAtTime(peak, start + dur * 0.16);
    gainNode.gain.exponentialRampToValueAtTime(end, start + dur);
  }

  tone({ freq = 440, endFreq = freq, type = "sine", dur = 0.15, gain = 0.04, destination = null, delay = 0, filter = null }) {
    this.ensure();
    if (!this.ctx || muted) return null;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), now + dur);
    this.envelopeGain(amp, now, gain, 0.0001, dur);
    if (filter) {
      const f = this.ctx.createBiquadFilter();
      f.type = filter.type || "lowpass";
      f.frequency.value = filter.frequency || 1200;
      f.Q.value = filter.q || 0.7;
      osc.connect(f);
      f.connect(amp);
    } else {
      osc.connect(amp);
    }
    amp.connect(destination || this.master);
    osc.start(now);
    osc.stop(now + dur + 0.03);
    return { osc, amp };
  }

  noise({ dur = 0.16, gain = 0.03, filterFreq = 900, type = "lowpass", delay = 0, destination = null }) {
    this.ensure();
    if (!this.ctx || muted) return;
    const now = this.ctx.currentTime + delay;
    const buffer = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const falloff = 1 - i / data.length;
      data[i] = (Math.random() * 2 - 1) * falloff;
    }
    const src    = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const amp    = this.ctx.createGain();
    filter.type = type;
    filter.frequency.value = filterFreq;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.buffer = buffer;
    src.connect(filter);
    filter.connect(amp);
    amp.connect(destination || this.master);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  click() {
    this.tone({ freq: 520, endFreq: 720, type: "triangle", dur: 0.055, gain: 0.03 });
    this.tone({ freq: 1200, endFreq: 900, type: "sine", dur: 0.04, gain: 0.014, delay: 0.025 });
  }

  flap() {
    this.noise({ dur: 0.055, gain: 0.025, filterFreq: 1700, type: "highpass" });
    this.tone({ freq: 320, endFreq: 620, type: "triangle", dur: 0.095, gain: 0.052 });
    this.tone({ freq: 780, endFreq: 1100, type: "sine", dur: 0.045, gain: 0.018, delay: 0.018 });
  }

  scoreSound() {
    this.tone({ freq: 659, endFreq: 690, type: "sine", dur: 0.11, gain: 0.04 });
    this.tone({ freq: 987, endFreq: 1046, type: "triangle", dur: 0.13, gain: 0.042, delay: 0.07 });
    this.tone({ freq: 1318, endFreq: 1568, type: "sine", dur: 0.1, gain: 0.025, delay: 0.145 });
  }

  crash() {
    this.noise({ dur: 0.28, gain: 0.07, filterFreq: 750, type: "lowpass" });
    this.tone({ freq: 180, endFreq: 48, type: "sawtooth", dur: 0.36, gain: 0.075 });
    this.tone({ freq: 70, endFreq: 40, type: "sine", dur: 0.44, gain: 0.055, delay: 0.03 });
  }

  pause() {
    this.tone({ freq: 420, endFreq: 220, type: "sine", dur: 0.12, gain: 0.035 });
  }

  // NEW: Pipe crush/disintegration sound (synthesized - replace with audio file later)
  // To use a real file: create an <audio id="sfxCrush"> element with src="crush.mp3"
  // and call document.getElementById("sfxCrush").play() here.
  pipeCrush() {
    this.noise({ dur: 0.18, gain: 0.055, filterFreq: 400, type: "lowpass" });
    this.tone({ freq: 240, endFreq: 60, type: "sawtooth", dur: 0.22, gain: 0.06 });
    this.tone({ freq: 120, endFreq: 35, type: "triangle", dur: 0.28, gain: 0.04, delay: 0.04 });
    this.noise({ dur: 0.12, gain: 0.03, filterFreq: 900, type: "bandpass", delay: 0.06 });
    // PLACEHOLDER: swap above with: const sfx = new Audio("sounds/crush.mp3"); sfx.play();
  }

  // NEW: Shield pickup sound (synthesized - replace with audio file later)
  // To use a real file: create an <audio id="sfxShield"> element with src="shield.mp3"
  // and call document.getElementById("sfxShield").play() here.
  shieldPickup() {
    this.tone({ freq: 440, endFreq: 880, type: "sine", dur: 0.18, gain: 0.045 });
    this.tone({ freq: 660, endFreq: 1320, type: "triangle", dur: 0.22, gain: 0.035, delay: 0.08 });
    this.tone({ freq: 880, endFreq: 1760, type: "sine", dur: 0.16, gain: 0.025, delay: 0.16 });
    this.noise({ dur: 0.1, gain: 0.015, filterFreq: 2000, type: "highpass", delay: 0.12 });
    // PLACEHOLDER: swap above with: const sfx = new Audio("sounds/shield.mp3"); sfx.play();
  }

  stopMusic() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicTimers.forEach(clearTimeout);
    this.musicTimers = [];
    this.musicOscs.forEach(({ osc, gain }) => {
      try { gain.gain.setTargetAtTime(0, now, 0.08); osc.stop(now + 0.32); } catch {}
    });
    this.musicOscs = [];
    this.currentMusic = null;
  }

  drone(freq, type, gainValue, detune = 0, filterFreq = 900) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    filter.type = "lowpass";
    filter.frequency.value = filterFreq;
    amp.gain.value = 0;
    amp.gain.linearRampToValueAtTime(gainValue, now + 1.0);
    osc.connect(filter);
    filter.connect(amp);
    amp.connect(this.musicGain);
    osc.start(now);
    this.musicOscs.push({ osc, gain: amp });
  }

  schedulePattern({ notes, interval, type = "sine", gain = 0.02, dur = 0.16, random = false, destination = null, percussion = null }) {
    let step = 0;
    const play = () => {
      if (!this.ctx || this.currentMusic === null) return;
      if (percussion) {
        percussion(step);
      } else {
        const freq = random ? notes[Math.floor(Math.random() * notes.length)] : notes[step % notes.length];
        if (freq) this.tone({ freq, endFreq: freq * 1.01, type, dur, gain, destination: destination || this.musicGain });
      }
      step++;
      const timer = setTimeout(play, interval);
      this.musicTimers.push(timer);
    };
    const timer = setTimeout(play, 180);
    this.musicTimers.push(timer);
  }

  startMusic(kind) {
    this.ensure();
    if (!this.ctx || this.currentMusic === kind) return;
    this.stopMusic();
    this.currentMusic = kind;
    if (kind === "normal")  this.musicNormal();
    if (kind === "desert")  this.musicDesert();
    if (kind === "galaxy")  this.musicGalaxy();
    if (kind === "volcano") this.musicVolcano();
    if (kind === "spooky")  this.musicSpooky();
  }

  musicNormal() {
    this.drone(196, "sine", 0.017, 0, 1300);
    this.drone(392, "triangle", 0.01, 5, 1600);
    this.schedulePattern({ notes: [523, 659, 784, 659, 587, 659, 880, 784], interval: 360, type: "sine", gain: 0.022, dur: 0.18 });
    this.schedulePattern({ interval: 480, percussion: (step) => {
      if (step % 2 === 0) this.noise({ dur: 0.07, gain: 0.018, filterFreq: 430, type: "lowpass", destination: this.musicGain });
      else this.noise({ dur: 0.045, gain: 0.011, filterFreq: 2100, type: "highpass", destination: this.musicGain });
    }});
  }

  musicDesert() {
    this.drone(146.8, "triangle", 0.017, -3, 900);
    this.drone(220, "sine", 0.012, 6, 1200);
    this.schedulePattern({ notes: [293.6, 349.2, 392, 440, 392, 349.2, 329.6, 392], interval: 420, type: "triangle", gain: 0.026, dur: 0.2 });
    this.schedulePattern({ interval: 300, percussion: (step) => {
      if (step % 4 === 0) this.tone({ freq: 95, endFreq: 70, type: "sine", dur: 0.08, gain: 0.026, destination: this.musicGain });
      if (step % 4 === 2) this.noise({ dur: 0.055, gain: 0.014, filterFreq: 1500, type: "bandpass", destination: this.musicGain });
    }});
  }

  musicGalaxy() {
    this.drone(73.4, "sine", 0.024, 0, 800);
    this.drone(146.8, "sine", 0.013, -8, 1100);
    this.drone(293.6, "triangle", 0.007, 12, 1700);
    this.schedulePattern({ notes: [110, 0, 110, 146.8, 0, 130.8, 110, 196], interval: 240, type: "square", gain: 0.018, dur: 0.09 });
    this.schedulePattern({ notes: [659, 880, 987, 1174, 987, 880], interval: 620, type: "sine", gain: 0.018, dur: 0.32 });
  }

  musicVolcano() {
    this.drone(55, "sawtooth", 0.024, 0, 520);
    this.drone(82.4, "triangle", 0.014, -5, 700);
    this.schedulePattern({ interval: 360, percussion: (step) => {
      if (step % 2 === 0) this.tone({ freq: 72, endFreq: 46, type: "sine", dur: 0.12, gain: 0.036, destination: this.musicGain });
      if (step % 4 === 3) this.noise({ dur: 0.09, gain: 0.018, filterFreq: 520, type: "lowpass", destination: this.musicGain });
    }});
    this.schedulePattern({ notes: [110, 123.5, 98, 82.4], interval: 1100, type: "sawtooth", gain: 0.018, dur: 0.32 });
  }

  // NEW: Spooky/Hollow Knight-inspired ambient music
  musicSpooky() {
    // Low ambient drone
    this.drone(55, "sine", 0.018, 0, 600);
    this.drone(82.4, "sine", 0.012, -4, 500);
    // Ethereal high tones
    this.schedulePattern({
      notes: [220, 0, 185, 0, 246.9, 0, 220, 0, 164.8, 0, 0, 0],
      interval: 720, type: "sine", gain: 0.022, dur: 0.55,
    });
    // Ghostly deep bass pulses
    this.schedulePattern({ interval: 1400, percussion: (step) => {
      this.tone({ freq: 55, endFreq: 40, type: "sine", dur: 0.3, gain: 0.028, destination: this.musicGain });
      if (step % 3 === 0) this.noise({ dur: 0.12, gain: 0.012, filterFreq: 350, type: "lowpass", destination: this.musicGain });
    }});
  }
}

const audio = new AudioEngine();

// ─── Screen Helpers ───────────────────────────────────────────────────────────
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("screen-active"));
  screens[name].classList.add("screen-active");
}

function updateSoundButtons() {
  ui.soundToggleMenu.textContent = muted ? "Sound Off" : "Sound On";
  ui.soundToggleGame.textContent = muted ? "Muted" : "Sound";
}

// ─── Menu Card Builders ───────────────────────────────────────────────────────
function buildMenuCards() {
  ui.mapGrid.innerHTML = "";
  Object.entries(MAPS).forEach(([key, map]) => {
    const btn = document.createElement("button");
    btn.className = "select-card map-card";
    btn.innerHTML = `
      <div class="preview-strip">
        <canvas width="220" height="70" data-preview-map="${key}"></canvas>
      </div>
      <strong>${map.title}</strong>
      <span>${map.sub}</span>
    `;
    btn.addEventListener("click", () => {
      audio.ensure();
      audio.click();
      selectedMap = key;
      refreshSelection();
    });
    ui.mapGrid.appendChild(btn);
  });

  ui.birdGrid.innerHTML = "";
  Object.entries(BIRDS).forEach(([key, bird]) => {
    const btn = document.createElement("button");
    btn.className = "select-card bird-card";
    btn.innerHTML = `
      <div class="bird-preview">${birdSVG(bird)}</div>
      <strong>${bird.title}</strong>
      <span>${bird.sub}</span>
    `;
    btn.addEventListener("click", () => {
      audio.ensure();
      audio.click();
      selectedBird = key;
      refreshSelection();
    });
    ui.birdGrid.appendChild(btn);
  });

  drawPreviewCanvases();
  refreshSelection();
}

function birdSVG(b) {
  const comb = b.comb
    ? `<path d="M29 14 C27 5 36 5 34 14 C35 4 45 5 42 15 C47 7 54 12 48 19" fill="${b.comb}" stroke="#07111f" stroke-width="2"/>`
    : "";
  return `
    <svg viewBox="0 0 92 60" width="92" height="60" aria-hidden="true">
      <defs>
        <linearGradient id="bird-${b.id}" x1="0" x2="1">
          <stop offset="0" stop-color="${b.body2}"/>
          <stop offset="1" stop-color="${b.body}"/>
        </linearGradient>
        <filter id="shadow-${b.id}" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.35"/>
        </filter>
      </defs>
      <g filter="url(#shadow-${b.id})">
        ${comb}
        <ellipse cx="43" cy="31" rx="27" ry="19" fill="url(#bird-${b.id})" stroke="#07111f" stroke-width="3"/>
        <path d="M24 35 C31 22 48 25 51 35 C42 44 31 43 24 35Z" fill="${b.wing}" stroke="#07111f" stroke-width="2.5"/>
        <circle cx="57" cy="24" r="4.2" fill="#07111f"/>
        <circle cx="58.4" cy="22.5" r="1.25" fill="#fff"/>
        <path d="M66 29 L85 21 L85 37 Z" fill="${b.beak}" stroke="#07111f" stroke-width="2.5"/>
        <path d="M23 21 C35 10 53 12 63 25" fill="none" stroke="${b.accent}" stroke-width="2" opacity="0.58"/>
      </g>
    </svg>
  `;
}

function refreshSelection() {
  [...ui.mapGrid.children].forEach((el, i) => {
    el.classList.toggle("selected", Object.keys(MAPS)[i] === selectedMap);
  });
  [...ui.birdGrid.children].forEach((el, i) => {
    el.classList.toggle("selected", Object.keys(BIRDS)[i] === selectedBird);
  });
}

function drawPreviewCanvases() {
  document.querySelectorAll("[data-preview-map]").forEach((c) => {
    const pctx = c.getContext("2d");
    const map  = MAPS[c.dataset.previewMap];

    const g = pctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, map.sky[0]);
    g.addColorStop(1, map.sky[1]);
    pctx.fillStyle = g;
    pctx.fillRect(0, 0, c.width, c.height);

    pctx.fillStyle = map.layerA;
    pctx.beginPath();
    pctx.moveTo(0, 70);
    pctx.quadraticCurveTo(48, 28, 96, 70);
    pctx.quadraticCurveTo(145, 34, 220, 70);
    pctx.fill();

    pctx.fillStyle = map.layerB;
    pctx.beginPath();
    pctx.moveTo(0, 70);
    pctx.quadraticCurveTo(76, 40, 145, 70);
    pctx.quadraticCurveTo(185, 48, 220, 70);
    pctx.fill();

    pctx.fillStyle = map.groundTop;
    pctx.fillRect(0, 55, c.width, 15);

    pctx.shadowColor = map.glow;
    pctx.shadowBlur  = 14;
    pctx.fillStyle   = map.obstacle;
    pctx.fillRect(150, 8, 18, 31);
    pctx.fillRect(150, 55, 18, 22);
    pctx.shadowBlur  = 0;

    if (map.id === "galaxy" || map.id === "spooky") {
      pctx.fillStyle = "rgba(255,255,255,0.8)";
      for (let i = 0; i < 18; i++) pctx.fillRect(Math.random() * 220, Math.random() * 50, 1.2, 1.2);
    }
  });
}

// ─── World / Game Reset ───────────────────────────────────────────────────────
function resetWorldElements() {
  const map = MAPS[selectedMap];

  layers = [
    { x: 0, speed: 0.09, y: 350, color: map.layerA, amp: 74, alpha: 0.42 },
    { x: 0, speed: 0.18, y: 405, color: map.layerB, amp: 60, alpha: 0.58 },
    { x: 0, speed: 0.31, y: 470, color: map.layerC, amp: 42, alpha: 0.78 },
  ];

  ambience = Array.from({ length: 95 }, () => ({
    x:     Math.random() * CONFIG.width,
    y:     Math.random() * (CONFIG.height - CONFIG.groundHeight),
    s:     Math.random() * 2.5 + 0.75,
    vx:   -0.18 - Math.random() * 0.55,
    vy:   (Math.random() - 0.5) * 0.28,
    a:     0.23 + Math.random() * 0.68,
    phase: Math.random() * Math.PI * 2,
  }));

  // Floating background elements (ruins, planets, etc.)
  floatingRuins = Array.from({ length: 9 }, (_, i) => ({
    x: i * 115 + Math.random() * 80,
    y: 160 + Math.random() * 210,
    w: 20 + Math.random() * 35,
    h:  8 + Math.random() * 24,
    speed: 0.08 + Math.random() * 0.12,
    seed: Math.random() * 1000,
  }));
}

function resetGame() {
  state = "playing";
  frame = 0;
  score = 0;
  obstacles    = [];
  particles    = [];
  foodItems    = [];
  shieldItem   = null;
  shieldActive = false;
  shieldTimer  = 0;
  crushEffects = [];

  player = {
    x:        108,
    y:        CONFIG.height * 0.47,
    radius:   20,
    velocity: 0,
    rotation: 0,
    wing:     0,
    squash:   0,
    trail:    [],
  };

  resetWorldElements();
  addObstacle(CONFIG.width + 110);

  ui.scoreText.textContent = "0";
  ui.bestScoreText.textContent = String(bestScore);
  ui.pauseOverlay.classList.add("hidden");
  ui.shieldHud.classList.add("hidden");
}

function startGame() {
  audio.ensure();
  audio.click();
  audio.startMusic(MAPS[selectedMap].music);
  cancelAnimationFrame(rafId);
  resetGame();
  showScreen("game");
  loop();
}

// ─── Obstacle Management ──────────────────────────────────────────────────────
function addObstacle(x = CONFIG.width + 40) {
  const difficulty = Math.min(score * 2.55, 84);
  const gap = Math.max(CONFIG.baseGap - difficulty, CONFIG.minGap);
  const topMin = 78;
  const topMax = CONFIG.height - CONFIG.groundHeight - gap - 105;
  const topHeight = topMin + Math.random() * Math.max(1, topMax - topMin);

  obstacles.push({
    x,
    topHeight,
    gap,
    width: CONFIG.obstacleWidth,
    passed: false,
    seed: Math.random() * 1000,
    crushing: false,       // NEW: being destroyed by food
    crushProgress: 0,      // 0..1
    top: true,
    bottom: true,
  });
}

// ─── Food Collectibles (NEW) ──────────────────────────────────────────────────
function trySpawnFood() {
  // Spawn food every 2 points, tied to the score milestone
  if (score > 0 && score % 2 === 0) {
    // Only spawn if none already on screen
    if (foodItems.length === 0) {
      const ob = obstacles[obstacles.length - 1];
      if (!ob) return;
      // Place food near the gap of the last pipe
      const fx = ob.x + ob.width + 30 + Math.random() * 60;
      const fy = ob.topHeight + ob.gap * (0.2 + Math.random() * 0.6);
      foodItems.push({
        x: fx,
        y: fy,
        r: 13,
        bobPhase: Math.random() * Math.PI * 2,
        collected: false,
      });
    }
  }
}

// NEW: Pipe disintegration effect
function crushObstacle(ob) {
  if (ob.crushing) return;
  ob.crushing = true;
  audio.pipeCrush();

  // Spawn pixel fragments for both pipes
  const pxCount = 60;
  const pixels = [];

  // Top pipe pixels
  for (let i = 0; i < pxCount; i++) {
    const px = ob.x + Math.random() * ob.width;
    const py = Math.random() * ob.topHeight;
    pixels.push({
      x: px, y: py,
      vx: (Math.random() - 0.5) * 3.5,
      vy: -1 - Math.random() * 4,   // melt upward
      r: 2 + Math.random() * 4,
      color: MAPS[selectedMap].obstacle,
      life: 40 + Math.random() * 30,
      a: 0.9,
      gravity: -0.04,
      isTop: true,
    });
  }

  // Bottom pipe pixels
  for (let i = 0; i < pxCount; i++) {
    const px = ob.x + Math.random() * ob.width;
    const py = ob.topHeight + ob.gap + Math.random() * (CONFIG.height - CONFIG.groundHeight - ob.topHeight - ob.gap);
    pixels.push({
      x: px, y: py,
      vx: (Math.random() - 0.5) * 3.5,
      vy: 1 + Math.random() * 4,    // melt downward
      r: 2 + Math.random() * 4,
      color: MAPS[selectedMap].obstacle,
      life: 40 + Math.random() * 30,
      a: 0.9,
      gravity: 0.06,
      isTop: false,
    });
  }

  crushEffects.push({ pixels, ob });

  // Remove the obstacle after short delay
  setTimeout(() => {
    obstacles = obstacles.filter(o => o !== ob);
  }, 200);
}

// ─── Shield Power-up (NEW) ────────────────────────────────────────────────────
function trySpawnShield() {
  // Every 5 points, 50% chance
  if (score > 0 && score % 5 === 0) {
    if (!shieldItem && !shieldActive && Math.random() < 0.5) {
      const ob = obstacles[obstacles.length - 1];
      if (!ob) return;
      const sx = ob.x + ob.width + 80 + Math.random() * 80;
      const sy = 150 + Math.random() * (CONFIG.height - CONFIG.groundHeight - 250);
      shieldItem = {
        x: sx,
        y: sy,
        r: 16,
        bobPhase: Math.random() * Math.PI * 2,
        collected: false,
        pulsePhase: 0,
      };
    }
  }
}

function activateShield() {
  shieldActive = true;
  shieldTimer  = 300; // 5 seconds at 60fps
  shieldItem   = null;
  audio.shieldPickup();
  ui.shieldHud.classList.remove("hidden");
}

// ─── Speed (NEW – 0.02% per point, smooth) ───────────────────────────────────
function currentSpeed() {
  // 0.02% per point = 0.0002 multiplier increase per point
  const boost = score * 0.0002;
  return CONFIG.baseSpeed * (1 + boost) + Math.min(score * 0.035, 1.8);
}

// ─── Flap ─────────────────────────────────────────────────────────────────────
function flap() {
  if (state !== "playing") return;
  player.velocity = CONFIG.flap;
  player.wing = 1;
  player.squash = 1;
  audio.flap();

  const map  = MAPS[selectedMap];
  const bird = BIRDS[selectedBird];
  for (let i = 0; i < 5; i++) {
    particles.push({
      x: player.x - 18 - Math.random() * 24,
      y: player.y + (Math.random() - 0.5) * 20,
      vx: -1.2 - Math.random() * 1.5,
      vy: (Math.random() - 0.5) * 1.2,
      r: 1.5 + Math.random() * 2.5,
      color: i % 2 ? bird.trail : map.trailBoost,
      life: 28 + Math.random() * 18,
      a: 0.55,
      gravity: 0.01,
    });
  }
}

// ─── Main Loop ────────────────────────────────────────────────────────────────
function loop() {
  update();
  draw();
  if (state === "playing" || state === "paused") {
    rafId = requestAnimationFrame(loop);
  }
}

function update() {
  if (state !== "playing") return;

  frame++;
  const speed = currentSpeed();

  // Player physics
  player.velocity += CONFIG.gravity;
  player.y        += player.velocity;
  player.rotation  = clamp(player.velocity * 0.073, -0.48, 1.05);
  player.wing     *= 0.84;
  player.squash   *= 0.82;

  // Trail
  player.trail.unshift({ x: player.x - 15, y: player.y + 2, vy: player.velocity, frame });
  if (player.trail.length > 32) player.trail.pop();

  // Layers
  layers.forEach(layer => {
    layer.x -= speed * layer.speed;
    if (layer.x <= -CONFIG.width) layer.x = 0;
  });

  updateAmbience(speed);

  // Obstacles
  obstacles.forEach(ob => {
    ob.x -= speed;
    if (!ob.passed && ob.x + ob.width < player.x - player.radius) {
      ob.passed = true;
      score++;
      ui.scoreText.textContent = String(score);
      audio.scoreSound();
      scoreBurst();
      // Check collectible spawns on score
      trySpawnFood();
      trySpawnShield();
    }
  });

  obstacles = obstacles.filter(ob => ob.x > -ob.width - 40);

  const last = obstacles[obstacles.length - 1];
  if (!last || last.x < CONFIG.width - CONFIG.spawnDistance) addObstacle();

  // Food items
  foodItems.forEach(food => {
    food.x -= speed;
    food.bobPhase += 0.07;
  });
  // Check food–bird collision
  foodItems = foodItems.filter(food => {
    if (food.collected || food.x < -50) return false;
    const dx = player.x - food.x;
    const dy = player.y - (food.y + Math.sin(food.bobPhase) * 5);
    if (Math.sqrt(dx * dx + dy * dy) < player.radius + food.r) {
      food.collected = true;
      // Destroy closest pipe to player
      const closest = obstacles.reduce((best, ob) => {
        if (!best) return ob;
        return Math.abs(ob.x - player.x) < Math.abs(best.x - player.x) ? ob : best;
      }, null);
      if (closest) crushObstacle(closest);
      return false;
    }
    return true;
  });

  // Shield item
  if (shieldItem) {
    shieldItem.x -= speed;
    shieldItem.pulsePhase += 0.08;
    if (shieldItem.x < -50) shieldItem = null;
    else {
      const dx = player.x - shieldItem.x;
      const dy = player.y - shieldItem.y;
      if (Math.sqrt(dx * dx + dy * dy) < player.radius + shieldItem.r) {
        activateShield();
      }
    }
  }

  // Shield countdown
  if (shieldActive) {
    shieldTimer--;
    const secondsLeft = Math.ceil(shieldTimer / 60);
    ui.shieldTimerText.textContent = secondsLeft;
    if (shieldTimer <= 0) {
      shieldActive = false;
      ui.shieldHud.classList.add("hidden");
    }
  }

  // Crush effects
  crushEffects.forEach(effect => {
    effect.pixels.forEach(px => {
      px.x    += px.vx;
      px.y    += px.vy;
      px.vy   += px.gravity;
      px.x    -= speed * 0.3;
      px.life--;
      px.a    *= 0.965;
    });
    effect.pixels = effect.pixels.filter(px => px.life > 0);
  });
  crushEffects = crushEffects.filter(e => e.pixels.length > 0);

  // Normal particles
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity || 0;
    p.life--;
    p.a *= 0.968;
  });
  particles = particles.filter(p => p.life > 0);

  if (detectCollision()) endGame();
}

function updateAmbience(speed) {
  ambience.forEach(p => {
    p.x += p.vx - speed * 0.045;
    p.y += p.vy + Math.sin(frame * 0.02 + p.phase) * 0.045;
    if (p.x < -30) { p.x = CONFIG.width + 30; p.y = Math.random() * (CONFIG.height - CONFIG.groundHeight); }
  });

  if (selectedMap === "desert" || selectedMap === "spooky") {
    floatingRuins.forEach(r => {
      r.x -= r.speed * speed;
      if (r.x < -80) r.x = CONFIG.width + 80;
    });
  }

  if (selectedMap === "volcano" && Math.random() < 0.08) {
    const map = MAPS[selectedMap];
    particles.push({
      x: Math.random() * CONFIG.width,
      y: CONFIG.height - CONFIG.groundHeight + 16,
      vx: -0.35 - Math.random() * 0.9,
      vy: -1.2 - Math.random() * 2.4,
      r: 1.2 + Math.random() * 2.6,
      color: map.particle,
      life: 52 + Math.random() * 30,
      a: 0.75,
      gravity: -0.002,
    });
  }

  // Spooky: occasional soul wisps rising from ground
  if (selectedMap === "spooky" && Math.random() < 0.04) {
    particles.push({
      x: Math.random() * CONFIG.width,
      y: CONFIG.height - CONFIG.groundHeight - 10,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -0.8 - Math.random() * 1.4,
      r: 2 + Math.random() * 3.5,
      color: "#7eb8ff",
      life: 80 + Math.random() * 60,
      a: 0.55,
      gravity: -0.005,
    });
  }
}

function scoreBurst() {
  const map = MAPS[selectedMap];
  for (let i = 0; i < 12; i++) {
    particles.push({
      x: player.x + 40,
      y: player.y,
      vx: (Math.random() - 0.5) * 3.6,
      vy: (Math.random() - 0.5) * 3.6,
      r: 1.8 + Math.random() * 3,
      color: i % 2 ? (map.accent || map.trailBoost) : map.trailBoost,
      life: 24 + Math.random() * 16,
      a: 0.8,
      gravity: 0.02,
    });
  }
}

// ─── Collision Detection (shield-aware) ──────────────────────────────────────
function detectCollision() {
  if (player.y - player.radius < 0) return true;
  if (player.y + player.radius > CONFIG.height - CONFIG.groundHeight + 4) return true;
  if (shieldActive) return false; // Shield makes us invincible

  for (const ob of obstacles) {
    if (ob.crushing) continue; // Obstacle being destroyed – no collision
    const left  = ob.x + 9;
    const right = ob.x + ob.width - 9;
    const inX   = player.x + player.radius > left && player.x - player.radius < right;
    const inTop = player.y - player.radius < ob.topHeight;
    const inBot = player.y + player.radius > ob.topHeight + ob.gap;
    if (inX && (inTop || inBot)) return true;
  }

  return false;
}

function endGame() {
  if (state === "gameOver") return;
  state = "gameOver";
  audio.crash();
  createCrashParticles();
  app.classList.add("shaking");
  setTimeout(() => app.classList.remove("shaking"), 360);

  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("flappyWorldsUpgradedBest", String(bestScore));
  }

  // Save to leaderboard (NEW)
  saveToLeaderboard(playerName || "Anonymous", score);

  ui.menuBestScore.textContent = String(bestScore);
  ui.finalScore.textContent    = String(score);
  ui.finalBest.textContent     = String(bestScore);
  ui.shieldHud.classList.add("hidden");

  setTimeout(() => { showScreen("over"); audio.stopMusic(); }, 650);
}

function createCrashParticles() {
  const map  = MAPS[selectedMap];
  const bird = BIRDS[selectedBird];
  for (let i = 0; i < 58; i++) {
    particles.push({
      x: player.x, y: player.y,
      vx: (Math.random() - 0.5) * 9,
      vy: (Math.random() - 0.75) * 8,
      r: 2 + Math.random() * 5,
      color: i % 3 === 0 ? map.trailBoost : i % 3 === 1 ? bird.body : bird.body2,
      life: 45 + Math.random() * 36,
      a: 0.9,
      gravity: 0.08,
    });
  }
}

// ─── Draw ─────────────────────────────────────────────────────────────────────
function draw() {
  const map = MAPS[selectedMap];
  drawBackground(map);
  drawDepthDetails(map);
  drawLayeredHills(map);
  drawObstacles(map);
  drawCrushEffects();   // NEW
  drawGround(map);
  drawAmbience(map);
  drawFoodItems(map);   // NEW
  drawShieldItem();     // NEW
  drawLongTrail(map);
  drawParticles();
  if (state !== "gameOver") {
    drawBird(BIRDS[selectedBird]);
    if (shieldActive) drawShieldAura(); // NEW
  }
}

// ─── Background Drawing ───────────────────────────────────────────────────────
function drawBackground(map) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  g.addColorStop(0, map.sky[0]);
  g.addColorStop(1, map.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  const haze = ctx.createRadialGradient(CONFIG.width / 2, 120, 10, CONFIG.width / 2, 180, 350);
  haze.addColorStop(0, map.haze);
  haze.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  if (selectedMap === "normal")  drawNormalSky();
  if (selectedMap === "desert")  drawDesertSky();
  if (selectedMap === "galaxy")  drawGalaxySky();
  if (selectedMap === "volcano") drawVolcanoSky();
  if (selectedMap === "spooky")  drawSpookySky(); // NEW
}

function drawNormalSky() {
  const sun = ctx.createRadialGradient(360, 105, 12, 360, 105, 120);
  sun.addColorStop(0, "rgba(255,255,230,0.95)");
  sun.addColorStop(0.4, "rgba(255,255,230,0.35)");
  sun.addColorStop(1, "rgba(255,255,230,0)");
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(360, 105, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.52)";
  for (let i = 0; i < 7; i++) {
    const x = ((i * 115 - frame * 0.2) % (CONFIG.width + 150)) - 90;
    const y = 75 + i * 31 + Math.sin(frame / 80 + i) * 5;
    cloud(x, y, 24 + i * 2.2);
  }
}

function drawDesertSky() {
  const sun = ctx.createRadialGradient(355, 115, 8, 355, 115, 150);
  sun.addColorStop(0, "rgba(255,241,185,0.95)");
  sun.addColorStop(0.45, "rgba(255,186,94,0.32)");
  sun.addColorStop(1, "rgba(255,186,94,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Heat haze
  ctx.strokeStyle = "rgba(255,238,190,0.15)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 16; i++) {
    const y = 140 + i * 18;
    ctx.beginPath();
    for (let x = 0; x < CONFIG.width; x += 24) {
      const yy = y + Math.sin(x * 0.03 + frame * 0.04 + i) * 2.2;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // NEW: Desert pyramids in background
  ctx.fillStyle = "rgba(150,90,40,0.45)";
  ctx.strokeStyle = "rgba(200,140,70,0.35)";
  ctx.lineWidth = 1.5;
  const pyramidData = [
    { x: 60, baseY: 400, w: 110, h: 130 },
    { x: 230, baseY: 390, w: 80, h: 100 },
    { x: 370, baseY: 395, w: 95, h: 115 },
    { x: 480, baseY: 388, w: 70, h: 90 },
  ];
  pyramidData.forEach(p => {
    const px = ((p.x - frame * 0.06) % (CONFIG.width + 160)) - 30;
    ctx.beginPath();
    ctx.moveTo(px, p.baseY);
    ctx.lineTo(px + p.w / 2, p.baseY - p.h);
    ctx.lineTo(px + p.w, p.baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pyramid shading
    ctx.fillStyle = "rgba(100,55,18,0.22)";
    ctx.beginPath();
    ctx.moveTo(px + p.w / 2, p.baseY - p.h);
    ctx.lineTo(px + p.w, p.baseY);
    ctx.lineTo(px + p.w * 0.5, p.baseY - p.h * 0.05);
    ctx.fill();
    ctx.fillStyle = "rgba(150,90,40,0.45)";
  });
}

function drawGalaxySky() {
  // Stars
  for (let i = 0; i < 120; i++) {
    const x = (i * 69 + Math.sin(i) * 45 - frame * (0.04 + (i % 5) * 0.018)) % CONFIG.width;
    const y = (i * 41 + Math.cos(i) * 38) % (CONFIG.height - CONFIG.groundHeight - 55);
    const a = 0.26 + Math.sin(frame * 0.025 + i) * 0.22 + (i % 9 === 0 ? 0.35 : 0);
    ctx.fillStyle = `rgba(255,255,255,${clamp(a, 0.08, 0.9)})`;
    ctx.fillRect((x + CONFIG.width) % CONFIG.width, y, i % 9 === 0 ? 2.1 : 1.2, i % 9 === 0 ? 2.1 : 1.2);
  }

  // Nebula glow
  const nebulaA = ctx.createRadialGradient(110, 190, 8, 110, 190, 230);
  nebulaA.addColorStop(0, "rgba(168,85,247,0.26)");
  nebulaA.addColorStop(1, "rgba(168,85,247,0)");
  ctx.fillStyle = nebulaA;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // NEW: Variety of planets
  // Planet 1: Large blue-purple
  drawPlanet(360, 150, 37, "#d8b4fe", "#9333ea", "rgba(149,244,255,0.46)", 72, 17, -0.34);
  // Planet 2: Smaller red-orange mars-like
  drawPlanet(80, 220, 18, "#f97316", "#c2410c", null, 0, 0, 0);
  // Planet 3: Tiny teal
  drawPlanet(420, 280, 11, "#5eead4", "#0d9488", null, 0, 0, 0);
  // Planet 4: Small warm yellow
  drawPlanet(170, 90, 14, "#fbbf24", "#d97706", null, 0, 0, 0);
}

function drawPlanet(cx, cy, r, colorA, colorB, ringColor, ringRx, ringRy, ringAngle) {
  const glow = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 2.5);
  glow.addColorStop(0, colorToAlpha(colorA, 0.18));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = colorA;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Surface shading
  const shade = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r);
  shade.addColorStop(0, "rgba(255,255,255,0.2)");
  shade.addColorStop(0.6, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  if (ringColor) {
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, ringRx, ringRy, ringAngle, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawVolcanoSky() {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  for (let i = 0; i < 9; i++) {
    cloud(i * 75 - 55 + Math.sin(frame / 90 + i) * 14, 75 + Math.sin(i * 1.7) * 42, 32 + i * 0.8);
  }

  const lavaGlow = ctx.createRadialGradient(240, 540, 18, 240, 540, 310);
  lavaGlow.addColorStop(0, "rgba(255,82,26,0.42)");
  lavaGlow.addColorStop(1, "rgba(255,82,26,0)");
  ctx.fillStyle = lavaGlow;
  ctx.fillRect(0, 220, CONFIG.width, 460);

  // NEW: Animated boiling volcanoes in background
  const volcanoPositions = [40, 180, 330, 460];
  volcanoPositions.forEach((vx, vi) => {
    const baseX = ((vx - frame * 0.04) % (CONFIG.width + 80)) - 20;
    const baseY = CONFIG.height - CONFIG.groundHeight;
    const vh    = 120 + vi * 22;
    const vw    = 50 + vi * 10;

    // Volcano body
    const vGrad = ctx.createLinearGradient(baseX, baseY - vh, baseX + vw, baseY);
    vGrad.addColorStop(0, "rgba(30,10,5,0.8)");
    vGrad.addColorStop(1, "rgba(60,20,8,0.7)");
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.moveTo(baseX - vw * 0.1, baseY);
    ctx.lineTo(baseX + vw * 0.35, baseY - vh);
    ctx.lineTo(baseX + vw * 0.65, baseY - vh);
    ctx.lineTo(baseX + vw * 1.1, baseY);
    ctx.closePath();
    ctx.fill();

    // Lava at top (animated)
    const lavaY = baseY - vh + 10;
    const lavaGlowTop = ctx.createRadialGradient(baseX + vw * 0.5, lavaY, 2, baseX + vw * 0.5, lavaY, 20);
    lavaGlowTop.addColorStop(0, "rgba(255,180,30,0.9)");
    lavaGlowTop.addColorStop(0.5, "rgba(255,80,10,0.6)");
    lavaGlowTop.addColorStop(1, "rgba(255,50,0,0)");
    ctx.fillStyle = lavaGlowTop;
    ctx.beginPath();
    ctx.arc(baseX + vw * 0.5, lavaY, 20, 0, Math.PI * 2);
    ctx.fill();

    // Eruption particles (random small blobs going up)
    if (frame % 4 === vi % 4 && Math.random() < 0.5) {
      const eruptX = baseX + vw * (0.3 + Math.random() * 0.4);
      particles.push({
        x: eruptX, y: lavaY,
        vx: (Math.random() - 0.5) * 2,
        vy: -2 - Math.random() * 3,
        r: 2 + Math.random() * 3,
        color: Math.random() < 0.5 ? "#ff6a21" : "#ff9f40",
        life: 30 + Math.random() * 20,
        a: 0.8,
        gravity: 0.06,
      });
    }
  });

  // Distant volcanic cracks
  ctx.strokeStyle = "rgba(255,95,35,0.28)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const x = 35 + i * 70;
    ctx.beginPath();
    ctx.moveTo(x, 360 + Math.sin(i) * 25);
    ctx.lineTo(x + 18, 410);
    ctx.lineTo(x + 7, 470);
    ctx.stroke();
  }
}

// NEW: Spooky (Hollow Knight) sky
function drawSpookySky() {
  // Cave atmosphere – faint blue glow in center
  const caveGlow = ctx.createRadialGradient(CONFIG.width / 2, 300, 30, CONFIG.width / 2, 300, 280);
  caveGlow.addColorStop(0, "rgba(60,100,200,0.18)");
  caveGlow.addColorStop(0.5, "rgba(30,60,140,0.1)");
  caveGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = caveGlow;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Top stalactites
  ctx.fillStyle = "rgba(8,14,30,0.88)";
  for (let i = 0; i < 10; i++) {
    const sx = ((i * 64 + 18 - frame * 0.07) % (CONFIG.width + 80)) - 10;
    const sh = 45 + Math.sin(i * 2.1) * 28;
    ctx.beginPath();
    ctx.moveTo(sx - 14, 0);
    ctx.lineTo(sx + 14, 0);
    ctx.lineTo(sx, sh);
    ctx.closePath();
    ctx.fill();

    // Tip glow (dripping)
    ctx.fillStyle = "rgba(70,120,255,0.22)";
    ctx.beginPath();
    ctx.arc(sx, sh + 2, 3 + Math.sin(frame * 0.08 + i) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(8,14,30,0.88)";
  }

  // Floating background ruins/broken columns
  floatingRuins.forEach(r => {
    const alpha = 0.12 + Math.sin(r.seed + frame * 0.01) * 0.05;
    ctx.fillStyle = `rgba(20,35,70,${alpha})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillRect(r.x + r.w * 0.3, r.y - r.h * 0.8, r.w * 0.15, r.h * 0.8);
  });

  // Small floating wisps in background
  for (let i = 0; i < 8; i++) {
    const wx = ((i * 97 + 30 - frame * (0.12 + i * 0.02)) % (CONFIG.width + 60)) - 15;
    const wy = 120 + (i * 63) % (CONFIG.height - 250) + Math.sin(frame * 0.025 + i) * 15;
    const wr = 5 + Math.sin(frame * 0.04 + i) * 2;
    const wg = ctx.createRadialGradient(wx, wy, 0, wx, wy, wr * 3);
    wg.addColorStop(0, "rgba(120,180,255,0.5)");
    wg.addColorStop(0.5, "rgba(80,140,255,0.18)");
    wg.addColorStop(1, "rgba(60,100,220,0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wx, wy, wr * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDepthDetails(map) {
  if (selectedMap === "desert") {
    // Dune depth + moving sand on floor (NEW)
    ctx.fillStyle = "rgba(90,57,31,0.13)";
    for (let i = 0; i < 3; i++) {
      const y = 360 + i * 45;
      ctx.beginPath();
      ctx.moveTo(0, CONFIG.height - CONFIG.groundHeight);
      ctx.quadraticCurveTo(150, y - 40, 300, CONFIG.height - CONFIG.groundHeight);
      ctx.quadraticCurveTo(390, y + 5, CONFIG.width, CONFIG.height - CONFIG.groundHeight);
      ctx.lineTo(CONFIG.width, CONFIG.height);
      ctx.lineTo(0, CONFIG.height);
      ctx.fill();
    }
  }
}

function cloud(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
  ctx.arc(x + r * 0.7, y - r * 0.25, r * 0.86, 0, Math.PI * 2);
  ctx.arc(x + r * 1.38, y, r * 0.68, 0, Math.PI * 2);
  ctx.arc(x + r * 0.72, y + r * 0.15, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
}

function drawLayeredHills(map) {
  layers.forEach((layer, index) => {
    for (let repeat = 0; repeat < 2; repeat++) {
      const ox = layer.x + repeat * CONFIG.width;
      ctx.fillStyle  = layer.color;
      ctx.globalAlpha = layer.alpha;
      ctx.beginPath();
      ctx.moveTo(ox, CONFIG.height - CONFIG.groundHeight);
      for (let x = 0; x <= CONFIG.width; x += 70) {
        const y = layer.y + Math.sin((x + frame * 0.26 + index * 100) / 115) * 10;
        ctx.quadraticCurveTo(ox + x + 35, y - layer.amp, ox + x + 70, y);
      }
      ctx.lineTo(ox + CONFIG.width, CONFIG.height);
      ctx.lineTo(ox, CONFIG.height);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
}

function drawObstacles(map) {
  obstacles.forEach(ob => {
    if (ob.crushing) return; // Skip visually crushing obstacles
    drawObstaclePiece(ob.x, -14, ob.width, ob.topHeight + 14, map, true, ob.seed);
    drawObstaclePiece(
      ob.x,
      ob.topHeight + ob.gap,
      ob.width,
      CONFIG.height - CONFIG.groundHeight - (ob.topHeight + ob.gap),
      map,
      false,
      ob.seed
    );
  });
}

function drawObstaclePiece(x, y, w, h, map, top, seed) {
  const r = 20;
  ctx.save();

  ctx.shadowColor = map.glow;
  ctx.shadowBlur  = selectedMap === "galaxy" || selectedMap === "volcano" || selectedMap === "spooky" ? 24 : 12;

  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, lighten(map.obstacle, 26));
  g.addColorStop(0.46, map.obstacle);
  g.addColorStop(1, darken(map.obstacle2, 8));
  ctx.fillStyle = g;
  roundedRect(x, y, w, h, r);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = colorToAlpha(map.obstacleEdge, 0.78);
  ctx.lineWidth = 4;
  ctx.stroke();

  const capY  = top ? y + h - 25 : y;
  const capG  = ctx.createLinearGradient(x - 10, capY, x + w + 10, capY + 28);
  capG.addColorStop(0, darken(map.obstacleEdge, selectedMap === "volcano" ? 35 : 15));
  capG.addColorStop(0.5, map.obstacle);
  capG.addColorStop(1, lighten(map.obstacle, 18));

  ctx.fillStyle = capG;
  roundedRect(x - 10, capY, w + 20, 28, 14);
  ctx.fill();

  ctx.strokeStyle = colorToAlpha("#ffffff", selectedMap === "galaxy" ? 0.32 : 0.14);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  if (selectedMap === "normal") {
    ctx.fillStyle = "rgba(255,255,255,0.17)";
    ctx.fillRect(x + 15, y + 20, 8, Math.max(10, h - 48));
  }

  if (selectedMap === "desert") {
    ctx.fillStyle = "rgba(255,226,166,0.17)";
    for (let yy = y + 26 + (seed % 13); yy < y + h - 22; yy += 32) ctx.fillRect(x + 13, yy, w - 26, 4);
    ctx.strokeStyle = "rgba(92,62,37,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (selectedMap === "galaxy") {
    ctx.strokeStyle = "rgba(149,244,255,0.74)";
    ctx.lineWidth = 2.3;
    ctx.shadowColor = "rgba(149,244,255,0.7)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.28, y + 18);
    ctx.lineTo(x + w * 0.76, y + h - 22);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  if (selectedMap === "volcano") {
    ctx.strokeStyle = "rgba(255,106,33,0.88)";
    ctx.lineWidth = 3;
    ctx.shadowColor = "rgba(255,106,33,0.75)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.34, y + 24);
    ctx.lineTo(x + w * 0.52, y + h * 0.45);
    ctx.lineTo(x + w * 0.42, y + h - 24);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // NEW: Spooky pipe detail – glowing rune lines
  if (selectedMap === "spooky") {
    ctx.strokeStyle = "rgba(80,140,255,0.65)";
    ctx.lineWidth = 1.8;
    ctx.shadowColor = "rgba(80,140,255,0.8)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.25, y + 16);
    ctx.lineTo(x + w * 0.75, y + h - 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.75, y + 16);
    ctx.lineTo(x + w * 0.25, y + h * 0.5);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

// NEW: Draw pixel crush disintegration effects
function drawCrushEffects() {
  crushEffects.forEach(effect => {
    effect.pixels.forEach(px => {
      ctx.globalAlpha = px.a;
      ctx.fillStyle   = px.color;
      ctx.shadowColor = px.color;
      ctx.shadowBlur  = 4;
      ctx.fillRect(px.x - px.r / 2, px.y - px.r / 2, px.r, px.r);
    });
  });
  ctx.shadowBlur  = 0;
  ctx.globalAlpha = 1;
}

function drawGround(map) {
  const y = CONFIG.height - CONFIG.groundHeight;

  const g = ctx.createLinearGradient(0, y, 0, CONFIG.height);
  g.addColorStop(0, map.groundTop);
  g.addColorStop(0.26, map.ground);
  g.addColorStop(1, darken(map.ground, 24));
  ctx.fillStyle = g;
  ctx.fillRect(0, y, CONFIG.width, CONFIG.groundHeight);

  ctx.fillStyle = colorToAlpha("#ffffff", 0.08);
  ctx.fillRect(0, y, CONFIG.width, 2);

  if (selectedMap === "galaxy") {
    ctx.strokeStyle = "rgba(149,244,255,0.38)";
    ctx.lineWidth = 2;
    for (let x = -80 + ((frame * 1.35) % 86); x < CONFIG.width + 80; x += 86) {
      ctx.beginPath();
      ctx.moveTo(x, y + 32);
      ctx.lineTo(x + 54, y + 32);
      ctx.stroke();
    }
  }

  if (selectedMap === "volcano") {
    ctx.fillStyle = "rgba(255,106,33,0.78)";
    ctx.shadowColor = "rgba(255,106,33,0.7)";
    ctx.shadowBlur = 12;
    for (let x = -80 + ((frame * 1.8) % 92); x < CONFIG.width + 80; x += 92) {
      roundedRect(x, y + 38, 54, 8, 4);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  // NEW: Desert moving sand on floor
  if (selectedMap === "desert") {
    ctx.strokeStyle = "rgba(255,220,150,0.3)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const sx = ((frame * (0.8 + i * 0.2) + i * 120) % (CONFIG.width + 80)) - 20;
      ctx.beginPath();
      ctx.moveTo(sx, y + 12 + i * 8);
      ctx.quadraticCurveTo(sx + 20, y + 8 + i * 8, sx + 40, y + 12 + i * 8);
      ctx.stroke();
    }
  }

  // NEW: Spooky ground with subtle glow lines
  if (selectedMap === "spooky") {
    ctx.strokeStyle = "rgba(60,100,200,0.22)";
    ctx.lineWidth = 1.5;
    for (let x = -80 + ((frame * 0.9) % 80); x < CONFIG.width + 80; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, y + 20);
      ctx.lineTo(x + 45, y + 20);
      ctx.stroke();
    }
  }
}

function drawAmbience(map) {
  ambience.forEach(p => {
    if (selectedMap === "normal") {
      ctx.fillStyle = colorToAlpha(map.particle, p.a * 0.2);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (selectedMap === "desert") {
      ctx.strokeStyle = colorToAlpha(map.particle, p.a * 0.34);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 22, p.y + 2);
      ctx.stroke();
    }
    if (selectedMap === "galaxy" || selectedMap === "spooky") {
      ctx.fillStyle   = colorToAlpha(map.particle, p.a * 0.72);
      ctx.shadowColor = map.particle;
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  });
}

// ─── Food Collectible Drawing (NEW) ──────────────────────────────────────────
function drawFoodItems(map) {
  foodItems.forEach(food => {
    const fy = food.y + Math.sin(food.bobPhase) * 5;
    ctx.save();
    ctx.translate(food.x, fy);

    // Glow
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, food.r * 2.5);
    gr.addColorStop(0, colorToAlpha(map.foodColor || MAPS[selectedMap].foodColor, 0.55));
    gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(0, 0, food.r * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Draw specific food item depending on theme
    const fc = MAPS[selectedMap].foodColor;

    if (selectedMap === "desert") {
      // Scorpion (simple drawn shape)
      drawScorpion(fc);
    } else if (selectedMap === "galaxy") {
      // Star icon
      drawStar(0, 0, 5, food.r, food.r * 0.45, fc);
    } else if (selectedMap === "volcano") {
      // Salt particle (small crystal cluster)
      drawSaltCrystal(fc);
    } else if (selectedMap === "spooky") {
      // Mask Shard (HK-inspired oval shard)
      drawMaskShard(food.r, fc);
    } else {
      // Default: glowing orb
      ctx.fillStyle = fc;
      ctx.shadowColor = fc;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, food.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  });
}

function drawScorpion(color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail (curled up)
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(10, -10, 8, -18);
  ctx.stroke();
  // Claws
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-12, -6);
  ctx.moveTo(-6, 0);
  ctx.lineTo(-12, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(12, -6);
  ctx.moveTo(6, 0);
  ctx.lineTo(12, 4);
  ctx.stroke();
}

function drawStar(cx, cy, spikes, outerR, innerR, color) {
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawSaltCrystal(color) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.9;
  // Hexagonal-ish crystal
  const pts = [[0,-10],[8,-5],[8,5],[0,10],[-8,5],[-8,-5]];
  ctx.beginPath();
  pts.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
  ctx.closePath();
  ctx.fill();
  // Shine
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(4, -5);
  ctx.lineTo(0, 0);
  ctx.lineTo(-4, -5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawMaskShard(r, color) {
  // Hollow Knight mask shard – white oval with concentric line pattern
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = "rgba(150,170,200,0.7)";
  ctx.lineWidth = 1.5;
  ctx.shadowColor = "rgba(180,210,255,0.8)";
  ctx.shadowBlur = 14;

  // Outer oval (mask shape)
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.75, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;

  // Concentric inner rings (HK mask texture)
  for (let i = 1; i <= 3; i++) {
    ctx.strokeStyle = `rgba(100,140,200,${0.35 - i * 0.05})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.75 * (1 - i * 0.2), r * (1 - i * 0.22), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Two dark eye spots
  ctx.fillStyle = "#0a1020";
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.12, r * 0.2, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.28, -r * 0.12, r * 0.2, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ─── Shield Item Drawing (NEW) ────────────────────────────────────────────────
function drawShieldItem() {
  if (!shieldItem) return;
  const s = shieldItem;
  const pulse = 0.85 + Math.sin(s.pulsePhase) * 0.15;

  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(pulse, pulse);

  // Outer glow
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, s.r * 3);
  gr.addColorStop(0, "rgba(80,180,255,0.55)");
  gr.addColorStop(0.5, "rgba(60,140,255,0.22)");
  gr.addColorStop(1, "rgba(40,100,220,0)");
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(0, 0, s.r * 3, 0, Math.PI * 2);
  ctx.fill();

  // Shield shape (hexagon-like)
  ctx.strokeStyle = "rgba(140,210,255,0.9)";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "rgba(80,200,255,0.8)";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
    const x = Math.cos(angle) * s.r;
    const y = Math.sin(angle) * s.r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // Inner fill
  ctx.fillStyle = "rgba(60,140,255,0.25)";
  ctx.fill();

  // Center symbol
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(180,225,255,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(5, -2);
  ctx.lineTo(3, 6);
  ctx.lineTo(-3, 6);
  ctx.lineTo(-5, -2);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

// ─── Shield Aura Around Bird (NEW) ───────────────────────────────────────────
function drawShieldAura() {
  const pulseR = player.radius + 12 + Math.sin(frame * 0.15) * 4;
  const alpha  = 0.35 + Math.sin(frame * 0.12) * 0.15;

  ctx.save();
  ctx.translate(player.x, player.y);

  // Outer glow ring
  const gr = ctx.createRadialGradient(0, 0, pulseR * 0.6, 0, 0, pulseR * 1.6);
  gr.addColorStop(0, `rgba(80,180,255,${alpha})`);
  gr.addColorStop(0.5, `rgba(60,140,255,${alpha * 0.5})`);
  gr.addColorStop(1, "rgba(40,100,220,0)");
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(0, 0, pulseR * 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Solid ring
  ctx.strokeStyle = `rgba(140,210,255,${0.7 + Math.sin(frame * 0.1) * 0.2})`;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "rgba(80,200,255,0.9)";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.restore();
}

function drawLongTrail(map) {
  if (!player || player.trail.length < 2) return;
  const bird = BIRDS[selectedBird];

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = player.trail.length - 1; i > 0; i--) {
    const p = player.trail[i];
    const n = player.trail[i - 1];
    const t = 1 - i / player.trail.length;

    const curveOffset = Math.sin((frame - p.frame) * 0.12) * (1 - t) * 10;
    const x1 = p.x - i * 2.6;
    const y1 = p.y + curveOffset + Math.sin(i * 0.6) * 3;
    const x2 = n.x - (i - 1) * 2.6;
    const y2 = n.y + curveOffset * 0.6;

    const alpha = 0.02 + t * 0.34;
    const width = 2 + t * 18;

    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, colorToAlpha(bird.trail, alpha * 0.35));
    grad.addColorStop(0.55, colorToAlpha(map.trailBoost, alpha));
    grad.addColorStop(1, colorToAlpha(bird.accent, alpha * 0.9));

    ctx.strokeStyle = grad;
    ctx.lineWidth   = width;
    ctx.shadowColor = selectedMap === "galaxy" || selectedMap === "spooky" ? map.trailBoost : bird.trail;
    ctx.shadowBlur  = selectedMap === "galaxy" || selectedMap === "spooky" ? 14 : selectedMap === "volcano" ? 10 : 7;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 - 14, (y1 + y2) / 2 + curveOffset, x2, y2);
    ctx.stroke();

    if (i % 3 === 0) {
      ctx.fillStyle = colorToAlpha(selectedMap === "volcano" ? map.particle : bird.accent, alpha * 1.2);
      ctx.beginPath();
      ctx.arc(x1 + Math.sin(frame * 0.08 + i) * 5, y1 + Math.cos(frame * 0.07 + i) * 5, 1.1 + t * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawBird(bird) {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.rotation);

  const squash = player.squash * 0.08;
  ctx.scale(1 + squash, 1 - squash * 0.5);

  ctx.save();
  ctx.rotate(-player.rotation);
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(3, 27, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const g = ctx.createLinearGradient(-28, -19, 28, 19);
  g.addColorStop(0, bird.body2);
  g.addColorStop(0.55, bird.body);
  g.addColorStop(1, darken(bird.body, 18));
  ctx.fillStyle   = g;
  ctx.strokeStyle = "#07111f";
  ctx.lineWidth   = 3;

  ctx.shadowColor   = "rgba(0,0,0,0.28)";
  ctx.shadowBlur    = 10;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 19.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur    = 0;
  ctx.shadowOffsetY = 0;
  ctx.stroke();

  ctx.strokeStyle = colorToAlpha(bird.accent, 0.58);
  ctx.lineWidth   = 2;
  ctx.beginPath();
  ctx.arc(-1, -1, 22, Math.PI * 1.1, Math.PI * 1.87);
  ctx.stroke();

  const wingLift = Math.sin(frame * 0.42) * 4.5 - player.wing * 9;
  const wg = ctx.createLinearGradient(-20, 0, 10, 15);
  wg.addColorStop(0, bird.wing);
  wg.addColorStop(1, bird.body2);
  ctx.fillStyle   = wg;
  ctx.strokeStyle = "#07111f";
  ctx.lineWidth   = 2.5;
  ctx.beginPath();
  ctx.moveTo(-20, 4 + wingLift);
  ctx.quadraticCurveTo(-2, -8 + wingLift, 13, 8 + wingLift);
  ctx.quadraticCurveTo(-4, 19 + wingLift, -20, 4 + wingLift);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#07111f";
  ctx.beginPath();
  ctx.arc(14, -7.5, 4.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(15.4, -9, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle   = bird.beak;
  ctx.strokeStyle = "#07111f";
  ctx.lineWidth   = 2.5;
  ctx.beginPath();
  ctx.moveTo(25, -1);
  ctx.lineTo(45, -8.5);
  ctx.lineTo(45, 7.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (bird.comb) {
    ctx.fillStyle   = bird.comb;
    ctx.strokeStyle = "#07111f";
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.arc(-8, -18, 5.5, 0, Math.PI * 2);
    ctx.arc(1, -21.5, 5.5, 0, Math.PI * 2);
    ctx.arc(10, -18, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = p.a;
    ctx.fillStyle   = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur  = (selectedMap === "galaxy" || selectedMap === "volcano" || selectedMap === "spooky") ? 8 : 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  });
}

// ─── Pause / Resume / Menu ────────────────────────────────────────────────────
function pauseGame() {
  if (state !== "playing") return;
  state = "paused";
  ui.pauseOverlay.classList.remove("hidden");
  audio.pause();
}

function resumeGame() {
  if (state !== "paused") return;
  state = "playing";
  ui.pauseOverlay.classList.add("hidden");
  audio.click();
}

function backToMenu() {
  cancelAnimationFrame(rafId);
  audio.stopMusic();
  state = "menu";
  ui.pauseOverlay.classList.add("hidden");
  ui.shieldHud.classList.add("hidden");
  ui.menuBestScore.textContent = String(bestScore);
  showScreen("menu");
}

// ─── Utilities ────────────────────────────────────────────────────────────────
function roundedRect(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean.length === 3 ? clean.split("").map(x => x + x).join("") : clean, 16);
  return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
}

function colorToAlpha(hex, alpha) {
  if (!hex || hex.startsWith("rgb")) return hex;
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function lighten(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${clamp(r + amount,0,255)},${clamp(g + amount,0,255)},${clamp(b + amount,0,255)})`;
}

function darken(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${clamp(r - amount,0,255)},${clamp(g - amount,0,255)},${clamp(b - amount,0,255)})`;
}

// ─── Input Handling ───────────────────────────────────────────────────────────
function handlePrimaryInput(e) {
  if (e.target && e.target.closest("button")) return;
  if (state === "playing") flap();
}

// Welcome screen – Play
ui.welcomePlayBtn.addEventListener("click", () => {
  const name = (ui.playerNameInput.value || "").trim();
  if (!name) {
    ui.playerNameInput.focus();
    ui.playerNameInput.style.borderColor = "rgba(255,100,100,0.8)";
    setTimeout(() => { ui.playerNameInput.style.borderColor = ""; }, 1400);
    return;
  }
  playerName = name;
  ui.playerNameDisplay.textContent = name;
  audio.ensure();
  audio.click();
  stopWelcomeScreen();
  buildMenuCards();
  updateSoundButtons();
  ui.menuBestScore.textContent = String(bestScore);
  ui.bestScoreText.textContent = String(bestScore);
  showScreen("menu");
});

// Welcome – allow Enter key in name field
ui.playerNameInput.addEventListener("keydown", e => {
  if (e.key === "Enter") ui.welcomePlayBtn.click();
});

// Welcome – Leaderboard
ui.welcomeLeaderboardBtn.addEventListener("click", () => {
  audio.ensure();
  audio.click();
  renderLeaderboard();
  showScreen("leaderboard");
});

// Leaderboard close
ui.leaderboardCloseBtn.addEventListener("click", () => {
  audio.click();
  // Return to appropriate screen
  if (state === "menu") showScreen("menu");
  else showScreen("welcome");
});

// Trophy button (from menu)
ui.trophyBtn.addEventListener("click", () => {
  audio.ensure();
  audio.click();
  renderLeaderboard();
  showScreen("leaderboard");
});

ui.startBtn.addEventListener("click", startGame);
ui.restartBtn.addEventListener("click", startGame);

ui.backMenuBtn.addEventListener("click", () => {
  audio.ensure();
  audio.click();
  backToMenu();
});

ui.pauseBtn.addEventListener("click", pauseGame);
ui.resumeBtn.addEventListener("click", resumeGame);
ui.pauseMenuBtn.addEventListener("click", backToMenu);

ui.soundToggleMenu.addEventListener("click", () => {
  audio.ensure();
  audio.setMuted(!muted);
  audio.click();
});

ui.soundToggleGame.addEventListener("click", () => {
  audio.ensure();
  audio.setMuted(!muted);
  audio.click();
});

window.addEventListener("keydown", e => {
  if (e.code === "Space") {
    e.preventDefault();
    audio.ensure();
    if (state === "playing") flap();
    else if (state === "paused") resumeGame();
  }
  if (e.code === "Escape") {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }
});

canvas.addEventListener("mousedown", handlePrimaryInput);
canvas.addEventListener("touchstart", e => {
  e.preventDefault();
  handlePrimaryInput(e);
}, { passive: false });

// ─── Boot ─────────────────────────────────────────────────────────────────────
startWelcomeScreen();
showScreen("welcome");
