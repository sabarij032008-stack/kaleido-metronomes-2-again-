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
  };

  const keys = new Set();

  const player = {
    x: canvas.width / 2 - 20,
    y: canvas.height / 2 - 20,
    width: 40,
    height: 40,
    speed: 320,
    color: "#38bdf8",
  };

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

  function drawGrid() {
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1;
    const step = 40;

    for (let x = step; x < canvas.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    for (let y = step; y < canvas.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid();

    // Draw player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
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
