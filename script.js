// CORAL BELLOWS - 2D HTML5 Canvas Game
// Canvas setup, game variables, and basic underwater reef environment

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Logical canvas dimensions
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

// Game state & core variables
const game = {
  state: "menu", // "menu" | "playing" | "paused" | "gameover"
  score: 0,
  bellowsEnergy: 100,
  maxEnergy: 100,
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
const kelpStrands = [];
const coralFormations = [];
const bubbles = [];
const plankton = [];

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

// Initialize underwater reef environment
function initEnvironment() {
  lightRays.length = 0;
  distantReefs.length = 0;
  kelpStrands.length = 0;
  coralFormations.length = 0;
  bubbles.length = 0;
  plankton.length = 0;

  // Volumetric surface light rays
  for (let i = 0; i < 6; i++) {
    lightRays.push({
      x: 90 + i * 165 + randomRange(-30, 30),
      width: randomRange(55, 110),
      alpha: randomRange(0.04, 0.09),
      speed: randomRange(0.25, 0.55),
      phase: randomRange(0, Math.PI * 2),
    });
  }

  // Distant reef silhouettes
  for (let i = 0; i < 9; i++) {
    distantReefs.push({
      x: i * 125 - 30,
      width: randomRange(90, 150),
      height: randomRange(75, 155),
      color: i % 2 === 0 ? "rgba(9, 44, 68, 0.7)" : "rgba(12, 54, 80, 0.6)",
    });
  }

  // Swaying kelp strands
  for (let i = 0; i < 14; i++) {
    kelpStrands.push({
      x: randomRange(30, GAME_WIDTH - 30),
      baseY: GAME_HEIGHT - randomRange(28, 46),
      segments: Math.floor(randomRange(6, 10)),
      segmentLength: randomRange(16, 22),
      swayOffset: randomRange(0, Math.PI * 2),
      color: i % 2 === 0 ? "#137a63" : "#1a936f",
    });
  }

  // Foreground coral formations
  const coralPalette = ["#ff6b6b", "#ff9f43", "#f368e0", "#48dbfb", "#ff7f50"];
  for (let i = 0; i < 10; i++) {
    coralFormations.push({
      x: 60 + i * 94 + randomRange(-18, 18),
      y: GAME_HEIGHT - randomRange(24, 38),
      radius: randomRange(20, 36),
      type: i % 3, // 0: dome/brain, 1: branching, 2: tube/bellows
      color: coralPalette[i % coralPalette.length],
    });
  }

  // Rising bubbles
  for (let i = 0; i < 28; i++) {
    bubbles.push(createBubble(true));
  }

  // Drifting plankton particles
  for (let i = 0; i < 45; i++) {
    plankton.push({
      x: randomRange(0, GAME_WIDTH),
      y: randomRange(0, GAME_HEIGHT - 40),
      size: randomRange(1, 2.5),
      speedX: randomRange(-8, 12),
      speedY: randomRange(-4, 4),
      alpha: randomRange(0.2, 0.55),
      phase: randomRange(0, Math.PI * 2),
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

// Update environment & game state
function update(dt) {
  game.time += dt;

  // Update bubbles
  for (let i = 0; i < bubbles.length; i++) {
    const b = bubbles[i];
    b.y -= b.speedY * dt;
    b.x += Math.sin(game.time * b.wobbleFreq + b.phase) * b.wobbleAmp * dt;

    if (b.y < -12) {
      bubbles[i] = createBubble(false);
    }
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
  // 1. Ocean water gradient
  const waterGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  waterGrad.addColorStop(0, "#0e5a7d");
  waterGrad.addColorStop(0.45, "#083a59");
  waterGrad.addColorStop(1, "#041c30");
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

  // 5. Swaying kelp strands
  for (const kelp of kelpStrands) {
    ctx.strokeStyle = kelp.color;
    ctx.lineWidth = 6;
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

  // 7. Drifting plankton
  for (const p of plankton) {
    ctx.fillStyle = `rgba(190, 248, 255, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Rising bubbles
  for (const b of bubbles) {
    ctx.strokeStyle = `rgba(210, 245, 255, ${b.alpha})`;
    ctx.fillStyle = `rgba(210, 245, 255, ${b.alpha * 0.25})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 9. Minimal HUD (shown during active gameplay)
  if (game.state === "playing") {
    ctx.fillStyle = "rgba(230, 247, 255, 0.9)";
    ctx.font = "bold 20px 'Segoe UI', sans-serif";
    ctx.fillText("CORAL BELLOWS", 24, 36);

    ctx.fillStyle = "rgba(180, 232, 255, 0.75)";
    ctx.font = "14px 'Segoe UI', sans-serif";
    ctx.fillText(`Score: ${game.score}  |  Press ESC for Menu`, 24, 60);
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
}

function startGame() {
  game.state = "playing";
  game.score = 0;
  game.bellowsEnergy = game.maxEnergy;
  mainMenu.classList.add("hidden");
  instructionsModal.classList.add("hidden");
  aboutModal.classList.add("hidden");
}

startBtn.addEventListener("click", startGame);

instructionsBtn.addEventListener("click", () => {
  mainMenu.classList.add("hidden");
  instructionsModal.classList.remove("hidden");
});

aboutBtn.addEventListener("click", () => {
  mainMenu.classList.add("hidden");
  aboutModal.classList.remove("hidden");
});

closeInstructionsBtn.addEventListener("click", showMainMenu);
closeAboutBtn.addEventListener("click", showMainMenu);

// Input listeners
window.addEventListener("keydown", (e) => {
  input.keys.add(e.code);
  if (e.code === "Escape" && game.state === "playing") {
    showMainMenu();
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

canvas.addEventListener("mousedown", () => {
  input.mouseDown = true;
});

window.addEventListener("mouseup", () => {
  input.mouseDown = false;
});

// Start
initEnvironment();
requestAnimationFrame(gameLoop);
