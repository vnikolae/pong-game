const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const leftScoreEl = document.getElementById("left-score");
const rightScoreEl = document.getElementById("right-score");
const statusEl = document.getElementById("status");
const restartButton = document.getElementById("restart-button");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;
const PADDLE_WIDTH = 14;
const PADDLE_HEIGHT = 96;
const PADDLE_SPEED = 420;
const BALL_SIZE = 14;
const BALL_START_SPEED = 380;
const BALL_MAX_SPEED = 820;
const WINNING_SCORE = 7;
const MAX_BOUNCE_ANGLE = Math.PI / 3;

const keys = new Set();

const state = {
  paused: false,
  winner: null,
  leftScore: 0,
  rightScore: 0,
  leftPaddle: {
    x: 36,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  },
  rightPaddle: {
    x: GAME_WIDTH - 36 - PADDLE_WIDTH,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  },
  ball: {
    x: GAME_WIDTH / 2 - BALL_SIZE / 2,
    y: GAME_HEIGHT / 2 - BALL_SIZE / 2,
    size: BALL_SIZE,
    vx: BALL_START_SPEED,
    vy: 0,
  },
};

function resetBall(direction = Math.random() > 0.5 ? 1 : -1) {
  const launchAngle = (Math.random() * 0.8 - 0.4) * Math.PI;
  state.ball.x = GAME_WIDTH / 2 - BALL_SIZE / 2;
  state.ball.y = GAME_HEIGHT / 2 - BALL_SIZE / 2;
  state.ball.vx = Math.cos(launchAngle) * BALL_START_SPEED * direction;
  state.ball.vy = Math.sin(launchAngle) * BALL_START_SPEED;

  if (Math.abs(state.ball.vx) < BALL_START_SPEED * 0.7) {
    state.ball.vx = BALL_START_SPEED * 0.7 * direction;
  }
}

function resetGame() {
  state.winner = null;
  state.leftScore = 0;
  state.rightScore = 0;
  state.paused = false;
  state.leftPaddle.y = GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2;
  state.rightPaddle.y = GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2;
  resetBall();
  syncScore();
}

function syncScore() {
  leftScoreEl.textContent = state.leftScore;
  rightScoreEl.textContent = state.rightScore;
}

function syncStatus() {
  if (state.winner) {
    statusEl.textContent = `${state.winner} player wins`;
    return;
  }

  statusEl.textContent = state.paused ? "Paused" : `First to ${WINNING_SCORE} wins`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function intersects(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.size > b.x &&
    a.y < b.y + b.height &&
    a.y + a.size > b.y
  );
}

function handlePaddleBounce(paddle, direction) {
  const paddleCenter = paddle.y + paddle.height / 2;
  const ballCenter = state.ball.y + state.ball.size / 2;
  const offset = clamp((ballCenter - paddleCenter) / (paddle.height / 2), -1, 1);
  const bounceAngle = offset * MAX_BOUNCE_ANGLE;
  const currentSpeed = Math.min(
    Math.hypot(state.ball.vx, state.ball.vy) * 1.05,
    BALL_MAX_SPEED
  );

  state.ball.vx = Math.cos(bounceAngle) * currentSpeed * direction;
  state.ball.vy = Math.sin(bounceAngle) * currentSpeed;
}

function finishGame(winner) {
  state.winner = winner;
  state.paused = true;
  syncStatus();
}

function updatePaddles(dt) {
  if (keys.has("KeyW")) {
    state.leftPaddle.y -= PADDLE_SPEED * dt;
  }
  if (keys.has("KeyS")) {
    state.leftPaddle.y += PADDLE_SPEED * dt;
  }
  if (keys.has("ArrowUp")) {
    state.rightPaddle.y -= PADDLE_SPEED * dt;
  }
  if (keys.has("ArrowDown")) {
    state.rightPaddle.y += PADDLE_SPEED * dt;
  }

  state.leftPaddle.y = clamp(state.leftPaddle.y, 0, GAME_HEIGHT - PADDLE_HEIGHT);
  state.rightPaddle.y = clamp(state.rightPaddle.y, 0, GAME_HEIGHT - PADDLE_HEIGHT);
}

function updateBall(dt) {
  if (state.winner) {
    return;
  }

  state.ball.x += state.ball.vx * dt;
  state.ball.y += state.ball.vy * dt;

  if (state.ball.y <= 0) {
    state.ball.y = 0;
    state.ball.vy *= -1;
  }
  if (state.ball.y + state.ball.size >= GAME_HEIGHT) {
    state.ball.y = GAME_HEIGHT - state.ball.size;
    state.ball.vy *= -1;
  }

  if (intersects(state.ball, state.leftPaddle) && state.ball.vx < 0) {
    state.ball.x = state.leftPaddle.x + state.leftPaddle.width;
    handlePaddleBounce(state.leftPaddle, 1);
  }

  if (intersects(state.ball, state.rightPaddle) && state.ball.vx > 0) {
    state.ball.x = state.rightPaddle.x - state.ball.size;
    handlePaddleBounce(state.rightPaddle, -1);
  }

  if (state.ball.x <= 0) {
    state.rightScore += 1;
    syncScore();
    if (state.rightScore >= WINNING_SCORE) {
      finishGame("Right");
      return;
    }
    resetBall(-1);
  }

  if (state.ball.x + state.ball.size >= GAME_WIDTH) {
    state.leftScore += 1;
    syncScore();
    if (state.leftScore >= WINNING_SCORE) {
      finishGame("Left");
      return;
    }
    resetBall(1);
  }
}

function drawBackground() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.strokeStyle = "rgba(226, 232, 240, 0.22)";
  ctx.setLineDash([10, 12]);
  ctx.beginPath();
  ctx.moveTo(GAME_WIDTH / 2, 0);
  ctx.lineTo(GAME_WIDTH / 2, GAME_HEIGHT);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawObjects() {
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(
    state.leftPaddle.x,
    state.leftPaddle.y,
    state.leftPaddle.width,
    state.leftPaddle.height
  );
  ctx.fillRect(
    state.rightPaddle.x,
    state.rightPaddle.y,
    state.rightPaddle.width,
    state.rightPaddle.height
  );

  ctx.beginPath();
  ctx.arc(
    state.ball.x + state.ball.size / 2,
    state.ball.y + state.ball.size / 2,
    state.ball.size / 2,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function drawPaused() {
  if (!state.paused && !state.winner) {
    return;
  }

  ctx.fillStyle = "rgba(2, 6, 23, 0.5)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.fillStyle = "#f97316";
  ctx.font = "700 42px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(
    state.winner ? `${state.winner} Player Wins` : "Paused",
    GAME_WIDTH / 2,
    GAME_HEIGHT / 2 - (state.winner ? 14 : 0)
  );

  if (state.winner) {
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "400 22px Trebuchet MS";
    ctx.fillText("Press Enter or Restart to play again", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 28);
  }
}

let previousTime = 0;

function frame(timestamp) {
  if (!previousTime) {
    previousTime = timestamp;
  }

  const dt = Math.min((timestamp - previousTime) / 1000, 0.02);
  previousTime = timestamp;

  if (!state.paused) {
    updatePaddles(dt);
    updateBall(dt);
  }

  drawBackground();
  drawObjects();
  drawPaused();

  requestAnimationFrame(frame);
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Enter" && state.winner) {
    resetGame();
    event.preventDefault();
    return;
  }

  if (event.code === "Space") {
    if (!state.winner) {
      state.paused = !state.paused;
      syncStatus();
    }
    event.preventDefault();
    return;
  }

  const controlledKeys = ["KeyW", "KeyS", "ArrowUp", "ArrowDown"];
  if (controlledKeys.includes(event.code)) {
    keys.add(event.code);
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

restartButton.addEventListener("click", resetGame);

resetGame();
syncStatus();
requestAnimationFrame(frame);
