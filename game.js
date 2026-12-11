/* ==========================================================================
   Beacon Prism Interferometer — Phase 1 Core Engine
   Vanilla HTML5 Canvas + Resource Management Foundation
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Canvas & DOM References
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudLevelName = document.getElementById("hudLevelName");
  const energyValueEl = document.getElementById("energyValue");
  const energyBarEl = document.getElementById("energyBar");
  const resonanceValueEl = document.getElementById("resonanceValue");
  const resonanceBarEl = document.getElementById("resonanceBar");
  const alignmentBadgeEl = document.getElementById("alignmentBadge");

  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");
  const overlayStartBtn = document.getElementById("overlayStartBtn");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const winRestartBtn = document.getElementById("winRestartBtn");
  const loseRestartBtn = document.getElementById("loseRestartBtn");

  const startOverlay = document.getElementById("startOverlay");
  const winOverlay = document.getElementById("winOverlay");
  const loseOverlay = document.getElementById("loseOverlay");
  const winTitleEl = document.getElementById("winTitle");
  const winMessageEl = document.getElementById("winMessage");
  const loseMessageEl = document.getElementById("loseMessage");

  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));

  // Logical canvas dimensions (matched to <canvas width="1120" height="560">)
  const WORLD_WIDTH = canvas.width;
  const WORLD_HEIGHT = canvas.height;

  // --------------------------------------------------------------------------
  // 2. Five Level-Selection Configurations (Additive-ready for future phases)
  // --------------------------------------------------------------------------
  const LEVELS = [
    {
      id: 1,
      name: "Lighthouse Lens",
      description: "Calibrate the primary coastal prism splitters.",
      energyDrain: 3.4,
      misalignPenalty: 2.2,
      chargeRate: 18,
      fogIntensity: 0.15,
      stormIntensity: 0,
      nodeTargets: [1, 2],
      nodeStart: [0, 0],
      driftInterval: 0 // No phase drift on Level 1
    },
    {
      id: 2,
      name: "Sea-Fog Challenge",
      description: "Dense coastal fog dampens beam transmission.",
      energyDrain: 4.0,
      misalignPenalty: 2.8,
      chargeRate: 16,
      fogIntensity: 0.52,
      stormIntensity: 0,
      nodeTargets: [2, 3],
      nodeStart: [0, 1],
      driftInterval: 0
    },
    {
      id: 3,
      name: "Prism Network",
      description: "Higher frequency splitters require rapid tuning.",
      energyDrain: 4.5,
      misalignPenalty: 3.2,
      chargeRate: 15,
      fogIntensity: 0.28,
      stormIntensity: 0.15,
      nodeTargets: [3, 1],
      nodeStart: [1, 3],
      driftInterval: 11 // Nodes subtly drift after 11s
    },
    {
      id: 4,
      name: "Storm Channel",
      description: "Gale winds and squalls destabilize prism alignment.",
      energyDrain: 5.0,
      misalignPenalty: 3.8,
      chargeRate: 14,
      fogIntensity: 0.35,
      stormIntensity: 0.65,
      nodeTargets: [2, 2],
      nodeStart: [0, 3],
      driftInterval: 8.5
    },
    {
      id: 5,
      name: "Final Beacon",
      description: "Full-power Fresnel resonance under maximum storm load.",
      energyDrain: 5.6,
      misalignPenalty: 4.2,
      chargeRate: 13,
      fogIntensity: 0.42,
      stormIntensity: 0.9,
      nodeTargets: [1, 3],
      nodeStart: [3, 0],
      driftInterval: 7.0
    }
  ];

  // --------------------------------------------------------------------------
  // 3. Static Environment Geometry (Rocky Platforms & Stars)
  // --------------------------------------------------------------------------
  const PLATFORMS = [
    // Left lighthouse cliff
    { x: 30, y: 405, w: 230, h: 155, type: "cliff" },
    // Lower-left stepping rock
    { x: 290, y: 445, w: 170, h: 115, type: "rock" },
    // Center elevated prism platform
    { x: 485, y: 365, w: 185, h: 32, type: "bridge" },
    // Lower-right stepping rock
    { x: 690, y: 430, w: 175, h: 130, type: "rock" },
    // Right receiver cliff
    { x: 895, y: 385, w: 205, h: 175, type: "cliff" }
  ];

  // Pre-generate decorative background stars
  const STARS = Array.from({ length: 65 }, (_, i) => ({
    x: ((i * 173) % (WORLD_WIDTH - 40)) + 20,
    y: ((i * 97) % 240) + 18,
    size: (i % 3 === 0 ? 2 : 1.2),
    twinkleOffset: i * 0.7
  }));

  // Pre-generate rain drops for storm levels
  const RAINDROPS = Array.from({ length: 90 }, (_, i) => ({
    x: (i * 47) % WORLD_WIDTH,
    y: (i * 83) % WORLD_HEIGHT,
    len: 12 + (i % 10),
    speed: 380 + (i % 5) * 45
  }));

  // --------------------------------------------------------------------------
  // 4. Game State
  // --------------------------------------------------------------------------
  const state = {
    mode: "idle", // "idle" | "playing" | "won" | "lost"
    currentLevelIndex: 0,
    time: 0,
    energy: 100,
    resonance: 0,
    alignment: 0,
    driftTimer: 0,
    floatingTexts: [],

    player: {
      x: 340,
      y: 390,
      w: 28,
      h: 42,
      vx: 0,
      vy: 0,
      speed: 255,
      jumpForce: 495,
      onGround: false,
      facing: 1,
      walkCycle: 0
    },

    // Interferometer components
    emitter: { x: 185, y: 332 },
    receiver: { x: 1005, y: 315 },
    nodes: [
      {
        id: "A",
        label: "Splitter A",
        x: 375,
        y: 380,
        radius: 22,
        phase: 0,
        targetPhase: 1,
        hovered: false
      },
      {
        id: "B",
        label: "Splitter B",
        x: 775,
        y: 365,
        radius: 22,
        phase: 0,
        targetPhase: 2,
        hovered: false
      }
    ]
  };

  // Input tracking
  const keys = {
    left: false,
    right: false,
    jump: false
  };

  const mouse = {
    x: 0,
    y: 0
  };

  // --------------------------------------------------------------------------
  // 5. Level Setup & State Transitions
  // --------------------------------------------------------------------------
  function loadLevel(index, autoStart) {
    const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    state.currentLevelIndex = safeIndex;
    const lvl = LEVELS[safeIndex];

    // Reset resource meters
    state.energy = 100;
    state.resonance = 0;
    state.driftTimer = 0;
    state.floatingTexts = [];

    // Reset player on stepping rock near Splitter A
    state.player.x = 325;
    state.player.y = 395;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.onGround = false;
    state.player.facing = 1;

    // Reset the two wave-splitter nodes
    state.nodes[0].phase = lvl.nodeStart[0];
    state.nodes[0].targetPhase = lvl.nodeTargets[0];
    state.nodes[1].phase = lvl.nodeStart[1];
    state.nodes[1].targetPhase = lvl.nodeTargets[1];

    updateAlignment();
    updateHUD();
    updateLevelButtons();

    hudLevelName.textContent = `Level ${lvl.id}: ${lvl.name}`;

    if (autoStart) {
      startGame();
    } else {
      state.mode = "idle";
      showOverlay(startOverlay);
    }
  }

  function startGame() {
    state.mode = "playing";
    hideAllOverlays();
  }

  function restartLevel() {
    loadLevel(state.currentLevelIndex, true);
  }

  function triggerWin() {
    state.mode = "won";
    const lvl = LEVELS[state.currentLevelIndex];
    winTitleEl.textContent = `Level ${lvl.id} Stabilized!`;
    winMessageEl.textContent =
      state.currentLevelIndex < LEVELS.length - 1
        ? `${lvl.name} interferometer locked at 100% resonance with ${Math.ceil(state.energy)}% energy remaining.`
        : `All coastal beacons are synchronized! The Final Beacon shines across the sea.`;

    nextLevelBtn.style.display =
      state.currentLevelIndex < LEVELS.length - 1 ? "inline-flex" : "none";
    showOverlay(winOverlay);
  }

  function triggerLose() {
    state.mode = "lost";
    const lvl = LEVELS[state.currentLevelIndex];
    loseMessageEl.textContent = `Prism Energy depleted on ${lvl.name}. Tune both wave-splitters quickly to sustain resonance.`;
    showOverlay(loseOverlay);
  }

  function showOverlay(target) {
    hideAllOverlays();
    target.classList.remove("hidden");
  }

  function hideAllOverlays() {
    startOverlay.classList.add("hidden");
    winOverlay.classList.add("hidden");
    loseOverlay.classList.add("hidden");
  }

  function updateLevelButtons() {
    levelButtons.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === state.currentLevelIndex);
    });
  }

  // --------------------------------------------------------------------------
  // 6. Interferometer Tuning & Alignment Math
  // --------------------------------------------------------------------------
  function tuneNode(node) {
    if (state.mode !== "playing") return;

    node.phase = (node.phase + 1) % 4;
    updateAlignment();

    const isMatched = node.phase === node.targetPhase;
    addFloatingText(
      node.x,
      node.y - 34,
      isMatched ? `${node.label} LOCKED` : `${node.label}: Phase ${node.phase * 90}°`,
      isMatched ? "#2be4b8" : "#38f2ff"
    );

    // Small energy bonus on exact lock to reward skillful management
    if (isMatched) {
      state.energy = Math.min(100, state.energy + 3.5);
    }
  }

  function updateAlignment() {
    let totalScore = 0;
    for (const node of state.nodes) {
      const diff = Math.abs(node.phase - node.targetPhase);
      const circularDiff = Math.min(diff, 4 - diff); // 0, 1, or 2
      if (circularDiff === 0) totalScore += 50;
      else if (circularDiff === 1) totalScore += 22;
      else totalScore += 5;
    }
    state.alignment = totalScore;
  }

  function addFloatingText(x, y, text, color) {
    state.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.1
    });
  }

  // --------------------------------------------------------------------------
  // 7. Input Listeners (Keyboard + Mouse)
  // --------------------------------------------------------------------------
  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = WORLD_WIDTH / rect.width;
    const scaleY = WORLD_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (code === "ArrowLeft" || code === "KeyA") keys.left = true;
    if (code === "ArrowRight" || code === "KeyD") keys.right = true;
    if (code === "ArrowUp" || code === "KeyW" || code === "Space") {
      keys.jump = true;
      if (state.mode === "playing") e.preventDefault();
    }

    // Tune nearest wave-splitter node with E
    if (code === "KeyE" && !e.repeat && state.mode === "playing") {
      const nearest = findNearestNodeInRange(82);
      if (nearest) {
        tuneNode(nearest);
      }
    }

    // Quick restart with R
    if (code === "KeyR" && !e.repeat) {
      restartLevel();
    }
  });

  window.addEventListener("keyup", (e) => {
    const code = e.code;
    if (code === "ArrowLeft" || code === "KeyA") keys.left = false;
    if (code === "ArrowRight" || code === "KeyD") keys.right = false;
    if (code === "ArrowUp" || code === "KeyW" || code === "Space") keys.jump = false;
  });

  canvas.addEventListener("mousemove", (e) => {
    const pos = getCanvasCoords(e.clientX, e.clientY);
    mouse.x = pos.x;
    mouse.y = pos.y;

    for (const node of state.nodes) {
      const dx = mouse.x - node.x;
      const dy = mouse.y - node.y;
      node.hovered = Math.hypot(dx, dy) <= node.radius + 10;
    }
  });

  canvas.addEventListener("click", (e) => {
    if (state.mode !== "playing") return;
    const pos = getCanvasCoords(e.clientX, e.clientY);

    for (const node of state.nodes) {
      const dx = pos.x - node.x;
      const dy = pos.y - node.y;
      if (Math.hypot(dx, dy) <= node.radius + 14) {
        tuneNode(node);
        break;
      }
    }
  });

  // UI Button Handlers
  startBtn.addEventListener("click", () => {
    if (state.mode === "idle") {
      startGame();
    } else {
      restartLevel();
    }
  });

  overlayStartBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", restartLevel);
  winRestartBtn.addEventListener("click", restartLevel);
  loseRestartBtn.addEventListener("click", restartLevel);

  nextLevelBtn.addEventListener("click", () => {
    if (state.currentLevelIndex < LEVELS.length - 1) {
      loadLevel(state.currentLevelIndex + 1, true);
    }
  });

  levelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.level);
      loadLevel(idx, true);
    });
  });

  function findNearestNodeInRange(maxDist) {
    const px = state.player.x + state.player.w / 2;
    const py = state.player.y + state.player.h / 2;
    let best = null;
    let bestDist = maxDist;

    for (const node of state.nodes) {
      const d = Math.hypot(px - node.x, py - node.y);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  // --------------------------------------------------------------------------
  // 8. Physics & Resource Update Loop
  // --------------------------------------------------------------------------
  function update(dt) {
    state.time += dt;

    // Update storm raindrops
    const lvl = LEVELS[state.currentLevelIndex];
    if (lvl.stormIntensity > 0) {
      for (const drop of RAINDROPS) {
        drop.x -= drop.speed * 0.28 * dt;
        drop.y += drop.speed * dt;
        if (drop.y > WORLD_HEIGHT) {
          drop.y = -20;
          drop.x = (drop.x + WORLD_WIDTH + Math.random() * 120) % WORLD_WIDTH;
        }
      }
    }

    // Update floating feedback texts
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    if (state.mode !== "playing") return;

    updatePlayer(dt);
    updateResources(dt, lvl);
    updateHUD();
  }

  function updatePlayer(dt) {
    const p = state.player;
    const GRAVITY = 1280;

    // Horizontal movement
    p.vx = 0;
    if (keys.left) {
      p.vx = -p.speed;
      p.facing = -1;
    }
    if (keys.right) {
      p.vx = p.speed;
      p.facing = 1;
    }

    if (p.vx !== 0 && p.onGround) {
      p.walkCycle += dt * 10;
    } else {
      p.walkCycle = 0;
    }

    // Jumping
    if (keys.jump && p.onGround) {
      p.vy = -p.jumpForce;
      p.onGround = false;
    }

    // Apply gravity
    p.vy = Math.min(720, p.vy + GRAVITY * dt);

    // Move horizontally & clamp to world bounds
    p.x += p.vx * dt;
    p.x = Math.max(18, Math.min(WORLD_WIDTH - p.w - 18, p.x));

    // Move vertically & resolve platform landings
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;

    for (const plat of PLATFORMS) {
      const overlapsX = p.x + p.w > plat.x + 4 && p.x < plat.x + plat.w - 4;
      const crossedTop = prevBottom <= plat.y + 8 && p.y + p.h >= plat.y;

      if (overlapsX && crossedTop && p.vy >= 0) {
        p.y = plat.y - p.h;
        p.vy = 0;
        p.onGround = true;
        break;
      }
    }

    // If player falls into the ocean waves, respawn safely on stepping rock with small energy cost
    if (p.y > WORLD_HEIGHT + 20) {
      p.x = 325;
      p.y = 385;
      p.vx = 0;
      p.vy = 0;
      state.energy = Math.max(0, state.energy - 8);
      addFloatingText(p.x + 14, p.y - 12, "-8% Splash!", "#ff5c77");
    }
  }

  function updateResources(dt, lvl) {
    // Optional phase drift on harder levels (Levels 3-5)
    if (lvl.driftInterval > 0) {
      state.driftTimer += dt;
      if (state.driftTimer >= lvl.driftInterval) {
        state.driftTimer = 0;
        const nodeToDrift = state.nodes[Math.floor(Math.random() * state.nodes.length)];
        nodeToDrift.phase = (nodeToDrift.phase + 1) % 4;
        updateAlignment();
        addFloatingText(nodeToDrift.x, nodeToDrift.y - 34, "Storm Drift!", "#ffb84d");
      }
    }

    // Resource drain & resonance build
    const alignRatio = state.alignment / 100;
    const activeDrain = lvl.energyDrain + (1 - alignRatio) * lvl.misalignPenalty;
    state.energy = Math.max(0, state.energy - activeDrain * dt);

    if (state.alignment >= 100) {
      state.resonance = Math.min(100, state.resonance + lvl.chargeRate * dt);
    } else if (state.alignment >= 70) {
      state.resonance = Math.min(100, state.resonance + lvl.chargeRate * 0.4 * dt);
    } else {
      state.resonance = Math.max(0, state.resonance - 4.5 * dt);
    }

    if (state.resonance >= 100) {
      triggerWin();
    } else if (state.energy <= 0) {
      triggerLose();
    }
  }

  function updateHUD() {
    const energyPct = Math.max(0, Math.min(100, state.energy));
    const resPct = Math.max(0, Math.min(100, state.resonance));

    energyValueEl.textContent = `${Math.ceil(energyPct)}%`;
    energyBarEl.style.width = `${energyPct}%`;
    energyBarEl.classList.toggle("low", energyPct <= 25);

    resonanceValueEl.textContent = `${Math.floor(resPct)}%`;
    resonanceBarEl.style.width = `${resPct}%`;

    alignmentBadgeEl.textContent = `${state.alignment}%`;
    alignmentBadgeEl.style.color =
      state.alignment === 100 ? "#2be4b8" : state.alignment >= 70 ? "#ffb84d" : "#38f2ff";
  }

  // --------------------------------------------------------------------------
  // 9. Rendering Pipeline (Coastal Environment, Interferometer, Player)
  // --------------------------------------------------------------------------
  function render() {
    const lvl = LEVELS[state.currentLevelIndex];

    drawSkyAndStars(lvl);
    drawDistantCoast();
    drawLighthouse(lvl);
    drawOceanWaves(lvl);
    drawPlatforms();
    drawInterferometerBeams();
    drawEmitterAndReceiver();
    drawWaveSplitterNodes();
    drawPlayer();
    drawAtmosphere(lvl);
    drawFloatingTexts();
  }

  function drawSkyAndStars(lvl) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    skyGrad.addColorStop(0, "#040b16");
    skyGrad.addColorStop(0.55, "#0b2038");
    skyGrad.addColorStop(1, "#123452");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Moon & atmospheric halo
    const moonX = 870;
    const moonY = 92;
    const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 115);
    halo.addColorStop(0, "rgba(180, 235, 255, 0.35)");
    halo.addColorStop(0.5, "rgba(56, 242, 255, 0.08)");
    halo.addColorStop(1, "rgba(56, 242, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 115, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(226, 246, 255, 0.9)";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars (dimmed during heavy fog/storm)
    const starVis = Math.max(0.25, 1 - lvl.fogIntensity * 0.7);
    for (const s of STARS) {
      const alpha = (0.4 + 0.45 * Math.sin(state.time * 1.8 + s.twinkleOffset)) * starVis;
      ctx.fillStyle = `rgba(215, 242, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
  }

  function drawDistantCoast() {
    ctx.fillStyle = "#081728";
    ctx.beginPath();
    ctx.moveTo(0, 445);
    ctx.lineTo(180, 395);
    ctx.lineTo(360, 430);
    ctx.lineTo(540, 388);
    ctx.lineTo(740, 422);
    ctx.lineTo(950, 382);
    ctx.lineTo(WORLD_WIDTH, 415);
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.lineTo(0, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  function drawLighthouse(lvl) {
    const baseX = 95;
    const baseY = 405;

    // Sweeping volumetric lighthouse beam behind tower top
    const sweepAngle = Math.sin(state.time * 0.65) * 0.24 - 0.08;
    ctx.save();
    ctx.translate(baseX + 22, 168);
    ctx.rotate(sweepAngle);
    const beamGrad = ctx.createLinearGradient(0, 0, 880, 0);
    beamGrad.addColorStop(0, "rgba(255, 210, 120, 0.42)");
    beamGrad.addColorStop(0.5, "rgba(56, 242, 255, 0.14)");
    beamGrad.addColorStop(1, "rgba(56, 242, 255, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(920, -125);
    ctx.lineTo(920, 125);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tower body (tapered)
    ctx.fillStyle = "#192d44";
    ctx.beginPath();
    ctx.moveTo(baseX - 8, baseY);
    ctx.lineTo(baseX + 52, baseY);
    ctx.lineTo(baseX + 40, 195);
    ctx.lineTo(baseX + 4, 195);
    ctx.closePath();
    ctx.fill();

    // Horizontal coastal warning stripes
    ctx.fillStyle = "#2b4d6e";
    ctx.fillRect(baseX + 1, 255, 42, 24);
    ctx.fillRect(baseX - 3, 325, 50, 26);

    // Lantern room gallery
    ctx.fillStyle = "#0e1d2e";
    ctx.fillRect(baseX, 184, 44, 12);

    // Glowing Fresnel Lantern Core
    const lanternGlow = ctx.createRadialGradient(baseX + 22, 168, 4, baseX + 22, 168, 65);
    lanternGlow.addColorStop(0, "rgba(255, 224, 130, 0.95)");
    lanternGlow.addColorStop(0.4, "rgba(255, 184, 77, 0.35)");
    lanternGlow.addColorStop(1, "rgba(255, 184, 77, 0)");
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(baseX + 22, 168, 65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffe599";
    ctx.fillRect(baseX + 10, 152, 24, 30);

    // Lighthouse cap
    ctx.fillStyle = "#122438";
    ctx.beginPath();
    ctx.moveTo(baseX + 4, 152);
    ctx.lineTo(baseX + 40, 152);
    ctx.lineTo(baseX + 22, 130);
    ctx.closePath();
    ctx.fill();
  }

  function drawOceanWaves(lvl) {
    const waveLayers = [
      { baseY: 468, amp: 6, freq: 0.016, speed: 1.4, color: "rgba(12, 46, 78, 0.92)" },
      { baseY: 492, amp: 8, freq: 0.021, speed: 2.0, color: "rgba(16, 68, 108, 0.88)" },
      { baseY: 518, amp: 9, freq: 0.026, speed: 2.7, color: "rgba(22, 92, 138, 0.92)" }
    ];

    const stormBoost = 1 + lvl.stormIntensity * 0.7;

    for (const layer of waveLayers) {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, WORLD_HEIGHT);

      for (let x = 0; x <= WORLD_WIDTH; x += 16) {
        const y =
          layer.baseY +
          Math.sin(x * layer.freq + state.time * layer.speed) * layer.amp * stormBoost;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
      ctx.closePath();
      ctx.fill();

      // Subtle cyan crest highlight
      ctx.strokeStyle = "rgba(56, 242, 255, 0.18)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 16) {
        const y =
          layer.baseY +
          Math.sin(x * layer.freq + state.time * layer.speed) * layer.amp * stormBoost;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawPlatforms() {
    for (const plat of PLATFORMS) {
      const grad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
      if (plat.type === "bridge") {
        grad.addColorStop(0, "#1c3b57");
        grad.addColorStop(1, "#0e2236");
      } else {
        grad.addColorStop(0, "#1d3247");
        grad.addColorStop(1, "#0a1624");
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 8);
      ctx.fill();

      // Top rim highlight (coastal moss / prism reflection)
      ctx.fillStyle = plat.type === "bridge" ? "#38f2ff" : "#2b6f8a";
      ctx.fillRect(plat.x + 6, plat.y, plat.w - 12, 4);
    }
  }

  function drawInterferometerBeams() {
    const [nodeA, nodeB] = state.nodes;
    const align = state.alignment;

    const beamColorA =
      nodeA.phase === nodeA.targetPhase ? "#2be4b8" : "rgba(56, 242, 255, 0.72)";
    const beamColorB =
      nodeB.phase === nodeB.targetPhase ? "#2be4b8" : "rgba(56, 242, 255, 0.72)";
    const finalColor =
      align === 100 ? "#2be4b8" : align >= 70 ? "#ffb84d" : "rgba(56, 242, 255, 0.55)";

    // Emitter -> Splitter A & Splitter B
    drawWaveBeam(state.emitter, nodeA, beamColorA, nodeA.phase);
    drawWaveBeam(state.emitter, nodeB, beamColorB, nodeB.phase);

    // Splitter A & Splitter B -> Receiver
    drawWaveBeam(nodeA, state.receiver, finalColor, nodeA.phase);
    drawWaveBeam(nodeB, state.receiver, finalColor, nodeB.phase);
  }

  function drawWaveBeam(from, to, color, phaseIndex) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const phaseShift = phaseIndex * (Math.PI / 2);

    ctx.save();
    ctx.translate(from.x, from.y);
    ctx.rotate(angle);

    // Outer glow line
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dist, 0);
    ctx.stroke();

    // Animated sinusoidal wave interference path
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const step = 8;
    for (let x = 0; x <= dist; x += step) {
      const env = Math.sin((x / dist) * Math.PI); // Taper at endpoints
      const y = Math.sin(x * 0.055 - state.time * 7 + phaseShift) * 8 * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawEmitterAndReceiver() {
    // Primary Prism Emitter
    drawPrismTower(state.emitter.x, state.emitter.y, "#ffb84d", "EMITTER");
    // Target Interference Receiver
    const recColor = state.alignment === 100 ? "#2be4b8" : "#38f2ff";
    drawPrismTower(state.receiver.x, state.receiver.y, recColor, "RECEIVER");
  }

  function drawPrismTower(x, y, color, label) {
    ctx.save();
    // Base pedestal
    ctx.fillStyle = "#162b42";
    ctx.fillRect(x - 16, y + 18, 32, 54);

    // Glowing diamond crystal
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 36);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - 18);
    ctx.lineTo(x + 14, y);
    ctx.lineTo(x, y + 18);
    ctx.lineTo(x - 14, y);
    ctx.closePath();
    ctx.fill();

    ctx.font = "600 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#b9d8f2";
    ctx.fillText(label, x, y - 26);
    ctx.restore();
  }

  function drawWaveSplitterNodes() {
    const nearest = findNearestNodeInRange(82);

    for (const node of state.nodes) {
      const matched = node.phase === node.targetPhase;
      const coreColor = matched ? "#2be4b8" : "#38f2ff";

      ctx.save();

      // Pedestal stem
      ctx.strokeStyle = "#274b6e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y + node.radius);
      ctx.lineTo(node.x, node.y + 66);
      ctx.stroke();

      // Outer phase ring
      ctx.strokeStyle = node.hovered || nearest === node ? "#ffb84d" : "rgba(56, 242, 255, 0.45)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius + 5, 0, Math.PI * 2);
      ctx.stroke();

      // Node body
      ctx.fillStyle = "#0d2238";
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating phase indicator needle
      const needleAngle = (node.phase * Math.PI) / 2 - Math.PI / 2;
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y);
      ctx.lineTo(
        node.x + Math.cos(needleAngle) * (node.radius - 4),
        node.y + Math.sin(needleAngle) * (node.radius - 4)
      );
      ctx.stroke();

      // Target notch indicator on outer ring
      const targetAngle = (node.targetPhase * Math.PI) / 2 - Math.PI / 2;
      ctx.fillStyle = "#ffb84d";
      ctx.beginPath();
      ctx.arc(
        node.x + Math.cos(targetAngle) * (node.radius + 5),
        node.y + Math.sin(targetAngle) * (node.radius + 5),
        4,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Label & interaction prompt
      ctx.textAlign = "center";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.fillStyle = matched ? "#2be4b8" : "#e6f4ff";
      ctx.fillText(`${node.label} (${node.phase * 90}°)`, node.x, node.y - 34);

      if (state.mode === "playing" && (nearest === node || node.hovered)) {
        ctx.font = "600 10px Segoe UI, sans-serif";
        ctx.fillStyle = "#ffb84d";
        ctx.fillText("[E] or Click to Tune", node.x, node.y + 42);
      }

      ctx.restore();
    }
  }

  function drawPlayer() {
    const p = state.player;
    const bob = p.onGround && p.vx !== 0 ? Math.sin(p.walkCycle) * 2.5 : 0;

    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2 + bob);

    // Subtle ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, p.h / 2 - bob + 2, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Coat / torso
    ctx.fillStyle = "#224a6e";
    ctx.beginPath();
    ctx.roundRect(-11, -6, 22, 24, 5);
    ctx.fill();

    // Glowing prism belt accent
    ctx.fillStyle = "#38f2ff";
    ctx.fillRect(-10, 6, 20, 3);

    // Head / helmet
    ctx.fillStyle = "#d9ecff";
    ctx.beginPath();
    ctx.arc(0, -13, 10, 0, Math.PI * 2);
    ctx.fill();

    // Glowing visor facing movement direction
    ctx.fillStyle = "#ffb84d";
    ctx.fillRect(p.facing > 0 ? 1 : -8, -16, 7, 5);

    ctx.restore();
  }

  function drawAtmosphere(lvl) {
    // Sea-fog overlay
    if (lvl.fogIntensity > 0) {
      const fogGrad = ctx.createLinearGradient(0, 260, 0, WORLD_HEIGHT);
      fogGrad.addColorStop(0, "rgba(140, 195, 225, 0)");
      fogGrad.addColorStop(1, `rgba(140, 195, 225, ${(lvl.fogIntensity * 0.32).toFixed(2)})`);
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 260, WORLD_WIDTH, WORLD_HEIGHT - 260);
    }

    // Storm rain streaks
    if (lvl.stormIntensity > 0) {
      ctx.strokeStyle = `rgba(170, 225, 255, ${(lvl.stormIntensity * 0.38).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const drop of RAINDROPS) {
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 4, drop.y + drop.len);
      }
      ctx.stroke();
    }
  }

  function drawFloatingTexts() {
    ctx.save();
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    for (const ft of state.floatingTexts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 10. Main Animation Loop
  // --------------------------------------------------------------------------
  let lastTime = performance.now();

  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  // Initialize Level 1 on load and start animation loop
  loadLevel(0, false);
  requestAnimationFrame(gameLoop);
})();
