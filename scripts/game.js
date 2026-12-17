(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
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
    { name: "North Channel", region: "PUGET SOUND · 01", difficulty: "CALM WATERS", start: [.34,.79], goal: [.66,.2], rocks: [[.39,.65],[.53,.39],[.7,.51]], buoys: [[.55,.59],[.28,.32]] },
    { name: "Widow's Reach", region: "SALISH SEA · 02", difficulty: "CROSS-CURRENT", start: [.34,.82], goal: [.66,.18], rocks: [[.29,.62],[.42,.43],[.55,.68],[.73,.39]], buoys: [[.33,.31],[.67,.59],[.51,.27]] },
    { name: "Blackwater Cut", region: "OUTER COAST · 03", difficulty: "HEAVY ANOMALY", start: [.34,.84], goal: [.66,.17], rocks: [[.27,.68],[.39,.47],[.53,.71],[.63,.37],[.76,.58]], buoys: [[.34,.3],[.58,.53],[.76,.28]] },
    { name: "The Narrows", region: "COLUMBIA BAR · 04", difficulty: "TIGHT CHANNEL", start: [.34,.19], goal: [.66,.83], rocks: [[.42,.36],[.44,.43],[.56,.59],[.68,.78]], buoys: [[.4,.72],[.58,.32]] },
    { name: "Dead Reckoning", region: "CAPE FLATTERY · 05", difficulty: "NO SAFE BEARING", start: [.34,.78], goal: [.66,.22], rocks: [[.3,.55],[.43,.28],[.53,.68],[.67,.39],[.76,.62]], buoys: [[.24,.3],[.49,.47],[.73,.25],[.64,.77]] },
    { name: "Last Light", region: "OPEN PACIFIC · 06", difficulty: "FINAL PASSAGE", start: [.34,.18], goal: [.66,.82], rocks: [[.3,.38],[.43,.67],[.52,.3],[.64,.52],[.76,.69]], buoys: [[.25,.68],[.45,.44],[.68,.29],[.76,.59]] }
  ];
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
    boat: { x: 0, y: 0, angle: -Math.PI / 4, speed: 0 },
    keys: new Set(), touch: new Set(), timer: 90, lastTime: 0, elapsed: 0,
    motionReduced: false, sound: true, difficulty: "standard", won: false, audioContext: null,
    bearing: 0, energy: 100, cooldownUntil: 0, cooldownDuration: 2600,
    pulseStartedAt: 0, fieldDisruptedUntil: 0, pulseFeedbackUntil: 0
  };
  const storageKey = "azimuth-settings";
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
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = rect.width;
    state.height = rect.height;
    canvas.width = Math.round(rect.width * state.dpr);
    canvas.height = Math.round(rect.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    if (state.scene === "playing" && state.boat.x === 0) setBoatAtStart();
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
    if (name === "play") {
      document.getElementById("game-message").hidden = true;
      if (state.boat.x === 0 || state.won) startLevel(state.level);
    }
  }

  function renderLevels() {
    const grid = document.getElementById("level-grid");
    grid.replaceChildren();
    levels.forEach((level, index) => {
      const button = document.createElement("button");
      button.className = "level-card";
      button.type = "button";
      button.innerHTML = `<span class="level-index">CHART 0${index + 1}</span><strong>${level.name}</strong><small>${level.region}</small>`;
      button.addEventListener("click", () => {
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
  }

  function startLevel(index) {
    state.level = index;
    state.timer = state.difficulty === "calm" ? 120 : state.difficulty === "rough" ? 65 : 90;
    state.won = false;
    state.energy = 100;
    state.cooldownUntil = 0;
    state.pulseStartedAt = 0;
    state.fieldDisruptedUntil = 0;
    state.pulseFeedbackUntil = 0;
    setBoatAtStart();
    document.getElementById("hud-level").textContent = `0${index + 1} / ${levels[index].name.toUpperCase()}`;
    document.getElementById("game-message").hidden = true;
    showScreen("play");
    state.scene = "playing";
    state.lastTime = performance.now();
    updateHud();
    playSignal([660, 880]);
  }

  function pauseGame() {
    if (state.scene !== "playing") return;
    state.scene = "paused";
    showMessage("VOYAGE PAUSED", "Hold position", "The chart room is standing by.", "▶  RESUME VOYAGE", true);
  }

  function showMessage(kicker, title, copy, action, resumable) {
    document.getElementById("message-kicker").textContent = kicker;
    document.getElementById("message-title").textContent = title;
    document.getElementById("message-copy").textContent = copy;
    document.getElementById("message-action").innerHTML = `<span>▶</span> ${action.replace(/^▶\s*/, "")}`;
    document.getElementById("message-action").dataset.resumable = String(resumable);
    document.getElementById("game-message").hidden = false;
    state.scene = "paused";
  }

  function endGame(won) {
    state.won = won;
    showMessage(won ? "PASSAGE COMPLETE" : "VOYAGE LOST", won ? "Harbor in sight" : "The sea has claimed the passage", won ? "Your crew is safely ashore. The next chart is ready when you are." : "The channel is unforgiving. Plot a new course and try again.", won ? "SAIL NEXT CHART" : "RETRY CHART", false);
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
    if (state.scene === "playing" || state.scene === "paused") drawLevel();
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
    drawPulseEffect();
    drawBoat();
    ctx.restore();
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
    ctx.strokeStyle = "#b9e8ca";
    ctx.shadowColor = "#8ee4c2";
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
    document.getElementById("compass-needle").style.transform = `rotate(${state.bearing}deg)`;
    document.getElementById("bearing-value").textContent = `${(Math.round(state.bearing) % 360).toString().padStart(3, "0")}°`;
  }

  function updateRigHud(now) {
    const panel = document.querySelector(".solenoid-panel");
    const cooldownRemaining = Math.max(0, state.cooldownUntil - now);
    const ready = cooldownRemaining === 0 && state.energy >= 30;
    const energy = Math.max(0, Math.min(100, state.energy));
    const cooldownProgress = state.cooldownUntil ? 1 - cooldownRemaining / state.cooldownDuration : 1;
    document.getElementById("energy-value").textContent = `${Math.floor(energy)}%`;
    document.getElementById("energy-fill").style.width = `${energy}%`;
    document.getElementById("cooldown-fill").style.width = `${Math.max(0, Math.min(100, cooldownProgress * 100))}%`;
    document.getElementById("cooldown-value").textContent = cooldownRemaining > 0
      ? `${(cooldownRemaining / 1000).toFixed(1)}s`
      : ready ? "READY" : "CHARGING";
    const pulseStatus = document.getElementById("pulse-status");
    if (now < state.pulseFeedbackUntil) pulseStatus.textContent = "FIELD DISRUPTED";
    else pulseStatus.textContent = ready ? "COIL READY" : "COIL RECHARGING";
    panel.classList.toggle("is-cooling", !ready && energy >= 30);
    panel.classList.toggle("is-low", energy < 30);
    const button = document.getElementById("pulse-button");
    button.disabled = !ready;
    button.classList.toggle("is-fired", now < state.pulseFeedbackUntil);
    button.setAttribute("aria-label", ready ? "Fire magnetic pulse with Space" : "Solenoid recharging");
  }

  function activatePulse() {
    if (state.scene !== "playing") return;
    const now = performance.now();
    if (now < state.cooldownUntil || state.energy < 30) return;
    state.energy -= 30;
    state.cooldownUntil = now + state.cooldownDuration;
    state.pulseStartedAt = now;
    state.fieldDisruptedUntil = now + 1300;
    state.pulseFeedbackUntil = now + 650;
    state.boat.angle = (state.bearing - 90) * Math.PI / 180;
    state.boat.speed = Math.max(state.boat.speed, 32);
    updateRigHud(now);
    playSignal([180, 360, 540]);
  }

  function updateGame(dt) {
    if (state.scene !== "playing") return;
    const now = performance.now();
    state.energy = Math.min(100, state.energy + dt * 12);
    const rotate = (state.keys.has("e") ? 1 : 0) - (state.keys.has("q") ? 1 : 0);
    if (rotate) rotateBearing(rotate * 105 * dt);
    state.timer -= dt;
    if (state.timer <= 0) { state.timer = 0; updateHud(); endGame(false); return; }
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
    boat.speed = Math.max(-35, Math.min(115 * speedFactor, boat.speed + thrust * 82 * dt));
    boat.speed *= Math.pow(.982, dt * 60);
    boat.x += Math.cos(boat.angle) * boat.speed * dt + magneticX * dt;
    boat.y += Math.sin(boat.angle) * boat.speed * dt + magneticY * dt;
    const margin = 30;
    if (boat.x < margin || boat.x > state.width - margin || boat.y < margin || boat.y > state.height - margin) { endGame(false); return; }
    const normalizedY = boat.y / state.height;
    const leftShore = shorelineX(shorelines.left, normalizedY) * state.width;
    const rightShore = shorelineX(shorelines.right, normalizedY) * state.width;
    if (boat.x < leftShore + 8 || boat.x > rightShore - 8) { endGame(false); return; }
    for (const [x, y] of level.rocks) {
      if (Math.hypot(boat.x - x * state.width, boat.y - y * state.height) < 19) { endGame(false); return; }
    }
    const islandScale = Math.min(state.width, state.height);
    for (const island of islands) {
      const islandX = island.x * state.width, islandY = island.y * state.height;
      if (Math.hypot(boat.x - islandX, boat.y - islandY) < island.radius * islandScale * .76 + 8) { endGame(false); return; }
    }
    const goalX = level.goal[0] * state.width, goalY = level.goal[1] * state.height;
    if (Math.hypot(boat.x - goalX, boat.y - goalY) < 24) { endGame(true); return; }
    updateHud();
    updateRigHud(now);
  }

  function updateHud() {
    const minutes = Math.floor(state.timer / 60).toString().padStart(2, "0");
    const seconds = Math.floor(state.timer % 60).toString().padStart(2, "0");
    document.getElementById("hud-timer").textContent = `${minutes}:${seconds}`;
    const goal = levels[state.level].goal;
    const distance = Math.hypot(goal[0] * state.width - state.boat.x, goal[1] * state.height - state.boat.y);
    document.getElementById("course-distance").textContent = `${Math.round(distance / 8)} NM`;
    updateBearingHud();
  }

  function frame(now) {
    const dt = Math.min((now - (state.lastTime || now)) / 1000, .05);
    state.lastTime = now;
    state.elapsed += dt;
    updateGame(dt);
    resizeChart();
    requestAnimationFrame(frame);
  }

  function init() {
    loadSettings();
    renderLevels();
    resize();
    window.addEventListener("resize", resize);
    document.querySelectorAll("[data-screen]").forEach(button => button.addEventListener("click", () => {
      const target = button.dataset.screen;
      if (target === "play") startLevel(state.level);
      else showScreen(target);
    }));
    document.getElementById("pause-button").addEventListener("click", pauseGame);
    document.getElementById("pulse-button").addEventListener("click", activatePulse);
    document.querySelectorAll("[data-needle-turn]").forEach(button => button.addEventListener("click", () => {
      rotateBearing(Number(button.dataset.needleTurn) * 5);
    }));
    document.getElementById("message-action").addEventListener("click", event => {
      const resumable = event.currentTarget.dataset.resumable === "true";
      if (resumable) { state.scene = "playing"; document.getElementById("game-message").hidden = true; state.lastTime = performance.now(); }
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
      if (state.scene === "playing" && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "q", "e"].includes(key)) event.preventDefault();
      state.keys.add(key);
      if (key === "Escape" && state.scene === "playing") pauseGame();
      else if (key === "Escape" && state.scene === "paused" && document.getElementById("message-kicker").textContent === "VOYAGE PAUSED") {
        state.scene = "playing"; document.getElementById("game-message").hidden = true; state.lastTime = performance.now();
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
