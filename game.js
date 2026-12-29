(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const levelLabelEl = document.getElementById("level-label");
  const scoreEl = document.getElementById("score");
  const tempoLabelEl = document.getElementById("tempo-label");
  const timerLabelEl = document.getElementById("timer-label");
  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");
  const overlayEl = document.getElementById("overlay");
  const overlayTitleEl = document.getElementById("overlay-title");
  const overlaySubtitleEl = document.getElementById("overlay-subtitle");
  const startBtn = document.getElementById("start-btn");

  const GAME_STATE = {
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    GAME_OVER: "GAME_OVER",
  };

  const state = {
    current: GAME_STATE.MENU,
    level: 1,
    score: 0,
    playTime: 0,
    lastTime: 0,
    elapsed: 0,
  };

  const keys = new Set();

  const GROUND_Y = canvas.height - 64;
  const GRAVITY = 1500;
  const JUMP_FORCE = -620;

  const LEVELS = {
    1: {
      timeLimit: 60,
      tempos: [
        { name: "ADAGIO", bpm: 60 },
        { name: "ANDANTE", bpm: 78 },
        { name: "ALLEGRO", bpm: 104 },
        { name: "ANDANTE", bpm: 78 },
      ],
      platforms: [
        { x: 90, y: 435, baseX: 90, baseY: 435, width: 160, height: 14, accent: "#e11d48", ampX: 55, ampY: 0, dir: 1, rhythm: 1, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 550, y: 435, baseX: 550, baseY: 435, width: 160, height: 14, accent: "#2563eb", ampX: 55, ampY: 18, dir: -1, rhythm: 1, dx: 0, dy: 0, unstable: false },
        { x: 310, y: 335, baseX: 310, baseY: 335, width: 180, height: 14, accent: "#d97706", ampX: 0, ampY: 26, dir: 1, rhythm: 0.5, dx: 0, dy: 0, unstable: false },
        { x: 130, y: 235, baseX: 130, baseY: 235, width: 150, height: 14, accent: "#059669", ampX: 65, ampY: 0, dir: -1, rhythm: 1.5, dx: 0, dy: 0, unstable: false },
        { x: 520, y: 235, baseX: 520, baseY: 235, width: 150, height: 14, accent: "#9333ea", ampX: 25, ampY: 32, dir: 1, rhythm: 2, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 330, y: 140, baseX: 330, baseY: 140, width: 140, height: 14, accent: "#fde047", ampX: 50, ampY: 0, dir: 1, rhythm: 2, dx: 0, dy: 0, unstable: false },
      ],
      shards: [
        { x: 170, y: 405, collected: false, color: "#38bdf8" },
        { x: 400, y: 305, collected: false, color: "#fbbf24" },
        { x: 205, y: 205, collected: false, color: "#34d399" },
        { x: 400, y: 105, collected: false, color: "#fde047", isGoal: true },
      ],
    },
    2: {
      timeLimit: 75,
      tempos: [
        { name: "ANDANTE", bpm: 84 },
        { name: "ALLEGRO", bpm: 112 },
        { name: "PRESTO", bpm: 132 },
        { name: "ALLEGRO", bpm: 112 },
      ],
      platforms: [
        // Split Left Lane
        { x: 60, y: 440, baseX: 60, baseY: 440, width: 130, height: 14, accent: "#e11d48", ampX: 45, ampY: 0, dir: 1, rhythm: 1, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 160, y: 345, baseX: 160, baseY: 345, width: 120, height: 14, accent: "#059669", ampX: 55, ampY: 0, dir: -1, rhythm: 1.5, dx: 0, dy: 0, unstable: false },
        { x: 70, y: 245, baseX: 70, baseY: 245, width: 120, height: 14, accent: "#38bdf8", ampX: 40, ampY: 20, dir: 1, rhythm: 2, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 125, y: 150, baseX: 125, baseY: 150, width: 110, height: 14, accent: "#fde047", ampX: 35, ampY: 0, dir: -1, rhythm: 1.5, dx: 0, dy: 0, unstable: false },
        // Split Right Lane
        { x: 610, y: 440, baseX: 610, baseY: 440, width: 130, height: 14, accent: "#2563eb", ampX: 45, ampY: 0, dir: -1, rhythm: 1, dx: 0, dy: 0, unstable: false },
        { x: 520, y: 345, baseX: 520, baseY: 345, width: 120, height: 14, accent: "#9333ea", ampX: 55, ampY: 0, dir: 1, rhythm: 1.5, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 610, y: 245, baseX: 610, baseY: 245, width: 120, height: 14, accent: "#d97706", ampX: 40, ampY: 20, dir: -1, rhythm: 2, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 565, y: 150, baseX: 565, baseY: 150, width: 110, height: 14, accent: "#fde047", ampX: 35, ampY: 0, dir: 1, rhythm: 1.5, dx: 0, dy: 0, unstable: false },
        // Center bridge
        { x: 340, y: 295, baseX: 340, baseY: 295, width: 120, height: 14, accent: "#f472b6", ampX: 0, ampY: 30, dir: 1, rhythm: 1, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
      ],
      shards: [
        { x: 180, y: 115, collected: false, color: "#fde047", isGoal: true },
        { x: 620, y: 115, collected: false, color: "#fde047", isGoal: true },
      ],
    },
    3: {
      timeLimit: 60,
      crumbleDuration: 1.2,
      beatShift: 6,
      tempos: [
        { name: "ALLEGRO", bpm: 116 },
        { name: "PRESTO", bpm: 140 },
        { name: "PRESTISSIMO", bpm: 164 },
        { name: "PRESTO", bpm: 140 },
      ],
      platforms: [
        { x: 75, y: 445, baseX: 75, baseY: 445, width: 115, height: 14, accent: "#f43f5e", ampX: 60, ampY: 16, dir: 1, rhythm: 1.5, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 610, y: 445, baseX: 610, baseY: 445, width: 115, height: 14, accent: "#3b82f6", ampX: 60, ampY: 16, dir: -1, rhythm: 2, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 340, y: 370, baseX: 340, baseY: 370, width: 115, height: 14, accent: "#f59e0b", ampX: 75, ampY: 22, dir: 1, rhythm: 1.5, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 140, y: 270, baseX: 140, baseY: 270, width: 110, height: 14, accent: "#10b981", ampX: 65, ampY: 24, dir: -1, rhythm: 2, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 550, y: 270, baseX: 550, baseY: 270, width: 110, height: 14, accent: "#a855f7", ampX: 65, ampY: 24, dir: 1, rhythm: 2.5, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
        { x: 345, y: 165, baseX: 345, baseY: 165, width: 110, height: 14, accent: "#fde047", ampX: 80, ampY: 18, dir: 1, rhythm: 2, dx: 0, dy: 0, unstable: false },
      ],
      shards: [
        { x: 400, y: 120, collected: false, color: "#fde047", isGoal: true },
      ],
    },
  };

  let TEMPO_STAGES = LEVELS[1].tempos;
  let platforms = LEVELS[1].platforms;
  let shards = LEVELS[1].shards;

  const metronome = {
    stageIndex: 0,
    tempoName: TEMPO_STAGES[0].name,
    bpm: TEMPO_STAGES[0].bpm,
    beatDuration: 60 / TEMPO_STAGES[0].bpm,
    timer: 0,
    beatCount: 0,
    pulse: 0,
    angle: 0,
  };

  const platforms = [
    { x: 90, y: 435, baseX: 90, baseY: 435, width: 160, height: 14, accent: "#e11d48", ampX: 55, ampY: 0, dir: 1, rhythm: 1, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
    { x: 550, y: 435, baseX: 550, baseY: 435, width: 160, height: 14, accent: "#2563eb", ampX: 55, ampY: 18, dir: -1, rhythm: 1, dx: 0, dy: 0, unstable: false },
    { x: 310, y: 335, baseX: 310, baseY: 335, width: 180, height: 14, accent: "#d97706", ampX: 0, ampY: 26, dir: 1, rhythm: 0.5, dx: 0, dy: 0, unstable: false },
    { x: 130, y: 235, baseX: 130, baseY: 235, width: 150, height: 14, accent: "#059669", ampX: 65, ampY: 0, dir: -1, rhythm: 1.5, dx: 0, dy: 0, unstable: false },
    { x: 520, y: 235, baseX: 520, baseY: 235, width: 150, height: 14, accent: "#9333ea", ampX: 25, ampY: 32, dir: 1, rhythm: 2, dx: 0, dy: 0, unstable: true, triggered: false, crumbleTimer: 0, crumbled: false, respawnTimer: 0 },
    { x: 330, y: 140, baseX: 330, baseY: 140, width: 140, height: 14, accent: "#fde047", ampX: 50, ampY: 0, dir: 1, rhythm: 2, dx: 0, dy: 0, unstable: false },
  ];

  const player = {
    x: canvas.width / 2 - 18,
    y: GROUND_Y - 48,
    width: 36,
    height: 48,
    vx: 0,
    vy: 0,
    maxSpeed: 340,
    accel: 2200,
    friction: 1800,
    facing: 1,
    onGround: true,
    scaleX: 1,
    scaleY: 1,
    runTime: 0,
    color: "#fef08a",
  };

  const shards = [
    { x: 170, y: 405, collected: false, color: "#38bdf8" },
    { x: 400, y: 305, collected: false, color: "#fbbf24" },
    { x: 205, y: 205, collected: false, color: "#34d399" },
    { x: 400, y: 105, collected: false, color: "#fde047", isGoal: true },
  ];

  const ROSE_PALETTE = [
    ["#e11d48", "#881337"], // Ruby
    ["#2563eb", "#1e3a8a"], // Sapphire
    ["#d97706", "#78350f"], // Amber Gold
    ["#059669", "#064e3b"], // Emerald
    ["#9333ea", "#4c1d95"], // Amethyst
    ["#0891b2", "#164e63"], // Turquoise
  ];

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function setGameState(nextState) {
    state.current = nextState;
    pauseBtn.textContent = nextState === GAME_STATE.PAUSED ? "Resume" : "Pause";

    if (nextState === GAME_STATE.PLAYING) {
      overlayEl.classList.add("hidden");
    } else {
      overlayEl.classList.remove("hidden");
      if (nextState === GAME_STATE.MENU) {
        overlayTitleEl.textContent = "2D HTML5 Game";
        overlaySubtitleEl.textContent =
          "Use A/D or Left/Right to move, W/Up/Space to jump. Press P or Esc to pause.";
        startBtn.textContent = "Start Game";
      } else if (nextState === GAME_STATE.PAUSED) {
        overlayTitleEl.textContent = "Paused";
        overlaySubtitleEl.textContent = "Press P, Esc, or click Resume to continue.";
        startBtn.textContent = "Resume";
      } else if (nextState === GAME_STATE.GAME_OVER) {
        overlayTitleEl.textContent = "Game Over";
        overlaySubtitleEl.textContent = `Final Score: ${state.score}`;
        startBtn.textContent = "Play Again";
      }
    }
  }

  function addScore(points) {
    state.score += points;
    scoreEl.textContent = state.score;
  }

  function resetGame(targetLevel = state.level) {
    state.level = targetLevel;
    levelLabelEl.textContent = state.level;
    if (targetLevel === 1) {
      state.score = 0;
      scoreEl.textContent = state.score;
    }

    const levelData = LEVELS[state.level];
    state.playTime = levelData.timeLimit;
    timerLabelEl.textContent = formatTime(state.playTime);
    TEMPO_STAGES = levelData.tempos;
    platforms = levelData.platforms;
    shards = levelData.shards;
    metronome.stageIndex = 0;
    metronome.tempoName = TEMPO_STAGES[0].name;
    metronome.bpm = TEMPO_STAGES[0].bpm;
    metronome.beatDuration = 60 / TEMPO_STAGES[0].bpm;
    tempoLabelEl.textContent = `${metronome.tempoName} • ${metronome.bpm} BPM`;
    metronome.timer = 0;
    metronome.beatCount = 0;
    metronome.pulse = 0;
    metronome.angle = 0;
    for (const plat of platforms) {
      plat.x = plat.baseX;
      plat.y = plat.baseY;
      plat.dx = 0;
      plat.dy = 0;
      if (plat.unstable) {
        plat.triggered = false;
        plat.crumbleTimer = 0;
        plat.crumbled = false;
        plat.respawnTimer = 0;
      }
    }
    for (const shard of shards) {
      shard.collected = false;
    }
    player.x = canvas.width / 2 - player.width / 2;
    player.y = GROUND_Y - player.height;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
    player.scaleX = 1;
    player.scaleY = 1;
    player.runTime = 0;
  }

  function triggerLoss(reason) {
    setGameState(GAME_STATE.GAME_OVER);
    overlayTitleEl.textContent = "Level Failed";
    overlaySubtitleEl.textContent = `${reason} Score: ${state.score}`;
    startBtn.textContent = "Restart Level";
  }

  function startOrResume() {
    if (state.current === GAME_STATE.MENU) {
      resetGame(1);
      setGameState(GAME_STATE.PLAYING);
    } else if (state.current === GAME_STATE.GAME_OVER) {
      let nextLevel = state.level;
      if (startBtn.textContent === "Next Level") nextLevel = 2;
      else if (startBtn.textContent === "Emergency Challenge") nextLevel = 3;
      else if (startBtn.textContent === "Play Again") nextLevel = 1;
      resetGame(nextLevel);
      setGameState(GAME_STATE.PLAYING);
    } else if (state.current === GAME_STATE.PAUSED) {
      setGameState(GAME_STATE.PLAYING);
    }
  }

  function togglePause() {
    if (state.current === GAME_STATE.PLAYING) {
      setGameState(GAME_STATE.PAUSED);
    } else if (state.current === GAME_STATE.PAUSED) {
      setGameState(GAME_STATE.PLAYING);
    }
  }

  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    keys.add(key);

    if (key === "p" || key === "escape") {
      e.preventDefault();
      togglePause();
    } else if (key === " " || key === "arrowup" || key === "w") {
      if (state.current === GAME_STATE.PLAYING) {
        e.preventDefault();
        if (player.onGround) {
          player.vy = JUMP_FORCE;
          player.onGround = false;
          player.scaleX = 0.78;
          player.scaleY = 1.24;
        }
      }
    } else if (key === "enter" && state.current !== GAME_STATE.PLAYING) {
      startOrResume();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  startBtn.addEventListener("click", startOrResume);
  pauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", () => {
    resetGame(state.level);
    setGameState(GAME_STATE.PLAYING);
  });

  function updateMetronome(dt) {
    metronome.timer += dt;
    if (metronome.timer >= metronome.beatDuration) {
      metronome.timer -= metronome.beatDuration;
      metronome.beatCount += 1;
      metronome.pulse = 1;

      // Shift tempo every beatShift beats (8 by default, 6 in Emergency Challenge)
      const beatShift = LEVELS[state.level].beatShift || 8;
      if (metronome.beatCount % beatShift === 0) {
        metronome.stageIndex = (metronome.stageIndex + 1) % TEMPO_STAGES.length;
        const stage = TEMPO_STAGES[metronome.stageIndex];
        metronome.tempoName = stage.name;
        metronome.bpm = stage.bpm;
        metronome.beatDuration = 60 / stage.bpm;
        tempoLabelEl.textContent = `${metronome.tempoName} • ${metronome.bpm} BPM`;
      }
    }
    metronome.pulse = Math.max(0, metronome.pulse - dt * 3.5);

    // Smooth pendulum swing synchronized to the beat (1 full swing = 2 beats)
    const totalBeats = metronome.beatCount + metronome.timer / metronome.beatDuration;
    const cyclePhase = totalBeats * Math.PI;
    metronome.angle = Math.cos(cyclePhase) * 0.45;

    for (const plat of platforms) {
      const prevX = plat.x;
      const prevY = plat.y;
      const wave = Math.sin(cyclePhase * plat.rhythm);
      plat.x = plat.baseX + wave * plat.ampX * plat.dir;
      plat.y = plat.baseY + wave * plat.ampY * plat.dir;
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    }
  }

  function update(dt) {
    state.elapsed += dt;
    if (state.current !== GAME_STATE.PLAYING) return;

    state.playTime = Math.max(0, state.playTime - dt);
    timerLabelEl.textContent = formatTime(state.playTime);
    if (state.playTime <= 0) {
      triggerLoss("Time expired before reaching the Crown Shard!");
      return;
    }

    updateMetronome(dt);

    let moveDir = 0;
    if (keys.has("arrowleft") || keys.has("a")) moveDir -= 1;
    if (keys.has("arrowright") || keys.has("d")) moveDir += 1;

    if (moveDir !== 0) {
      player.facing = moveDir;
      player.vx += moveDir * player.accel * dt;
      player.vx = Math.max(-player.maxSpeed, Math.min(player.maxSpeed, player.vx));
      if (player.onGround) {
        player.runTime += dt * 14;
      }
    } else {
      const decel = player.friction * dt;
      if (Math.abs(player.vx) <= decel) {
        player.vx = 0;
      } else {
        player.vx -= Math.sign(player.vx) * decel;
      }
      player.runTime = 0;
    }

    // Apply gravity
    player.vy += GRAVITY * dt;

    const prevBottom = player.y + player.height;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    const newBottom = player.y + player.height;

    // Horizontal bounds
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    } else if (player.x > canvas.width - player.width) {
      player.x = canvas.width - player.width;
      player.vx = 0;
    }

    // Update unstable floor tiles
    for (const plat of platforms) {
      if (!plat.unstable) continue;
      if (plat.crumbled) {
        plat.respawnTimer += dt;
        if (plat.respawnTimer >= 3.5) {
          plat.crumbled = false;
          plat.triggered = false;
          plat.crumbleTimer = 0;
          plat.respawnTimer = 0;
        }
      } else if (plat.triggered) {
        const crumbleLimit = LEVELS[state.level].crumbleDuration || 2.0;
        plat.crumbleTimer += dt;
        if (plat.crumbleTimer >= crumbleLimit) {
          plat.crumbled = true;
          plat.respawnTimer = 0;
        }
      }
    }

    let landed = false;

    // One-way platform collisions (land when falling from above)
    if (player.vy >= 0) {
      for (const plat of platforms) {
        if (plat.crumbled) continue;
        const withinX =
          player.x + player.width > plat.x + 4 &&
          player.x < plat.x + plat.width - 4;
        if (withinX && prevBottom <= plat.y + 6 && newBottom >= plat.y) {
          if (!player.onGround && player.vy > 120) {
            player.scaleX = 1.22;
            player.scaleY = 0.8;
            // Award points for a successful jump onto a platform
            addScore(plat.unstable ? 25 : 15);
          }
          if (plat.unstable && !plat.triggered) {
            plat.triggered = true;
          }
          player.x += plat.dx;
          player.y = plat.y - player.height;
          player.vy = 0;
          landed = true;
          break;
        }
      }
    }

    // Ground collision + landing squash
    if (player.y >= GROUND_Y - player.height) {
      if (!player.onGround && player.vy > 120) {
        player.scaleX = 1.25;
        player.scaleY = 0.78;
      }
      player.y = GROUND_Y - player.height;
      player.vy = 0;
      landed = true;
    }

    player.onGround = landed;

    // Smoothly recover squash & stretch toward (1, 1)
    const recover = Math.min(1, dt * 12);
    player.scaleX += (1 - player.scaleX) * recover;
    player.scaleY += (1 - player.scaleY) * recover;

    // Collect Harmony Shards & check Level 1 Goal
    const pcx = player.x + player.width / 2;
    const pcy = player.y + player.height / 2;
    for (const shard of shards) {
      if (shard.collected) continue;
      const dist = Math.hypot(pcx - shard.x, pcy - shard.y);
      if (dist < 28) {
        shard.collected = true;
        addScore(shard.isGoal ? 500 : 100);
        if (shard.isGoal) {
          const allGoalsCollected = shards
            .filter((s) => s.isGoal)
            .every((s) => s.collected);
          if (allGoalsCollected) {
            // Level progression bonus
            addScore(state.level * 300);
            setGameState(GAME_STATE.GAME_OVER);
            if (state.level === 1) {
              overlayTitleEl.textContent = "Level 1 Complete!";
              overlaySubtitleEl.textContent = `You mastered the Symmetry-Shard Metronome! Score: ${state.score}`;
              startBtn.textContent = "Next Level";
            } else if (state.level === 2) {
              overlayTitleEl.textContent = "Level 2 Complete!";
              overlaySubtitleEl.textContent = `Dual Targets mastered! Ready for the Emergency Challenge? Score: ${state.score}`;
              startBtn.textContent = "Emergency Challenge";
            } else {
              overlayTitleEl.textContent = "Emergency Challenge Complete!";
              overlaySubtitleEl.textContent = `You conquered the misaligned rose window! Final Score: ${state.score}`;
              startBtn.textContent = "Play Again";
            }
          }
        }
      }
    }
  }

  const roseCache = document.createElement("canvas");
  roseCache.width = canvas.width;
  roseCache.height = canvas.height;
  const roseCtx = roseCache.getContext("2d");

  function makeGlassFill(targetCtx, cx, cy, r1, r2, lightColor, darkColor) {
    const grad = targetCtx.createRadialGradient(cx, cy, r1, cx, cy, r2);
    grad.addColorStop(0, lightColor);
    grad.addColorStop(1, darkColor);
    return grad;
  }

  function buildRoseWindowCache() {
    const cx = roseCache.width / 2;
    const cy = roseCache.height / 2;
    const maxR = Math.min(roseCache.width, roseCache.height) * 0.46;
    const leadColor = "#090a0f";

    // Outer stone & lead frame
    roseCtx.beginPath();
    roseCtx.arc(cx, cy, maxR + 10, 0, Math.PI * 2);
    roseCtx.fillStyle = "#11131c";
    roseCtx.fill();
    roseCtx.lineWidth = 4;
    roseCtx.strokeStyle = "#272a3a";
    roseCtx.stroke();

    // 1. Outer ring: 16 pointed lancet petals
    const outerSegments = 16;
    const rOuter = maxR;
    const rMid = maxR * 0.68;
    for (let i = 0; i < outerSegments; i++) {
      const a0 = (i / outerSegments) * Math.PI * 2;
      const a1 = ((i + 1) / outerSegments) * Math.PI * 2;
      const aMid = (a0 + a1) / 2;
      const [light, dark] = ROSE_PALETTE[i % ROSE_PALETTE.length];

      roseCtx.beginPath();
      roseCtx.moveTo(cx + Math.cos(a0) * rMid, cy + Math.sin(a0) * rMid);
      roseCtx.quadraticCurveTo(
        cx + Math.cos(a0) * (rOuter * 0.92),
        cy + Math.sin(a0) * (rOuter * 0.92),
        cx + Math.cos(aMid) * rOuter,
        cy + Math.sin(aMid) * rOuter
      );
      roseCtx.quadraticCurveTo(
        cx + Math.cos(a1) * (rOuter * 0.92),
        cy + Math.sin(a1) * (rOuter * 0.92),
        cx + Math.cos(a1) * rMid,
        cy + Math.sin(a1) * rMid
      );
      roseCtx.closePath();

      roseCtx.fillStyle = makeGlassFill(roseCtx, cx, cy, rMid, rOuter, light, dark);
      roseCtx.fill();
      roseCtx.lineWidth = 3;
      roseCtx.strokeStyle = leadColor;
      roseCtx.stroke();

      // Small circular jewel at each outer petal tip
      const jx = cx + Math.cos(aMid) * (rOuter * 0.84);
      const jy = cy + Math.sin(aMid) * (rOuter * 0.84);
      const [jLight, jDark] = ROSE_PALETTE[(i + 2) % ROSE_PALETTE.length];
      roseCtx.beginPath();
      roseCtx.arc(jx, jy, maxR * 0.045, 0, Math.PI * 2);
      roseCtx.fillStyle = makeGlassFill(roseCtx, jx, jy, 1, maxR * 0.045, jLight, jDark);
      roseCtx.fill();
      roseCtx.lineWidth = 2.5;
      roseCtx.strokeStyle = leadColor;
      roseCtx.stroke();
    }

    // 2. Middle ring: 16 geometric kite/diamond panes
    const rInner = maxR * 0.36;
    for (let i = 0; i < outerSegments; i++) {
      const a0 = (i / outerSegments) * Math.PI * 2;
      const a1 = ((i + 1) / outerSegments) * Math.PI * 2;
      const aMid = (a0 + a1) / 2;
      const [light, dark] = ROSE_PALETTE[(i + 3) % ROSE_PALETTE.length];

      roseCtx.beginPath();
      roseCtx.moveTo(cx + Math.cos(aMid) * rMid, cy + Math.sin(aMid) * rMid);
      roseCtx.lineTo(cx + Math.cos(a1) * (rMid * 0.78), cy + Math.sin(a1) * (rMid * 0.78));
      roseCtx.lineTo(cx + Math.cos(aMid) * rInner, cy + Math.sin(aMid) * rInner);
      roseCtx.lineTo(cx + Math.cos(a0) * (rMid * 0.78), cy + Math.sin(a0) * (rMid * 0.78));
      roseCtx.closePath();

      roseCtx.fillStyle = makeGlassFill(roseCtx, cx, cy, rInner, rMid, light, dark);
      roseCtx.fill();
      roseCtx.lineWidth = 3;
      roseCtx.strokeStyle = leadColor;
      roseCtx.stroke();
    }

    // 3. Inner ring: 8-pointed rosette
    const innerSegments = 8;
    const rCore = maxR * 0.16;
    for (let i = 0; i < innerSegments; i++) {
      const a0 = (i / innerSegments) * Math.PI * 2;
      const a1 = ((i + 1) / innerSegments) * Math.PI * 2;
      const [light, dark] = ROSE_PALETTE[(i * 2) % ROSE_PALETTE.length];

      roseCtx.beginPath();
      roseCtx.moveTo(cx + Math.cos(a0) * rCore, cy + Math.sin(a0) * rCore);
      roseCtx.lineTo(cx + Math.cos(a0) * rInner, cy + Math.sin(a0) * rInner);
      roseCtx.arc(cx, cy, rInner, a0, a1);
      roseCtx.lineTo(cx + Math.cos(a1) * rCore, cy + Math.sin(a1) * rCore);
      roseCtx.closePath();

      roseCtx.fillStyle = makeGlassFill(roseCtx, cx, cy, rCore, rInner, light, dark);
      roseCtx.fill();
      roseCtx.lineWidth = 3;
      roseCtx.strokeStyle = leadColor;
      roseCtx.stroke();
    }

    // 4. Central golden medallion
    roseCtx.beginPath();
    roseCtx.arc(cx, cy, rCore, 0, Math.PI * 2);
    roseCtx.fillStyle = makeGlassFill(roseCtx, cx, cy, 2, rCore, "#fde047", "#b45309");
    roseCtx.fill();
    roseCtx.lineWidth = 3.5;
    roseCtx.strokeStyle = leadColor;
    roseCtx.stroke();
  }

  buildRoseWindowCache();

  function drawRoseWindow() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const maxR = Math.min(canvas.width, canvas.height) * 0.46;
    const shimmer = 0.85 + 0.15 * Math.sin(state.elapsed * 1.2);

    // Ambient cathedral backlight behind the rose window
    const backdropGlow = ctx.createRadialGradient(cx, cy, maxR * 0.1, cx, cy, maxR * 1.18);
    backdropGlow.addColorStop(0, `rgba(251, 191, 36, ${0.18 * shimmer})`);
    backdropGlow.addColorStop(0.55, `rgba(99, 102, 241, ${0.12 * shimmer})`);
    backdropGlow.addColorStop(1, "rgba(6, 6, 11, 0)");
    ctx.fillStyle = backdropGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(roseCache, 0, 0);
  }

  function drawPlatforms() {
    for (const plat of platforms) {
      if (plat.crumbled) {
        // Faint outline showing where the crumbled tile will reform
        ctx.save();
        ctx.strokeStyle = "rgba(248, 113, 113, 0.25)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
        ctx.restore();
        continue;
      }

      const shakeX =
        plat.unstable && plat.triggered
          ? Math.sin(state.elapsed * 50) * (1 + plat.crumbleTimer * 1.5)
          : 0;

      ctx.save();
      ctx.translate(shakeX, 0);

      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = plat.unstable ? "#f87171" : "#d4af37";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.width, plat.height, 4);
      ctx.fill();
      ctx.stroke();

      // Stained-glass accent bar along the top edge
      ctx.fillStyle = plat.accent;
      ctx.fillRect(plat.x + 4, plat.y + 2, plat.width - 8, 3);

      // Crack & countdown progress bar on triggered unstable tiles
      if (plat.unstable && plat.triggered) {
        const progress = Math.min(1, plat.crumbleTimer / 2.0);
        ctx.fillStyle = "rgba(248, 113, 113, 0.85)";
        ctx.fillRect(plat.x + 4, plat.y + plat.height - 4, (plat.width - 8) * (1 - progress), 2);
      }

      ctx.restore();
    }
  }

  function drawGround() {
    ctx.fillStyle = "#0e1018";
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);

    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(canvas.width, GROUND_Y);
    ctx.stroke();
  }

  function drawPlayer() {
    const px = player.x + player.width / 2;
    const bottomY = player.y + player.height;
    const heightAboveGround = Math.max(0, GROUND_Y - bottomY);

    // Dynamic ground shadow that shrinks as the player jumps higher
    const shadowScale = Math.max(0.35, 1 - heightAboveGround / 260);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.45 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y + 4, (player.width * 0.55) * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    // Anchor squash & stretch at the player's feet
    ctx.translate(px, bottomY);
    ctx.scale(player.scaleX, player.scaleY);

    const w = player.width;
    const h = player.height;
    const bob = player.onGround && Math.abs(player.vx) > 20 ? Math.abs(Math.sin(player.runTime)) * 3 : 0;

    // Soft celestial aura
    const aura = ctx.createRadialGradient(0, -h / 2, 4, 0, -h / 2, w * 1.2);
    aura.addColorStop(0, "rgba(254, 240, 138, 0.35)");
    aura.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Animated legs
    const legSwing = player.onGround ? Math.sin(player.runTime) * 5 : 4;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, -12 - bob);
    ctx.lineTo(-6 - legSwing, 0);
    ctx.moveTo(6, -12 - bob);
    ctx.lineTo(6 + legSwing, 0);
    ctx.stroke();

    // Cloak / body
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -10 - bob);
    ctx.lineTo(w * 0.42, -10 - bob);
    ctx.lineTo(w * 0.28, -h * 0.68 - bob);
    ctx.lineTo(-w * 0.28, -h * 0.68 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(0, -h * 0.78 - bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Eyes looking in facing direction
    const eyeOffsetX = player.facing * 4;
    ctx.fillStyle = "#090a0f";
    ctx.beginPath();
    ctx.arc(eyeOffsetX - 2, -h * 0.79 - bob, 1.8, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + 3, -h * 0.79 - bob, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawMetronome() {
    const mx = canvas.width / 2;
    const my = 44;
    const armLen = 36;

    ctx.save();
    ctx.translate(mx, my);

    // Semicircular rhythm arc & tick marks
    ctx.beginPath();
    ctx.arc(0, 0, armLen + 4, Math.PI * 0.28, Math.PI * 0.72);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Left, center, and right timing ticks
    for (const tickAngle of [-0.45, 0, 0.45]) {
      const tx1 = Math.sin(-tickAngle) * (armLen - 2);
      const ty1 = Math.cos(-tickAngle) * (armLen - 2);
      const tx2 = Math.sin(-tickAngle) * (armLen + 8);
      const ty2 = Math.cos(-tickAngle) * (armLen + 8);
      ctx.beginPath();
      ctx.moveTo(tx1, ty1);
      ctx.lineTo(tx2, ty2);
      ctx.strokeStyle = tickAngle === 0 ? "#fde047" : "rgba(212, 175, 55, 0.65)";
      ctx.lineWidth = tickAngle === 0 ? 2.5 : 1.5;
      ctx.stroke();
    }

    // Beat pulse ring
    if (metronome.pulse > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, 14 + (1 - metronome.pulse) * 22, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(253, 224, 71, ${metronome.pulse * 0.75})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Rhythm beat pips (2-beat cycle indicator)
    const activeBeat = metronome.beatCount % 2;
    for (let i = 0; i < 2; i++) {
      const px = i === 0 ? -24 : 24;
      ctx.beginPath();
      ctx.arc(px, -10, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = i === activeBeat ? "#fde047" : "rgba(253, 224, 71, 0.2)";
      ctx.fill();
      ctx.strokeStyle = "#090a0f";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Tempo & BPM label
    ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${metronome.tempoName} • ${metronome.bpm} BPM`, 0, -20);

    // Pivot crown
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Swinging pendulum arm & Symmetry-Shard
    ctx.rotate(metronome.angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, armLen);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Crystalline shard bob
    ctx.beginPath();
    ctx.moveTo(0, armLen - 8);
    ctx.lineTo(8, armLen);
    ctx.lineTo(0, armLen + 10);
    ctx.lineTo(-8, armLen);
    ctx.closePath();
    ctx.fillStyle = metronome.pulse > 0.4 ? "#fde047" : "#38bdf8";
    ctx.fill();
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  function drawSymmetryAxes() {
    const isEmergency = state.level === 3;
    const driftX = isEmergency ? Math.sin(state.elapsed * 1.4) * 42 : 0;
    const driftY = isEmergency ? Math.cos(state.elapsed * 1.1) * 28 : 0;
    const tilt = isEmergency ? Math.sin(state.elapsed * 0.9) * 0.14 : 0;

    const cx = canvas.width / 2 + driftX;
    const cy = canvas.height / 2 + driftY;
    const alpha = 0.22 + metronome.pulse * 0.22;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    ctx.strokeStyle = isEmergency
      ? `rgba(244, 63, 94, ${alpha + 0.15})`
      : `rgba(253, 224, 71, ${alpha})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);

    // Vertical & horizontal symmetry axes
    const span = Math.max(canvas.width, canvas.height);
    ctx.beginPath();
    ctx.moveTo(0, -span);
    ctx.lineTo(0, span);
    ctx.moveTo(-span, 0);
    ctx.lineTo(span, 0);
    ctx.stroke();

    // Diagonal symmetry axes
    ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.75})`;
    ctx.beginPath();
    ctx.moveTo(-span, -span);
    ctx.lineTo(span, span);
    ctx.moveTo(span, -span);
    ctx.lineTo(-span, span);
    ctx.stroke();

    ctx.restore();
  }

  function drawShards() {
    for (const shard of shards) {
      if (shard.collected) continue;
      const bob = Math.sin(state.elapsed * 3.5 + shard.x) * 4;
      const r = shard.isGoal ? 13 : 9;

      ctx.save();
      ctx.translate(shard.x, shard.y + bob);

      // Glow
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2);
      glow.addColorStop(0, shard.color);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
      ctx.fill();

      // Diamond shard
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.75, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.75, 0);
      ctx.closePath();
      ctx.fillStyle = shard.color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#090a0f";
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawLevelGuide() {
    if (state.current !== GAME_STATE.PLAYING) return;

    let hint = "";
    if (state.level === 1) {
      hint = "Watch the Metronome above — platforms move in time with its swing.";
      if (player.y < 190) {
        hint = "Reach the Golden Crown Shard at the top to complete Level 1!";
      } else if (player.y < 300) {
        hint = "Crimson tiles crumble 2s after you step on them — keep moving!";
      } else if (player.y < 460) {
        hint = "Match the platform rhythm and ride it to the next tier!";
      }
    } else if (state.level === 2) {
      const remaining = shards.filter((s) => s.isGoal && !s.collected).length;
      hint = `Level 2: Split Lanes — Collect both Crown Shards (${remaining} remaining)!`;
    } else {
      hint = "EMERGENCY: Misaligned axes, 1.2s crumble tiles, and Prestissimo tempo!";
    }

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.strokeStyle = "rgba(212, 175, 55, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - 230, GROUND_Y + 14, 460, 28, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "500 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(hint, canvas.width / 2, GROUND_Y + 28);
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawRoseWindow();
    drawSymmetryAxes();
    drawPlatforms();
    drawGround();
    drawShards();
    drawMetronome();
    drawPlayer();
    drawLevelGuide();
  }

  function gameLoop(timestamp) {
    const dt = Math.min((timestamp - state.lastTime) / 1000, 0.1);
    state.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  setGameState(GAME_STATE.MENU);
  requestAnimationFrame((timestamp) => {
    state.lastTime = timestamp;
    requestAnimationFrame(gameLoop);
  });
})();
