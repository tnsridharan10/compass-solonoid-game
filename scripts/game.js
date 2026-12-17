(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const gameFrame = canvas.parentElement;
  const loadingScreen = document.getElementById("loading-screen");
  const loadingProgress = document.getElementById("loading-progress");
  const screens = {
    menu: document.getElementById("main-menu"),
    levels: document.getElementById("levels-screen"),
    instructions: document.getElementById("instructions-screen"),
    settings: document.getElementById("settings-screen"),
    play: document.getElementById("game-screen")
  };
  const levels = [
    { name: "Three-Pin Tutorial", region: "CHART ROOM · 01", difficulty: "BEGINNER TRAINING", start: [.34,.79], goal: [.66,.2], rocks: [[.39,.65],[.53,.39],[.7,.51]], buoys: [[.55,.59],[.28,.32]] },
    { name: "Widow's Reach", region: "SALISH SEA · 02", difficulty: "CROSS-CURRENT", start: [.34,.82], goal: [.66,.18], rocks: [[.29,.62],[.42,.43],[.55,.68],[.73,.39]], buoys: [[.33,.31],[.67,.59],[.51,.27]] },
    { name: "Blackwater Cut", region: "OUTER COAST · 03", difficulty: "HEAVY ANOMALY", start: [.34,.84], goal: [.66,.17], rocks: [[.27,.68],[.39,.47],[.53,.71],[.63,.37],[.76,.58]], buoys: [[.34,.3],[.58,.53],[.76,.28]] },
    { name: "The Narrows", region: "COLUMBIA BAR · 04", difficulty: "TIGHT CHANNEL", start: [.34,.19], goal: [.66,.83], rocks: [[.42,.36],[.44,.43],[.56,.59],[.68,.78]], buoys: [[.4,.72],[.58,.32]] },
    { name: "The Meridian Engine", region: "ABYSSAL CROWN · 05", difficulty: "FINAL LOCKDOWN", start: [.23,.83], goal: [.77,.17], rocks: [], buoys: [] }
  ];
  const finalStations = [
    { x: .25, y: .72, bearing: 28, mode: "high", label: "OUTER REEF" },
    { x: .36, y: .52, bearing: 94, mode: "zero", label: "WEST RELAY" },
    { x: .27, y: .31, bearing: 156, mode: "high", label: "NORTH PASS" },
    { x: .44, y: .24, bearing: 218, mode: "zero", label: "UPPER ARRAY" },
    { x: .64, y: .27, bearing: 302, mode: "high", label: "EAST RELAY" },
    { x: .75, y: .45, bearing: 42, mode: "zero", label: "EAST PASS" },
    { x: .66, y: .67, bearing: 136, mode: "high", label: "SOUTH ARRAY" },
    { x: .48, y: .78, bearing: 246, mode: "zero", label: "INNER REEF" }
  ];
  const finalFrictionSequence = ["high", "zero", "high", "zero"];
  const finalSequenceBearings = [12, 132, 252];
  const finalFrictionZones = [
    { type: "high", x: .3, y: .69, radiusX: .12, radiusY: .1, label: "REEF DRAG" },
    { type: "zero", x: .38, y: .49, radiusX: .11, radiusY: .13, label: "WEST DRIFT" },
    { type: "high", x: .29, y: .32, radiusX: .11, radiusY: .1, label: "NORTH SHEAR" },
    { type: "zero", x: .45, y: .25, radiusX: .11, radiusY: .09, label: "UPPER SLIP" },
    { type: "high", x: .66, y: .31, radiusX: .12, radiusY: .1, label: "EAST DRAG" },
    { type: "zero", x: .72, y: .47, radiusX: .1, radiusY: .12, label: "EAST DRIFT" },
    { type: "high", x: .64, y: .67, radiusX: .12, radiusY: .1, label: "SOUTH SHEAR" },
    { type: "zero", x: .49, y: .75, radiusX: .11, radiusY: .09, label: "INNER SLIP" }
  ];
  const finalInterferenceZones = [
    { x: .5, y: .5, radiusX: .21, radiusY: .22, strength: 16, label: "ENGINE FIELD" },
    { x: .37, y: .37, radiusX: .09, radiusY: .09, strength: 10, label: "WEST EDDY" },
    { x: .65, y: .62, radiusX: .1, radiusY: .08, strength: 12, label: "SOUTH EDDY" }
  ];
  const finalObstacles = [
    { x: .31, y: .61, axisX: .05, axisY: .035, rate: .61, phase: .3, radius: 15, label: "REEF WRECK" },
    { x: .38, y: .36, axisX: .035, axisY: .05, rate: .47, phase: 1.7, radius: 13, label: "DRIFTING SPAR" },
    { x: .67, y: .39, axisX: .045, axisY: .03, rate: .72, phase: 2.4, radius: 16, label: "IRON HULK" },
    { x: .64, y: .71, axisX: .055, axisY: .025, rate: .53, phase: .8, radius: 14, label: "FLOATING DEBRIS" },
    { x: .48, y: .32, axisX: .03, axisY: .04, rate: .66, phase: 2.9, radius: 12, label: "BROKEN ARRAY" }
  ];
  const finalRegions = [
    { x: .31, y: .52, rx: .14, ry: .31, rotation: -.22, label: "WESTERN REACH" },
    { x: .49, y: .28, rx: .22, ry: .13, rotation: -.08, label: "NORTH SOUND" },
    { x: .69, y: .49, rx: .14, ry: .31, rotation: .2, label: "EASTERN REACH" },
    { x: .49, y: .73, rx: .22, ry: .13, rotation: .05, label: "SOUTHERN SOUND" }
  ];
  const finalSafeZones = [
    { x: .25, y: .72, radiusX: .07, radiusY: .06, label: "WEST LEE" },
    { x: .75, y: .45, radiusX: .06, radiusY: .08, label: "EAST LEE" },
    { x: .48, y: .78, radiusX: .07, radiusY: .055, label: "SOUTH LEE" }
  ];
  const frictionZones = [
    { type: "high", x: .36, y: .77, radiusX: .14, radiusY: .15, label: "HIGH FRICTION" },
    { type: "zero", x: .48, y: .64, radiusX: .15, radiusY: .14, label: "ZERO FRICTION" },
    { type: "high", x: .66, y: .51, radiusX: .15, radiusY: .14, label: "HIGH FRICTION" },
    { type: "zero", x: .72, y: .38, radiusX: .14, radiusY: .12, label: "ZERO FRICTION" },
    { type: "high", x: .73, y: .29, radiusX: .14, radiusY: .12, label: "HIGH FRICTION" },
    { type: "zero", x: .52, y: .23, radiusX: .15, radiusY: .12, label: "ZERO FRICTION" }
  ];
  const frictionPins = [
    { x: .35, y: .81, mode: "high", bearing: 20, label: "ANCHOR PIN" },
    { x: .48, y: .64, mode: "zero", bearing: 35, label: "DRIFT PIN" },
    { x: .66, y: .51, mode: "high", bearing: 15, label: "ANCHOR PIN" },
    { x: .72, y: .38, mode: "zero", bearing: 0, label: "DRIFT PIN" },
    { x: .73, y: .3, mode: "high", bearing: 300, label: "ANCHOR PIN" },
    { x: .51, y: .23, mode: "zero", bearing: 55, label: "DRIFT PIN" }
  ];
  const frictionGates = [
    { y: .69, start: .16, end: .85, opening: [.27, .48], mode: "high" },
    { y: .55, start: .16, end: .85, opening: [.56, .68], mode: "zero" },
    { y: .43, start: .16, end: .85, opening: [.6, .77], mode: "high" },
    { y: .34, start: .16, end: .85, opening: [.65, .8], mode: "zero" },
    { y: .24, start: .16, end: .85, opening: [.45, .65], mode: "high" },
    { y: .19, start: .16, end: .85, opening: [.54, .74], mode: "zero" }
  ];
  const slidingObjects = [
    { x: .52, y: .63, travelX: .035, travelY: .012, rate: .82, phase: .4, radius: 13, clearMode: "zero", clearOffsetX: .15, label: "DRIFT SLED" },
    { x: .56, y: .45, travelX: .025, travelY: .018, rate: .68, phase: 2.1, radius: 15, clearMode: "high", clearOffsetX: .17, label: "ANCHOR WRECK" }
  ];
  const stormStations = [
    { x: .38, y: .38, bearing: 32, label: "STORM PIN 01" },
    { x: .61, y: .47, bearing: 108, label: "STORM PIN 02" },
    { x: .43, y: .61, bearing: 184, label: "STORM PIN 03" },
    { x: .65, y: .74, bearing: 276, label: "STORM PIN 04" },
    { x: .28, y: .56, bearing: 328, label: "STORM PIN 05" },
    { x: .72, y: .25, bearing: 224, label: "STORM PIN 06" },
    { x: .52, y: .82, bearing: 12, label: "STORM PIN 07" }
  ];
  const stormSafeZones = [
    { x: .34, y: .27, radiusX: .12, radiusY: .11, label: "NORTH CALM" },
    { x: .66, y: .43, radiusX: .11, radiusY: .12, label: "EYE PASS" },
    { x: .38, y: .68, radiusX: .13, radiusY: .12, label: "LEE SHELTER" }
  ];
  const stormBarriers = [
    { y: .52, start: .16, end: .84, gap: [.42, .58], axis: "vertical", travel: .08, rate: .34, phase: .2 },
    { y: .66, start: .18, end: .82, gap: [.24, .39], axis: "vertical", travel: .06, rate: .42, phase: 2.1 }
  ];
  const stormInterferenceZones = [
    { x: .51, y: .35, radiusX: .11, radiusY: .13, strength: 18, label: "MAGNETIC INTERFERENCE" },
    { x: .69, y: .61, radiusX: .12, radiusY: .1, strength: 14, label: "POLAR SHEAR" }
  ];
  const stormObstacles = [
    { x: .31, y: .48, axisX: .09, axisY: .025, rate: .48, phase: .6, radius: 16, label: "DRIFTING DEBRIS" },
    { x: .57, y: .72, axisX: .075, axisY: .035, rate: .38, phase: 2.4, radius: 14, label: "STORM WRECK" },
    { x: .73, y: .31, axisX: .055, axisY: .08, rate: .52, phase: 1.7, radius: 13, label: "FLOATING HAZARD" }
  ];
  const chartTwo = {
    stations: [
      { bearing: 0, x: .34, y: .82 },
      { bearing: 72, x: .48, y: .58 },
      { bearing: 144, x: .69, y: .55 },
      { bearing: 216, x: .49, y: .36 },
      { bearing: 288, x: .69, y: .24 }
    ],
    barriers: [
      { y: .66, start: .25, end: .61, gap: [.31, .46], pass: "WEST GATE" },
      { y: .45, start: .39, end: .79, gap: [.68, .76], pass: "EAST GATE" }
    ],
    currents: [
      { x: .39, y: .72, radiusX: .16, radiusY: .1, dx: 1, dy: -.3, name: "EAST SET" },
      { x: .62, y: .49, radiusX: .14, radiusY: .12, dx: -.35, dy: -1, name: "NORTH SET" },
      { x: .49, y: .29, radiusX: .12, radiusY: .08, dx: 1, dy: .25, name: "EAST SET" }
    ],
    hazards: [
      { x: .49, y: .73, axisX: .09, axisY: .025, rate: .72, phase: 0, radius: 13 },
      { x: .58, y: .53, axisX: .025, axisY: .075, rate: .9, phase: 1.4, radius: 12 },
      { x: .51, y: .31, axisX: .085, axisY: .02, rate: .62, phase: 2.7, radius: 14 }
    ]
  };
  const shorelines = {
    left: createShoreline([.24, 0], [
      [[.19, .1], [.35, .12], [.3, .23]],
      [[.25, .32], [.32, .37], [.25, .47]],
      [[.18, .57], [.26, .65], [.2, .75]],
      [[.15, .83], [.2, .9], [.12, 1]]
    ]),
    right: createShoreline([.84, 0], [
      [[.79, .08], [.87, .15], [.81, .23]],
      [[.75, .31], [.84, .38], [.78, .47]],
      [[.72, .55], [.81, .66], [.76, .74]],
      [[.71, .84], [.8, .9], [.73, 1]]
    ])
  };
  const islands = [
    { name: "MIST ISLE", x: .41, y: .14, radius: .045 },
    { name: "TIDEMARK", x: .62, y: .33, radius: .052 },
    { name: "LANTERN CAY", x: .41, y: .86, radius: .048 },
    { name: "EAST BANK", x: .62, y: .68, radius: .043 }
  ];
  const state = {
    width: 0, height: 0, dpr: 1, scene: "menu", level: 0,
    boat: { x: 0, y: 0, angle: -Math.PI / 4, speed: 0, vx: 0, vy: 0 },
    keys: new Set(), touch: new Set(), timer: 90, lastTime: 0, elapsed: 0,
    frictionMode: "high", frictionPinIndex: 0, frictionSwitchCooldownUntil: 0,
    frictionTransition: null, frictionFeedback: "", frictionFeedbackUntil: 0, frictionCheckpoint: null,
    dash: { activeUntil: 0, cooldownUntil: 0, feedbackUntil: 0, feedback: "" },
    storm: {
      active: false, elapsed: 0, nextShift: 12, warning: false,
      declination: 0, fromDeclination: 0, targetDeclination: 0,
      transitionElapsed: 0, transitionDuration: 0, stationIndex: 0,
      lightningUntil: 0, lightningX: .5, nextLightning: 4,
      windAngle: 2.2, windStrength: 18, feedback: "", feedbackUntil: 0,
      collisionContact: false, lastCollisionAt: 0,
      checkpointIndex: 0, checkpoint: null,
      finalPinIndex: 0, finalCheckpointIndex: 0, finalCheckpoint: null,
      finalRhythmBand: "MODERATE", finalStage: 0,
      finalStageStartedAt: 0, finalStageDuration: 0,
      finalFrictionIndex: -1, finalFrictionMode: "high",
      finalFrictionGraceUntil: 0, finalEnergyHitUntil: 0,
      finalEnergySurgeUntil: 0, finalSequenceIndex: 0
    },
    motionReduced: false, sound: true, difficulty: "standard", won: false, audioContext: null,
    bearing: 0, energy: 100, cooldownUntil: 0, cooldownDuration: 2600, cooldownLength: 2600,
    pulseStartedAt: 0, pulseGrade: "", fieldDisruptedUntil: 0, pulseFeedbackUntil: 0,
    maxUnlockedLevel: 1, completedLevels: levels.map(() => false),
    highScores: levels.map(() => 0), frameObserver: null,
    navigation: { active: false, elapsed: 0, collisionContact: false, lastCollisionAt: 0, feedback: "", feedbackUntil: 0 },
    rhythm: { startedAt: 0, pausedAt: 0, beatInterval: 3200, perfectWindow: 75, goodWindow: 250, score: 0, combo: 0, bestCombo: 0, attempts: 0, perfect: 0, good: 0, misses: 0, qualityTotal: 0, lastGrade: "", lastPoints: 0, resultMessage: "", resultUntil: 0 },
    rapid: { stationKey: "", closedStationKey: "", until: 0, duration: 7000, feedbackUntil: 0, feedback: "" },
    completion: { active: false, startedAt: 0 },
    tutorial: { active: false, beginner: false, briefing: false, stations: [], current: 0, feedback: "", feedbackUntil: 0 }
  };
  const storageKey = "azimuth-settings";
  const progressKey = "azimuth-progress";
  const highScoresKey = "azimuth-high-scores";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function createShoreline(start, curves) {
    const points = [start];
    curves.forEach(([control1, control2, end]) => {
      const origin = points[points.length - 1];
      for (let step = 1; step <= 24; step++) {
        const t = step / 24, inverse = 1 - t;
        const x = inverse ** 3 * origin[0] + 3 * inverse ** 2 * t * control1[0] + 3 * inverse * t ** 2 * control2[0] + t ** 3 * end[0];
        const y = inverse ** 3 * origin[1] + 3 * inverse ** 2 * t * control1[1] + 3 * inverse * t ** 2 * control2[1] + t ** 3 * end[1];
        points.push([x, y]);
      }
    });
    return points;
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(progressKey) || "{}") || {};
      const unlocked = Number(saved.maxUnlockedLevel);
      if (Number.isInteger(unlocked)) state.maxUnlockedLevel = Math.max(1, Math.min(levels.length, unlocked));
      state.completedLevels = levels.map((_, index) => Array.isArray(saved.completedLevels)
        ? saved.completedLevels[index] === true
        : index < state.maxUnlockedLevel - 1);
    } catch (error) {
      console.warn("Azimuth progress could not be loaded.", error);
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(progressKey, JSON.stringify({
        maxUnlockedLevel: state.maxUnlockedLevel,
        completedLevels: state.completedLevels
      }));
    } catch (error) {
      console.warn("Azimuth progress could not be saved.", error);
    }
  }

  function loadHighScores() {
    try {
      const saved = JSON.parse(localStorage.getItem(highScoresKey) || "[]");
      state.highScores = levels.map((_, index) => {
        const score = Array.isArray(saved) ? Number(saved[index]) : 0;
        return Number.isSafeInteger(score) && score > 0 ? score : 0;
      });
    } catch (error) {
      console.warn("Azimuth high scores could not be loaded.", error);
    }
  }

  function saveHighScores() {
    try {
      localStorage.setItem(highScoresKey, JSON.stringify(state.highScores));
    } catch (error) {
      console.warn("Azimuth high scores could not be saved.", error);
    }
  }

  function markLevelComplete(index) {
    state.completedLevels[index] = true;
    state.maxUnlockedLevel = Math.max(
      state.maxUnlockedLevel,
      Math.min(levels.length, index + 2)
    );
    saveProgress();
    renderLevels();
  }

  function recordHighScore(index, score) {
    const best = state.highScores[index] || 0;
    if (!Number.isSafeInteger(score) || score <= best) return;
    state.highScores[index] = score;
    saveHighScores();
  }

  function shorelineX(points, normalizedY) {
    if (normalizedY <= points[0][1]) return points[0][0];
    for (let index = 1; index < points.length; index++) {
      const previous = points[index - 1], current = points[index];
      if (normalizedY <= current[1]) {
        const progress = (normalizedY - previous[1]) / (current[1] - previous[1]);
        return previous[0] + (current[0] - previous[0]) * progress;
      }
    }
    return points[points.length - 1][0];
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const previousWidth = state.width;
    const previousHeight = state.height;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = rect.width;
    state.height = rect.height;
    if (previousWidth > 0 && previousHeight > 0 && state.boat.x > 0 && state.boat.y > 0) {
      const scaleX = rect.width / previousWidth;
      const scaleY = rect.height / previousHeight;
      state.boat.x *= scaleX;
      state.boat.y *= scaleY;
      if (state.level === 2 || state.level === 4) {
        state.boat.vx *= scaleX;
        state.boat.vy *= scaleY;
        state.boat.speed = Math.hypot(state.boat.vx, state.boat.vy);
      } else {
        state.boat.speed *= Math.sqrt(scaleX * scaleY);
      }
      [state.frictionCheckpoint, state.storm.checkpoint, state.storm.finalCheckpoint].forEach(point => {
        if (!point) return;
        point.x *= scaleX;
        point.y *= scaleY;
      });
    }
    canvas.width = Math.round(rect.width * state.dpr);
    canvas.height = Math.round(rect.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    if (state.navigation.active && state.scene === "briefing") {
      setBoatAtStart();
    } else if (state.tutorial.active && state.level === 0 && (previousWidth === 0 || previousHeight === 0 || state.boat.x === 0)) {
      state.boat.x = state.width * .5;
      state.boat.y = state.height * .53;
    } else if (state.scene === "playing" && state.boat.x === 0) setBoatAtStart();
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      state.sound = saved.sound !== false;
      state.motionReduced = saved.motionReduced === true || reducedMotionQuery.matches;
      state.difficulty = ["calm", "standard", "rough"].includes(saved.difficulty) ? saved.difficulty : "standard";
    } catch (error) {
      console.warn("Azimuth settings could not be loaded.", error);
    }
    document.getElementById("sound-setting").checked = state.sound;
    document.getElementById("motion-setting").checked = state.motionReduced;
    document.getElementById("difficulty").value = state.difficulty;
    document.getElementById("game-screen").classList.toggle("motion-reduced", state.motionReduced);
    updateSoundButton();
  }

  function saveSettings() {
    const settings = {
      sound: document.getElementById("sound-setting").checked,
      motionReduced: document.getElementById("motion-setting").checked,
      difficulty: document.getElementById("difficulty").value
    };
    state.sound = settings.sound;
    state.motionReduced = settings.motionReduced || reducedMotionQuery.matches;
    state.difficulty = settings.difficulty;
    document.getElementById("game-screen").classList.toggle("motion-reduced", state.motionReduced);
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch (error) {
      console.warn("Azimuth settings could not be saved.", error);
    }
    updateSoundButton();
  }

  function updateSoundButton() {
    const button = document.getElementById("sound-toggle");
    button.classList.toggle("is-muted", !state.sound);
    button.setAttribute("aria-label", state.sound ? "Mute sound" : "Enable sound");
  }

  function playSignal(frequencies) {
    if (!state.sound || typeof window.AudioContext !== "function") return;
    try {
      state.audioContext = state.audioContext || new window.AudioContext();
      if (state.audioContext.state === "suspended") state.audioContext.resume();
      const start = state.audioContext.currentTime;
      frequencies.forEach((frequency, index) => {
        const onset = start + index * .17;
        const oscillator = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, onset);
        gain.gain.exponentialRampToValueAtTime(.05, onset + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, onset + .15);
        oscillator.connect(gain);
        gain.connect(state.audioContext.destination);
        oscillator.start(onset);
        oscillator.stop(onset + .16);
      });
    } catch (error) {
      console.warn("Azimuth signal tone could not be played.", error);
    }
  }

  function showScreen(name) {
    Object.keys(screens).forEach(key => { screens[key].hidden = key !== name; });
    state.scene = name === "play" ? "playing" : name;
    gameFrame.classList.toggle("expansive-chart", name === "play" && state.level === 1);
    if (name === "levels") renderLevels();
    if (name === "play") {
      document.getElementById("game-message").hidden = true;
      if (state.boat.x === 0 || state.won) {
        startLevel(state.level);
      } else if (state.rhythm.pausedAt) {
        resumeGame();
      }
    }
  }

  function renderLevels() {
    const grid = document.getElementById("level-grid");
    grid.replaceChildren();
    levels.forEach((level, index) => {
      const button = document.createElement("button");
      button.className = "level-card";
      button.type = "button";
      const unlocked = index < state.maxUnlockedLevel;
      const completed = state.completedLevels[index];
      if (!unlocked) {
        button.classList.add("is-locked");
        button.disabled = true;
      }
      if (completed) button.classList.add("is-complete");
      const status = !unlocked ? "LOCKED" : completed ? "COMPLETE" : "OPEN";
      const bestScore = state.highScores[index];
      button.setAttribute("aria-label", `Chart 0${index + 1}, ${level.name}, ${status.toLowerCase()}`);
      button.innerHTML = `<span class="level-index">CHART 0${index + 1} · ${status}</span><strong>${level.name}</strong><small>${unlocked ? level.region : `CLEAR CHART ${String(index).padStart(2, "0")} TO UNLOCK`}</small><small class="level-best">${bestScore ? `BEST SCORE · ${String(bestScore).padStart(5, "0")}` : "NO CHART RECORD"}</small>`;
      button.addEventListener("click", () => {
        if (index >= state.maxUnlockedLevel) return;
        state.level = index;
        startLevel(index);
      });
      grid.append(button);
    });
  }

  function setBoatAtStart() {
    const level = levels[state.level];
    state.boat.x = level.start[0] * state.width;
    state.boat.y = level.start[1] * state.height;
    state.boat.angle = Math.atan2((level.goal[1] - level.start[1]) * state.height, (level.goal[0] - level.start[0]) * state.width);
    state.boat.speed = 0;
    state.boat.vx = 0;
    state.boat.vy = 0;
  }

  function startLevel(index) {
    if (index < 0 || index >= state.maxUnlockedLevel) {
      showScreen("levels");
      return;
    }
    state.level = index;
    state.tutorial.active = index <= 1;
    state.tutorial.beginner = index === 0;
    state.tutorial.briefing = false;
    state.tutorial.current = 0;
    state.tutorial.feedback = "";
    state.tutorial.feedbackUntil = 0;
    state.rhythm.startedAt = 0;
    state.rhythm.pausedAt = 0;
    state.rhythm.score = 0;
    state.rhythm.combo = 0;
    state.rhythm.bestCombo = 0;
    state.rhythm.attempts = 0;
    state.rhythm.perfect = 0;
    state.rhythm.good = 0;
    state.rhythm.misses = 0;
    state.rhythm.qualityTotal = 0;
    state.rhythm.lastGrade = "";
    state.rhythm.lastPoints = 0;
    state.rhythm.resultMessage = "";
    state.rhythm.resultUntil = 0;
    state.completion.active = false;
    state.completion.startedAt = 0;
    state.frictionMode = "high";
    state.frictionPinIndex = 0;
    state.frictionSwitchCooldownUntil = 0;
    state.frictionTransition = null;
    state.frictionFeedback = "";
    state.frictionFeedbackUntil = 0;
    state.frictionCheckpoint = null;
    state.dash.activeUntil = 0;
    state.dash.cooldownUntil = 0;
    state.dash.feedbackUntil = 0;
    state.dash.feedback = "";
    state.rapid.stationKey = "";
    state.rapid.closedStationKey = "";
    state.rapid.until = 0;
    state.rapid.feedbackUntil = 0;
    state.rapid.feedback = "";
    state.storm.active = index === 3 || index === 4;
    state.storm.elapsed = 0;
    state.storm.nextShift = 12;
    state.storm.warning = false;
    state.storm.declination = 0;
    state.storm.fromDeclination = 0;
    state.storm.targetDeclination = 0;
    state.storm.transitionElapsed = 0;
    state.storm.transitionDuration = 0;
    state.storm.stationIndex = 0;
    state.storm.lightningUntil = 0;
    state.storm.nextLightning = 4;
    state.storm.windAngle = 2.2;
    state.storm.windStrength = 18;
    state.storm.feedback = "";
    state.storm.feedbackUntil = 0;
    state.storm.collisionContact = false;
    state.storm.lastCollisionAt = 0;
    state.storm.checkpointIndex = 0;
    state.storm.checkpoint = null;
    state.storm.finalPinIndex = 0;
    state.storm.finalCheckpointIndex = 0;
    state.storm.finalCheckpoint = null;
    state.storm.finalRhythmBand = "MODERATE";
    state.storm.finalStage = 0;
    state.storm.finalStageStartedAt = 0;
    state.storm.finalStageDuration = 0;
    state.storm.finalFrictionIndex = -1;
    state.storm.finalFrictionMode = "high";
    state.storm.finalFrictionGraceUntil = 0;
    state.storm.finalEnergyHitUntil = 0;
    state.storm.finalEnergySurgeUntil = 0;
    state.storm.finalSequenceIndex = 0;
    state.rhythm.beatInterval = index === 4 ? 3400 : 3200;
    state.rhythm.perfectWindow = 80;
    state.rhythm.goodWindow = 270;
    state.storm.nextShift = index === 4 ? 9 : 12;
    const stationBearings = index === 0 ? [45, 135, 225] : index === 1 ? [0, 72, 144, 216, 288] : [];
    state.navigation.active = index === 1;
    state.navigation.elapsed = 0;
    state.navigation.collisionContact = false;
    state.navigation.lastCollisionAt = 0;
    state.navigation.feedback = "";
    state.navigation.feedbackUntil = 0;
    state.tutorial.stations = state.tutorial.active
      ? index === 1
        ? chartTwo.stations.map(station => ({ ...station, locked: false }))
        : stationBearings.map(bearing => ({ bearing, locked: false }))
      : [];
    state.timer = state.tutorial.active
      ? 120
      : state.level === 3
        ? state.difficulty === "calm" ? 150 : state.difficulty === "rough" ? 95 : 120
        : state.level === 4
          ? state.difficulty === "calm" ? 240 : state.difficulty === "rough" ? 165 : 205
          : state.difficulty === "calm" ? 120 : state.difficulty === "rough" ? 65 : 90;
    state.won = false;
    state.energy = 100;
    state.cooldownUntil = 0;
    state.cooldownLength = state.cooldownDuration;
    state.pulseStartedAt = 0;
    state.pulseGrade = "";
    state.fieldDisruptedUntil = 0;
    state.pulseFeedbackUntil = 0;
    setBoatAtStart();
    if (index === 2) {
      state.frictionCheckpoint = {
        x: state.boat.x,
        y: state.boat.y,
        angle: state.boat.angle,
        mode: state.frictionMode,
        pinIndex: 0,
        label: "START"
      };
    }
    if (state.tutorial.active) {
      state.bearing = 0;
      if (index === 0) {
        state.boat.x = state.width * .5;
        state.boat.y = state.height * .53;
        state.boat.speed = 0;
      }
    }
    updateBearingHud();
    document.getElementById("hud-level").textContent = `0${index + 1} / ${levels[index].name.toUpperCase()}`;
    document.getElementById("hud-timer-label").textContent = state.tutorial.active
      ? state.tutorial.beginner ? "TRAINING TIME" : "LOCKDOWN TIMER"
      : index === 2 ? "FRICTION RUN" : index === 3 ? "DECLINATION STORM" : index === 4 ? "FINAL LOCKDOWN" : "TIME TO TIDE";
    document.getElementById("tutorial-card").hidden = !state.tutorial.active;
    document.getElementById("game-screen").classList.toggle("tutorial-active", state.tutorial.active);
    document.getElementById("game-screen").classList.toggle("final-challenge-active", index === 4);
    document.getElementById("puzzle-mode").textContent = state.tutorial.beginner
      ? "BEGINNER TRAINING" : index === 2 ? "SIX-PIN FRICTION" : index === 4 ? "EIGHT-RELAY ENDGAME" : "FIVE-NODE LINK";
    document.getElementById("course-label").textContent = state.tutorial.active
      ? "NODES LINKED" : index === 2 ? "SIX-PIN FRICTION RUN" : index === 3 ? "DECLINATION HARBOR RUN" : index === 4 ? "MERIDIAN ENGINE RUN" : "COURSE TO HARBOR";
    document.getElementById("course-hint").textContent = state.navigation.active
      ? "Steer to the active node"
      : state.tutorial.active ? `Lock all ${stationBearings.length} in order` : "Keep to the marked channel";
    document.getElementById("physics-indicator").hidden = state.level !== 2 && state.level !== 3 && state.level !== 4;
    document.getElementById("friction-toggle").hidden = state.level !== 2 && state.level !== 3 && state.level !== 4;
    document.getElementById("checkpoint-indicator").hidden = state.level !== 2 && state.level !== 3 && state.level !== 4;
    document.getElementById("storm-panel").hidden = state.level !== 3 && state.level !== 4;
    document.getElementById("final-stage-panel").hidden = index !== 4;
    document.getElementById("storm-warning").hidden = true;
    document.getElementById("game-message").hidden = true;
    showScreen("play");
    state.lastTime = performance.now();
    updateHud();
    updateRigHud(state.lastTime);
    if (state.tutorial.active) {
      const briefing = state.tutorial.beginner
        ? ["BEGINNER TRAINING", "Three pins. One rhythm.", "Tune the azimuth needle to the active pin's bearing (within 8°). Press SPACE in the narrow Perfect or wider Good window. A Miss breaks your combo and costs points. Lock all three pins in order before the two-minute timer runs out.", "BEGIN TUTORIAL"]
        : ["CHART 02 · WIDOW'S REACH", "Navigate the five-node circuit.", "Steer with WASD or the arrow keys to each marked node, then align its bearing and pulse in sequence. Watch the current arrows, avoid moving wreckage and barrier chains, and use the marked gates or charted alternate routes. Finish fast and accurately for bonuses.", "BEGIN LOCKDOWN"];
      showMessage(briefing[0], briefing[1], briefing[2], briefing[3], false);
      state.tutorial.briefing = true;
      state.scene = "briefing";
      document.getElementById("message-action").dataset.tutorialIntro = "true";
      updateTutorialHud(state.lastTime);
      updateRhythmHud(state.lastTime);
      return;
    }
    state.scene = "playing";
    state.rhythm.startedAt = state.lastTime;
    updateRhythmHud(state.lastTime);
    playSignal([660, 880]);
  }

  function pauseGame() {
    if (state.scene !== "playing") return;
    state.rhythm.pausedAt = performance.now();
    state.scene = "paused";
    if (state.level === 2 || state.level === 4) updateFrictionHud(state.rhythm.pausedAt);
    showMessage("VOYAGE PAUSED", "Hold position", "The chart room is standing by.", "▶  RESUME VOYAGE", true);
    document.getElementById("message-restart").hidden = false;
  }

  function resumeGame() {
    const now = performance.now();
    if (state.rhythm.pausedAt && state.rhythm.startedAt) {
      const pausedFor = now - state.rhythm.pausedAt;
      state.rhythm.startedAt += pausedFor;
      if (state.rhythm.resultUntil) state.rhythm.resultUntil += pausedFor;
      if (state.cooldownUntil) state.cooldownUntil += pausedFor;
      if (state.pulseStartedAt) state.pulseStartedAt += pausedFor;
      if (state.fieldDisruptedUntil) state.fieldDisruptedUntil += pausedFor;
      if (state.pulseFeedbackUntil) state.pulseFeedbackUntil += pausedFor;
      if (state.tutorial.feedbackUntil) state.tutorial.feedbackUntil += pausedFor;
      if (state.frictionSwitchCooldownUntil) state.frictionSwitchCooldownUntil += pausedFor;
      if (state.frictionTransition) state.frictionTransition.startedAt += pausedFor;
      if (state.frictionFeedbackUntil) state.frictionFeedbackUntil += pausedFor;
      if (state.dash.activeUntil) state.dash.activeUntil += pausedFor;
      if (state.dash.cooldownUntil) state.dash.cooldownUntil += pausedFor;
      if (state.dash.feedbackUntil) state.dash.feedbackUntil += pausedFor;
      if (state.rapid.until) state.rapid.until += pausedFor;
      if (state.rapid.feedbackUntil) state.rapid.feedbackUntil += pausedFor;
      if (state.storm.lightningUntil) state.storm.lightningUntil += pausedFor;
      if (state.storm.feedbackUntil) state.storm.feedbackUntil += pausedFor;
    }
    state.rhythm.pausedAt = 0;
    state.scene = "playing";
    document.getElementById("game-message").hidden = true;
    state.lastTime = now;
    updateRhythmHud(now);
    if (state.tutorial.active) updateTutorialHud(now);
  }

  function showMessage(kicker, title, copy, action, resumable) {
    document.getElementById("message-kicker").textContent = kicker;
    document.getElementById("message-title").textContent = title;
    document.getElementById("message-copy").textContent = copy;
    document.getElementById("message-action").innerHTML = `<span>▶</span> ${action.replace(/^▶\s*/, "")}`;
    document.getElementById("message-action").dataset.resumable = String(resumable);
    document.getElementById("message-action").dataset.tutorialIntro = "false";
    document.getElementById("message-action").dataset.goToLevels = "false";
    document.getElementById("game-message").classList.remove("results-mode", "final-victory");
    document.getElementById("results-panel").hidden = true;
    document.getElementById("message-restart").hidden = true;
    document.getElementById("game-message").hidden = false;
    state.scene = "paused";
  }

  function endGame(won) {
    state.won = won;
    if (won) markLevelComplete(state.level);
    const nextChart = levels[(state.level + 1) % levels.length];
    if (won && state.level === 2) {
      const accuracy = state.rhythm.attempts
        ? Math.round(state.rhythm.qualityTotal / state.rhythm.attempts)
        : 100;
      const baseScore = state.rhythm.score;
      const speedBonus = Math.ceil(state.timer) * 10;
      const accuracyBonus = accuracy * 12;
      state.rhythm.score += speedBonus + accuracyBonus;
      recordHighScore(state.level, state.rhythm.score);
      state.completion.active = true;
      state.completion.startedAt = performance.now();
      updateHud();
      updateRigHud(state.completion.startedAt);
      showMessage("CHART 03 COMPLETE", "Six friction pins secured.", `The Blackwater Cut is clear. Chart 04 — ${nextChart.name} — is now unlocked.`, "VIEW CHART SELECT", false);
      presentResults(accuracy, baseScore, speedBonus, accuracyBonus, "CHART 04 OPEN", "SIX PINS SET · FRICTION CIRCUIT COMPLETE", "Chart 03 results");
      document.getElementById("message-action").dataset.goToLevels = "true";
      playSignal([660, 880, 1100, 1320]);
      return;
    }
    if (won && state.level === 3) {
      const accuracy = state.rhythm.attempts
        ? Math.round(state.rhythm.qualityTotal / state.rhythm.attempts)
        : 100;
      const baseScore = state.rhythm.score;
      const speedBonus = Math.ceil(state.timer) * 10;
      const accuracyBonus = accuracy * 12;
      state.rhythm.score += speedBonus + accuracyBonus;
      recordHighScore(state.level, state.rhythm.score);
      state.completion.active = true;
      state.completion.startedAt = performance.now();
      updateHud();
      updateRigHud(state.completion.startedAt);
      showMessage("CHART 04 COMPLETE", "Declination storm crossed.", `The Narrows is clear. Chart 05 — ${nextChart.name} — is now unlocked.`, "VIEW CHART SELECT", false);
      presentResults(accuracy, baseScore, speedBonus, accuracyBonus, "CHART 05 OPEN", "SEVEN STORM PINS SET · EXTREME STORM CROSSED", "Chart 04 results");
      document.getElementById("message-action").dataset.goToLevels = "true";
      playSignal([660, 880, 1100, 1320]);
      return;
    }
    if (won && state.level === 4) {
      const accuracy = state.rhythm.attempts
        ? Math.round(state.rhythm.qualityTotal / state.rhythm.attempts)
        : 100;
      const baseScore = state.rhythm.score;
      const speedBonus = Math.ceil(state.timer) * 12;
      const accuracyBonus = accuracy * 15;
      state.rhythm.score += speedBonus + accuracyBonus;
      recordHighScore(state.level, state.rhythm.score);
      state.completion.active = true;
      state.completion.startedAt = performance.now();
      updateHud();
      updateRigHud(state.completion.startedAt);
      showMessage("FINAL LOCKDOWN COMPLETE", "Three stages. One silent engine.", "Eight outer locks secured. The storm survived. The final solenoid sequence is complete, and every passage is open.", "VIEW FINAL RESULTS", false);
      presentResults(accuracy, baseScore, speedBonus, accuracyBonus, "ALL CHARTS OPEN", "OUTER LOCKS · STORM SURVIVAL · THREE-PULSE SEQUENCE", "Chart 05 final results");
      document.getElementById("game-message").classList.add("final-victory");
      document.getElementById("message-action").dataset.goToLevels = "true";
      playSignal([660, 880, 1100, 1320, 1760]);
      return;
    }
    if (!won && state.level === 4) {
      const failedStage = state.storm.finalStage === 1
        ? "The storm overwhelmed the changing friction field."
        : state.storm.finalStage === 2
          ? "The core sequence countdown expired before all three pulses."
          : "The outer relays were not secured before the lockdown timer expired.";
      showMessage("LOCKDOWN FAILED", "The Meridian Engine remains active.", failedStage, "RETRY CHART", false);
      document.getElementById("message-action").dataset.resumable = "false";
      playSignal([330, 260]);
      return;
    }
    const successCopy = won
      ? state.level + 1 < levels.length
        ? `Your crew is safely ashore. Chart 0${state.level + 2} — ${nextChart.name} — is unlocked.`
        : "Your crew has completed the final passage. All charts are open."
      : "The channel is unforgiving. Plot a new course and try again.";
    showMessage(won ? "PASSAGE COMPLETE" : "VOYAGE LOST", won ? "Harbor in sight" : "The sea has claimed the passage", successCopy, won ? "SAIL NEXT CHART" : "RETRY CHART", false);
    if (state.level === 2 || state.level === 4) updateFrictionHud(performance.now());
    document.getElementById("message-action").dataset.resumable = "false";
    playSignal(won ? [880, 1100, 1320] : [330, 260]);
  }

  function resizeChart() {
    const w = state.width, h = state.height;
    ctx.clearRect(0, 0, w, h);
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#0b3038");
    gradient.addColorStop(.55, "#0a2935");
    gradient.addColorStop(1, "#071f2b");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    drawGrid();
    drawWaterCurrents();
    drawCoastlines();
    drawIslands();
    drawChartDetails();
    if ((state.level === 3 || state.level === 4) && ["playing", "paused", "complete"].includes(state.scene)) drawStormWeather();
    if (state.tutorial.active && state.level === 1) drawWideOceanChart();
    if ((state.level === 2 || state.level === 4) && ["playing", "paused", "complete"].includes(state.scene)) drawFrictionZones();
    if (state.scene === "playing" || state.scene === "paused" || state.scene === "complete") drawLevel();
  }

  function drawGrid() {
    const w = state.width, h = state.height, spacing = Math.max(42, Math.round(w / 18));
    ctx.save();
    ctx.strokeStyle = "rgba(172, 190, 164, .075)";
    ctx.lineWidth = 1;
    for (let x = (w * .03) % spacing; x < w; x += spacing) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = (h * .02) % spacing; y < h; y += spacing) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.setLineDash([2, 8]);
    ctx.strokeStyle = "rgba(175, 194, 168, .09)";
    for (let i = 0; i < 7; i++) {
      const cx = w * (.12 + i * .15), cy = h * (.13 + (i % 3) * .28);
      ctx.beginPath(); ctx.ellipse(cx, cy, w * .12, h * .09, -.35, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawWaterCurrents() {
    const w = state.width, h = state.height;
    const phase = state.motionReduced ? 0 : state.elapsed * .16;
    ctx.save();
    ctx.strokeStyle = "rgba(151, 190, 177, .105)";
    ctx.lineWidth = 1;
    for (let lane = 0; lane < 8; lane++) {
      ctx.beginPath();
      for (let step = 0; step <= 36; step++) {
        const progress = step / 36;
        const x = w * (.3 + progress * .4);
        const y = h * (.12 + lane * .105)
          + Math.sin(progress * Math.PI * 5 + phase + lane * .7) * h * .008
          + Math.sin(progress * Math.PI * 9 - phase * .7) * h * .003;
        if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCoastlines() {
    const w = state.width, h = state.height;
    ctx.save();
    ctx.fillStyle = "rgba(155, 151, 111, .14)";
    ctx.strokeStyle = "rgba(192, 181, 132, .48)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(shorelines.left[0][0] * w, 0);
    shorelines.left.slice(1).forEach(([x, y]) => ctx.lineTo(x * w, y * h));
    ctx.lineTo(0, h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w, 0); ctx.lineTo(shorelines.right[0][0] * w, 0);
    shorelines.right.slice(1).forEach(([x, y]) => ctx.lineTo(x * w, y * h));
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawIslands() {
    const w = state.width, h = state.height, scale = Math.min(w, h);
    islands.forEach((island, index) => {
      const x = island.x * w, y = island.y * h, radius = island.radius * scale;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(3, 17, 22, .25)";
      ctx.beginPath(); ctx.ellipse(2, radius * .35, radius * 1.2, radius * .56, -.18, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = "rgba(190, 168, 111, .55)";
      ctx.strokeStyle = "rgba(211, 183, 123, .58)";
      ctx.lineWidth = 1;
      traceIsland(radius, index, 1);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = "rgba(102, 125, 92, .9)";
      ctx.strokeStyle = "rgba(177, 174, 123, .65)";
      traceIsland(radius, index, .75);
      ctx.fill(); ctx.stroke();

      ctx.strokeStyle = "rgba(206, 192, 139, .3)";
      ctx.lineWidth = .8;
      ctx.beginPath(); ctx.ellipse(-radius * .04, -radius * .02, radius * .53, radius * .31, -.15, .12, Math.PI * 1.55); ctx.stroke();
      ctx.fillStyle = "rgba(204, 194, 143, .66)";
      for (let tree = 0; tree < 3; tree++) {
        const angle = index * .8 + tree * 2.1;
        const tx = Math.cos(angle) * radius * .32, ty = Math.sin(angle) * radius * .2;
        ctx.beginPath(); ctx.arc(tx, ty, Math.max(1.2, radius * .055), 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(211, 207, 176, .58)";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(island.name, 0, radius + 14);
      ctx.restore();
    });
  }

  function traceIsland(radius, index, size) {
    const points = 12;
    ctx.beginPath();
    for (let point = 0; point < points; point++) {
      const angle = point / points * Math.PI * 2;
      const variation = 1 + Math.sin(point * 4.7 + index * 1.3) * .12 + Math.cos(point * 2.2 + index) * .07;
      const px = Math.cos(angle) * radius * size * variation;
      const py = Math.sin(angle) * radius * size * variation * .66;
      if (point === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawChartDetails() {
    const w = state.width, h = state.height;
    ctx.save();
    ctx.fillStyle = "rgba(188, 195, 168, .32)";
    ctx.font = "9px 'DM Mono', monospace";
    ctx.letterSpacing = "2px";
    ctx.fillText("PACIFIC OCEAN", w * .39, h * .18);
    ctx.fillText("SOUNDINGS IN FATHOMS", w * .04, h * .94);
    ctx.fillText("47° 36' N", w * .79, h * .93);
    drawCompassRose(w - 48, 105);
    ctx.textAlign = "left";
    for (let i = 0; i < 12; i++) {
      const x = w * (.08 + i * .075), y = h * (.2 + ((i * 37) % 61) / 100);
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCompassRose(x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(211, 183, 123, .5)";
    ctx.fillStyle = "rgba(211, 183, 123, .65)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    for (let point = 0; point < 8; point++) {
      const angle = point * Math.PI / 4 - Math.PI / 2;
      const length = point % 2 === 0 ? 18 : 11;
      const side = point % 2 === 0 ? 4 : 3;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      ctx.lineTo(x + Math.cos(angle + Math.PI / 2) * side, y + Math.sin(angle + Math.PI / 2) * side);
      ctx.lineTo(x + Math.cos(angle) * 3, y + Math.sin(angle) * 3);
      ctx.lineTo(x + Math.cos(angle - Math.PI / 2) * side, y + Math.sin(angle - Math.PI / 2) * side);
      ctx.closePath();
      ctx.globalAlpha = point % 2 === 0 ? .8 : .42;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = "7px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("N", x, y - 28);
    ctx.fillText("S", x, y + 34);
    ctx.fillText("W", x - 29, y + 2);
    ctx.fillText("E", x + 29, y + 2);
    ctx.restore();
  }

  function drawLevel() {
    if (state.tutorial.active) {
      if (state.level === 1) drawNavigationFeatures();
      drawTutorialStations();
      drawPulseEffect();
      drawBoat();
      drawCompletionAnimation();
      return;
    }
    if (state.level === 4) {
      drawFinalEnvironment();
      drawPulseEffect();
      drawBoat();
      drawCompletionAnimation();
      return;
    }
    const level = levels[state.level], w = state.width, h = state.height;
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = "rgba(211, 183, 123, .55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(level.start[0] * w, level.start[1] * h);
    ctx.quadraticCurveTo(w * .49, h * (level.start[1] < level.goal[1] ? .85 : .15), level.goal[0] * w, level.goal[1] * h);
    ctx.stroke();
    ctx.setLineDash([]);
    level.rocks.forEach(([x, y], i) => drawRock(x * w, y * h, 11 + (i % 3) * 3));
    level.buoys.forEach(([x, y], i) => drawBuoy(x * w, y * h, i));
    drawHarbor(level.goal[0] * w, level.goal[1] * h);
    if (state.level === 2) {
      drawSlidingObjects();
      drawFrictionRoute();
      drawFrictionWake();
    }
    if (state.level === 3) {
      drawStormSafeZones();
      drawStormStations();
      drawStormHazards();
    }
    drawPulseEffect();
    drawBoat();
    ctx.restore();
  }

  function drawFrictionZones() {
    const w = state.width, h = state.height;
    const zones = state.level === 4 ? finalFrictionZones : frictionZones;
    ctx.save();
    ctx.strokeStyle = "rgba(156, 213, 203, .2)";
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 8]);
    ctx.beginPath();
    ctx.moveTo(zones[0].x * w, zones[0].y * h);
    zones.slice(1).forEach(zone => ctx.lineTo(zone.x * w, zone.y * h));
    ctx.stroke();
    ctx.restore();
    zones.forEach((zone, index) => {
      const x = zone.x * w, y = zone.y * h;
      const radiusX = zone.radiusX * w, radiusY = zone.radiusY * h;
      const highFriction = zone.type === "high";
      ctx.save();
      ctx.fillStyle = highFriction ? "rgba(201, 143, 78, .08)" : "rgba(94, 190, 185, .075)";
      ctx.strokeStyle = highFriction ? "rgba(219, 164, 103, .43)" : "rgba(126, 212, 205, .46)";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.ellipse(x, y, radiusX, radiusY, -.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      if (highFriction) {
        ctx.strokeStyle = "rgba(219, 164, 103, .2)";
        const waterMotion = state.motionReduced ? 0 : state.elapsed;
        for (let lane = -2; lane <= 2; lane++) {
          ctx.beginPath();
          for (let step = 0; step <= 20; step++) {
            const progress = step / 20;
            const px = x - radiusX * .7 + progress * radiusX * 1.4;
            const py = y + lane * 12 + Math.sin(progress * Math.PI * 3 + waterMotion * .25) * 4;
            if (step === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = "rgba(142, 223, 217, .58)";
        ctx.fillStyle = "rgba(142, 223, 217, .7)";
        const drift = state.motionReduced ? 0 : (state.elapsed * 24 + index * 13) % 38;
        for (let lane = -2; lane <= 2; lane++) {
          const startX = x - radiusX * .66 + drift;
          const startY = y + lane * 14;
          ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(startX + 20, startY - 10); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(startX + 20, startY - 10); ctx.lineTo(startX + 14, startY - 10);
          ctx.lineTo(startX + 18, startY - 15); ctx.closePath(); ctx.fill();
        }
      }
      ctx.fillStyle = highFriction ? "rgba(235, 190, 129, .88)" : "rgba(165, 226, 218, .92)";
      ctx.font = "8px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(highFriction ? "HIGH-FRICTION FIELD" : "ZERO-FRICTION FIELD", x, y - radiusY - 8);
      ctx.restore();
    });
  }

  function getMovingFinalObstacles() {
    return finalObstacles.map(obstacle => ({
      ...obstacle,
      x: (obstacle.x + Math.sin(state.storm.elapsed * obstacle.rate + obstacle.phase) * obstacle.axisX) * state.width,
      y: (obstacle.y + Math.cos(state.storm.elapsed * obstacle.rate + obstacle.phase) * obstacle.axisY) * state.height
    }));
  }

  function drawFinalEnvironment() {
    const w = state.width, h = state.height, scale = Math.min(w, h);
    ctx.save();
    ctx.fillStyle = "rgba(25, 62, 70, .12)";
    ctx.strokeStyle = "rgba(167, 195, 175, .38)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 8]);
    finalRegions.forEach(region => {
      ctx.beginPath();
      ctx.ellipse(region.x * w, region.y * h, region.rx * w, region.ry * h, region.rotation, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(190, 207, 183, .6)";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(region.label, region.x * w, region.y * h - region.ry * h + 13);
      ctx.fillStyle = "rgba(25, 62, 70, .12)";
      ctx.setLineDash([4, 8]);
    });
    ctx.setLineDash([3, 8]);
    ctx.strokeStyle = "rgba(211, 183, 123, .58)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(levels[4].start[0] * w, levels[4].start[1] * h);
    finalStations.forEach(station => ctx.lineTo(station.x * w, station.y * h));
    ctx.lineTo(levels[4].goal[0] * w, levels[4].goal[1] * h);
    ctx.stroke();
    ctx.restore();

    drawMeridianEngine(w * .5, h * .5, scale);
    drawFinalSequenceMarkers();
    drawFinalSafeZones();
    drawFinalStations();
    drawFinalObstacles();
    drawHarbor(levels[4].goal[0] * w, levels[4].goal[1] * h);
  }

  function drawFinalSequenceMarkers() {
    if (state.storm.finalStage < 2) return;
    const scale = Math.min(state.width, state.height);
    const radius = scale * .13;
    const activeIndex = state.storm.finalSequenceIndex;
    ctx.save();
    ctx.strokeStyle = "rgba(211, 183, 123, .34)";
    ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.arc(state.width * .5, state.height * .5, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    finalSequenceBearings.forEach((bearing, index) => {
      const angle = bearing * Math.PI / 180;
      const x = state.width * .5 + Math.sin(angle) * radius;
      const y = state.height * .5 - Math.cos(angle) * radius;
      const locked = state.storm.finalStage === 3 || index < activeIndex;
      const active = state.storm.finalStage === 2 && index === activeIndex;
      const color = locked ? "#a4c7a6" : active ? "#f0d99c" : "#899b91";
      ctx.globalAlpha = locked || active ? 1 : .55;
      ctx.fillStyle = "rgba(5, 23, 31, .92)";
      ctx.strokeStyle = color;
      ctx.lineWidth = active ? 2 : 1;
      ctx.beginPath(); ctx.arc(x, y, active ? 9 : 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = "6px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${locked ? "LOCKED" : `CORE 0${index + 1}`}`, x, y - 13);
      ctx.fillText(`${String(bearing).padStart(3, "0")}°`, x, y + 17);
    });
    ctx.restore();
  }

  function drawMeridianEngine(x, y, scale) {
    const radius = scale * .075;
    const pulse = state.motionReduced ? 0 : Math.sin(state.storm.elapsed * 2) * 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(5, 18, 27, .88)";
    ctx.strokeStyle = "rgba(218, 174, 105, .9)";
    ctx.shadowColor = "rgba(211, 183, 123, .75)";
    ctx.shadowBlur = state.motionReduced ? 3 : 18;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, radius + pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    for (let ring = 1; ring <= 3; ring++) {
      ctx.strokeStyle = ring === 2 ? "rgba(142, 223, 217, .8)" : "rgba(211, 183, 123, .56)";
      ctx.lineWidth = ring === 2 ? 2 : 1;
      ctx.setLineDash(ring === 2 ? [] : [4, 5]);
      ctx.beginPath(); ctx.arc(0, 0, radius * (ring / 3) + pulse * .3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let spoke = 0; spoke < 12; spoke++) {
      const angle = spoke * Math.PI / 6 + (state.motionReduced ? 0 : state.storm.elapsed * .12);
      ctx.strokeStyle = spoke % 3 === 0 ? "#e4c57e" : "rgba(146, 205, 194, .62)";
      ctx.lineWidth = spoke % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * radius * .4, Math.sin(angle) * radius * .4);
      ctx.lineTo(Math.cos(angle) * radius * .9, Math.sin(angle) * radius * .9);
      ctx.stroke();
    }
    ctx.fillStyle = "#d5e0c3";
    ctx.beginPath(); ctx.arc(0, 0, radius * .2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e7d59e";
    ctx.font = "7px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("MERIDIAN", 0, radius + 12);
    ctx.fillText("ENGINE", 0, radius + 21);
    ctx.restore();
  }

  function drawFinalSafeZones() {
    finalSafeZones.forEach(zone => {
      const x = zone.x * state.width, y = zone.y * state.height;
      ctx.save();
      ctx.fillStyle = "rgba(164, 199, 166, .07)";
      ctx.strokeStyle = "rgba(164, 199, 166, .52)";
      ctx.setLineDash([3, 6]);
      ctx.beginPath(); ctx.ellipse(x, y, zone.radiusX * state.width, zone.radiusY * state.height, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(194, 220, 194, .72)";
      ctx.font = "6px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`LEE · ${zone.label}`, x, y - zone.radiusY * state.height - 5);
      ctx.restore();
    });
  }

  function drawFinalStations() {
    const now = performance.now();
    finalStations.forEach((station, index) => {
      const x = station.x * state.width, y = station.y * state.height;
      const locked = index < state.storm.finalPinIndex;
      const active = index === state.storm.finalPinIndex;
      const inaccessible = active && !isFinalPinAccessible();
      const color = locked ? "#a4c7a6" : inaccessible ? "#db8b73" : active ? "#f0d99c" : "#899b91";
      const pulse = state.motionReduced ? 0 : Math.sin(state.storm.elapsed * 3.5 + index) * 2;
      ctx.save();
      ctx.globalAlpha = locked || active ? 1 : .48;
      ctx.strokeStyle = color;
      ctx.fillStyle = locked ? "rgba(164, 199, 166, .16)" : "rgba(4, 20, 28, .9)";
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath(); ctx.arc(x, y, (active ? 14 : 10) + pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 6, y); ctx.closePath(); ctx.stroke();
      if (active && state.rapid.stationKey === `final-${index}`) {
        const remaining = getRapidWindowRemaining(now) / state.rapid.duration;
        ctx.strokeStyle = "#f0d99c";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remaining); ctx.stroke();
      }
      ctx.fillStyle = color;
      ctx.font = "6px 'DM Mono', monospace";
      ctx.textAlign = station.x > .55 ? "right" : "left";
      const labelX = station.x > .55 ? x - 12 : x + 12;
      ctx.fillText(`${locked ? "LOCKED" : `PIN 0${index + 1}`} · ${station.mode.toUpperCase()}`, labelX, y - 5);
      ctx.fillText(`${String(station.bearing).padStart(3, "0")}°`, labelX, y + 5);
      ctx.restore();
    });
  }

  function drawFinalObstacles() {
    const warning = isStormHazardWarning();
    const active = areStormHazardsActive();
    const obstacles = getMovingFinalObstacles();
    obstacles.forEach(obstacle => {
      ctx.save();
      ctx.strokeStyle = warning ? "rgba(226, 154, 130, .72)" : "rgba(226, 154, 130, .32)";
      ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.arc(obstacle.x, obstacle.y, obstacle.radius + (warning ? 12 : 7), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      if (active) {
        ctx.translate(obstacle.x, obstacle.y);
        ctx.rotate(state.motionReduced ? 0 : state.storm.elapsed * obstacle.rate);
        ctx.fillStyle = "rgba(39, 51, 56, .96)";
        ctx.strokeStyle = "#db9c78";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let point = 0; point < 8; point++) {
          const angle = point * Math.PI / 4;
          const radius = obstacle.radius * (point % 2 ? .64 : 1);
          const px = Math.cos(angle) * radius, py = Math.sin(angle) * radius * .7;
          if (point === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });
    if (warning) {
      ctx.save();
      ctx.fillStyle = "#e29a82";
      ctx.font = "8px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("MAGNETIC SURGE INBOUND · SEEK THE LEE", state.width * .5, state.height * .11);
      ctx.restore();
    }
  }

  function drawFrictionWake() {
    const boat = state.boat;
    if (getFrictionZone(boat.x, boat.y).type !== "zero") return;
    const speed = Math.hypot(boat.vx, boat.vy);
    if (speed < 8) return;
    const angle = Math.atan2(boat.vy, boat.vx);
    const length = Math.min(64, 18 + speed * .42);
    ctx.save();
    ctx.translate(boat.x, boat.y);
    ctx.rotate(angle);
    ctx.strokeStyle = "rgba(142, 223, 217, .58)";
    ctx.lineWidth = 1;
    const wakeMotion = state.motionReduced ? 0 : state.elapsed * 4;
    for (let lane = -1; lane <= 1; lane++) {
      ctx.beginPath();
      ctx.moveTo(-13, lane * 4);
      ctx.lineTo(-length, lane * 8 + Math.sin(wakeMotion + lane) * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function getFrictionZone(x, y) {
    let nearestZone = null;
    let nearestDistance = Infinity;
    const zones = state.level === 4 ? finalFrictionZones : frictionZones;
    const cosine = Math.cos(.18), sine = Math.sin(.18);
    for (const zone of zones) {
      const dx = x / state.width - zone.x, dy = y / state.height - zone.y;
      const offsetX = (dx * cosine - dy * sine) / zone.radiusX;
      const offsetY = (dx * sine + dy * cosine) / zone.radiusY;
      const distance = offsetX * offsetX + offsetY * offsetY;
      if (distance <= 1 && distance < nearestDistance) {
        nearestZone = zone;
        nearestDistance = distance;
      }
    }
    return nearestZone || { type: "open", label: "OPEN WATER" };
  }

  function getFrictionModeStrength(mode, now) {
    const transition = state.frictionTransition;
    if (!transition || now >= transition.startedAt + transition.duration) return state.frictionMode === mode ? 1 : 0;
    const progress = Math.max(0, (now - transition.startedAt) / transition.duration);
    const from = transition.from === mode ? 1 : 0;
    const to = transition.to === mode ? 1 : 0;
    const eased = progress * progress * (3 - 2 * progress);
    return from + (to - from) * eased;
  }

  function getSlidingObjects(now) {
    const motion = state.motionReduced ? 0 : state.elapsed;
    return slidingObjects.map(object => ({
      ...object,
      x: object.x + Math.sin(motion * object.rate + object.phase) * object.travelX
        + object.clearOffsetX * getFrictionModeStrength(object.clearMode, now),
      y: object.y + Math.cos(motion * object.rate + object.phase) * object.travelY
    }));
  }

  function recordFrictionCheckpoint(pinIndex, now) {
    const checkpointNumber = pinIndex / 2;
    const pin = frictionPins[pinIndex - 1];
    state.frictionCheckpoint = {
      x: pin.x * state.width,
      y: pin.y * state.height,
      angle: state.boat.angle,
      mode: state.frictionMode,
      pinIndex,
      label: `CHECKPOINT 0${checkpointNumber}`
    };
    state.rhythm.score += 100;
    state.frictionFeedback = `${state.frictionCheckpoint.label} SECURED · +100`;
    state.frictionFeedbackUntil = now + 2200;
  }

  function recoverAtFrictionCheckpoint(now) {
    const checkpoint = state.frictionCheckpoint;
    if (!checkpoint) {
      endGame(false);
      return;
    }
    state.timer = Math.max(0, state.timer - 8);
    state.rhythm.score = Math.max(0, state.rhythm.score - 100);
    state.energy = Math.max(35, state.energy - 18);
    state.boat.x = checkpoint.x;
    state.boat.y = checkpoint.y;
    state.boat.angle = checkpoint.angle;
    state.boat.speed = 0;
    state.boat.vx = 0;
    state.boat.vy = 0;
    state.frictionMode = checkpoint.mode;
    state.frictionPinIndex = checkpoint.pinIndex;
    state.frictionTransition = null;
    state.frictionSwitchCooldownUntil = 0;
    state.cooldownUntil = 0;
    state.fieldDisruptedUntil = 0;
    state.frictionFeedback = `${checkpoint.label} RETURN · -8s · -100`;
    state.frictionFeedbackUntil = now + 2200;
    state.pulseStartedAt = now;
    state.pulseGrade = "MISS";
    if (state.timer <= 0) {
      endGame(false);
      return;
    }
    updateHud();
    updateRigHud(now);
    playSignal([330, 550]);
  }

  function handleCollisionFailure(now) {
    if (state.level === 2) {
      recoverAtFrictionCheckpoint(now);
      return;
    }
    endGame(false);
  }

  function switchFrictionMode() {
    if (state.scene !== "playing" || (state.level !== 2 && state.level !== 3 && state.level !== 4)) return;
    const now = performance.now();
    if (now < state.frictionSwitchCooldownUntil) {
      state.frictionFeedback = `COUPLER RECHARGING · ${((state.frictionSwitchCooldownUntil - now) / 1000).toFixed(1)}s`;
      state.frictionFeedbackUntil = now + 900;
      updateHud();
      return;
    }
    const from = state.frictionMode;
    const to = from === "high" ? "zero" : "high";
    state.frictionMode = to;
    state.frictionTransition = {
      from,
      to,
      startedAt: now,
      duration: state.motionReduced ? 120 : 700
    };
    state.frictionSwitchCooldownUntil = now + 2800;
    state.frictionFeedback = `FIELD FLIPPED · ${to.toUpperCase()} FRICTION`;
    state.frictionFeedbackUntil = now + 1200;
    updateHud();
    playSignal(to === "zero" ? [550, 880] : [880, 550]);
  }

  function getFrictionBlend(now) {
    const transition = state.frictionTransition;
    const target = state.frictionMode === "zero" ? 1 : 0;
    if (!transition || now >= transition.startedAt + transition.duration) return target;
    const progress = Math.max(0, (now - transition.startedAt) / transition.duration);
    const from = transition.from === "zero" ? 1 : 0;
    const to = transition.to === "zero" ? 1 : 0;
    const eased = progress * progress * (3 - 2 * progress);
    return from + (to - from) * eased;
  }

  function getFrictionHint(now) {
    if (now < state.frictionFeedbackUntil) return state.frictionFeedback;
    const pinCount = String(frictionPins.length).padStart(2, "0");
    if (state.frictionPinIndex < frictionPins.length) {
      const station = frictionPins[state.frictionPinIndex];
      const distance = Math.hypot(station.x * state.width - state.boat.x, station.y * state.height - state.boat.y);
      if (distance <= getFrictionPinRange()) {
        if (!isFrictionModeReady(station.mode, now)) return `PIN LOCKED · F FOR ${station.mode.toUpperCase()}`;
        return `PIN 0${state.frictionPinIndex + 1}/${pinCount} · ALIGN ${String(station.bearing).padStart(3, "0")}°`;
      }
      return `NEXT PIN 0${state.frictionPinIndex + 1}/${pinCount} · ${station.mode.toUpperCase()} · ${String(station.bearing).padStart(3, "0")}°`;
    }
    const nextGate = frictionGates.find(gate => state.boat.y > gate.y * state.height);
    if (nextGate) {
      return isFrictionModeReady(nextGate.mode, now)
        ? `GATE ${frictionGates.indexOf(nextGate) + 1}/${pinCount} · FOLLOW OPENING`
        : `F FOR ${nextGate.mode.toUpperCase()} GATE`;
    }
    return `ALL ${pinCount} PINS SET · HARBOR AHEAD`;
  }

  function isAtFinalSequenceRing() {
    const distance = Math.hypot(
      state.boat.x - state.width * .5,
      state.boat.y - state.height * .5
    );
    const scale = Math.min(state.width, state.height);
    return distance >= scale * .09 && distance <= scale * .24;
  }

  function updateFinalChallengeHud(now) {
    const storm = state.storm;
    const panel = document.getElementById("final-stage-panel");
    const label = document.getElementById("final-stage-label");
    const countdown = document.getElementById("final-stage-countdown");
    const detail = document.getElementById("final-stage-detail");
    const meter = document.getElementById("final-stage-progress");
    const elapsed = Math.max(0, storm.elapsed - storm.finalStageStartedAt);
    const remaining = Math.max(0, storm.finalStageDuration - elapsed);
    const remainingText = `00:${String(Math.ceil(remaining)).padStart(2, "0")}`;
    const shiftIn = Math.max(0, 6 - elapsed % 6);
    const frictionWarning = storm.finalStage === 1 &&
      storm.finalFrictionIndex < finalFrictionSequence.length - 1 && shiftIn <= 4;
    let progress = 0;
    panel.hidden = state.level !== 4;
    panel.classList.toggle("is-warning", frictionWarning ||
      (storm.finalStage > 0 && storm.finalStage < 3 && remaining <= 5));

    if (storm.finalStage === 0) {
      label.textContent = "STAGE 1/3 · OUTER";
      countdown.textContent = `${storm.finalPinIndex}/08`;
      detail.textContent = storm.finalPinIndex < finalStations.length
        ? `NEXT · ${finalStations[storm.finalPinIndex].label} · ${finalStations[storm.finalPinIndex].mode.toUpperCase()} FRICTION`
        : "OUTER ARRAY COMPLETE";
      progress = storm.finalPinIndex / finalStations.length;
    } else if (storm.finalStage === 1) {
      label.textContent = "STAGE 2/3 · SURVIVE";
      countdown.textContent = remainingText;
      const nextMode = finalFrictionSequence[storm.finalFrictionIndex + 1];
      detail.textContent = !isFrictionModeReady(storm.finalFrictionMode, now)
        ? state.frictionMode === storm.finalFrictionMode
          ? `${storm.finalFrictionMode.toUpperCase()} FIELD SETTLING`
          : `SWITCH TO ${storm.finalFrictionMode.toUpperCase()} · F · ${Math.ceil(Math.max(0, storm.finalFrictionGraceUntil - storm.elapsed))}s GRACE`
        : nextMode
          ? `${storm.finalFrictionMode.toUpperCase()} FIELD · NEXT ${nextMode.toUpperCase()} IN ${Math.ceil(shiftIn)}s`
          : `${storm.finalFrictionMode.toUpperCase()} FIELD · HOLD THROUGH THE SHIFT`;
      progress = elapsed / storm.finalStageDuration;
    } else if (storm.finalStage === 2) {
      label.textContent = "STAGE 3/3 · CORE";
      countdown.textContent = remainingText;
      const bearing = finalSequenceBearings[storm.finalSequenceIndex];
      detail.textContent = isAtFinalSequenceRing()
        ? `PULSE ${storm.finalSequenceIndex + 1}/03 · TARGET ${String(bearing).padStart(3, "0")}°`
        : `APPROACH ENGINE RING · PULSE ${storm.finalSequenceIndex + 1}/03`;
      progress = storm.finalSequenceIndex / finalSequenceBearings.length;
    } else {
      label.textContent = "LOCKDOWN CLEARED";
      countdown.textContent = "03/03";
      detail.textContent = "MERIDIAN ENGINE SILENCED";
      progress = 1;
    }

    meter.style.width = `${Math.max(0, Math.min(1, progress)) * 100}%`;
  }

  function updateStormHud(now) {
    if (!isStormChart()) {
      document.getElementById("storm-panel").hidden = true;
      document.getElementById("storm-warning").hidden = true;
      return;
    }
    const storm = state.storm;
    const declination = getStormDeclination();
    const safeZone = getStormSafeZone(state.boat.x, state.boat.y);
    const remaining = Math.max(0, storm.nextShift - storm.elapsed);
    const inTransition = storm.transitionDuration > 0 && storm.elapsed - storm.transitionElapsed < storm.transitionDuration;
    document.getElementById("storm-panel").hidden = false;
    document.querySelector(".storm-heading small").textContent = state.level === 4 ? "MERIDIAN CORE" : "DECLINATION STORM";
    document.getElementById("storm-status").textContent = storm.warning
      ? "WARNING"
      : inTransition ? "FIELD SHIFTING"
        : areStormHazardsActive() ? "HAZARDS ACTIVE" : "FIELD ACTIVE";
    document.getElementById("storm-status").style.color = storm.warning ? "#e29a82" : inTransition ? "#d3b77b" : "#a4c7a6";
    document.getElementById("storm-declination").textContent =
      `${declination > 0 ? "+" : ""}${Math.round(declination)}°`;
    document.getElementById("storm-wind").textContent = safeZone
      ? "SHELTERED"
      : `${storm.windStrength} KT`;
    document.getElementById("storm-intensity").textContent = getStormIntensity();
    document.getElementById("storm-safe-status").textContent = safeZone
      ? `SAFE · ${safeZone.label}`
      : "OUTSIDE SAFE ZONE";
    document.querySelector(".storm-safe").classList.toggle("is-safe", Boolean(safeZone));
    document.getElementById("storm-next-shift").textContent =
      storm.warning ? "SHIFT NOW" : `SHIFT ${remaining.toFixed(0)}s`;
    const checkpointIndicator = document.getElementById("checkpoint-indicator");
    checkpointIndicator.hidden = false;
    const checkpointIndex = state.level === 4 ? storm.finalCheckpointIndex : storm.checkpointIndex;
    checkpointIndicator.textContent = checkpointIndex
      ? `CHECKPOINT · ${checkpointIndex >= 6 ? "02" : "01"}/02`
      : "CHECKPOINT · NONE";
    const warning = document.getElementById("storm-warning");
    warning.hidden = !storm.warning;

    if (state.level === 4) {
      updateFinalChallengeHud(now);
      const finalPin = finalStations[storm.finalPinIndex];
      if (storm.finalStage === 1) {
        const remainingTime = Math.max(0, storm.finalStageDuration -
          (storm.elapsed - storm.finalStageStartedAt));
        document.getElementById("course-hint").textContent =
          `SURVIVE ${Math.ceil(remainingTime)}s · SET ${storm.finalFrictionMode.toUpperCase()} FRICTION`;
      } else if (storm.finalStage === 2) {
        const bearing = finalSequenceBearings[storm.finalSequenceIndex];
        document.getElementById("course-hint").textContent = isAtFinalSequenceRing()
          ? `SOLENOID ${storm.finalSequenceIndex + 1}/03 · TARGET ${String(bearing).padStart(3, "0")}° · FIRE ON BEAT`
          : "APPROACH THE MERIDIAN ENGINE RING";
      } else if (storm.finalStage === 3) {
        document.getElementById("course-hint").textContent = "THREE-STAGE LOCKDOWN COMPLETE · THE ENGINE IS SILENT";
      } else if (now < storm.feedbackUntil) {
        document.getElementById("course-hint").textContent = storm.feedback;
      } else if (!finalPin) {
        document.getElementById("course-hint").textContent = "OUTER ARRAY COMPLETE · PREPARE FOR THE STORM";
      } else if (!isFinalPinAccessible()) {
        document.getElementById("course-hint").textContent = `PIN 0${storm.finalPinIndex + 1} HELD · WAIT FOR A CALM WINDOW`;
      } else if (getRapidWindowRemaining(now) > 0) {
        document.getElementById("course-hint").textContent =
          `PIN 0${storm.finalPinIndex + 1} WINDOW · ${Math.ceil(getRapidWindowRemaining(now) / 1000)}s · ${finalPin.mode.toUpperCase()} · ${finalPin.bearing}°`;
      } else {
        document.getElementById("course-hint").textContent =
          `PIN 0${storm.finalPinIndex + 1} · ${finalPin.mode.toUpperCase()} · ${String(finalPin.bearing).padStart(3, "0")}° · FIND THE MARKER`;
      }
      return;
    }

    const pin = stormStations[storm.stationIndex];
    if (now < storm.feedbackUntil) {
      document.getElementById("course-hint").textContent = storm.feedback;
    } else if (!pin) {
      document.getElementById("course-hint").textContent = "ALL STORM PINS SET · REACH HARBOR";
    } else {
      const dx = pin.x * state.width - state.boat.x;
      const dy = pin.y * state.height - state.boat.y;
      const distance = Math.hypot(dx, dy);
      if (!isStormPinAccessible()) {
        document.getElementById("course-hint").textContent =
          "PIN LOCK HELD · WAIT FOR STORM HAZARD CYCLE";
      } else if (distance <= Math.max(38, Math.min(48, Math.min(state.width, state.height) * .09))) {
        document.getElementById("course-hint").textContent =
          `STORM PIN 0${storm.stationIndex + 1} · COMPENSATE ${String(pin.bearing).padStart(3, "0")}°`;
      } else {
        document.getElementById("course-hint").textContent =
          `STORM PIN 0${storm.stationIndex + 1} · SEEK MARKER · ${Math.round(distance / 8)} NM`;
      }
    }
  }

  function updateFrictionHud(now) {
    const indicator = document.getElementById("physics-indicator");
    const button = document.getElementById("friction-toggle");
    const checkpointIndicator = document.getElementById("checkpoint-indicator");
    if (state.level !== 2 && state.level !== 3 && state.level !== 4) {
      indicator.hidden = true;
      button.hidden = true;
      checkpointIndicator.hidden = true;
      return;
    }
    const mode = state.frictionMode;
    const zone = getFrictionZone(state.boat.x, state.boat.y);
    const inTransition = state.frictionTransition && now < state.frictionTransition.startedAt + state.frictionTransition.duration;
    const cooldown = Math.max(0, state.frictionSwitchCooldownUntil - now);
    const modeLabel = mode === "high" ? "HIGH MODE" : "ZERO MODE";
    indicator.hidden = false;
    indicator.classList.toggle("is-high", mode === "high");
    indicator.classList.toggle("is-zero", mode === "zero");
    indicator.classList.remove("is-open");
    indicator.textContent = `${modeLabel} · ${zone.type === "open" ? zone.label : `${zone.type.toUpperCase()} PATCH`}`;
    button.hidden = false;
    checkpointIndicator.hidden = false;
    const checkpointNumber = state.frictionCheckpoint ? state.frictionCheckpoint.pinIndex / 2 : 0;
    checkpointIndicator.textContent = checkpointNumber
      ? `CHECKPOINT · ${String(checkpointNumber).padStart(2, "0")}/02`
      : "CHECKPOINT · START";
    button.disabled = state.scene !== "playing" || cooldown > 0 || inTransition;
    button.classList.toggle("is-high", mode === "high");
    button.classList.toggle("is-zero", mode === "zero");
    button.classList.toggle("is-switching", Boolean(inTransition && !state.motionReduced));
    button.textContent = inTransition
      ? `FIELD SETTLING · ${((state.frictionTransition.startedAt + state.frictionTransition.duration - now) / 1000).toFixed(1)}s`
      : cooldown > 0
        ? `${modeLabel} · COOLDOWN ${(cooldown / 1000).toFixed(1)}s`
        : `SWITCH TO ${mode === "high" ? "ZERO" : "HIGH"} · F`;
    button.setAttribute("aria-label", inTransition
      ? "Friction field is transitioning"
      : cooldown > 0 ? `Friction switch cooling down for ${(cooldown / 1000).toFixed(1)} seconds`
        : `Switch to ${mode === "high" ? "zero" : "high"} friction`);
    if (state.level === 2) document.getElementById("course-hint").textContent = getFrictionHint(now);
  }

  function drawSlidingObjects() {
    const now = performance.now();
    getSlidingObjects(now).forEach(object => {
      const x = object.x * state.width, y = object.y * state.height;
      const cleared = getFrictionModeStrength(object.clearMode, now) > .95;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(state.motionReduced ? 0 : Math.sin(state.elapsed * object.rate + object.phase) * .08);
      ctx.fillStyle = cleared ? "rgba(164, 199, 166, .62)" : "rgba(72, 91, 88, .92)";
      ctx.strokeStyle = cleared ? "rgba(164, 199, 166, .9)" : "rgba(211, 183, 123, .75)";
      ctx.lineWidth = 1;
      ctx.fillRect(-object.radius * 1.4, -object.radius * .72, object.radius * 2.8, object.radius * 1.44);
      ctx.strokeRect(-object.radius * 1.4, -object.radius * .72, object.radius * 2.8, object.radius * 1.44);
      ctx.strokeStyle = "rgba(7, 28, 39, .75)";
      ctx.beginPath(); ctx.moveTo(-object.radius, 0); ctx.lineTo(object.radius, 0); ctx.stroke();
      ctx.fillStyle = cleared ? "#d4e5cf" : "#e0b576";
      ctx.font = "6px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${object.clearMode.toUpperCase()} SLIDE`, 0, object.radius + 9);
      ctx.restore();
    });
  }

  function drawFrictionRoute() {
    const now = performance.now();
    frictionGates.forEach((gate, index) => {
      const y = gate.y * state.height;
      const x1 = gate.start * state.width, x2 = gate.end * state.width;
      const openingStart = gate.opening[0] * state.width, openingEnd = gate.opening[1] * state.width;
      const unlocked = state.frictionPinIndex > index;
      const open = unlocked && isFrictionModeReady(gate.mode, now);
      ctx.save();
      ctx.strokeStyle = open ? "rgba(151, 210, 176, .72)" : "rgba(225, 163, 106, .68)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(openingStart, y); ctx.moveTo(openingEnd, y); ctx.lineTo(x2, y); ctx.stroke();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = open ? "rgba(151, 210, 176, .6)" : "rgba(225, 163, 106, .56)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(openingStart, y); ctx.lineTo(openingEnd, y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = open ? "#a4c7a6" : "#e0b576";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${open ? "OPEN" : "LOCKED"} · ${gate.mode.toUpperCase()} GATE`, (openingStart + openingEnd) / 2, y - 6);
      ctx.restore();
    });

    frictionPins.forEach((station, index) => {
      const x = station.x * state.width, y = station.y * state.height;
      const activated = index < state.frictionPinIndex;
      const active = index === state.frictionPinIndex && isFrictionModeReady(station.mode, now);
      const color = activated ? "#a4c7a6" : active ? "#d3b77b" : "#8a9b91";
      const pulse = state.motionReduced ? 0 : Math.sin(state.elapsed * 3) * 2;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = activated ? "rgba(164, 199, 166, .2)" : "rgba(4, 20, 28, .86)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, (active ? 14 : 11) + pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 7, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = station.x > .55 ? "right" : "left";
      const labelX = station.x > .55 ? x - 16 : x + 16;
      ctx.fillText(`${activated ? "PIN SET" : `PIN 0${index + 1}`} · ${station.mode.toUpperCase()}`, labelX, y - 8);
      ctx.fillText(`${station.bearing.toString().padStart(3, "0")}°`, labelX, y + 3);
      ctx.restore();
    });
  }

  function isFrictionModeReady(mode, now) {
    return state.frictionMode === mode && (!state.frictionTransition || now >= state.frictionTransition.startedAt + state.frictionTransition.duration);
  }

  function getFrictionPinRange() {
    return Math.max(34, Math.min(48, Math.min(state.width, state.height) * .09));
  }

  function getSlidingObjectCollision(x, y, now) {
    return getSlidingObjects(now).find(object =>
      Math.hypot(x - object.x * state.width, y - object.y * state.height) < object.radius + 10
    ) || null;
  }

  function getFrictionGateCollision(oldX, oldY, newX, newY, now) {
    if (oldY === newY) return null;
    for (let index = 0; index < frictionGates.length; index++) {
      const gate = frictionGates[index];
      const gateY = gate.y * state.height;
      if ((oldY - gateY) * (newY - gateY) > 0) continue;
      const progress = (gateY - oldY) / (newY - oldY);
      if (progress < 0 || progress > 1) continue;
      const crossingX = oldX + (newX - oldX) * progress;
      if (crossingX < gate.start * state.width || crossingX > gate.end * state.width) continue;
      const inOpening = crossingX >= gate.opening[0] * state.width && crossingX <= gate.opening[1] * state.width;
      const pinArmed = state.frictionPinIndex > index;
      if (inOpening && pinArmed && isFrictionModeReady(gate.mode, now)) continue;
      return { gate, index, inOpening, pinArmed };
    }
    return null;
  }

  function getStormDeclination() {
    const storm = state.storm;
    if (!storm.active || storm.transitionDuration <= 0) return storm.declination;
    const progress = Math.max(0, Math.min(1, (storm.elapsed - storm.transitionElapsed) / storm.transitionDuration));
    if (progress >= 1) {
      storm.declination = storm.targetDeclination;
      storm.transitionDuration = 0;
      return storm.declination;
    }
    const eased = progress * progress * (3 - 2 * progress);
    return storm.fromDeclination + (storm.targetDeclination - storm.fromDeclination) * eased;
  }

  function isStormChart() {
    return state.level === 3 || state.level === 4;
  }

  function isFinalPinAccessible() {
    return !areStormHazardsActive() &&
      !(state.storm.warning ||
        (state.storm.transitionDuration > 0 &&
          state.storm.elapsed - state.storm.transitionElapsed < state.storm.transitionDuration));
  }

  function getStormSafeZone(x, y) {
    if (!isStormChart()) return null;
    const normalizedX = x / state.width, normalizedY = y / state.height;
    const zones = state.level === 4 ? finalSafeZones : stormSafeZones;
    return zones.find(zone => {
      const dx = (normalizedX - zone.x) / zone.radiusX;
      const dy = (normalizedY - zone.y) / zone.radiusY;
      return dx * dx + dy * dy <= 1;
    }) || null;
  }

  function getStormInterferenceZone(x, y) {
    if (!isStormChart()) return null;
    const normalizedX = x / state.width, normalizedY = y / state.height;
    const zones = state.level === 4 ? finalInterferenceZones : stormInterferenceZones;
    return zones.find(zone => {
      const dx = (normalizedX - zone.x) / zone.radiusX;
      const dy = (normalizedY - zone.y) / zone.radiusY;
      return dx * dx + dy * dy <= 1;
    }) || null;
  }

  function getStormHazardPhase() {
    const cycle = state.level === 4 ? 24 : 16;
    return ((state.storm.elapsed % cycle) + cycle) % cycle;
  }

  function getStormIntensity() {
    if (!isStormChart()) return "CALM";
    if (state.level === 4) {
      if (state.storm.elapsed < 35) return "MODERATE";
      if (state.storm.elapsed < 90) return "SEVERE";
      return "EXTREME";
    }
    if (state.storm.elapsed < 30) return "MODERATE";
    if (state.storm.elapsed < 65) return "SEVERE";
    return "EXTREME";
  }

  function updateFinalRhythm(now) {
    if (state.level !== 4) return;
    const rhythm = state.rhythm;
    const storm = state.storm;
    const band = getStormIntensity();
    if (band === storm.finalRhythmBand) return;

    const settings = band === "EXTREME"
      ? { beatInterval: 3000, perfectWindow: 65, goodWindow: 210 }
      : { beatInterval: 3200, perfectWindow: 75, goodWindow: 235 };
    const previousInterval = rhythm.beatInterval;
    if (rhythm.startedAt && previousInterval > 0) {
      const elapsed = Math.max(0, now - rhythm.startedAt);
      const cycle = Math.floor(elapsed / previousInterval);
      const phase = elapsed % previousInterval;
      const adjustedElapsed = cycle * settings.beatInterval +
        phase / previousInterval * settings.beatInterval;
      rhythm.startedAt = now - adjustedElapsed;
    }

    rhythm.beatInterval = settings.beatInterval;
    rhythm.perfectWindow = settings.perfectWindow;
    rhythm.goodWindow = settings.goodWindow;
    storm.finalRhythmBand = band;
    storm.feedback = `${band} STORM · RHYTHM ACCELERATED`;
    storm.feedbackUntil = now + 2400;
    playSignal(band === "EXTREME" ? [280, 210, 165] : [280, 210]);
  }

  function startFinalStage(stage, now) {
    const storm = state.storm;
    storm.finalStage = stage;
    storm.finalStageStartedAt = storm.elapsed;
    storm.finalStageDuration = stage === 1 ? 24 : stage === 2 ? 40 : 0;
    storm.finalFrictionIndex = -1;
    storm.finalSequenceIndex = 0;
    if (stage === 1) {
      state.frictionSwitchCooldownUntil = now;
      storm.finalFrictionMode = finalFrictionSequence[0];
      storm.finalFrictionGraceUntil = storm.elapsed + 3.6;
    } else if (stage === 2) {
      state.energy = Math.min(100, state.energy + 25);
      storm.finalEnergySurgeUntil = now + 1800;
      storm.finalCheckpoint = {
        x: state.boat.x,
        y: state.boat.y,
        angle: state.boat.angle,
        mode: state.frictionMode
      };
      state.rhythm.score += 250;
      storm.feedback = "STAGE 03 · CORE CHARGED · THREE-PULSE SEQUENCE";
    } else {
      storm.feedback = "STAGE 02 · SURVIVE THE STORM · FRICTION SHIFTS INBOUND";
    }
    storm.feedbackUntil = now + 3200;
    playSignal(stage === 2 ? [330, 550, 880, 1320] : [330, 440, 660]);
  }

  function updateFinalChallenge(now, dt) {
    const storm = state.storm;
    if (state.level !== 4) return;
    if (storm.finalStage === 1) {
      const elapsed = storm.elapsed - storm.finalStageStartedAt;
      const frictionIndex = Math.min(
        finalFrictionSequence.length - 1,
        Math.floor(elapsed / 6)
      );
      if (frictionIndex !== storm.finalFrictionIndex) {
        storm.finalFrictionIndex = frictionIndex;
        storm.finalFrictionMode = finalFrictionSequence[frictionIndex];
        storm.finalFrictionGraceUntil = storm.elapsed + 3.6;
        storm.feedback = `SURVIVAL SHIFT · SET ${storm.finalFrictionMode.toUpperCase()} FRICTION`;
        storm.feedbackUntil = now + 2200;
        playSignal(storm.finalFrictionMode === "zero" ? [550, 880] : [880, 550]);
      }

      if (state.frictionMode !== storm.finalFrictionMode &&
          storm.elapsed >= storm.finalFrictionGraceUntil) {
        state.energy = Math.max(0, state.energy - dt * 26);
        storm.finalEnergyHitUntil = now + 240;
      }
      if (elapsed >= storm.finalStageDuration) startFinalStage(2, now);
    } else if (storm.finalStage === 2 &&
        storm.elapsed - storm.finalStageStartedAt >= storm.finalStageDuration) {
      storm.feedback = "CORE SEQUENCE EXPIRED · LOCKDOWN FAILED";
      storm.feedbackUntil = now + 2400;
      endGame(false);
    }
  }

  function isStormHazardWarning() {
    const phase = getStormHazardPhase();
    if (state.level === 4) return phase >= 3 && phase < 6;
    return phase >= 2 && phase < 4;
  }

  function areStormHazardsActive() {
    const phase = getStormHazardPhase();
    const intensity = getStormIntensity();
    if (state.level === 4) {
      const activeEnd = intensity === "EXTREME" ? 18 : intensity === "SEVERE" ? 17 : 16;
      return phase >= 6 && phase < activeEnd;
    }
    const activeEnd = intensity === "EXTREME" ? 14 : intensity === "SEVERE" ? 13 : 11;
    return phase >= 4 && phase < activeEnd;
  }

  function isStormPinAccessible() {
    return isFinalPinAccessible() &&
      !(state.storm.transitionDuration > 0 &&
        state.storm.elapsed - state.storm.transitionElapsed < state.storm.transitionDuration);
  }

  function getMovingStormObstacles() {
    if (!areStormHazardsActive()) return [];
    return stormObstacles.map(obstacle => ({
      ...obstacle,
      x: (obstacle.x + Math.sin(state.storm.elapsed * obstacle.rate + obstacle.phase) * obstacle.axisX) * state.width,
      y: (obstacle.y + Math.cos(state.storm.elapsed * obstacle.rate + obstacle.phase) * obstacle.axisY) * state.height
    }));
  }

  function getMovingStormBarriers() {
    if (!areStormHazardsActive()) return [];
    return stormBarriers.map((barrier, index) => ({
      ...barrier,
      y: (barrier.y + Math.sin(state.storm.elapsed * barrier.rate + barrier.phase) * barrier.travel) * state.height,
      index
    }));
  }

  function getStormEffectiveBearing() {
    const interference = getStormInterferenceZone(state.boat.x, state.boat.y);
    const wobble = interference
      ? Math.sin(state.storm.elapsed * 3.1) * interference.strength
      : 0;
    return (state.bearing + getStormDeclination() + wobble + 360) % 360;
  }

  function updateStorm(now, dt) {
    if (!state.storm.active || !isStormChart()) return;
    const storm = state.storm;
    storm.elapsed += dt;
    updateFinalRhythm(now);
    updateFinalChallenge(now, dt);
    if (!storm.warning && storm.elapsed >= storm.nextShift - 3) {
      storm.warning = true;
      storm.feedback = "STORM WARNING · DECLINATION SHIFT INBOUND";
      storm.feedbackUntil = now + 3000;
      playSignal([220, 280]);
    }
    if (storm.elapsed >= storm.nextShift) {
      storm.fromDeclination = getStormDeclination();
      const choices = state.level === 4
        ? [-64, -52, -40, -28, 28, 40, 52, 64]
        : [-48, -36, -24, 24, 36, 48];
      let target = choices[Math.floor(Math.random() * choices.length)];
      if (Math.abs(target - storm.fromDeclination) < 18) target = target > 0 ? target + 12 : target - 12;
      storm.targetDeclination = Math.max(-52, Math.min(52, target));
      storm.transitionElapsed = storm.elapsed;
      storm.transitionDuration = state.motionReduced ? 1.2 : state.level === 4 ? 2.8 : 3.8;
      storm.declination = storm.fromDeclination;
      storm.warning = false;
      storm.windAngle = (storm.windAngle + (Math.random() * 2 - 1) * 1.4 + Math.PI * 2) % (Math.PI * 2);
      const intensity = getStormIntensity();
      const baseWind = intensity === "EXTREME" ? (state.level === 4 ? 42 : 34)
        : intensity === "SEVERE" ? (state.level === 4 ? 32 : 27) : 20;
      storm.windStrength = state.difficulty === "calm"
        ? baseWind * .7
        : state.difficulty === "rough" ? baseWind * 1.25 : baseWind;
      storm.nextShift = storm.elapsed + (state.level === 4
        ? 9 + Math.random() * 7
        : 12);
      storm.feedback = `DECLINATION SHIFT · ${storm.targetDeclination > 0 ? "+" : ""}${storm.targetDeclination}°`;
      storm.feedbackUntil = now + 2200;
      playSignal([330, 165, 220]);
    }
    if (storm.elapsed >= storm.nextLightning) {
      if (!state.motionReduced) {
        storm.lightningX = .12 + Math.random() * .76;
        storm.lightningUntil = now + 160;
        playSignal([90, 70]);
      }
      storm.nextLightning = storm.elapsed + 3.2 + Math.random() * 5.8;
    }
  }

  function drawStormSafeZones() {
    const w = state.width, h = state.height;
    stormSafeZones.forEach((zone, index) => {
      const x = zone.x * w, y = zone.y * h;
      ctx.save();
      ctx.fillStyle = "rgba(164, 199, 166, .075)";
      ctx.strokeStyle = "rgba(164, 199, 166, .62)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 7]);
      ctx.beginPath(); ctx.ellipse(x, y, zone.radiusX * w, zone.radiusY * h, -.12, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(194, 220, 194, .78)";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`SAFE · ${zone.label}`, x, y - zone.radiusY * h - 7);
      ctx.restore();
    });
  }

  function drawStormStations() {
    const now = performance.now();
    stormStations.forEach((station, index) => {
      const x = station.x * state.width, y = station.y * state.height;
      const locked = index < state.storm.stationIndex;
      const active = index === state.storm.stationIndex;
      const pulse = state.motionReduced ? 0 : Math.sin(state.elapsed * 4 + index) * 2;
      ctx.save();
      ctx.globalAlpha = locked ? .9 : active ? 1 : .38;
      ctx.strokeStyle = locked ? "#a4c7a6" : active ? "#d3b77b" : "#8a9b91";
      ctx.fillStyle = locked ? "rgba(164, 199, 166, .18)" : "rgba(5, 23, 31, .88)";
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath(); ctx.arc(x, y, (active ? 16 : 12) + pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x, y - 7); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 7); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = locked ? "#a4c7a6" : active ? "#d3b77b" : "#8a9b91";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${locked ? "PIN SET" : `PIN 0${index + 1}`} · ${station.bearing.toString().padStart(3, "0")}°`, x, y + 29);
      ctx.restore();
    });
  }

  function drawStormHazards() {
    const w = state.width, h = state.height;
    const warning = isStormHazardWarning();
    const active = areStormHazardsActive();

    ctx.save();
    stormInterferenceZones.forEach(zone => {
      const x = zone.x * w, y = zone.y * h;
      ctx.fillStyle = "rgba(191, 129, 166, .055)";
      ctx.strokeStyle = "rgba(218, 156, 191, .48)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 7]);
      ctx.beginPath(); ctx.ellipse(x, y, zone.radiusX * w, zone.radiusY * h, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(222, 178, 205, .76)";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(zone.label, x, y - zone.radiusY * h - 7);
    });
    ctx.restore();

    if (warning) {
      ctx.save();
      ctx.fillStyle = "rgba(213, 129, 96, .08)";
      ctx.strokeStyle = "rgba(213, 129, 96, .8)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.fillRect(w * .13, h * .17, w * .74, h * .68);
      ctx.strokeRect(w * .13, h * .17, w * .74, h * .68);
      ctx.setLineDash([]);
      ctx.fillStyle = "#e29a82";
      ctx.font = "9px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("HAZARDS INBOUND · CLEAR THE CHANNEL", w * .5, h * .14);
      ctx.restore();
    }

    if (active) {
      getMovingStormBarriers().forEach(barrier => {
        ctx.save();
        ctx.strokeStyle = "rgba(213, 129, 96, .88)";
        ctx.fillStyle = "rgba(213, 129, 96, .42)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        [[barrier.start, barrier.gap[0]], [barrier.gap[1], barrier.end]].forEach(([from, to]) => {
          ctx.beginPath(); ctx.moveTo(from * w, barrier.y); ctx.lineTo(to * w, barrier.y); ctx.stroke();
          for (let x = from * w + 8; x < to * w; x += 16) {
            ctx.beginPath(); ctx.moveTo(x, barrier.y - 7); ctx.lineTo(x + 5, barrier.y); ctx.lineTo(x, barrier.y + 7); ctx.closePath(); ctx.fill();
          }
        });
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(240, 184, 132, .86)";
        ctx.font = "7px 'DM Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("MOVING BARRIER · GAP", (barrier.gap[0] + barrier.gap[1]) * w / 2, barrier.y - 9);
        ctx.restore();
      });

      getMovingStormObstacles().forEach((obstacle, index) => {
        ctx.save();
        ctx.translate(obstacle.x, obstacle.y);
        ctx.rotate(state.motionReduced ? 0 : state.storm.elapsed * obstacle.rate + index);
        ctx.fillStyle = "rgba(45, 62, 61, .95)";
        ctx.strokeStyle = "rgba(220, 173, 123, .82)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let point = 0; point < 8; point++) {
          const angle = point * Math.PI / 4;
          const radius = obstacle.radius * (point % 2 ? .72 : 1);
          const px = Math.cos(angle) * radius, py = Math.sin(angle) * radius * .7;
          if (point === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
    }

    if (!isStormPinAccessible()) {
      const pin = stormStations[state.storm.stationIndex];
      if (pin) {
        ctx.save();
        ctx.fillStyle = "rgba(213, 129, 96, .12)";
        ctx.strokeStyle = "rgba(213, 129, 96, .78)";
        ctx.setLineDash([3, 6]);
        ctx.beginPath(); ctx.arc(pin.x * w, pin.y * h, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#e29a82";
        ctx.font = "7px 'DM Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("PIN TEMPORARILY INACCESSIBLE", pin.x * w, pin.y * h - 34);
        ctx.restore();
      }
    }
  }

  function drawStormWeather() {
    const w = state.width, h = state.height;
    const elapsed = state.motionReduced ? 0 : state.storm.elapsed;
    ctx.save();
    ctx.fillStyle = "rgba(3, 16, 24, .26)";
    for (let cloud = 0; cloud < 7; cloud++) {
      const x = ((cloud * .19 + elapsed * .012) % 1.22 - .11) * w;
      const y = h * (.08 + (cloud % 3) * .17);
      ctx.beginPath();
      ctx.ellipse(x, y, w * (.12 + cloud % 2 * .025), h * .07, -.08, 0, Math.PI * 2);
      ctx.ellipse(x - w * .06, y + h * .01, w * .08, h * .05, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!state.motionReduced) {
      ctx.strokeStyle = "rgba(185, 207, 202, .18)";
      ctx.lineWidth = 1;
      for (let drop = 0; drop < 70; drop++) {
        const seed = drop * 37.13;
        const x = (seed * 7.7 + elapsed * 28) % (w + 80) - 40;
        const y = (seed * 3.1 + elapsed * (85 + drop % 20)) % (h + 30) - 30;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 18); ctx.stroke();
      }
    }
    if (performance.now() < state.storm.lightningUntil) {
      ctx.fillStyle = "rgba(218, 226, 193, .13)";
      ctx.fillRect(0, 0, w, h);
      const startX = state.storm.lightningX * w;
      ctx.strokeStyle = "rgba(236, 222, 164, .92)";
      ctx.shadowColor = "#f0d99c";
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(startX, 0);
      ctx.lineTo(startX - 18, h * .16); ctx.lineTo(startX + 8, h * .28);
      ctx.lineTo(startX - 12, h * .43); ctx.lineTo(startX + 22, h * .62);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCompletionAnimation() {
    if (!state.completion.active) return;
    const age = performance.now() - state.completion.startedAt;
    const finalVictory = state.level === 4 && state.won;
    const duration = state.motionReduced ? 700 : finalVictory ? 5200 : 2800;
    if (age >= duration) {
      state.completion.active = false;
      return;
    }
    const progress = age / duration;
    const center = finalVictory
      ? { x: state.width * .5, y: state.height * .5 }
      : state.boat;
    const scale = Math.min(state.width, state.height);
    ctx.save();
    if (finalVictory) {
      const flare = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, scale * (.12 + progress * .65));
      flare.addColorStop(0, `rgba(240, 217, 156, ${(1 - progress) * .32})`);
      flare.addColorStop(1, "rgba(240, 217, 156, 0)");
      ctx.fillStyle = flare;
      ctx.fillRect(0, 0, state.width, state.height);
      ctx.translate(center.x, center.y);
      ctx.rotate(progress * .35);
      ctx.strokeStyle = `rgba(240, 217, 156, ${(1 - progress) * .6})`;
      ctx.lineWidth = 1;
      for (let ray = 0; ray < 24; ray++) {
        const angle = ray * Math.PI * 2 / 24;
        const inner = scale * .08;
        const outer = scale * (.16 + progress * .34);
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
        ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
        ctx.stroke();
      }
      ctx.translate(-center.x, -center.y);
    }
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = "#d3b77b";
    ctx.shadowColor = "#e7d59e";
    ctx.shadowBlur = state.motionReduced ? 2 : 16;
    const ringCount = finalVictory ? 7 : 3;
    for (let ring = 0; ring < ringCount; ring++) {
      const phase = state.motionReduced ? .55 : (progress + ring / ringCount) % 1;
      const radius = 8 + phase * scale * (finalVictory ? .48 : .22);
      ctx.globalAlpha = (1 - progress) * (1 - phase) * .75;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(center.x, center.y, radius, 0, Math.PI * 2); ctx.stroke();
    }
    const particleCount = state.motionReduced ? 8 : finalVictory ? 64 : 24;
    for (let particle = 0; particle < particleCount; particle++) {
      const angle = particle * Math.PI * 2 / particleCount + progress * 1.5;
      const distance = 18 + progress * scale * (finalVictory
        ? .16 + (particle % 7) * .045
        : .1 + (particle % 4) * .035);
      ctx.globalAlpha = (1 - progress) * (.55 + (particle % 3) * .15);
      ctx.fillStyle = particle % 2 ? "#a4c7a6" : "#f0d99c";
      ctx.beginPath();
      ctx.arc(center.x + Math.cos(angle) * distance, center.y + Math.sin(angle) * distance, particle % 4 === 0 ? 2.5 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawNavigationFeatures() {
    const w = state.width, h = state.height;
    drawNavigationRoutes();
    chartTwo.currents.forEach((current, index) => {
      const x = current.x * w, y = current.y * h;
      const angle = Math.atan2(current.dy, current.dx);
      ctx.save();
      ctx.fillStyle = "rgba(151, 190, 177, .045)";
      ctx.strokeStyle = "rgba(151, 190, 177, .25)";
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.ellipse(x, y, current.radiusX * w, current.radiusY * h, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = "rgba(164, 199, 205, .65)";
      ctx.fillStyle = "rgba(164, 199, 205, .72)";
      for (let arrow = -1; arrow <= 1; arrow++) {
        const offset = arrow * Math.min(12, h * .018);
        const drift = state.motionReduced ? 0 : (state.navigation.elapsed * 16 + index * 17) % 18;
        const ax = -12 + drift;
        ctx.beginPath(); ctx.moveTo(ax + offset, offset); ctx.lineTo(ax + 10 + offset, offset); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ax + 10 + offset, offset); ctx.lineTo(ax + 5 + offset, offset - 3);
        ctx.lineTo(ax + 5 + offset, offset + 3); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.fillStyle = "rgba(195, 211, 199, .72)";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(current.name, x, y - current.radiusY * h - 5);
      ctx.restore();
    });

    chartTwo.barriers.forEach((barrier, index) => {
      const y = barrier.y * h;
      const left = barrier.start * w, right = barrier.end * w;
      const gapStart = barrier.gap[0] * w, gapEnd = barrier.gap[1] * w;
      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(213, 129, 96, .72)";
      ctx.setLineDash([2, 5]);
      [[left, gapStart], [gapEnd, right]].forEach(([from, to]) => {
        ctx.beginPath(); ctx.moveTo(from, y); ctx.lineTo(to, y); ctx.stroke();
        for (let x = from; x < to; x += 16) {
          ctx.fillStyle = "rgba(213, 129, 96, .82)";
          ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      });
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(164, 199, 166, .68)";
      ctx.beginPath(); ctx.moveTo(gapStart, y); ctx.lineTo(gapEnd, y); ctx.stroke();
      ctx.fillStyle = "rgba(211, 183, 123, .75)";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${index + 1} · ${barrier.pass}`, (gapStart + gapEnd) / 2, y - 7);
      ctx.restore();
    });

    getMovingHazards().forEach((hazard, index) => {
      const swell = state.motionReduced ? 0 : Math.sin(state.navigation.elapsed * 3 + index) * 2;
      drawRock(hazard.x, hazard.y, hazard.radius + swell);
      ctx.save();
      ctx.strokeStyle = "rgba(213, 129, 96, .36)";
      ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
    const level = levels[1];
    level.rocks.forEach(([x, y], index) => drawRock(x * w, y * h, 11 + (index % 3) * 3));
    level.buoys.forEach(([x, y], index) => drawBuoy(x * w, y * h, index));
  }

  function drawNavigationRoutes() {
    const w = state.width, h = state.height;
    const routes = [
      { color: "rgba(164, 199, 166, .28)", label: "WEST PASS", points: [[.34,.82],[.33,.7],[.46,.6],[.56,.55],[.66,.47],[.72,.35],[.66,.18]] },
      { color: "rgba(211, 183, 123, .23)", label: "EAST PASS", points: [[.34,.82],[.54,.78],[.7,.67],[.74,.54],[.73,.45],[.62,.35],[.66,.18]] }
    ];
    routes.forEach(route => {
      ctx.save();
      ctx.beginPath();
      route.points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x * w, y * h);
        else ctx.lineTo(x * w, y * h);
      });
      ctx.strokeStyle = route.color;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = route.color;
      ctx.font = "7px 'DM Mono', monospace";
      ctx.fillText(route.label, route.points[2][0] * w, route.points[2][1] * h - 7);
      ctx.restore();
    });
  }

  function getMovingHazards() {
    return chartTwo.hazards.map(hazard => ({
      x: (hazard.x + Math.sin(state.navigation.elapsed * hazard.rate + hazard.phase) * hazard.axisX) * state.width,
      y: (hazard.y + Math.cos(state.navigation.elapsed * hazard.rate + hazard.phase) * hazard.axisY) * state.height,
      radius: hazard.radius
    }));
  }

  function getCurrentDrift(x, y) {
    let driftX = 0, driftY = 0, strongest = null, strongestInfluence = 0;
    chartTwo.currents.forEach(current => {
      const offsetX = (x / state.width - current.x) / current.radiusX;
      const offsetY = (y / state.height - current.y) / current.radiusY;
      const distance = Math.hypot(offsetX, offsetY);
      if (distance >= 1) return;
      const influence = 1 - distance;
      const magnitude = 24 * influence;
      const length = Math.hypot(current.dx, current.dy);
      driftX += current.dx / length * magnitude;
      driftY += current.dy / length * magnitude;
      if (influence > strongestInfluence) {
        strongest = current;
        strongestInfluence = influence;
      }
    });
    return { x: driftX, y: driftY, strongest };
  }

  function getStormHazardCollision(x, y) {
    if (!areStormHazardsActive()) return null;
    const obstacle = getMovingStormObstacles().find(item =>
      Math.hypot(x - item.x, y - item.y) < item.radius + 10
    );
    if (obstacle) return { type: "obstacle", label: obstacle.label };
    const barrier = getMovingStormBarriers().find(item => {
      const distance = Math.abs(y - item.y);
      if (distance >= 11) return false;
      const normalizedX = x / state.width;
      const inBarrier = normalizedX >= item.start && normalizedX <= item.end;
      const inGap = normalizedX >= item.gap[0] && normalizedX <= item.gap[1];
      return inBarrier && !inGap;
    });
    if (barrier) return { type: "barrier", label: "MOVING STORM BARRIER" };
    return null;
  }

  function applyStormCollision(now, hazard, oldX, oldY) {
    const storm = state.storm;
    if (now - storm.lastCollisionAt < 900) return;
    storm.lastCollisionAt = now;
    storm.collisionContact = true;
    state.timer = Math.max(0, state.timer - 4);
    state.energy = Math.max(0, state.energy - 12);
    state.rhythm.score = Math.max(0, state.rhythm.score - 50);
    state.cooldownUntil = now + 1400;
    state.cooldownLength = 1400;
    state.pulseStartedAt = now;
    state.pulseGrade = "MISS";
    if (storm.checkpoint) {
      state.boat.x = storm.checkpoint.x;
      state.boat.y = storm.checkpoint.y;
      state.timer = Math.max(0, state.timer - 6);
      state.rhythm.score = Math.max(0, state.rhythm.score - 100);
      storm.feedback = `${hazard.label} · CHECKPOINT RETURN -6s / -100`;
    } else {
      state.boat.x = oldX;
      state.boat.y = oldY;
      storm.feedback = `${hazard.label} · -4s / -12% COIL / -50`;
    }
    state.boat.speed *= -.35;
    storm.feedbackUntil = now + 2200;
    playSignal([165, 120]);
  }

  function getFinalCollision(x, y) {
    const scale = Math.min(state.width, state.height);
    if (Math.hypot(x - state.width * .5, y - state.height * .5) < scale * .083) {
      return { label: "MERIDIAN ENGINE FIELD" };
    }
    if (areStormHazardsActive()) {
      const obstacle = getMovingFinalObstacles().find(item =>
        Math.hypot(x - item.x, y - item.y) < item.radius + 9
      );
      if (obstacle) return { label: obstacle.label };
    }
    return null;
  }

  function applyFinalCollision(now, hazard, oldX, oldY) {
    const storm = state.storm;
    if (now - storm.lastCollisionAt < 1100) {
      state.boat.x = oldX;
      state.boat.y = oldY;
      state.boat.vx *= -.25;
      state.boat.vy *= -.25;
      state.boat.speed = Math.hypot(state.boat.vx, state.boat.vy);
      return;
    }
    storm.lastCollisionAt = now;
    state.timer = Math.max(0, state.timer - 6);
    state.energy = Math.max(0, state.energy - 14);
    state.rhythm.score = Math.max(0, state.rhythm.score - 80);
    state.cooldownUntil = now + 1500;
    state.cooldownLength = 1500;
    state.pulseStartedAt = now;
    state.pulseGrade = "MISS";
    if (storm.finalCheckpoint) {
      state.boat.x = storm.finalCheckpoint.x;
      state.boat.y = storm.finalCheckpoint.y;
      state.boat.angle = storm.finalCheckpoint.angle;
      state.frictionMode = storm.finalCheckpoint.mode;
      state.timer = Math.max(0, state.timer - 6);
      state.rhythm.score = Math.max(0, state.rhythm.score - 150);
      storm.feedback = `${hazard.label} · CHECKPOINT RETURN · -12s / -150`;
    } else {
      state.boat.x = oldX - Math.cos(state.boat.angle) * 8;
      state.boat.y = oldY - Math.sin(state.boat.angle) * 8;
      storm.feedback = `${hazard.label} · -6s / -14% COIL / -80`;
    }
    state.boat.vx *= -.24;
    state.boat.vy *= -.24;
    state.boat.speed = Math.hypot(state.boat.vx, state.boat.vy);
    storm.feedbackUntil = now + 2300;
    playSignal([165, 120]);
  }

  function isChartTwoCollision(x, y) {
    const w = state.width, h = state.height;
    if (x < 30 || x > w - 30 || y < 30 || y > h - 30) return true;
    const normalizedY = y / h;
    if (x < shorelineX(shorelines.left, normalizedY) * w + 9 || x > shorelineX(shorelines.right, normalizedY) * w - 9) return true;
    if (levels[1].rocks.some(([rockX, rockY]) => Math.hypot(x - rockX * w, y - rockY * h) < 23)) return true;
    const islandScale = Math.min(w, h);
    if (islands.some(island => Math.hypot(x - island.x * w, y - island.y * h) < island.radius * islandScale * .76 + 10)) return true;
    if (getMovingHazards().some(hazard => Math.hypot(x - hazard.x, y - hazard.y) < hazard.radius + 12)) return true;
    return chartTwo.barriers.some(barrier => {
      const yAtBarrier = barrier.y * h;
      const insideSpan = x >= barrier.start * w - 12 && x <= barrier.end * w + 12;
      const insideGate = x >= barrier.gap[0] * w + 10 && x <= barrier.gap[1] * w - 10;
      return insideSpan && !insideGate && Math.abs(y - yAtBarrier) < 12;
    });
  }

  function applyNavigationCollision(now) {
    if (now - state.navigation.lastCollisionAt < 900) return;
    state.navigation.lastCollisionAt = now;
    state.navigation.feedback = "COLLISION · −2.5s / −8% COIL · STEER AROUND";
    state.navigation.feedbackUntil = now + 1900;
    state.boat.speed = -Math.max(12, Math.abs(state.boat.speed) * .35);
    state.timer = Math.max(0, state.timer - 2.5);
    state.energy = Math.max(0, state.energy - 8);
    state.pulseStartedAt = now;
    state.pulseGrade = "MISS";
    playSignal([165, 120]);
  }

  function getNavigationHint(now) {
    if (now < state.navigation.feedbackUntil) return state.navigation.feedback;
    const station = state.tutorial.stations[state.tutorial.current];
    if (!station) return "ALL NODES LINKED · CLEAR WATER AHEAD";
    const target = getTutorialStationPosition(station);
    const dx = target.x - state.boat.x, dy = target.y - state.boat.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= getNavigationStationRange()) {
      return `ON NODE 0${state.tutorial.current + 1} · SET ${String(station.bearing).padStart(3, "0")}° · PULSE`;
    }
    const bearing = (Math.round((Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360)).toString().padStart(3, "0");
    const barrier = chartTwo.barriers.find(item =>
      (state.boat.y - item.y * state.height) * (target.y - item.y * state.height) < 0 &&
      Math.abs(state.boat.y - item.y * state.height) < state.height * .18
    );
    if (barrier) return `BARRIER AHEAD · AIM FOR ${barrier.pass} · NODE ${bearing}°`;
    const drift = getCurrentDrift(state.boat.x, state.boat.y);
    if (drift.strongest) {
      const against = dx * drift.strongest.dx + dy * drift.strongest.dy < 0;
      return `${drift.strongest.name} · ${against ? "STEER INTO THE SET" : "RIDE THE CURRENT"} · ${bearing}° · ${Math.round(distance / 8)} NM`;
    }
    return `NODE ${String(state.tutorial.current + 1).padStart(2, "0")} · ${bearing}° · ${Math.round(distance / 8)} NM`;
  }

  function drawWideOceanChart() {
    const w = state.width, h = state.height;
    ctx.save();
    ctx.strokeStyle = "rgba(151, 190, 177, .105)";
    ctx.lineWidth = 1;
    [
      [.47, .43, .29],
      [.37, .34, .23],
      [.26, .24, .17]
    ].forEach(([width, height, rotation], index) => {
      ctx.setLineDash(index === 1 ? [2, 7] : []);
      ctx.beginPath();
      ctx.ellipse(w * .5, h * .53, w * width, h * height, rotation, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([5, 8]);
    ctx.strokeStyle = "rgba(211, 183, 123, .16)";
    for (let lane = 0; lane < 4; lane++) {
      const y = h * (.22 + lane * .18);
      ctx.beginPath();
      ctx.moveTo(w * .13, y);
      ctx.bezierCurveTo(w * .34, y - h * .11, w * .67, y + h * .11, w * .88, y - h * .03);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(188, 195, 168, .52)";
    ctx.font = "8px 'DM Mono', monospace";
    ctx.letterSpacing = "1px";
    ctx.fillText("WIDOW'S REACH · OUTER SOUNDINGS", w * .04, h * .15);
    ctx.fillStyle = "rgba(211, 183, 123, .52)";
    ctx.fillRect(w * .82, h * .9, w * .1, 1);
    ctx.fillRect(w * .82, h * .9 - 3, 1, 7);
    ctx.fillRect(w * .92, h * .9 - 3, 1, 7);
    ctx.font = "7px 'DM Mono', monospace";
    ctx.fillText("2 NM", w * .85, h * .9 + 12);
    ctx.restore();
  }

  function getTutorialStationPosition(station) {
    if (state.navigation.active) {
      return { x: station.x * state.width, y: station.y * state.height };
    }
    const radius = Math.min(state.width, state.height) * (state.level === 1 ? .3 : .23);
    const angle = station.bearing * Math.PI / 180;
    return {
      x: state.boat.x + Math.sin(angle) * radius,
      y: state.boat.y - Math.cos(angle) * radius
    };
  }

  function getNavigationStationRange() {
    return Math.max(34, Math.min(state.width, state.height) * .09);
  }

  function drawTutorialStations() {
    const stations = state.tutorial.stations;
    const active = stations[state.tutorial.current];
    for (let index = 0; index < state.tutorial.current - 1; index++) {
      const from = getTutorialStationPosition(stations[index]);
      const to = getTutorialStationPosition(stations[index + 1]);
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(164, 199, 166, .72)";
      ctx.shadowColor = "rgba(164, 199, 166, .75)";
      ctx.shadowBlur = state.motionReduced ? 2 : 8;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
      const signalPosition = state.motionReduced ? .5 : (state.elapsed * .45 + index * .29) % 1;
      ctx.shadowBlur = 7;
      ctx.fillStyle = "#d3b77b";
      ctx.beginPath();
      ctx.arc(from.x + (to.x - from.x) * signalPosition, from.y + (to.y - from.y) * signalPosition, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (active) {
      const target = getTutorialStationPosition(active);
      ctx.save();
      ctx.setLineDash([3, 6]);
      ctx.strokeStyle = state.navigation.active ? "rgba(164, 199, 166, .5)" : "rgba(211, 183, 123, .42)";
      ctx.beginPath(); ctx.moveTo(state.boat.x, state.boat.y); ctx.lineTo(target.x, target.y); ctx.stroke();
      if (state.navigation.active) {
        const direction = Math.atan2(target.y - state.boat.y, target.x - state.boat.x);
        const arrowDistance = Math.min(42, Math.hypot(target.x - state.boat.x, target.y - state.boat.y) * .45);
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(211, 183, 123, .9)";
        ctx.translate(state.boat.x + Math.cos(direction) * arrowDistance, state.boat.y + Math.sin(direction) * arrowDistance);
        ctx.rotate(direction);
        ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -4); ctx.lineTo(-2, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    stations.forEach((station, index) => {
      const point = getTutorialStationPosition(station);
      const isActive = index === state.tutorial.current;
      const isLocked = station.locked;
      const pulse = state.motionReduced ? 0 : Math.sin(state.elapsed * 3) * 2;
      ctx.save();
      if (isActive && state.navigation.active) {
        ctx.setLineDash([2, 5]);
        ctx.strokeStyle = "rgba(164, 199, 166, .5)";
        ctx.beginPath(); ctx.arc(point.x, point.y, getNavigationStationRange(), 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = isLocked ? .85 : isActive ? 1 : .35;
      ctx.strokeStyle = isLocked ? "rgba(164, 199, 166, .9)" : isActive ? "rgba(211, 183, 123, .92)" : "rgba(190, 195, 168, .55)";
      ctx.fillStyle = isLocked ? "rgba(164, 199, 166, .16)" : isActive ? "rgba(211, 183, 123, .14)" : "rgba(7, 28, 39, .48)";
      ctx.lineWidth = isActive ? 1.5 : 1;
      ctx.beginPath(); ctx.arc(point.x, point.y, 19 + (isActive ? pulse : 0), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(point.x, point.y, 12, 0, Math.PI * 2); ctx.stroke();
      if (isLocked) {
        ctx.fillStyle = "#a4c7a6";
        ctx.font = "bold 13px 'DM Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✓", point.x, point.y + 5);
      } else {
        ctx.strokeStyle = isActive ? "#e1c47f" : "rgba(190, 195, 168, .7)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(point.x - 6, point.y - 7); ctx.lineTo(point.x - 6, point.y + 6); ctx.moveTo(point.x, point.y - 7); ctx.lineTo(point.x, point.y + 6); ctx.moveTo(point.x + 6, point.y - 7); ctx.lineTo(point.x + 6, point.y + 6); ctx.stroke();
        ctx.fillStyle = isActive ? "#e1c47f" : "rgba(190, 195, 168, .75)";
        ctx.font = "7px 'DM Mono', monospace";
        ctx.textAlign = "center";
        const label = state.level === 0 ? "PIN" : "NODE";
        ctx.fillText(`${label} 0${index + 1}`, point.x, point.y + 31);
      }
      ctx.restore();
    });
  }

  function drawRock(x, y, r) {
    ctx.save();
    ctx.fillStyle = "rgba(11, 24, 30, .85)";
    ctx.strokeStyle = "rgba(193, 176, 127, .46)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const radius = r * (i % 2 ? .72 : 1);
      const px = x + Math.cos(a) * radius, py = y + Math.sin(a) * radius * .7;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawBuoy(x, y, index) {
    const pulse = state.motionReduced ? 0 : Math.sin(state.elapsed * 2 + index) * 2;
    ctx.save();
    ctx.strokeStyle = "rgba(222, 125, 91, .3)";
    ctx.beginPath(); ctx.arc(x, y, 15 + pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#d58160"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(240, 207, 159, .68)"; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 4); ctx.stroke();
    ctx.restore();
  }

  function drawHarbor(x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(164, 199, 166, .52)";
    ctx.fillStyle = "rgba(164, 199, 166, .12)";
    ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#a4c7a6"; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(164, 199, 166, .8)"; ctx.font = "8px 'DM Mono', monospace"; ctx.fillText("HARBOR", x + 23, y + 3);
    ctx.restore();
  }

  function drawBoat() {
    const boat = state.boat;
    ctx.save(); ctx.translate(boat.x, boat.y); ctx.rotate(boat.angle);
    ctx.shadowColor = "rgba(225, 209, 157, .55)"; ctx.shadowBlur = 12;
    ctx.fillStyle = "#d7cba8"; ctx.strokeStyle = "#f4e3b2"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, -6); ctx.lineTo(-5, 0); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.restore();
  }

  function drawPulseEffect() {
    if (!state.pulseStartedAt) return;
    const age = performance.now() - state.pulseStartedAt;
    const duration = state.motionReduced ? 300 : 850;
    if (age >= duration) return;
    const progress = age / duration;
    const radius = 10 + progress * Math.min(state.width, state.height) * .28;
    ctx.save();
    ctx.translate(state.boat.x, state.boat.y);
    ctx.rotate((state.bearing - 90) * Math.PI / 180);
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = state.pulseGrade === "PERFECT" ? "#f0d99c" : state.pulseGrade === "MISS" ? "#e28e74" : "#b9e8ca";
    ctx.shadowColor = state.pulseGrade === "PERFECT" ? "#e5c777" : state.pulseGrade === "MISS" ? "#dd765e" : "#8ee4c2";
    ctx.shadowBlur = state.motionReduced ? 4 : 16;
    ctx.lineWidth = 2.5 * (1 - progress * .45);
    ctx.beginPath(); ctx.arc(0, 0, radius, -.7, .7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, radius * .72, Math.PI - .55, Math.PI + .55); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(radius + 14, 0); ctx.stroke();
    ctx.restore();
  }

  function rotateBearing(amount) {
    state.bearing = (state.bearing + amount + 360) % 360;
    updateBearingHud();
  }

  function updateBearingHud() {
    const displayedBearing = isStormChart() ? getStormEffectiveBearing() : state.bearing;
    document.getElementById("compass-needle").style.transform = `rotate(${displayedBearing}deg)`;
    document.getElementById("bearing-value").textContent = `${(Math.round(displayedBearing) % 360).toString().padStart(3, "0")}°`;
  }

  function activateDash() {
    if (state.scene !== "playing") return;
    const now = performance.now();
    if (now < state.dash.cooldownUntil) {
      state.dash.feedback = `DASH RECHARGING · ${((state.dash.cooldownUntil - now) / 1000).toFixed(1)}s`;
      state.dash.feedbackUntil = now + 1000;
      updateRigHud(now);
      return;
    }
    if (state.energy < 28) {
      state.dash.feedback = "DASH NEEDS 28% COIL";
      state.dash.feedbackUntil = now + 1000;
      updateRigHud(now);
      return;
    }
    const horizontal = (state.keys.has("ArrowRight") || state.keys.has("d") || state.touch.has("right") ? 1 : 0)
      - (state.keys.has("ArrowLeft") || state.keys.has("a") || state.touch.has("left") ? 1 : 0);
    const vertical = (state.keys.has("ArrowDown") || state.keys.has("s") || state.touch.has("down") ? 1 : 0)
      - (state.keys.has("ArrowUp") || state.keys.has("w") || state.touch.has("up") ? 1 : 0);
    if (horizontal || vertical) {
      state.boat.angle = Math.atan2(vertical, horizontal);
    }
    state.energy -= 28;
    state.dash.activeUntil = now + (state.motionReduced ? 260 : 650);
    state.dash.cooldownUntil = now + 5500;
    state.dash.feedback = "DASH · RAPID VECTOR";
    state.dash.feedbackUntil = now + 700;
    if (state.level === 2) {
      state.boat.vx = Math.cos(state.boat.angle) * 210;
      state.boat.vy = Math.sin(state.boat.angle) * 210;
    } else if (state.level === 3) {
      state.boat.vx = Math.cos(state.boat.angle) * 190;
      state.boat.vy = Math.sin(state.boat.angle) * 190;
    } else if (state.level === 4) {
      state.boat.vx = Math.cos(state.boat.angle) * 230;
      state.boat.vy = Math.sin(state.boat.angle) * 230;
    } else {
      state.boat.speed = Math.max(state.boat.speed, 190);
    }
    updateRigHud(now);
    playSignal([880, 1320]);
  }

  function updateRapidStationWindow(now) {
    if (state.level !== 1 && state.level !== 2 && state.level !== 3 && state.level !== 4) return;
    let key = "", position = null, range = 0;
    if (state.level === 1) {
      const station = state.tutorial.stations[state.tutorial.current];
      if (station) {
        position = getTutorialStationPosition(station);
        key = `chart2-${state.tutorial.current}`;
        range = getNavigationStationRange();
      }
    } else if (state.level === 2) {
      const station = frictionPins[state.frictionPinIndex];
      if (station) {
        position = { x: station.x * state.width, y: station.y * state.height };
        key = `friction-${state.frictionPinIndex}`;
        range = getFrictionPinRange();
      }
    } else if (state.level === 3) {
      const station = stormStations[state.storm.stationIndex];
      if (station && isStormPinAccessible()) {
        position = { x: station.x * state.width, y: station.y * state.height };
        key = `storm-${state.storm.stationIndex}`;
        range = Math.max(38, Math.min(48, Math.min(state.width, state.height) * .09));
      }
    } else if (state.level === 4) {
      const station = finalStations[state.storm.finalPinIndex];
      if (station && isFinalPinAccessible()) {
        position = { x: station.x * state.width, y: station.y * state.height };
        key = `final-${state.storm.finalPinIndex}`;
        range = getFrictionPinRange();
      }
    }
    if (!position) {
      if (state.rapid.stationKey) state.rapid.stationKey = "";
      state.rapid.until = 0;
      state.rapid.closedStationKey = "";
      return;
    }
    const distance = Math.hypot(position.x - state.boat.x, position.y - state.boat.y);
    if (distance <= range) {
      if (state.rapid.stationKey === key) {
        if (state.rapid.until && now > state.rapid.until) {
          state.rapid.stationKey = "";
          state.rapid.until = 0;
          state.rapid.closedStationKey = key;
          state.rapid.feedback = "ACTIVATION WINDOW CLOSED · REPOSITION";
          state.rapid.feedbackUntil = now + 1800;
        }
      } else if (state.rapid.closedStationKey !== key) {
        state.rapid.stationKey = key;
        state.rapid.duration = state.level === 4 && getStormIntensity() === "EXTREME" ? 6000 : 7000;
        state.rapid.until = now + state.rapid.duration;
        state.rapid.feedback = `MAGNETIC WINDOW OPEN · ${Math.round(state.rapid.duration / 1000)}s`;
        state.rapid.feedbackUntil = now + 1400;
      }
    } else if (state.rapid.stationKey === key) {
      state.rapid.stationKey = "";
      state.rapid.until = 0;
      state.rapid.closedStationKey = "";
    } else if (state.rapid.closedStationKey === key) {
      state.rapid.closedStationKey = "";
    }
  }

  function getRapidWindowRemaining(now) {
    if (!state.rapid.stationKey || now >= state.rapid.until) return 0;
    return Math.max(0, state.rapid.until - now);
  }

  function updateRigHud(now) {
    const panel = document.querySelector(".solenoid-panel");
    const cooldownRemaining = Math.max(0, state.cooldownUntil - now);
    const stageLocked = state.level === 4 && state.storm.finalStage === 1;
    const ready = cooldownRemaining === 0 && state.energy >= 30 && !stageLocked;
    const energy = Math.max(0, Math.min(100, state.energy));
    const cooldownProgress = cooldownRemaining > 0
      ? 1 - (state.cooldownUntil - now) / state.cooldownLength
      : 1;
    document.getElementById("energy-value").textContent = `${Math.floor(energy)}%`;
    document.getElementById("energy-fill").style.width = `${energy}%`;
    document.getElementById("cooldown-fill").style.width = `${Math.max(0, Math.min(100, cooldownProgress * 100))}%`;
    document.getElementById("cooldown-value").textContent = cooldownRemaining > 0
      ? `${(cooldownRemaining / 1000).toFixed(1)}s`
      : stageLocked ? "STORM LOCK" : ready ? "READY" : "CHARGING";
    const pulseStatus = document.getElementById("pulse-status");
    if (now < state.pulseFeedbackUntil) pulseStatus.textContent = "FIELD DISRUPTED";
    else pulseStatus.textContent = stageLocked
      ? "SEQUENCE LOCKED"
      : state.level === 4 && state.storm.finalStage === 2
        ? `CORE PULSE ${state.storm.finalSequenceIndex + 1}/03`
        : ready ? "COIL READY" : "COIL RECHARGING";
    panel.classList.toggle("is-cooling", !ready && energy >= 30);
    panel.classList.toggle("is-low", energy < 30);
    panel.classList.toggle("is-energy-hit", now < state.storm.finalEnergyHitUntil);
    panel.classList.toggle("is-energy-surge", now < state.storm.finalEnergySurgeUntil);
    panel.classList.toggle("is-final-sequence", state.level === 4 && state.storm.finalStage === 2);
    const button = document.getElementById("pulse-button");
    button.disabled = !ready;
    button.classList.toggle("is-fired", now < state.pulseFeedbackUntil);
    button.setAttribute("aria-label", stageLocked
      ? "Pulse disabled during storm survival"
      : ready ? "Fire magnetic pulse with Space" : "Solenoid recharging");
    const dashButton = document.getElementById("dash-button");
    const dashCooldown = Math.max(0, state.dash.cooldownUntil - now);
    dashButton.disabled = state.scene !== "playing" || dashCooldown > 0 || state.energy < 28;
    dashButton.classList.toggle("is-active", now < state.dash.activeUntil);
    dashButton.innerHTML = now < state.dash.activeUntil
      ? "➤ <span>DASH ACTIVE</span><kbd>SHIFT</kbd>"
      : dashCooldown > 0
        ? `➤ <span>RECHARGING ${(dashCooldown / 1000).toFixed(1)}s</span><kbd>SHIFT</kbd>`
        : "➤ <span>DASH</span><kbd>SHIFT</kbd>";
    dashButton.setAttribute("aria-label", dashCooldown > 0
      ? `Dash recharging for ${(dashCooldown / 1000).toFixed(1)} seconds`
      : "Dash with Shift");
  }

  function activatePulse() {
    if (state.scene !== "playing") return;
    const now = performance.now();
    if (state.level === 4 && state.storm.finalStage === 1) {
      state.storm.feedback = "SURVIVAL PHASE · HOLD PULSE · SWITCH FRICTION";
      state.storm.feedbackUntil = now + 1400;
      updateHud();
      return;
    }
    if (state.level === 4 && state.storm.finalStage === 3) return;
    const timing = getRhythmTiming(now);
    const station = state.tutorial.active ? state.tutorial.stations[state.tutorial.current] : null;
    const bearingError = station ? Math.abs(((state.bearing - station.bearing + 540) % 360) - 180) : 0;
    const frictionPin = state.level === 2 ? frictionPins[state.frictionPinIndex] : null;
    const frictionPinDistance = frictionPin
      ? Math.hypot(frictionPin.x * state.width - state.boat.x, frictionPin.y * state.height - state.boat.y)
      : Infinity;
    const atFrictionPin = frictionPinDistance <= getFrictionPinRange();
    const frictionPinBearingError = frictionPin
      ? Math.abs(((state.bearing - frictionPin.bearing + 540) % 360) - 180)
      : 0;
    const stormPin = state.level === 3 ? stormStations[state.storm.stationIndex] : null;
    const stormPinDistance = stormPin
      ? Math.hypot(stormPin.x * state.width - state.boat.x, stormPin.y * state.height - state.boat.y)
      : Infinity;
    const atStormPin = stormPinDistance <= Math.max(38, Math.min(48, Math.min(state.width, state.height) * .09));
    const stormPinBearingError = stormPin
      ? Math.abs(((getStormEffectiveBearing() - stormPin.bearing + 540) % 360) - 180)
      : 0;
    const finalPin = state.level === 4 && state.storm.finalStage === 0
      ? finalStations[state.storm.finalPinIndex]
      : null;
    const finalPinDistance = finalPin
      ? Math.hypot(finalPin.x * state.width - state.boat.x, finalPin.y * state.height - state.boat.y)
      : Infinity;
    const atFinalPin = finalPinDistance <= getFrictionPinRange();
    const finalPinBearingError = finalPin
      ? Math.abs(((getStormEffectiveBearing() - finalPin.bearing + 540) % 360) - 180)
      : 0;
    const finalSequenceBearing = state.storm.finalStage === 2
      ? finalSequenceBearings[state.storm.finalSequenceIndex]
      : null;
    const finalSequenceBearingError = finalSequenceBearing === null
      ? Infinity
      : Math.abs(((getStormEffectiveBearing() - finalSequenceBearing + 540) % 360) - 180);
    const atFinalSequenceRing = state.storm.finalStage === 2 && isAtFinalSequenceRing();
    const stationPosition = station && state.navigation.active ? getTutorialStationPosition(station) : null;
    const stationDistance = stationPosition
      ? Math.hypot(stationPosition.x - state.boat.x, stationPosition.y - state.boat.y)
      : 0;
    const stationRange = getNavigationStationRange();
    const ready = now >= state.cooldownUntil && state.energy >= 30;
    const rapidRemaining = getRapidWindowRemaining(now);
    const requiresRapidWindow = Boolean(
      (state.level === 1 && stationPosition && stationDistance <= stationRange)
      || atFrictionPin
      || atStormPin
      || atFinalPin
    );
    let grade = timing.grade;
    let reason = timing.offset < 0 ? "TOO EARLY" : "TOO LATE";
    if (!ready) {
      grade = "MISS";
      reason = "COIL RECHARGING";
    } else if (state.level === 4 && state.storm.finalStage === 0 &&
        atFinalPin && !isFinalPinAccessible()) {
      grade = "MISS";
      reason = "MERIDIAN PIN TEMPORARILY SEALED · WAIT FOR CALM";
    } else if (requiresRapidWindow && rapidRemaining <= 0) {
      grade = "MISS";
      reason = "MAGNETIC WINDOW CLOSED · DASH TO RE-ENTER";
    } else if (state.level === 3 && atStormPin && !isStormPinAccessible()) {
      grade = "MISS";
      reason = areStormHazardsActive()
        ? "STORM PIN INACCESSIBLE · WAIT FOR HAZARD CYCLE"
        : "PIN LOCK HELD · DECLINATION SHIFT IN PROGRESS";
    } else if (atFrictionPin && !isFrictionModeReady(frictionPin.mode, now)) {
      grade = "MISS";
      reason = state.frictionMode !== frictionPin.mode
        ? `WRONG FRICTION STATE · SET ${frictionPin.mode.toUpperCase()}`
        : "FRICTION FIELD STILL SETTLING";
    } else if (atFrictionPin && frictionPinBearingError > 8) {
      grade = "MISS";
      reason = `WRONG BEARING · ${String(frictionPin.bearing).padStart(3, "0")}°`;
    } else if (state.level === 3 && !stormPin) {
      grade = "MISS";
      reason = "ALL STORM PINS SET · REACH HARBOR";
    } else if (atStormPin && stormPinBearingError > 8) {
      grade = "MISS";
      reason = `COMPENSATE DECLINATION · ${String(stormPin.bearing).padStart(3, "0")}°`;
    } else if (state.level === 3 && stormPin && !atStormPin) {
      grade = "MISS";
      reason = "TOO FAR FROM STORM PIN";
    } else if (state.level === 4 && state.storm.finalStage === 0 && !finalPin) {
      grade = "MISS";
      reason = "OUTER ARRAY COMPLETE · SURVIVE THE STORM";
    } else if (atFinalPin && !isFrictionModeReady(finalPin.mode, now)) {
      grade = "MISS";
      reason = `WRONG MODE · SWITCH TO ${finalPin.mode.toUpperCase()} FRICTION`;
    } else if (atFinalPin && finalPinBearingError > 8) {
      grade = "MISS";
      reason = `DECLINATION OFFSET · TARGET ${String(finalPin.bearing).padStart(3, "0")}°`;
    } else if (state.level === 4 && state.storm.finalStage === 0 && finalPin && !atFinalPin) {
      grade = "MISS";
      reason = "OUTSIDE RELAY RANGE · FOLLOW THE CHART";
    } else if (state.level === 4 && state.storm.finalStage === 2 && !atFinalSequenceRing) {
      grade = "MISS";
      reason = "OUTSIDE ENGINE RING · APPROACH THE CORE";
    } else if (state.level === 4 && state.storm.finalStage === 2 &&
        finalSequenceBearingError > 8) {
      grade = "MISS";
      reason = `CORE BEARING OFFSET · SET ${String(finalSequenceBearing).padStart(3, "0")}°`;
    } else if (station && bearingError > 8) {
      grade = "MISS";
      reason = `WRONG BEARING · ${String(station.bearing).padStart(3, "0")}°`;
    } else if (stationPosition && stationDistance > stationRange) {
      grade = "MISS";
      reason = "TOO FAR FROM NODE · FOLLOW THE CHART ARROW";
    }

    const result = recordRhythmResult(grade, timing, now, reason);
    if (grade === "MISS") {
      if (ready) {
        state.energy = Math.max(0, state.energy - 10);
        state.cooldownUntil = now + 900;
        state.cooldownLength = 900;
        state.pulseStartedAt = now;
        state.pulseGrade = "MISS";
      }
      if (state.tutorial.active) {
        state.tutorial.feedback = result.message;
        state.tutorial.feedbackUntil = now + 1800;
        updateTutorialHud(now);
      }
      updateRigHud(now);
      playSignal([165, 120]);
      return;
    }

    state.energy -= 30;
    state.cooldownUntil = now + state.cooldownDuration;
    state.cooldownLength = state.cooldownDuration;
    state.pulseStartedAt = now;
    state.pulseGrade = grade;
    state.fieldDisruptedUntil = now + 1300;
    state.pulseFeedbackUntil = now + 650;
    state.boat.angle = (state.bearing - 90) * Math.PI / 180;
    if (atFrictionPin && frictionPin) {
      state.frictionPinIndex += 1;
      state.frictionFeedback = `${frictionPin.label} SET · ${frictionPin.mode.toUpperCase()} GATE OPEN`;
      state.frictionFeedbackUntil = now + 1800;
      if (state.frictionPinIndex === 2 || state.frictionPinIndex === 4) {
        recordFrictionCheckpoint(state.frictionPinIndex, now);
      }
    }
    if (atStormPin && stormPin) {
      state.storm.stationIndex += 1;
      state.storm.feedback = `${stormPin.label} SECURED`;
      state.storm.feedbackUntil = now + 1800;
      if (state.storm.stationIndex === 3 || state.storm.stationIndex === 5) {
        state.storm.checkpointIndex = state.storm.stationIndex;
        state.storm.checkpoint = {
          x: stormPin.x * state.width,
          y: stormPin.y * state.height
        };
        state.rhythm.score += 150;
        state.storm.feedback = `CHECKPOINT 0${state.storm.stationIndex === 3 ? 1 : 2} SECURED · +150`;
        state.storm.feedbackUntil = now + 2200;
      }
    }
    let finalVictory = false;
    if (atFinalPin && finalPin) {
      state.storm.finalPinIndex += 1;
      state.storm.feedback = `${finalPin.label} LOCKED · ${finalPin.mode.toUpperCase()} FIELD`;
      state.storm.feedbackUntil = now + 1800;
      if (state.storm.finalPinIndex === 3 || state.storm.finalPinIndex === 6) {
        state.storm.finalCheckpointIndex = state.storm.finalPinIndex;
        state.storm.finalCheckpoint = {
          x: finalPin.x * state.width,
          y: finalPin.y * state.height,
          angle: state.boat.angle,
          mode: state.frictionMode
        };
        state.rhythm.score += 175;
        state.storm.feedback = `ENGINE CHECKPOINT ${state.storm.finalPinIndex === 3 ? "01" : "02"} SECURED · +175`;
        state.storm.feedbackUntil = now + 2200;
      }
      if (state.storm.finalPinIndex === finalStations.length) {
        startFinalStage(1, now);
      }
    }
    if (state.level === 4 && state.storm.finalStage === 2) {
      state.storm.finalSequenceIndex += 1;
      state.rhythm.score += 175;
      if (state.storm.finalSequenceIndex === finalSequenceBearings.length) {
        state.storm.finalStage = 3;
        state.storm.finalStageDuration = 0;
        state.energy = 100;
        state.storm.finalEnergySurgeUntil = now + 5200;
        state.storm.feedback = "THREE-STAGE LOCKDOWN CLEARED · MERIDIAN ENGINE SILENCED";
        state.storm.feedbackUntil = now + 4200;
        finalVictory = true;
      } else {
        state.storm.feedback = `CORE PULSE ${state.storm.finalSequenceIndex}/03 LOCKED · NEXT BEARING ${String(finalSequenceBearings[state.storm.finalSequenceIndex]).padStart(3, "0")}°`;
        state.storm.feedbackUntil = now + 1800;
      }
    }
    if (requiresRapidWindow && rapidRemaining > 0) {
      state.rhythm.score += 75;
      state.rapid.feedback = "RAPID LOCK BONUS · +75";
      state.rapid.feedbackUntil = now + 1400;
      state.rapid.stationKey = "";
      state.rapid.until = 0;
    }
    if (state.tutorial.active) {
      state.boat.speed = 0;
    } else if (state.level === 2 || state.level === 4) {
      state.boat.speed = Math.max(Math.hypot(state.boat.vx, state.boat.vy), 32);
      state.boat.vx = Math.cos(state.boat.angle) * state.boat.speed;
      state.boat.vy = Math.sin(state.boat.angle) * state.boat.speed;
    } else {
      state.boat.speed = Math.max(state.boat.speed, 32);
    }
    if (state.tutorial.active) resolveStationPulse(now, result);
    if (state.scene !== "playing") {
      updateRigHud(now);
      return;
    }
    updateHud();
    updateRigHud(now);
    updateRhythmHud(now);
    playSignal(grade === "PERFECT" ? [660, 990, 1320] : [440, 660]);
    if (finalVictory) endGame(true);
  }

  function getRhythmTiming(now) {
    const elapsed = Math.max(0, now - state.rhythm.startedAt);
    const cyclePosition = elapsed % state.rhythm.beatInterval;
    const beatAt = state.rhythm.beatInterval / 2;
    const beatError = Math.abs(cyclePosition - beatAt);
    const grade = beatError <= state.rhythm.perfectWindow
      ? "PERFECT"
      : beatError <= state.rhythm.goodWindow ? "GOOD" : "MISS";
    const untilBeat = cyclePosition < beatAt ? beatAt - cyclePosition : state.rhythm.beatInterval - cyclePosition + beatAt;
    return { cyclePosition, beatError, offset: cyclePosition - beatAt, grade, untilBeat };
  }

  function recordRhythmResult(grade, timing, now, reason) {
    const rhythm = state.rhythm;
    rhythm.attempts += 1;
    let points = 0;
    let multiplier = Math.min(3, 1 + Math.max(0, rhythm.combo - 1) * .25);
    if (grade === "MISS") {
      rhythm.misses += 1;
      rhythm.combo = 0;
      rhythm.score = Math.max(0, rhythm.score - 25);
      points = -25;
      multiplier = 1;
      rhythm.resultMessage = `MISS · ${reason} · −25`;
    } else {
      if (grade === "PERFECT") {
        rhythm.perfect += 1;
        rhythm.qualityTotal += Math.max(90, 100 - timing.beatError / rhythm.perfectWindow * 10);
      } else {
        rhythm.good += 1;
        const range = rhythm.goodWindow - rhythm.perfectWindow;
        rhythm.qualityTotal += Math.max(70, 90 - (timing.beatError - rhythm.perfectWindow) / range * 20);
      }
      rhythm.combo += 1;
      rhythm.bestCombo = Math.max(rhythm.bestCombo, rhythm.combo);
      multiplier = Math.min(3, 1 + (rhythm.combo - 1) * .25);
      const base = grade === "PERFECT" ? 150 : 100;
      const precisionBonus = Math.round((1 - timing.beatError / rhythm.goodWindow) * 30);
      points = Math.round(base * multiplier) + precisionBonus;
      rhythm.score += points;
      rhythm.resultMessage = `${grade} · +${points} · ×${multiplier.toFixed(2)}`;
    }
    rhythm.lastGrade = grade;
    rhythm.lastPoints = points;
    rhythm.resultUntil = now + 1400;
    updateRhythmHud(now, true);
    return { grade, points, multiplier, message: rhythm.resultMessage };
  }

  function updateRhythmHud(now, animateResult) {
    const rhythm = state.rhythm;
    const timingConsole = document.querySelector(".timing-console");
    const beatTrack = document.getElementById("beat-track");
    const readout = document.getElementById("tutorial-beat-readout");
    const goodSpan = rhythm.goodWindow / rhythm.beatInterval * 100;
    const perfectSpan = rhythm.perfectWindow / rhythm.beatInterval * 100;
    beatTrack.style.setProperty("--rhythm-good-left", `${50 - goodSpan}%`);
    beatTrack.style.setProperty("--rhythm-good-width", `${goodSpan * 2}%`);
    beatTrack.style.setProperty("--rhythm-perfect-left", `${50 - perfectSpan}%`);
    beatTrack.style.setProperty("--rhythm-perfect-width", `${perfectSpan * 2}%`);
    let timing = null;
    if (!rhythm.startedAt) {
      readout.textContent = "START TO BEGIN";
      document.getElementById("beat-fill").style.width = "0%";
    } else {
      timing = getRhythmTiming(now);
      document.getElementById("beat-fill").style.width = `${timing.cyclePosition / rhythm.beatInterval * 100}%`;
      readout.textContent = timing.grade === "PERFECT"
        ? "PERFECT · FIRE"
        : timing.grade === "GOOD" ? "GOOD · FIRE" : `NEXT BEAT ${Math.max(0, timing.untilBeat / 1000).toFixed(1)}s`;
    }
    const isOnBeat = timing && timing.grade !== "MISS";
    beatTrack.classList.toggle("is-on-beat", Boolean(isOnBeat));
    beatTrack.classList.toggle("is-perfect", Boolean(timing && timing.grade === "PERFECT"));
    timingConsole.classList.toggle("is-on-beat", Boolean(isOnBeat));
    timingConsole.classList.toggle("is-perfect", Boolean(timing && timing.grade === "PERFECT"));

    const accuracy = rhythm.attempts ? Math.round(rhythm.qualityTotal / rhythm.attempts) : 100;
    const multiplier = Math.min(3, 1 + Math.max(0, rhythm.combo - 1) * .25);
    document.getElementById("rhythm-score").textContent = String(rhythm.score).padStart(4, "0");
    document.getElementById("rhythm-combo").textContent = `${String(rhythm.combo).padStart(2, "0")} ×${multiplier.toFixed(2)}`;
    document.getElementById("rhythm-accuracy").textContent = `${accuracy}%`;

    const result = document.getElementById("rhythm-result");
    const panel = document.querySelector(".solenoid-panel");
    const button = document.getElementById("pulse-button");
    const activeResult = now < rhythm.resultUntil;
    result.textContent = activeResult ? rhythm.resultMessage : "SPACE ON THE GOLD BEAT";
    ["perfect", "good", "miss"].forEach(grade => {
      const active = activeResult && rhythm.lastGrade.toLowerCase() === grade;
      result.classList.toggle(`is-${grade}`, active);
      panel.classList.toggle(`is-${grade}`, active);
      button.classList.toggle(`is-${grade}`, active);
    });
    if (animateResult) {
      result.classList.remove("is-pop");
      void result.offsetWidth;
      result.classList.add("is-pop");
      window.setTimeout(() => result.classList.remove("is-pop"), 350);
    }
  }

  function resolveStationPulse(now, result) {
    const tutorial = state.tutorial;
    const station = tutorial.stations[tutorial.current];
    if (!station) return false;
    if (result.grade === "MISS") {
      tutorial.feedback = result.message;
      tutorial.feedbackUntil = now + 1800;
      updateTutorialHud(now);
      return false;
    }
    const index = tutorial.current;
    station.locked = true;
    tutorial.current += 1;
    tutorial.feedback = `${result.grade} · ${tutorial.beginner ? "PIN" : "NODE"} 0${index + 1} SECURED`;
    tutorial.feedbackUntil = now + 1600;
    updateTutorialHud(now);
    if (tutorial.current === tutorial.stations.length) finishTutorial(now);
    return true;
  }

  function updateTutorialHud(now) {
    const tutorial = state.tutorial;
    const station = tutorial.stations[tutorial.current];
    const stationName = tutorial.beginner ? "PIN" : "NODE";
    const count = tutorial.stations.length;
    document.getElementById("tutorial-count").textContent = `0${count} ${tutorial.beginner ? "LOCKS" : "NODES"}`;
    if (!station) {
      document.getElementById("tutorial-station").textContent = tutorial.beginner ? "ALL PINS SECURED" : "CIRCUIT COMPLETE";
      document.getElementById("tutorial-target").textContent = `CHART 0${state.level + 2} OPEN`;
      document.getElementById("tutorial-hint").textContent = tutorial.feedback || "Training complete.";
      return;
    }
    document.getElementById("tutorial-station").textContent = `${stationName} 0${tutorial.current + 1} / 0${count}`;
    document.getElementById("tutorial-target").textContent = `NEEDLE → ${String(station.bearing).padStart(3, "0")}°`;
    document.getElementById("tutorial-hint").textContent = now < tutorial.feedbackUntil
      ? tutorial.feedback
      : state.navigation.active
        ? "Navigate to the chart arrow · then align and pulse"
        : "Set bearing within 8° · aim for Perfect or Good";
  }

  function presentResults(accuracy, baseScore, speedBonus, accuracyBonus, unlockLabel, completionText, chartLabel) {
    const resultTime = Math.max(0, Math.ceil(state.timer));
    document.getElementById("results-score").textContent = String(state.rhythm.score).padStart(5, "0");
    const bestScore = state.highScores[state.level] || 0;
    const record = document.getElementById("results-record");
    record.textContent = `CHART BEST · ${String(bestScore).padStart(5, "0")}`;
    record.classList.toggle("is-record", state.rhythm.score > 0 && state.rhythm.score >= bestScore);
    document.getElementById("results-time").textContent = `${String(Math.floor(resultTime / 60)).padStart(2, "0")}:${String(resultTime % 60).padStart(2, "0")}`;
    document.getElementById("results-accuracy").textContent = `${accuracy}%`;
    document.getElementById("results-base-score").textContent = String(baseScore).padStart(5, "0");
    document.getElementById("results-speed-bonus").textContent = `+${speedBonus}`;
    document.getElementById("results-accuracy-bonus").textContent = `+${accuracyBonus}`;
    document.getElementById("results-combo").textContent = String(state.rhythm.bestCombo).padStart(2, "0");
    document.getElementById("results-grades").textContent = `${state.rhythm.perfect} PERFECT · ${state.rhythm.good} GOOD · ${state.rhythm.misses} MISS`;
    document.getElementById("results-unlock-label").textContent = unlockLabel;
    document.getElementById("results-completion").textContent = completionText;
    const resultsPanel = document.getElementById("results-panel");
    resultsPanel.setAttribute("aria-label", chartLabel);
    resultsPanel.hidden = false;
    document.getElementById("game-message").classList.add("results-mode");
    resultsPanel.classList.remove("is-revealing");
    void resultsPanel.offsetWidth;
    resultsPanel.classList.add("is-revealing");
  }

  function finishTutorial(now) {
    const isChartTwo = state.level === 1;
    const accuracy = state.rhythm.attempts
      ? Math.round(state.rhythm.qualityTotal / state.rhythm.attempts)
      : 100;
    const baseScore = state.rhythm.score;
    const speedBonus = Math.ceil(state.timer) * (isChartTwo ? 8 : 5);
    const accuracyBonus = isChartTwo ? accuracy * 10 : 0;
    state.rhythm.score += speedBonus + accuracyBonus;
    state.won = true;
    state.scene = "complete";
    markLevelComplete(state.level);
    recordHighScore(state.level, state.rhythm.score);
    state.tutorial.feedback = `${state.tutorial.beginner ? "ALL THREE PINS" : "FIVE-NODE CIRCUIT"} SET · +${speedBonus} TIME BONUS`;
    updateHud();
    updateTutorialHud(now);
    updateRhythmHud(now);
    const nextChart = levels[state.level + 1];
    const completionCopy = state.tutorial.beginner
      ? ["TRAINING COMPLETE", "Three pins set."]
      : ["CHART 02 COMPLETE", "Circuit connected."];
    if (isChartTwo) {
      state.completion.active = true;
      state.completion.startedAt = now;
      showMessage("CHART 02 COMPLETE", "Five pins locked.", `The circuit is secure. Chart 03 — ${nextChart.name} — is now unlocked.`, "VIEW CHART SELECT", false);
      presentResults(accuracy, baseScore, speedBonus, accuracyBonus, "CHART 03 OPEN", "FIVE PINS LOCKED", "Chart 02 results");
      document.getElementById("message-action").dataset.goToLevels = "true";
      playSignal([660, 880, 1100, 1320]);
      return;
    }
    showMessage(completionCopy[0], completionCopy[1], `Score ${state.rhythm.score}. Chart 0${state.level + 2} — ${nextChart.name} — is now unlocked.`, "OPEN CHART SELECT", false);
    document.getElementById("message-action").dataset.goToLevels = "true";
    playSignal([660, 880, 1100]);
  }

  function failTutorial() {
    state.won = false;
    state.scene = "complete";
    const noun = state.tutorial.beginner ? "pin locks" : "nodes";
    showMessage("LOCKDOWN FAILED", "The tide ran out.", `Score ${state.rhythm.score}. ${state.tutorial.current} of ${state.tutorial.stations.length} ${noun} secured. Reset the chart and try again.`, "RETRY CHART", false);
    playSignal([330, 260]);
  }

  function updateGame(dt) {
    if (state.scene !== "playing") return;
    const now = performance.now();
    updateStorm(now, dt);
    if (state.scene !== "playing") return;
    updateRapidStationWindow(now);
    state.energy = Math.min(100, state.energy + dt * 12);
    const rotate = (state.keys.has("e") ? 1 : 0) - (state.keys.has("q") ? 1 : 0);
    if (rotate) rotateBearing(rotate * 105 * dt);
    updateRhythmHud(now);
    state.timer -= dt;
    if (state.timer <= 0) {
      state.timer = 0;
      updateHud();
      if (state.tutorial.active) failTutorial();
      else endGame(false);
      return;
    }
    if (state.tutorial.active && state.level === 0) {
      updateHud();
      updateTutorialHud(now);
      updateRigHud(now);
      return;
    }
    const boat = state.boat;
    const speedFactor = state.difficulty === "rough" ? 1.3 : state.difficulty === "calm" ? .75 : 1;
    const turn = state.keys.has("ArrowLeft") || state.keys.has("a") || state.touch.has("left") ? -1 : state.keys.has("ArrowRight") || state.keys.has("d") || state.touch.has("right") ? 1 : 0;
    const thrust = state.keys.has("ArrowUp") || state.keys.has("w") || state.touch.has("up") ? 1 : state.keys.has("ArrowDown") || state.keys.has("s") || state.touch.has("down") ? -.55 : 0;
    const level = levels[state.level];
    let magneticX = 0, magneticY = 0;
    const fieldStrength = now < state.fieldDisruptedUntil ? .14 : 1;
    level.buoys.forEach(([x, y]) => {
      const dx = x * state.width - boat.x, dy = y * state.height - boat.y, distance = Math.max(30, Math.hypot(dx, dy));
      magneticX += dx / distance / distance * 100 * fieldStrength;
      magneticY += dy / distance / distance * 100 * fieldStrength;
    });
    boat.angle += turn * dt * 2.3;
    boat.angle += Math.sin(state.elapsed * .9) * (state.difficulty === "rough" ? .25 : .1) * dt;
    if (state.level === 2) {
      const surface = getFrictionZone(boat.x, boat.y);
      const frictionBlend = getFrictionBlend(now);
      let drag = 2.6 + (.035 - 2.6) * frictionBlend;
      let acceleration = 72 + (82 - 72) * frictionBlend;
      let maxSpeed = (56 + (130 - 56) * frictionBlend) * speedFactor;
      if (surface.type === "high") {
        drag = Math.max(drag, 2.6);
        acceleration = Math.min(acceleration, 72);
        maxSpeed = Math.min(maxSpeed, 56 * speedFactor);
      } else if (surface.type === "zero") {
        drag = Math.min(drag, .035);
        acceleration = Math.max(acceleration, 82);
        maxSpeed = Math.max(maxSpeed, 130 * speedFactor);
      }
      boat.vx += Math.cos(boat.angle) * thrust * acceleration * speedFactor * dt + magneticX * dt;
      boat.vy += Math.sin(boat.angle) * thrust * acceleration * speedFactor * dt + magneticY * dt;
      const damping = Math.exp(-drag * dt);
      boat.vx *= damping;
      boat.vy *= damping;
      boat.speed = Math.hypot(boat.vx, boat.vy);
      if (boat.speed > maxSpeed) {
        const scale = maxSpeed / boat.speed;
        boat.vx *= scale;
        boat.vy *= scale;
        boat.speed = maxSpeed;
      }
    } else if (state.level === 4) {
      const surface = getFrictionZone(boat.x, boat.y);
      const zeroMode = state.frictionMode === "zero";
      const acceleration = (zeroMode ? 104 : 78) * speedFactor;
      const drag = zeroMode ? .14 : 1.15;
      const dashing = now < state.dash.activeUntil;
      const maxSpeed = (dashing ? 235 : zeroMode ? 142 : 98) * speedFactor;
      const surfaceFactor = surface.type === "zero" ? 1.14 : surface.type === "high" ? .88 : 1;
      boat.vx += Math.cos(boat.angle) * thrust * acceleration * surfaceFactor * dt + magneticX * dt;
      boat.vy += Math.sin(boat.angle) * thrust * acceleration * surfaceFactor * dt + magneticY * dt;

      const engineDx = state.width * .5 - boat.x, engineDy = state.height * .5 - boat.y;
      const engineDistance = Math.max(50, Math.hypot(engineDx, engineDy));
      const enginePull = Math.min(42, 3200 / engineDistance);
      boat.vx += engineDx / engineDistance * enginePull * dt;
      boat.vy += engineDy / engineDistance * enginePull * dt;

      const safeZone = getStormSafeZone(boat.x, boat.y);
      const windStrength = state.storm.windStrength * (safeZone ? .28 : 1);
      boat.vx += Math.cos(state.storm.windAngle) * windStrength * dt;
      boat.vy += Math.sin(state.storm.windAngle) * windStrength * dt;
      const damping = Math.exp((dashing ? -.08 : -drag) * dt);
      boat.vx *= damping;
      boat.vy *= damping;
      boat.speed = Math.hypot(boat.vx, boat.vy);
      if (boat.speed > maxSpeed) {
        const ratio = maxSpeed / boat.speed;
        boat.vx *= ratio;
        boat.vy *= ratio;
        boat.speed = maxSpeed;
      }
    } else {
      const stormFrictionFactor = state.level === 3
        ? state.frictionMode === "zero" ? 1.18 : .78
        : 1;
      boat.speed = Math.max(-35, Math.min(115 * speedFactor * stormFrictionFactor, boat.speed + thrust * 82 * dt * stormFrictionFactor));
      boat.speed *= Math.pow(state.level === 3 && state.frictionMode === "zero" ? .968 : .982, dt * 60);
    }
    let docking = false;
    if (state.navigation.active) {
      const activeStation = state.tutorial.stations[state.tutorial.current];
      if (activeStation) {
        const target = getTutorialStationPosition(activeStation);
        docking = Math.hypot(target.x - boat.x, target.y - boat.y) <= getNavigationStationRange() * 1.35;
        if (docking) boat.speed *= Math.pow(.025, dt);
      }
    }
    const oldX = boat.x, oldY = boat.y;
    const current = state.navigation.active ? getCurrentDrift(boat.x, boat.y) : { x: 0, y: 0 };
    const currentScale = docking ? .18 : 1;
    if (state.level === 2 || state.level === 4) {
      boat.x += boat.vx * dt;
      boat.y += boat.vy * dt;
    } else {
      let stormWindX = 0, stormWindY = 0;
      if (state.level === 3) {
        const safeZone = getStormSafeZone(boat.x, boat.y);
        const strength = state.storm.windStrength * (safeZone ? .35 : 1);
        stormWindX = Math.cos(state.storm.windAngle) * strength;
        stormWindY = Math.sin(state.storm.windAngle) * strength;
      }
      boat.x += Math.cos(boat.angle) * boat.speed * dt + magneticX * dt + current.x * dt * currentScale + stormWindX * dt;
      boat.y += Math.sin(boat.angle) * boat.speed * dt + magneticY * dt + current.y * dt * currentScale + stormWindY * dt;
    }
    if (state.level === 3) {
      const stormHazard = getStormHazardCollision(boat.x, boat.y);
      if (stormHazard) {
        applyStormCollision(now, stormHazard, oldX, oldY);
      } else {
        state.storm.collisionContact = false;
      }
    }
    if (state.level === 4) {
      const finalHazard = getFinalCollision(boat.x, boat.y);
      const margin = 28;
      if (finalHazard) {
        applyFinalCollision(now, finalHazard, oldX, oldY);
      } else if (boat.x < margin || boat.x > state.width - margin || boat.y < margin || boat.y > state.height - margin) {
        applyFinalCollision(now, { label: "CHART EDGE" }, oldX, oldY);
      }
    }
    if (state.navigation.active) {
      if (isChartTwoCollision(boat.x, boat.y)) {
        boat.x = oldX;
        boat.y = oldY;
        if (!state.navigation.collisionContact) applyNavigationCollision(now);
        state.navigation.collisionContact = true;
      } else {
        state.navigation.collisionContact = false;
      }
    } else if (state.level !== 4) {
      const blockedGate = state.level === 2 ? getFrictionGateCollision(oldX, oldY, boat.x, boat.y, now) : null;
      if (blockedGate) {
        boat.x = oldX;
        const gateY = blockedGate.gate.y * state.height;
        boat.y = oldY + (oldY < gateY ? -2 : 2);
        boat.vx *= -.18;
        boat.vy *= -.18;
        boat.speed = Math.hypot(boat.vx, boat.vy);
        state.frictionFeedback = !blockedGate.pinArmed
          ? `GATE ${blockedGate.index + 1} SEALED · SET PIN 0${blockedGate.index + 1}`
          : !blockedGate.inOpening
            ? `GATE ${blockedGate.index + 1} · ALIGN WITH MARKED OPENING`
            : `GATE ${blockedGate.index + 1} · ${blockedGate.gate.mode.toUpperCase()} MODE REQUIRED`;
        state.frictionFeedbackUntil = now + 1400;
      } else {
        const blockedObject = state.level === 2 ? getSlidingObjectCollision(boat.x, boat.y, now) : null;
        if (blockedObject) {
          boat.x = oldX;
          boat.y = oldY;
          boat.vx *= -.22;
          boat.vy *= -.22;
          boat.speed = Math.hypot(boat.vx, boat.vy);
          state.frictionFeedback = isFrictionModeReady(blockedObject.clearMode, now)
            ? `${blockedObject.label} SLIDING · HOLD CLEAR`
            : `${blockedObject.label} BLOCKS THE CHANNEL · F FOR ${blockedObject.clearMode.toUpperCase()}`;
          state.frictionFeedbackUntil = now + 1300;
        } else {
          const margin = 30;
          if (boat.x < margin || boat.x > state.width - margin || boat.y < margin || boat.y > state.height - margin) { handleCollisionFailure(now); return; }
          const normalizedY = boat.y / state.height;
          const leftShore = shorelineX(shorelines.left, normalizedY) * state.width;
          const rightShore = shorelineX(shorelines.right, normalizedY) * state.width;
          if (boat.x < leftShore + 8 || boat.x > rightShore - 8) { handleCollisionFailure(now); return; }
          for (const [x, y] of level.rocks) {
            if (Math.hypot(boat.x - x * state.width, boat.y - y * state.height) < 19) { handleCollisionFailure(now); return; }
          }
          const islandScale = Math.min(state.width, state.height);
          for (const island of islands) {
            const islandX = island.x * state.width, islandY = island.y * state.height;
            if (Math.hypot(boat.x - islandX, boat.y - islandY) < island.radius * islandScale * .76 + 8) { handleCollisionFailure(now); return; }
          }
        }
      }
    }
    const goalX = level.goal[0] * state.width, goalY = level.goal[1] * state.height;
    if (Math.hypot(boat.x - goalX, boat.y - goalY) < 24) {
      if (state.level === 2 && state.frictionPinIndex < frictionPins.length) {
        state.frictionFeedback = `HARBOR SEALED · SET PIN 0${state.frictionPinIndex + 1}`;
        state.frictionFeedbackUntil = now + 1800;
        boat.x = goalX;
        boat.y = goalY + 28;
        boat.vx = 0;
        boat.vy = 0;
      } else if (state.level === 3 && state.storm.stationIndex < stormStations.length) {
        state.storm.feedback = `HARBOR SEALED · SET PIN 0${state.storm.stationIndex + 1}`;
        state.storm.feedbackUntil = now + 1800;
        boat.x = goalX;
        boat.y = goalY - 28;
        boat.speed = 0;
      } else if (state.level === 4 && state.storm.finalStage < 3) {
        state.storm.feedback = state.storm.finalStage === 0
          ? `HARBOR SEALED · SET PIN 0${state.storm.finalPinIndex + 1}`
          : state.storm.finalStage === 1
            ? "HARBOR SEALED · SURVIVE THE STORM"
            : "HARBOR SEALED · COMPLETE THE CORE SEQUENCE";
        state.storm.feedbackUntil = now + 1800;
        boat.x = goalX - 28;
        boat.y = goalY + 28;
        boat.vx = 0;
        boat.vy = 0;
        boat.speed = 0;
      } else {
        endGame(true);
        return;
      }
    }
    updateHud();
    updateRigHud(now);
  }

  function updateHud() {
    const minutes = Math.floor(state.timer / 60).toString().padStart(2, "0");
    const seconds = Math.floor(state.timer % 60).toString().padStart(2, "0");
    document.getElementById("hud-timer").textContent = `${minutes}:${seconds}`;
    if (state.tutorial.active) {
      document.getElementById("physics-indicator").hidden = true;
      document.getElementById("course-distance").textContent = `${state.tutorial.current}/${state.tutorial.stations.length}`;
      if (state.navigation.active) {
        document.getElementById("course-hint").textContent = getNavigationHint(performance.now());
        updateBearingHud();
      }
      return;
    }
    const goal = levels[state.level].goal;
    const distance = Math.hypot(goal[0] * state.width - state.boat.x, goal[1] * state.height - state.boat.y);
    document.getElementById("course-distance").textContent = `${Math.round(distance / 8)} NM`;
    if (state.level === 2) {
      updateFrictionHud(performance.now());
    } else if (state.level === 3 || state.level === 4) {
      updateFrictionHud(performance.now());
      updateStormHud(performance.now());
    } else {
      document.getElementById("physics-indicator").hidden = true;
      document.getElementById("friction-toggle").hidden = true;
      document.getElementById("checkpoint-indicator").hidden = true;
    }
    updateBearingHud();
  }

  function frame(now) {
    const dt = Math.min((now - (state.lastTime || now)) / 1000, .05);
    state.lastTime = now;
    state.elapsed += dt;
    if (state.navigation.active && state.scene === "playing") state.navigation.elapsed += dt;
    updateGame(dt);
    resizeChart();
    requestAnimationFrame(frame);
  }

  function init() {
    loadSettings();
    loadProgress();
    loadHighScores();
    renderLevels();
    resize();
    window.addEventListener("resize", resize);
    if ("ResizeObserver" in window) {
      state.frameObserver = new ResizeObserver(resize);
      state.frameObserver.observe(gameFrame);
    }
    document.querySelectorAll("[data-screen]").forEach(button => button.addEventListener("click", () => {
      const target = button.dataset.screen;
      if (target === "play") startLevel(state.level);
      else showScreen(target);
    }));
    document.getElementById("pause-button").addEventListener("click", pauseGame);
    document.getElementById("message-restart").addEventListener("click", () => startLevel(state.level));
    document.getElementById("pulse-button").addEventListener("click", activatePulse);
    document.getElementById("dash-button").addEventListener("click", activateDash);
    document.getElementById("friction-toggle").addEventListener("click", switchFrictionMode);
    document.querySelectorAll("[data-needle-turn]").forEach(button => button.addEventListener("click", () => {
      rotateBearing(Number(button.dataset.needleTurn) * 5);
    }));
    document.getElementById("message-action").addEventListener("click", event => {
      const action = event.currentTarget;
      if (state.tutorial.briefing) {
        state.tutorial.briefing = false;
        state.rhythm.startedAt = performance.now();
        state.scene = "playing";
        document.getElementById("game-message").hidden = true;
        state.lastTime = state.rhythm.startedAt;
        updateTutorialHud(state.rhythm.startedAt);
        updateRhythmHud(state.rhythm.startedAt);
        return;
      }
      if (action.dataset.goToLevels === "true") {
        showScreen("levels");
        return;
      }
      const resumable = action.dataset.resumable === "true";
      if (resumable) resumeGame();
      else if (state.won) startLevel((state.level + 1) % levels.length);
      else startLevel(state.level);
    });
    document.getElementById("message-menu").addEventListener("click", () => showScreen("menu"));
    document.getElementById("sound-toggle").addEventListener("click", () => {
      const input = document.getElementById("sound-setting");
      input.checked = !input.checked;
      saveSettings();
    });
    ["sound-setting", "motion-setting", "difficulty"].forEach(id => document.getElementById(id).addEventListener("change", saveSettings));
    document.addEventListener("keydown", event => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === " " && state.scene === "playing") {
        event.preventDefault();
        if (!event.repeat) activatePulse();
        return;
      }
      if (key === "f" && state.scene === "playing" && (state.level === 2 || state.level === 3 || state.level === 4)) {
        event.preventDefault();
        if (!event.repeat) switchFrictionMode();
        return;
      }
      if (event.key === "Shift" && state.scene === "playing") {
        event.preventDefault();
        if (!event.repeat) activateDash();
        return;
      }
      if (state.scene === "playing" && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "q", "e"].includes(key)) event.preventDefault();
      state.keys.add(key);
      if (key === "Escape" && state.scene === "playing") pauseGame();
      else if (key === "Escape" && state.scene === "paused" && document.getElementById("message-kicker").textContent === "VOYAGE PAUSED") {
        resumeGame();
      }
    });
    document.addEventListener("keyup", event => state.keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
    document.querySelectorAll("[data-control]").forEach(button => {
      const control = button.dataset.control;
      button.addEventListener("pointerdown", event => { event.preventDefault(); state.touch.add(control); button.setPointerCapture(event.pointerId); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => button.addEventListener(type, () => state.touch.delete(control)));
    });
    window.setTimeout(() => {
      loadingProgress.style.width = "100%";
      window.setTimeout(() => {
        loadingScreen.classList.add("is-done");
        showScreen("menu");
        state.lastTime = performance.now();
      }, 230);
    }, 850);
    requestAnimationFrame(frame);
  }

  let loading = 0;
  const loadingTimer = window.setInterval(() => {
    loading = Math.min(loading + 9, 88);
    loadingProgress.style.width = `${loading}%`;
  }, 85);
  window.setTimeout(() => window.clearInterval(loadingTimer), 900);
  init();
})();
