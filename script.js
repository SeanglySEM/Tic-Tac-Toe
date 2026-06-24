// ============ DOM ELEMENTS ============
const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDiv = document.getElementById('status');
const playerScoreSpan = document.getElementById('player-score');
const drawScoreSpan = document.getElementById('draw-score');
const cpuScoreSpan = document.getElementById('cpu-score');
const newGameBtn = document.getElementById('new-game-btn');
const resetScoreBtn = document.getElementById('reset-score-btn');
const diffButtons = document.querySelectorAll('.diff-btn');
const overlay = document.getElementById('overlay');
const overlayIcon = document.getElementById('overlay-icon');
const overlayText = document.getElementById('overlay-text');
const overlayBtn = document.getElementById('overlay-btn');
const difficultyBadge = document.getElementById('difficulty-badge');

// ============ AUDIO ENGINE ============
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioCtx();
    }
}

function playPlaceSound() {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.15);
}

function playWinSound() {
    initAudio();
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.12);
        gain.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + i * 0.12 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.12 + 0.3);
        osc.start(audioCtx.currentTime + i * 0.12);
        osc.stop(audioCtx.currentTime + i * 0.12 + 0.3);
    });
}

function playLoseSound() {
    initAudio();
    const notes = [400, 350, 300, 200];
    notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.15);
        gain.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.15);
        gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + i * 0.15 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.15 + 0.25);
        osc.start(audioCtx.currentTime + i * 0.15);
        osc.stop(audioCtx.currentTime + i * 0.15 + 0.25);
    });
}

function playDrawSound() {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, audioCtx.currentTime);
    osc.frequency.setValueAtTime(250, audioCtx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.3);
}

function playClickSound() {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.05);
}

// ============ GAME STATE ============
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let difficulty = 'easy';
let scores = {
    easy:    { player: 0, draw: 0, cpu: 0 },
    medium:  { player: 0, draw: 0, cpu: 0 },
    hard:    { player: 0, draw: 0, cpu: 0 },
    '2p':    { player: 0, draw: 0, cpu: 0 }
};

// ============ WIN CONDITIONS ============
const winConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// ============ LOCAL STORAGE ============
function saveScores() {
    localStorage.setItem('ttt-scores', JSON.stringify(scores));
}

function loadScores() {
    const saved = localStorage.getItem('ttt-scores');
    if (saved) {
        scores = JSON.parse(saved);
    }
    updateScoreDisplay();
}

// ============ UPDATE SCORE DISPLAY ============
function updateScoreDisplay() {
    const currentScores = scores[difficulty];
    playerScoreSpan.textContent = currentScores.player;
    drawScoreSpan.textContent = currentScores.draw;
    cpuScoreSpan.textContent = currentScores.cpu;
}

// ============ UPDATE CPU LABEL ============
function updateCpuLabel() {
    const cpuLabel = document.querySelector('.score:nth-child(3) .score-label');
    if (difficulty === '2p') {
        cpuLabel.textContent = 'Player (O)';
    } else {
        cpuLabel.textContent = 'CPU (O)';
    }
}

// ============ INITIALIZATION ============
function initGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
    
    updateCpuLabel();
    updateScoreDisplay();
    
    if (difficulty === '2p') {
        statusDiv.textContent = "Player X's turn";
    } else {
        statusDiv.textContent = "Your turn (X)";
    }
}

// ============ CELL CLICK HANDLER ============
function handleCellClick(event) {
    const cell = event.target;
    const index = parseInt(cell.getAttribute('data-index'));
    
    if (gameBoard[index] !== '' || !gameActive) {
        return;
    }
    
    if (difficulty !== '2p' && currentPlayer !== 'X') {
        return;
    }
    
    makeMove(index, currentPlayer);
    
    if (gameActive && difficulty !== '2p') {
        setTimeout(() => cpuTurn(), 300);
    }
}

// ============ MAKE A MOVE ============
function makeMove(index, player) {
    gameBoard[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add(player.toLowerCase());
    cell.classList.add('taken');
    playPlaceSound();
    
    const winResult = checkWin();
    
    if (winResult) {
        endGame(winResult.winner, winResult.line);
        return;
    }
    
    if (checkDraw()) {
        endGame('draw');
        return;
    }
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
}

// ============ CHECK WIN ============
function checkWin() {
    for (let condition of winConditions) {
        const [a, b, c] = condition;
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            return { winner: gameBoard[a], line: condition };
        }
    }
    return null;
}

// ============ CHECK DRAW ============
function checkDraw() {
    return gameBoard.every(cell => cell !== '');
}

// ============ END GAME ============
function endGame(result, winningLine = []) {
    gameActive = false;
    
    winningLine.forEach(index => cells[index].classList.add('win-highlight'));
    
    setTimeout(() => {
        const currentScores = scores[difficulty];
        
        if (result === 'draw') {
            overlayIcon.textContent = '🤝';
            overlayText.textContent = "It's a draw!";
            currentScores.draw++;
            drawScoreSpan.textContent = currentScores.draw;
            animateScore(drawScoreSpan);
            playDrawSound();
        } else if (result === 'X') {
            overlayIcon.textContent = '🏆';
            if (difficulty === '2p') {
                overlayText.textContent = 'Player X wins!';
            } else {
                overlayText.textContent = 'You win!';
            }
            currentScores.player++;
            playerScoreSpan.textContent = currentScores.player;
            animateScore(playerScoreSpan);
            playWinSound();
        } else if (result === 'O') {
            overlayIcon.textContent = difficulty === '2p' ? '🏆' : '🤖';
            if (difficulty === '2p') {
                overlayText.textContent = 'Player O wins!';
            } else {
                overlayText.textContent = 'CPU wins!';
            }
            currentScores.cpu++;
            cpuScoreSpan.textContent = currentScores.cpu;
            animateScore(cpuScoreSpan);
            difficulty === '2p' ? playWinSound() : playLoseSound();
        }
        
        saveScores();
        overlay.classList.add('show');
    }, 400);
}

// ============ SCORE POP ANIMATION ============
function animateScore(spanElement) {
    spanElement.classList.remove('score-pop');
    void spanElement.offsetWidth;
    spanElement.classList.add('score-pop');
}

// ============ UPDATE STATUS ============
function updateStatus() {
    if (difficulty === '2p') {
        statusDiv.textContent = `Player ${currentPlayer}'s turn`;
    } else if (currentPlayer === 'X') {
        statusDiv.textContent = "Your turn (X)";
    } else {
        statusDiv.textContent = "CPU thinking... (O)";
    }
}

// ============ CPU TURN ============
function cpuTurn() {
    if (!gameActive || currentPlayer !== 'O' || difficulty === '2p') return;
    
    let cpuIndex;
    
    switch (difficulty) {
        case 'easy':
            cpuIndex = getEasyMove();
            break;
        case 'medium':
            cpuIndex = getMediumMove();
            break;
        case 'hard':
            cpuIndex = getHardMove();
            break;
        default:
            cpuIndex = getEasyMove();
    }
    
    if (cpuIndex !== null && cpuIndex !== undefined) {
        makeMove(cpuIndex, 'O');
    }
}

// ============ EASY CPU ============
function getEasyMove() {
    const emptyCells = getEmptyCells();
    if (emptyCells.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    return emptyCells[randomIndex];
}

// ============ MEDIUM CPU ============
function getMediumMove() {
    const emptyCells = getEmptyCells();
    if (emptyCells.length === 0) return null;
    
    for (let index of emptyCells) {
        gameBoard[index] = 'O';
        if (checkWin()) {
            gameBoard[index] = '';
            return index;
        }
        gameBoard[index] = '';
    }
    
    for (let index of emptyCells) {
        gameBoard[index] = 'X';
        if (checkWin()) {
            gameBoard[index] = '';
            return index;
        }
        gameBoard[index] = '';
    }
    
    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    return emptyCells[randomIndex];
}

// ============ HARD CPU (MINIMAX) ============
function getHardMove() {
    const emptyCells = getEmptyCells();
    if (emptyCells.length === 0) return null;
    
    let bestScore = -Infinity;
    let bestMove = emptyCells[0];
    
    for (let index of emptyCells) {
        gameBoard[index] = 'O';
        let score = minimax(gameBoard, 0, false);
        gameBoard[index] = '';
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = index;
        }
    }
    
    return bestMove;
}

function minimax(board, depth, isMaximizing) {
    const winResult = checkWin();
    if (winResult) {
        return winResult.winner === 'O' ? 10 - depth : depth - 10;
    }
    if (checkDraw()) {
        return 0;
    }
    
    const emptyCells = getEmptyCells();
    
    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let index of emptyCells) {
            board[index] = 'O';
            let score = minimax(board, depth + 1, false);
            board[index] = '';
            bestScore = Math.max(score, bestScore);
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let index of emptyCells) {
            board[index] = 'X';
            let score = minimax(board, depth + 1, true);
            board[index] = '';
            bestScore = Math.min(score, bestScore);
        }
        return bestScore;
    }
}

// ============ HELPER ============
function getEmptyCells() {
    const emptyCells = [];
    gameBoard.forEach((cell, index) => {
        if (cell === '') emptyCells.push(index);
    });
    return emptyCells;
}

// ============ DIFFICULTY HANDLER ============
diffButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        playClickSound();
        diffButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        difficulty = btn.getAttribute('data-difficulty');
        difficultyBadge.textContent = difficulty === '2p' ? '2 Players' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
        initGame();
    });
});

// ============ BUTTON HANDLERS ============
newGameBtn.addEventListener('click', () => {
    playClickSound();
    initGame();
});

resetScoreBtn.addEventListener('click', () => {
    playClickSound();
    scores[difficulty] = { player: 0, draw: 0, cpu: 0 };
    updateScoreDisplay();
    saveScores();
    initGame();
});

// ============ OVERLAY BUTTON ============
overlayBtn.addEventListener('click', () => {
    playClickSound();
    overlay.classList.remove('show');
    initGame();
});

// ============ EVENT LISTENERS ============
cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
});

// ============ START GAME ============
loadScores();
updateScoreDisplay();
updateCpuLabel();
initGame();