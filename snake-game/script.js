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
let fruits = [];
const numFruits = 4;
let bombs = [];
const numBombs = 2;
let score;
let health;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let loopId = null;
let gameStarted = false;

highScoreValue.textContent = highScore;
const healthBar = document.getElementById('healthBar');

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

const fruitImages = [
    'apple.png', 'citrusfruit.png', 'cucumber.png', 'fig.png', 
    'grapefruit.png', 'kiwi.png', 'lemon.png', 'papaya.png', 
    'passionfruit.png', 'pear.png', 'pomegranate.png', 'watermelon.png'
].map(src => {
    const img = new Image();
    img.src = `imgs/${src}`;
    return img;
});

const bombImage = new Image();
bombImage.src = 'imgs/bird.png';

function spawnItem(collection) {
    let newItem;
    do {
        newItem = {
            x: Math.floor(Math.random() * tiles),
            y: Math.floor(Math.random() * tiles),
        };
    } while (
        snake.some(segment => segment.x === newItem.x && segment.y === newItem.y) ||
        fruits.some(f => f.x === newItem.x && f.y === newItem.y) ||
        bombs.some(b => b.x === newItem.x && b.y === newItem.y)
    );
    
    if (collection === 'fruits') {
        newItem.image = fruitImages[Math.floor(Math.random() * fruitImages.length)];
        fruits.push(newItem);
    } else if (collection === 'bombs') {
        bombs.push(newItem);
    }
}

function updateHealthDisplay() {
    healthBar.innerHTML = '';
    for (let i = 0; i < health; i++) {
        healthBar.innerHTML += '♥';
    }
}


function resetGame() {
    initSnake();
    fruits = [];
    bombs = [];
    health = 3;
    updateHealthDisplay();
    for (let i = 0; i < numFruits; i++) {
        spawnItem('fruits');
    }
    for (let i = 0; i < numBombs; i++) {
        spawnItem('bombs');
    }
    score = 0;
    scoreValue.textContent = score.toString();
    canvas.dataset.over = 'false';
    gameStarted = false;

    if (loopId) {
        clearInterval(loopId);
    }
    loopId = setInterval(step, baseSpeed);
}

function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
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

function drawFruits() {
    fruits.forEach(fruit => {
        if (fruit.image && fruit.image.complete) {
            ctx.drawImage(fruit.image, fruit.x * gridSize, fruit.y * gridSize, gridSize, gridSize);
        }
    });
}

function drawBombs() {
    if (bombImage.complete) {
        bombs.forEach(bomb => {
            ctx.drawImage(bombImage, bomb.x * gridSize, bomb.y * gridSize, gridSize, gridSize);
        });
    }
}

function render() {
    drawBoard();
    drawFruits();
    drawBombs();
    drawSnake();
}

function handleGameOver() {
    clearInterval(loopId);
    loopId = null;
    canvas.dataset.over = 'true';
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;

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

const eatSoundSources = ['sounds/chomping sound.mp3', 'sounds/eat sound2.mp3'];
const birdSound = new Audio('sounds/bird sound.mp3');
const backgroundMusic = new Audio('sounds/background music.mp3');
backgroundMusic.loop = true;

function step() {
    if (!gameStarted) return;
    const nextHead = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    backgroundMusic.play();

    // Wall and self collisions are instant game over
    if (
        nextHead.x < 0 || nextHead.x >= tiles ||
        nextHead.y < 0 || nextHead.y >= tiles ||
        snake.some(segment => segment.x === nextHead.x && segment.y === nextHead.y)
    ) {
        handleGameOver();
        return;
    }

    // Bomb collision
    const hitBombIndex = bombs.findIndex(bomb => bomb.x === nextHead.x && bomb.y === nextHead.y);
    if (hitBombIndex > -1) {
        birdSound.play();
        health--;
        updateHealthDisplay();
        bombs.splice(hitBombIndex, 1);
        spawnItem('bombs');
        if (health <= 0) {
            handleGameOver();
            return;
        }
    }

    snake.unshift(nextHead);

    const eatenFruitIndex = fruits.findIndex(f => f.x === nextHead.x && f.y === nextHead.y);
    if (eatenFruitIndex > -1) {
        score += 10;
        scoreValue.textContent = score.toString();
        const randomSoundSrc = eatSoundSources[Math.floor(Math.random() * eatSoundSources.length)];
        const eatAudio = new Audio(randomSoundSrc);
        eatAudio.play();
        fruits.splice(eatenFruitIndex, 1);
        spawnItem('fruits');
    } else {
        // Only pop the tail if we didn't hit a bomb (since we don't grow)
        if (hitBombIndex === -1) {
            snake.pop();
        }
    }

    direction = { ...bufferedDirection };
    render();
}

function handleKeydown(event) {
    if (!gameStarted) {
        gameStarted = true;
        backgroundMusic.play();
    }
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

document.getElementById('up').addEventListener('touchstart', () => handleKeydown({ key: 'ArrowUp' }));
document.getElementById('down').addEventListener('touchstart', () => handleKeydown({ key: 'ArrowDown' }));
document.getElementById('left').addEventListener('touchstart', () => handleKeydown({ key: 'ArrowLeft' }));
document.getElementById('right').addEventListener('touchstart', () => handleKeydown({ key: 'ArrowRight' }));


canvas.dataset.over = 'false';
resetGame();
render();
