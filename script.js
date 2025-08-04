const BASE_WIDTH = 400;
const BASE_HEIGHT = 600;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const bgMusic = document.getElementById("bgMusic");
const gameOverSound = document.getElementById("gameOverSound");

const homeScreen = document.getElementById("homeScreen");
const playBtn = document.getElementById("playBtn");

let scale = 1;

const player = {
  x: BASE_WIDTH / 2,
  y: BASE_HEIGHT - 70,
  radius: 20,
  speed: 6,
  dx: 0,
};

let obstacles = [];
let frameCount = 0;
let score = 0;
let gameOver = false;
let playedGameOverSound = false;

function resizeCanvas() {
  scale = Math.min(
    window.innerWidth / BASE_WIDTH,
    window.innerHeight / BASE_HEIGHT
  );
  const dpr = window.devicePixelRatio || 1;
  canvas.width = BASE_WIDTH * dpr;
  canvas.height = BASE_HEIGHT * dpr;
  canvas.style.width = `${BASE_WIDTH * scale}px`;
  canvas.style.height = `${BASE_HEIGHT * scale}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

playBtn.addEventListener("click", () => {
  homeScreen.style.display = "none";
  resetGame();
  if (bgMusic.paused) bgMusic.play();
  gameLoop();
});

function resetGame() {
  player.x = BASE_WIDTH / 2;
  player.y = BASE_HEIGHT - 70;
  player.dx = 0;
  obstacles = [];
  frameCount = 0;
  score = 0;
  gameOver = false;
  playedGameOverSound = false;
  updateScore();
}

// --- Player with blue glow ---
function drawPlayer() {
  const gradient = ctx.createRadialGradient(
    player.x, player.y, player.radius / 2,
    player.x, player.y, player.radius * 2
  );
  gradient.addColorStop(0, "rgba(65,180,230,0.5)");
  gradient.addColorStop(1, "rgba(65,180,230,0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius * 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#41b4e6";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#bce2fa";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius - 4, 0, Math.PI * 2);
  ctx.stroke();
}

function drawObstacle(obs) {
  ctx.fillStyle = "#53c3f3";
  ctx.shadowColor = "#c6ecfd";
  ctx.shadowBlur = 12;
  ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
  ctx.shadowBlur = 0;
}

function updateObstacles() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].y += obstacles[i].speed;
    if (obstacles[i].y > BASE_HEIGHT) {
      obstacles.splice(i, 1);
      score += 10;
      updateScore();
    } else if (collisionCircleRect(player, obstacles[i])) {
      gameOver = true;
    }
  }
  if (frameCount % 60 === 0) {
    const width = Math.random() * 100 + 30;
    const x = Math.random() * (BASE_WIDTH - width);
    obstacles.push({
      x: x,
      y: -30,
      width: width,
      height: 20,
      speed: 3 + score / 100,
    });
  }
}

function collisionCircleRect(circle, rect) {
  const distX = Math.abs(circle.x - rect.x - rect.width / 2);
  const distY = Math.abs(circle.y - rect.y - rect.height / 2);

  if (distX > rect.width / 2 + circle.radius) return false;
  if (distY > rect.height / 2 + circle.radius) return false;
  if (distX <= rect.width / 2) return true;
  if (distY <= rect.height / 2) return true;

  const dx = distX - rect.width / 2;
  const dy = distY - rect.height / 2;
  return dx*dx + dy*dy <= circle.radius*circle.radius;
}

function clear() {
  ctx.clearRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
}

function updateScore() {
  document.getElementById("score").textContent = "Distance: " + score;
}

function movePlayer() {
  player.x += player.dx;
  if (player.x - player.radius < 0) player.x = player.radius;
  if (player.x + player.radius > BASE_WIDTH)
    player.x = BASE_WIDTH - player.radius;
}

function gameLoop() {
  if (gameOver) {
    if (!playedGameOverSound) {
      if (!bgMusic.paused) {
        bgMusic.pause();
        bgMusic.currentTime = 0;
      }
      gameOverSound.currentTime = 0;
      gameOverSound.play();
      playedGameOverSound = true;
    }
    ctx.fillStyle = "#379bb3";
    ctx.font = "48px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText("Game Over", BASE_WIDTH / 2, BASE_HEIGHT / 2);
    ctx.font = "20px Segoe UI";
    ctx.fillText(
      "Refresh to play again",
      BASE_WIDTH / 2,
      BASE_HEIGHT / 2 + 40
    );
    return;
  }
  playedGameOverSound = false;

  clear();
  drawPlayer();
  updateObstacles();
  obstacles.forEach(drawObstacle);
  movePlayer();

  frameCount++;
  requestAnimationFrame(gameLoop);
}

function keyDown(e) {
  if (e.key === "ArrowLeft" || e.key === "a") {
    player.dx = -player.speed;
  } else if (e.key === "ArrowRight" || e.key === "d") {
    player.dx = player.speed;
  }
}
function keyUp(e) {
  if (
    e.key === "ArrowLeft" ||
    e.key === "a" ||
    e.key === "ArrowRight" ||
    e.key === "d"
  ) {
    player.dx = 0;
  }
}
document.addEventListener("keydown", keyDown);
document.addEventListener("keyup", keyUp);

// Touch Controls for Mobile
canvas.addEventListener('touchstart', (e) => {
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  const touchX = (touch.clientX - rect.left) / scale;
  if (touchX < BASE_WIDTH / 2) player.dx = -player.speed;
  else player.dx = player.speed;
});
canvas.addEventListener('touchend', () => { player.dx = 0; });
