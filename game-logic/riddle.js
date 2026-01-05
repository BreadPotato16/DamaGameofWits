// ==================== riddle.js — clean version ====================

// Elements
const riddlePopup = document.getElementById("riddlePopup");
const riddleQuestion = document.getElementById("riddleQuestion");
const riddleChoices = document.getElementById("riddleChoices");
const skipRiddleBtn = document.getElementById("skipRiddleBtn");

let currentRiddle = null;

// === Timer control ===
function pauseTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resumeTimer() {
  if (!timerInterval) startTimer(); // assumes startTimer() exists in your main game.js
}

// === Show riddle popup ===
// showRiddle with dama-awareness and safe fallback to lastMovedPiece
function showRiddle(player, pieceArg = null) {
  // stop the timer at once while riddle sequence prepares
  pauseTimer();

  // determine the piece element: explicit arg -> lastMovedPiece fallback
  const piece = pieceArg instanceof Element ? pieceArg : lastMovedPiece;

  // how long to wait to let the dama animation play (ms) — change if needed
  const damaDelayMs = 1000;

  // helper: actually show the riddle popup UI after any delay
  function showNow() {
    currentRiddle = getRandomRiddle(); // non-repeating riddle bank
    riddleQuestion.textContent = currentRiddle.question;

    // shuffle choices so correct answer appears in random slot
    const shuffledChoices = [...currentRiddle.choices].sort(() => Math.random() - 0.5);

    riddleChoices.innerHTML = "";
    shuffledChoices.forEach(choice => {
      const btn = document.createElement("button");
      btn.textContent = choice;
      btn.className = "choiceBtn";
      btn.onclick = () => checkRiddleAnswer(choice, player); // uses your existing handler
      riddleChoices.appendChild(btn);
    });

    riddlePopup.style.display = "flex";
    riddlePopup.dataset.player = player;
  }

  // If we have a piece and it's a dama, delay showing riddle to allow animation to finish
  if (piece && piece.classList && piece.classList.contains("dama")) {
    // small safety: force animation frame then set timeout
    requestAnimationFrame(() => {
      setTimeout(showNow, damaDelayMs);
    });
  } else {
    // no dama → show immediately
    showNow();
  }
}


// === Close riddle popup ===
function closeRiddlePopup() {
  riddlePopup.classList.add("fade-out");
  setTimeout(() => {
    riddlePopup.style.display = "none";
    riddlePopup.classList.remove("fade-out");
    resumeTimer(); // resume timer after popup closes
  }, 600);
}

// === Handle answer selection ===
function checkRiddleAnswer(selected, player, square) {
  // Disable buttons immediately
  document.querySelectorAll(".choiceBtn").forEach(btn => btn.disabled = true);

  if (selected === currentRiddle.answer) {
    rp[player]++;
    updateRPDisplay(player);
  } else {
    showMessage('Incorrect');
  }

  closeRiddlePopup();
}

// === Skip riddle ===
skipRiddleBtn.addEventListener("click", closeRiddlePopup);
