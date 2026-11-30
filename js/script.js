const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gridSize = 20;                     // Each cell is 20px x 20px
const tileCount = canvas.width / gridSize; // Assumes square canvas

let snake = [{ x: 10, y: 10 }];
let previousSnake = snake.map(segment => ({ ...segment }));
let foods = [];
let dx = 0, dy = 0;                      // Current direction
let directionQueue = [];                 // Buffered turns

let score = 0;
let gameStarted = false;

const moveInterval = 150;              // Time (ms) for each move (grid step)
let lastMoveTime = 0;

// --- Drawing Functions ---

function drawGrid() {
  ctx.strokeStyle = '#222';
  for (let i = 0; i < tileCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * gridSize, 0);
    ctx.lineTo(i * gridSize, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * gridSize);
    ctx.lineTo(canvas.width, i * gridSize);
    ctx.stroke();
  }
}

function drawSnake(progress) {
  for (let i = snake.length - 1; i >= 0; i--) {
    const segment = snake[i];
    const previousSegment = previousSnake[i] || segment;
    const x = (previousSegment.x + (segment.x - previousSegment.x) * progress) * gridSize;
    const y = (previousSegment.y + (segment.y - previousSegment.y) * progress) * gridSize;

    ctx.fillStyle = i === 0 ? '#00ff00' : '#007700';
    ctx.strokeStyle = '#0f0';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(x, y, gridSize, gridSize, gridSize / 4);
    ctx.fill();
    ctx.stroke();
  }
}
function drawFood(time) {
  const pulse = Math.sin(time / 200) * 0.2 + 1;
  ctx.fillStyle = '#f00';

  foods.forEach(food => {
    ctx.beginPath();
    ctx.arc(
      (food.x + 0.5) * gridSize,
      (food.y + 0.5) * gridSize,
      (gridSize / 2) * pulse,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });
}

// --- Game Logic ---

function moveSnake() {
  if (directionQueue.length > 0) {
    const nextDirection = directionQueue.shift();
    dx = nextDirection.dx;
    dy = nextDirection.dy;
  }

  previousSnake = snake.map(segment => ({ ...segment }));

  const newHead = { x: snake[0].x + dx, y: snake[0].y + dy };
  snake.unshift(newHead);
  
  const eatenFoodIndex = foods.findIndex(food => newHead.x === food.x && newHead.y === food.y);
  if (eatenFoodIndex !== -1) {
    score++;
    document.getElementById('score').textContent = score;
    foods.splice(eatenFoodIndex, 1);
    placeFood();
  } else {
    snake.pop();
  }
}

function queueDirection(newDx, newDy) {
  if (newDx === 0 && newDy === 0) return;

  if (!gameStarted) {
    startGame(newDx, newDy);
    return;
  }

  const lastDirection = directionQueue[directionQueue.length - 1] || { dx, dy };
  if (
    (newDx === lastDirection.dx && newDy === lastDirection.dy) ||
    (newDx === -lastDirection.dx && newDy === -lastDirection.dy)
  ) {
    return;
  }

  if (directionQueue.length < 2) {
    directionQueue.push({ dx: newDx, dy: newDy });
  }
}

function placeFood() {
  while (foods.length < 3) {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
      };
    } while (
      snake.some(segment => segment.x === newFood.x && segment.y === newFood.y) ||
      foods.some(food => food.x === newFood.x && food.y === newFood.y)
    );

    foods.push(newFood);
  }
}

function checkCollision() {
  const head = snake[0];
  // Check wall collisions
  if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
    return true;
  }
  // Check self-collision: head hits any body segment
  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      return true;
    }
  }
  return false;
}

function clearCanvas() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function gameLoop(time) {
  if (!gameStarted) return;
  
  const deltaTime = time - lastMoveTime;
  if (deltaTime >= moveInterval) {
    moveSnake();
    if (checkCollision()) {
      gameOver();
      return;
    }
    lastMoveTime = time;
  }
  
  const progress = deltaTime >= moveInterval ? 0 : Math.min(deltaTime / moveInterval, 1);
  
  clearCanvas();
  drawGrid();
  drawFood(time);
  drawSnake(progress);
  
  requestAnimationFrame(gameLoop);
}

function startGame(initialDx, initialDy) {
  // Reset game variables
  snake = [{ x: 10, y: 10 }];
  previousSnake = snake.map(segment => ({ ...segment }));
  dx = initialDx;
  dy = initialDy;
  directionQueue = [];
  score = 0;
  document.getElementById('score').textContent = score;
  foods = [];
  placeFood();
  
  gameStarted = true;
  lastMoveTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function resetGame() {
  gameStarted = false;
  dx = 0; dy = 0;
  directionQueue = [];
  snake = [{ x: 10, y: 10 }];
  previousSnake = snake.map(segment => ({ ...segment }));
  foods = [];
  placeFood();
  
  clearCanvas();
  drawGrid();
  drawFood(Date.now());
  drawSnake(1);
  
  ctx.fillStyle = '#fff';
  ctx.font = '20px Arial';
  ctx.fillText('Press an arrow key or swipe to start!', 40, canvas.height / 2);
}

function gameOver() {
  gameStarted = false;
  alert('💀 Game Over! Your score was: ' + score);
  resetGame();
}

// --- Input Handling ---

// Keyboard Controls
document.addEventListener('keydown', e => {
  let newDx = 0;
  let newDy = 0;

  switch (e.key) {
    case 'ArrowUp':
    case 'w':
      newDy = -1;
      break;
    case 'ArrowDown':
    case 's':
      newDy = 1;
      break;
    case 'ArrowLeft':
    case 'a':
      newDx = -1;
      break;
    case 'ArrowRight':
    case 'd':
      newDx = 1;
      break;
    default:
      return;
  }

  if (e.key.startsWith('Arrow')) e.preventDefault();
  queueDirection(newDx, newDy);
});

// Mobile Swipe Controls
let touchStartX = 0, touchStartY = 0;
canvas.addEventListener('touchstart', e => {
  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
});

canvas.addEventListener('touchend', e => {
  const touch = e.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;
  let newDx = dx;
  let newDy = dy;
  
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    if (deltaX > 30) {
      newDx = 1; newDy = 0;
    } else if (deltaX < -30) {
      newDx = -1; newDy = 0;
    }
  } else {
    if (deltaY > 30) {
      newDx = 0; newDy = 1;
    } else if (deltaY < -30) {
      newDx = 0; newDy = -1;
    }
  }
  
  queueDirection(newDx, newDy);
});

// --- Rounded Rectangle Helper ---
CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  this.beginPath();
  this.moveTo(x + r, y);
  this.arcTo(x + w, y, x + w, y + h, r);
  this.arcTo(x + w, y + h, x, y + h, r);
  this.arcTo(x, y + h, x, y, r);
  this.arcTo(x, y, x + w, y, r);
  this.closePath();
  return this;
};

// Initialize with the reset screen
resetGame();
