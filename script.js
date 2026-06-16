// 테트리스 보드 크기
const COLS = 10;
const ROWS = 20;
const DROP_INTERVAL_MS = 800;

// 라인 삭제 점수 (한 번에 삭제한 줄 수)
const LINE_SCORES = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

// 게임 데이터: 블록 형태만 정의 (표현 정보 없음)
const PIECES = {
  I: { shape: [[1, 1, 1, 1]] },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
    ],
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
    ],
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
    ],
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
    ],
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
    ],
  },
};

const PIECE_TYPES = Object.keys(PIECES);

// 뷰 전용: 블록 타입 → CSS 클래스 매핑
const PIECE_CSS_CLASSES = {
  I: "piece-i",
  O: "piece-o",
  T: "piece-t",
  S: "piece-s",
  Z: "piece-z",
  J: "piece-j",
  L: "piece-l",
};

const ALL_PIECE_CSS_CLASSES = Object.values(PIECE_CSS_CLASSES);

// DOM 요소
const gameBoard = document.getElementById("game-board");
const scoreElement = document.getElementById("score");
const gameStatusElement = document.getElementById("game-status");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");

// 게임 상태
let score = 0;
let board = [];
let currentPiece = null;
let dropTimerId = null;
let isGameOver = false;

const GAME_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " "]);

/**
 * CSS 그리드 크기를 JS 상수와 동기화합니다.
 */
function applyBoardCssVariables() {
  document.documentElement.style.setProperty("--board-cols", COLS);
  document.documentElement.style.setProperty("--board-rows", ROWS);
}

/**
 * shape 배열을 깊은 복사합니다.
 */
function copyShape(shape) {
  return shape.map((row) => [...row]);
}

/**
 * 블록 타입에 해당하는 CSS 클래스를 반환합니다.
 */
function getPieceCssClass(type) {
  return PIECE_CSS_CLASSES[type] ?? null;
}

/**
 * 셀 DOM의 채움/색상 클래스를 설정합니다.
 */
function setCellAppearance(cell, type) {
  cell.classList.remove("filled", ...ALL_PIECE_CSS_CLASSES);

  if (!type) {
    return;
  }

  const cssClass = getPieceCssClass(type);
  if (cssClass) {
    cell.classList.add("filled", cssClass);
  }
}

/**
 * 빈 보드 배열을 생성합니다.
 * 0 = 빈 칸, 문자열 = 고정된 블록 타입
 */
function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

/**
 * piece를 (dx, dy)만큼 이동했을 때 matrix 위에서 이동 가능한지 판정합니다.
 * @param {{ shape: number[][], row: number, col: number }} piece
 * @param {number} dx - 열 이동량
 * @param {number} dy - 행 이동량
 * @param {Array<Array<string|number>>} matrix - 고정 블록 보드
 */
function canMove(piece, dx, dy, matrix) {
  const { shape, row, col } = piece;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) {
        continue;
      }

      const newRow = row + r + dy;
      const newCol = col + c + dx;

      if (newRow < 0 || newRow >= ROWS || newCol < 0 || newCol >= COLS) {
        return false;
      }

      if (matrix[newRow][newCol]) {
        return false;
      }
    }
  }

  return true;
}

/**
 * 고정 보드와 현재 블록을 합친 표시용 그리드를 만듭니다. (DOM 없음)
 * @returns {Array<Array<string|number>>}
 */
function buildDisplayGrid() {
  const grid = board.map((row) => [...row]);

  if (!currentPiece) {
    return grid;
  }

  const { shape, row, col, type } = currentPiece;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) {
        continue;
      }

      const boardRow = row + r;
      const boardCol = col + c;

      if (boardRow < 0 || boardRow >= ROWS || boardCol < 0 || boardCol >= COLS) {
        continue;
      }

      grid[boardRow][boardCol] = type;
    }
  }

  return grid;
}

/**
 * 표시용 그리드에서 특정 칸의 블록 타입을 반환합니다.
 */
function getDisplayCell(row, col) {
  return buildDisplayGrid()[row][col] || null;
}

/**
 * 블록을 생성합니다.
 * @param {string} [type] - 블록 종류 (I, O, T, S, Z, J, L). 생략 시 랜덤.
 */
function createPiece(type) {
  let pieceType = type;

  if (!pieceType || !PIECES[pieceType]) {
    pieceType = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
  }

  const { shape } = PIECES[pieceType];

  return {
    type: pieceType,
    shape: copyShape(shape),
    row: 0,
    col: Math.floor((COLS - shape[0].length) / 2),
  };
}

/**
 * 현재 블록을 보드에 고정합니다.
 */
function lockPiece() {
  if (!currentPiece) {
    return;
  }

  const { shape, row, col, type } = currentPiece;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) {
        continue;
      }

      board[row + r][col + c] = type;
    }
  }
}

/**
 * 고정 후 새 블록을 생성합니다.
 * @returns {boolean} 새 블록 배치 가능 여부
 */
function spawnPiece() {
  const piece = createPiece();

  if (!canMove(piece, 0, 0, board)) {
    currentPiece = null;
    return false;
  }

  currentPiece = piece;
  return true;
}

/**
 * 가득 찬 줄을 삭제하고 위 줄을 내립니다.
 * @returns {number} 삭제한 줄 수
 */
function clearLines() {
  let linesCleared = 0;

  for (let row = ROWS - 1; row >= 0; row--) {
    const isFull = board[row].every((cell) => cell !== 0);

    if (!isFull) {
      continue;
    }

    board.splice(row, 1);
    board.unshift(Array(COLS).fill(0));
    linesCleared += 1;
    row += 1;
  }

  return linesCleared;
}

/**
 * 삭제한 줄 수에 따라 점수를 더합니다.
 */
function addScore(linesCleared) {
  if (linesCleared === 0) {
    return;
  }

  const points = LINE_SCORES[linesCleared] ?? linesCleared * 100;
  score += points;
  updateScore();
}

/**
 * 게임 오버 상태로 전환합니다.
 */
function triggerGameOver() {
  stopGame();
  isGameOver = true;
  currentPiece = null;
  showGameOverMessage();
}

/**
 * 게임 오버 메시지를 표시합니다.
 */
function showGameOverMessage() {
  gameStatusElement.textContent = "게임 오버 — 재시작 버튼을 누르세요";
  gameStatusElement.classList.add("is-game-over");
}

/**
 * 게임 상태 메시지를 초기화합니다.
 */
function clearGameStatus() {
  gameStatusElement.textContent = "";
  gameStatusElement.classList.remove("is-game-over");
}

/**
 * 블록을 고정하고 라인을 삭제한 뒤 다음 블록을 생성합니다.
 */
function lockAndSpawnNext() {
  lockPiece();
  currentPiece = null;

  const linesCleared = clearLines();
  addScore(linesCleared);

  if (!spawnPiece()) {
    triggerGameOver();
  }
}

/**
 * 게임이 진행 중이고 조작 가능한 상태인지 확인합니다.
 */
function isGameActive() {
  return dropTimerId !== null && !isGameOver && currentPiece !== null;
}

/**
 * shape를 시계 방향 90도 회전합니다.
 */
function rotateShape(shape) {
  const rows = shape.length;
  const cols = shape[0].length;
  const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rotated[c][rows - 1 - r] = shape[r][c];
    }
  }

  return rotated;
}

/**
 * 충돌 판정을 통과할 때만 블록을 이동합니다.
 */
function tryMovePiece(dx, dy) {
  if (!isGameActive()) {
    return false;
  }

  if (canMove(currentPiece, dx, dy, board)) {
    currentPiece.col += dx;
    currentPiece.row += dy;
    renderBoard();
    return true;
  }

  return false;
}

/**
 * 회전 후 충돌하면 회전을 취소합니다.
 */
function tryRotatePiece() {
  if (!isGameActive()) {
    return;
  }

  const rotatedShape = rotateShape(currentPiece.shape);
  const rotatedPiece = {
    ...currentPiece,
    shape: rotatedShape,
  };

  if (!canMove(rotatedPiece, 0, 0, board)) {
    return;
  }

  currentPiece.shape = rotatedShape;
  renderBoard();
}

/**
 * 한 칸 아래로 빠르게 내립니다.
 */
function softDrop() {
  tryMovePiece(0, 1);
}

/**
 * 바닥까지 즉시 낙하한 뒤 블록을 고정합니다.
 */
function hardDrop() {
  if (!isGameActive()) {
    return;
  }

  while (canMove(currentPiece, 0, 1, board)) {
    currentPiece.row += 1;
  }

  lockAndSpawnNext();
  renderBoard();
}

/**
 * 현재 블록을 한 칸 아래로 내립니다. 충돌 시 고정 후 새 블록을 생성합니다.
 */
function dropPiece() {
  if (!currentPiece) {
    return;
  }

  if (canMove(currentPiece, 0, 1, board)) {
    currentPiece.row += 1;
    renderBoard();
    return;
  }

  lockAndSpawnNext();
  renderBoard();
}

/**
 * 키보드 입력을 처리합니다.
 */
function handleKeyDown(event) {
  if (!GAME_KEYS.has(event.key)) {
    return;
  }

  event.preventDefault();

  if (!isGameActive()) {
    return;
  }

  switch (event.key) {
    case "ArrowLeft":
      tryMovePiece(-1, 0);
      break;
    case "ArrowRight":
      tryMovePiece(1, 0);
      break;
    case "ArrowDown":
      softDrop();
      break;
    case "ArrowUp":
      tryRotatePiece();
      break;
    case " ":
      hardDrop();
      break;
  }
}

/**
 * 키보드 이벤트를 한 번만 등록합니다.
 */
function setupKeyboardControls() {
  document.addEventListener("keydown", handleKeyDown);
}

/**
 * 자동 낙하 타이머를 시작합니다.
 */
function startGame() {
  if (dropTimerId !== null || isGameOver) {
    return;
  }

  dropTimerId = setInterval(dropPiece, DROP_INTERVAL_MS);
}

/**
 * 자동 낙하 타이머를 중지합니다.
 */
function stopGame() {
  if (dropTimerId === null) {
    return;
  }

  clearInterval(dropTimerId);
  dropTimerId = null;
}

/**
 * 고정된 보드 칸을 화면에 그립니다.
 */
function renderBoard() {
  gameBoard.innerHTML = "";

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cell = document.createElement("div");
      cell.className = "cell";

      const cellType = board[row][col];
      if (cellType) {
        setCellAppearance(cell, cellType);
      }

      gameBoard.appendChild(cell);
    }
  }

  drawPiece();
}

/**
 * 현재 블록을 보드 위에 그립니다.
 */
function drawPiece() {
  if (!currentPiece || gameBoard.children.length === 0) {
    return;
  }

  const cells = gameBoard.children;
  const { shape, row, col, type } = currentPiece;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) {
        continue;
      }

      const boardRow = row + r;
      const boardCol = col + c;

      if (boardRow < 0 || boardRow >= ROWS || boardCol < 0 || boardCol >= COLS) {
        continue;
      }

      const index = boardRow * COLS + boardCol;
      setCellAppearance(cells[index], type);
    }
  }
}

/**
 * 점수를 화면에 표시합니다.
 */
function updateScore() {
  scoreElement.textContent = score;
}

/**
 * 게임을 초기화합니다.
 */
function initGame() {
  stopGame();
  isGameOver = false;
  score = 0;
  board = createEmptyBoard();
  currentPiece = createPiece();
  clearGameStatus();
  updateScore();
  renderBoard();
}

startBtn.addEventListener("click", () => {
  startGame();
});

restartBtn.addEventListener("click", () => {
  initGame();
});

applyBoardCssVariables();
setupKeyboardControls();
initGame();
