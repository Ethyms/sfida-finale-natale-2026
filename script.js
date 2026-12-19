const questions = [
    {
        person: "Daniele",
        prompt: "Qual era il main di League of Legends di Daniele nel 2015?",
        type: "choice",
        options: ["Vayne", "Vi", "Wukong", "Ezreal"],
        answers: ["Vi", "Wukong"]
    },
    {
        person: "Alessandra",
        prompt: "Qual'è il suo piatto preferito?",
        type: "choice",
        options: ["Simmental", "Pizza", "Spaghetti con i pomodorini del piennolo", "Spaghetti con i carciofi"],
        answers: ["Spaghetti con i carciofi"]
    },
    {
        person: "Peppe",
        prompt: "Qual è stata la sua prima auto?",
        type: "text",
        answers: ["500"]
    },
    {
        person: "Stella",
        prompt: "Qual è il suo numero preferito?",
        type: "choice",
        options: ["5", "4", "30", "20"],
        answers: ["5"]
    },
    {
        person: "Yumi",
        prompt: "Quanto gli piace la pappa?",
        type: "range",
        max: 100,
        answers: ["100"]
    }
];

let currentQuestionIndex = 0;
let selectedAnswer = "";
let questionAnswered = false;

const questionPanel = document.getElementById("questionPanel");
const completionPanel = document.getElementById("completionPanel");
const questionPerson = document.getElementById("questionPerson");
const questionText = document.getElementById("questionText");
const answerArea = document.getElementById("answerArea");
const answerForm = document.getElementById("answerForm");
const submitButton = document.getElementById("submitButton");
const nextButton = document.getElementById("nextButton");
const rewardCards = [
    {
        button: document.getElementById("campoliRedeemButton"),
        service: document.getElementById("campoliDisneyPlus"),
        qr: document.getElementById("campoliGiftQr"),
        code: document.getElementById("campoliGiftCode")
    },
    {
        button: document.getElementById("sommonteRedeemButton"),
        service: document.getElementById("sommonteDisneyPlus"),
        qr: document.getElementById("sommonteGiftQr"),
        code: document.getElementById("sommonteGiftCode")
    }
];
const confettiContainer = document.getElementById("confettiContainer");
const feedback = document.getElementById("feedback");
const questionCounter = document.getElementById("questionCounter");
const progressPercentage = document.getElementById("progressPercentage");
const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");

function normalizeAnswer(value) {
    return value
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .toUpperCase();
}

function updateProgress(completedQuestions) {
    const percentage = Math.round((completedQuestions / questions.length) * 100);
    progressBar.style.width = `${percentage}%`;
    progressPercentage.textContent = `${percentage}%`;
    progressContainer.setAttribute("aria-valuenow", String(percentage));
}

function showConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const colors = ["#347fbd", "#d65b91", "#f4d35e", "#e76f51", "#7bc8a4", "#ffffff"];
    for (let index = 0; index < 70; index++) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.setProperty("--confetti-drift", `${Math.random() * 240 - 120}px`);
        piece.style.setProperty("--confetti-rotation", `${Math.random() * 1080 - 540}deg`);
        piece.style.animationDelay = `${Math.random() * 0.4}s`;
        confettiContainer.appendChild(piece);
    }

    window.setTimeout(() => confettiContainer.replaceChildren(), 4400);
}

function createChoiceOptions(question) {
    const optionsContainer = document.createElement("div");
    optionsContainer.className = "answer-options";
    optionsContainer.setAttribute("role", "group");
    optionsContainer.setAttribute("aria-label", "Scegli una risposta");

    for (const option of question.options) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "answer-option";
        button.textContent = option;
        button.setAttribute("aria-pressed", "false");
        button.addEventListener("click", () => {
            if (questionAnswered) {
                return;
            }

            selectedAnswer = option;
            for (const choice of optionsContainer.children) {
                choice.setAttribute("aria-pressed", String(choice === button));
            }
            feedback.textContent = "";
            feedback.className = "feedback";
        });
        optionsContainer.appendChild(button);
    }

    answerArea.replaceChildren(optionsContainer);
}

function createTextAnswer() {
    const label = document.createElement("label");
    label.className = "sr-only";
    label.htmlFor = "textAnswer";
    label.textContent = "Inserisci la risposta";

    const input = document.createElement("input");
    input.className = "text-answer";
    input.id = "textAnswer";
    input.type = "text";
    input.placeholder = "Scrivi la risposta...";
    input.autocomplete = "off";
    input.spellcheck = false;

    answerArea.replaceChildren(label, input);
}

function createRangeAnswer(question) {
    const range = document.createElement("input");
    range.className = "range-answer";
    range.id = "rangeAnswer";
    range.type = "range";
    range.min = "0";
    range.max = String(question.max);
    range.step = "1";
    range.value = "0";
    range.setAttribute("aria-label", `Quanto piace la pappa? Da 0 a ${question.max}`);

    const output = document.createElement("output");
    output.className = "range-output";
    output.htmlFor = range.id;

    const endpoints = document.createElement("div");
    endpoints.className = "range-endpoints";
    const minimum = document.createElement("span");
    minimum.textContent = "0";
    const maximum = document.createElement("span");
    maximum.textContent = `MASSIMO ${question.max}`;
    endpoints.append(minimum, maximum);

    const updateRange = () => {
        const percentage = (Number(range.value) / question.max) * 100;
        range.style.setProperty("--range-progress", `${percentage}%`);
        output.value = `${range.value} / ${question.max}`;
    };

    range.addEventListener("input", updateRange);
    answerArea.replaceChildren(range, output, endpoints);
    updateRange();
}

function loadQuestion() {
    const question = questions[currentQuestionIndex];
    selectedAnswer = "";
    questionAnswered = false;
    questionPerson.textContent = question.person;
    questionText.textContent = question.prompt;
    questionCounter.textContent = `DOMANDA ${currentQuestionIndex + 1} / ${questions.length}`;
    updateProgress(currentQuestionIndex);

    if (question.type === "choice") {
        createChoiceOptions(question);
    } else if (question.type === "range") {
        createRangeAnswer(question);
    } else {
        createTextAnswer();
    }

    feedback.textContent = "";
    feedback.className = "feedback";
    submitButton.disabled = false;
    submitButton.hidden = false;
    nextButton.hidden = true;
    nextButton.textContent = currentQuestionIndex === questions.length - 1
        ? "TERMINA LA SFIDA"
        : "PROSSIMA DOMANDA";
}

function getSubmittedAnswer(question) {
    if (question.type === "choice") {
        return selectedAnswer;
    }

    return answerArea.querySelector("input").value;
}

function handleAnswerSubmit(event) {
    event.preventDefault();
    if (questionAnswered) {
        return;
    }

    const question = questions[currentQuestionIndex];
    const answer = getSubmittedAnswer(question);

    if (normalizeAnswer(answer).length === 0) {
        feedback.textContent = question.type === "choice"
            ? "Seleziona una risposta."
            : "Inserisci una risposta.";
        feedback.className = "feedback error";
        if (question.type === "text") {
            answerArea.querySelector("input").focus();
        }
        return;
    }

    const isCorrect = question.answers.some(
        (correctAnswer) => normalizeAnswer(answer) === normalizeAnswer(correctAnswer)
    );

    if (!isCorrect) {
        feedback.textContent = "Risposta sbagliata. Riprova!";
        feedback.className = "feedback error";
        if (question.type === "choice") {
            selectedAnswer = "";
            for (const choice of answerArea.querySelectorAll(".answer-option")) {
                choice.setAttribute("aria-pressed", "false");
            }
        } else if (question.type === "text") {
            const input = answerArea.querySelector("input");
            input.value = "";
            input.focus();
        } else {
            answerArea.querySelector("input").focus();
        }
        return;
    }

    questionAnswered = true;
    feedback.textContent = "Risposta corretta!";
    feedback.className = "feedback success";
    submitButton.disabled = true;
    for (const control of answerArea.querySelectorAll("button, input")) {
        control.disabled = true;
    }
    updateProgress(currentQuestionIndex + 1);
    nextButton.hidden = false;
}

function advanceQuestion() {
    if (!questionAnswered) {
        return;
    }

    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
        return;
    }

    questionPanel.hidden = true;
    completionPanel.hidden = false;
    questionCounter.textContent = "SFIDA COMPLETATA";
    updateProgress(questions.length);
    showConfetti();
}

answerForm.addEventListener("submit", handleAnswerSubmit);
nextButton.addEventListener("click", advanceQuestion);
for (const reward of rewardCards) {
    reward.button.addEventListener("click", () => {
        reward.service.hidden = false;
        reward.qr.hidden = false;
        if (reward.code) {
            reward.code.hidden = false;
        }
        reward.button.disabled = true;
        reward.button.textContent = "CODICE MOSTRATO";
        reward.button.setAttribute("aria-expanded", "true");
    });
}

loadQuestion();
