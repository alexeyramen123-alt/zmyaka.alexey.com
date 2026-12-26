// ==== Настройки игры ====
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');

const CELL = 20;              // размер клетки
const COLS = canvas.width / CELL;  // 20 колонок
const ROWS = canvas.height / CELL; // 20 строк

let snake, dir, food, score, level, speed, gameLoop, gameOver;

// ==== Инициализация ====
function initGame() {
  snake = [{x: 10, y: 10}];
  dir = {x: 1, y: 0};
  score = 0;
  level = 1;
  speed = 200;                // начальная скорость (мс на шаг)
  gameOver = false;
  placeFood();
  updateHUD();
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(tick, speed);
}

// ==== Еда ====
function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS)
    };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}

// ==== HUD (счёт/уровень) ====
function updateHUD() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
}

// ==== Шаг игры ====
function tick() {
  if (gameOver) return;

  // Новая голова
  const head = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};

  // Проверка стен
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    endGame();
    return;
  }
  // Проверка себя
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    endGame();
    return;
  }

  snake.unshift(head);

  // Поедание еды
  if (head.x === food.x && head.y === food.y) {
    score++;
    updateHUD();
    // Каждые 3 очка — новый уровень и ускорение
    if (score % 3 === 0) {
      level++;
      speed = Math.max(50, speed - 25); // ускоряем, но не быстрее 50мс
      clearInterval(gameLoop);
      gameLoop = setInterval(tick, speed);
      updateHUD();
    }
    placeFood();
  } else {
    snake.pop(); // убираем хвост, если не поели
  }

  draw();
}

// ==== Отрисовка ====
function draw() {
  // Фон поля
  ctx.fillStyle = '#0a2e0a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Сетка (лёгкая)
  ctx.strokeStyle = 'rgba(102,187,106,0.15)';
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();
  }
  for (let j = 0; j <= ROWS; j++) {
    ctx.beginPath();
    ctx.moveTo(0, j * CELL);
    ctx.lineTo(canvas.width, j * CELL);
    ctx.stroke();
  }

  // Еда (яблоко)
  ctx.fillStyle = '#e53935';
  ctx.beginPath();
  ctx.arc(food.x * CELL + CELL/2, food.y * CELL + CELL/2, CELL/2 - 2, 0, Math.PI * 2);
  ctx.fill();

  // Змейка
  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? '#81c784' : '#66bb6a';
    ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
  });

  // Game Over текст
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Игра окончена!', canvas.width/2, canvas.height/2 - 10);
    ctx.font = '18px Arial';
    ctx.fillText('Нажми Enter для рестарта', canvas.width/2, canvas.height/2 + 25);
  }
}

// ==== Конец игры ====
function endGame() {
  gameOver = true;
  clearInterval(gameLoop);
  draw();
}

// ==== Управление ====
document.addEventListener('keydown', (e) => {
  if (gameOver && e.key === 'Enter') {
    initGame();
    return;
  }
  // Стрелки и WASD
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
    if (dir.y === 0) dir = {x: 0, y: -1};
  } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
    if (dir.y === 0) dir = {x: 0, y: 1};
  } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    if (dir.x === 0) dir = {x: -1, y: 0};
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    if (dir.x === 0) dir = {x: 1, y: 0};
  }
  // Запрет прокрутки страницы стрелками
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
  }
});

// ==== Секретный код ====
const secretInput = document.getElementById('secretInput');
const secretBtn = document.getElementById('secretBtn');
const secretText = document.getElementById('secretText');

function checkSecret() {
  if (secretInput.value.trim() === '1451') {
    secretText.style.display = 'block';
  } else {
    secretText.style.display = 'none';
  }
}
secretBtn.addEventListener('click', checkSecret);
secretInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') checkSecret();
});

// ==== Старт ====
initGame();