// ==================== ABILITY LOGIC ====================
cancelBtn.style.display = "none";
cancelBtn.addEventListener("click", () => {
  if (!activeAbility) return;
  activeAbility = null;
  backwardPending = false;
  clearHighlights();
  removeMessage();
  hideCancelButton();
  showMessage("Ability cancelled");
});

function showCancelButton() { cancelBtn.style.display = "block"; }
function hideCancelButton() { cancelBtn.style.display = "none"; }
function clearHighlights() {
  document.querySelectorAll(".abilityHighlight").forEach(sq => {
    sq.classList.remove("abilityHighlight");
    sq.onclick = null;
  });
}
function showMessage(msg) {
  if (activeMessage) activeMessage.remove();
  const text = document.createElement("div");
  text.classList.add("floating-message");
  text.textContent = msg;
  document.body.appendChild(text);
  activeMessage = text;
}
function removeMessage() {
  if (!activeMessage) return;
  activeMessage.classList.add("fade-out");
  setTimeout(() => { if(activeMessage) activeMessage.remove(); activeMessage=null; },600);
}

// ==================== BACKWARD ABILITY ====================
document.getElementById("backwardStepBtn").addEventListener("click", () => {
  if (rp[currentPlayer] < 1) { showMessage("Not enough RP!"); return; }
  if (!hasAvailableBackwardMove()) { showMessage("No pieces can move backward!"); return; }
  activeAbility = "backward";
  backwardPending = true;
  showMessage("Backward ability activated! Select a piece to move backward.");
  showCancelButton();
});

function hasAvailableBackwardMove() {
  for(let row=0; row<8; row++){
    for(let col=0; col<8; col++){
      const piece=boardState[row][col];
      if(piece && piece.dataset.player==currentPlayer && !piece.classList.contains("dama")){
        const dirs = currentPlayer==1 ? [[1,-1],[1,1]] : [[-1,-1],[-1,1]];
        for(const [dr,dc] of dirs){
          const nr=row+dr,nc=col+dc;
          if(nr>=0 && nr<8 && nc>=0 && nc<8){
            const sq=getSquare(nr,nc);
            if(!sq.querySelector(".piece")) return true;
          }
        }
      }
    }
  }
  return false;
}

board.addEventListener("click", e => {
  if(!activeAbility) return;
  const piece=e.target.closest(".piece");
  if(!piece) return;
  if(activeAbility==="backward" && piece.classList.contains(`player${currentPlayer}`) && !piece.classList.contains("dama")){
    highlightPieceBackwardMoves(piece);
  }
});

function highlightPieceBackwardMoves(piece){
  clearHighlights();
  const oldSquare=piece.parentElement;
  const row=parseInt(oldSquare.dataset.row);
  const col=parseInt(oldSquare.dataset.col);
  const dirs = currentPlayer==1 ? [[1,-1],[1,1]] : [[-1,-1],[-1,1]];
  dirs.forEach(([dr,dc])=>{
    const nr=row+dr,nc=col+dc;
    if(nr>=0 && nr<8 && nc>=0 && nc<8){
      const sq=getSquare(nr,nc);
      if(!sq.querySelector(".piece")){
        sq.classList.add("abilityHighlight");
        sq.onclick = ()=>performBackwardMove(piece,sq);
      }
    }
  });
}

function performBackwardMove(piece,targetSquare){
  const oldSquare=piece.parentElement;
  const oldRow=parseInt(oldSquare.dataset.row);
  const oldCol=parseInt(oldSquare.dataset.col);
  const newRow=parseInt(targetSquare.dataset.row);
  const newCol=parseInt(targetSquare.dataset.col);

  boardState[oldRow][oldCol]=null;
  boardState[newRow][newCol]=piece;
  oldSquare.removeChild(piece);
  targetSquare.appendChild(piece);

  clearHighlights();
  deductRP(currentPlayer, 1);


  activeAbility=null;
  backwardPending=false;
  removeMessage();
  hideCancelButton();
  switchTurn();
}

// ==================== REVIVE ABILITY ====================
document.getElementById("revivePieceBtn").addEventListener("click", ()=>{
  if(rp[currentPlayer]<3){ showMessage("Not enough RP!"); return; }
  activeAbility="revive";
  showMessage("Revive ability activated! Select a square to revive a piece.");
  showCancelButton();
  highlightReviveSquares();
});

function highlightReviveSquares(){
  clearHighlights();
  const validRows=currentPlayer===1 ? [5,6,7] : [0,1,2];
  validRows.forEach(row=>{
    for(let col=0; col<8; col++){
      const sq=getSquare(row,col);
      if(!boardState[row][col] && sq.classList.contains("black")){
        sq.classList.add("abilityHighlight");
        sq.onclick=()=>performRevive(sq);
      }
    }
  });
}

function performRevive(targetSquare){
  const row=parseInt(targetSquare.dataset.row);
  const col=parseInt(targetSquare.dataset.col);
  const newPiece=document.createElement("div");
  newPiece.classList.add("piece",`player${currentPlayer}`);
  newPiece.dataset.player=currentPlayer;
  targetSquare.appendChild(newPiece);
  boardState[row][col]=newPiece;

  newPiece.classList.add("revive-animation");
  setTimeout(()=>newPiece.classList.remove("revive-animation"),1000);

  clearHighlights();
  const revivalCost = 3; 
  deductRP(currentPlayer, revivalCost);


  activeAbility=null;
  removeMessage();
  hideCancelButton();
  switchTurn();
}