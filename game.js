(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const scoreEl = document.getElementById("score");
  const stateLabelEl = document.getElementById("state-label");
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
    score: 0,
    lastTime: 0,
    elapsed: 0,
  };

  const keys = new Set();

  const player = {
    x: canvas.width / 2 - 16,
    y: canvas.height / 2 - 16,
    width: 32,
    height: 32,
    speed: 320,
    color: "#fef08a",
  };

  const ROSE_PALETTE = [
    ["#e11d48", "#881337"], // Ruby
    ["#2563eb", "#1e3a8a"], // Sapphire
    ["#d97706", "#78350f"], // Amber Gold
    ["#059669", "#064e3b"], // Emerald
    ["#9333ea", "#4c1d95"], // Amethyst
    ["#0891b2", "#164e63"], // Turquoise
  ];

  function setGameState(nextState) {
    state.current = nextState;
    stateLabelEl.textContent = nextState;

    if (nextState === GAME_STATE.PLAYING) {
      overlayEl.classList.add("hidden");
    } else {
      overlayEl.classList.remove("hidden");
      if (nextState === GAME_STATE.MENU) {
        overlayTitleEl.textContent = "2D HTML5 Game";
        overlaySubtitleEl.textContent =
          "Use Arrow Keys or WASD to move. Press Space or P to pause.";
        startBtn.textContent = "Start Game";
      } else if (nextState === GAME_STATE.PAUSED) {
        overlayTitleEl.textContent = "Paused";
        overlaySubtitleEl.textContent = "Press Space, P, or click Resume to continue.";
        startBtn.textContent = "Resume";
      } else if (nextState === GAME_STATE.GAME_OVER) {
        overlayTitleEl.textContent = "Game Over";
        overlaySubtitleEl.textContent = `Final Score: ${state.score}`;
        startBtn.textContent = "Play Again";
      }
    }
  }

  function resetGame() {
    state.score = 0;
    scoreEl.textContent = state.score;
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height / 2 - player.height / 2;
  }

  function startOrResume() {
    if (state.current === GAME_STATE.MENU || state.current === GAME_STATE.GAME_OVER) {
      resetGame();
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

    if (key === " " || key === "p") {
      e.preventDefault();
      togglePause();
    } else if (key === "enter" && state.current !== GAME_STATE.PLAYING) {
      startOrResume();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  startBtn.addEventListener("click", startOrResume);

  function update(dt) {
    state.elapsed += dt;
    if (state.current !== GAME_STATE.PLAYING) return;

    let dx = 0;
    let dy = 0;

    if (keys.has("arrowleft") || keys.has("a")) dx -= 1;
    if (keys.has("arrowright") || keys.has("d")) dx += 1;
    if (keys.has("arrowup") || keys.has("w")) dy -= 1;
    if (keys.has("arrowdown") || keys.has("s")) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    player.x += dx * player.speed * dt;
    player.y += dy * player.speed * dt;

    // Keep player within canvas bounds
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
  }

  function makeGlassFill(cx, cy, r1, r2, lightColor, darkColor) {
    const grad = ctx.createRadialGradient(cx, cy, r1, cx, cy, r2);
    grad.addColorStop(0, lightColor);
    grad.addColorStop(1, darkColor);
    return grad;
  }

  function drawRoseWindow() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const maxR = Math.min(canvas.width, canvas.height) * 0.46;
    const leadColor = "#090a0f";
    const shimmer = 0.85 + 0.15 * Math.sin(state.elapsed * 1.2);

    // Ambient cathedral backlight behind the rose window
    const backdropGlow = ctx.createRadialGradient(cx, cy, maxR * 0.1, cx, cy, maxR * 1.18);
    backdropGlow.addColorStop(0, `rgba(251, 191, 36, ${0.18 * shimmer})`);
    backdropGlow.addColorStop(0.55, `rgba(99, 102, 241, ${0.12 * shimmer})`);
    backdropGlow.addColorStop(1, "rgba(6, 6, 11, 0)");
    ctx.fillStyle = backdropGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer stone & lead frame
    ctx.beginPath();
    ctx.arc(cx, cy, maxR + 10, 0, Math.PI * 2);
    ctx.fillStyle = "#11131c";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#272a3a";
    ctx.stroke();

    // 1. Outer ring: 16 pointed lancet petals
    const outerSegments = 16;
    const rOuter = maxR;
    const rMid = maxR * 0.68;
    for (let i = 0; i < outerSegments; i++) {
      const a0 = (i / outerSegments) * Math.PI * 2;
      const a1 = ((i + 1) / outerSegments) * Math.PI * 2;
      const aMid = (a0 + a1) / 2;
      const [light, dark] = ROSE_PALETTE[i % ROSE_PALETTE.length];

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0) * rMid, cy + Math.sin(a0) * rMid);
      ctx.quadraticCurveTo(
        cx + Math.cos(a0) * (rOuter * 0.92),
        cy + Math.sin(a0) * (rOuter * 0.92),
        cx + Math.cos(aMid) * rOuter,
        cy + Math.sin(aMid) * rOuter
      );
      ctx.quadraticCurveTo(
        cx + Math.cos(a1) * (rOuter * 0.92),
        cy + Math.sin(a1) * (rOuter * 0.92),
        cx + Math.cos(a1) * rMid,
        cy + Math.sin(a1) * rMid
      );
      ctx.closePath();

      ctx.fillStyle = makeGlassFill(cx, cy, rMid, rOuter, light, dark);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = leadColor;
      ctx.stroke();

      // Small circular jewel at each outer petal tip
      const jx = cx + Math.cos(aMid) * (rOuter * 0.84);
      const jy = cy + Math.sin(aMid) * (rOuter * 0.84);
      const [jLight, jDark] = ROSE_PALETTE[(i + 2) % ROSE_PALETTE.length];
      ctx.beginPath();
      ctx.arc(jx, jy, maxR * 0.045, 0, Math.PI * 2);
      ctx.fillStyle = makeGlassFill(jx, jy, 1, maxR * 0.045, jLight, jDark);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = leadColor;
      ctx.stroke();
    }

    // 2. Middle ring: 16 geometric kite/diamond panes
    const rInner = maxR * 0.36;
    for (let i = 0; i < outerSegments; i++) {
      const a0 = (i / outerSegments) * Math.PI * 2;
      const a1 = ((i + 1) / outerSegments) * Math.PI * 2;
      const aMid = (a0 + a1) / 2;
      const [light, dark] = ROSE_PALETTE[(i + 3) % ROSE_PALETTE.length];

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(aMid) * rMid, cy + Math.sin(aMid) * rMid);
      ctx.lineTo(cx + Math.cos(a1) * (rMid * 0.78), cy + Math.sin(a1) * (rMid * 0.78));
      ctx.lineTo(cx + Math.cos(aMid) * rInner, cy + Math.sin(aMid) * rInner);
      ctx.lineTo(cx + Math.cos(a0) * (rMid * 0.78), cy + Math.sin(a0) * (rMid * 0.78));
      ctx.closePath();

      ctx.fillStyle = makeGlassFill(cx, cy, rInner, rMid, light, dark);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = leadColor;
      ctx.stroke();
    }

    // 3. Inner ring: 8-pointed rosette
    const innerSegments = 8;
    const rCore = maxR * 0.16;
    for (let i = 0; i < innerSegments; i++) {
      const a0 = (i / innerSegments) * Math.PI * 2;
      const a1 = ((i + 1) / innerSegments) * Math.PI * 2;
      const [light, dark] = ROSE_PALETTE[(i * 2) % ROSE_PALETTE.length];

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0) * rCore, cy + Math.sin(a0) * rCore);
      ctx.lineTo(cx + Math.cos(a0) * rInner, cy + Math.sin(a0) * rInner);
      ctx.arc(cx, cy, rInner, a0, a1);
      ctx.lineTo(cx + Math.cos(a1) * rCore, cy + Math.sin(a1) * rCore);
      ctx.closePath();

      ctx.fillStyle = makeGlassFill(cx, cy, rCore, rInner, light, dark);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = leadColor;
      ctx.stroke();
    }

    // 4. Central golden medallion
    ctx.beginPath();
    ctx.arc(cx, cy, rCore, 0, Math.PI * 2);
    ctx.fillStyle = makeGlassFill(cx, cy, 2, rCore, "#fde047", "#b45309");
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = leadColor;
    ctx.stroke();
  }

  function drawPlayer() {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const radius = player.width / 2;

    // Soft halo so the player stands out against the stained glass
    const halo = ctx.createRadialGradient(px, py, 2, px, py, radius * 1.8);
    halo.addColorStop(0, "rgba(254, 240, 138, 0.7)");
    halo.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py, radius * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Diamond-shaped player token
    ctx.beginPath();
    ctx.moveTo(px, py - radius);
    ctx.lineTo(px + radius, py);
    ctx.lineTo(px, py + radius);
    ctx.lineTo(px - radius, py);
    ctx.closePath();
    ctx.fillStyle = player.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#090a0f";
    ctx.stroke();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawRoseWindow();
    drawPlayer();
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
