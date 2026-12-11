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
  const energyCardEl = document.getElementById("energyCard");
  const energyStateBadgeEl = document.getElementById("energyStateBadge");
  const energyValueEl = document.getElementById("energyValue");
  const energyBarEl = document.getElementById("energyBar");
  const resonanceValueEl = document.getElementById("resonanceValue");
  const resonanceBarEl = document.getElementById("resonanceBar");
  const alignmentBadgeEl = document.getElementById("alignmentBadge");
  const alignmentStatusEl = document.getElementById("alignmentStatus");
  const ripplesBadgeEl = document.getElementById("ripplesBadge");
  const scoreBadgeEl = document.getElementById("scoreBadge");
  const challengeBadgeEl = document.getElementById("challengeBadge");
  const stormBadgeEl = document.getElementById("stormBadge");
  const stormSubBadgeEl = document.getElementById("stormSubBadge");
  const resourceHistoryBadgeEl = document.getElementById("resourceHistoryBadge");
  const resourceSummaryEl = document.getElementById("resourceSummary");

  // Phase 15: Beacon Control Panel DOM refs
  const panelActivationPctEl = document.getElementById("panelActivationPct");
  const panelActivationBarEl = document.getElementById("panelActivationBar");
  const panelNodesListEl = document.getElementById("panelNodesList");
  const panelEnergyStatusEl = document.getElementById("panelEnergyStatus");
  const panelStormStatusEl = document.getElementById("panelStormStatus");
  const panelFogStatusEl = document.getElementById("panelFogStatus");
  const panelShadowStatusEl = document.getElementById("panelShadowStatus");
  const chkAlignEl = document.getElementById("chkAlign");
  const chkRipplesEl = document.getElementById("chkRipples");
  const chkResonanceEl = document.getElementById("chkResonance");
  const panelActionLogEl = document.getElementById("panelActionLog");
  const finalArenaHudEl = document.getElementById("finalArenaHud");
  const finalStageTextEl = document.getElementById("finalStageText");
  const finalStabilityTextEl = document.getElementById("finalStabilityText");
  const finalShieldTextEl = document.getElementById("finalShieldText");

  const startBtn = document.getElementById("startBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const restartBtn = document.getElementById("restartBtn");
  const overlayStartBtn = document.getElementById("overlayStartBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const winRestartBtn = document.getElementById("winRestartBtn");
  const loseRestartBtn = document.getElementById("loseRestartBtn");

  const startOverlay = document.getElementById("startOverlay");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const winOverlay = document.getElementById("winOverlay");
  const loseOverlay = document.getElementById("loseOverlay");
  const creditsSectionEl = document.getElementById("creditsSection");
  const winTitleEl = document.getElementById("winTitle");
  const winMessageEl = document.getElementById("winMessage");
  const loseMessageEl = document.getElementById("loseMessage");

  const levelButtons = Array.from(document.querySelectorAll(".level-btn"));

  // Logical canvas dimensions (matched to <canvas width="1120" height="560">)
  const WORLD_WIDTH = canvas.width;
  const WORLD_HEIGHT = canvas.height;
  const MAX_ENERGY = 100;

  // --------------------------------------------------------------------------
  // 2. Five Level-Selection Configurations (Additive-ready for future phases)
  // --------------------------------------------------------------------------
  const LEVELS = [
    {
      id: 1,
      name: "Lighthouse Lens",
      description: "Calibrate the primary coastal prism splitters.",
      energyDrain: 2.2,
      misalignPenalty: 2.0,
      energyRecovery: 4.5,
      rippleReward: 8.0,
      chargeRate: 18,
      fogIntensity: 0, // Phase 4: Level 1 free from active sea-fog bands
      stormIntensity: 0,
      shadowHazard: false,
      singleChannelOnly: true,
      nodeCount: 2,
      nodeTargets: [1, 2],
      nodeStart: [0, 0],
      driftInterval: 0, // No phase drift on Level 1
      ripplesTarget: 3,
      rippleSpawnInterval: 3.6,
      rippleSpeed: 72,
      shiftCost: 3.5,
      syncWindow: 0
    },
    {
      id: 2,
      name: "Sea-Fog Challenge",
      description: "Stormy sea-fog refraction bands and trailing shadow hazard.",
      energyDrain: 3.0,
      misalignPenalty: 2.5,
      energyRecovery: 4.8,
      rippleReward: 7.5,
      chargeRate: 16,
      fogIntensity: 0.42,
      stormIntensity: 0.45,
      hasFogBands: true,
      shadowHazard: true,
      singleChannelOnly: false,
      nodeCount: 3,
      nodeTargets: [2, 3, 1],
      nodeStart: [0, 1, 2],
      driftInterval: 0,
      ripplesTarget: 3,
      rippleSpawnInterval: 3.4,
      rippleSpeed: 82,
      shiftCost: 3.5,
      syncWindow: 6.5
    },
    {
      id: 3,
      name: "Prism Network",
      description: "Dual prism assemblies with 4-node routing under aurora squalls.",
      theme: "aurora",
      energyDrain: 3.4,
      misalignPenalty: 2.8,
      energyRecovery: 4.5,
      rippleReward: 7.0,
      chargeRate: 15,
      fogIntensity: 0.35,
      stormIntensity: 0.28,
      hasFogBands: true,
      shadowHazard: true,
      singleChannelOnly: false,
      nodeCount: 4,
      nodeTargets: [3, 1, 2, 0],
      nodeStart: [1, 3, 0, 2],
      driftInterval: 12,
      ripplesTarget: 4,
      rippleSpawnInterval: 3.2,
      rippleSpeed: 88,
      shiftCost: 3.8,
      syncWindow: 5.2
    },
    {
      id: 4,
      name: "Storm Channel",
      description: "Severe coastal storm, lightning interference, and 3 narrow channels.",
      theme: "storm",
      energyDrain: 3.8,
      misalignPenalty: 3.0,
      energyRecovery: 4.2,
      rippleReward: 6.5,
      chargeRate: 14,
      fogIntensity: 0.38,
      stormIntensity: 0.78,
      hasFogBands: true,
      shadowHazard: true,
      hasLightning: true,
      hasStormInterference: true,
      hasStormSurvival: true,
      singleChannelOnly: false,
      channelCount: 3,
      nodeCount: 4,
      nodeTargets: [2, 0, 3, 1],
      nodeStart: [0, 3, 1, 2],
      driftInterval: 9.0,
      ripplesTarget: 5,
      rippleSpawnInterval: 2.9,
      rippleSpeed: 96,
      shiftCost: 4.0,
      syncWindow: 4.4
    },
    {
      id: 5,
      name: "Final Beacon",
      description: "Full-power Fresnel resonance under maximum coastal storm load.",
      theme: "final",
      hasGiantBeacon: true,
      hasGuardian: true,
      energyDrain: 4.1,
      misalignPenalty: 3.3,
      energyRecovery: 4.0,
      rippleReward: 6.0,
      chargeRate: 13,
      fogIntensity: 0.45,
      stormIntensity: 0.95,
      hasFogBands: true,
      shadowHazard: true,
      hasLightning: true,
      hasStormInterference: true,
      hasStormSurvival: true,
      singleChannelOnly: false,
      channelCount: 3,
      nodeCount: 4,
      nodeTargets: [1, 3, 0, 2],
      nodeStart: [3, 0, 2, 1],
      driftInterval: 7.5,
      ripplesTarget: 6,
      rippleSpawnInterval: 2.6,
      rippleSpeed: 104,
      shiftCost: 4.2,
      syncWindow: 3.8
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
  const STARS = Array.from({ length: 85 }, (_, i) => ({
    x: ((i * 173) % (WORLD_WIDTH - 40)) + 20,
    y: ((i * 97) % 260) + 14,
    size: i % 4 === 0 ? 2.2 : i % 2 === 0 ? 1.5 : 1.1,
    twinkleOffset: i * 0.7,
    hue: i % 5 === 0 ? "180, 245, 255" : "220, 242, 255"
  }));

  // Phase 2: Drifting night clouds
  const CLOUDS = Array.from({ length: 7 }, (_, i) => ({
    x: (i * 185) % (WORLD_WIDTH + 160),
    y: 52 + (i % 4) * 38,
    w: 130 + (i % 3) * 48,
    h: 26 + (i % 2) * 10,
    speed: 7 + (i % 3) * 3.5,
    alpha: 0.09 + (i % 3) * 0.03
  }));

  // Phase 2: Atmospheric glowing prism/coastal motes
  const ATMOSPHERIC_MOTES = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 93) % WORLD_WIDTH,
    y: 130 + ((i * 67) % 310),
    radius: 1.2 + (i % 3) * 0.7,
    driftX: 8 + (i % 4) * 4,
    bobSpeed: 1.1 + (i % 5) * 0.3,
    phase: i * 0.85,
    isAmber: i % 4 === 0
  }));

  // Phase 2: Animated sea spray droplets near wave crests & rocky bases
  const SEA_SPRAY = Array.from({ length: 28 }, (_, i) => ({
    x: 200 + ((i * 33) % (WORLD_WIDTH - 240)),
    y: 465 + (i % 18),
    vy: -22 - (i % 5) * 8,
    vx: 10 + (i % 4) * 5,
    life: (i * 0.17) % 1.4,
    maxLife: 1.1 + (i % 4) * 0.25,
    size: 1.4 + (i % 3) * 0.6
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

    // Phase 3, 5 & 6: Destructive ripples, patterns & resource tracking
    ripples: [],
    cancelPulses: [],
    cancelBursts: [],
    cancelParticles: [],
    ripplesCancelled: 0,
    rippleSpawnTimer: 1.8,
    incomingWarning: null,
    challengeIndex: 0,
    score: 0,
    cancelCooldown: 0,
    shiftCount: 0,
    wastedShifts: 0,
    energySpentOnShifts: 0,
    energyRecovered: 0,
    resourceHistory: [],
    recoveryPoints: [],
    recoverySpawnTimer: 5.0,
    recoverySpawnsLeft: 0,
    feedbackFlash: { color: "", alpha: 0 },

    // Phase 7: Sea-fog refraction bands & 3-second trailing shadow hazard
    levelTime: 0,
    fogBands: [],
    fogApproachingChannel: false,
    playerHistory: [],
    shadowPos: null,
    shadowActive: false,
    shadowNear: false,
    shadowHazardWarned: false,
    networkSyncWave: 0,
    syncSuccessAnim: 0,
    syncProgress: 0,
    lightningTimer: 4.5,
    lightningFlash: 0,
    lightningX: 600,
    stormInterference: 0,
    stormSurgeTimer: 9.5,
    stormPhase: "calm", // "calm" | "warning" | "severe"
    stormPhaseTimer: 6.0,
    stormsSurvived: 0,
    stormTargetNodeIndex: 0,
    lastControlAction: { text: "Ready for calibration", err: false },
    beaconActivationAnim: 0,
    guardianStage: 1,
    guardianShield: 100,
    guardianStageFlash: 0,
    guardianDefeatedAnim: 0,
    levelTransition: 0,
    lastNodesMarkup: "",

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
    state.ripples = [];
    state.cancelPulses = [];
    state.cancelBursts = [];
    state.cancelParticles = [];
    state.ripplesCancelled = 0;
    state.rippleSpawnTimer = 1.8;
    state.incomingWarning = null;
    state.challengeIndex = 0;
    state.score = 0;
    state.cancelCooldown = 0;
    state.shiftCount = 0;
    state.wastedShifts = 0;
    state.energySpentOnShifts = 0;
    state.energyRecovered = 0;
    state.resourceHistory = ["Ready • Max 100%"];
    state.recoveryPoints = [];
    state.recoverySpawnTimer = 4.5;
    state.recoverySpawnsLeft = safeIndex === 0 ? 1 : safeIndex === 1 ? 2 : 3;
    state.feedbackFlash = { color: "", alpha: 0 };

    // Phase 7 & 8: Reset 3 multi-speed fog bands & trailing shadow hazard
    state.levelTime = 0;
    state.fogApproachingChannel = false;
    state.fogBands = lvl.hasFogBands
      ? [
          { x: 980, y: 235, w: 185, h: 245, vx: -72, phase: 0, baseOpacity: 0.24, pulseSpeed: 1.4 },
          { x: 540, y: 265, w: 155, h: 220, vx: -46, phase: 2.1, baseOpacity: 0.2, pulseSpeed: 1.9 },
          { x: 110, y: 250, w: 145, h: 230, vx: 32, phase: 4.2, baseOpacity: 0.18, pulseSpeed: 1.1 }
        ]
      : [];
    state.playerHistory = [];
    state.shadowPos = null;
    state.shadowActive = false;
    state.shadowNear = false;
    state.shadowDist = 999;
    state.shadowHazardWarned = false;

    // Reset player on stepping rock near Splitter A
    state.player.x = 325;
    state.player.y = 395;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.onGround = false;
    state.player.facing = 1;

    // Reset wave-splitter nodes (2 nodes on Level 1, 3 on Level 2, 4 on Level 3+)
    const baseNodes = [
      { id: "A", label: "Splitter A", x: 375, y: 380, radius: 22 },
      { id: "B", label: "Splitter B", x: 775, y: 365, radius: 22 },
      { id: "C", label: "Splitter C", x: 578, y: 295, radius: 22 },
      { id: "D", label: "Splitter D", x: 925, y: 320, radius: 22 }
    ];
    const count = lvl.nodeCount || 2;
    state.nodes = baseNodes.slice(0, count).map((n, idx) => ({
      ...n,
      phase: lvl.nodeStart[idx] ?? 0,
      targetPhase: lvl.nodeTargets[idx] ?? 1,
      syncTimer: 0,
      hovered: false
    }));
    state.networkSyncWave = 0;
    state.syncSuccessAnim = 0;
    state.syncProgress = 0;
    state.lightningTimer = 4.2;
    state.lightningFlash = 0;
    state.lightningX = 620;
    state.stormInterference = 0;
    state.stormSurgeTimer = 9.5;
    state.stormPhase = "calm";
    state.stormPhaseTimer = 6.0;
    state.stormsSurvived = 0;
    state.stormTargetNodeIndex = 0;
    state.lastControlAction = { text: "Ready for calibration", err: false };
    state.beaconActivationAnim = 0;
    state.guardianStage = 1;
    state.guardianShield = 100;
    state.guardianStageFlash = 0;
    state.guardianDefeatedAnim = 0;
    state.lastNodesMarkup = "";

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
    state.levelTransition = 1.0;
    hideAllOverlays();
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      showOverlay(pauseOverlay);
    } else if (state.mode === "paused") {
      state.mode = "playing";
      hideAllOverlays();
    }
  }

  function restartLevel() {
    loadLevel(state.currentLevelIndex, true);
  }

  function computeEfficiency() {
    return Math.max(
      0,
      Math.min(100, Math.round(65 + state.energy * 0.35 - state.wastedShifts * 6))
    );
  }

  function triggerWin() {
    state.mode = "won";
    state.beaconActivationAnim = 1.0;
    const lvl = LEVELS[state.currentLevelIndex];
    if (lvl.hasGuardian) {
      state.guardianShield = 0;
      state.guardianDefeatedAnim = 1.0;
      setControlAction("GUARDIAN VANQUISHED! BEACON ONLINE", false);
    } else {
      setControlAction("BEACON ACTIVATED! 100%", false);
    }
    const efficiency = computeEfficiency();
    const effBonus = efficiency * 4;
    state.score += effBonus;

    winTitleEl.textContent = lvl.hasGuardian
      ? "Beacon Prism Interferometer — Final Victory!"
      : state.currentLevelIndex === LEVELS.length - 1
        ? "FINAL BEACON ACTIVATED!"
        : `Level ${lvl.id} Stabilized!`;
    winMessageEl.textContent = lvl.hasGuardian
      ? `Energy Guardian defeated across all 3 showdown stages! Final Score: ${state.score} (+${effBonus} Efficiency). The coastal beacon shines at full power.`
      : state.currentLevelIndex < LEVELS.length - 1
        ? `${lvl.name} locked! Score: ${state.score} (+${effBonus} Efficiency) • Cancelled ${state.ripplesCancelled} ripples.`
        : `All coastal beacons synchronized! Final Score: ${state.score} (+${effBonus} Efficiency).`;

    playTone(523.25, 0.14, "sine", 0.08);
    setTimeout(() => playTone(659.25, 0.14, "sine", 0.08), 110);
    setTimeout(() => playTone(783.99, 0.22, "triangle", 0.09), 220);

    if (resourceSummaryEl) {
      resourceSummaryEl.innerHTML = `
        <div class="summary-stat">
          <span class="summary-stat-label">Remaining Energy</span>
          <span class="summary-stat-value">${Math.ceil(state.energy)}% / ${MAX_ENERGY}%</span>
        </div>
        <div class="summary-stat">
          <span class="summary-stat-label">Efficiency</span>
          <span class="summary-stat-value">${efficiency}% (+${effBonus} pts)</span>
        </div>
        <div class="summary-stat">
          <span class="summary-stat-label">Shifts Used</span>
          <span class="summary-stat-value">${state.shiftCount} (-${state.energySpentOnShifts.toFixed(0)}%)</span>
        </div>
        <div class="summary-stat">
          <span class="summary-stat-label">Recovered</span>
          <span class="summary-stat-value">+${state.energyRecovered.toFixed(0)}%</span>
        </div>
      `;
    }

    if (creditsSectionEl) {
      creditsSectionEl.classList.toggle("hidden", state.currentLevelIndex !== LEVELS.length - 1);
    }

    nextLevelBtn.style.display =
      state.currentLevelIndex < LEVELS.length - 1 ? "inline-flex" : "none";
    showOverlay(winOverlay);
  }

  function triggerLose(customMessage) {
    state.mode = "lost";
    const lvl = LEVELS[state.currentLevelIndex];
    loseMessageEl.textContent =
      customMessage ||
      `Prism Energy depleted on ${lvl.name}. Tune both wave-splitters quickly to sustain resonance.`;
    playTone(185, 0.28, "sawtooth", 0.06);
    showOverlay(loseOverlay);
  }

  function showOverlay(target) {
    hideAllOverlays();
    target.classList.remove("hidden");
  }

  function hideAllOverlays() {
    startOverlay.classList.add("hidden");
    if (pauseOverlay) pauseOverlay.classList.add("hidden");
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
  // Phase 19: Lightweight Web Audio synth feedback (safe, zero-dependency)
  let audioCtx = null;
  function playTone(freq, duration = 0.1, type = "sine", volume = 0.06) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // Ignore audio errors if blocked by browser policy
    }
  }

  function setControlAction(text, isErr) {
    state.lastControlAction = { text, err: Boolean(isErr) };
  }

  function logResourceEvent(entry) {
    state.resourceHistory.unshift(entry);
    if (state.resourceHistory.length > 3) {
      state.resourceHistory.length = 3;
    }
  }

  function addEnergy(amount, reasonLabel) {
    const before = state.energy;
    state.energy = Math.min(MAX_ENERGY, state.energy + amount);
    const gained = Math.max(0, state.energy - before);
    state.energyRecovered += gained;
    if (reasonLabel && gained > 0) {
      logResourceEvent(reasonLabel);
    }
    return gained;
  }

  function tuneNode(node, delta = 1) {
    if (state.mode !== "playing") return;

    const lvl = LEVELS[state.currentLevelIndex];

    // Phase 5: Prevent shifting if Prism Energy is insufficient
    if (state.energy < lvl.shiftCost) {
      state.feedbackFlash = { color: "#ff5c77", alpha: 0.35 };
      logResourceEvent("Blocked (Low Energy)");
      setControlAction(`Blocked: Low Energy (<${lvl.shiftCost}%)`, true);
      addFloatingText(node.x, node.y - 36, "Insufficient Energy!", "#ff5c77");
      updateHUD();
      return;
    }

    node.phase = (node.phase + delta + 4) % 4;

    // Consume Prism Energy for wave-splitter shift
    state.energy = Math.max(0, state.energy - lvl.shiftCost);
    state.shiftCount += 1;
    state.energySpentOnShifts += lvl.shiftCost;
    updateAlignment();

    const isMatched = node.phase === node.targetPhase;
    node.syncTimer = isMatched && lvl.syncWindow > 0 ? lvl.syncWindow : 0;

    if (isMatched) {
      addEnergy(1.5, `-${lvl.shiftCost}% / +1.5% Lock`);
      setControlAction(`${node.label} Aligned (Pos ${node.phase + 1}/4)`, false);
      playTone(587.33, 0.1, "sine", 0.06);
    } else {
      state.wastedShifts += 1;
      logResourceEvent(`-${lvl.shiftCost}% Offset`);
      setControlAction(`${node.label} Offset (Pos ${node.phase + 1}/4)`, true);
      playTone(349.23, 0.08, "triangle", 0.045);
    }

    const posNum = node.phase + 1;
    addFloatingText(
      node.x,
      node.y - 36,
      isMatched
        ? `${node.label} Pos ${posNum}/4 ALIGNED (-${lvl.shiftCost}% +1.5%)`
        : `${node.label} Pos ${posNum}/4 (-${lvl.shiftCost}%)`,
      isMatched ? "#2be4b8" : "#38f2ff"
    );

    if (state.alignment === 100) {
      state.feedbackFlash = { color: "#2be4b8", alpha: 0.22 };
      if (lvl.syncWindow > 0) {
        state.syncSuccessAnim = 1.0;
        addEnergy(4, "+4% Sync Lock");
        state.score += 75;
        addFloatingText(WORLD_WIDTH / 2, 110, "PRISM SYNC LOCK! (+4% Energy)", "#2be4b8");
      }
    } else if (state.ripples.length > 0 && state.alignment < 50) {
      addFloatingText(node.x, node.y - 54, "Misaligned — Match Amber Notches", "#ff5c77");
    }
    updateHUD();
  }

  // Phase 11: Synchronized dual-shift for Splitter A & Splitter B (25% energy discount)
  function syncShiftPair() {
    if (state.mode !== "playing" || state.nodes.length < 2) return;
    const lvl = LEVELS[state.currentLevelIndex];
    const pairCost = Number((lvl.shiftCost * 1.5).toFixed(2));

    if (state.energy < pairCost) {
      state.feedbackFlash = { color: "#ff5c77", alpha: 0.35 };
      addFloatingText(state.player.x + 14, state.player.y - 24, "Insufficient Energy for Sync!", "#ff5c77");
      updateHUD();
      return;
    }

    state.energy = Math.max(0, state.energy - pairCost);
    state.shiftCount += 1;
    state.energySpentOnShifts += pairCost;

    for (let i = 0; i < 2; i++) {
      const n = state.nodes[i];
      if (n.phase !== n.targetPhase) {
        n.phase = (n.phase + 1) % 4;
      }
      n.syncTimer = n.phase === n.targetPhase && lvl.syncWindow > 0 ? lvl.syncWindow : 0;
    }

    updateAlignment();
    addFloatingText(WORLD_WIDTH / 2, 130, `SYNC SHIFT (-${pairCost}%)`, "#38f2ff");

    if (state.alignment === 100) {
      state.feedbackFlash = { color: "#2be4b8", alpha: 0.25 };
      if (lvl.syncWindow > 0) {
        state.syncSuccessAnim = 1.0;
        state.score += 75;
      }
    }
    updateHUD();
  }

  function updateAlignment() {
    if (state.nodes.length === 0) {
      state.alignment = 0;
      return;
    }
    let totalScore = 0;
    for (const node of state.nodes) {
      const diff = Math.abs(node.phase - node.targetPhase);
      const circularDiff = Math.min(diff, 4 - diff); // 0, 1, or 2
      if (circularDiff === 0) totalScore += 100;
      else if (circularDiff === 1) totalScore += 44;
      else totalScore += 10;
    }
    state.alignment = Math.round(totalScore / state.nodes.length);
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

    // Shift nearest wave-splitter node forward (E) or backward (Q)
    if ((code === "KeyE" || code === "KeyQ") && !e.repeat && state.mode === "playing") {
      const nearest = findNearestNodeInRange(92);
      if (nearest) {
        tuneNode(nearest, code === "KeyE" ? 1 : -1);
      }
    }

    // Synchronized dual-shift with F
    if (code === "KeyF" && !e.repeat && state.mode === "playing") {
      syncShiftPair();
    }

    // Quick-shift Splitter A (1), Splitter B (2), Splitter C (3), or Splitter D (4)
    if (code === "Digit1" && !e.repeat && state.mode === "playing" && state.nodes[0]) {
      tuneNode(state.nodes[0], 1);
    }
    if (code === "Digit2" && !e.repeat && state.mode === "playing" && state.nodes[1]) {
      tuneNode(state.nodes[1], 1);
    }
    if (code === "Digit3" && !e.repeat && state.mode === "playing" && state.nodes[2]) {
      tuneNode(state.nodes[2], 1);
    }
    if (code === "Digit4" && !e.repeat && state.mode === "playing" && state.nodes[3]) {
      tuneNode(state.nodes[3], 1);
    }

    // Pause / Resume with P or Escape
    if ((code === "KeyP" || code === "Escape") && !e.repeat) {
      togglePause();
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
        tuneNode(node, e.shiftKey ? -1 : 1);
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
  if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
  if (resumeBtn) resumeBtn.addEventListener("click", togglePause);
  if (pauseRestartBtn) pauseRestartBtn.addEventListener("click", restartLevel);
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

    // Phase 2: Update drifting clouds, atmospheric motes, and sea spray
    for (const cloud of CLOUDS) {
      cloud.x += cloud.speed * dt;
      if (cloud.x - cloud.w > WORLD_WIDTH + 60) {
        cloud.x = -cloud.w - 40;
      }
    }

    for (const mote of ATMOSPHERIC_MOTES) {
      mote.x += mote.driftX * dt;
      if (mote.x > WORLD_WIDTH + 15) mote.x = -15;
    }

    const lvl = LEVELS[state.currentLevelIndex];
    const spraySpeedScale = 1 + lvl.stormIntensity * 0.6;
    for (const drop of SEA_SPRAY) {
      drop.life += dt * spraySpeedScale;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      drop.vy += 38 * dt; // subtle gravity arc
      if (drop.life >= drop.maxLife) {
        drop.life = 0;
        drop.x = (drop.x + 137) % (WORLD_WIDTH - 120) + 60;
        drop.y = 468 + (Math.sin(drop.x * 0.02 + state.time * 2) * 6);
        drop.vy = -24 - ((drop.x % 5) * 6);
      }
    }

    // Update storm raindrops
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

    // Phase 4: Update expanding cancellation burst rings
    for (let i = state.cancelBursts.length - 1; i >= 0; i--) {
      const b = state.cancelBursts[i];
      b.radius += 110 * dt;
      b.alpha -= 1.6 * dt;
      if (b.alpha <= 0) state.cancelBursts.splice(i, 1);
    }

    // Phase 6: Update cancellation spark particles
    for (let i = state.cancelParticles.length - 1; i >= 0; i--) {
      const pt = state.cancelParticles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.cancelParticles.splice(i, 1);
    }

    if (state.feedbackFlash.alpha > 0) {
      state.feedbackFlash.alpha = Math.max(0, state.feedbackFlash.alpha - dt * 0.8);
    }

    if (state.networkSyncWave > 0) {
      state.networkSyncWave = Math.max(0, state.networkSyncWave - dt * 1.4);
    }

    if (state.syncSuccessAnim > 0) {
      state.syncSuccessAnim = Math.max(0, state.syncSuccessAnim - dt * 1.1);
    }

    if (state.beaconActivationAnim > 0) {
      state.beaconActivationAnim = Math.max(0, state.beaconActivationAnim - dt * 0.45);
    }

    if (state.guardianStageFlash > 0) {
      state.guardianStageFlash = Math.max(0, state.guardianStageFlash - dt * 1.2);
    }

    if (state.guardianDefeatedAnim > 0) {
      state.guardianDefeatedAnim = Math.max(0, state.guardianDefeatedAnim - dt * 0.5);
    }

    if (state.levelTransition > 0) {
      state.levelTransition = Math.max(0, state.levelTransition - dt * 1.1);
    }

    if (state.mode !== "playing") return;

    state.levelTime += dt;
    updatePlayer(dt);
    updateRecoveryPoints(dt, lvl);
    updateSynchronization(dt, lvl);
    updateStormAndLightning(dt, lvl);
    updateFogAndShadow(dt, lvl);
    updateRipples(dt, lvl);
    updateResources(dt, lvl);
    updateHUD();
  }

  function updateStormAndLightning(dt, lvl) {
    if (state.lightningFlash > 0) {
      state.lightningFlash = Math.max(0, state.lightningFlash - dt * 2.8);
    }
    if (state.stormInterference > 0) {
      state.stormInterference = Math.max(0, state.stormInterference - dt);
    }

    if (lvl.hasLightning) {
      state.lightningTimer -= dt;
      if (state.lightningTimer <= 0) {
        state.lightningTimer = 3.5 + Math.random() * 4.0;
        state.lightningFlash = 0.85;
        state.lightningX = 180 + Math.random() * 760;
      }
    }

    if (lvl.hasStormSurvival && (!lvl.hasGuardian || state.guardianStage >= 3)) {
      state.stormPhaseTimer -= dt;
      if (state.stormPhase === "calm" && state.stormPhaseTimer <= 0) {
        state.stormPhase = "warning";
        state.stormPhaseTimer = 3.0;
        state.stormTargetNodeIndex = Math.floor(Math.random() * state.nodes.length);
        const targetNode = state.nodes[state.stormTargetNodeIndex];
        addFloatingText(
          WORLD_WIDTH / 2,
          98,
          `⚠ STORM WARNING: ${targetNode ? targetNode.label : "Node"} Interference in 3s!`,
          "#ffb84d"
        );
      } else if (state.stormPhase === "warning" && state.stormPhaseTimer <= 0) {
        state.stormPhase = "severe";
        state.stormPhaseTimer = 4.5;
        state.stormInterference = 4.5;
        state.lightningFlash = 0.85;
        state.feedbackFlash = { color: "#ff5c77", alpha: 0.3 };
        const targetNode = state.nodes[state.stormTargetNodeIndex] || state.nodes[0];
        if (targetNode) {
          targetNode.phase = (targetNode.phase + 1) % 4;
          updateAlignment();
          addFloatingText(
            targetNode.x,
            targetNode.y - 44,
            `⚡ SEVERE STORM! ${targetNode.label} Disrupted`,
            "#ff5c77"
          );
        }
      } else if (state.stormPhase === "severe" && state.stormPhaseTimer <= 0) {
        state.stormPhase = "calm";
        state.stormPhaseTimer = 6.0;
        state.stormInterference = 0;
        state.stormsSurvived += 1;
        state.score += 100;
        const gained = addEnergy(6, "+6% Storm Survived");
        addFloatingText(
          WORLD_WIDTH / 2,
          98,
          `SAFE ALIGNMENT WINDOW! (+${Math.round(gained)}% Energy • +100 pts)`,
          "#2be4b8"
        );
        if (state.recoveryPoints.length === 0) {
          state.recoverySpawnsLeft = Math.max(state.recoverySpawnsLeft, 1);
          state.recoverySpawnTimer = 0.4;
        }
      }
    } else if (lvl.hasStormInterference) {
      state.stormSurgeTimer -= dt;
      if (state.stormSurgeTimer <= 0) {
        state.stormSurgeTimer = 9.5;
        state.stormInterference = 2.4;
        state.lightningFlash = Math.max(state.lightningFlash, 0.65);
        state.feedbackFlash = { color: "#ffb84d", alpha: 0.28 };
        // Temporarily shift one node's phase to simulate storm wave-path disruption
        const targetNode = state.nodes[Math.floor(Math.random() * state.nodes.length)];
        targetNode.phase = (targetNode.phase + 1) % 4;
        updateAlignment();
        addFloatingText(
          WORLD_WIDTH / 2,
          98,
          `⚡ STORM INTERFERENCE! ${targetNode.label} Shifted`,
          "#ffb84d"
        );
      }
    }
  }

  // Phase 12: Timed Coastal Prism Energy Recovery Cells
  const RECOVERY_SPOTS = [
    { x: 145, y: 375 },
    { x: 375, y: 415 },
    { x: 578, y: 335 },
    { x: 775, y: 400 },
    { x: 965, y: 355 }
  ];

  function updateRecoveryPoints(dt, lvl) {
    if (state.recoverySpawnsLeft > 0 && state.recoveryPoints.length === 0) {
      state.recoverySpawnTimer -= dt;
      if (state.recoverySpawnTimer <= 0) {
        state.recoverySpawnsLeft -= 1;
        state.recoverySpawnTimer = 7.5;
        const px = state.player.x + state.player.w / 2;
        const candidates = RECOVERY_SPOTS.filter((s) => Math.abs(s.x - px) > 95);
        const spot = candidates[Math.floor(Math.random() * candidates.length)] || RECOVERY_SPOTS[2];
        state.recoveryPoints.push({
          x: spot.x,
          y: spot.y,
          life: 6.5,
          maxLife: 6.5
        });
      }
    }

    const px = state.player.x + state.player.w / 2;
    const py = state.player.y + state.player.h / 2;
    for (let i = state.recoveryPoints.length - 1; i >= 0; i--) {
      const orb = state.recoveryPoints[i];
      orb.life -= dt;
      if (orb.life <= 0) {
        state.recoveryPoints.splice(i, 1);
        continue;
      }

      if (Math.hypot(px - orb.x, py - orb.y) < 30) {
        const gained = addEnergy(12, "+12% Energy Cell");
        state.score += 50;
        state.feedbackFlash = { color: "#38f2ff", alpha: 0.2 };
        addFloatingText(orb.x, orb.y - 24, `+${Math.round(gained)}% Energy Cell!`, "#38f2ff");
        state.recoveryPoints.splice(i, 1);
      }
    }
  }

  function updateSynchronization(dt, lvl) {
    if (!lvl.syncWindow || lvl.syncWindow <= 0) {
      state.syncProgress = state.alignment;
      return;
    }

    if (state.alignment === 100) {
      state.syncProgress = Math.min(100, state.syncProgress + 55 * dt);
      for (const n of state.nodes) {
        n.syncTimer = lvl.syncWindow;
      }
      return;
    }

    state.syncProgress = Math.max(0, state.syncProgress - 28 * dt);

    // Tick down individual node timing windows while waiting for full synchronization
    for (const n of state.nodes) {
      if (n.phase === n.targetPhase && n.syncTimer > 0) {
        n.syncTimer -= dt;
        if (n.syncTimer <= 0) {
          n.syncTimer = 0;
          n.phase = (n.phase + 1) % 4;
          state.energy = Math.max(0, state.energy - 3.5);
          state.feedbackFlash = { color: "#ff5c77", alpha: 0.28 };
          addFloatingText(n.x, n.y - 42, `${n.label} Timing Missed! -3.5%`, "#ff5c77");
          updateAlignment();
        }
      }
    }
  }

  function updateFogAndShadow(dt, lvl) {
    // 1. Moving sea-fog refraction bands with distinct speeds (Level 2+)
    state.fogApproachingChannel = false;
    if (lvl.hasFogBands && state.fogBands.length > 0) {
      for (const band of state.fogBands) {
        band.x += band.vx * dt;
        if (band.vx < 0 && band.x + band.w < -40) {
          band.x = WORLD_WIDTH + 40;
        } else if (band.vx > 0 && band.x > WORLD_WIDTH + 40) {
          band.x = -band.w - 40;
        }

        // Check if fog band is approaching or crossing a coastal channel
        for (const ch of COASTAL_CHANNELS) {
          if (band.x < ch.x + 140 && band.x + band.w > ch.x - 50) {
            state.fogApproachingChannel = true;
          }
        }
      }
    }

    // 2. Trailing Shadow Hazard (3-second interpolated delay)
    if (!lvl.shadowHazard) return;

    const p = state.player;
    state.playerHistory.push({ x: p.x, y: p.y, t: state.levelTime });

    // Trim history older than 4.5 seconds
    const cutoff = state.levelTime - 4.5;
    while (state.playerHistory.length > 0 && state.playerHistory[0].t < cutoff) {
      state.playerHistory.shift();
    }

    const targetTime = state.levelTime - 3.0;
    if (targetTime >= 0 && state.playerHistory.length > 0) {
      // Linearly interpolate between samples bracketing targetTime
      let delayedX = state.playerHistory[0].x;
      let delayedY = state.playerHistory[0].y;
      for (let i = 0; i < state.playerHistory.length - 1; i++) {
        const a = state.playerHistory[i];
        const b = state.playerHistory[i + 1];
        if (a.t <= targetTime && b.t >= targetTime) {
          const span = Math.max(0.0001, b.t - a.t);
          const frac = (targetTime - a.t) / span;
          delayedX = a.x + (b.x - a.x) * frac;
          delayedY = a.y + (b.y - a.y) * frac;
          break;
        }
      }
      state.shadowPos = { x: delayedX, y: delayedY };
      state.shadowActive = true;

      const px = p.x + p.w / 2;
      const py = p.y + p.h / 2;
      const sx = state.shadowPos.x + p.w / 2;
      const sy = state.shadowPos.y + p.h / 2;
      const dist = Math.hypot(px - sx, py - sy);

      state.shadowDist = dist;
      state.shadowNear = dist < 125;

      // Feedback when shadow enters lower hazard/channel zone
      if (state.shadowPos.y > 410 && !state.shadowHazardWarned) {
        state.shadowHazardWarned = true;
        addFloatingText(sx, sy - 26, "Shadow in Hazard Zone!", "#c77dff");
      } else if (state.shadowPos.y <= 390) {
        state.shadowHazardWarned = false;
      }

      // Fair collision check (inner radius 18px)
      if (dist < 18) {
        state.feedbackFlash = { color: "#c77dff", alpha: 0.45 };
        triggerLose(
          "Caught by your 3-second Trailing Shadow Hazard! Keep moving across platforms to outpace it."
        );
      }
    }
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

  // Narrow coastal channels vulnerable to destructive ripples
  const COASTAL_CHANNELS = [
    { id: "α", x: 472, y: 474, label: "Channel α" },
    { id: "β", x: 880, y: 474, label: "Channel β" },
    { id: "γ", x: 274, y: 474, label: "Channel γ" }
  ];

  function getActiveChannels(lvl) {
    if (lvl.singleChannelOnly) return [COASTAL_CHANNELS[0]];
    const count = lvl.channelCount || 2;
    return COASTAL_CHANNELS.slice(0, count);
  }

  // Phase 6: Three distinct destructive ripple patterns (Slow, Medium, Fast)
  const RIPPLE_PATTERNS = [
    {
      id: "tidal",
      name: "Tidal Surge",
      speedLabel: "SLOW",
      speedMult: 0.78,
      freq: 0.09,
      amp: 6,
      color: "#ff9f43",
      breachDamage: 8,
      energyReward: 6,
      score: 100,
      targets: [1, 2],
      targets3: [1, 2, 3],
      targets4: [1, 2, 3, 0],
      routeLabel: "A → C → B"
    },
    {
      id: "harmonic",
      name: "Harmonic Crosswave",
      speedLabel: "MEDIUM",
      speedMult: 1.04,
      freq: 0.18,
      amp: 8.5,
      color: "#ff5c77",
      breachDamage: 10,
      energyReward: 8,
      score: 150,
      targets: [2, 3],
      targets3: [2, 3, 1],
      targets4: [2, 3, 1, 2],
      routeLabel: "EMITTER → C → RECEIVER"
    },
    {
      id: "squall",
      name: "Squall Spike",
      speedLabel: "FAST",
      speedMult: 1.35,
      freq: 0.31,
      amp: 11,
      color: "#ff3366",
      breachDamage: 12,
      energyReward: 10,
      score: 220,
      targets: [3, 1],
      targets3: [3, 1, 2],
      targets4: [3, 1, 2, 3],
      routeLabel: "FULL MESH"
    },
    {
      id: "cyclone",
      name: "Cyclone Surge",
      speedLabel: "EXTREME",
      speedMult: 1.46,
      freq: 0.36,
      amp: 12,
      color: "#ff2a85",
      breachDamage: 14,
      energyReward: 11,
      score: 280,
      targets: [2, 0],
      targets3: [2, 0, 3],
      targets4: [2, 0, 3, 1],
      routeLabel: "STORM BYPASS"
    }
  ];

  function selectPatternForChallenge(lvl) {
    if (lvl.singleChannelOnly) {
      return RIPPLE_PATTERNS[Math.min(state.challengeIndex, 2)];
    }
    const poolSize = lvl.id >= 4 ? RIPPLE_PATTERNS.length : 3;
    return RIPPLE_PATTERNS[(state.challengeIndex + state.currentLevelIndex) % poolSize];
  }

  function spawnCancellationParticles(x, y, color) {
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 65 + Math.random() * 75;
      state.cancelParticles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 2 === 0 ? "#2be4b8" : color,
        life: 0.65
      });
    }
  }

  function updateRipples(dt, lvl) {
    // Pre-spawn warning before a new ripple challenge enters
    if (state.incomingWarning) {
      state.incomingWarning.timer -= dt;
      if (state.incomingWarning.timer <= 0) {
        const pattern = state.incomingWarning.pattern;
        const targetChannel = state.incomingWarning.channel;
        state.incomingWarning = null;
        const stageSpeedMult = lvl.hasGuardian
          ? state.guardianStage === 1
            ? 0.85
            : state.guardianStage === 2
              ? 1.0
              : 1.15
          : 1;
        state.ripples.push({
          x: WORLD_WIDTH + 18,
          y: 474 + (Math.random() * 14 - 7),
          targetX: targetChannel.x,
          channelLabel: lvl.singleChannelOnly ? "Narrow Channel" : targetChannel.label,
          speed: lvl.rippleSpeed * pattern.speedMult * stageSpeedMult,
          radius: 15,
          pattern,
          cancelled: false
        });
      }
    } else if (
      state.ripples.length < (lvl.singleChannelOnly ? 1 : 2) &&
      state.ripplesCancelled + state.ripples.length < lvl.ripplesTarget
    ) {
      state.rippleSpawnTimer -= dt;
      if (state.rippleSpawnTimer <= 0) {
        state.rippleSpawnTimer = lvl.rippleSpawnInterval;
        const pattern = selectPatternForChallenge(lvl);
        const activeChannels = getActiveChannels(lvl);
        const channel = activeChannels[Math.floor(Math.random() * activeChannels.length)];

        // Update required wave-splitter target notches for this ripple pattern
        const targetArr =
          state.nodes.length >= 4
            ? pattern.targets4
            : state.nodes.length >= 3
              ? pattern.targets3
              : pattern.targets;
        state.nodes.forEach((n, idx) => {
          n.targetPhase = targetArr[idx] ?? 1;
        });
        updateAlignment();

        state.incomingWarning = {
          pattern,
          channel,
          timer: 1.3
        };
      }
    }

    // Fire constructive cancellation pulse when interferometer is aligned (100%)
    state.cancelCooldown = Math.max(0, state.cancelCooldown - dt);
    if (state.alignment === 100 && state.ripples.length > 0 && state.cancelCooldown <= 0) {
      // Target the ripple closest to a coastal channel
      const target = state.ripples[0];
      state.cancelCooldown = 1.15;
      state.cancelPulses.push({
        x: state.receiver.x,
        y: state.receiver.y,
        targetRipple: target,
        speed: 440
      });
    }

    // Move cancellation pulses toward target ripples
    for (let i = state.cancelPulses.length - 1; i >= 0; i--) {
      const pulse = state.cancelPulses[i];
      const ripple = pulse.targetRipple;
      if (!ripple || ripple.cancelled) {
        state.cancelPulses.splice(i, 1);
        continue;
      }

      const dx = ripple.x - pulse.x;
      const dy = ripple.y - pulse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 18) {
        ripple.cancelled = true;
        state.ripplesCancelled += 1;
        state.challengeIndex += 1;
        const pattern = ripple.pattern;
        const resBoost = lvl.singleChannelOnly ? 34 : 15;
        const reward = pattern ? pattern.energyReward : lvl.rippleReward || 6.0;
        const pts = pattern ? pattern.score : 100;
        state.resonance = Math.min(100, state.resonance + resBoost);
        addEnergy(reward, `+${reward}% Ripple`);
        state.score += pts;
        state.feedbackFlash = { color: "#2be4b8", alpha: 0.28 };
        state.networkSyncWave = 1.0;
        playTone(784, 0.12, "sine", 0.065);
        state.cancelBursts.push({ x: ripple.x, y: ripple.y, radius: 10, alpha: 1 });
        spawnCancellationParticles(ripple.x, ripple.y, pattern ? pattern.color : "#38f2ff");

        // Phase 17: Final Beacon Guardian 3-Stage Progression
        if (lvl.hasGuardian) {
          state.guardianShield = Math.max(
            0,
            Math.round(((lvl.ripplesTarget - state.ripplesCancelled) / lvl.ripplesTarget) * 100)
          );
          const nextStage = state.ripplesCancelled < 2 ? 1 : state.ripplesCancelled < 4 ? 2 : 3;
          if (nextStage > state.guardianStage && state.ripplesCancelled < lvl.ripplesTarget) {
            state.guardianStage = nextStage;
            state.guardianStageFlash = 1.0;
            state.score += 150;
            addEnergy(8, `+8% Stage ${nextStage - 1} Clear`);
            const stageMsg =
              nextStage === 2
                ? "⚡ GUARDIAN STAGE 2: PRISM SYNCHRONIZATION & RESOURCES!"
                : "⚡ GUARDIAN STAGE 3: STORM & FOG SURGE!";
            addFloatingText(WORLD_WIDTH / 2, 125, stageMsg, "#ffb84d");
            setControlAction(`Guardian Stage ${nextStage}/3 Active`, false);
            if (state.recoveryPoints.length === 0) {
              state.recoverySpawnsLeft = Math.max(state.recoverySpawnsLeft, 1);
              state.recoverySpawnTimer = 0.5;
            }
          }
        }
        addFloatingText(
          ripple.x,
          ripple.y - 24,
          lvl.singleChannelOnly
            ? `Challenge ${Math.min(state.ripplesCancelled, lvl.ripplesTarget)}/${lvl.ripplesTarget} (+${pts} pts)`
            : `${pattern ? pattern.name : "Ripple"} Cancelled! (+${pts})`,
          "#2be4b8"
        );
        state.cancelPulses.splice(i, 1);
      } else {
        pulse.x += (dx / dist) * pulse.speed * dt;
        pulse.y += (dy / dist) * pulse.speed * dt;
      }
    }

    // Move destructive ripples toward their coastal channel
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      if (r.cancelled) {
        state.ripples.splice(i, 1);
        continue;
      }

      r.x -= r.speed * dt;
      if (r.x <= r.targetX) {
        // Destructive ripple breached the coastal channel!
        const dmg = r.pattern ? r.pattern.breachDamage : 10;
        state.challengeIndex += 1;
        state.energy = Math.max(0, state.energy - dmg);
        logResourceEvent(`-${dmg}% Breach`);
        state.resonance = Math.max(0, state.resonance - 6);
        state.feedbackFlash = { color: "#ff5c77", alpha: 0.35 };
        addFloatingText(r.targetX, r.y - 26, `${r.channelLabel} Breach! -${dmg}%`, "#ff5c77");
        state.ripples.splice(i, 1);
      }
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

    // Resource drain (scaled by Severe storm), gradual recovery when aligned, & resonance build
    const alignRatio = state.alignment / 100;
    const severePenalty = lvl.hasStormSurvival && state.stormPhase === "severe" ? 1.4 : 0;
    const activeDrain = lvl.energyDrain + (1 - alignRatio) * lvl.misalignPenalty + severePenalty;
    state.energy = Math.max(0, state.energy - activeDrain * dt);

    if (state.alignment === 100) {
      const recovery = (lvl.energyRecovery || 4.8) * dt;
      const before = state.energy;
      state.energy = Math.min(100, state.energy + recovery);
      state.energyRecovered += Math.max(0, state.energy - before);
    }

    if (state.alignment >= 100) {
      state.resonance = Math.min(100, state.resonance + lvl.chargeRate * dt);
    } else if (state.alignment >= 70) {
      state.resonance = Math.min(100, state.resonance + lvl.chargeRate * 0.4 * dt);
    } else {
      state.resonance = Math.max(0, state.resonance - 4.5 * dt);
    }

    if (state.resonance >= 100 && state.ripplesCancelled >= lvl.ripplesTarget) {
      triggerWin();
    } else if (state.energy <= 0) {
      triggerLose();
    }
  }

  function updateHUD() {
    const lvl = LEVELS[state.currentLevelIndex];
    const energyPct = Math.max(0, Math.min(100, state.energy));
    const resPct = Math.max(0, Math.min(100, state.resonance));

    energyValueEl.textContent = `${Math.ceil(energyPct)}%`;
    energyBarEl.style.width = `${energyPct}%`;
    energyBarEl.classList.remove("warning", "low");

    // Phase 5: Three resource states (High, Warning, Critical)
    if (energyPct >= 55) {
      if (energyStateBadgeEl) {
        energyStateBadgeEl.textContent = "HIGH";
        energyStateBadgeEl.className = "state-pill high";
      }
      if (energyCardEl) energyCardEl.classList.remove("critical-pulse");
    } else if (energyPct >= 25) {
      energyBarEl.classList.add("warning");
      if (energyStateBadgeEl) {
        energyStateBadgeEl.textContent = "WARNING";
        energyStateBadgeEl.className = "state-pill warning";
      }
      if (energyCardEl) energyCardEl.classList.remove("critical-pulse");
    } else {
      energyBarEl.classList.add("low");
      if (energyStateBadgeEl) {
        energyStateBadgeEl.textContent = "CRITICAL";
        energyStateBadgeEl.className = "state-pill critical";
      }
      if (energyCardEl) energyCardEl.classList.add("critical-pulse");
    }

    resonanceValueEl.textContent = `${Math.floor(resPct)}%`;
    resonanceBarEl.style.width = `${resPct}%`;

    alignmentBadgeEl.textContent = `${state.alignment}%`;
    alignmentBadgeEl.style.color =
      state.alignment === 100 ? "#2be4b8" : state.alignment >= 70 ? "#ffb84d" : "#ff5c77";

    if (alignmentStatusEl) {
      alignmentStatusEl.classList.remove("aligned", "clashing");
      if (state.alignment === 100) {
        alignmentStatusEl.textContent = "CONSTRUCTIVE";
        alignmentStatusEl.classList.add("aligned");
      } else if (state.alignment >= 70) {
        alignmentStatusEl.textContent = "PARTIAL";
      } else {
        alignmentStatusEl.textContent = "DESTRUCTIVE";
        alignmentStatusEl.classList.add("clashing");
      }
    }

    if (ripplesBadgeEl) {
      ripplesBadgeEl.textContent = `${state.ripplesCancelled} / ${lvl.ripplesTarget}`;
      ripplesBadgeEl.style.color =
        state.ripplesCancelled >= lvl.ripplesTarget ? "#2be4b8" : "#38f2ff";
    }

    if (scoreBadgeEl) {
      scoreBadgeEl.textContent = `${state.score}`;
    }

    if (challengeBadgeEl) {
      challengeBadgeEl.textContent = `CHALLENGE ${state.challengeIndex + 1}`;
    }

    if (resourceHistoryBadgeEl && state.resourceHistory.length > 0) {
      resourceHistoryBadgeEl.textContent = state.resourceHistory.join(" • ");
    }

    if (stormBadgeEl && stormSubBadgeEl) {
      if (!lvl.hasStormSurvival) {
        stormBadgeEl.textContent = lvl.stormIntensity > 0 ? "SQUALL" : "CALM";
        stormBadgeEl.style.color = lvl.stormIntensity > 0 ? "#ffb84d" : "#2be4b8";
        stormSubBadgeEl.textContent = lvl.stormIntensity > 0 ? "ACTIVE" : "CLEAR";
      } else if (state.stormPhase === "severe") {
        stormBadgeEl.textContent = "SEVERE";
        stormBadgeEl.style.color = "#ff5c77";
        stormSubBadgeEl.textContent = `SURVIVED: ${state.stormsSurvived}`;
      } else if (state.stormPhase === "warning") {
        stormBadgeEl.textContent = "WARNING";
        stormBadgeEl.style.color = "#ffb84d";
        stormSubBadgeEl.textContent = `${state.stormPhaseTimer.toFixed(1)}s`;
      } else {
        stormBadgeEl.textContent = "CALM";
        stormBadgeEl.style.color = "#2be4b8";
        stormSubBadgeEl.textContent = `SAFE ${state.stormPhaseTimer.toFixed(1)}s`;
      }
    }

    updateBeaconControlPanel(lvl);
  }

  function updateBeaconControlPanel(lvl) {
    if (!panelNodesListEl) return;

    // 1. Overall Beacon Activation Progress Meter
    const rippleRatio = Math.min(1, state.ripplesCancelled / Math.max(1, lvl.ripplesTarget));
    const activationPct = Math.round(
      state.resonance * 0.45 + rippleRatio * 35 + (state.alignment / 100) * 20
    );
    if (panelActivationPctEl) panelActivationPctEl.textContent = `${activationPct}%`;
    if (panelActivationBarEl) panelActivationBarEl.style.width = `${activationPct}%`;

    // 2. Active Prism Nodes Status (DOM-cached to avoid unnecessary innerHTML churn)
    const nodesMarkup = state.nodes
      .map((n, idx) => {
        const matched = n.phase === n.targetPhase;
        return `<div class="panel-node-row ${matched ? "aligned" : ""}" data-node-idx="${idx}">
          <span>${n.label}</span>
          <strong>Pos ${n.phase + 1}/4 • ${matched ? "LOCKED" : "OFFSET"}</strong>
        </div>`;
      })
      .join("");
    if (nodesMarkup !== state.lastNodesMarkup) {
      state.lastNodesMarkup = nodesMarkup;
      panelNodesListEl.innerHTML = nodesMarkup;
    }

    // 3. Environment & Hazard Telemetry
    if (panelEnergyStatusEl) {
      const eState = state.energy >= 55 ? "HIGH" : state.energy >= 25 ? "WARN" : "CRIT";
      panelEnergyStatusEl.textContent = `${Math.ceil(state.energy)}% (${eState}) • +${state.energyRecovered.toFixed(0)}%`;
    }
    if (panelStormStatusEl) {
      panelStormStatusEl.textContent = lvl.hasStormSurvival
        ? `${state.stormPhase.toUpperCase()} (${state.stormsSurvived} survived)`
        : lvl.stormIntensity > 0
          ? "SQUALL"
          : "CALM";
    }
    if (panelFogStatusEl) {
      panelFogStatusEl.textContent = !lvl.hasFogBands
        ? "CLEAR"
        : state.fogApproachingChannel
          ? "REFRACTING"
          : "DRIFTING";
    }
    if (panelShadowStatusEl) {
      if (!lvl.shadowHazard) {
        panelShadowStatusEl.textContent = "INACTIVE";
      } else if (!state.shadowActive) {
        panelShadowStatusEl.textContent = `FORMING (${Math.max(0, 3 - state.levelTime).toFixed(1)}s)`;
      } else {
        panelShadowStatusEl.textContent = state.shadowNear
          ? `CLOSE! (${Math.round(state.shadowDist)}px)`
          : `SAFE (${Math.round(state.shadowDist)}px)`;
      }
    }

    // 4. Objective Checklist
    if (chkAlignEl) {
      chkAlignEl.classList.toggle("done", state.alignment === 100);
      chkAlignEl.textContent = `Align Prism Network (${state.alignment}%)`;
    }
    if (chkRipplesEl) {
      const doneR = state.ripplesCancelled >= lvl.ripplesTarget;
      chkRipplesEl.classList.toggle("done", doneR);
      chkRipplesEl.textContent = `Cancel Ripples (${Math.min(state.ripplesCancelled, lvl.ripplesTarget)}/${lvl.ripplesTarget})`;
    }
    if (chkResonanceEl) {
      chkResonanceEl.classList.toggle("done", state.resonance >= 100);
      chkResonanceEl.textContent = `Lock Resonance (${Math.floor(state.resonance)}%)`;
    }

    // 5. Control Action Feedback
    if (panelActionLogEl) {
      panelActionLogEl.textContent = state.lastControlAction.text;
      panelActionLogEl.classList.toggle("err", state.lastControlAction.err);
    }

    // 6. Phase 18: Dedicated Final Challenge HUD (Level 5)
    if (finalArenaHudEl) {
      finalArenaHudEl.classList.toggle("hidden", !lvl.hasGuardian);
      if (lvl.hasGuardian) {
        const stageTitles = [
          "1/3 • Align Central Prism",
          "2/3 • Sync Wave-Splitters",
          "3/3 • Cancel Storm Ripples"
        ];
        const stability = Math.round(
          state.resonance * 0.5 + (100 - state.guardianShield) * 0.5
        );
        if (finalStageTextEl) {
          finalStageTextEl.textContent = stageTitles[state.guardianStage - 1] || "FINAL";
        }
        if (finalStabilityTextEl) {
          finalStabilityTextEl.textContent = `${stability}%`;
        }
        if (finalShieldTextEl) {
          finalShieldTextEl.textContent = `${state.guardianShield}%`;
        }
      }
    }
  }

  if (panelNodesListEl) {
    panelNodesListEl.addEventListener("click", (e) => {
      const row = e.target.closest("[data-node-idx]");
      if (!row || state.mode !== "playing") return;
      const idx = Number(row.dataset.nodeIdx);
      if (state.nodes[idx]) {
        tuneNode(state.nodes[idx], e.shiftKey ? -1 : 1);
      }
    });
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
    drawCoastalChannels();
    drawPlatforms();
    drawGuardianArena(lvl);
    drawGiantCentralBeacon(lvl);
    drawBeaconGuardian(lvl);
    drawInterferometerBeams();
    drawEmitterAndReceiver();
    drawWaveSplitterNodes();
    drawRecoveryPoints();
    drawRipplesAndPulses();
    drawPlayer();
    drawAtmosphere(lvl);
    drawFogBands(lvl);
    drawShadowHazard(lvl);
    drawChallengeProgress(lvl);
    drawFloatingTexts();
    drawFeedbackFlash();
    drawBeaconActivationBeam();
    drawLevelTransition(lvl);
  }

  function drawLevelTransition(lvl) {
    if (state.levelTransition <= 0) return;
    ctx.save();
    const alpha = state.levelTransition;
    ctx.fillStyle = `rgba(4, 11, 22, ${(alpha * 0.65).toFixed(2)})`;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    ctx.globalAlpha = Math.min(1, alpha * 1.4);
    ctx.font = "800 22px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#38f2ff";
    ctx.fillText(`LEVEL ${lvl.id}: ${lvl.name.toUpperCase()}`, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 8);

    ctx.font = "600 12px Segoe UI, sans-serif";
    ctx.fillStyle = "#ffb84d";
    ctx.fillText(lvl.description, WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 18);
    ctx.restore();
  }

  function drawBeaconActivationBeam() {
    if (state.beaconActivationAnim <= 0) return;
    ctx.save();
    const alpha = state.beaconActivationAnim;
    const beamW = 24 + (1 - alpha) * 40;
    const grad = ctx.createLinearGradient(state.receiver.x, state.receiver.y, state.receiver.x, 0);
    grad.addColorStop(0, `rgba(43, 228, 184, ${(alpha * 0.85).toFixed(2)})`);
    grad.addColorStop(1, "rgba(56, 242, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(state.receiver.x - beamW / 2, 0, beamW, state.receiver.y);
    ctx.restore();
  }

  function drawSkyAndStars(lvl) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    if (lvl.theme === "final") {
      skyGrad.addColorStop(0, "#05020d");
      skyGrad.addColorStop(0.5, "#150e2b");
      skyGrad.addColorStop(1, "#1e2e4a");
    } else if (lvl.theme === "storm") {
      skyGrad.addColorStop(0, "#02050d");
      skyGrad.addColorStop(0.5, "#091526");
      skyGrad.addColorStop(1, "#112840");
    } else if (lvl.theme === "aurora") {
      skyGrad.addColorStop(0, "#05071b");
      skyGrad.addColorStop(0.5, "#111b44");
      skyGrad.addColorStop(1, "#143d59");
    } else {
      skyGrad.addColorStop(0, "#040b16");
      skyGrad.addColorStop(0.55, "#0b2038");
      skyGrad.addColorStop(1, "#123452");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Phase 13: Lightning sky flash & forked bolt
    if (lvl.hasLightning && state.lightningFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(180, 225, 255, ${(state.lightningFlash * 0.24).toFixed(2)})`;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      ctx.strokeStyle = `rgba(220, 248, 255, ${state.lightningFlash.toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let lx = state.lightningX;
      ctx.moveTo(lx, 0);
      for (let ly = 25; ly <= 230; ly += 34) {
        lx += Math.sin(ly * 0.3 + state.lightningX) * 22;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Phase 10: Distinct aurora prism ribbon for Level 3
    if (lvl.theme === "aurora") {
      ctx.save();
      const auroraGrad = ctx.createLinearGradient(140, 20, 980, 190);
      auroraGrad.addColorStop(0, "rgba(43, 228, 184, 0)");
      auroraGrad.addColorStop(0.35, "rgba(43, 228, 184, 0.14)");
      auroraGrad.addColorStop(0.65, "rgba(157, 78, 221, 0.16)");
      auroraGrad.addColorStop(1, "rgba(56, 242, 255, 0)");
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(100, 140);
      for (let x = 100; x <= 1040; x += 40) {
        const y = 95 + Math.sin(x * 0.008 + state.time * 0.7) * 28;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(1040, 195);
      ctx.lineTo(100, 210);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Phase 11: Successful Prism Synchronization Completion Wave
    if (state.syncSuccessAnim > 0) {
      ctx.save();
      const waveRadius = (1 - state.syncSuccessAnim) * 480 + 20;
      ctx.strokeStyle = `rgba(43, 228, 184, ${(state.syncSuccessAnim * 0.65).toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(state.receiver.x, state.receiver.y, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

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
      ctx.fillStyle = `rgba(${s.hue}, ${alpha.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }

    // Phase 2 & 13: Drifting coastal night / storm clouds
    for (const cloud of CLOUDS) {
      ctx.save();
      ctx.fillStyle =
        lvl.theme === "storm"
          ? `rgba(22, 34, 52, ${(cloud.alpha * 3.8).toFixed(2)})`
          : `rgba(130, 180, 220, ${cloud.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, cloud.w * 0.5, cloud.h * 0.5, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x - cloud.w * 0.28, cloud.y + 4, cloud.w * 0.34, cloud.h * 0.42, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + cloud.w * 0.28, cloud.y + 5, cloud.w * 0.36, cloud.h * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Remove duplicate syncSuccessAnim block if present below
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
    const lanternCenterX = baseX + 22;
    const lanternCenterY = 168;

    // Phase 2: Rotating dual volumetric lighthouse beams (primary + faint counter-beam)
    const sweepAngle = Math.sin(state.time * 0.62) * 0.26 - 0.06;
    const beamStrength = Math.max(0.55, 1 - lvl.fogIntensity * 0.35);
    ctx.save();
    ctx.translate(lanternCenterX, lanternCenterY);
    ctx.rotate(sweepAngle);

    // Primary forward Fresnel beam
    const beamGrad = ctx.createLinearGradient(0, 0, 960, 0);
    beamGrad.addColorStop(0, `rgba(255, 222, 140, ${(0.48 * beamStrength).toFixed(2)})`);
    beamGrad.addColorStop(0.42, `rgba(56, 242, 255, ${(0.18 * beamStrength).toFixed(2)})`);
    beamGrad.addColorStop(1, "rgba(56, 242, 255, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(960, -135);
    ctx.lineTo(960, 135);
    ctx.lineTo(0, 11);
    ctx.closePath();
    ctx.fill();

    // Secondary soft rear counter-beam
    const rearGrad = ctx.createLinearGradient(0, 0, -240, 0);
    rearGrad.addColorStop(0, "rgba(255, 200, 110, 0.2)");
    rearGrad.addColorStop(1, "rgba(255, 200, 110, 0)");
    ctx.fillStyle = rearGrad;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-240, -55);
    ctx.lineTo(-240, 55);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tower body (tapered stone masonry)
    const towerGrad = ctx.createLinearGradient(baseX - 8, 0, baseX + 52, 0);
    towerGrad.addColorStop(0, "#142437");
    towerGrad.addColorStop(0.65, "#1f3752");
    towerGrad.addColorStop(1, "#0f1c2b");
    ctx.fillStyle = towerGrad;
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

    // Subtle stone masonry seams
    ctx.strokeStyle = "rgba(8, 17, 29, 0.45)";
    ctx.lineWidth = 1;
    for (let y = 215; y < baseY; y += 22) {
      const inset = ((baseY - y) / (baseY - 195)) * 10;
      ctx.beginPath();
      ctx.moveTo(baseX - 6 + inset * 0.9, y);
      ctx.lineTo(baseX + 50 - inset * 0.9, y);
      ctx.stroke();
    }

    // Lit arched lighthouse windows
    const windowYs = [230, 298, 368];
    for (const wy of windowYs) {
      ctx.fillStyle = "#0b1522";
      ctx.beginPath();
      ctx.roundRect(lanternCenterX - 4, wy, 8, 13, [4, 4, 1, 1]);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 198, 102, 0.85)";
      ctx.fillRect(lanternCenterX - 2, wy + 3, 4, 8);
    }

    // Lantern room gallery & iron railing
    ctx.fillStyle = "#0c1929";
    ctx.fillRect(baseX - 3, 184, 50, 12);
    ctx.strokeStyle = "#3a6289";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(baseX - 4, 178, 52, 6);

    // Glowing Fresnel Lantern Core
    const lanternGlow = ctx.createRadialGradient(lanternCenterX, lanternCenterY, 4, lanternCenterX, lanternCenterY, 74);
    lanternGlow.addColorStop(0, "rgba(255, 232, 150, 0.98)");
    lanternGlow.addColorStop(0.35, "rgba(255, 184, 77, 0.42)");
    lanternGlow.addColorStop(1, "rgba(255, 184, 77, 0)");
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(lanternCenterX, lanternCenterY, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffe599";
    ctx.fillRect(baseX + 10, 152, 24, 30);

    // Rotating Fresnel lens prism bars inside lantern glass
    ctx.strokeStyle = "rgba(255, 145, 45, 0.7)";
    ctx.lineWidth = 1.5;
    const lensShift = Math.sin(state.time * 2.5) * 6;
    ctx.beginPath();
    ctx.moveTo(lanternCenterX + lensShift, 152);
    ctx.lineTo(lanternCenterX + lensShift, 182);
    ctx.stroke();

    // Lighthouse cap & lightning spire
    ctx.fillStyle = "#122438";
    ctx.beginPath();
    ctx.moveTo(baseX + 4, 152);
    ctx.lineTo(baseX + 40, 152);
    ctx.lineTo(lanternCenterX, 130);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#6294c2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lanternCenterX, 130);
    ctx.lineTo(lanternCenterX, 118);
    ctx.stroke();
  }

  function drawOceanWaves(lvl) {
    const waveLayers = [
      { baseY: 458, amp: 5, freq: 0.014, speed: 1.1, color: "rgba(9, 36, 62, 0.94)", crest: "rgba(56, 242, 255, 0.1)" },
      { baseY: 478, amp: 6.5, freq: 0.018, speed: 1.6, color: "rgba(13, 52, 86, 0.9)", crest: "rgba(56, 242, 255, 0.16)" },
      { baseY: 500, amp: 8, freq: 0.022, speed: 2.1, color: "rgba(18, 72, 114, 0.88)", crest: "rgba(92, 248, 255, 0.22)" },
      { baseY: 524, amp: 9.5, freq: 0.027, speed: 2.8, color: "rgba(24, 96, 142, 0.94)", crest: "rgba(160, 252, 255, 0.28)" }
    ];

    const phaseWaveMult = !lvl.hasStormSurvival
      ? 1
      : state.stormPhase === "severe"
        ? 1.42
        : state.stormPhase === "warning"
          ? 1.15
          : 0.72;
    const stormBoost = (1 + lvl.stormIntensity * 0.7) * phaseWaveMult;

    for (const layer of waveLayers) {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, WORLD_HEIGHT);

      for (let x = 0; x <= WORLD_WIDTH; x += 14) {
        const secondary = Math.cos(x * layer.freq * 1.9 - state.time * layer.speed * 0.8) * (layer.amp * 0.3);
        const y =
          layer.baseY +
          (Math.sin(x * layer.freq + state.time * layer.speed) * layer.amp + secondary) * stormBoost;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
      ctx.closePath();
      ctx.fill();

      // Dynamic crest foam & cyan highlight
      ctx.strokeStyle = layer.crest;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 14) {
        const secondary = Math.cos(x * layer.freq * 1.9 - state.time * layer.speed * 0.8) * (layer.amp * 0.3);
        const y =
          layer.baseY +
          (Math.sin(x * layer.freq + state.time * layer.speed) * layer.amp + secondary) * stormBoost;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Phase 2: Dynamic lighting & reflections on the ocean (Moon, Sweeping Beam, Prism Nodes)
    drawOceanReflections();

    // Phase 2: Animated sea spray droplets
    ctx.save();
    for (const drop of SEA_SPRAY) {
      const alpha = (1 - drop.life / drop.maxLife) * 0.65;
      ctx.fillStyle = `rgba(195, 245, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawOceanReflections() {
    ctx.save();
    // Moon reflection column
    for (let i = 0; i < 6; i++) {
      const y = 468 + i * 14;
      const w = 38 - i * 4 + Math.sin(state.time * 3 + i) * 6;
      ctx.fillStyle = `rgba(195, 240, 255, ${(0.18 - i * 0.022).toFixed(3)})`;
      ctx.fillRect(870 - w / 2 + Math.sin(state.time * 2 + i) * 5, y, w, 3);
    }

    // Sweeping lighthouse beam reflection on water
    const beamWaterX = 480 + Math.sin(state.time * 0.62) * 260;
    for (let i = 0; i < 5; i++) {
      const y = 472 + i * 16;
      const w = 75 - i * 8;
      ctx.fillStyle = `rgba(255, 205, 115, ${(0.14 - i * 0.02).toFixed(3)})`;
      ctx.fillRect(beamWaterX - w / 2 + Math.cos(state.time * 3.2 + i) * 7, y, w, 3);
    }

    // Glowing prism node reflections
    for (const node of state.nodes) {
      const matched = node.phase === node.targetPhase;
      const col = matched ? "43, 228, 184" : "56, 242, 255";
      for (let i = 0; i < 3; i++) {
        const y = 476 + i * 15;
        const w = 26 - i * 5 + Math.sin(state.time * 4 + i) * 3;
        ctx.fillStyle = `rgba(${col}, ${(0.16 - i * 0.04).toFixed(3)})`;
        ctx.fillRect(node.x - w / 2, y, w, 2.5);
      }
    }
    ctx.restore();
  }

  function drawPlatforms() {
    for (const plat of PLATFORMS) {
      const grad = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
      if (plat.type === "bridge") {
        grad.addColorStop(0, "#1f4261");
        grad.addColorStop(1, "#0d2033");
      } else {
        grad.addColorStop(0, "#21384f");
        grad.addColorStop(0.5, "#132436");
        grad.addColorStop(1, "#08121e");
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 8);
      ctx.fill();

      // Phase 2: Coastal cliff strata & rocky facet highlights
      if (plat.type !== "bridge") {
        ctx.fillStyle = "rgba(56, 110, 145, 0.16)";
        ctx.beginPath();
        ctx.moveTo(plat.x + 12, plat.y + 18);
        ctx.lineTo(plat.x + plat.w * 0.45, plat.y + 30);
        ctx.lineTo(plat.x + plat.w * 0.72, plat.y + 16);
        ctx.lineTo(plat.x + plat.w - 10, plat.y + 42);
        ctx.lineTo(plat.x + plat.w - 10, plat.y + plat.h - 10);
        ctx.lineTo(plat.x + 12, plat.y + plat.h - 10);
        ctx.closePath();
        ctx.fill();

        // Wet coastal tide line near ocean surface
        ctx.fillStyle = "rgba(4, 15, 28, 0.45)";
        ctx.fillRect(plat.x, Math.max(plat.y + 10, 456), plat.w, plat.y + plat.h - Math.max(plat.y + 10, 456));
      } else {
        // Support struts under center prism platform
        ctx.strokeStyle = "#1c3d5c";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(plat.x + 28, plat.y + plat.h);
        ctx.lineTo(plat.x + 16, plat.y + plat.h + 70);
        ctx.moveTo(plat.x + plat.w - 28, plat.y + plat.h);
        ctx.lineTo(plat.x + plat.w - 16, plat.y + plat.h + 70);
        ctx.stroke();
      }

      // Top rim highlight (coastal moss / prism reflection)
      ctx.fillStyle = plat.type === "bridge" ? "#38f2ff" : "#3582a1";
      ctx.fillRect(plat.x + 6, plat.y, plat.w - 12, 4);
    }
  }

  function drawInterferometerBeams() {
    const [nodeA, nodeB, nodeC, nodeD] = state.nodes;
    const align = state.alignment;

    const beamColorA =
      nodeA.phase === nodeA.targetPhase ? "#2be4b8" : "rgba(56, 242, 255, 0.72)";
    const beamColorB =
      nodeB.phase === nodeB.targetPhase ? "#2be4b8" : "rgba(56, 242, 255, 0.72)";
    const finalColor =
      align === 100 ? "#2be4b8" : align >= 70 ? "#ffb84d" : "#ff5c77";

    if (nodeD) {
      // Phase 10: 4-Node Dual Interferometer Assembly Mesh (Level 3+)
      const beamColorC =
        nodeC.phase === nodeC.targetPhase ? "#2be4b8" : "rgba(56, 242, 255, 0.72)";
      const beamColorD =
        nodeD.phase === nodeD.targetPhase ? "#2be4b8" : "rgba(56, 242, 255, 0.72)";

      // Assembly 1: Emitter -> A, C -> B
      drawWaveBeam(state.emitter, nodeA, beamColorA, nodeA.phase, true);
      drawWaveBeam(state.emitter, nodeC, beamColorC, nodeC.phase, true);
      drawWaveBeam(nodeA, nodeC, beamColorA, (nodeA.phase + nodeC.phase) % 4, true);
      drawWaveBeam(nodeC, nodeB, beamColorB, (nodeC.phase + nodeB.phase) % 4, true);
      drawWaveBeam(nodeA, nodeB, "rgba(56, 242, 255, 0.25)", (nodeA.phase + nodeB.phase) % 4, false);

      // Assembly 2: C, B -> D -> Receiver
      drawWaveBeam(nodeC, nodeD, beamColorD, (nodeC.phase + nodeD.phase) % 4, true);
      drawWaveBeam(nodeB, nodeD, beamColorD, (nodeB.phase + nodeD.phase) % 4, true);
      drawWaveBeam(nodeD, state.receiver, finalColor, nodeD.phase, true);
      drawWaveBeam(nodeB, state.receiver, finalColor, nodeB.phase, true);
    } else if (nodeC) {
      // Phase 9: 3-Node Connected Prism Network Routing Paths
      const beamColorC =
        nodeC.phase === nodeC.targetPhase ? "#2be4b8" : "rgba(56, 242, 255, 0.72)";

      drawWaveBeam(state.emitter, nodeA, beamColorA, nodeA.phase, true);
      drawWaveBeam(state.emitter, nodeC, beamColorC, nodeC.phase, true);
      drawWaveBeam(nodeA, nodeC, beamColorA, (nodeA.phase + nodeC.phase) % 4, true);
      drawWaveBeam(nodeC, nodeB, beamColorB, (nodeC.phase + nodeB.phase) % 4, true);
      drawWaveBeam(
        nodeA,
        nodeB,
        align === 100 ? "rgba(43, 228, 184, 0.7)" : "rgba(56, 242, 255, 0.28)",
        (nodeA.phase + nodeB.phase) % 4,
        false
      );
      drawWaveBeam(nodeC, state.receiver, finalColor, nodeC.phase, true);
      drawWaveBeam(nodeB, state.receiver, finalColor, nodeB.phase, true);
    } else {
      // Level 1: Classic 2-Node Interferometer
      drawWaveBeam(state.emitter, nodeA, beamColorA, nodeA.phase, true);
      drawWaveBeam(state.emitter, nodeB, beamColorB, nodeB.phase, true);
      drawWaveBeam(
        nodeA,
        nodeB,
        align === 100 ? "rgba(43, 228, 184, 0.75)" : "rgba(56, 242, 255, 0.35)",
        (nodeA.phase + nodeB.phase) % 4,
        false
      );
      drawWaveBeam(nodeA, state.receiver, finalColor, nodeA.phase, true);
      drawWaveBeam(nodeB, state.receiver, finalColor, nodeB.phase, true);
    }

    // Phase 9: Challenge Completion Network Sync Pulse across all active nodes
    if (state.networkSyncWave > 0) {
      ctx.save();
      const waveR = (1 - state.networkSyncWave) * 58 + 16;
      ctx.strokeStyle = `rgba(43, 228, 184, ${state.networkSyncWave.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      for (const n of state.nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, waveR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Phase 11: Successful Prism Synchronization Completion Wave
    if (state.syncSuccessAnim > 0) {
      ctx.save();
      const waveRadius = (1 - state.syncSuccessAnim) * 480 + 20;
      ctx.strokeStyle = `rgba(43, 228, 184, ${(state.syncSuccessAnim * 0.65).toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(state.receiver.x, state.receiver.y, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Phase 3: Constructive vs Destructive Interference Visual at Receiver
    ctx.save();
    if (align === 100) {
      // Constructive resonance rings
      for (let i = 0; i < 2; i++) {
        const r = 24 + ((state.time * 34 + i * 20) % 40);
        const alpha = 1 - (r - 24) / 40;
        ctx.strokeStyle = `rgba(43, 228, 184, ${(alpha * 0.75).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(state.receiver.x, state.receiver.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (align < 70) {
      // Destructive clash spikes
      ctx.strokeStyle = "rgba(255, 92, 119, 0.75)";
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 6; i++) {
        const ang = state.time * 3 + (i * Math.PI) / 3;
        const inner = 18;
        const outer = 28 + Math.sin(state.time * 14 + i) * 5;
        ctx.beginPath();
        ctx.moveTo(state.receiver.x + Math.cos(ang) * inner, state.receiver.y + Math.sin(ang) * inner);
        ctx.lineTo(state.receiver.x + Math.cos(ang) * outer, state.receiver.y + Math.sin(ang) * outer);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawWaveBeam(from, to, color, phaseIndex, withPackets) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const phaseShift = phaseIndex * (Math.PI / 2);
    const amp = state.alignment === 100 ? 10 : state.alignment < 70 ? 6 : 8;

    ctx.save();
    ctx.translate(from.x, from.y);
    ctx.rotate(angle);

    // Outer glow line
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = state.alignment === 100 ? 8 : 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dist, 0);
    ctx.stroke();

    // Animated sinusoidal wave interference path (with sea-fog refraction distortion)
    const lvl = LEVELS[state.currentLevelIndex];
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const step = 8;
    for (let x = 0; x <= dist; x += step) {
      const env = Math.sin((x / dist) * Math.PI); // Taper at endpoints
      const jitter = state.alignment < 70 ? Math.sin(x * 0.23 + state.time * 19) * 2.5 : 0;
      let fogDistort = 0;
      if (lvl.hasFogBands) {
        const worldX = from.x + Math.cos(angle) * x;
        for (const band of state.fogBands) {
          if (worldX >= band.x && worldX <= band.x + band.w) {
            fogDistort = Math.sin(worldX * 0.14 + state.time * 15) * 5.5;
            break;
          }
        }
      }
      const stormJitter =
        state.stormInterference > 0 ? Math.sin(x * 0.31 + state.time * 28) * 5.0 : 0;
      const y =
        (Math.sin(x * 0.055 - state.time * 7 + phaseShift) * amp + jitter + fogDistort + stormJitter) *
        env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Phase 3: Traveling wave-packet photon along the beam
    if (withPackets) {
      const t = (state.time * 0.65 + phaseIndex * 0.25) % 1;
      const px = t * dist;
      const py = Math.sin(px * 0.055 - state.time * 7 + phaseShift) * amp * Math.sin(t * Math.PI);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawGuardianArena(lvl) {
    if (!lvl.hasGuardian) return;

    ctx.save();
    // Arena boundary pylons & glowing prism connections around the arena
    const pulse = 0.35 + 0.2 * Math.sin(state.time * 3);
    ctx.strokeStyle =
      state.guardianStageFlash > 0
        ? "rgba(255, 184, 77, 0.85)"
        : `rgba(199, 125, 255, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 12, WORLD_WIDTH - 32, WORLD_HEIGHT - 24);

    // Glowing prism perimeter conduits linking corner pylons to the Giant Central Beacon
    const corners = [
      { x: 26, y: 20 },
      { x: WORLD_WIDTH - 26, y: 20 },
      { x: 26, y: 440 },
      { x: WORLD_WIDTH - 26, y: 440 }
    ];
    ctx.strokeStyle =
      state.alignment === 100 ? "rgba(43, 228, 184, 0.28)" : "rgba(56, 242, 255, 0.16)";
    ctx.lineWidth = 1.4;
    for (const c of corners) {
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(578, 165);
      ctx.stroke();

      // Corner prism pylon crystal
      ctx.fillStyle = "#38f2ff";
      ctx.beginPath();
      ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBeaconGuardian(lvl) {
    if (!lvl.hasGuardian) return;

    const gx = 578;
    const gy = 165;

    ctx.save();

    // Stage completion burst effect
    if (state.guardianStageFlash > 0) {
      const r = (1 - state.guardianStageFlash) * 240 + 30;
      ctx.strokeStyle = `rgba(255, 184, 77, ${state.guardianStageFlash.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Guardian defeat stabilization wave
    if (state.guardianDefeatedAnim > 0) {
      const r = (1 - state.guardianDefeatedAnim) * 420 + 30;
      ctx.strokeStyle = `rgba(43, 228, 184, ${state.guardianDefeatedAnim.toFixed(2)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (state.guardianShield > 0) {
      // Swirling dark-energy guardian aura & spectral wings around the Final Beacon
      const auraR = 68 + Math.sin(state.time * 3.5) * 6;
      const grad = ctx.createRadialGradient(gx, gy, 18, gx, gy, auraR);
      grad.addColorStop(0, "rgba(18, 6, 36, 0.78)");
      grad.addColorStop(0.65, "rgba(157, 78, 221, 0.38)");
      grad.addColorStop(1, "rgba(255, 56, 100, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Spectral wings / cloak arcs
      const wingSpan = 58 + Math.sin(state.time * 4) * 6;
      ctx.fillStyle = "rgba(35, 10, 58, 0.72)";
      ctx.beginPath();
      ctx.moveTo(gx, gy - 28);
      ctx.quadraticCurveTo(gx - wingSpan, gy - 14, gx - wingSpan * 0.75, gy + 26);
      ctx.lineTo(gx, gy + 10);
      ctx.lineTo(gx + wingSpan * 0.75, gy + 26);
      ctx.quadraticCurveTo(gx + wingSpan, gy - 14, gx, gy - 28);
      ctx.closePath();
      ctx.fill();

      // Counter-rotating dark-prism rune ring
      ctx.strokeStyle = "rgba(255, 92, 119, 0.45)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 62, 22, -state.time * 0.8, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting shadow tendrils
      for (let i = 0; i < 4; i++) {
        const ang = state.time * (1.4 + state.guardianStage * 0.35) + (i * Math.PI) / 2;
        const tx = gx + Math.cos(ang) * 54;
        const ty = gy + Math.sin(ang) * 26;
        ctx.fillStyle = "rgba(255, 92, 119, 0.75)";
        ctx.beginPath();
        ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Guardian eyes above the beacon
      ctx.fillStyle = "#ff4d6d";
      ctx.beginPath();
      ctx.arc(gx - 10, gy - 48, 3.2, 0, Math.PI * 2);
      ctx.arc(gx + 10, gy - 48, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Guardian Progress Meter (top-left/bottom-bar inside arena)
    if (state.mode === "playing") {
      const barW = 220;
      const barX = (WORLD_WIDTH - barW) / 2;
      const barY = 78;
      const stageNames = ["ALIGNMENT", "SYNC & ENERGY", "STORM & FOG"];
      const stageLabel = stageNames[state.guardianStage - 1] || "FINAL";

      ctx.fillStyle = "rgba(12, 8, 24, 0.84)";
      ctx.strokeStyle = "rgba(199, 125, 255, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 24, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 92, 119, 0.85)";
      ctx.beginPath();
      ctx.roundRect(barX + 4, barY + 15, ((barW - 8) * state.guardianShield) / 100, 5, 3);
      ctx.fill();

      ctx.font = "700 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e6d4ff";
      ctx.fillText(
        `GUARDIAN STAGE ${state.guardianStage}/3 (${stageLabel}) • SHIELD ${state.guardianShield}%`,
        WORLD_WIDTH / 2,
        barY + 11
      );
    }

    ctx.restore();
  }

  function drawGiantCentralBeacon(lvl) {
    if (!lvl.hasGiantBeacon) return;

    const cx = 578;
    const cy = 165;
    const alignRatio = state.alignment / 100;
    const coreColor =
      state.alignment === 100 ? "#2be4b8" : state.alignment >= 70 ? "#ffb84d" : "#38f2ff";

    ctx.save();

    // Vertical sky-beacon beam when aligned or activated
    if (state.alignment === 100 || state.beaconActivationAnim > 0) {
      const beamAlpha = state.beaconActivationAnim > 0 ? 0.65 : 0.28;
      const beamGrad = ctx.createLinearGradient(cx, cy, cx, 0);
      beamGrad.addColorStop(0, `rgba(43, 228, 184, ${beamAlpha})`);
      beamGrad.addColorStop(1, "rgba(56, 242, 255, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(cx - 18, 0, 36, cy);
    }

    // Energy conduit linking Splitter C to Giant Central Beacon
    ctx.strokeStyle = coreColor;
    ctx.globalAlpha = 0.45 + alignRatio * 0.4;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, 295);
    ctx.lineTo(cx, cy + 32);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Outer rotating prism rings
    ctx.strokeStyle = "rgba(56, 242, 255, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 16, state.time * 0.9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 184, 77, 0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 16, -state.time * 0.9, 0, Math.PI * 2);
    ctx.stroke();

    // Giant radial glow
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 72);
    glow.addColorStop(0, coreColor);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 72, 0, Math.PI * 2);
    ctx.fill();

    // Giant Central Beacon Crystal
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx + 24, cy);
    ctx.lineTo(cx, cy + 34);
    ctx.lineTo(cx - 24, cy);
    ctx.closePath();
    ctx.fill();

    // Inner bright core facet
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx + 11, cy);
    ctx.lineTo(cx, cy + 18);
    ctx.lineTo(cx - 11, cy);
    ctx.closePath();
    ctx.fill();

    ctx.font = "700 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#e6f4ff";
    ctx.fillText("GIANT CENTRAL BEACON", cx, cy - 42);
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
    // Base pedestal with glowing trim
    ctx.fillStyle = "#162b42";
    ctx.fillRect(x - 16, y + 18, 32, 54);
    ctx.fillStyle = "rgba(56, 242, 255, 0.35)";
    ctx.fillRect(x - 18, y + 18, 36, 3);

    // Phase 2: Pulsing orbital energy ring around prism assembly
    const pulse = 24 + Math.sin(state.time * 3.2) * 2.5;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Glowing diamond crystal & inner facet
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 44);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - 20);
    ctx.lineTo(x + 15, y);
    ctx.lineTo(x, y + 20);
    ctx.lineTo(x - 15, y);
    ctx.closePath();
    ctx.fill();

    // Inner bright crystal facet
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x + 7, y);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x - 7, y);
    ctx.closePath();
    ctx.fill();

    ctx.font = "600 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#b9d8f2";
    ctx.fillText(label, x, y - 28);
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

      // Phase 14: Storm warning / severe interference ring on targeted node
      if (
        lvl.hasStormSurvival &&
        (state.stormPhase === "warning" || state.stormPhase === "severe") &&
        state.nodes[state.stormTargetNodeIndex] === node
      ) {
        ctx.strokeStyle =
          state.stormPhase === "severe" ? "rgba(255, 92, 119, 0.9)" : "rgba(255, 184, 77, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Outer phase ring
      ctx.strokeStyle = node.hovered || nearest === node ? "#ffb84d" : "rgba(56, 242, 255, 0.45)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius + 5, 0, Math.PI * 2);
      ctx.stroke();

      // Phase 11: Individual node timing indicator arc
      const lvl = LEVELS[state.currentLevelIndex];
      if (lvl.syncWindow > 0 && matched && node.syncTimer > 0 && state.alignment < 100) {
        const ratio = Math.max(0, Math.min(1, node.syncTimer / lvl.syncWindow));
        ctx.strokeStyle = ratio > 0.45 ? "#2be4b8" : ratio > 0.22 ? "#ffb84d" : "#ff5c77";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(
          node.x,
          node.y,
          node.radius + 10,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * ratio
        );
        ctx.stroke();
      }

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

      // Label, Position & Alignment Status
      ctx.textAlign = "center";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.fillStyle = matched ? "#2be4b8" : "#e6f4ff";
      ctx.fillText(
        `${node.label} • Pos ${node.phase + 1}/4 (${node.phase * 90}°)`,
        node.x,
        node.y - 36
      );

      ctx.font = "700 9px Segoe UI, sans-serif";
      ctx.fillStyle = matched ? "#2be4b8" : "#ffb84d";
      ctx.fillText(matched ? "ALIGNED" : "OFFSET", node.x, node.y - 49);

      if (state.mode === "playing" && (nearest === node || node.hovered)) {
        ctx.font = "600 10px Segoe UI, sans-serif";
        ctx.fillStyle = "#ffb84d";
        ctx.fillText("[Q]/[E] or Click to Shift", node.x, node.y + 42);
      }

      ctx.restore();
    }

    // Phase 11: Successful Prism Synchronization Completion Wave
    if (state.syncSuccessAnim > 0) {
      ctx.save();
      const waveRadius = (1 - state.syncSuccessAnim) * 480 + 20;
      ctx.strokeStyle = `rgba(43, 228, 184, ${(state.syncSuccessAnim * 0.65).toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(state.receiver.x, state.receiver.y, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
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
    // Phase 2: Drifting atmospheric prism & coastal motes
    ctx.save();
    for (const mote of ATMOSPHERIC_MOTES) {
      const y = mote.y + Math.sin(state.time * mote.bobSpeed + mote.phase) * 8;
      const alpha = 0.25 + 0.25 * Math.sin(state.time * 2 + mote.phase);
      ctx.fillStyle = mote.isAmber
        ? `rgba(255, 198, 102, ${alpha.toFixed(2)})`
        : `rgba(86, 245, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mote.x, y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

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

  function drawFogBands(lvl) {
    if (!lvl.hasFogBands || state.fogBands.length === 0) return;

    ctx.save();
    for (const band of state.fogBands) {
      // Dynamic fog visibility modulation
      const dynOpacity = Math.max(
        0.08,
        band.baseOpacity + Math.sin(state.time * band.pulseSpeed + band.phase) * 0.08
      );

      const grad = ctx.createLinearGradient(band.x, 0, band.x + band.w, 0);
      grad.addColorStop(0, "rgba(155, 215, 240, 0)");
      grad.addColorStop(0.35, `rgba(155, 215, 240, ${dynOpacity.toFixed(2)})`);
      grad.addColorStop(0.65, `rgba(185, 235, 255, ${(dynOpacity + 0.05).toFixed(2)})`);
      grad.addColorStop(1, "rgba(155, 215, 240, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(band.x, band.y, band.w, band.h);

      // Shimmering refraction edge lines
      ctx.strokeStyle = `rgba(120, 235, 255, ${(dynOpacity + 0.08).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let y = band.y; y <= band.y + band.h; y += 14) {
        const rx = band.x + band.w * 0.5 + Math.sin(y * 0.06 + state.time * 3 + band.phase) * 14;
        if (y === band.y) ctx.moveTo(rx, y);
        else ctx.lineTo(rx, y);
      }
      ctx.stroke();

      // Approaching edge warning indicator
      if (band.vx < 0 && band.x > WORLD_WIDTH - 90 && band.x < WORLD_WIDTH + 20) {
        ctx.font = "700 9px Segoe UI, sans-serif";
        ctx.textAlign = "right";
        ctx.fillStyle = "#8be9fd";
        ctx.fillText("← FOG BAND", WORLD_WIDTH - 14, band.y + 18);
      } else if (band.vx > 0 && band.x + band.w > -20 && band.x + band.w < 90) {
        ctx.font = "700 9px Segoe UI, sans-serif";
        ctx.textAlign = "left";
        ctx.fillStyle = "#8be9fd";
        ctx.fillText("FOG BAND →", 14, band.y + 18);
      }
    }

    // Clear warning when fog band approaches/crosses the ocean channel
    if (state.mode === "playing" && state.fogApproachingChannel) {
      const pulse = 0.6 + 0.4 * Math.sin(state.time * 8);
      ctx.globalAlpha = pulse;
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = "#8be9fd";
      ctx.fillText("⚠ SEA-FOG REFRACTION IN CHANNEL", 18, 28);
    }
    ctx.restore();
  }

  function drawShadowHazard(lvl) {
    if (!lvl.shadowHazard || state.mode !== "playing") return;

    ctx.save();

    // Phase 8: Draw visual trail connecting 3-second delayed path from shadow to player
    if (state.playerHistory.length > 2) {
      const targetTime = Math.max(0, state.levelTime - 3.0);
      ctx.strokeStyle = "rgba(199, 125, 255, 0.36)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < state.playerHistory.length; i += 2) {
        const pt = state.playerHistory[i];
        if (pt.t < targetTime) continue;
        const cx = pt.x + state.player.w / 2;
        const cy = pt.y + state.player.h / 2;
        if (!started) {
          ctx.moveTo(cx, cy);
          started = true;
        } else {
          ctx.lineTo(cx, cy);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (!state.shadowActive) {
      // 3-second formation countdown ring at starting rock
      const remaining = Math.max(0, 3.0 - state.levelTime);
      ctx.strokeStyle = "rgba(199, 125, 255, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(339, 416, 18 + Math.sin(state.time * 6) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#d8a8ff";
      ctx.fillText(`SHADOW ECHO: ${remaining.toFixed(1)}s`, 339, 386);
      ctx.restore();
      return;
    }

    const sx = state.shadowPos.x + state.player.w / 2;
    const sy = state.shadowPos.y + state.player.h / 2;

    // Approaching proximity warning aura & distance readout
    if (state.shadowNear) {
      const warnPulse = 24 + Math.sin(state.time * 12) * 4;
      ctx.strokeStyle = "rgba(255, 92, 119, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(sx, sy, warnPulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "800 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ff5c77";
      ctx.fillText(`SHADOW CLOSE (${Math.round(state.shadowDist)}px)!`, sx, sy - 30);
    }

    // Trailing shadow silhouette
    const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 26);
    glow.addColorStop(0, "rgba(157, 78, 221, 0.75)");
    glow.addColorStop(1, "rgba(157, 78, 221, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(24, 12, 42, 0.9)";
    ctx.strokeStyle = "#c77dff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(sx - 10, sy - 6, 20, 22, 5);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, sy - 13, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawRecoveryPoints() {
    if (state.recoveryPoints.length === 0) return;

    ctx.save();
    for (const orb of state.recoveryPoints) {
      const bob = Math.sin(state.time * 4) * 4;
      const ratio = Math.max(0, orb.life / orb.maxLife);

      // Outer countdown ring
      ctx.strokeStyle = ratio > 0.35 ? "#38f2ff" : "#ffb84d";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y + bob, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();

      // Glowing prism energy cell core
      const glow = ctx.createRadialGradient(orb.x, orb.y + bob, 2, orb.x, orb.y + bob, 20);
      glow.addColorStop(0, "rgba(56, 242, 255, 0.95)");
      glow.addColorStop(1, "rgba(56, 242, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y + bob, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e6ffff";
      ctx.beginPath();
      ctx.moveTo(orb.x, orb.y + bob - 8);
      ctx.lineTo(orb.x + 7, orb.y + bob);
      ctx.lineTo(orb.x, orb.y + bob + 8);
      ctx.lineTo(orb.x - 7, orb.y + bob);
      ctx.closePath();
      ctx.fill();

      ctx.font = "700 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#8be9fd";
      ctx.fillText("+12% CELL", orb.x, orb.y + bob - 20);
    }
    ctx.restore();
  }

  function drawCoastalChannels() {
    const lvl = LEVELS[state.currentLevelIndex];
    const channels = getActiveChannels(lvl);

    ctx.save();
    for (const ch of channels) {
      // Narrow ocean channel objective corridor highlight on Level 1
      if (lvl.singleChannelOnly) {
        const corridorGrad = ctx.createLinearGradient(ch.x - 24, 448, ch.x + 24, 520);
        corridorGrad.addColorStop(0, "rgba(56, 242, 255, 0.16)");
        corridorGrad.addColorStop(1, "rgba(56, 242, 255, 0)");
        ctx.fillStyle = corridorGrad;
        ctx.fillRect(ch.x - 24, 448, 48, 72);
      }

      // Channel warning buoy / marker gate
      const pulse = 0.45 + 0.3 * Math.sin(state.time * 3.5);
      ctx.strokeStyle = `rgba(255, 184, 77, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ch.x - 10, 460);
      ctx.lineTo(ch.x, 444);
      ctx.lineTo(ch.x + 10, 460);
      ctx.closePath();
      ctx.stroke();

      ctx.font = "700 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255, 200, 115, 0.85)";
      ctx.fillText(lvl.singleChannelOnly ? "NARROW CHANNEL" : ch.label.toUpperCase(), ch.x, 440);
    }
    ctx.restore();
  }

  function drawRipplesAndPulses() {
    ctx.save();

    // Phase 6: Pre-spawn warning indicator before a new ripple challenge enters
    if (state.mode === "playing" && state.incomingWarning) {
      const warn = state.incomingWarning;
      const p = warn.pattern;
      const blink = 0.55 + 0.45 * Math.sin(state.time * 14);

      // Warning pill below challenge progress
      ctx.fillStyle = "rgba(18, 12, 24, 0.85)";
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = blink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(WORLD_WIDTH / 2 - 175, 48, 350, 26, 999);
      ctx.fill();
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = p.color;
      const targetStr =
        state.nodes.length >= 4
          ? `A:${p.targets4[0] + 1} B:${p.targets4[1] + 1} C:${p.targets4[2] + 1} D:${p.targets4[3] + 1}`
          : state.nodes.length >= 3
            ? `A:${p.targets3[0] + 1} B:${p.targets3[1] + 1} C:${p.targets3[2] + 1}`
            : `A:${p.targets[0] + 1} B:${p.targets[1] + 1}`;
      ctx.fillText(
        `INCOMING: ${p.name.toUpperCase()} (${p.speedLabel}) • ALIGN ${targetStr}`,
        WORLD_WIDTH / 2,
        65
      );

      // Right-edge incoming beacon marker
      ctx.fillStyle = p.color;
      ctx.globalAlpha = blink;
      ctx.beginPath();
      ctx.arc(WORLD_WIDTH - 18, 474, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Destructive ripples moving toward coastal channels
    for (const r of state.ripples) {
      const p = r.pattern || { color: "#ff5c77", freq: 0.14, amp: 8, speedLabel: "MED", name: "Ripple" };
      const ring = r.radius + Math.sin(state.time * 8) * 2.5;
      const grad = ctx.createRadialGradient(r.x, r.y, 2, r.x, r.y, ring + 10);
      grad.addColorStop(0, p.color);
      grad.addColorStop(0.6, "rgba(255, 92, 119, 0.28)");
      grad.addColorStop(1, "rgba(255, 92, 119, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(r.x, r.y, ring + 10, 0, Math.PI * 2);
      ctx.fill();

      // Pattern-specific wave frequency & interference arc
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let dy = -18; dy <= 18; dy += 3) {
        const waveX = r.x - Math.cos((dy / 18) * (Math.PI / 2)) * 10 + Math.sin(dy * p.freq + state.time * 12) * (p.amp * 0.45);
        if (dy === -18) ctx.moveTo(waveX, r.y + dy);
        else ctx.lineTo(waveX, r.y + dy);
      }
      ctx.stroke();

      // Secondary harmonic arc for Harmonic Crosswave & Squall Spike
      if (p.id !== "tidal") {
        ctx.strokeStyle = "rgba(255, 220, 140, 0.75)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, ring + 4, Math.PI * 0.7, Math.PI * 1.3);
        ctx.stroke();
      }

      // Pattern tag above ripple
      ctx.font = "700 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = p.color;
      ctx.fillText(`${p.speedLabel} • ${p.name.split(" ")[0].toUpperCase()}`, r.x, r.y - 24);
    }

    // Constructive wave-cancelling pulses
    for (const pulse of state.cancelPulses) {
      ctx.fillStyle = "#2be4b8";
      ctx.shadowColor = "#2be4b8";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Expanding cancellation burst rings
    for (const b of state.cancelBursts) {
      ctx.strokeStyle = `rgba(43, 228, 184, ${Math.max(0, b.alpha).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Phase 6: Cancellation spark particles
    for (const pt of state.cancelParticles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / 0.65));
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawChallengeProgress(lvl) {
    if (state.mode !== "playing") return;

    const cancelled = Math.min(state.ripplesCancelled, lvl.ripplesTarget);
    const lockedNodes = state.nodes.filter((n) => n.phase === n.targetPhase).length;
    const networkPart =
      state.nodes.length >= 3 ? ` • NETWORK: ${lockedNodes}/${state.nodes.length}` : "";
    const syncPart =
      lvl.syncWindow > 0 ? ` • SYNC: ${Math.round(state.syncProgress)}%` : "";
    const label = `LEVEL ${lvl.id} • RIPPLES: ${cancelled}/${lvl.ripplesTarget}${networkPart}${syncPart}`;
    const pillW = lvl.syncWindow > 0 ? 410 : state.nodes.length >= 3 ? 330 : 276;
    const pillX = (WORLD_WIDTH - pillW) / 2;
    const pillY = 14;

    ctx.save();
    ctx.fillStyle = "rgba(6, 16, 28, 0.78)";
    ctx.strokeStyle = state.alignment === 100 ? "rgba(43, 228, 184, 0.7)" : "rgba(56, 242, 255, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, 28, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = state.alignment === 100 ? "#2be4b8" : "#e6f4ff";
    ctx.fillText(label, WORLD_WIDTH / 2, pillY + 18);
    ctx.restore();
  }

  function drawFeedbackFlash() {
    // Phase 5: Low-energy visual warning border when in Critical (<25%) or Warning (<55%)
    if (state.mode === "playing" && state.energy < 25) {
      const pulseAlpha = 0.18 + 0.18 * Math.sin(state.time * 7);
      ctx.save();
      ctx.strokeStyle = "#ff4d6d";
      ctx.globalAlpha = pulseAlpha;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, WORLD_WIDTH - 10, WORLD_HEIGHT - 10);

      ctx.globalAlpha = 0.9;
      ctx.font = "800 11px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillStyle = "#ff5c77";
      ctx.fillText("CRITICAL PRISM ENERGY", WORLD_WIDTH - 20, 28);
      ctx.restore();
    }

    // Phase 11: Successful Prism Synchronization Completion Wave
    if (state.syncSuccessAnim > 0) {
      ctx.save();
      const waveRadius = (1 - state.syncSuccessAnim) * 480 + 20;
      ctx.strokeStyle = `rgba(43, 228, 184, ${(state.syncSuccessAnim * 0.65).toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(state.receiver.x, state.receiver.y, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (state.feedbackFlash.alpha <= 0) return;
    ctx.save();
    ctx.strokeStyle = state.feedbackFlash.color;
    ctx.globalAlpha = state.feedbackFlash.alpha;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, WORLD_WIDTH - 10, WORLD_HEIGHT - 10);
    ctx.restore();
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
