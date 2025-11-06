const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreValue = document.getElementById('scoreValue');
const highScoreValue = document.getElementById('highScoreValue');

const gridSize = 30;
const tiles = canvas.width / gridSize;
const baseSpeed = 140; // milliseconds per step (desktop pacing)

let snake;
let direction;
let bufferedDirection;
let fruit;
let score;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let loopId = null;

highScoreValue.textContent = highScore;

function initSnake() {
    const center = Math.floor(tiles / 2);
    snake = [
        { x: center, y: center },
        { x: center - 1, y: center },
        { x: center - 2, y: center }
    ];
    direction = { x: 1, y: 0 };
    bufferedDirection = { ...direction };
}

function spawnFruit() {
    do {
        fruit = {
            x: Math.floor(Math.random() * tiles),
            y: Math.floor(Math.random() * tiles)
        };
    } while (snake.some(segment => segment.x === fruit.x && segment.y === fruit.y));
}

function resetGame() {
    initSnake();
    spawnFruit();
    score = 0;
    scoreValue.textContent = score.toString();
    canvas.dataset.over = 'false';

    if (loopId) {
        clearInterval(loopId);
    }
    loopId = setInterval(step, baseSpeed);
}

function drawBoard() {
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    for (let i = 0; i <= tiles; i++) {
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

function drawSnake() {
    snake.forEach((segment, index) => {
        if (index === 0) {
            ctx.fillStyle = '#ff5d73'; // Red for the head
        } else {
            // Alternating light and dark green for the body
            ctx.fillStyle = (index % 2 === 1) ? '#4ef3a3' : '#2bc47a';
        }
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.strokeRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
    });
}

function drawFruit() {
    const centerX = fruit.x * gridSize + gridSize / 2;
    const centerY = fruit.y * gridSize + gridSize / 2;

    ctx.fillStyle = '#ff5d73';
    ctx.beginPath();
    ctx.arc(centerX, centerY, gridSize / 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#53d769';
    ctx.beginPath();
    ctx.ellipse(centerX - 6, centerY - gridSize / 2.4, 6, 12, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
}

function render() {
    drawBoard();
    drawFruit();
    drawSnake();
}

function handleGameOver() {
    clearInterval(loopId);
    loopId = null;
    canvas.dataset.over = 'true';

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreValue.textContent = highScore;
    }

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#fefefe';
    ctx.font = 'bold 48px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '24px "Segoe UI"';
    ctx.fillText('Press Enter to restart', canvas.width / 2, canvas.height / 2 + 22);
    ctx.textAlign = 'left';
}

function step() {
    const nextHead = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // collisions
    if (
        nextHead.x < 0 || nextHead.x >= tiles ||
        nextHead.y < 0 || nextHead.y >= tiles ||
        snake.some(segment => segment.x === nextHead.x && segment.y === nextHead.y)
    ) {
        handleGameOver();
        return;
    }

    snake.unshift(nextHead);

    if (nextHead.x === fruit.x && nextHead.y === fruit.y) {
        score += 10;
        scoreValue.textContent = score.toString();
        spawnFruit();
    } else {
        snake.pop();
    }

    direction = { ...bufferedDirection };
    render();
}

function handleKeydown(event) {
    switch (event.key) {
        case 'ArrowUp':
            if (direction.y === 0) bufferedDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
            if (direction.y === 0) bufferedDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
            if (direction.x === 0) bufferedDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
            if (direction.x === 0) bufferedDirection = { x: 1, y: 0 };
            break;
        case 'Enter':
            if (canvas.dataset.over === 'true' || !loopId) {
                resetGame();
                render();
            }
            break;
    }
}

document.addEventListener('keydown', handleKeydown);

canvas.dataset.over = 'false';
resetGame();
render();
