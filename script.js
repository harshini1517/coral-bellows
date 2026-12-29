// CORAL BELLOWS - 2D HTML5 Canvas Game
// Canvas setup, game variables, and basic underwater reef environment

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Web Audio API sound effects (zero-dependency synth)
let audioCtx = null;
function playSound(type) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "compress") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.18);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === "pulse") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === "crumble") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (type === "victory") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(392, now);
      osc.frequency.setValueAtTime(523.25, now + 0.12);
      osc.frequency.setValueAtTime(659.25, now + 0.24);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === "failure") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.35);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.38);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

// Logical canvas dimensions
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

// Game state & core variables
const game = {
  state: "menu", // "menu" | "playing" | "paused" | "levelcomplete" | "gameover"
  level: 1,
  score: 0,
  bellowsEnergy: 100,
  maxEnergy: 100,
  levelProgress: 0, // 0 to 100%
  timeRemaining: 60, // 60-second countdown timer
  time: 0,
  lastTimestamp: 0,
  currentStrength: 0.4,
};

// Menu & modal DOM elements
const mainMenu = document.getElementById("mainMenu");
const instructionsModal = document.getElementById("instructionsModal");
const aboutModal = document.getElementById("aboutModal");
const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const aboutBtn = document.getElementById("aboutBtn");
const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
const closeAboutBtn = document.getElementById("closeAboutBtn");
const victoryModal = document.getElementById("victoryModal");
const failureModal = document.getElementById("failureModal");
const victoryTitle = document.getElementById("victoryTitle");
const victorySubtitle = document.getElementById("victorySubtitle");
const victoryStats = document.getElementById("victoryStats");
const failureSubtitle = document.getElementById("failureSubtitle");
const failureReason = document.getElementById("failureReason");
const continueBtn = document.getElementById("continueBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const retryBtn = document.getElementById("retryBtn");
const victoryMenuBtn = document.getElementById("victoryMenuBtn");
const failureMenuBtn = document.getElementById("failureMenuBtn");

// Player (Underwater Explorer) state
const player = {
  x: GAME_WIDTH / 2,
  y: GAME_HEIGHT - 68,
  vx: 0,
  vy: 0,
  radius: 18,
  speed: 220,
  facing: 1, // 1 = right, -1 = left
  walkCycle: 0,
  bobPhase: 0,
  isMoving: false,
  onGround: true,
};

// Input state
const input = {
  keys: new Set(),
  mouseX: GAME_WIDTH / 2,
  mouseY: GAME_HEIGHT / 2,
  mouseDown: false,
};

// Environment collections
const lightRays = [];
const distantReefs = [];
const reefShelves = [];
const rocks = [];
const crystalFormations = [];
const kelpStrands = [];
const coralFormations = [];
const machinery = [];
const unstableTiles = [];
const tideBarriers = [];
const airBladders = [];
const airflowStreams = [];
const bellowsPulses = [];
const bubbles = [];
const particles = [];

function spawnParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: randomRange(-65, 65),
      vy: randomRange(-90, 20),
      size: randomRange(2, 4.5),
      color,
      life: randomRange(0.35, 0.75),
      maxLife: 0.75,
    });
  }
}

// Multi-Node Bellows System (3 connected air chambers)
const bellowsNetwork = {
  nodes: [
    { id: "A", x: 210, y: GAME_HEIGHT - 210, pressure: 40, maxPressure: 100, label: "NODE A" },
    { id: "C", x: GAME_WIDTH / 2, y: GAME_HEIGHT - 245, pressure: 40, maxPressure: 100, label: "NODE C" },
    { id: "B", x: GAME_WIDTH - 210, y: GAME_HEIGHT - 210, pressure: 40, maxPressure: 100, label: "NODE B" },
  ],
  airflowDirection: 0, // 1: left->right, -1: right->left, 0: balanced
  valveBias: 0, // -1: route to A, 0: balanced, 1: route to B
  active: false,
  flowOffset: 0,
};

// Multiple Linked Forge Hearths (1 per node)
const forgeHearths = [
  { id: "A", x: 210, y: GAME_HEIGHT - 115, temperature: 58, maxTemp: 100, label: "HEARTH A", overheated: false, cold: false },
  { id: "C", x: GAME_WIDTH / 2, y: GAME_HEIGHT - 135, temperature: 58, maxTemp: 100, label: "HEARTH C", overheated: false, cold: false },
  { id: "B", x: GAME_WIDTH - 210, y: GAME_HEIGHT - 115, temperature: 58, maxTemp: 100, label: "HEARTH B", overheated: false, cold: false },
];
const plankton = [];

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

// Initialize underwater reef environment
function initEnvironment() {
  lightRays.length = 0;
  distantReefs.length = 0;
  reefShelves.length = 0;
  rocks.length = 0;
  crystalFormations.length = 0;
  kelpStrands.length = 0;
  coralFormations.length = 0;
  bubbles.length = 0;
  plankton.length = 0;

  // Volumetric surface light rays
  for (let i = 0; i < 7; i++) {
    lightRays.push({
      x: 70 + i * 145 + randomRange(-25, 25),
      width: randomRange(60, 125),
      alpha: randomRange(0.05, 0.11),
      speed: randomRange(0.22, 0.5),
      phase: randomRange(0, Math.PI * 2),
    });
  }

  // Distant reef silhouettes (far depth layer)
  for (let i = 0; i < 10; i++) {
    distantReefs.push({
      x: i * 115 - 35,
      width: randomRange(95, 165),
      height: randomRange(90, 185),
      color: i % 2 === 0 ? "rgba(7, 38, 60, 0.78)" : "rgba(10, 48, 74, 0.68)",
    });
  }

  // Mid-ground terraced reef shelves (more complex multi-tier pathways in Level 2)
  if (game.level === 2) {
    reefShelves.push(
      { x: 0, y: GAME_HEIGHT - 130, width: 175, height: 26, side: "left" },
      { x: 60, y: GAME_HEIGHT - 235, width: 150, height: 24, side: "left" },
      { x: 280, y: GAME_HEIGHT - 165, width: 160, height: 24, side: "center" },
      { x: 520, y: GAME_HEIGHT - 165, width: 160, height: 24, side: "center" },
      { x: 390, y: GAME_HEIGHT - 265, width: 180, height: 24, side: "center" },
      { x: GAME_WIDTH - 190, y: GAME_HEIGHT - 130, width: 190, height: 26, side: "right" },
      { x: GAME_WIDTH - 210, y: GAME_HEIGHT - 235, width: 150, height: 24, side: "right" }
    );
  } else {
    reefShelves.push(
      { x: 0, y: GAME_HEIGHT - 145, width: 195, height: 32, side: "left" },
      { x: 0, y: GAME_HEIGHT - 90, width: 130, height: 26, side: "left" },
      { x: GAME_WIDTH - 210, y: GAME_HEIGHT - 160, width: 210, height: 34, side: "right" },
      { x: GAME_WIDTH - 145, y: GAME_HEIGHT - 100, width: 145, height: 26, side: "right" },
      { x: 355, y: GAME_HEIGHT - 105, width: 240, height: 28, side: "center" }
    );
  }

  // Seabed rocks & boulders
  for (let i = 0; i < 11; i++) {
    rocks.push({
      x: 45 + i * 88 + randomRange(-20, 20),
      y: GAME_HEIGHT - randomRange(22, 34),
      rx: randomRange(18, 38),
      ry: randomRange(12, 24),
      color: i % 2 === 0 ? "#1b3347" : "#244157",
      highlight: "rgba(110, 195, 230, 0.18)",
    });
  }

  // Glowing crystal formations
  const crystalColors = ["#5ef2ff", "#7b61ff", "#38ef7d", "#48dbfb"];
  const crystalSpots = [
    { x: 95, y: GAME_HEIGHT - 145 },
    { x: 155, y: GAME_HEIGHT - 32 },
    { x: 430, y: GAME_HEIGHT - 105 },
    { x: 545, y: GAME_HEIGHT - 105 },
    { x: GAME_WIDTH - 125, y: GAME_HEIGHT - 160 },
    { x: GAME_WIDTH - 80, y: GAME_HEIGHT - 30 },
  ];
  for (let i = 0; i < crystalSpots.length; i++) {
    crystalFormations.push({
      x: crystalSpots[i].x,
      y: crystalSpots[i].y,
      color: crystalColors[i % crystalColors.length],
      shards: 3 + (i % 2),
      scale: randomRange(0.85, 1.25),
      phase: randomRange(0, Math.PI * 2),
    });
  }

  // Swaying sea plants / kelp strands
  for (let i = 0; i < 18; i++) {
    kelpStrands.push({
      x: randomRange(25, GAME_WIDTH - 25),
      baseY: GAME_HEIGHT - randomRange(24, 42),
      segments: Math.floor(randomRange(6, 11)),
      segmentLength: randomRange(14, 21),
      swayOffset: randomRange(0, Math.PI * 2),
      color: i % 3 === 0 ? "#137a63" : i % 3 === 1 ? "#1a936f" : "#22b573",
      width: randomRange(4.5, 7),
    });
  }

  // Glowing foreground coral formations
  const coralPalette = ["#ff6b6b", "#ff9f43", "#f368e0", "#48dbfb", "#ff7f50"];
  for (let i = 0; i < 11; i++) {
    coralFormations.push({
      x: 50 + i * 86 + randomRange(-15, 15),
      y: GAME_HEIGHT - randomRange(24, 36),
      radius: randomRange(20, 36),
      type: i % 3, // 0: dome/brain, 1: branching, 2: tube/bellows
      color: coralPalette[i % coralPalette.length],
    });
  }

  // Interactive air bladders / bellows & additional machinery
  airBladders.length = 0;
  machinery.length = 0;
  airflowStreams.length = 0;
  bellowsPulses.length = 0;
  const bladderSpots =
    game.level === 2
      ? [
          { x: 110, y: GAME_HEIGHT - 130 },
          { x: 135, y: GAME_HEIGHT - 235 },
          { x: 360, y: GAME_HEIGHT - 165 },
          { x: 600, y: GAME_HEIGHT - 165 },
          { x: GAME_WIDTH - 135, y: GAME_HEIGHT - 235 },
          { x: GAME_WIDTH - 100, y: GAME_HEIGHT - 130 },
        ]
      : [
          { x: 115, y: GAME_HEIGHT - 145 },
          { x: 290, y: GAME_HEIGHT - 36 },
          { x: 480, y: GAME_HEIGHT - 105 },
          { x: 675, y: GAME_HEIGHT - 36 },
          { x: GAME_WIDTH - 105, y: GAME_HEIGHT - 160 },
        ];
  for (const spot of bladderSpots) {
    airBladders.push({
      x: spot.x,
      y: spot.y,
      radius: 18,
      scaleX: 1,
      scaleY: 1,
      pressure: 100,
      maxPressure: 100,
      hovered: false,
      inRange: false,
    });
  }

  if (game.level === 2) {
    machinery.push(
      { x: 215, y: GAME_HEIGHT - 185, radius: 16, speed: 2.4 },
      { x: 480, y: GAME_HEIGHT - 265, radius: 20, speed: -3.0 },
      { x: GAME_WIDTH - 215, y: GAME_HEIGHT - 185, radius: 16, speed: 2.4 }
    );
  }

  // Active calcifying tide barriers (timed safe passages)
  tideBarriers.length = 0;
  tideBarriers.push(
    {
      x: 340,
      topY: 110,
      bottomY: GAME_HEIGHT - 38,
      width: 22,
      cycleTime: 7.0,
      timer: 0,
      state: "open", // "open" | "warning" | "closed"
      fillRatio: 0,
    },
    {
      x: GAME_WIDTH - 340,
      topY: 110,
      bottomY: GAME_HEIGHT - 38,
      width: 22,
      cycleTime: 7.0,
      timer: 3.5, // offset phase
      state: "closed",
      fillRatio: 1,
    }
  );
  unstableTiles.length = 0;
  const tileSpots = [
    { x: 165, y: GAME_HEIGHT - 64 },
    { x: 315, y: GAME_HEIGHT - 64 },
    { x: 450, y: GAME_HEIGHT - 64 },
    { x: 585, y: GAME_HEIGHT - 64 },
    { x: 735, y: GAME_HEIGHT - 64 },
  ];
  for (const spot of tileSpots) {
    unstableTiles.push({
      x: spot.x,
      y: spot.y,
      width: 68,
      height: 16,
      state: "solid", // "solid" | "shaking" | "crumbled"
      timer: 2.0,
      maxTimer: 2.0,
    });
  }

  // Rising bubbles
  for (let i = 0; i < 34; i++) {
    bubbles.push(createBubble(true));
  }

  // Drifting bioluminescent particles / plankton
  for (let i = 0; i < 60; i++) {
    plankton.push({
      x: randomRange(0, GAME_WIDTH),
      y: randomRange(0, GAME_HEIGHT - 36),
      size: randomRange(1.1, 2.8),
      speedX: randomRange(-8, 14),
      speedY: randomRange(-5, 5),
      alpha: randomRange(0.25, 0.75),
      phase: randomRange(0, Math.PI * 2),
      tint: i % 3 === 0 ? "130, 250, 255" : i % 3 === 1 ? "255, 180, 235" : "180, 255, 210",
    });
  }
}

function createBubble(randomY = false) {
  return {
    x: randomRange(20, GAME_WIDTH - 20),
    y: randomY ? randomRange(40, GAME_HEIGHT - 30) : GAME_HEIGHT - 25,
    radius: randomRange(2, 6.5),
    speedY: randomRange(24, 58),
    wobbleAmp: randomRange(6, 16),
    wobbleFreq: randomRange(1.5, 3.2),
    phase: randomRange(0, Math.PI * 2),
    alpha: randomRange(0.25, 0.65),
  };
}

// Update player movement, animations, and collision boundaries
function updatePlayer(dt) {
  let moveX = 0;
  let moveY = 0;

  if (input.keys.has("ArrowLeft") || input.keys.has("KeyA")) moveX -= 1;
  if (input.keys.has("ArrowRight") || input.keys.has("KeyD")) moveX += 1;
  if (input.keys.has("ArrowUp") || input.keys.has("KeyW")) moveY -= 1;
  if (input.keys.has("ArrowDown") || input.keys.has("KeyS")) moveY += 1;

  // Normalize diagonal movement
  if (moveX !== 0 && moveY !== 0) {
    const inv = 1 / Math.SQRT2;
    moveX *= inv;
    moveY *= inv;
  }

  player.isMoving = moveX !== 0 || moveY !== 0;

  if (moveX !== 0) {
    player.facing = moveX > 0 ? 1 : -1;
  }

  // Smooth underwater acceleration/damping
  const targetVx = moveX * player.speed;
  const targetVy = moveY * player.speed;
  const accel = Math.min(1, dt * 10);
  player.vx += (targetVx - player.vx) * accel;
  player.vy += (targetVy - player.vy) * accel;

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Collision boundaries (canvas edges & sandy seabed)
  const minX = 28;
  const maxX = GAME_WIDTH - 28;
  const minY = 48;
  const seabedY = GAME_HEIGHT - 58 + Math.sin(player.x * 0.015) * 8;

  if (player.x < minX) {
    player.x = minX;
    player.vx = 0;
  } else if (player.x > maxX) {
    player.x = maxX;
    player.vx = 0;
  }

  if (player.y < minY) {
    player.y = minY;
    player.vy = 0;
  } else if (player.y >= seabedY) {
    player.y = seabedY;
    player.vy = 0;
    player.onGround = true;
  } else {
    player.onGround = false;
  }

  // Character animation timers
  player.bobPhase += dt * 3;
  if (player.isMoving) {
    player.walkCycle += dt * 9;
  } else {
    player.walkCycle *= 0.85;
  }
}

// Update environment & game state
function update(dt) {
  game.time += dt;

  if (game.state === "playing") {
    updatePlayer(dt);
    updateUnstableTiles(dt);
    updateTideBarriers(dt);
    const energyRegen = game.level === 2 ? 7 : 10;
    game.bellowsEnergy = Math.min(game.maxEnergy, game.bellowsEnergy + energyRegen * dt);

    // Update air bladders (pressure recharge, squash/stretch, hover & player range)
    for (const bladder of airBladders) {
      const mouseDist = Math.hypot(input.mouseX - bladder.x, input.mouseY - (bladder.y - 12));
      bladder.hovered = mouseDist <= bladder.radius + 16;

      const playerDist = Math.hypot(player.x - bladder.x, player.y - (bladder.y - 12));
      bladder.inRange = playerDist <= 68;

      const rechargeRate = game.level === 2 ? 18 : 24;
      if (bladder.pressure < bladder.maxPressure) {
        bladder.pressure = Math.min(bladder.maxPressure, bladder.pressure + rechargeRate * dt);
      }
      bladder.scaleX += (1 - bladder.scaleX) * Math.min(1, dt * 8);
      bladder.scaleY += (1 - bladder.scaleY) * Math.min(1, dt * 8);
    }

    // Update airflow streams & apply upward lift to explorer
    for (let i = airflowStreams.length - 1; i >= 0; i--) {
      const stream = airflowStreams[i];
      stream.life -= dt;
      if (stream.life <= 0) {
        airflowStreams.splice(i, 1);
        continue;
      }

      // Lift player if inside airflow column
      if (
        Math.abs(player.x - stream.x) < stream.width * 0.6 &&
        player.y <= stream.y &&
        player.y >= stream.y - stream.height
      ) {
        player.vy -= 360 * dt;
      }
    }

    // Update Multi-Node Bellows System (balance airflow across all 3 chambers)
    const nodes = bellowsNetwork.nodes;
    let totalDiff = 0;
    for (let i = 0; i < nodes.length - 1; i++) {
      const n1 = nodes[i];
      const n2 = nodes[i + 1];
      const diff = n1.pressure - n2.pressure + bellowsNetwork.valveBias * 25;
      totalDiff += diff;
      if (Math.abs(diff) > 1.2) {
        const transfer = Math.sign(diff) * Math.min(Math.abs(diff) * 0.5, 20) * dt;
        n1.pressure = Math.max(0, Math.min(n1.maxPressure, n1.pressure - transfer));
        n2.pressure = Math.max(0, Math.min(n2.maxPressure, n2.pressure + transfer));
      }
    }
    bellowsNetwork.airflowDirection = Math.abs(totalDiff) > 2 ? Math.sign(totalDiff) : 0;
    bellowsNetwork.flowOffset = (bellowsNetwork.flowOffset + dt * 95 * (bellowsNetwork.airflowDirection || 1)) % 40;

    // Gentle natural pressure decay & periodic abyssal pressure shift
    const decayRate = game.level === 2 ? 3.8 : 2.6;
    for (let i = 0; i < nodes.length; i++) {
      const surge = game.level === 2 ? Math.sin(game.time * 1.4 + i * 2.1) * 2.5 : 0;
      nodes[i].pressure = Math.max(0, Math.min(nodes[i].maxPressure, nodes[i].pressure - (decayRate + surge) * dt));
    }
    bellowsNetwork.active = nodes.every((n) => n.pressure >= 50);

    // Update Multiple Linked Forge Hearths (faster temperature changes & tighter optimal range)
    const minOpt = game.level === 2 ? 60 : 55;
    const maxOpt = game.level === 2 ? 80 : 85;
    let allOptimal = true;
    for (let i = 0; i < forgeHearths.length; i++) {
      const hearth = forgeHearths[i];
      const node = nodes[i];
      const bias =
        (bellowsNetwork.valveBias === -1 && i === 0) || (bellowsNetwork.valveBias === 1 && i === 2)
          ? 8
          : bellowsNetwork.valveBias !== 0 && i !== 1
            ? -5
            : 0;
      const heat = (node.pressure / node.maxPressure) * 22 - 6.5 + bias;
      hearth.temperature = Math.max(20, Math.min(hearth.maxTemp, hearth.temperature + heat * dt));
      hearth.overheated = hearth.temperature >= 90;
      hearth.cold = hearth.temperature <= 30;

      if (hearth.overheated) {
        game.bellowsEnergy = Math.max(0, game.bellowsEnergy - 11 * dt);
      } else if (!hearth.cold && hearth.temperature >= minOpt && hearth.temperature <= maxOpt) {
        game.score += 1.5 * dt;
      }

      if (hearth.temperature < minOpt || hearth.temperature > maxOpt) {
        allOptimal = false;
      }
    }

    if (allOptimal) {
      game.levelProgress = Math.min(100, game.levelProgress + 6.5 * dt);
      if (game.levelProgress >= 100) {
        triggerVictory();
      }
    }

    if (game.bellowsEnergy <= 0) {
      triggerFailure("Bellows energy depleted from overheating.");
    }

    // 60-second countdown timer
    game.timeRemaining = Math.max(0, game.timeRemaining - dt);
    if (game.timeRemaining <= 0 && game.state === "playing") {
      triggerFailure("Time expired before both hearths stabilized.");
    }

    // Update bellows pulses
    for (let i = bellowsPulses.length - 1; i >= 0; i--) {
      const pulse = bellowsPulses[i];
      pulse.x += pulse.vx * dt;
      pulse.y += pulse.vy * dt;
      pulse.radius += 28 * dt;
      pulse.life -= dt;
      if (pulse.life <= 0) {
        bellowsPulses.splice(i, 1);
      }
    }
  }

  // Update bubbles
  for (let i = 0; i < bubbles.length; i++) {
    const b = bubbles[i];
    b.y -= b.speedY * dt;
    b.x += Math.sin(game.time * b.wobbleFreq + b.phase) * b.wobbleAmp * dt;

    if (b.y < -12) {
      bubbles[i] = createBubble(false);
    }
  }

  // Update general particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 90 * dt;
    pt.life -= dt;
    if (pt.life <= 0) particles.splice(i, 1);
  }

  // Update drifting plankton
  for (const p of plankton) {
    p.x += (p.speedX + game.currentStrength * 10) * dt;
    p.y += (p.speedY + Math.sin(game.time * 1.5 + p.phase) * 4) * dt;

    if (p.x > GAME_WIDTH + 5) p.x = -5;
    if (p.x < -5) p.x = GAME_WIDTH + 5;
    if (p.y > GAME_HEIGHT - 30) p.y = 10;
    if (p.y < 5) p.y = GAME_HEIGHT - 35;
  }
}

// Render underwater reef environment
function render() {
  // 1. Ocean water gradient (Level 2 uses deep abyssal violet-indigo)
  const waterGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  if (game.level === 2) {
    waterGrad.addColorStop(0, "#122c4f");
    waterGrad.addColorStop(0.5, "#0d1b38");
    waterGrad.addColorStop(1, "#050a18");
  } else {
    waterGrad.addColorStop(0, "#0e5a7d");
    waterGrad.addColorStop(0.45, "#083a59");
    waterGrad.addColorStop(1, "#041c30");
  }
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // 2. Volumetric light rays
  for (const ray of lightRays) {
    const sway = Math.sin(game.time * ray.speed + ray.phase) * 28;
    const rayGrad = ctx.createLinearGradient(ray.x, 0, ray.x + sway, GAME_HEIGHT * 0.85);
    rayGrad.addColorStop(0, `rgba(170, 240, 255, ${ray.alpha})`);
    rayGrad.addColorStop(1, "rgba(170, 240, 255, 0)");

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(ray.x - ray.width * 0.3, 0);
    ctx.lineTo(ray.x + ray.width * 0.3, 0);
    ctx.lineTo(ray.x + ray.width + sway, GAME_HEIGHT * 0.88);
    ctx.lineTo(ray.x - ray.width * 0.6 + sway, GAME_HEIGHT * 0.88);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Distant reef silhouettes
  for (const reef of distantReefs) {
    ctx.fillStyle = reef.color;
    ctx.beginPath();
    ctx.moveTo(reef.x, GAME_HEIGHT - 30);
    ctx.quadraticCurveTo(
      reef.x + reef.width * 0.5,
      GAME_HEIGHT - 30 - reef.height,
      reef.x + reef.width,
      GAME_HEIGHT - 30
    );
    ctx.closePath();
    ctx.fill();
  }

  // 3b. Mid-ground terraced reef shelves
  for (const shelf of reefShelves) {
    const shelfGrad = ctx.createLinearGradient(shelf.x, shelf.y, shelf.x, shelf.y + shelf.height);
    shelfGrad.addColorStop(0, "#1c4b68");
    shelfGrad.addColorStop(1, "#0b263b");
    ctx.fillStyle = shelfGrad;
    ctx.beginPath();
    ctx.roundRect(shelf.x - 8, shelf.y, shelf.width + 16, shelf.height, 12);
    ctx.fill();

    // Subtle rim light on top of shelf
    ctx.strokeStyle = "rgba(135, 225, 255, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(shelf.x, shelf.y + 1);
    ctx.lineTo(shelf.x + shelf.width, shelf.y + 1);
    ctx.stroke();
  }

  // 4. Sandy seabed
  const sandGrad = ctx.createLinearGradient(0, GAME_HEIGHT - 60, 0, GAME_HEIGHT);
  sandGrad.addColorStop(0, "#c2a878");
  sandGrad.addColorStop(1, "#8c734b");
  ctx.fillStyle = sandGrad;
  ctx.beginPath();
  ctx.moveTo(0, GAME_HEIGHT - 36);
  for (let x = 0; x <= GAME_WIDTH; x += 60) {
    const duneY = GAME_HEIGHT - 36 + Math.sin(x * 0.015) * 8;
    ctx.lineTo(x, duneY);
  }
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.lineTo(0, GAME_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // 4b. Seabed rocks
  for (const rock of rocks) {
    ctx.fillStyle = rock.color;
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y, rock.rx, rock.ry, 0, Math.PI, 0);
    ctx.fill();

    ctx.strokeStyle = rock.highlight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y, rock.rx - 2, rock.ry - 2, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // 4c. Glowing crystal formations
  for (const crystal of crystalFormations) {
    const pulse = 10 + Math.sin(game.time * 2.6 + crystal.phase) * 6;
    ctx.save();
    ctx.shadowColor = crystal.color;
    ctx.shadowBlur = pulse;
    ctx.fillStyle = crystal.color;

    for (let s = 0; s < crystal.shards; s++) {
      const offset = (s - (crystal.shards - 1) / 2) * 10 * crystal.scale;
      const height = (22 + (s % 2) * 12) * crystal.scale;
      const tilt = (s - (crystal.shards - 1) / 2) * 4;
      ctx.beginPath();
      ctx.moveTo(crystal.x + offset - 5 * crystal.scale, crystal.y);
      ctx.lineTo(crystal.x + offset + tilt, crystal.y - height);
      ctx.lineTo(crystal.x + offset + 5 * crystal.scale, crystal.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Swaying sea plants / kelp strands
  for (const kelp of kelpStrands) {
    ctx.strokeStyle = kelp.color;
    ctx.lineWidth = kelp.width;
    ctx.lineCap = "round";
    ctx.beginPath();
    let kx = kelp.x;
    let ky = kelp.baseY;
    ctx.moveTo(kx, ky);

    for (let s = 1; s <= kelp.segments; s++) {
      const sway = Math.sin(game.time * 1.8 + kelp.swayOffset + s * 0.5) * (s * 2.2);
      kx = kelp.x + sway;
      ky = kelp.baseY - s * kelp.segmentLength;
      ctx.lineTo(kx, ky);
    }
    ctx.stroke();
  }

  // 6. Glowing coral formations
  for (let i = 0; i < coralFormations.length; i++) {
    const coral = coralFormations[i];
    const glowPulse = 10 + Math.sin(game.time * 2.2 + i * 0.9) * 6;
    ctx.save();
    ctx.shadowColor = coral.color;
    ctx.shadowBlur = glowPulse;
    ctx.fillStyle = coral.color;
    if (coral.type === 0) {
      // Dome / brain coral
      ctx.beginPath();
      ctx.arc(coral.x, coral.y, coral.radius, Math.PI, 0);
      ctx.fill();
    } else if (coral.type === 1) {
      // Branching coral
      ctx.strokeStyle = coral.color;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(coral.x, coral.y);
      ctx.lineTo(coral.x, coral.y - coral.radius * 1.3);
      ctx.moveTo(coral.x, coral.y - coral.radius * 0.7);
      ctx.lineTo(coral.x - coral.radius * 0.55, coral.y - coral.radius * 1.2);
      ctx.moveTo(coral.x, coral.y - coral.radius * 0.85);
      ctx.lineTo(coral.x + coral.radius * 0.55, coral.y - coral.radius * 1.35);
      ctx.stroke();
    } else {
      // Tube / bellows coral
      for (let t = -1; t <= 1; t++) {
        const tx = coral.x + t * 11;
        const th = coral.radius * (1.1 - Math.abs(t) * 0.2);
        ctx.fillRect(tx - 4, coral.y - th, 8, th);
        ctx.beginPath();
        ctx.arc(tx, coral.y - th, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 7. Drifting bioluminescent particles
  for (const p of plankton) {
    const pulseAlpha = p.alpha * (0.65 + 0.35 * Math.sin(game.time * 2.5 + p.phase));
    ctx.fillStyle = `rgba(${p.tint}, ${pulseAlpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Rising bubbles & particles with specular highlight
  for (const pt of particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  for (const b of bubbles) {
    ctx.strokeStyle = `rgba(210, 245, 255, ${b.alpha})`;
    ctx.fillStyle = `rgba(210, 245, 255, ${b.alpha * 0.22})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Specular highlight
    ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.75})`;
    ctx.beginPath();
    ctx.arc(b.x - b.radius * 0.3, b.y - b.radius * 0.3, Math.max(0.8, b.radius * 0.22), 0, Math.PI * 2);
    ctx.fill();
  }

  // 8a. Draw Two-Node Bellows Network, Machinery, Unstable Tiles, Tide Barriers & Forge Hearths
  drawBellowsNetwork();
  drawMachinery();
  drawUnstableTiles();
  drawTideBarriers();
  drawForgeHearths();

  // 8b. Draw airflow streams, air bladders, bellows pulses & explorer during gameplay
  for (const stream of airflowStreams) {
    const alpha = Math.max(0, stream.life / stream.maxLife);
    const grad = ctx.createLinearGradient(stream.x, stream.y, stream.x, stream.y - stream.height);
    grad.addColorStop(0, `rgba(125, 249, 255, ${alpha * 0.35})`);
    grad.addColorStop(1, "rgba(125, 249, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(stream.x - stream.width / 2, stream.y - stream.height, stream.width, stream.height);

    // Animated current lines
    ctx.strokeStyle = `rgba(210, 252, 255, ${alpha * 0.7})`;
    ctx.lineWidth = 2;
    for (let l = -1; l <= 1; l++) {
      const lx = stream.x + l * 10;
      const offset = ((game.time * 180 + l * 35) % stream.height);
      ctx.beginPath();
      ctx.moveTo(lx, stream.y - offset);
      ctx.lineTo(lx, stream.y - Math.min(stream.height, offset + 22));
      ctx.stroke();
    }
  }

  for (const bladder of airBladders) {
    const ready = bladder.pressure >= 40;
    const activeHighlight = bladder.hovered || (game.state === "playing" && bladder.inRange);
    ctx.save();
    ctx.translate(bladder.x, bladder.y);
    ctx.scale(bladder.scaleX, bladder.scaleY);

    ctx.shadowColor = activeHighlight ? "#7df9ff" : ready ? "#38ef7d" : "#26735a";
    ctx.shadowBlur = activeHighlight ? 20 : 10;
    ctx.fillStyle = ready ? "#38ef7d" : "rgba(56, 239, 125, 0.4)";
    ctx.beginPath();
    ctx.ellipse(0, -bladder.radius * 0.7, bladder.radius * 0.85, bladder.radius, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(220, 255, 240, 0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Pressure indicator arc around bladder
    const pct = bladder.pressure / bladder.maxPressure;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bladder.x, bladder.y - bladder.radius * 0.7, bladder.radius + 7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ready ? "#7df9ff" : "#ff9f43";
    ctx.beginPath();
    ctx.arc(
      bladder.x,
      bladder.y - bladder.radius * 0.7,
      bladder.radius + 7,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * pct
    );
    ctx.stroke();

    // Prompt when player is in range or hovering
    if (game.state === "playing" && activeHighlight && ready) {
      ctx.fillStyle = "rgba(230, 250, 255, 0.9)";
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SPACE / CLICK", bladder.x, bladder.y - bladder.radius * 2 - 6);
      ctx.textAlign = "left";
    }
    ctx.restore();
  }

  for (const pulse of bellowsPulses) {
    const alpha = Math.max(0, pulse.life / pulse.maxLife);
    ctx.save();
    ctx.strokeStyle = `rgba(125, 249, 255, ${alpha})`;
    ctx.fillStyle = `rgba(125, 249, 255, ${alpha * 0.18})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (game.state === "playing") {
    drawPlayer();
  }

  // 9. Attractive & Readable HUD (shown during active gameplay)
  if (game.state === "playing") {
    drawHUD();
  }
}

// Main game loop
function gameLoop(timestamp) {
  if (!game.lastTimestamp) {
    game.lastTimestamp = timestamp;
  }
  const dt = Math.min((timestamp - game.lastTimestamp) / 1000, 0.05);
  game.lastTimestamp = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

// Menu & modal handlers
function showMainMenu() {
  game.state = "menu";
  mainMenu.classList.remove("hidden");
  instructionsModal.classList.add("hidden");
  aboutModal.classList.add("hidden");
  victoryModal.classList.add("hidden");
  failureModal.classList.add("hidden");
}

function triggerVictory() {
  game.state = "levelcomplete";
  playSound("victory");
  if (game.level === 1) {
    victorySubtitle.textContent = "LEVEL 1 COMPLETE";
    victoryTitle.textContent = "VICTORY!";
    continueBtn.classList.remove("hidden");
  } else {
    victorySubtitle.textContent = "LEVEL 2 COMPLETE — ABYSS MASTERED";
    victoryTitle.textContent = "ALL LEVELS CLEARED!";
    continueBtn.classList.add("hidden");
  }
  victoryStats.textContent = `Final Score: ${Math.floor(game.score)}  |  Time Left: ${Math.ceil(game.timeRemaining)}s`;
  victoryModal.classList.remove("hidden");
}

function triggerFailure(reason) {
  game.state = "gameover";
  playSound("failure");
  failureSubtitle.textContent = `LEVEL ${game.level} — REEF FORGE UNSTABLE`;
  failureReason.textContent = `${reason} (Score: ${Math.floor(game.score)})`;
  failureModal.classList.remove("hidden");
}

function updateTideBarriers(dt) {
  for (const b of tideBarriers) {
    b.timer = (b.timer + dt) % b.cycleTime;
    // 0..3.0s: open (safe passage), 3.0..4.2s: warning, 4.2..7.0s: closed (blocked)
    if (b.timer < 3.0) {
      b.state = "open";
      b.fillRatio += (0 - b.fillRatio) * Math.min(1, dt * 8);
    } else if (b.timer < 4.2) {
      b.state = "warning";
      b.fillRatio += (0.25 - b.fillRatio) * Math.min(1, dt * 6);
    } else {
      b.state = "closed";
      b.fillRatio += (1 - b.fillRatio) * Math.min(1, dt * 10);
    }

    // Collision detection when barrier is closed
    if (b.state === "closed" && b.fillRatio > 0.65) {
      const halfW = b.width / 2 + 16;
      if (player.y >= b.topY && player.y <= b.bottomY && Math.abs(player.x - b.x) < halfW) {
        if (player.x < b.x) {
          player.x = b.x - halfW;
        } else {
          player.x = b.x + halfW;
        }
        player.vx = 0;
      }
    }
  }
}

function drawTideBarriers() {
  for (const b of tideBarriers) {
    const fullH = b.bottomY - b.topY;
    const currentH = fullH * b.fillRatio;

    ctx.save();
    // Safe passage guide rails
    ctx.strokeStyle =
      b.state === "open" ? "rgba(56, 239, 125, 0.35)" : b.state === "warning" ? "rgba(255, 195, 65, 0.55)" : "rgba(255, 107, 107, 0.45)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x, b.topY);
    ctx.lineTo(b.x, b.bottomY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated calcified coral wall
    if (currentH > 2) {
      ctx.shadowColor = b.state === "warning" ? "#ff9f43" : "#e0f7fa";
      ctx.shadowBlur = 12;
      ctx.fillStyle = b.state === "warning" ? "rgba(255, 195, 80, 0.75)" : "rgba(215, 235, 245, 0.88)";
      ctx.strokeStyle = "#7df9ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(b.x - b.width / 2, b.bottomY - currentH, b.width, currentH, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Status label above barrier
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.font = "bold 10px 'Segoe UI', sans-serif";
    ctx.fillStyle = b.state === "open" ? "#38ef7d" : b.state === "warning" ? "#ff9f43" : "#ff6b6b";
    const label = b.state === "open" ? "SAFE PASSAGE" : b.state === "warning" ? "CALCIFYING!" : "BLOCKED";
    ctx.fillText(label, b.x, b.topY - 8);
    ctx.textAlign = "left";
    ctx.restore();
  }
}

function updateUnstableTiles(dt) {
  const footX = player.x;
  const footY = player.y + 25;

  for (const tile of unstableTiles) {
    if (tile.state === "crumbled") continue;

    // Collision detection: check if player's feet step on the tile
    const onTile =
      footX >= tile.x &&
      footX <= tile.x + tile.width &&
      footY >= tile.y - 6 &&
      footY <= tile.y + tile.height + 6;

    if (onTile && tile.state === "solid") {
      tile.state = "shaking";
    }

    if (tile.state === "shaking") {
      tile.timer -= dt;
      if (tile.timer <= 0) {
        tile.timer = 0;
        tile.state = "crumbled";
        playSound("crumble");
        spawnParticles(tile.x + tile.width / 2, tile.y + 8, "#ff9f43", 10);
      }
    }
  }
}

function drawUnstableTiles() {
  for (const tile of unstableTiles) {
    if (tile.state === "crumbled") {
      // Faint outline showing unavailable crumbled slot
      ctx.strokeStyle = "rgba(255, 107, 107, 0.2)";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(tile.x, tile.y, tile.width, tile.height);
      ctx.setLineDash([]);
      continue;
    }

    const shakeX = tile.state === "shaking" ? Math.sin(game.time * 48) * 3 : 0;
    const pct = tile.timer / tile.maxTimer;

    ctx.save();
    ctx.fillStyle = tile.state === "shaking" ? (pct < 0.4 ? "#ff4d4d" : "#ff9f43") : "#3b6978";
    ctx.strokeStyle = tile.state === "shaking" ? "#ffeaa7" : "#7df9ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tile.x + shakeX, tile.y, tile.width, tile.height, 4);
    ctx.fill();
    ctx.stroke();

    // Warning countdown bar on shaking tile
    if (tile.state === "shaking") {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(tile.x + shakeX + 6, tile.y + 5, tile.width - 12, 5);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(tile.x + shakeX + 6, tile.y + 5, (tile.width - 12) * pct, 5);
    }
    ctx.restore();
  }
}

function drawMachinery() {
  for (const m of machinery) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(game.time * m.speed);
    ctx.strokeStyle = "#7df9ff";
    ctx.fillStyle = "#183b56";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Turbine blades
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(m.radius - 3, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawForgeHearths() {
  ctx.save();
  for (let i = 0; i < forgeHearths.length; i++) {
    const hearth = forgeHearths[i];
    const node = bellowsNetwork.nodes[i];
    // Link pipe from bellows node down to forge hearth
    ctx.strokeStyle = "rgba(255, 160, 80, 0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(node.x, node.y + 24);
    ctx.lineTo(hearth.x, hearth.y - 10);
    ctx.stroke();

    // Stone forge hearth basin
    ctx.fillStyle = "#1c2d3d";
    ctx.strokeStyle = "#45637d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(hearth.x - 28, hearth.y - 8, 56, 20, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing fire animation (scales with temperature)
    const intensity = (hearth.temperature - 20) / (hearth.maxTemp - 20);
    const flameH = 14 + intensity * 28 + Math.sin(game.time * 12 + hearth.x) * 4;
    const flameW = 12 + intensity * 10;

    ctx.save();
    ctx.shadowColor = "#ff6b35";
    ctx.shadowBlur = 12 + intensity * 20;

    // Outer flame
    ctx.fillStyle = `rgba(255, ${Math.round(110 - intensity * 40)}, 30, 0.9)`;
    ctx.beginPath();
    ctx.moveTo(hearth.x - flameW, hearth.y - 8);
    ctx.quadraticCurveTo(hearth.x, hearth.y - 8 - flameH * 1.2, hearth.x + flameW, hearth.y - 8);
    ctx.closePath();
    ctx.fill();

    // Inner bright core
    ctx.fillStyle = "rgba(255, 235, 140, 0.95)";
    ctx.beginPath();
    ctx.moveTo(hearth.x - flameW * 0.5, hearth.y - 8);
    ctx.quadraticCurveTo(hearth.x, hearth.y - 8 - flameH * 0.75, hearth.x + flameW * 0.5, hearth.y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Separate temperature gauge next to hearth
    const gx = hearth.x + 36;
    const gy = hearth.y - 36;
    const gh = 44;
    const fillH = gh * (hearth.temperature / hearth.maxTemp);

    ctx.fillStyle = "rgba(10, 25, 40, 0.85)";
    ctx.strokeStyle = "rgba(180, 230, 255, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(gx, gy, 10, gh, 4);
    ctx.fill();
    ctx.stroke();

    const tempColor = hearth.temperature > 75 ? "#ff4d4d" : hearth.temperature > 45 ? "#ff9f43" : "#48dbfb";
    ctx.fillStyle = tempColor;
    ctx.beginPath();
    ctx.roundRect(gx + 1.5, gy + gh - fillH + 1.5, 7, Math.max(2, fillH - 3), 3);
    ctx.fill();

    // Hearth label & temperature readout + overheat/cold status
    ctx.fillStyle = hearth.overheated ? "#ff4d4d" : hearth.cold ? "#48dbfb" : "#e6f7ff";
    ctx.font = "bold 10px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    const stateTag = hearth.overheated ? " [OVERHEAT!]" : hearth.cold ? " [COLD]" : "";
    ctx.fillText(`${hearth.label}: ${Math.round(hearth.temperature)}°C${stateTag}`, hearth.x, hearth.y + 24);
  }
  ctx.textAlign = "left";
  ctx.restore();
}

function getNearestNode(x, y) {
  let best = bellowsNetwork.nodes[0];
  let bestDist = Infinity;
  for (const node of bellowsNetwork.nodes) {
    const d = Math.hypot(x - node.x, y - node.y);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best;
}

function drawBellowsNetwork() {
  const { nodes, airflowDirection, active } = bellowsNetwork;

  ctx.save();

  // Feeder tubes from air bladders to their nearest node
  ctx.strokeStyle = "rgba(94, 242, 255, 0.22)";
  ctx.lineWidth = 3;
  for (const bladder of airBladders) {
    const targetNode = getNearestNode(bladder.x, bladder.y);
    ctx.beginPath();
    ctx.moveTo(bladder.x, bladder.y - 12);
    ctx.quadraticCurveTo(bladder.x, targetNode.y + 40, targetNode.x, targetNode.y);
    ctx.stroke();
  }

  // Conduits between connected chambers (A <-> C <-> B)
  ctx.strokeStyle = active ? "rgba(56, 239, 125, 0.65)" : "rgba(94, 242, 255, 0.35)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(nodes[0].x, nodes[0].y);
  for (let i = 1; i < nodes.length; i++) {
    ctx.lineTo(nodes[i].x, nodes[i].y);
  }
  ctx.stroke();

  // Airflow direction label
  const midX = GAME_WIDTH / 2;
  const dirLabel =
    airflowDirection === 1 ? "AIRFLOW: A → C → B" : airflowDirection === -1 ? "AIRFLOW: B → C → A" : "AIRFLOW: BALANCED";
  ctx.fillStyle = "rgba(220, 250, 255, 0.85)";
  ctx.font = "bold 11px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(dirLabel, midX, nodes[1].y - 34);

  // Draw all 3 chamber nodes with pressure levels
  for (const node of nodes) {
    const pct = Math.round(node.pressure);
    ctx.shadowColor = active ? "#38ef7d" : "#48dbfb";
    ctx.shadowBlur = active ? 18 : 10;
    ctx.fillStyle = "#0b2e47";
    ctx.strokeStyle = active ? "#38ef7d" : "#48dbfb";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(node.x, node.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px 'Segoe UI', sans-serif";
    ctx.fillText(node.label, node.x, node.y - 3);
    ctx.fillStyle = "#9ef0ff";
    ctx.font = "bold 12px 'Segoe UI', sans-serif";
    ctx.fillText(`${pct}%`, node.x, node.y + 12);
  }

  ctx.textAlign = "left";
  ctx.restore();
}

function drawPlayer() {
  const bobY = player.isMoving ? Math.sin(player.walkCycle * 2) * 2 : Math.sin(player.bobPhase) * 3;
  const legSwing = player.isMoving ? Math.sin(player.walkCycle) * 8 : 0;
  const armSwing = player.isMoving ? Math.sin(player.walkCycle + Math.PI) * 7 : Math.sin(player.bobPhase) * 2;

  ctx.save();
  ctx.translate(player.x, player.y + bobY);
  ctx.scale(player.facing, 1);

  // Soft underwater glow around explorer
  ctx.shadowColor = "rgba(94, 242, 255, 0.35)";
  ctx.shadowBlur = 14;

  // Oxygen tank on back
  ctx.fillStyle = "#cfd8dc";
  ctx.strokeStyle = "#546e7a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-16, -12, 9, 22, 4);
  ctx.fill();
  ctx.stroke();

  // Back leg
  ctx.strokeStyle = "#1e3c52";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-3, 12);
  ctx.lineTo(-4 - legSwing * 0.6, 25);
  ctx.stroke();

  // Front leg
  ctx.strokeStyle = "#2b5470";
  ctx.beginPath();
  ctx.moveTo(3, 12);
  ctx.lineTo(4 + legSwing * 0.6, 25);
  ctx.stroke();

  // Diving suit torso
  ctx.fillStyle = "#ff8c42";
  ctx.beginPath();
  ctx.roundRect(-10, -10, 20, 24, 7);
  ctx.fill();

  // Suit chest light
  ctx.fillStyle = "#5ef2ff";
  ctx.beginPath();
  ctx.arc(4, 0, 3, 0, Math.PI * 2);
  ctx.fill();

  // Articulated arm
  ctx.strokeStyle = "#ffb36b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(8 + armSwing * 0.5, 8);
  ctx.stroke();

  // Diving helmet
  ctx.fillStyle = "#e0f7fa";
  ctx.strokeStyle = "#4dd0e1";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -18, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing visor
  ctx.fillStyle = "#083a59";
  ctx.beginPath();
  ctx.roundRect(1, -23, 10, 9, 4);
  ctx.fill();

  ctx.fillStyle = "rgba(125, 249, 255, 0.85)";
  ctx.beginPath();
  ctx.roundRect(3, -21, 6, 4, 2);
  ctx.fill();

  ctx.restore();
}

function drawHUD() {
  ctx.save();

  // Top-left panel: Title, Score, Air Pressure & Airflow Status
  ctx.fillStyle = "rgba(6, 26, 44, 0.76)";
  ctx.strokeStyle = "rgba(110, 225, 255, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(14, 12, 310, 88, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px 'Segoe UI', sans-serif";
  ctx.fillText(game.level === 2 ? "CORAL BELLOWS — LVL 2" : "CORAL BELLOWS — LVL 1", 26, 33);

  ctx.fillStyle = "#9ef0ff";
  ctx.font = "bold 13px 'Segoe UI', sans-serif";
  ctx.fillText(`Score: ${Math.floor(game.score)}`, 235, 33);

  const pA = Math.round(bellowsNetwork.nodes[0].pressure);
  const pC = Math.round(bellowsNetwork.nodes[1].pressure);
  const pB = Math.round(bellowsNetwork.nodes[2].pressure);
  ctx.fillStyle = "#d6f1ff";
  ctx.font = "12px 'Segoe UI', sans-serif";
  ctx.fillText(`Air Pressure:  A ${pA}%  |  C ${pC}%  |  B ${pB}%`, 26, 55);

  const netStatus = bellowsNetwork.active ? "ACTIVE" : "STANDBY";
  const flowDir =
    bellowsNetwork.airflowDirection === 1 ? "A → B" : bellowsNetwork.airflowDirection === -1 ? "B → A" : "BALANCED";
  ctx.fillStyle = bellowsNetwork.active ? "#38ef7d" : "#ff9f43";
  ctx.font = "bold 12px 'Segoe UI', sans-serif";
  ctx.fillText(`Airflow: ${flowDir}  |  Network: ${netStatus}`, 26, 77);

  // Top-center: 60-second Countdown Timer
  const secs = Math.ceil(game.timeRemaining);
  const timerColor = secs <= 10 ? "#ff4d4d" : secs <= 20 ? "#ff9f43" : "#7df9ff";
  ctx.fillStyle = "rgba(6, 26, 44, 0.82)";
  ctx.strokeStyle = timerColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(GAME_WIDTH / 2 - 58, 12, 116, 44, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#b8e9ff";
  ctx.font = "bold 10px 'Segoe UI', sans-serif";
  ctx.fillText("TIME LEFT", GAME_WIDTH / 2, 26);
  ctx.fillStyle = timerColor;
  ctx.font = "bold 18px 'Segoe UI', sans-serif";
  ctx.fillText(`${secs}s`, GAME_WIDTH / 2, 47);
  ctx.textAlign = "left";

  // Top-right panel: Hearth Temperatures, Player Status & Forge Sync
  ctx.fillStyle = "rgba(6, 26, 44, 0.76)";
  ctx.strokeStyle = "rgba(110, 225, 255, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(GAME_WIDTH - 324, 12, 310, 88, 10);
  ctx.fill();
  ctx.stroke();

  const rx = GAME_WIDTH - 310;
  const tA = Math.round(forgeHearths[0].temperature);
  const tC = Math.round(forgeHearths[1].temperature);
  const tB = Math.round(forgeHearths[2].temperature);
  const targetRange = game.level === 2 ? "60-80°C" : "55-85°C";
  ctx.fillStyle = "#e6f7ff";
  ctx.font = "bold 12px 'Segoe UI', sans-serif";
  ctx.fillText(`Hearths: A ${tA}°C | C ${tC}°C | B ${tB}°C (${targetRange})`, rx, 32);

  const playerState = player.isMoving ? "SWIMMING" : "IDLE";
  ctx.fillStyle = "#9ef0ff";
  ctx.font = "12px 'Segoe UI', sans-serif";
  ctx.fillText(`Player: ${playerState}  |  Energy: ${Math.round(game.bellowsEnergy)}%`, rx, 53);

  // Forge Sync progress bar
  const barW = 282;
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.beginPath();
  ctx.roundRect(rx, 66, barW, 14, 5);
  ctx.fill();

  ctx.fillStyle = "#38ef7d";
  ctx.beginPath();
  ctx.roundRect(rx, 66, barW * (game.levelProgress / 100), 14, 5);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 10px 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`FORGE SYNC: ${Math.round(game.levelProgress)}%`, rx + barW / 2, 77);
  ctx.textAlign = "left";

  ctx.restore();
}

function startGame(level = 1) {
  game.state = "playing";
  game.level = level;
  game.score = level === 1 ? 0 : game.score;
  game.bellowsEnergy = game.maxEnergy;
  game.levelProgress = 0;
  game.timeRemaining = level === 2 ? 45 : 60;
  initEnvironment();
  for (const n of bellowsNetwork.nodes) n.pressure = 40;
  bellowsNetwork.valveBias = 0;
  for (const h of forgeHearths) {
    h.temperature = 58;
    h.overheated = false;
    h.cold = false;
  }
  player.x = GAME_WIDTH / 2;
  player.y = GAME_HEIGHT - 68;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  mainMenu.classList.add("hidden");
  instructionsModal.classList.add("hidden");
  aboutModal.classList.add("hidden");
  victoryModal.classList.add("hidden");
  failureModal.classList.add("hidden");
}

continueBtn.addEventListener("click", () => startGame(2));
playAgainBtn.addEventListener("click", () => startGame(game.level));
retryBtn.addEventListener("click", () => startGame(game.level));
victoryMenuBtn.addEventListener("click", showMainMenu);
failureMenuBtn.addEventListener("click", showMainMenu);

startBtn.addEventListener("click", () => {
  playSound("click");
  startGame(1);
});

instructionsBtn.addEventListener("click", () => {
  playSound("click");
  mainMenu.classList.add("hidden");
  instructionsModal.classList.remove("hidden");
});

aboutBtn.addEventListener("click", () => {
  playSound("click");
  mainMenu.classList.add("hidden");
  aboutModal.classList.remove("hidden");
});

closeInstructionsBtn.addEventListener("click", () => {
  playSound("click");
  showMainMenu();
});
closeAboutBtn.addEventListener("click", () => {
  playSound("click");
  showMainMenu();
});

// Input listeners
window.addEventListener("keydown", (e) => {
  input.keys.add(e.code);
  if (e.code === "Escape" && (game.state === "playing" || game.state === "levelcomplete" || game.state === "gameover")) {
    showMainMenu();
  }
  if (e.code === "Enter" && (game.state === "levelcomplete" || game.state === "gameover")) {
    startGame(game.level);
  }
  if ((e.code === "Space" || e.code === "KeyE") && game.state === "playing") {
    e.preventDefault();
    for (const bladder of airBladders) {
      if (bladder.inRange && compressBladder(bladder)) {
        break;
      }
    }
  }
  if (game.state === "playing") {
    if (e.code === "Digit1" || e.code === "KeyQ") bellowsNetwork.valveBias = -1;
    if (e.code === "Digit2" || e.code === "KeyR") bellowsNetwork.valveBias = 1;
    if (e.code === "Digit3" || e.code === "KeyB") bellowsNetwork.valveBias = 0;
  }
});

window.addEventListener("keyup", (e) => {
  input.keys.delete(e.code);
});

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  input.mouseX = ((e.clientX - rect.left) / rect.width) * GAME_WIDTH;
  input.mouseY = ((e.clientY - rect.top) / rect.height) * GAME_HEIGHT;
});

function compressBladder(bladder) {
  if (bladder.pressure < 40) return false;

  bladder.pressure = 0;
  bladder.scaleX = 1.4;
  bladder.scaleY = 0.55;
  game.score += 10;
  game.bellowsEnergy = Math.min(game.maxEnergy, game.bellowsEnergy + 20);

  // Pump pressure into the nearest connected network node
  const targetNode = getNearestNode(bladder.x, bladder.y);
  targetNode.pressure = Math.min(targetNode.maxPressure, targetNode.pressure + 35);
  playSound("compress");
  spawnParticles(bladder.x, bladder.y - 16, "#7df9ff", 8);

  airflowStreams.push({
    x: bladder.x,
    y: bladder.y - 14,
    width: 38,
    height: 180,
    life: 1.6,
    maxLife: 1.6,
  });

  for (let i = 0; i < 6; i++) {
    bubbles.push({
      x: bladder.x + randomRange(-10, 10),
      y: bladder.y - 16,
      radius: randomRange(3, 7),
      speedY: randomRange(75, 125),
      wobbleAmp: randomRange(8, 18),
      wobbleFreq: randomRange(2, 4),
      phase: randomRange(0, Math.PI * 2),
      alpha: 0.8,
    });
  }
  return true;
}

function activateBellowsAt(targetX, targetY) {
  // Check if clicking Node A, C, or B to route airflow
  if (Math.hypot(targetX - bellowsNetwork.nodes[0].x, targetY - bellowsNetwork.nodes[0].y) <= 28) {
    bellowsNetwork.valveBias = -1;
    return;
  }
  if (Math.hypot(targetX - bellowsNetwork.nodes[1].x, targetY - bellowsNetwork.nodes[1].y) <= 28) {
    bellowsNetwork.valveBias = 0;
    return;
  }
  if (Math.hypot(targetX - bellowsNetwork.nodes[2].x, targetY - bellowsNetwork.nodes[2].y) <= 28) {
    bellowsNetwork.valveBias = 1;
    return;
  }

  // Check if clicking an air bladder directly
  for (const bladder of airBladders) {
    const dist = Math.hypot(targetX - bladder.x, targetY - (bladder.y - 12));
    if (dist <= bladder.radius + 16) {
      compressBladder(bladder);
      return;
    }
  }

  // Otherwise fire an explorer bellows pulse toward the mouse cursor
  if (game.bellowsEnergy >= 15) {
    game.bellowsEnergy -= 15;
    playSound("pulse");
    const angle = Math.atan2(targetY - player.y, targetX - player.x);
    bellowsPulses.push({
      x: player.x + Math.cos(angle) * 20,
      y: player.y + Math.sin(angle) * 20,
      vx: Math.cos(angle) * 260,
      vy: Math.sin(angle) * 260,
      radius: 10,
      life: 0.55,
      maxLife: 0.55,
    });
  }
}

canvas.addEventListener("mousedown", () => {
  input.mouseDown = true;
  if (game.state === "playing") {
    activateBellowsAt(input.mouseX, input.mouseY);
  }
});

window.addEventListener("mouseup", () => {
  input.mouseDown = false;
});

// Start
initEnvironment();
requestAnimationFrame(gameLoop);
