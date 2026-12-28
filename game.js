(() => {
  "use strict";

  const WIDTH = 960;
  const HEIGHT = 540;
  const GROUND_Y = 490;
  const SEED_SCORE = 100;
  const COLLECTION_EFFECT_DURATION = 0.48;
  const CAMERA_BASE_SCALE = 0.985;
  const LEVEL_DURATION_SECONDS = 90;
  const TUTORIAL_TIP_DURATION = 1.2;
  const TUTORIAL_TIPS = [
    "Move: use \u2190/\u2192 or A/D to walk along the starting branch.",
    "Jump: press Space or \u2191 to hop between branches.",
    "Land: steer above a branch and let gravity carry you down safely.",
    "Collect: touch a glowing seed. Each is worth 100 points.",
    "Level 1 goal: collect all 10 seeds, then reach the lower-right branch. Watch for falling branches, thorny vines, and slick leaves."
  ];
  const PLAYER_START_X = 92;
  const PLAYER_SPEED = 260;
  const PLAYER_RENDER_MARGIN = 7;
  const PLAYER_GROUND_ACCELERATION = 1800;
  const PLAYER_SLIPPERY_ACCELERATION = 1450;
  const PLAYER_AIR_ACCELERATION = 900;
  const PLAYER_GROUND_FRICTION = 2100;
  const PLAYER_SLIPPERY_FRICTION = 700;
  const PLAYER_AIR_DRAG = 100;
  const PLAYER_GRAVITY = 1500;
  const PLAYER_JUMP_SPEED = 590;
  const PLAYER_MAX_FALL_SPEED = 900;
  const HAZARD_INVULNERABILITY_DURATION = 1.05;
  const HAZARD_FEEDBACK_DURATION = 0.8;
  const MAX_PARTICLES = 160;

  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d", { alpha: false });
  const gameShell = document.querySelector(".game-shell");
  const startScreen = document.querySelector("#start-screen");
  const mainMenuPanel = document.querySelector("#main-menu");
  const instructionsPanel = document.querySelector("#instructions-screen");
  const resultPanel = document.querySelector("#result-screen");
  const startButton = document.querySelector("#start-button");
  const instructionsButton = document.querySelector("#instructions-button");
  const instructionsStartButton = document.querySelector("#instructions-start-button");
  const backToMenuButton = document.querySelector("#back-to-menu-button");
  const mainMenuButton = document.querySelector("#main-menu-button");
  const restartButton = document.querySelector("#restart-button");
  const instructionsTitle = document.querySelector("#instructions-title");
  const screenTitle = document.querySelector("#screen-title");
  const screenCopy = document.querySelector("#screen-copy");
  const resultSummary = document.querySelector("#result-summary");
  const finalScore = document.querySelector("#final-score");
  const finalSeeds = document.querySelector("#final-seeds");
  const continueButton = document.querySelector("#continue-button");
  const gameToolbar = document.querySelector("#game-toolbar");
  const tutorialTip = document.querySelector("#tutorial-tip");
  const remainingSeedsCount = document.querySelector("#remaining-seeds-count");
  const scoreCount = document.querySelector("#score-count");
  const levelCount = document.querySelector("#level-count");
  const timerCount = document.querySelector("#timer-count");
  const restartGameButton = document.querySelector("#restart-game-button");
  const touchControls = document.querySelector("#touch-controls");
  const soundToggles = Array.from(document.querySelectorAll(".sound-toggle"));

  const levelDefinitions = [
    {
      platforms: [
        { x: 64, y: 390, width: 226 },
        { x: 342, y: 322, width: 198 },
        { x: 613, y: 390, width: 283 },
        { x: 204, y: 252, width: 204 },
        { x: 551, y: 235, width: 199, slippery: true }
      ],
      seeds: [
        { x: 160, y: 360, variant: 0 },
        { x: 244, y: 360, variant: 1 },
        { x: 389, y: 292, variant: 2 },
        { x: 489, y: 292, variant: 0 },
        { x: 666, y: 360, variant: 1 },
        { x: 838, y: 360, variant: 2 },
        { x: 251, y: 222, variant: 3 },
        { x: 361, y: 222, variant: 0 },
        { x: 601, y: 205, variant: 2 },
        { x: 702, y: 205, variant: 1 }
      ],
      hazards: [
        {
          type: "fallingBranch",
          x: 714,
          width: 76,
          height: 14,
          startY: 66,
          impactY: 376,
          warningDuration: 1.35,
          fallDuration: 0.78,
          restDuration: 0.45,
          cycleDuration: 8.5
        },
        {
          type: "thornVine",
          baseX: 460,
          y: 102,
          length: 200,
          swing: 74,
          speed: 0.62,
          phase: 0.4
        }
      ],
      finalPlatformIndex: 2,
      requiredSeeds: 10,
      instruction: TUTORIAL_TIPS[TUTORIAL_TIPS.length - 1],
      timeLimit: LEVEL_DURATION_SECONDS
    },
    {
      platforms: [
        { x: 44, y: 410, width: 132 },
        {
          x: 236,
          y: 334,
          width: 104,
          disappears: {
            cycleDuration: 6.2,
            warningDuration: 1,
            hiddenDuration: 1.1
          }
        },
        { x: 402, y: 262, width: 94, slippery: true },
        { x: 570, y: 328, width: 118 },
        {
          x: 738,
          y: 246,
          width: 108,
          motion: { range: 18, speed: 0.7, phase: 0 }
        },
        { x: 500, y: 180, width: 94 }
      ],
      seeds: [
        { x: 160, y: 380, variant: 1 },
        { x: 254, y: 304, variant: 3 },
        { x: 320, y: 304, variant: 0 },
        { x: 420, y: 232, variant: 2 },
        { x: 478, y: 232, variant: 1 },
        { x: 535, y: 250, variant: 3 },
        { x: 584, y: 298, variant: 0 },
        { x: 692, y: 215, variant: 2 },
        { x: 804, y: 216, variant: 1 },
        { x: 520, y: 150, variant: 3 }
      ],
      hazards: [
        {
          type: "fallingLeaf",
          x: 358,
          width: 25,
          height: 19,
          startY: 52,
          impactY: 471,
          drift: 18,
          warningDuration: 1.15,
          fallDuration: 1.55,
          restDuration: 0.28,
          cycleDuration: 7,
          phaseOffset: 0,
          phase: 0.25
        },
        {
          type: "fallingLeaf",
          x: 692,
          width: 25,
          height: 19,
          startY: 52,
          impactY: 471,
          drift: -18,
          warningDuration: 1.15,
          fallDuration: 1.55,
          restDuration: 0.28,
          cycleDuration: 7,
          phaseOffset: 3.5,
          phase: 2.1
        },
        {
          type: "thornVine",
          baseX: 778,
          y: 80,
          length: 155,
          swing: 58,
          speed: 0.72,
          phase: 1.1
        },
        {
          type: "shiftingLog",
          leftX: 626,
          rightX: 654,
          y: 308,
          width: 24,
          height: 14,
          warningDuration: 1,
          moveDuration: 0.85,
          cycleDuration: 5.2,
          phaseOffset: 0
        }
      ],
      finalPlatformIndex: 5,
      requiredSeeds: 6,
      instruction: "Objective: collect 6 of 10 seeds, then reach the highest bough. Watch the blink, arrow, and hazard warnings as you plan your jumps.",
      timeLimit: LEVEL_DURATION_SECONDS
    }
  ];

  const seedPalettes = [
    { seed: "#c4f178", glow: "rgba(191, 255, 129, 0.36)", vein: "#f1ffc1" },
    { seed: "#ffe38a", glow: "rgba(255, 223, 115, 0.4)", vein: "#fff4be" },
    { seed: "#8cf0d7", glow: "rgba(101, 249, 213, 0.38)", vein: "#d2fff1" },
    { seed: "#ffc995", glow: "rgba(255, 168, 113, 0.38)", vein: "#fff0c4" }
  ];

  const player = {
    x: PLAYER_START_X,
    y: GROUND_Y - 42,
    width: 38,
    height: 42,
    velocityX: 0,
    velocityY: 0,
    onGround: true,
    facing: 1,
    state: "idle",
    animationTime: 0
  };

  const keys = new Set();
  const keyboardKeys = new Set();
  const justPressed = new Set();
  const activeTouchKeys = new Map();
  let currentLevel = 1;
  let unlockedLevel = 1;
  let activeLevel = levelDefinitions[currentLevel - 1];
  let platforms = activeLevel.platforms;
  let platformClock = 0;
  let seedStartPositions = activeLevel.seeds;
  let totalSeeds = activeLevel.seeds.length;
  let requiredSeeds = activeLevel.requiredSeeds;
  let seeds = [];
  let hazards = [];
  let hazardClock = 0;
  let hazardInvulnerability = 0;
  let hazardFeedbackEffects = [];
  let playerOnSlipperyPlatform = false;
  let seedsCollected = 0;
  let score = 0;
  let collectionEffects = [];
  let particles = [];
  let timeRemaining = activeLevel.timeLimit;
  let displayedTime = -1;
  let state = "ready";
  let lastFrameTime = 0;
  let tutorialStep = 0;
  let tutorialStepElapsed = 0;
  let tutorialHasMoved = false;
  let tutorialHasJumped = false;
  let tutorialHasLanded = false;
  let cameraScale = CAMERA_BASE_SCALE;
  let cameraStartScale = CAMERA_BASE_SCALE;
  let cameraTargetScale = CAMERA_BASE_SCALE;
  let cameraTransitionElapsed = 1;
  let cameraTransitionDuration = 1;
  let cameraPulse = 0;
  let audioContext = null;
  let masterGain = null;
  let ambienceGain = null;
  let ambientNoiseBuffer = null;
  let ambientStarted = false;
  let audioEnabled = true;
  let birdChirpTimer = null;

  function updateSoundToggle() {
    for (const soundToggle of soundToggles) {
      soundToggle.textContent = audioEnabled ? "Sound: On" : "Sound: Off";
      soundToggle.setAttribute("aria-pressed", String(audioEnabled));
      soundToggle.setAttribute("aria-label", audioEnabled ? "Mute game audio" : "Enable game audio");
    }
  }

  function markAudioUnavailable(error) {
    audioEnabled = false;
    for (const soundToggle of soundToggles) {
      soundToggle.disabled = true;
      soundToggle.textContent = "Audio unavailable";
      soundToggle.setAttribute("aria-pressed", "false");
      soundToggle.setAttribute("aria-label", "Game audio unavailable");
    }
    if (error) console.error("Rainforest Canopy audio could not be resumed.", error);
  }

  function ensureAudioContext() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      markAudioUnavailable();
      return false;
    }

    if (!audioContext) {
      audioContext = new AudioContextConstructor();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(markAudioUnavailable);
    }
    return true;
  }

  function createAmbientNoise(filterType, frequency, quality, volume) {
    const source = audioContext.createBufferSource();
    source.buffer = ambientNoiseBuffer;
    source.loop = true;
    const filter = audioContext.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = quality;
    const gain = audioContext.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ambienceGain);
    source.start();
    return gain;
  }

  function startGameAudio() {
    if (!audioEnabled || !ensureAudioContext()) return;
    masterGain.gain.setTargetAtTime(0.64, audioContext.currentTime, 0.12);
    if (!ambientStarted) {
      ambienceGain = audioContext.createGain();
      ambienceGain.gain.value = 0.82;
      ambienceGain.connect(masterGain);
      ambientNoiseBuffer = audioContext.createBuffer(
        1,
        audioContext.sampleRate * 3,
        audioContext.sampleRate
      );
      const noiseData = ambientNoiseBuffer.getChannelData(0);
      let filteredNoise = 0;
      for (let index = 0; index < noiseData.length; index += 1) {
        const whiteNoise = Math.random() * 2 - 1;
        filteredNoise = (filteredNoise + 0.025 * whiteNoise) / 1.025;
        noiseData[index] = filteredNoise * 12;
      }

      const windGain = createAmbientNoise("lowpass", 380, 0.45, 0.14);
      createAmbientNoise("lowpass", 1450, 0.35, 0.09);
      const windLfo = audioContext.createOscillator();
      const windDepth = audioContext.createGain();
      windLfo.frequency.value = 0.09;
      windDepth.gain.value = 0.018;
      windLfo.connect(windDepth);
      windDepth.connect(windGain.gain);
      windLfo.start();
      ambientStarted = true;
    }
    if (birdChirpTimer === null) scheduleBirdChirp();
  }

  function scheduleBirdChirp() {
    if (!audioEnabled) return;
    const delay = 2300 + Math.random() * 3900;
    birdChirpTimer = window.setTimeout(() => {
      birdChirpTimer = null;
      if (!audioEnabled) return;
      const noteCount = 2 + Math.floor(Math.random() * 3);
      for (let index = 0; index < noteCount; index += 1) {
        const frequency = 1850 + Math.random() * 850;
        playTone(frequency, frequency * (1.08 + Math.random() * 0.16), 0.11, "sine", 0.035, index * 0.095, ambienceGain);
      }
      scheduleBirdChirp();
    }, delay);
  }

  function playTone(startFrequency, endFrequency, duration, waveform, volume, delay = 0, destination) {
    if (!audioEnabled || !audioContext || !masterGain) return;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const startTime = audioContext.currentTime + delay;
    const output = destination || masterGain;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(startFrequency, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(volume, startTime + Math.min(0.018, duration / 3));
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(envelope);
    envelope.connect(output);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.01);
  }

  function playJumpSound() {
    playTone(360, 610, 0.16, "triangle", 0.09);
  }

  function playCollectionSound() {
    playTone(720, 1050, 0.12, "sine", 0.085);
    playTone(1040, 1480, 0.15, "sine", 0.07, 0.075);
  }

  function playLandingSound() {
    playTone(145, 78, 0.11, "triangle", 0.065);
  }

  function playCompletionSound() {
    playTone(520, 720, 0.2, "sine", 0.11);
    playTone(660, 900, 0.22, "sine", 0.1, 0.12);
    playTone(820, 1180, 0.32, "sine", 0.12, 0.25);
  }

  function toggleGameAudio() {
    audioEnabled = !audioEnabled;
    updateSoundToggle();
    if (audioEnabled) {
      startGameAudio();
      return;
    }
    if (birdChirpTimer !== null) {
      window.clearTimeout(birdChirpTimer);
      birdChirpTimer = null;
    }
    if (audioContext && masterGain) {
      masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
    }
  }

  function showScreenPanel(activePanel) {
    for (const panel of [mainMenuPanel, instructionsPanel, resultPanel]) {
      const isActive = panel === activePanel;
      panel.classList.toggle("is-active", isActive);
      panel.setAttribute("aria-hidden", String(!isActive));
    }
  }

  function showInstructions() {
    gameShell.dataset.ui = "instructions";
    showScreenPanel(instructionsPanel);
    instructionsTitle.focus();
  }

  function returnToMainMenu() {
    if (state === "won") currentLevel = Math.max(currentLevel, unlockedLevel);
    state = "ready";
    resetGame();
    gameToolbar.hidden = true;
    gameShell.dataset.ui = "menu";
    showScreenPanel(mainMenuPanel);
    startScreen.hidden = false;
    startButton.focus();
  }

  function returnFromInstructions() {
    gameShell.dataset.ui = "menu";
    showScreenPanel(mainMenuPanel);
    startButton.focus();
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    const scale = Math.min(canvas.width / WIDTH, canvas.height / HEIGHT);
    const offsetX = (canvas.width - WIDTH * scale) / 2;
    const offsetY = (canvas.height - HEIGHT * scale) / 2;
    context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  }

  function resetGame() {
    activeLevel = levelDefinitions[currentLevel - 1];
    platforms = activeLevel.platforms.map((platform) => ({
      ...platform,
      baseX: platform.x,
      baseY: platform.y,
      state: "stable",
      visibilityProgress: 0
    }));
    platformClock = 0;
    seedStartPositions = activeLevel.seeds;
    totalSeeds = seedStartPositions.length;
    requiredSeeds = activeLevel.requiredSeeds;
    player.x = PLAYER_START_X;
    player.y = platforms[0].y - player.height;
    player.velocityX = 0;
    player.velocityY = 0;
    player.onGround = true;
    player.facing = 1;
    player.state = "idle";
    player.animationTime = 0;
    seeds = seedStartPositions.map((seed, index) => ({
      ...seed,
      phase: index * 1.7
    }));
    hazards = activeLevel.hazards.map((hazard) => {
      let initialX = hazard.x;
      if (initialX === undefined) initialX = hazard.baseX;
      if (initialX === undefined) initialX = hazard.leftX;
      return {
        ...hazard,
        x: initialX,
        currentX: initialX,
        targetX: hazard.type === "shiftingLog" ? hazard.rightX : undefined,
        state: "warning",
        y: hazard.startY === undefined ? hazard.y : hazard.startY
      };
    });
    hazardClock = 0;
    updateHazards();
    hazardInvulnerability = 0;
    hazardFeedbackEffects = [];
    playerOnSlipperyPlatform = false;
    seedsCollected = 0;
    score = 0;
    collectionEffects = [];
    particles = [];
    cameraPulse = 0;
    timeRemaining = activeLevel.timeLimit;
    displayedTime = -1;
    tutorialStep = currentLevel === 1 ? 0 : TUTORIAL_TIPS.length - 1;
    tutorialStepElapsed = 0;
    tutorialHasMoved = false;
    tutorialHasJumped = false;
    tutorialHasLanded = false;
    tutorialTip.textContent = currentLevel === 1 ? TUTORIAL_TIPS[0] : activeLevel.instruction;
    remainingSeedsCount.textContent = String(seeds.length);
    scoreCount.textContent = "0";
    levelCount.textContent = String(currentLevel);
    resultSummary.hidden = true;
    continueButton.hidden = true;
    restartButton.hidden = true;
    updateTimerDisplay();
    keys.clear();
    keyboardKeys.clear();
    justPressed.clear();
    activeTouchKeys.clear();
  }

  function startGame() {
    startGameAudio();
    resetGame();
    state = "playing";
    gameShell.dataset.ui = "playing";
    transitionCamera(0.972, 0.55);
    startScreen.hidden = true;
    gameToolbar.hidden = false;
    canvas.focus();
  }

  function finishGame(won, lossReason = "timeout") {
    if (state !== "playing") return;
    state = won ? "won" : "lost";
    transitionCamera(0.965, 0.35);
    gameToolbar.hidden = true;
    resultSummary.hidden = false;
    restartButton.hidden = false;
    continueButton.hidden = !won || currentLevel !== 1;
    finalScore.textContent = String(score);
    finalSeeds.textContent = `${seedsCollected} / ${totalSeeds}`;

    if (won) {
      if (currentLevel === 1) unlockedLevel = Math.max(unlockedLevel, 2);
      playCompletionSound();
      spawnParticles(
        player.x + player.width / 2,
        player.y + player.height / 2,
        30,
        ["#fff0a8", "#c4f178", "#8cf0d7", "#ffc995"],
        230,
        -160,
        250
      );
      cameraPulse = Math.max(cameraPulse, 0.035);
      screenTitle.textContent = `Level ${currentLevel} Complete!`;
      screenCopy.textContent = currentLevel === 1
        ? "All required seeds collected and the final bough reached. Level 2 is unlocked!"
        : `${seedsCollected} seeds collected (${requiredSeeds} required) and the highest branch reached!`;
      restartButton.textContent = `Replay Level ${currentLevel}`;
    } else {
      const fellFromCanopy = lossReason === "fall";
      screenTitle.textContent = fellFromCanopy ? "Fell from the canopy!" : "Time's up!";
      screenCopy.textContent = fellFromCanopy
        ? `You fell out of the canopy before reaching a branch. You collected ${seedsCollected} of ${totalSeeds} seeds; ${requiredSeeds} are required.`
        : `Time ran out before the objective was complete. You collected ${seedsCollected} of ${totalSeeds} seeds; ${requiredSeeds} are required.`;
      restartButton.textContent = `Restart Level ${currentLevel}`;
    }

    gameShell.dataset.ui = "result";
    startScreen.hidden = false;
    showScreenPanel(resultPanel);
    if (continueButton.hidden) restartButton.focus();
    else continueButton.focus();
  }

  function continueToNextLevel() {
    if (unlockedLevel <= currentLevel || unlockedLevel > levelDefinitions.length) return;
    currentLevel = unlockedLevel;
    startGame();
  }

  function isPlayerOnPlatform(platformIndex) {
    const platform = platforms[platformIndex];
    return platform.state !== "hidden" &&
      player.onGround &&
      Math.abs(player.y + player.height - platform.y) < 0.5 &&
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width;
  }

  function isPlayerOnSlipperyPlatform() {
    return platforms.some((platform) =>
      platform.state !== "hidden" &&
      platform.slippery &&
      Math.abs(player.y + player.height - platform.y) < 0.5 &&
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width
    );
  }

  function isPlayerTouchingSeed(seed) {
    const nearestX = Math.max(player.x, Math.min(seed.x, player.x + player.width));
    const nearestY = Math.max(player.y, Math.min(seed.y, player.y + player.height));
    const offsetX = seed.x - nearestX;
    const offsetY = seed.y - nearestY;
    return offsetX * offsetX + offsetY * offsetY < 13 * 13;
  }

  function distanceToPlayerBoundsSquared(x, y) {
    const nearestX = Math.max(player.x, Math.min(x, player.x + player.width));
    const nearestY = Math.max(player.y, Math.min(y, player.y + player.height));
    const offsetX = x - nearestX;
    const offsetY = y - nearestY;
    return offsetX * offsetX + offsetY * offsetY;
  }

  function isPlayerTouchingThornVine(hazard) {
    const endX = hazard.x + Math.sin(hazardClock * 1.2 + hazard.phase) * 12;
    const startX = hazard.x;
    const startY = hazard.y;
    const control1X = hazard.x - 10;
    const control1Y = hazard.y + hazard.length * 0.35;
    const control2X = hazard.x + 10;
    const control2Y = hazard.y + hazard.length * 0.68;

    for (let index = 0; index <= 32; index += 1) {
      const progress = index / 32;
      const inverse = 1 - progress;
      const x = inverse ** 3 * startX +
        3 * inverse ** 2 * progress * control1X +
        3 * inverse * progress ** 2 * control2X +
        progress ** 3 * endX;
      const y = inverse ** 3 * startY +
        3 * inverse ** 2 * progress * control1Y +
        3 * inverse * progress ** 2 * control2Y +
        progress ** 3 * (hazard.y + hazard.length);
      if (distanceToPlayerBoundsSquared(x, y) <= 7 * 7) return true;
    }

    for (let index = 0; index < 8; index += 1) {
      const progress = (index + 0.5) / 8;
      const thornX = hazard.x + Math.sin(progress * Math.PI * 1.4) * 8;
      const thornY = hazard.y + progress * hazard.length;
      const side = index % 2 === 0 ? -1 : 1;
      for (let sample = 0; sample <= 4; sample += 1) {
        const fraction = sample / 4;
        const firstEdgeX = thornX + side * 12 * fraction;
        const firstEdgeY = thornY - 4 + 3 * fraction;
        const secondEdgeX = thornX + side * (12 - 10 * fraction);
        const secondEdgeY = thornY - 1 + 6 * fraction;
        if (distanceToPlayerBoundsSquared(firstEdgeX, firstEdgeY) <= 3 * 3 ||
          distanceToPlayerBoundsSquared(secondEdgeX, secondEdgeY) <= 3 * 3) return true;
      }
    }
    return false;
  }

  function updateHazards() {
    for (const hazard of hazards) {
      if (hazard.type === "thornVine") {
        hazard.x = hazard.baseX + Math.sin(hazardClock * hazard.speed + hazard.phase) * hazard.swing;
        continue;
      }

      if (hazard.type === "shiftingLog") {
        const patternTime = hazardClock + hazard.phaseOffset;
        const cycleIndex = Math.floor(patternTime / hazard.cycleDuration);
        const cycleTime = patternTime % hazard.cycleDuration;
        const movingFromX = cycleIndex % 2 === 0 ? hazard.leftX : hazard.rightX;
        const movingToX = cycleIndex % 2 === 0 ? hazard.rightX : hazard.leftX;
        const moveStart = hazard.warningDuration;
        const holdStart = moveStart + hazard.moveDuration;
        hazard.targetX = movingToX;
        if (cycleTime < moveStart) {
          hazard.state = "warning";
          hazard.currentX = movingFromX;
        } else if (cycleTime < holdStart) {
          hazard.state = "moving";
          const progress = (cycleTime - moveStart) / hazard.moveDuration;
          const easedProgress = progress * progress * (3 - 2 * progress);
          hazard.currentX = movingFromX + (movingToX - movingFromX) * easedProgress;
        } else {
          hazard.state = "holding";
          hazard.currentX = movingToX;
        }
        continue;
      }

      const cycleTime = (hazardClock + (hazard.phaseOffset || 0)) % hazard.cycleDuration;
      const fallingStart = hazard.warningDuration;
      const restingStart = fallingStart + hazard.fallDuration;
      const inactiveStart = restingStart + hazard.restDuration;
      if (cycleTime < fallingStart) {
        hazard.state = "warning";
        hazard.y = hazard.startY;
        hazard.currentX = hazard.x;
      } else if (cycleTime < restingStart) {
        hazard.state = "falling";
        const progress = (cycleTime - fallingStart) / hazard.fallDuration;
        const easedProgress = progress * progress;
        hazard.y = hazard.startY + (hazard.impactY - hazard.startY) * easedProgress;
        hazard.currentX = hazard.type === "fallingLeaf"
          ? hazard.x + hazard.drift * easedProgress
          : hazard.x;
      } else if (cycleTime < inactiveStart) {
        hazard.state = "resting";
        hazard.y = hazard.impactY;
        hazard.currentX = hazard.type === "fallingLeaf"
          ? hazard.x + hazard.drift
          : hazard.x;
      } else {
        hazard.state = "inactive";
        hazard.y = hazard.impactY;
        hazard.currentX = hazard.type === "fallingLeaf"
          ? hazard.x + hazard.drift
          : hazard.x;
      }
    }
  }

  function updatePlatforms(deltaTime) {
    platformClock += deltaTime;
    const supportedPlatform = player.onGround
      ? platforms.find((platform) =>
        platform.state !== "hidden" &&
        Math.abs(player.y + player.height - platform.y) < 0.5 &&
        player.x + player.width > platform.x &&
        player.x < platform.x + platform.width
      )
      : null;

    for (const platform of platforms) {
      const previousX = platform.x;
      const previousY = platform.y;
      if (platform.motion) {
        platform.x = platform.baseX +
          Math.sin(platformClock * platform.motion.speed + platform.motion.phase) * platform.motion.range;
      }

      if (platform.disappears) {
        const cycleTime = (platformClock + (platform.disappears.phaseOffset || 0)) %
          platform.disappears.cycleDuration;
        const hiddenStart = platform.disappears.cycleDuration - platform.disappears.hiddenDuration;
        const warningStart = hiddenStart - platform.disappears.warningDuration;
        if (cycleTime < warningStart) {
          platform.state = "stable";
          platform.visibilityProgress = 0;
        } else if (cycleTime < hiddenStart) {
          platform.state = "warning";
          platform.visibilityProgress = (cycleTime - warningStart) / platform.disappears.warningDuration;
        } else {
          platform.state = "hidden";
          platform.visibilityProgress = 1 -
            (cycleTime - hiddenStart) / platform.disappears.hiddenDuration;
        }
      } else {
        platform.state = "stable";
      }

      if (supportedPlatform === platform) {
        if (platform.state === "hidden") {
          player.onGround = false;
          player.velocityY = Math.max(0, player.velocityY);
        } else {
          player.x += platform.x - previousX;
          player.y += platform.y - previousY;
        }
      }
    }
  }

  function handleHazardCollisions() {
    if (hazardInvulnerability > 0) return;

    const playerRight = player.x + player.width;
    const playerBottom = player.y + player.height;
    for (const hazard of hazards) {
      let hazardX;
      let hazardY;
      let hazardWidth;
      let hazardHeight;
      let message;
      if (hazard.type === "fallingBranch") {
        if (hazard.state !== "falling" && hazard.state !== "resting") continue;
        hazardX = hazard.x;
        hazardY = hazard.y;
        hazardWidth = hazard.width;
        hazardHeight = hazard.height;
        message = "BRANCH!";
      } else if (hazard.type === "fallingLeaf") {
        if (hazard.state !== "falling" && hazard.state !== "resting") continue;
        hazardX = hazard.currentX - hazard.width / 2;
        hazardY = hazard.y;
        hazardWidth = hazard.width;
        hazardHeight = hazard.height;
        message = "LEAF!";
      } else {
        if (hazard.type === "thornVine") {
          hazardX = hazard.x - 17;
          hazardY = hazard.y;
          hazardWidth = 34;
          hazardHeight = hazard.length;
          message = "THORNS!";
        } else {
          hazardX = hazard.currentX - hazard.width / 2;
          hazardY = hazard.y;
          hazardWidth = hazard.width;
          hazardHeight = hazard.height;
          message = "SHIFTING LOG!";
        }
      }

      const overlapsHazard = hazard.type === "thornVine"
        ? isPlayerTouchingThornVine(hazard)
        : playerRight > hazardX && player.x < hazardX + hazardWidth &&
          playerBottom > hazardY && player.y < hazardY + hazardHeight;
      if (!overlapsHazard) continue;

      hazardInvulnerability = HAZARD_INVULNERABILITY_DURATION;
      const playerCenterX = player.x + player.width / 2;
      const hazardCenterX = hazardX + hazardWidth / 2;
      const knockbackDirection = Math.sign(playerCenterX - hazardCenterX) || -player.facing;
      player.velocityX = knockbackDirection * 210;
      player.velocityY = -255;
      player.onGround = false;
      player.state = "jumping";
      hazardFeedbackEffects.push({
        x: playerCenterX,
        y: player.y,
        label: message,
        color: "#ffd17d",
        impact: true,
        age: 0
      });
      cameraPulse = Math.max(cameraPulse, 0.018);
      return;
    }
  }

  function updateTimerDisplay() {
    const wholeSeconds = Math.ceil(timeRemaining);
    if (wholeSeconds === displayedTime) return;
    displayedTime = wholeSeconds;
    const minutes = Math.floor(wholeSeconds / 60);
    const seconds = String(wholeSeconds % 60).padStart(2, "0");
    timerCount.textContent = `${String(minutes).padStart(2, "0")}:${seconds}`;
  }

  function updateTutorial(deltaTime) {
    let stepComplete;
    switch (tutorialStep) {
      case 0:
        stepComplete = tutorialHasMoved;
        break;
      case 1:
        stepComplete = tutorialHasJumped;
        break;
      case 2:
        stepComplete = tutorialHasLanded;
        break;
      case 3:
        stepComplete = seedsCollected > 0;
        break;
      default:
        return;
    }
    if (!stepComplete) return;

    tutorialStepElapsed += deltaTime;
    if (tutorialStepElapsed < TUTORIAL_TIP_DURATION) return;

    tutorialStep += 1;
    tutorialStepElapsed = 0;
    tutorialTip.textContent = TUTORIAL_TIPS[tutorialStep];
  }

  function update(deltaTime, elapsedTime = deltaTime) {
    updateCamera(deltaTime);
    player.animationTime += deltaTime;
    collectionEffects = collectionEffects.filter((effect) => {
      effect.age += deltaTime;
      return effect.age < COLLECTION_EFFECT_DURATION;
    });
    hazardFeedbackEffects = hazardFeedbackEffects.filter((effect) => {
      effect.age += deltaTime;
      return effect.age < HAZARD_FEEDBACK_DURATION;
    });
    particles = particles.filter((particle) => {
      particle.age += deltaTime;
      particle.x += particle.velocityX * deltaTime;
      particle.y += particle.velocityY * deltaTime;
      particle.velocityY += particle.gravity * deltaTime;
      particle.velocityX *= 1 - Math.min(deltaTime * 1.8, 0.08);
      return particle.age < particle.lifetime;
    });
    if (state !== "playing") {
      player.state = "idle";
      return;
    }

    timeRemaining = Math.max(0, timeRemaining - elapsedTime);
    updateTimerDisplay();
    if (timeRemaining === 0) {
      finishGame(false);
      return;
    }

    hazardClock += deltaTime;
    hazardInvulnerability = Math.max(0, hazardInvulnerability - deltaTime);
    updateHazards();
    const wasGrounded = player.onGround;
    updatePlatforms(deltaTime);

    const previousY = player.y;
    const moveLeft = keys.has("ArrowLeft") || keys.has("KeyA");
    const moveRight = keys.has("ArrowRight") || keys.has("KeyD");
    const moveInput = Number(moveRight) - Number(moveLeft);
    const onSlipperyPlatform = player.onGround && isPlayerOnSlipperyPlatform();

    if (moveInput !== 0) {
      const acceleration = player.onGround
        ? (onSlipperyPlatform ? PLAYER_SLIPPERY_ACCELERATION : PLAYER_GROUND_ACCELERATION)
        : PLAYER_AIR_ACCELERATION;
      player.velocityX = Math.max(
        -PLAYER_SPEED,
        Math.min(PLAYER_SPEED, player.velocityX + moveInput * acceleration * deltaTime)
      );
      player.facing = moveInput;
    } else if (player.onGround) {
      const friction = onSlipperyPlatform ? PLAYER_SLIPPERY_FRICTION : PLAYER_GROUND_FRICTION;
      player.velocityX = moveTowards(player.velocityX, 0, friction * deltaTime);
    } else {
      player.velocityX = moveTowards(player.velocityX, 0, PLAYER_AIR_DRAG * deltaTime);
    }

    const jumpPressed = ["Space", "ArrowUp", "KeyW"].some((key) => justPressed.has(key));
    if (jumpPressed && player.onGround) {
      player.velocityY = -PLAYER_JUMP_SPEED;
      player.onGround = false;
      tutorialHasJumped = true;
      playJumpSound();
      spawnParticles(
        player.x + player.width / 2,
        player.y + player.height - 2,
        6,
        ["#c4f178", "#8bb85c", "#d4d986"],
        78,
        -24,
        340
      );
      cameraPulse = Math.max(cameraPulse, 0.003);
    }
    justPressed.clear();

    const nextX = player.x + player.velocityX * deltaTime;
    const leftBoundary = PLAYER_RENDER_MARGIN;
    const rightBoundary = WIDTH - player.width - PLAYER_RENDER_MARGIN;
    if (nextX < leftBoundary) {
      player.x = leftBoundary;
      if (player.velocityX < 0) player.velocityX = 0;
    } else if (nextX > rightBoundary) {
      player.x = rightBoundary;
      if (player.velocityX > 0) player.velocityX = 0;
    } else {
      player.x = nextX;
    }
    if (Math.abs(player.x - PLAYER_START_X) >= 48) tutorialHasMoved = true;
    player.y += player.velocityY * deltaTime;
    player.velocityY = Math.min(
      player.velocityY + PLAYER_GRAVITY * deltaTime,
      PLAYER_MAX_FALL_SPEED
    );
    player.onGround = false;

    let landingSurface = null;
    if (player.velocityY >= 0) {
      const previousBottom = previousY + player.height;
      const currentBottom = player.y + player.height;
      for (const platform of platforms) {
        if (platform.state === "hidden") continue;
        const crossedPlatform = previousBottom <= platform.y && currentBottom >= platform.y;
        const overlapsPlatform = player.x + player.width > platform.x &&
          player.x < platform.x + platform.width;

        if (crossedPlatform && overlapsPlatform &&
          (landingSurface === null || platform.y < landingSurface)) {
          landingSurface = platform.y;
        }
      }

      if (landingSurface === null && currentBottom >= HEIGHT) {
        finishGame(false, "fall");
        return;
      }
    }

    if (landingSurface !== null) {
      player.y = landingSurface - player.height;
      player.velocityY = 0;
      player.onGround = true;
      if (!wasGrounded) {
        playLandingSound();
        spawnParticles(
          player.x + player.width / 2,
          landingSurface - 2,
          10,
          ["#b38d55", "#8bb85c", "#d4d986"],
          125,
          -68,
          480
        );
        cameraPulse = Math.max(cameraPulse, 0.006);
      }
      if (landingSurface < GROUND_Y) tutorialHasLanded = true;
    }

    if (!player.onGround) {
      player.state = player.velocityY < 0 ? "jumping" : "falling";
    } else {
      player.state = Math.abs(player.velocityX) < 12 ? "idle" : "walking";
    }

    handleHazardCollisions();
    const onSlipperyPlatformNow = player.onGround && isPlayerOnSlipperyPlatform();
    if (onSlipperyPlatformNow && !playerOnSlipperyPlatform) {
      hazardFeedbackEffects.push({
        x: player.x + player.width / 2,
        y: player.y - 4,
        label: "SLIPPERY!",
        color: "#c4fff0",
        impact: false,
        age: 0
      });
    }
    playerOnSlipperyPlatform = onSlipperyPlatformNow;

    for (let index = seeds.length - 1; index >= 0; index -= 1) {
      const seed = seeds[index];
      if (isPlayerTouchingSeed(seed)) {
        seeds.splice(index, 1);
        seedsCollected += 1;
        score += SEED_SCORE;
        playCollectionSound();
        spawnParticles(
          seed.x,
          seed.y,
          9,
          [seedPalettes[seed.variant].seed, "#fff7bf", "#d4d986"],
          115,
          -75,
          160
        );
        remainingSeedsCount.textContent = String(seeds.length);
        scoreCount.textContent = String(score);
        collectionEffects.push({
          x: seed.x,
          y: seed.y,
          color: seedPalettes[seed.variant].seed,
          age: 0
        });
        cameraPulse = Math.min(cameraPulse + 0.006, 0.015);
      }
    }
    if (seedsCollected >= requiredSeeds && isPlayerOnPlatform(activeLevel.finalPlatformIndex)) {
      finishGame(true);
      return;
    }
    updateTutorial(deltaTime);
  }

  function moveTowards(value, target, maxDelta) {
    if (Math.abs(target - value) <= maxDelta) return target;
    return value + Math.sign(target - value) * maxDelta;
  }

  function spawnParticles(x, y, count, colors, horizontalSpread, initialVelocityY, gravity) {
    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 6,
        velocityX: (Math.random() - 0.5) * horizontalSpread,
        velocityY: initialVelocityY + (Math.random() - 0.5) * 70,
        gravity,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 1.8 + Math.random() * 2.5,
        age: 0,
        lifetime: 0.35 + Math.random() * 0.35
      });
    }
    if (particles.length > MAX_PARTICLES) {
      particles.splice(0, particles.length - MAX_PARTICLES);
    }
  }

  function transitionCamera(targetScale, duration) {
    cameraStartScale = cameraScale;
    cameraTargetScale = targetScale;
    cameraTransitionElapsed = 0;
    cameraTransitionDuration = duration;
  }

  function updateCamera(deltaTime) {
    if (cameraTransitionElapsed < cameraTransitionDuration) {
      cameraTransitionElapsed = Math.min(cameraTransitionElapsed + deltaTime, cameraTransitionDuration);
      const progress = cameraTransitionElapsed / cameraTransitionDuration;
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      cameraScale = cameraStartScale + (cameraTargetScale - cameraStartScale) * easedProgress;
    }
    cameraPulse = moveTowards(cameraPulse, 0, deltaTime * 0.025);
  }

  function drawBackground(time) {
    const movement = (player.x + player.width / 2 - WIDTH / 2) / (WIDTH / 2);
    const parallax = movement * 42;
    const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#164d50");
    sky.addColorStop(0.46, "#4d8c75");
    sky.addColorStop(1, "#a9bb79");
    context.fillStyle = sky;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    drawSunlight(time);
    drawDistantRidges(parallax * 0.18);
    drawFoliageLayer(344, "#477e61", 0.25, 1, parallax * 0.38, time);
    drawWaterfalls(time, parallax * 0.3);
    drawFoliageLayer(399, "#2c684d", 0.2, 2, parallax * 0.66, time);
    drawFoliageLayer(453, "#194b3b", 0.15, 3, parallax, time);
    drawTrunks(parallax * 0.9);
    drawCanopy(time, parallax);
    drawVines(time, parallax * 0.8);
    drawMist(time);
    drawGround();
  }

  function drawSunlight(time) {
    const glow = context.createRadialGradient(715, 112, 12, 715, 112, 210);
    glow.addColorStop(0, "rgba(255, 237, 164, 0.44)");
    glow.addColorStop(0.32, "rgba(238, 224, 146, 0.17)");
    glow.addColorStop(1, "rgba(238, 224, 146, 0)");
    context.fillStyle = glow;
    context.fillRect(480, 0, 470, 340);

    context.save();
    context.globalAlpha = 0.11 + Math.sin(time * 0.0006) * 0.015;
    const rays = [
      [[646, 70], [675, 70], [485, 465], [421, 465]],
      [[710, 82], [732, 82], [632, 440], [584, 440]],
      [[765, 88], [782, 88], [835, 405], [797, 405]]
    ];
    for (const ray of rays) {
      const beam = context.createLinearGradient(ray[0][0], ray[0][1], ray[2][0], ray[2][1]);
      beam.addColorStop(0, "rgba(255, 244, 184, 0.55)");
      beam.addColorStop(1, "rgba(255, 244, 184, 0)");
      context.fillStyle = beam;
      context.beginPath();
      context.moveTo(ray[0][0], ray[0][1]);
      context.lineTo(ray[1][0], ray[1][1]);
      context.lineTo(ray[2][0], ray[2][1]);
      context.lineTo(ray[3][0], ray[3][1]);
      context.closePath();
      context.fill();
    }
    context.restore();
  }

  function drawDistantRidges(offset) {
    context.save();
    context.translate(offset, 0);
    context.fillStyle = "#71977a";
    context.beginPath();
    context.moveTo(-80, 390);
    context.lineTo(-80, 285);
    context.quadraticCurveTo(68, 190, 194, 278);
    context.quadraticCurveTo(320, 180, 457, 277);
    context.quadraticCurveTo(602, 168, 744, 278);
    context.quadraticCurveTo(890, 190, 1040, 280);
    context.lineTo(1040, 420);
    context.closePath();
    context.fill();

    context.fillStyle = "rgba(196, 213, 153, 0.2)";
    context.beginPath();
    context.moveTo(-50, 325);
    context.quadraticCurveTo(170, 245, 365, 319);
    context.quadraticCurveTo(558, 225, 780, 309);
    context.quadraticCurveTo(912, 259, 1010, 315);
    context.lineTo(1010, 365);
    context.lineTo(-50, 365);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawWaterfalls(time, offset) {
    context.save();
    context.translate(offset, 0);
    const falls = [
      { x: 428, top: 246, width: 44, height: 176 },
      { x: 769, top: 249, width: 32, height: 143 }
    ];

    for (const fall of falls) {
      context.fillStyle = "rgba(35, 77, 65, 0.55)";
      context.beginPath();
      context.moveTo(fall.x - 22, fall.top + 10);
      context.quadraticCurveTo(fall.x + 10, fall.top - 7, fall.x + fall.width + 19, fall.top + 7);
      context.lineTo(fall.x + fall.width + 8, fall.top + fall.height + 8);
      context.lineTo(fall.x - 14, fall.top + fall.height + 8);
      context.closePath();
      context.fill();

      context.save();
      context.beginPath();
      context.moveTo(fall.x, fall.top);
      context.quadraticCurveTo(fall.x + fall.width / 2, fall.top + 5, fall.x + fall.width, fall.top);
      context.lineTo(fall.x + fall.width - 5, fall.top + fall.height);
      context.quadraticCurveTo(fall.x + fall.width / 2, fall.top + fall.height + 10, fall.x + 4, fall.top + fall.height);
      context.closePath();
      context.clip();

      const water = context.createLinearGradient(fall.x, fall.top, fall.x + fall.width, fall.top);
      water.addColorStop(0, "rgba(150, 220, 204, 0.52)");
      water.addColorStop(0.45, "rgba(210, 243, 218, 0.78)");
      water.addColorStop(1, "rgba(98, 177, 163, 0.48)");
      context.fillStyle = water;
      context.fillRect(fall.x - 4, fall.top, fall.width + 8, fall.height + 12);

      context.strokeStyle = "rgba(240, 255, 222, 0.55)";
      context.lineWidth = 2;
      for (let index = 0; index < 5; index += 1) {
        const streamX = fall.x + 5 + index * (fall.width - 10) / 4;
        const streamY = fall.top + ((time * 0.12 + index * 47) % fall.height);
        context.beginPath();
        context.moveTo(streamX, streamY);
        context.lineTo(streamX + Math.sin(time * 0.002 + index) * 2, Math.min(streamY + 25, fall.top + fall.height));
        context.stroke();
      }
      context.restore();

      context.fillStyle = "rgba(211, 241, 205, 0.27)";
      context.beginPath();
      context.ellipse(fall.x + fall.width / 2, fall.top + fall.height, fall.width * 0.9, 9, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function drawFoliageLayer(baseY, color, sway, layer, parallax, time) {
    context.save();
    context.translate(parallax, 0);
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(-120, HEIGHT);
    context.lineTo(-120, baseY);
    for (let x = -120; x <= WIDTH + 120; x += 60) {
      const variation = Math.sin((x + layer * 53) * 0.025) * 27;
      context.quadraticCurveTo(x + 28, baseY - 54 + variation, x + 60, baseY + variation);
    }
    context.lineTo(WIDTH + 120, HEIGHT);
    context.closePath();
    context.fill();

    for (let x = -40; x < WIDTH + 60; x += 86) {
      const y = baseY - 30 + Math.sin(x * 0.03 + layer) * 25;
      const breeze = Math.sin(time * 0.0008 + x * 0.02 + layer) * sway * 24;
      const stagger = Math.sin(x * 0.02 + layer) * sway * 18;
      const flutter = Math.sin(time * 0.0011 + x * 0.025 + layer) * sway * 9;
      drawLeafCluster(x + stagger + breeze, y + flutter, 30, color);
    }
    context.restore();
  }

  function drawTrunks(parallax) {
    context.save();
    context.translate(parallax, 0);
    const trunks = [
      { x: -23, width: 82, bend: 26 },
      { x: 867, width: 105, bend: -31 },
      { x: 687, width: 28, bend: 13 }
    ];
    for (const trunk of trunks) {
      const bark = context.createLinearGradient(trunk.x, 0, trunk.x + trunk.width, 0);
      bark.addColorStop(0, "#263f32");
      bark.addColorStop(0.28, "#634f38");
      bark.addColorStop(0.55, "#846743");
      bark.addColorStop(1, "#344d36");
      context.fillStyle = bark;
      context.beginPath();
      context.moveTo(trunk.x, -20);
      context.quadraticCurveTo(trunk.x + trunk.width * 0.58, 180, trunk.x + trunk.width + trunk.bend, HEIGHT + 20);
      context.lineTo(trunk.x - trunk.width * 0.4, HEIGHT + 20);
      context.quadraticCurveTo(trunk.x + trunk.width * 0.14, 220, trunk.x, -20);
      context.closePath();
      context.fill();

      context.strokeStyle = "rgba(218, 190, 127, 0.24)";
      context.lineWidth = Math.max(3, trunk.width * 0.07);
      context.beginPath();
      context.moveTo(trunk.x + trunk.width * 0.25, -8);
      context.quadraticCurveTo(trunk.x + trunk.width * 0.55, 180, trunk.x + trunk.width * 0.48, HEIGHT);
      context.stroke();

      context.strokeStyle = "#594a34";
      context.lineWidth = Math.max(5, trunk.width * 0.1);
      context.beginPath();
      context.moveTo(trunk.x + trunk.width * 0.58, 155);
      context.quadraticCurveTo(trunk.x + trunk.width + 45, 126, trunk.x + trunk.width + 110, 158);
      context.stroke();
    }
    context.restore();
  }

  function drawCanopy(time, parallax) {
    context.save();
    context.translate(parallax * 0.65, 0);
    context.strokeStyle = "#294c35";
    context.lineWidth = 18;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-40, 38);
    context.bezierCurveTo(120, 15, 208, 129, 348, 76);
    context.bezierCurveTo(500, 18, 596, 105, 735, 59);
    context.bezierCurveTo(835, 23, 922, 86, 1010, 35);
    context.stroke();

    const greens = ["#194936", "#24583d", "#326d47", "#4b804d"];
    for (let x = -15; x < WIDTH + 50; x += 49) {
      const sway = Math.sin(time * 0.0007 + x * 0.03) * 6;
      const drift = Math.cos(time * 0.0005 + x * 0.018) * 2;
      const y = 35 + Math.sin(x * 0.021) * 29 + sway;
      drawLeafCluster(x + drift, y, 38 + (Math.sin(x) + 1) * 10, greens[Math.abs(Math.floor(x / 49)) % greens.length]);
    }
    context.restore();
  }

  function drawVines(time, parallax) {
    context.save();
    context.translate(parallax, 0);
    context.lineWidth = 4;
    context.strokeStyle = "#3e7046";
    for (let index = 0; index < 8; index += 1) {
      const x = 95 + index * 119;
      const swing = Math.sin(time * 0.001 + index * 1.7) * 11;
      const length = 195 + (index % 4) * 37;
      context.beginPath();
      context.moveTo(x, -12);
      context.bezierCurveTo(x + swing, 94, x - 28 + swing, 128, x + 10, length);
      context.stroke();
      drawLeafCluster(x + 7, 143 + (index % 3) * 24 + swing * 0.35, 19, "#719353");
      drawLeafCluster(x + 8, length - 10, 15, "#537c43");
    }
    context.restore();
  }

  function drawMist(time) {
    const mist = context.createLinearGradient(0, 355, 0, 455);
    mist.addColorStop(0, "rgba(211, 235, 184, 0)");
    mist.addColorStop(0.55, "rgba(211, 235, 184, 0.16)");
    mist.addColorStop(1, "rgba(211, 235, 184, 0)");
    context.fillStyle = mist;
    context.fillRect(-50 + Math.sin(time * 0.0002) * 12, 355, WIDTH + 100, 100);
  }

  function drawGround() {
    const ground = context.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
    ground.addColorStop(0, "#355f36");
    ground.addColorStop(1, "#183c2c");
    context.fillStyle = ground;
    context.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    context.fillStyle = "#8b9d4b";
    context.fillRect(0, GROUND_Y, WIDTH, 7);
    for (let x = 14; x < WIDTH; x += 32) {
      context.fillStyle = x % 2 ? "#a8b75a" : "#6f9145";
      context.beginPath();
      context.ellipse(x, GROUND_Y + 4, 10, 5, 0, Math.PI, Math.PI * 2);
      context.fill();
    }
  }

  function drawHazardWarningIcon(x, y, time) {
    context.save();
    context.globalAlpha = 0.72 + Math.sin(time * 0.008) * 0.18;
    context.fillStyle = "#f0b85b";
    context.strokeStyle = "#fff0b4";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(x - 10, y);
    context.lineTo(x + 10, y);
    context.lineTo(x, y - 18);
    context.closePath();
    context.fill();
    context.stroke();
    context.fillStyle = "#493b28";
    context.font = "bold 12px Trebuchet MS, sans-serif";
    context.textAlign = "center";
    context.fillText("!", x, y - 4);
    context.restore();
  }

  function drawHazards(time) {
    for (const hazard of hazards) {
      if (hazard.type === "fallingBranch") {
        if (hazard.state === "warning") {
          context.save();
          context.globalAlpha = 0.38 + Math.sin(time * 0.01) * 0.12;
          context.strokeStyle = "#ffd276";
          context.lineWidth = 2;
          context.setLineDash([6, 5]);
          context.beginPath();
          context.moveTo(hazard.x + hazard.width / 2, hazard.startY + hazard.height);
          context.lineTo(hazard.x + hazard.width / 2, hazard.impactY);
          context.stroke();
          context.setLineDash([]);
          context.strokeRect(hazard.x - 5, hazard.impactY - 2, hazard.width + 10, hazard.height + 8);
          context.restore();
          drawHazardWarningIcon(hazard.x + hazard.width / 2, hazard.impactY - 6, time);
        } else if (hazard.state === "falling" || hazard.state === "resting") {
          context.save();
          if (hazard.state === "falling") {
            context.strokeStyle = "rgba(255, 221, 148, 0.6)";
            context.lineWidth = 3;
            context.beginPath();
            context.moveTo(hazard.x + 11, hazard.y - 22);
            context.lineTo(hazard.x + 11, hazard.y - 7);
            context.moveTo(hazard.x + hazard.width - 11, hazard.y - 28);
            context.lineTo(hazard.x + hazard.width - 11, hazard.y - 11);
            context.stroke();
          }
          context.translate(hazard.x, hazard.y);
          context.rotate(hazard.state === "falling" ? Math.sin(hazardClock * 12) * 0.035 : 0);
          context.fillStyle = "#705438";
          roundedRect(0, 1, hazard.width, hazard.height, 6);
          context.fill();
          context.strokeStyle = "#c09a5b";
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(8, 5);
          context.quadraticCurveTo(hazard.width * 0.45, 9, hazard.width - 7, 5);
          context.stroke();
          drawBroadLeaf(14, 3, 23, 9, -0.48, "#76a654");
          drawBroadLeaf(hazard.width - 9, 5, 21, 8, Math.PI + 0.42, "#547f49");
          context.restore();
        }
      } else if (hazard.type === "fallingLeaf") {
        const targetX = hazard.x + hazard.drift;
        if (hazard.state === "warning") {
          context.save();
          context.globalAlpha = 0.42 + Math.sin(time * 0.01) * 0.12;
          context.strokeStyle = "#f4d477";
          context.lineWidth = 2;
          context.setLineDash([5, 5]);
          context.beginPath();
          context.moveTo(hazard.x, hazard.startY + hazard.height / 2);
          context.lineTo(targetX, hazard.impactY + hazard.height / 2);
          context.stroke();
          context.setLineDash([]);
          context.fillStyle = "rgba(245, 218, 133, 0.35)";
          context.beginPath();
          context.ellipse(targetX, GROUND_Y, hazard.width * 0.8, 4, 0, 0, Math.PI * 2);
          context.fill();
          context.restore();
          drawHazardWarningIcon(targetX, hazard.impactY - 5, time);
        } else if (hazard.state === "falling" || hazard.state === "resting") {
          context.save();
          if (hazard.state === "falling") {
            context.strokeStyle = "rgba(255, 232, 168, 0.56)";
            context.lineWidth = 2;
            context.beginPath();
            context.moveTo(hazard.currentX - 3, hazard.y - 13);
            context.lineTo(hazard.currentX - 3, hazard.y - 5);
            context.stroke();
          }
          context.translate(hazard.currentX, hazard.y + hazard.height / 2);
          context.rotate(Math.sin(hazardClock * 5 + hazard.phase) * 0.2);
          context.fillStyle = "#e3b653";
          context.beginPath();
          context.moveTo(-hazard.width / 2, 0);
          context.quadraticCurveTo(-hazard.width * 0.18, -hazard.height * 0.78, hazard.width / 2, -hazard.height * 0.1);
          context.quadraticCurveTo(hazard.width * 0.2, hazard.height * 0.78, -hazard.width / 2, 0);
          context.closePath();
          context.fill();
          context.strokeStyle = "#fff0b2";
          context.lineWidth = 1.5;
          context.beginPath();
          context.moveTo(-hazard.width / 2 + 3, 1);
          context.quadraticCurveTo(0, 0, hazard.width / 2 - 3, -1);
          context.stroke();
          context.restore();
        }
      } else if (hazard.type === "thornVine") {
        const vineEndX = hazard.x + Math.sin(hazardClock * 1.2 + hazard.phase) * 12;
        context.save();
        context.strokeStyle = "rgba(244, 179, 92, 0.28)";
        context.lineWidth = 13;
        context.lineCap = "round";
        context.beginPath();
        context.moveTo(hazard.x, hazard.y);
        context.bezierCurveTo(
          hazard.x - 10, hazard.y + hazard.length * 0.35,
          hazard.x + 10, hazard.y + hazard.length * 0.68,
          vineEndX, hazard.y + hazard.length
        );
        context.stroke();
        context.strokeStyle = "#315c38";
        context.lineWidth = 5;
        context.beginPath();
        context.moveTo(hazard.x, hazard.y);
        context.bezierCurveTo(
          hazard.x - 10, hazard.y + hazard.length * 0.35,
          hazard.x + 10, hazard.y + hazard.length * 0.68,
          vineEndX, hazard.y + hazard.length
        );
        context.stroke();
        context.strokeStyle = "#85a94d";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(hazard.x - 1, hazard.y + 4);
        context.bezierCurveTo(
          hazard.x - 11, hazard.y + hazard.length * 0.35,
          hazard.x + 9, hazard.y + hazard.length * 0.68,
          vineEndX - 1, hazard.y + hazard.length - 3
        );
        context.stroke();

        for (let index = 0; index < 8; index += 1) {
          const progress = (index + 0.5) / 8;
          const thornX = hazard.x + Math.sin(progress * Math.PI * 1.4) * 8;
          const thornY = hazard.y + progress * hazard.length;
          const side = index % 2 === 0 ? -1 : 1;
          context.fillStyle = "#d7b66b";
          context.beginPath();
          context.moveTo(thornX, thornY - 4);
          context.lineTo(thornX + side * 12, thornY - 1);
          context.lineTo(thornX + side * 2, thornY + 5);
          context.closePath();
          context.fill();
        }
        context.restore();
        drawHazardWarningIcon(hazard.x + 23, hazard.y + 17, time);
      } else {
        const targetX = hazard.targetX === undefined ? hazard.rightX : hazard.targetX;
        context.save();
        context.strokeStyle = "rgba(248, 215, 132, 0.5)";
        context.lineWidth = 2;
        context.setLineDash([5, 5]);
        context.beginPath();
        context.moveTo(hazard.leftX, hazard.y + hazard.height + 5);
        context.lineTo(hazard.rightX, hazard.y + hazard.height + 5);
        context.stroke();
        context.setLineDash([]);

        if (hazard.state === "warning") {
          context.globalAlpha = 0.38;
          context.strokeStyle = "#ffe49a";
          context.setLineDash([4, 4]);
          context.strokeRect(targetX - hazard.width / 2, hazard.y, hazard.width, hazard.height);
          context.setLineDash([]);
        }
        context.globalAlpha = 1;
        context.translate(hazard.currentX - hazard.width / 2, hazard.y);
        const log = context.createLinearGradient(0, 0, 0, hazard.height);
        log.addColorStop(0, "#b4864c");
        log.addColorStop(1, "#604630");
        context.fillStyle = log;
        roundedRect(0, 0, hazard.width, hazard.height, 5);
        context.fill();
        context.strokeStyle = "#e1bd75";
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(4, 4);
        context.quadraticCurveTo(hazard.width / 2, 7, hazard.width - 4, 4);
        context.stroke();
        context.restore();
        if (hazard.state === "warning") drawHazardWarningIcon(targetX, hazard.y - 3, time);
      }
    }
  }

  function drawMovingPlatformIndicator(platform, time) {
    const centerY = platform.y - 13;
    const trackStart = platform.baseX + platform.width / 2 - platform.motion.range;
    const trackEnd = platform.baseX + platform.width / 2 + platform.motion.range;
    const currentCenter = platform.x + platform.width / 2;
    context.save();
    context.globalAlpha = 0.68 + Math.sin(time * 0.004) * 0.12;
    context.strokeStyle = "#f4e49a";
    context.fillStyle = "#f4e49a";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(trackStart + 5, centerY);
    context.lineTo(trackEnd - 5, centerY);
    context.stroke();
    context.beginPath();
    context.moveTo(trackStart + 6, centerY - 4);
    context.lineTo(trackStart, centerY);
    context.lineTo(trackStart + 6, centerY + 4);
    context.moveTo(trackEnd - 6, centerY - 4);
    context.lineTo(trackEnd, centerY);
    context.lineTo(trackEnd - 6, centerY + 4);
    context.fill();
    context.beginPath();
    context.arc(currentCenter, centerY, 3.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawPlatforms(time) {
    for (let index = 0; index < platforms.length; index += 1) {
      const platform = platforms[index];
      const leafColor = index % 2 ? "#6f9a54" : "#82a75b";

      if (platform.state === "hidden") {
        const outlineY = platform.y + 2;
        const progress = 1 - platform.visibilityProgress;
        context.save();
        context.strokeStyle = "rgba(245, 222, 151, 0.58)";
        context.lineWidth = 2;
        context.setLineDash([6, 5]);
        context.strokeRect(platform.x + 4, outlineY, platform.width - 8, 11);
        context.setLineDash([]);
        context.fillStyle = "rgba(20, 55, 45, 0.75)";
        context.fillRect(platform.x + 8, platform.y + 16, platform.width - 16, 4);
        context.fillStyle = "#e5c96e";
        context.fillRect(platform.x + 8, platform.y + 16, (platform.width - 16) * progress, 4);
        context.fillStyle = "#f2e7b2";
        context.font = "bold 10px Trebuchet MS, sans-serif";
        context.textAlign = "center";
        context.fillText("RETURNING", platform.x + platform.width / 2, platform.y + 34);
        context.restore();
        drawHazardWarningIcon(platform.x + platform.width / 2, platform.y - 4, time);
        continue;
      }

      drawBroadLeaf(platform.x + 14, platform.y + 10, 50, 19, -0.48, leafColor);
      drawBroadLeaf(platform.x + platform.width - 14, platform.y + 10, 50, 19, Math.PI + 0.48, "#547f49");

      context.fillStyle = "#4e4933";
      context.beginPath();
      context.moveTo(platform.x - 12, platform.y + 5);
      context.quadraticCurveTo(platform.x + platform.width * 0.45, platform.y + 16, platform.x + platform.width + 13, platform.y + 4);
      context.lineTo(platform.x + platform.width + 10, platform.y + 13);
      context.quadraticCurveTo(platform.x + platform.width * 0.45, platform.y + 23, platform.x - 10, platform.y + 14);
      context.closePath();
      context.fill();

      const wood = context.createLinearGradient(0, platform.y, 0, platform.y + 13);
      wood.addColorStop(0, "#a17a49");
      wood.addColorStop(1, "#684d34");
      context.fillStyle = wood;
      context.beginPath();
      context.moveTo(platform.x - 10, platform.y + 2);
      context.quadraticCurveTo(platform.x + platform.width * 0.48, platform.y + 11, platform.x + platform.width + 12, platform.y + 2);
      context.lineTo(platform.x + platform.width + 8, platform.y + 10);
      context.quadraticCurveTo(platform.x + platform.width * 0.48, platform.y + 19, platform.x - 8, platform.y + 11);
      context.closePath();
      context.fill();

      context.strokeStyle = "#b1bf67";
      context.lineWidth = 5;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(platform.x - 4, platform.y);
      context.quadraticCurveTo(platform.x + platform.width * 0.48, platform.y + 5, platform.x + platform.width + 6, platform.y);
      context.stroke();
      context.lineCap = "butt";

      for (let x = platform.x + 34; x < platform.x + platform.width; x += 92) {
        drawBroadLeaf(x, platform.y + 4, 27, 8, -0.1, leafColor);
      }
      context.strokeStyle = "rgba(226, 207, 148, 0.56)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(platform.x + 13, platform.y + 5);
      context.quadraticCurveTo(platform.x + platform.width * 0.5, platform.y + 13, platform.x + platform.width - 13, platform.y + 5);
      context.stroke();

      if (platform.disappears) {
        drawBroadLeaf(platform.x + 12, platform.y + 6, platform.width - 24, 15, 0, "#8bb85c");
      }

      if (platform.slippery) {
        context.save();
        context.strokeStyle = "rgba(206, 255, 237, 0.72)";
        context.lineWidth = 2;
        for (let x = platform.x + 28; x < platform.x + platform.width - 15; x += 38) {
          context.beginPath();
          context.moveTo(x, platform.y + 3);
          context.quadraticCurveTo(x + 9, platform.y - 1, x + 19, platform.y + 3);
          context.stroke();
        }
        context.restore();
        drawHazardWarningIcon(platform.x + platform.width / 2, platform.y - 7, time);
      }

      if (platform.disappears && platform.state === "warning") {
        context.save();
        context.globalAlpha = 0.55 + Math.sin(time * 0.014) * 0.3;
        context.strokeStyle = "#ffd276";
        context.lineWidth = 2;
        context.setLineDash([5, 4]);
        context.strokeRect(platform.x - 4, platform.y - 3, platform.width + 8, 17);
        context.restore();
        drawHazardWarningIcon(platform.x + platform.width / 2, platform.y - 6, time);
      }

      if (platform.motion) drawMovingPlatformIndicator(platform, time);

      if (index === activeLevel.finalPlatformIndex) {
        const markerX = platform.x + platform.width * 0.62;
        context.strokeStyle = "#f4e49a";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(markerX, platform.y + 1);
        context.lineTo(markerX, platform.y - 28);
        context.stroke();
        context.fillStyle = "#f4e49a";
        context.beginPath();
        context.moveTo(markerX, platform.y - 27);
        context.lineTo(markerX + 15, platform.y - 22);
        context.lineTo(markerX, platform.y - 17);
        context.closePath();
        context.fill();
      }
    }
  }

  function drawBroadLeaf(x, y, length, width, rotation, color) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(length * 0.3, -width * 0.8, length, -width * 0.08);
    context.quadraticCurveTo(length * 0.62, width * 0.72, 0, 0);
    context.closePath();
    context.fill();
    context.strokeStyle = "rgba(219, 232, 157, 0.58)";
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(2, 0);
    context.quadraticCurveTo(length * 0.5, 1, length - 2, -width * 0.08);
    context.stroke();
    context.restore();
  }

  function drawLeafCluster(x, y, size, color) {
    context.fillStyle = color;
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 4 - 0.5) * Math.PI * 0.82;
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.beginPath();
      context.ellipse(0, -size * 0.45, size * 0.17, size * 0.58, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  }

  function drawSeed(seed, time) {
    const palette = seedPalettes[seed.variant];
    const bob = Math.sin(time * 0.003 + seed.phase) * 3;
    const pulse = 1 + Math.sin(time * 0.006 + seed.phase) * 0.16;
    context.save();
    context.translate(seed.x, seed.y + bob);
    context.rotate(Math.sin(time * 0.002 + seed.phase) * 0.14);

    const glow = context.createRadialGradient(0, 0, 2, 0, 0, 24 * pulse);
    glow.addColorStop(0, palette.glow);
    glow.addColorStop(1, "rgba(255, 255, 220, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(0, 0, 24 * pulse, 0, Math.PI * 2);
    context.fill();

    for (let index = 0; index < 3; index += 1) {
      const angle = time * 0.0015 + seed.phase + index * Math.PI * 2 / 3;
      context.fillStyle = "rgba(255, 255, 220, 0.78)";
      context.beginPath();
      context.arc(Math.cos(angle) * 15, Math.sin(angle) * 12, 1.4, 0, Math.PI * 2);
      context.fill();
    }

    context.fillStyle = palette.seed;
    context.beginPath();
    context.moveTo(0, -10);
    context.bezierCurveTo(12, -4, 10, 8, 0, 11);
    context.bezierCurveTo(-10, 8, -12, -4, 0, -10);
    context.fill();
    context.strokeStyle = palette.vein;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(0, 7);
    context.quadraticCurveTo(1, 0, 0, -7);
    context.stroke();

    context.fillStyle = "#8dc66a";
    context.beginPath();
    context.ellipse(6, -10, 5, 2.5, -0.45, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawCollectionEffects() {
    for (const effect of collectionEffects) {
      const progress = effect.age / COLLECTION_EFFECT_DURATION;
      const alpha = 1 - progress;
      const radius = 10 + progress * 27;
      context.save();
      context.globalAlpha = alpha;
      context.strokeStyle = effect.color;
      context.lineWidth = 3 * alpha;
      context.beginPath();
      context.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
      context.stroke();

      for (let index = 0; index < 6; index += 1) {
        const angle = index * Math.PI / 3 + progress * 0.8;
        const sparkleDistance = 8 + progress * 26;
        const sparkleX = effect.x + Math.cos(angle) * sparkleDistance;
        const sparkleY = effect.y + Math.sin(angle) * sparkleDistance;
        context.fillStyle = "#fff7bf";
        context.beginPath();
        context.arc(sparkleX, sparkleY, 2.5 * alpha, 0, Math.PI * 2);
        context.fill();
      }

      context.fillStyle = "#fff7bf";
      context.font = "bold 15px Trebuchet MS, sans-serif";
      context.textAlign = "center";
      context.fillText(`+${SEED_SCORE}`, effect.x, effect.y - 20 - progress * 16);
      context.restore();
    }
  }

  function drawParticles() {
    for (const particle of particles) {
      const progress = particle.age / particle.lifetime;
      context.save();
      context.globalAlpha = (1 - progress) * (1 - progress);
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * (1 - progress * 0.45), 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  function drawHazardFeedbackEffects() {
    for (const effect of hazardFeedbackEffects) {
      const progress = effect.age / HAZARD_FEEDBACK_DURATION;
      const alpha = 1 - progress;
      context.save();
      context.globalAlpha = alpha;
      if (effect.impact) {
        context.strokeStyle = effect.color;
        context.lineWidth = 3 * alpha;
        context.beginPath();
        context.arc(effect.x, effect.y + 15, 13 + progress * 19, 0, Math.PI * 2);
        context.stroke();
      }
      context.fillStyle = effect.color;
      context.font = "bold 14px Trebuchet MS, sans-serif";
      context.textAlign = "center";
      context.shadowColor = "rgba(17, 47, 33, 0.8)";
      context.shadowBlur = 5;
      context.fillText(effect.label, effect.x, effect.y - 12 - progress * 20);
      context.restore();
    }
  }

  function drawPlayer() {
    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;
    const time = player.animationTime;
    let bob = 0;
    let legSwing = 0;
    let armSwing = 0;
    let tilt = 0;
    let stretchX = 1;
    let stretchY = 1;

    if (player.state === "idle") {
      bob = Math.sin(time * 2.8) * 1.2;
      stretchY = 1 + Math.sin(time * 2.8) * 0.025;
    } else if (player.state === "walking") {
      bob = Math.abs(Math.sin(time * 11)) * 2;
      legSwing = Math.sin(time * 11) * 0.65;
      armSwing = Math.sin(time * 11) * 0.45;
    } else if (player.state === "jumping") {
      tilt = -0.1;
      stretchX = 0.91;
      stretchY = 1.14;
      legSwing = -0.8;
      armSwing = -0.8;
    } else if (player.state === "falling") {
      tilt = 0.12;
      stretchX = 1.08;
      stretchY = 0.92;
      legSwing = 0.8;
      armSwing = 1;
    }

    const blink = time % 4.6 > 4.48;
    context.save();
    context.translate(centerX, centerY + bob);
    context.scale(player.facing, 1);

    if (hazardInvulnerability > 0 && Math.floor(time * 18) % 2 === 0) {
      context.strokeStyle = "rgba(255, 197, 113, 0.88)";
      context.lineWidth = 2;
      context.beginPath();
      context.ellipse(0, 1, 25, 27, 0, 0, Math.PI * 2);
      context.stroke();
    }

    context.fillStyle = "rgba(17, 47, 33, 0.25)";
    context.beginPath();
    context.ellipse(0, player.height / 2 + 5 - bob, 20, 5, 0, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.rotate(tilt);
    context.scale(stretchX, stretchY);

    context.fillStyle = "#755333";
    roundedRect(-19, -1, 12, 19, 4);
    context.fill();
    context.fillStyle = "#d7a858";
    roundedRect(-17, 3, 8, 8, 2);
    context.fill();
    context.strokeStyle = "#4a6337";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-12, 0);
    context.quadraticCurveTo(-9, 5, -5, 8);
    context.stroke();

    drawLimb(-10, 11, -14 + legSwing * 8, 20, "#4d8c45", 7);
    drawLimb(9, 11, 13 - legSwing * 8, 20, "#4d8c45", 7);
    drawLimb(-13, -1, -18 - armSwing * 8, 8 + armSwing * 3, "#65a94a", 6);
    drawLimb(13, -1, 17 + armSwing * 8, 8 - armSwing * 3, "#65a94a", 6);
    context.fillStyle = "#e9bd63";
    context.beginPath();
    context.ellipse(-14 + legSwing * 8, 20, 6, 3, 0, 0, Math.PI * 2);
    context.ellipse(13 - legSwing * 8, 20, 6, 3, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#73b84e";
    context.beginPath();
    context.ellipse(0, 5, 19, 17, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#a6d968";
    context.beginPath();
    context.ellipse(2, 10, 11, 9, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#d77843";
    context.beginPath();
    context.moveTo(-10, -9);
    context.quadraticCurveTo(-1, -5, 9, -9);
    context.lineTo(7, -3);
    context.quadraticCurveTo(-1, 1, -9, -3);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(-8, -5);
    context.lineTo(-14 - Math.sin(time * 7) * 2, 1);
    context.lineTo(-4, -1);
    context.closePath();
    context.fill();

    context.fillStyle = "#83c958";
    context.beginPath();
    context.arc(-9, -8, 9, 0, Math.PI * 2);
    context.arc(9, -8, 9, 0, Math.PI * 2);
    context.fill();
    if (blink) {
      context.strokeStyle = "#315c39";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-13, -8);
      context.lineTo(-5, -8);
      context.moveTo(5, -8);
      context.lineTo(13, -8);
      context.stroke();
    } else {
      context.fillStyle = "#fff7d7";
      context.beginPath();
      context.ellipse(-9, -8, 5, 5, 0, 0, Math.PI * 2);
      context.ellipse(9, -8, 5, 5, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#263c2d";
      context.beginPath();
      context.arc(-8, -7, 2, 0, Math.PI * 2);
      context.arc(10, -7, 2, 0, Math.PI * 2);
      context.fill();
    }

    context.strokeStyle = "#315c39";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 2, 6, 0.2, Math.PI - 0.2);
    context.stroke();
    context.restore();
    context.restore();
  }

  function drawLimb(startX, startY, endX, endY, color, width) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.stroke();
    context.lineCap = "butt";
  }

  function render(time) {
    context.save();
    context.fillStyle = "#123b32";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    const scale = cameraScale - cameraPulse;
    context.translate(WIDTH / 2, HEIGHT / 2);
    context.scale(scale, scale);
    context.translate(-WIDTH / 2, -HEIGHT / 2);

    drawBackground(time);
    drawPlatforms(time);
    for (const seed of seeds) drawSeed(seed, time);
    drawHazards(time);
    drawPlayer();
    drawCollectionEffects();
    drawParticles();
    drawHazardFeedbackEffects();
    context.restore();
  }

  function frame(time) {
    const elapsedTime = Math.max((time - lastFrameTime) / 1000 || 0, 0);
    const deltaTime = Math.min(elapsedTime, 0.033);
    lastFrameTime = time;
    update(deltaTime, elapsedTime);
    render(time);
    window.requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", (event) => {
    const gameControls = ["ArrowLeft", "ArrowRight", "ArrowUp", "Space"];
    const target = event.target;
    const isTouchControl = target instanceof Element && target.closest(".touch-controls");
    const controlHasFocus = !isTouchControl && target instanceof Element &&
      target.closest("button, a, input, select, textarea, [contenteditable='true']");
    if (state === "playing" && controlHasFocus && gameControls.includes(event.code)) return;
    if (state === "playing" && gameControls.includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) justPressed.add(event.code);
    keyboardKeys.add(event.code);
    keys.add(event.code);
  });

  window.addEventListener("keyup", (event) => {
    keyboardKeys.delete(event.code);
    if (!Array.from(activeTouchKeys.values()).includes(event.code)) {
      keys.delete(event.code);
    }
  });
  window.addEventListener("blur", () => {
    keys.clear();
    keyboardKeys.clear();
    justPressed.clear();
    activeTouchKeys.clear();
  });
  touchControls.addEventListener("pointerdown", (event) => {
    const button = event.target instanceof Element
      ? event.target.closest("[data-game-key]")
      : null;
    if (!button || state !== "playing") return;
    event.preventDefault();
    const key = button.dataset.gameKey;
    activeTouchKeys.set(event.pointerId, key);
    keys.add(key);
    if (key === "Space") justPressed.add(key);
    button.setPointerCapture(event.pointerId);
  });
  const releaseTouchControl = (event) => {
    const key = activeTouchKeys.get(event.pointerId);
    if (key === undefined) return;
    activeTouchKeys.delete(event.pointerId);
    if (!keyboardKeys.has(key) && !Array.from(activeTouchKeys.values()).includes(key)) {
      keys.delete(key);
    }
  };
  touchControls.addEventListener("pointerup", releaseTouchControl);
  touchControls.addEventListener("pointercancel", releaseTouchControl);
  touchControls.addEventListener("lostpointercapture", releaseTouchControl);
  window.addEventListener("resize", resizeCanvas);
  startButton.addEventListener("click", startGame);
  restartGameButton.addEventListener("click", startGame);
  instructionsButton.addEventListener("click", showInstructions);
  instructionsStartButton.addEventListener("click", startGame);
  backToMenuButton.addEventListener("click", returnFromInstructions);
  mainMenuButton.addEventListener("click", returnToMainMenu);
  restartButton.addEventListener("click", startGame);
  continueButton.addEventListener("click", continueToNextLevel);
  for (const soundToggle of soundToggles) {
    soundToggle.addEventListener("click", toggleGameAudio);
  }

  resizeCanvas();
  resetGame();
  updateSoundToggle();
  window.requestAnimationFrame(frame);
})();
