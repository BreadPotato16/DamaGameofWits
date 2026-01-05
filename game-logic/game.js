// ======= Dama of Wits Game Script =======

// ==================== ELEMENTS ====================
const board = document.getElementById("board");
const rpPlayer1Display = document.getElementById("rpPlayer1");
const rpPlayer2Display = document.getElementById("rpPlayer2");
const turnIndicator = document.getElementById("turnIndicator");
const timerDisplay = document.getElementById("timer");
const floatingContainer = document.getElementById("floatingTextContainer");

const frontPage = document.getElementById("frontPage");
const startGameBtn = document.getElementById("startGameBtn");
const gameMechanicsBtn = document.getElementById("gameMechanicsBtn");
const gameMechanicsPanel = document.getElementById("gameMechanicsPanel");
const closeMechanicsBtn = document.getElementById("closeMechanicsBtn");
const gameWrapper = document.querySelector(".gameWrapper");

const cancelBtn = document.getElementById("cancelAbilityBtn");

// ==================== GAME STATE ====================
let boardState = [];
let currentPlayer = 1;
let selectedPiece = null;
let rp = { 1: 0, 2: 0 };
let gameActive = true;
let timerStarted = false;
let activeAbility = null;
let backwardPending = false;
let activeMessage = null;
let lastMovedPiece = null;
let boardHistory = []; 

// Timer
let timeLeft = 600;
let timerInterval = null;

// ==================== TIMER FUNCTIONS ====================
function startTimer() {
  timerInterval = setInterval(() => {
    if (!gameActive) return clearInterval(timerInterval);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `Time: ${minutes}:${seconds.toString().padStart(2, "0")}`;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      gameActive = false;
      let winner;
      if (rp[1] > rp[2]) winner = "Player 1";
      else if (rp[2] > rp[1]) winner = "Player 2";
      else winner = "No one wins, it's a Draw";

      showFloatingMessage(`Time's up! ${winner} wins by RP!`, null, "alert");
    }
    timeLeft--;
  }, 1000);
}


function pauseTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

function resumeTimer() {
  if (!timerInterval && gameActive) startTimer();
}

// ==================== BOARD INITIALIZATION ====================
function createBoard() {
  board.innerHTML = "";
  boardState = Array(8).fill(null).map(() => Array(8).fill(null));

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement("div");
      square.classList.add("square", (row + col) % 2 === 0 ? "white" : "black");
      square.dataset.row = row;
      square.dataset.col = col;

      // Place initial pieces
      if ((row + col) % 2 !== 0) {
        if (row < 3) addPiece(square, 2);
        else if (row > 4) addPiece(square, 1);
      }

      square.addEventListener("click", () => handleSquareClick(row, col));
      board.appendChild(square);
    }
  }
}

function addPiece(square, player) {
  const piece = document.createElement("div");
  piece.classList.add("piece", `player${player}`);
  piece.dataset.player = player;
  piece.style.width = "50px";
  piece.style.height = "50px";

  square.appendChild(piece);
  boardState[square.dataset.row][square.dataset.col] = piece;
}

// ==================== GAME LOGIC ====================
function handleSquareClick(row, col) {
  if (!gameActive) return;
  if (activeAbility) return;

  // If we are in a forced chain capture state
  if (window.forcedChain && window.forcedChain.active) {
    const [fRow, fCol] = window.forcedChain.position;

    // If clicking the same piece allowed to chain
    if (row === fRow && col === fCol) {
      // Only allow moves that result in another capture
      selectPiece(row, col);
      return;
    } else if (selectedPiece) {
      const [fromRow, fromCol] = selectedPiece;
      const move = isValidMove(fromRow, fromCol, row, col);

      if (move && move.capture && fromRow === fRow && fromCol === fCol) {
        // Allow capture continuation
        movePiece(fromRow, fromCol, row, col, move.capture);
        clearSelection();
        return;
      } else {
        showFloatingMessage("You must continue your chain capture!", null, "alert");
        return;
      }
    } else {
      showFloatingMessage("You must continue your chain capture!", null, "alert");
      return;
    }
  }

  // Normal turn logic if no forced chain
  const piece = boardState[row][col];
  if (selectedPiece) {
    const [fromRow, fromCol] = selectedPiece;
    const move = isValidMove(fromRow, fromCol, row, col);
    if (move) {
      movePiece(fromRow, fromCol, row, col, move.capture);
      clearSelection();
    } else {
      clearSelection();
      if (piece && piece.dataset.player == currentPlayer) selectPiece(row, col);
    }
  } else if (piece && piece.dataset.player == currentPlayer) {
    selectPiece(row, col);
  }
}


function selectPiece(row, col) {
  clearSelection();
  selectedPiece = [row, col];
  getSquare(row, col).classList.add("selected");
}

function clearSelection() {
  document.querySelectorAll(".square").forEach(sq => sq.classList.remove("selected"));
  selectedPiece = null;
}

function getSquare(row, col) {
  return document.querySelector(`.square[data-row='${row}'][data-col='${col}']`);
}

// ==================== MOVE VALIDATION ====================
function isValidMove(fromRow, fromCol, toRow, toCol) {
  const piece = boardState[fromRow][fromCol];
  if (!piece || boardState[toRow][toCol]) return false;

  const player = parseInt(piece.dataset.player);
  const isDama = piece.classList.contains("dama");
  const rowDiff = toRow - fromRow;
  const colDiff = toCol - fromCol;

  // Normal move
  if (!isDama && Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 1) {
    if ((player === 1 && rowDiff === -1) || (player === 2 && rowDiff === 1))
      return { capture: false };
  }

  // Capture move
  if (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 2) {
    const midRow = (fromRow + toRow) / 2;
    const midCol = (fromCol + toCol) / 2;
    const midPiece = boardState[midRow][midCol];
    if (midPiece && midPiece.dataset.player != player)
      return { capture: { row: midRow, col: midCol } };
  }

  // Dama long-range
  if (isDama) {
    const dr = Math.sign(rowDiff);
    const dc = Math.sign(colDiff);
    if (Math.abs(rowDiff) === Math.abs(colDiff)) {
      let r = fromRow + dr, c = fromCol + dc;
      let enemyFound = null;
      while (r !== toRow && c !== toCol) {
        const target = boardState[r][c];
        if (target) {
          if (target.dataset.player == player) return false;
          if (enemyFound) return false;
          enemyFound = { row: r, col: c };
        }
        r += dr; c += dc;
      }
      return { capture: enemyFound };
    }
  }

  return false;
}

// ==================== MOVE EXECUTION ====================
function movePiece(fromRow, fromCol, toRow, toCol, capture) {
  const piece = boardState[fromRow][fromCol];
  boardState[fromRow][fromCol] = null;
  boardState[toRow][toCol] = piece;
  getSquare(toRow, toCol).appendChild(piece);
  removeMessage();

  if (!timerStarted && piece.dataset.player == "1") {
    startTimer();
    timerStarted = true;
    gameStarted = true;
  }

  if (capture) {
  const capturedPiece = boardState[capture.row][capture.col];
  getSquare(capture.row, capture.col).innerHTML = "";
  boardState[capture.row][capture.col] = null;

  const someoneWon = checkWinCondition();

  if (!someoneWon) {
    // Record board state for threefold repetition
    if (recordBoardState()) return; // game ended in draw

    setTimeout(() => {
      lastMovedPiece = piece;
      showRiddle(piece.dataset.player);
    }, 350);

    setTimeout(() => checkChainCapture(toRow, toCol), 300);
  }

} else {
  checkPromotion(toRow, piece);

  if (!checkWinCondition()) {
    // Record board state for threefold repetition
    if (!recordBoardState()) switchTurn();
  }
}
}

// ====== WIN CONDITION FUNCTION ======
function checkWinCondition() {
  const player1Pieces = boardState.flat().filter(p => p && p.dataset.player == 1).length;
  const player2Pieces = boardState.flat().filter(p => p && p.dataset.player == 2).length;

  if (player1Pieces === 0) {
    gameActive = false;
    showFloatingMessage("All Player 1 pieces are gone! Player 2 wins!", null, "alert");
    return true;
  }

  if (player2Pieces === 0) {
    gameActive = false;
    showFloatingMessage("All Player 2 pieces are gone! Player 1 wins!", null, "alert");
    return true;
  }

  return false;
}

// ==================== DAMA PROMOTION ====================
function checkPromotion(row, piece) {
  const player = parseInt(piece.dataset.player);
  if ((player === 1 && row === 0) || (player === 2 && row === 7)) {
    piece.classList.add("dama", "damaShine");
  }
}

// ==================== CHAIN CAPTURE ====================
function checkChainCapture(row, col) {
  const piece = boardState[row][col];
  const player = piece.dataset.player;
  const moves = [[-2, -2], [-2, 2], [2, -2], [2, 2]];

  let chainPossible = false;
  for (const [dr, dc] of moves) {
    const newRow = row + dr, newCol = col + dc;
    const midRow = row + dr / 2, midCol = col + dc / 2;

    if (
      newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8 &&
      !boardState[newRow][newCol] &&
      boardState[midRow][midCol] &&
      boardState[midRow][midCol].dataset.player != player
    ) {
      chainPossible = true;
      break;
    }
  }

  if (chainPossible) {
    window.forcedChain = { active: true, position: [row, col] };
    highlightAvailableMoves(row, col);
  } else {
    window.forcedChain = { active: false, position: null };
    checkPromotion(row, piece);
    switchTurn();
  }
}

function checkWinCondition() {
  const player1Pieces = boardState.flat().filter(p => p && p.dataset.player == 1).length;
  const player2Pieces = boardState.flat().filter(p => p && p.dataset.player == 2).length;

  if (player1Pieces === 0) {
    gameActive = false;
    showFloatingMessage("All Player 1 pieces are gone! Player 2 wins!", null, "alert");
    return true;
  }

  if (player2Pieces === 0) {
    gameActive = false;
    showFloatingMessage("All Player 2 pieces are gone! Player 1 wins!", null, "alert");
    return true;
  }

  return false;
}

function recordBoardState() {
  // Convert board to a simple string representation
  const boardString = boardState.map(row => row.map(cell => {
    return cell ? cell.dataset.player : "0";
  }).join("")).join("|");

  const key = `${boardString}_P${currentPlayer}`;

  boardHistory.push(key);

  // Count occurrences
  const occurrences = boardHistory.filter(pos => pos === key).length;
  if (occurrences >= 3) {
    showFloatingMessage("Draw! The same position repeated three times.");
    endGame();
    return true; // indicates the game ended
  }

  return false; // game continues
}

function endGame() {
  gameActive = false;
  pauseTimer();
  removeMessage();
  // You can also add more cleanup if needed
}


// ==================== RP & ANIMATIONS ====================
function addRP(player) {
  rp[player]++;
  updateRPDisplay(player, "gold");
}

function deductRP(player, amount) {
  rp[player] -= amount;
  updateRPDisplay(player, "red");
}

function updateRPDisplay(player, glowType = "gold") {
  const display = player == 1 ? rpPlayer1Display : rpPlayer2Display;
  display.textContent = rp[player];

  const box = display.parentElement;

  // Choose the correct glow color
  if (glowType === "red") {
    box.classList.add("rpGlowRed");
    setTimeout(() => box.classList.remove("rpGlowRed"), 800);
  } else {
    box.classList.add("rpGlow");
    setTimeout(() => box.classList.remove("rpGlow"), 800);
  }
}


function switchTurn() {
  currentPlayer = currentPlayer === 1 ? 2 : 1;
  turnIndicator.textContent = `Turn: Player ${currentPlayer}`;
}

// ==================== FRONT PAGE & GAME START ====================
gameWrapper.style.display = "none";

// START GAME BUTTON — fully clean start after returning from main menu
startGameBtn.addEventListener("click", () => {
  if (window.readyForNewGame) {
    resetBoardPieces();
    window.readyForNewGame = false;
  }
  // Remove any leftover floating messages
  const floats = document.querySelectorAll(".floatMessage");
  floats.forEach(f => f.remove());

  // Reset game state completely
  resetGameState();

  // Mark game as active
  gameActive = true;
  selectedPiece = null;
  activeAbility = null;
  backwardPending = false;
  activeMessage = null;
  lastMovedPiece = null;
  timerStarted = false;

  // UI transition
  frontPage.style.animation = "fadeOut 0.8s forwards";
  setTimeout(() => {
    frontPage.style.display = "none";
    gameWrapper.style.display = "flex";

    setTimeout(() => {
      gameWrapper.classList.add("show");
      document.getElementById("board").classList.add("show");
      document.getElementById("sidePanel").classList.add("show");
      document.getElementById("abilityPanel").classList.add("show");
    }, 50);
  }, 800);
});



gameMechanicsBtn.addEventListener("click", () => gameMechanicsPanel.style.display = "flex");
closeMechanicsBtn.addEventListener("click", () => gameMechanicsPanel.style.display = "none");

// FadeOut keyframe
const style = document.createElement('style');
style.innerHTML = `@keyframes fadeOut { from{opacity:1;} to{opacity:0;} }`;
document.head.appendChild(style);

// ==================== CONTROL BUTTONS ====================
// ===== Restart & Main Menu Button Logic =====

// Simple state flag: make sure you set this to true when the first move starts
let gameStarted = false;  

const controlPanel = document.getElementById("controlPanel");

// Function to create floating confirmation message
function showFloatingMessage(message, onConfirm = null, type = "confirm") {
  // Remove existing float if any
  const oldFloat = document.querySelector(".floatMessage");
  if (oldFloat) oldFloat.remove();

  const float = document.createElement("div");
  float.className = "floatMessage";

  float.innerHTML = `
    <div class="floatContent">
      <p>${message}</p>
      ${
        type === "confirm"
          ? `<div class="floatBtns">
              <button class="yesBtn">Yes</button>
              <button class="cancelBtn">Cancel</button>
             </div>`
          : `<div class="floatBtns">
              <button class="okBtn">OK</button>
             </div>`
      }
    </div>
  `;

  document.body.appendChild(float);

  // Button handlers
  const yesBtn = float.querySelector(".yesBtn");
  const cancelBtn = float.querySelector(".cancelBtn");
  const okBtn = float.querySelector(".okBtn");

  if (yesBtn)
    yesBtn.onclick = () => {
      float.remove();
      if (onConfirm) onConfirm();
    };
  if (cancelBtn) cancelBtn.onclick = () => float.remove();
  if (okBtn) okBtn.onclick = () => float.remove();
}

// ===== Restart Game Button =====
document.getElementById("restartGameBtn").addEventListener("click", () => {
  if (!gameStarted) {
    showFloatingMessage("Game hasn't started yet.", null, "alert");
    return;
  }

  // Remove any old messages first
  const floats = document.querySelectorAll(".floatMessage, .floating-message");
  floats.forEach(f => f.remove());


  showFloatingMessage("Do you want to restart the game?", () => {
    resetGameState();
    // Only show "Game has been restarted!" if still on game screen
    if (gameWrapper.style.display !== "none") {
      showFloatingMessage("Game has been restarted!", null, "alert");
    }
  });
});

// ===== Restart Game Logic =====
function restartGame() {
  // Reset game state flags
  gameActive = true;
  gameStarted = false;
  timerStarted = false;
  currentPlayer = 1;
  selectedPiece = null;
  activeAbility = null;
  backwardPending = false;
  activeMessage = null;
  lastMovedPiece = null;

  // Reset timer
  resetTimer();

  // Reset RP counters
  resetRP();

  // Reset the board
  resetBoardPieces();

  // Reset UI indicators
  turnIndicator.textContent = `Turn: Player ${currentPlayer}`;
  removeMessage();

}

// ===== Timer Reset =====
function resetTimer() {
  clearInterval(timerInterval);
  timeLeft = 600; // reset to 10 minutes
  timerDisplay.textContent = "Time: 10:00";
  timerInterval = null;
}

// ===== RP Reset =====
function resetRP() {
  rp[1] = 0;
  rp[2] = 0;
  updateRPDisplay(1);
  updateRPDisplay(2);
}

// ===== Board Reset =====
function resetBoardPieces() {
  // Fully clear board
  while (board.firstChild) {
    board.removeChild(board.firstChild);
  }

  // Reset boardState array
  boardState = Array(8).fill(null).map(() => Array(8).fill(null));

  // Recreate the board with fresh pieces
  createBoard();
}



// ===== Main Menu Button =====
document.getElementById("mainMenuBtn").addEventListener("click", () => {
  if (gameStarted && gameActive) {
    // Ask confirmation if game is ongoing
    showFloatingMessage("Game is currently ongoing! Return to Main Menu?", () => {
      resetGameState();
      // Transition back to main menu
      gameWrapper.classList.remove("show");
      gameWrapper.style.display = "none";
      frontPage.style.display = "flex";
      frontPage.style.opacity = "0";
      frontPage.style.animation = "fadeIn 0.8s forwards";

      const frontContent = document.getElementById("frontContent");
      if (frontContent) {
        frontContent.style.display = "block";
        frontContent.style.opacity = "1";
      }
    });
  } else {
    // No game active → go straight to main menu
    resetGameState();
    gameWrapper.classList.remove("show");
    gameWrapper.style.display = "none";
    frontPage.style.display = "flex";
    frontPage.style.opacity = "0";
    frontPage.style.animation = "fadeIn 0.8s forwards";

    const frontContent = document.getElementById("frontContent");
    if (frontContent) {
      frontContent.style.display = "block";
      frontContent.style.opacity = "1";
    }
  }
});

// ===== Helper: Return to Main Menu =====
function resetGameState() {
  // Stop timer
  pauseTimer();
  clearInterval(timerInterval);
  timerInterval = null;

  // Remove floating messages
  const floats = document.querySelectorAll(".floatMessage");
  floats.forEach(f => f.remove());

  // Reset core flags
  gameActive = true;
  gameStarted = false;
  timerStarted = false;
  selectedPiece = null;
  activeAbility = null;
  backwardPending = false;
  activeMessage = null;
  lastMovedPiece = null;

  // Reset current player
  currentPlayer = 1;

  // Reset board history for threefold repetition (FIX: Reset history on restart)
  boardHistory = [];

  // Reset visuals
  resetTimer();
  resetRP();
  resetBoardPieces();

  // Reset UI indicators
  turnIndicator.textContent = `Turn: Player ${currentPlayer}`;
  removeMessage();

  // Mark ready for new game
  window.readyForNewGame = true;
}





