// Flappy Bird Game
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDiv = document.getElementById("score");
const restartBtn = document.getElementById("restartBtn");

// Game constants
const GRAVITY = 0.5;
const FLAP = -8;
const PIPE_WIDTH = 60;
const PIPE_GAP = 175;
const BIRD_SIZE = 32;

let bird, pipes, score, gameOver, animationId;

function resetGame() {
  bird = { x: 80, y: canvas.height / 2, velocity: 0 };
  pipes = [];
  score = 0;
  gameOver = false;
  scoreDiv.textContent = "Score: 0";
  restartBtn.style.display = "none";
  if (animationId) cancelAnimationFrame(animationId);
  spawnPipe();
  loop();
}

function spawnPipe() {
  const top = Math.random() * (canvas.height - PIPE_GAP - 100) + 50;
  pipes.push({
    x: canvas.width,
    top,
    bottom: top + PIPE_GAP,
  });
}

function drawBird() {
  ctx.fillStyle = "#f9dc5c";
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, BIRD_SIZE / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#333";
  ctx.stroke();
}

function drawPipes() {
  ctx.fillStyle = "#247ba0";
  pipes.forEach((pipe) => {
    // Top pipe
    ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.top);
    // Bottom pipe
    ctx.fillRect(pipe.x, pipe.bottom, PIPE_WIDTH, canvas.height - pipe.bottom);
  });
}

function update() {
  bird.velocity += GRAVITY;
  bird.y += bird.velocity;

  // Bird collision with ground or ceiling
  if (bird.y + BIRD_SIZE / 2 > canvas.height || bird.y - BIRD_SIZE / 2 < 0) {
    gameOver = true;
  }

  // Move pipes and check for collisions
  for (let i = 0; i < pipes.length; i++) {
    pipes[i].x -= 2 * (score / 10 + 1); // Increase speed as score increases
    // Collision
    if (
      bird.x + BIRD_SIZE / 2 > pipes[i].x &&
      bird.x - BIRD_SIZE / 2 < pipes[i].x + PIPE_WIDTH &&
      (bird.y - BIRD_SIZE / 2 < pipes[i].top ||
        bird.y + BIRD_SIZE / 2 > pipes[i].bottom)
    ) {
      gameOver = true;
    }
    // Score
    if (!pipes[i].scored && pipes[i].x + PIPE_WIDTH < bird.x) {
      score++;
      pipes[i].scored = true;
      scoreDiv.textContent = "Score: " + score;
    }
  }
  // Remove off-screen pipes
  if (pipes.length && pipes[0].x + PIPE_WIDTH < 0) {
    pipes.shift();
  }
  // Add new pipes
  if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 200) {
    spawnPipe();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawPipes();
  drawBird();
}

function loop() {
  update();
  draw();
  if (!gameOver) {
    animationId = requestAnimationFrame(loop);
  } else {
    scoreDiv.textContent += "  |  Game Over!";
    restartBtn.style.display = "inline-block";
  }
}

function flap() {
  if (!gameOver) {
    bird.velocity = FLAP;
  }
}

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    flap();
    e.preventDefault();
  }
});
canvas.addEventListener("mousedown", flap);
restartBtn.addEventListener("click", resetGame);

// Start the game
resetGame();
