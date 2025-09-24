const AMOUNT_OF_STARTING_WORDS = 600;

let words = []
let $currentword;

await init();

async function init() {
    await getWords();
    fillTextArea();
    highlightFirstWord();
    listenForKeyStrokes();
    updateCursor();
}

async function getWords() {
    words = await fetch("assets/media/words.txt")
        .then(res => res.blob())
        .then(blob => blob.text())
        .then(words => words.split("\r\n"));
}

function getRandomWord() {
    return words[Math.floor(Math.random() * words.length)];
}

function fillTextArea() {
    for (let i = 0; i < AMOUNT_OF_STARTING_WORDS; i++) {
        addWordToTextArea();
    }
}

function addWordToTextArea() {
    const word = getRandomWord();
    const $textArea = document.querySelector(".textarea");
    const letterToElement = letter => '<div class="letter">' + letter + '</div>';
    const wordElement = '<div class="word">' + word.split("").map(letterToElement).join("") + '</div>';
    $textArea.insertAdjacentHTML('beforeend', wordElement);
}

function highlightFirstWord() {
    $currentword = getUncompletedWord();
    $currentword.classList.add("active");
}

function listenForKeyStrokes() {
    document.querySelector("body").addEventListener('keydown', reactToKey)
}

function reactToKey(e) {
    if (e.ctrlKey) return;
    e.preventDefault();
    if (e.key === " ") changeWord();
    else if (e.key === "Backspace") removeLetter();
    else if (e.key.length === 1) typeLetter(e.key);
    updateCursor();
}

function updateCursor() {
    document.querySelector(".cursor")?.classList.remove("cursor");
    getUncompletedLetter()?.classList.add("cursor");
}

function changeWord() {
    $currentword.classList.add("completed");
    $currentword.classList.remove("active");
    $currentword = getUncompletedWord();
    $currentword.classList.add("active");
}

function removeLetter() {
    const $letter = getLastCompletedLetter();
    if ($letter === null) {
        return moveToPreviousWord();    
    }
    $letter.classList.remove("correct");
    $letter.classList.remove("incorrect");
    if ($letter.classList.contains("extra")) $letter.remove();
}

function moveToPreviousWord() {
    const $lastWord = getLastCompletedWord();
    if ($lastWord === null) return;
    $currentword.classList.remove("active");
    $lastWord.classList.remove("completed");
    $lastWord.classList.add("active");
    $currentword = $lastWord;
}

function typeLetter(letter) {
    const $letter = getUncompletedLetter();
    if ($letter === null) return typeExtraletter(letter);
    $letter.classList.add(($letter.innerHTML === letter.toUpperCase()) ? "correct" : "incorrect");
}

function typeExtraletter(letter) {
    $currentword.insertAdjacentHTML('beforeend', '<div class="letter extra incorrect">' + letter + '</div>');
}

function getUncompletedWord() {
    return document.querySelector(".textarea .word:not(.completed)");
}

function getLastCompletedWord() {
    const $words = document.querySelectorAll(".textarea .word.completed");
    if ($words.length === 0) return null;
    return $words[$words.length - 1];
}

function getLastCompletedLetter() {
    const $letters = document.querySelectorAll(".active .letter:is(.correct, .incorrect)");
    if ($letters.length === 0) return null;
    return $letters[$letters.length - 1];
}

function getUncompletedLetter() {
    return document.querySelector(".active .letter:not(:is(.correct, .incorrect))");
}