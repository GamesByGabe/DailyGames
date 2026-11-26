import { VALID_FIVE_LETTER_WORDS } from "../assets/shared-js/ValidFiveLetterWords.js";
import { POSSIBLE_FIVE_LETTER_WORDS } from "../assets/shared-js/PossibleFiveLetterWords.js";

// Game Initialization
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("game-title").textContent = "Temp-It";
});

document.getElementById("menu-button").addEventListener("click", () => {
    ShowMessage("More Games Coming Soon!", 1500);
});

document.querySelectorAll("#keyboard button").forEach(button => {
    button.addEventListener("click", () => {
        if (GameEnded === false && ProcessingInput === false) {
            ProcessingInput = true;

            const Button = button.getAttribute("data-key").toUpperCase();

            if (Button === "ENTER") {
                CheckGuessCorrect(CurrentGuess.join(""));
            } else if (Button === "BACKSPACE") {
                RemoveLetter();
            } else if (Button) {
                InsertLetter(Button);
            } else {
                ProcessingInput = false;
                return;
            }

            UpdateActiveCell(ActiveColumnIndex, ActiveRowIndex);
            RefreshTemperaturePattern();

            setTimeout(() => {ProcessingInput = false;}, 20);
        } else {return;};
    });
});

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const VALID_WORDS = new Set(VALID_FIVE_LETTER_WORDS.map(word => word.toUpperCase()));
const DAYS_PASSED = GetDaysPassed();
function GetDaysPassed() {
    const START_DATE = new Date(2001, 4, 14).getTime();
    const NOW = new Date().getTime();
    return Math.floor((NOW - START_DATE) / (86_400_000));
};
const STORAGE_KEY = `temp-it-state-${DAYS_PASSED}`;
const CHOSEN_WORD_ARRAY = POSSIBLE_FIVE_LETTER_WORDS[DAYS_PASSED % POSSIBLE_FIVE_LETTER_WORDS.length].toUpperCase().split("");

GenerateGrid(WORD_LENGTH, MAX_GUESSES);
function GenerateGrid(WordLength, MaxGuesses) {
    const GRID_CONTAINER = document.getElementById("grid");
    GRID_CONTAINER.innerHTML = "";
    
    for (let Row = 0; Row < MaxGuesses; Row++) {
        const ROW_ELEMENT = document.createElement("div");
        ROW_ELEMENT.classList.add("grid-row");
        ROW_ELEMENT.setAttribute("data-row", Row);
        
        for (let Column = 0; Column < WordLength; Column++) {
            const CELL_ELEMENT = document.createElement("div");
            CELL_ELEMENT.classList.add("cell");
            CELL_ELEMENT.setAttribute("data-col", Column);
            CELL_ELEMENT.addEventListener("click", () => {
                {
                    UpdateActiveCell(Column);
                    RefreshTemperaturePattern();
                }
            });
            ROW_ELEMENT.appendChild(CELL_ELEMENT);
        }

        GRID_CONTAINER.appendChild(ROW_ELEMENT);
    }
};

const TEMPERATURE_MAPS = GenerateTemperatureMaps(CHOSEN_WORD_ARRAY);
function GenerateTemperatureMaps(WordAsArray) {
    let TemperatureMaps = [];

    for (let i = 0; i < WordAsArray.length; i++) {
        TemperatureMaps[i] = GenerateTemperaturePattern(WordAsArray[i]);
    };

    return TemperatureMaps;

    function GenerateTemperaturePattern(TargetLetter) {
        const TEMPERATURE_OFFSETS = [
            {
                hot: [
                    [0, -1], [0, 1],
                    [1, -1], [1, 0]
                ],
                warm: [
                    [0, -2], [0, 2],
                    [1, -2], [1, 1],
                    [2, -2], [2, -1]
                ],
                cool: [
                    [0, -3], [0, 3],
                    [1, -3], [1, 2],
                    [2, -3], [2, 0]
                ]
            },
            {
                hot: [
                    [-1, 0], [-1, 1], 
                    [0, -1], [0, 1],
                    [1, -1]
                ],
                warm: [
                    [-1, -1], [-1, 2], 
                    [0, -2], [0, 2],
                    [1, -2], [1, 0]
                ],
                cool: [
                    [-1, -2], [-1, 3], 
                    [0, -3], [0, 3],
                    [1, -3], [1, 1]
                ]
            },
            {
                hot: [
                    [-1, 1],
                    [0, -1], [0, 1]
                ],
                warm: [
                    [-2, 1], [-2, 2],
                    [-1, 0], [-1, 2],
                    [0, -2], [0, 2]
                ],
                cool: [
                    [-2, 0], [-2, 3],
                    [-1, -1], [-1, 3],
                    [0, -3], [0, 3]
                ]
            }
        ]
        const KEYBOARD_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
        let TemperaturePattern = {chosen: new Set([TargetLetter]), hot: new Set(), warm: new Set(), cool: new Set(), cold: new Set(), revealed: new Set()};
        let ColdLetters = new Set("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
        let ChosenLetterPosition = null;
        
        ColdLetters.delete(TargetLetter);
        
        for (let Row = 0; Row < KEYBOARD_ROWS.length; Row++) {
            let Column = KEYBOARD_ROWS[Row].indexOf(TargetLetter);
            if (Column >= 0) {
                ChosenLetterPosition = {
                    Row: Row, 
                    Column: Column, 
                    TemperatureOffset: TEMPERATURE_OFFSETS[Row]
                };
                break;
            };
        };

        if (!ChosenLetterPosition) {
            ColdLetters.forEach(letter => TemperaturePattern.cold.add(letter));
            return TemperaturePattern;
        };

        for (const [TEMPERATURE, OFFSETS] of Object.entries(ChosenLetterPosition.TemperatureOffset)) {
            for (const [ROW, COLUMN] of OFFSETS) {
                const TARGET_ROW = ChosenLetterPosition.Row + ROW;
                const TARGET_COLUMN = ChosenLetterPosition.Column + COLUMN;
                const ROW_ELEMENT = document.querySelector(`.row[data-row="${TARGET_ROW}"]`);
                
                if (ROW_ELEMENT) {
                    const BUTTON = ROW_ELEMENT.querySelectorAll("button.key")[TARGET_COLUMN];
                    
                    if (BUTTON && BUTTON.dataset.key) {
                        const LETTER = BUTTON.dataset.key.toUpperCase();
                        if (ColdLetters.has(LETTER)) {
                            ColdLetters.delete(LETTER);
                            TemperaturePattern[TEMPERATURE].add(LETTER);
                        };
                    };
                };
            };
        };
        
        TemperaturePattern.cold = ColdLetters

        return TemperaturePattern;
    };
};

let SubmittedGuesses = [];
let CurrentGuess = [];
let ActiveRowIndex = 0;
let ActiveColumnIndex = 0;
let MessageTimeout = null;
let GameEnded = false;
let ProcessingInput = false

RestoreGameState();
function RestoreGameState() {
    try {
        const RAW_LOCAL_STORAGE = localStorage.getItem(STORAGE_KEY);
        if (!RAW_LOCAL_STORAGE) return;
        const STORED_STATE = JSON.parse(RAW_LOCAL_STORAGE);
        if (!Array.isArray(STORED_STATE.SubmittedGuesses)) return;

        SubmittedGuesses = STORED_STATE.SubmittedGuesses;
        GameEnded = Boolean(STORED_STATE.GameEnded);
        ActiveRowIndex = STORED_STATE.ActiveRowIndex;

        if (Array.isArray(STORED_STATE.RevealedByColumn)) {
            STORED_STATE.RevealedByColumn.forEach((Letter, Column) => {
                if (TEMPERATURE_MAPS[Column] && Array.isArray(Letter)) {
                    TEMPERATURE_MAPS[Column].revealed = new Set(Letter);
                };
            });
        };

        SubmittedGuesses.forEach((Guess, Row) => {
            const ROW = document.querySelector(`.grid-row[data-row="${Row}"]`);
            if (!ROW || !Guess) return;

            for (let Column = 0; Column < WORD_LENGTH; Column++) {
                const PATTERN = TEMPERATURE_MAPS[Column]
                const LETTER = Guess[Column]?.toUpperCase();
                const CELL = ROW.querySelector(`.cell[data-col="${Column}"]`);
                if (!LETTER || !CELL) continue;
                
                CELL.textContent = LETTER;
                if (PATTERN.chosen.has(LETTER)) CELL.classList.add("chosen", "reveal");
                if (PATTERN.hot.has(LETTER)) CELL.classList.add("hot", "reveal");
                if (PATTERN.warm.has(LETTER)) CELL.classList.add("warm", "reveal");
                if (PATTERN.cool.has(LETTER)) CELL.classList.add("cool", "reveal");
                if (PATTERN.cold.has(LETTER)) CELL.classList.add("cold", "reveal");
            }
        });
    } catch (Error) {
        console.warn("Something went wrong loading the saved game state:", Error);
    };
};

UpdateActiveCell();
RefreshTemperaturePattern();

// Functions
function UpdateActiveCell(Column = ActiveColumnIndex, Row = ActiveRowIndex, GridSelector = "#grid", ActiveClass = "active") {
    document.querySelectorAll(`${GridSelector} .cell.${ActiveClass}`).forEach(cell => {cell.classList.remove(ActiveClass);});

    const ROW_ELEMENT = document.querySelector(`${GridSelector} .grid-row[data-row="${Row}"]`);
    if (!ROW_ELEMENT) return;

    const CELL_ELEMENT = ROW_ELEMENT.querySelector(`.cell[data-col="${Column}"]`);
    if (CELL_ELEMENT) {
        CELL_ELEMENT.classList.add(ActiveClass);
        if (GridSelector === "#grid") {
            ActiveColumnIndex = Column;
            ActiveRowIndex = Row;
        }
    };
}

function RefreshTemperaturePattern(Pattern = TEMPERATURE_MAPS[ActiveColumnIndex], KeyboardSelector = "#keyboard", RevealAll = false) {
    const KEYBOARD_BUTTONS = document.querySelectorAll(`${KeyboardSelector} [data-key]`);
    
    KEYBOARD_BUTTONS.forEach(button => {
        const LETTER = button.getAttribute("data-key")?.toUpperCase();

        button.classList.remove("chosen", "hot", "warm", "cool", "cold", "guess");
        if (!LETTER || !Pattern) return;
        
        if (RevealAll || Pattern.revealed.has(LETTER)) {
            if (Pattern.chosen.has(LETTER)) {
                button.classList.add("chosen");
            } else if (Pattern.hot.has(LETTER)) {
                button.classList.add("hot");
            } else if (Pattern.warm.has(LETTER)) {
                button.classList.add("warm");
            } else if (Pattern.cool.has(LETTER)) {
                button.classList.add("cool");
            } else if (Pattern.cold.has(LETTER)) {
                button.classList.add("cold");
            };
        };
    });
};

function InsertLetter(Letter) {
    const ROW = document.querySelector(`.grid-row[data-row="${ActiveRowIndex}"]`);
    const CELL = ROW.querySelector(`.cell[data-col="${ActiveColumnIndex}"]`);

    if (CELL.textContent.trim() === "") {
        CurrentGuess[ActiveColumnIndex] = Letter;
        CELL.textContent = Letter;

        for (let Column = ActiveColumnIndex + 1; Column < WORD_LENGTH; Column++) {
            let NextCell = ROW.querySelector(`.cell[data-col="${Column}"]`);

            if (NextCell && NextCell.textContent.trim() === "") {
                ActiveColumnIndex = Column;
                return;
            };
        };

        ActiveColumnIndex = WORD_LENGTH - 1;
    };
};

function RemoveLetter() {
    const ROW = document.querySelector(`.grid-row[data-row="${ActiveRowIndex}"]`);
    const CELL = ROW.querySelector(`.cell[data-col="${ActiveColumnIndex}"]`);
    
    if (CELL && CELL.textContent.trim() !== "") {
        CurrentGuess[ActiveColumnIndex] = "";
        CELL.textContent = "";
        return;
    };

    ActiveColumnIndex -= 1;
    if (ActiveColumnIndex < 0) {
        ActiveColumnIndex = 0;
    };
};

function CheckGuessCorrect(Word) {
    if (!VALID_WORDS.has(Word.toUpperCase())) {        
        if (Word.length < WORD_LENGTH) ShowMessage("Not enough letters", 1250);
        else ShowMessage("Not in word list", 1250);
        return;
    };

    const ROW = document.querySelector(`.grid-row[data-row="${ActiveRowIndex}"]`);
    if (!ROW) return;

    for (let Column = 0; Column < TEMPERATURE_MAPS.length; Column++) {
        const CELL = ROW.querySelector(`.cell[data-col="${Column}"]`);
        const LETTER = Word[Column]?.toUpperCase();
        
        if (!LETTER || !CELL) continue;
        
        const TEMPERATURE_PATTERN = TEMPERATURE_MAPS[Column];
        TEMPERATURE_PATTERN.revealed.add(LETTER);

        CELL.classList.remove("chosen", "hot", "warm", "cool", "cold");
        void CELL.offsetWidth;

        if (TEMPERATURE_PATTERN.revealed.has(LETTER)) {
            const DELAY = Column * 300 + ActiveRowIndex * 50;

            setTimeout(() => {
                if (TEMPERATURE_PATTERN.chosen.has(LETTER)) {
                    CELL.classList.add("chosen");
                } else if (TEMPERATURE_PATTERN.hot.has(LETTER)) {
                    CELL.classList.add("hot");
                } else if (TEMPERATURE_PATTERN.warm.has(LETTER)) {
                    CELL.classList.add("warm");
                } else if (TEMPERATURE_PATTERN.cool.has(LETTER)) {
                    CELL.classList.add("cool");
                } else if (TEMPERATURE_PATTERN.cold.has(LETTER)) {
                    CELL.classList.add("cold");
                }

                CELL.classList.add("reveal");
            }, DELAY);
        }
    };

    SubmittedGuesses[ActiveRowIndex] = Word.toUpperCase()

    if (Word.toUpperCase() !== CHOSEN_WORD_ARRAY.join("")) {
        ActiveColumnIndex = 0;
        ActiveRowIndex += 1;

        if (ActiveRowIndex >= MAX_GUESSES) {
            EndGame(CHOSEN_WORD_ARRAY.join(""))
        } else CurrentGuess = [];
        
        SaveGuesses();
        return;
    };

    const GUESSES_MADE = ActiveRowIndex + 1;
    if (GUESSES_MADE === 1) EndGame("Lucky guess!");
    else if (GUESSES_MADE / MAX_GUESSES <= 0.34) EndGame("Impressive!");
    else if (GUESSES_MADE / MAX_GUESSES <= 0.5) EndGame("Great job!");
    else if (GUESSES_MADE / MAX_GUESSES <= 0.67) EndGame("Good job!");
    else if (GUESSES_MADE / MAX_GUESSES <= 0.84) EndGame("You did it!");
    else if (GUESSES_MADE / MAX_GUESSES <= 1) EndGame("That was close!");
    SaveGuesses();

    function SaveGuesses() {
        try {
            const CURRENT_STATE = {
                SubmittedGuesses: SubmittedGuesses,
                GameEnded: GameEnded,
                ActiveRowIndex: ActiveRowIndex,
                RevealedByColumn: TEMPERATURE_MAPS.map(map => Array.from(map.revealed))
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(CURRENT_STATE));
        } catch (Error) {
            console.warn("Something went wrong saving the game state:", Error);
        }
    }

    function EndGame(Message) {
        GameEnded = true;
        ShowMessage(Message);
        for (let Column = 0; Column < TEMPERATURE_MAPS.length; Column++) {
            TEMPERATURE_MAPS[Column].revealed = new Set("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
        };
    }
};

function ShowMessage(Message, Duration = 2000) {
    clearTimeout(MessageTimeout);
    document.getElementById("message-content").textContent = Message;
    document.getElementById("message-box").classList.remove("hidden");
    document.getElementById("message-box").classList.add("reveal");
    if (Duration > 0) {
        MessageTimeout = setTimeout(() => {
            document.getElementById("message-box").classList.remove("reveal");
            document.getElementById("message-box").classList.add("hidden");
        }, Duration);
    };
};

// Tutorial
const TUTORIAL_BUTTON = document.getElementById("tutorial-button");
const TUTORIAL_CLOSE_BUTTON = document.getElementById("tutorial-close-button");
const TUTORIAL_CONTAINER = document.getElementById("tutorial-container")
const TUTORIAL_WORD = ["G", "A", "M", "E", "S"];
const TOTORIAL_TEMPERATURE_MAPS = GenerateTemperatureMaps(TUTORIAL_WORD)
let TutorialIndex = 0;
let TutorialInterval = null;

TUTORIAL_BUTTON.addEventListener("click", () => {
    if (TUTORIAL_CONTAINER.classList.contains("collapsed")) {
        TUTORIAL_CONTAINER.classList.remove("collapsed");
        TutorialIndex = 0;
        CycleTutorial(TutorialIndex);
        clearInterval(TutorialInterval);
        TutorialInterval = setInterval(() => CycleTutorial(TutorialIndex), 2000);
    } else CloseTutorial();
});

TUTORIAL_CLOSE_BUTTON.addEventListener("click", () => {
    CloseTutorial()
});

function CloseTutorial() {
    TUTORIAL_CONTAINER.classList.add("collapsed");
    clearInterval(TutorialInterval);
    TutorialInterval = null;
    document.querySelectorAll("#example-keyboard .key, #example-keyboard .wide-key").forEach(key => {
        key.classList.remove("chosen", "hot", "warm", "cool", "cold");
    });
    document.querySelectorAll("#example-grid .cell").forEach(cell => {
        cell.classList.remove("active-Tutorial");
    });
};

function CycleTutorial(Index) {
    const TUTORIAL_PATTERN = TOTORIAL_TEMPERATURE_MAPS[Index]

    UpdateActiveCell(Index, 6, "#tutorial-grid", "tutorial-active-cell");
    RefreshTemperaturePattern(TUTORIAL_PATTERN, "#tutorial-keyboard", true);

    TutorialIndex = (Index + 1) % TUTORIAL_WORD.length;
}
