const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resize() {
  let s = Math.min(window.innerWidth * 0.9, 400);
  canvas.width = s;
  canvas.height = s;
}
resize();
window.addEventListener("resize", resize);

let tileCount = 20;
let tileSize = canvas.width / tileCount;
let snake = [],
  food, direction, score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let gameRunning = false;
document.getElementById("highScore").innerText = highScore;

let lastTime = 0;
let speed = 200;

function startGame() {
  snake = [{
    x: 10,
    y: 10
  }];
  direction = "RIGHT";
  score = 0;
  food = randomFood();
  gameRunning = true;
  document.getElementById("score").innerText = score;
  document.getElementById("restartBtn").style.display = "none";
}

function randomFood() {
  return {
    x: Math.floor(Math.random() * tileCount),
    y: Math.floor(Math.random() * tileCount)
  };
}

function loop(time) {
  if (gameRunning && time - lastTime > speed) {
    update();
    draw();
    lastTime = time;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function update() {
  let head = {
    ...snake[0]
  };
  if (direction === "UP") head.y--;
  if (direction === "DOWN") head.y++;
  if (direction === "LEFT") head.x--;
  if (direction === "RIGHT") head.x++;

  if (head.x < 0 || head.y < 0 || head.x >= tileCount || head.y >= tileCount) {
    endGame();
    return;
  }

  for (let p of snake) {
    if (head.x === p.x && head.y === p.y) {
      endGame();
      return;
    }
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    document.getElementById("score").innerText = score;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
      document.getElementById("highScore").innerText = highScore;
    }
    food = randomFood();
  } else {
    snake.pop();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  tileSize = canvas.width / tileCount;

  // subtle grid
  ctx.strokeStyle = "#111";
  for (let i = 0; i < tileCount; i++) {
    for (let j = 0; j < tileCount; j++) {
      ctx.strokeRect(i * tileSize, j * tileSize, tileSize, tileSize);
    }
  }

  // snake gradient
  snake.forEach((part, i) => {
    let grad = ctx.createLinearGradient(
      part.x * tileSize,
      part.y * tileSize,
      (part.x + 1) * tileSize,
      (part.y + 1) * tileSize
    );
    grad.addColorStop(0, "#00f5ff");
    grad.addColorStop(1, "#ff00c8");

    ctx.fillStyle = grad;
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#00f5ff";

    ctx.beginPath();
    ctx.roundRect(
      part.x * tileSize + 2,
      part.y * tileSize + 2,
      tileSize - 4,
      tileSize - 4,
      10
    );
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  // golden food
  ctx.fillStyle = "#ffd700";
  ctx.shadowBlur = 20;
  ctx.shadowColor = "#ffd700";
  ctx.beginPath();
  ctx.arc(
    food.x * tileSize + tileSize / 2,
    food.y * tileSize + tileSize / 2,
    tileSize / 3,
    0, Math.PI * 2
  );
  ctx.fill();
  ctx.shadowBlur = 0;
}

function endGame() {
  gameRunning = false;
  document.getElementById("restartBtn").style.display = "inline-block";
}

document.getElementById("startBtn").addEventListener("click", startGame);
document.getElementById("restartBtn").addEventListener("click", startGame);

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
  if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
});

document.querySelectorAll(".control-btn").forEach(btn => {
  btn.addEventListener("click", () => changeDir(btn.dataset.dir));
});

function changeDir(d) {
  if (d === "UP" && direction !== "DOWN") direction = "UP";
  if (d === "DOWN" && direction !== "UP") direction = "DOWN";
  if (d === "LEFT" && direction !== "RIGHT") direction = "LEFT";
  if (d === "RIGHT" && direction !== "LEFT") direction = "RIGHT";
}
