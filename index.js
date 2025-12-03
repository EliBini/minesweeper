// מניעת תפריט קליק ימני
document.addEventListener("contextmenu", e => e.preventDefault());

// משתנים גלובליים
let BOARD_SIZE = 10;
let NUM_MINES = 15;

let board = [];
let gameOver = false;
let isFirstClick = true;

const cont = document.getElementById("cont");
const newGameBtn = document.getElementById("newGame");
const difficultSelect = document.getElementById("difficulty");


function updateDifficulty() {
    BOARD_SIZE = parseInt(difficultSelect.value);

    if (BOARD_SIZE === 10) NUM_MINES = 15;
    if (BOARD_SIZE === 15) NUM_MINES = 40;
    if (BOARD_SIZE === 20) NUM_MINES = 100;
}

difficultSelect.addEventListener("change", () => {
    updateDifficulty();
    createBoard();
});

newGameBtn.addEventListener("click", () => {
    updateDifficulty();
    gameOver = false;
    createBoard();
});

// יצירת לוח
function createBoard() {
    board = [];
    cont.innerHTML = "";
    isFirstClick = true;
    gameOver = false;

    for (let r = 0; r < BOARD_SIZE; r++) {
        let rowEl = document.createElement("div");
        rowEl.style.display = "flex";
        let row = [];

        for (let c = 0; c < BOARD_SIZE; c++) {
            let box = document.createElement("div");
            box.classList.add("box");

            let cell = {
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                count: 0,
                element: box
            };

            // קליק שמאלי – חשיפה
            box.addEventListener("click", () => revealCell(r, c));

            // קליק ימני – דגל
            box.addEventListener("contextmenu", (e) => {
                e.preventDefault();
                toggleFlag(r, c);
            });

            row.push(cell);
            rowEl.appendChild(box);
        }

        board.push(row);
        cont.appendChild(rowEl);
    }

    placeMines();
    minesweeperBoard();
}

// הצבת מוקשים 
function placeMines() {
    let placed = 0;

    while (placed < NUM_MINES) {
        let r = Math.floor(Math.random() * BOARD_SIZE);
        let c = Math.floor(Math.random() * BOARD_SIZE);

        if (!board[r][c].isMine) {
            board[r][c].isMine = true;
            placed++;
        }
    }
}

//  מספר המוקשים ליד כל תא
function minesweeperBoard() {
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {

            if (board[r][c].isMine) {
                board[r][c].count = -1;
                continue;
            }

            let mines = 0;

            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;

                    let nr = r + dr;
                    let nc = c + dc;

                    if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
                        if (board[nr][nc].isMine) mines++;
                    }
                }
            }

            board[r][c].count = mines;
        }
    }
}

// חשיפת תא
function revealCell(r, c) {
    const cell = board[r][c];

    if (cell.isRevealed || cell.isFlagged || gameOver) return;

    // קליק ראשון 
    if (isFirstClick) {
        if (cell.isMine) {
            createBoard();
            revealCell(r, c);
            return;
        }
        isFirstClick = false;
    }

    cell.isRevealed = true;
    cell.element.style.pointerEvents = "none";
    cell.element.style.backgroundColor = "lightgrey";

    if (cell.isMine) {
        cell.element.innerHTML = "💣";
        cell.element.style.backgroundColor = "red";
        endGame(false);
        return;
    }

    if (cell.count > 0) {
        cell.element.textContent = cell.count;
        cell.element.classList.add("num" + cell.count);
    } else {
        // חשיפה רקורסיבית
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr !== 0 || dc !== 0) {
                    let nr = r + dr;
                    let nc = c + dc;

                    if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
                        revealCell(nr, nc);
                    }
                }
            }
        }
    }

    if (checkWin()) {
        endGame(true);
    }
}

// סימון דגל
function toggleFlag(r, c) {
    const cell = board[r][c];

    if (cell.isRevealed || gameOver) return;

    if (!cell.isFlagged) {
        cell.isFlagged = true;
        cell.element.classList.add("flag");
        cell.element.textContent = "🚩";
    } else {
        cell.isFlagged = false;
        cell.element.classList.remove("flag");
        cell.element.textContent = "";
    }
}

// בדיקת ניצחון
function checkWin() {
    let revealed = 0;
    let totalSafe = BOARD_SIZE * BOARD_SIZE - NUM_MINES;

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (!board[r][c].isMine && board[r][c].isRevealed) {
                revealed++;
            }
        }
    }

    return revealed === totalSafe;
}

// סיום משחק
function endGame(win) {
    gameOver = true;

    // חשיפת המוקשים
    board.flat().forEach(cell => {
        if (cell.isMine) {
            cell.element.innerHTML = "💣";
            cell.element.style.backgroundColor = "red";
        }
    });

    setTimeout(() => {
        if (win) alert("🎉 You Win!");
        else alert("💥 Game Over!");
    }, 100);
}

createBoard();
