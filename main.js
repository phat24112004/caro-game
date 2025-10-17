const cells = document.querySelectorAll(".cell");
const restartBtn = document.getElementById("restart-btn");
const playerButtons = document.querySelectorAll(".player-btn");
const difficultySelect = document.getElementById("diff");
let currentPlayer = "X";


let board = ["", "", "", "", "", "", "", "", ""];
let isFriendMode = false;
let gameOver = false;
const winPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

// Hàm đổi lượt người chơi
function switchPlayer() {
  if (currentPlayer === "X") {
    currentPlayer = "O";
  } else {
    currentPlayer = "X";
  }
}

// Hàm kiểm tra người chơi có thắng không
function checkWin(player) {
  for (let i = 0; i < winPatterns.length; i++) {
    const p = winPatterns[i];
    if (board[p[0]] === player && board[p[1]] === player && board[p[2]] === player) {
      return true;
    }
  }
  return false;
}

// Hàm kiểm tra hòa
function checkDraw() {
  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      return false;
    }
  }
  return true;
}

// Khi người chơi bấm vào ô
function handleClick(index) {
  if (board[index] !== "" || gameOver === true) {
    return;
  }

  board[index] = currentPlayer;
  cells[index].textContent = currentPlayer;

  if (checkWin(currentPlayer)) {
    alert(currentPlayer + "WIN");
    gameOver = true;
    return;
  }

  if (checkDraw()) {
    alert("DRAW");
    gameOver = true;
    return;
  }

  switchPlayer();

  if (isFriendMode === false && currentPlayer === "O") {
    setTimeout(botMove, 300);
  }
}

// Máy đánh
function botMove() {
  const level = difficultySelect.value;

  const empty = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      empty.push(i);
    }
  }

  if (empty.length === 0 || gameOver === true) {
    return;
  }

  let move;

  if (level === "easy") {
    const rand = Math.floor(Math.random() * empty.length);
    move = empty[rand];
  } else if (level === "medium") {
    move = findBest("O");
    if (move === null) {
      move = findBest("X");
    }
    if (move === null) {
      const rand2 = Math.floor(Math.random() * empty.length);
      move = empty[rand2];
    }
  } else if (level === "impossible") {
    const result = minimax(board, "O");
    move = result.index;
  }

  board[move] = "O";
  cells[move].textContent = "O";

  if (checkWin("O")) {
    alert("O WIN!");
    gameOver = true;
    return;
  }

  if (checkDraw()) {
    alert("DRAW");
    gameOver = true;
    return;
  }

  switchPlayer();
}

// Tìm nước đi tốt để thắng hoặc chặn
function findBest(player) {
  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      board[i] = player;
      const win = checkWin(player);
      board[i] = "";
      if (win) {
        return i;
      }
    }
  }
  return null;
}

// Thuật toán minimax cho chế độ "không thể thắng"
function minimax(newBoard, player) {
  const empty = [];
  for (let i = 0; i < newBoard.length; i++) {
    if (newBoard[i] === "") {
      empty.push(i);
    }
  }

  if (checkWin("X")) return { score: -10 };
  if (checkWin("O")) return { score: 10 };
  if (empty.length === 0) return { score: 0 };

  const moves = [];

  for (let i = 0; i < empty.length; i++) {
    const move = {};
    move.index = empty[i];
    newBoard[empty[i]] = player;

    const result = minimax(newBoard, player === "O" ? "X" : "O");
    move.score = result.score;

    newBoard[empty[i]] = "";
    moves.push(move);
  }

  let bestMove;
  if (player === "O") {
    let bestScore = -9999;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = 9999;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }

  return moves[bestMove];
}

// Gán sự kiện click cho từng ô
for (let i = 0; i < cells.length; i++) {
  (function(index) {
    cells[index].addEventListener("click", function() {
      handleClick(index);
    });
  })(i);
}

// Khi bấm nút chơi lạ
restartBtn.addEventListener("click", function() {
  board = ["", "", "", "", "", "", "", "", ""];
  for (let i = 0; i < cells.length; i++) {
    cells[i].textContent = "";
  }
  currentPlayer = "X";
  gameOver = false;
  isFriendMode = difficultySelect.value === "friend";

  if (!isFriendMode && currentPlayer === "O") {
    setTimeout(botMove, 300);
  }
});

// Chọn người chơi bắt đầu
for (let i = 0; i < playerButtons.length; i++) {
  playerButtons[i].addEventListener("click", function() {
    for (let j = 0; j < playerButtons.length; j++) {
      playerButtons[j].classList.remove("selected");
    }

    this.classList.add("selected");

    if (this.textContent.indexOf("X") !== -1) {
      currentPlayer = "X";
    } else {
      currentPlayer = "O";
    }

    if (!isFriendMode && currentPlayer === "O") {
      setTimeout(botMove, 300);
    }
  });
}

// Khi thay đổi chế độ chơi
difficultySelect.addEventListener("change", function() {
  if (difficultySelect.value === "friend") {
    isFriendMode = true;
  } else {
    isFriendMode = false;
  }
});
