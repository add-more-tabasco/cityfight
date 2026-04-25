// CityFight - Urban Strategy Game
const BOARD_SIZE = 5;
const CENTER_TILE = Math.floor(BOARD_SIZE / 2);

let currentPlayer = 1;
let turn = 1;
let board = [];
let scores = { 1: 0, 2: 0 };
let gameOver = false;

// Initialize game
function initGame() {
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
    currentPlayer = 1;
    turn = 1;
    scores = { 1: 0, 2: 0 };
    gameOver = false;
    renderBoard();
    updateUI();
}

// Render the game board
function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const tile = document.createElement('div');
            tile.className = 'tile';
            tile.dataset.row = row;
            tile.dataset.col = col;
            
            if (row === CENTER_TILE && col === CENTER_TILE) {
                tile.classList.add('center');
            }
            
            if (board[row][col] === 1) {
                tile.classList.add('player1');
                tile.textContent = '🏢';
            } else if (board[row][col] === 2) {
                tile.classList.add('player2');
                tile.textContent = '🏗️';
            }
            
            tile.addEventListener('click', () => handleTileClick(row, col));
            boardEl.appendChild(tile);
        }
    }
}

// Handle tile click
function handleTileClick(row, col) {
    if (gameOver || board[row][col] !== 0) return;
    
    board[row][col] = currentPlayer;
    
    // Check for districts (3 in a row)
    checkDistricts(row, col);
    
    // Center tile bonus
    if (row === CENTER_TILE && col === CENTER_TILE) {
        scores[currentPlayer] += 2;
        showMessage(`Player ${currentPlayer} captured the center! +2 points`);
    }
    
    // Switch player
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    turn++;
    
    // Check if game is over
    if (isBoardFull()) {
        gameOver = true;
        const winner = scores[1] > scores[2] ? 1 : (scores[2] > scores[1] ? 2 : 0);
        if (winner === 0) {
            showMessage("It's a tie! 🤝");
        } else {
            showMessage(`Player ${winner} wins! 🎉`);
        }
    } else {
        showMessage(`Player ${currentPlayer}'s turn`);
    }
    
    renderBoard();
    updateUI();
}

// Check for districts (3 adjacent tiles)
function checkDistricts(row, col) {
    const directions = [
        [[0, 1], [0, 2]], // Horizontal
        [[1, 0], [2, 0]], // Vertical
        [[1, 1], [2, 2]], // Diagonal
        [[1, -1], [2, -2]] // Anti-diagonal
    ];
    
    for (const dir of directions) {
        let count = 1;
        const tiles = [[row, col]];
        
        for (const [dr, dc] of dir) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (newRow >= 0 && newRow < BOARD_SIZE && 
                newCol >= 0 && newCol < BOARD_SIZE && 
                board[newRow][newCol] === currentPlayer) {
                count++;
                tiles.push([newRow, newCol]);
            }
        }
        
        if (count >= 3) {
            scores[currentPlayer] += 3;
            tiles.forEach(([r, c]) => {
                const tileEl = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);
                if (tileEl) tileEl.classList.add('district');
            });
            showMessage(`Player ${currentPlayer} formed a district! +3 points`);
        }
    }
}

// Check if board is full
function isBoardFull() {
    return board.every(row => row.every(cell => cell !== 0));
}

// Update UI elements
function updateUI() {
    document.getElementById('turn').textContent = turn;
    document.getElementById('p1-score').textContent = scores[1];
    document.getElementById('p2-score').textContent = scores[2];
}

// Show message
function showMessage(msg) {
    document.getElementById('message').textContent = msg;
}

// Reset game
document.getElementById('reset-btn').addEventListener('click', initGame);

// Show rules
document.getElementById('rules-btn').addEventListener('click', () => {
    document.getElementById('rules-modal').classList.add('show');
});

function closeRules() {
    document.getElementById('rules-modal').classList.remove('show');
}

// Initialize on load
initGame();
