
let activeExam = null;
let examStartTime = null;

const ageGroupSelect = document.getElementById("ageGroup");
const subjectSelect = document.getElementById("subject");
const difficultySelect = document.getElementById("difficulty");

const generateExamBtn = document.getElementById("generateExamBtn");
const submitExamBtn = document.getElementById("submitExamBtn");

const examSetup = document.getElementById("examSetup");
const examSection = document.getElementById("examSection");
const resultSection = document.getElementById("resultSection");

const examTitle = document.getElementById("examTitle");
const questionContainer = document.getElementById("questionContainer");
const resultContainer = document.getElementById("resultContainer");
const examMessage = document.getElementById("examMessage");

const examSubjects = {
    "1-4": [
        "ABC Learning",
        "Numbers",
        "Colours and Shapes",
        "Animals",
        "Fruits and Vegetables",
        "Rhymes and Sounds"
    ],

    "5-8": [
        "English",
        "Mathematics",
        "Science",
        "General Knowledge",
        "Puzzles"
    ],

    "9-12": [
        "English Grammar",
        "Mathematics",
        "Science and Technology",
        "Geography and History",
        "General Knowledge",
        "Logical Reasoning"
    ]
};

ageGroupSelect.addEventListener("change", function () {

    const selectedAge = ageGroupSelect.value;

    subjectSelect.innerHTML =
        '<option value="">Choose subject</option>';

    const subjects = examSubjects[selectedAge] || [];

    subjects.forEach(function (subject) {

        const option = document.createElement("option");

        option.value = subject;
        option.textContent = subject;

        subjectSelect.appendChild(option);

    });

});

generateExamBtn.addEventListener("click", generateExam);

async function generateExam() {

    const userId = sessionStorage.getItem("userId");
    console.log("Exam page user ID:", userId);

    const ageGroup = ageGroupSelect.value;
    const subject = subjectSelect.value;
    const difficulty = difficultySelect.value;

    if (!userId) {
        examMessage.textContent = "Please log in first.";
        return;
    }

    if (!ageGroup || !subject || !difficulty) {
        examMessage.textContent = "Please select all exam details.";
        return;
    }

    generateExamBtn.disabled = true;
    console.log("Generate exam button clicked. Sending request...");
    generateExamBtn.textContent = "Generating Exam...";
    examMessage.textContent = "";

    try {

        const response = await fetch("http://127.0.0.1:5000/api/exams/generate", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: Number(userId),
                ageGroup: ageGroup,
                subject: subject,
                difficulty: difficulty
            })
        });

        const responseText = await response.text();

        console.log("Backend status:", response.status);
        console.log("Backend response:", responseText);

        const data = JSON.parse(responseText);

        if (!response.ok) {
            throw new Error(data.message || "Unable to generate exam.");
        }

        activeExam = data;
        examStartTime = Date.now();

        displayExamQuestions(data);

    } catch (error) {

        examMessage.textContent = error.message;

    } finally {

        generateExamBtn.disabled = false;
        generateExamBtn.textContent = "Generate AI Exam";

    }
}

function displayExamQuestions(exam) {

    examSetup.hidden = true;
    resultSection.hidden = true;
    examSection.hidden = false;

    examTitle.textContent =
        exam.subject + " - " + exam.difficulty + " Exam";

    questionContainer.innerHTML = "";

    exam.questions.forEach(function (question, index) {

        const questionDiv = document.createElement("div");
        questionDiv.className = "exam-question";

        const heading = document.createElement("h3");
        heading.textContent =
            `${index + 1}. ${question.question}`;

        questionDiv.appendChild(heading);

        Object.entries(question.options).forEach(function ([key, value]) {

            const label = document.createElement("label");

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = `question-${index}`;
            radio.value = key;

            label.appendChild(radio);
            label.appendChild(
                document.createTextNode(` ${key}. ${value}`)
            );

            questionDiv.appendChild(label);
            questionDiv.appendChild(document.createElement("br"));

        });

        questionContainer.appendChild(questionDiv);

    });

}

submitExamBtn.addEventListener("click", submitExam);

async function submitExam() {

    if (!activeExam) {
        examMessage.textContent = "No active exam found.";
        return;
    }

    const answers = {};

    for (let index = 0; index < activeExam.questions.length; index++) {

        const selectedOption = document.querySelector(
            `input[name="question-${index}"]:checked`
        );

        if (!selectedOption) {
            examMessage.textContent =
                `Please answer question ${index + 1}.`;
            return;
        }

        answers[index] = selectedOption.value;
    }

    const userId = sessionStorage.getItem("userId");

    const timeTaken = Math.floor(
        (Date.now() - examStartTime) / 1000
    );

    submitExamBtn.disabled = true;
    submitExamBtn.textContent = "Submitting...";

    try {

        const response = await fetch("http://127.0.0.1:5000/api/exams/submit", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: Number(userId),
                examId: activeExam.examId,
                answers: answers,
                timeTaken: timeTaken
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to submit exam.");
        }

        displayExamResults(data);

    } catch (error) {

        examMessage.textContent = error.message;

    } finally {

        submitExamBtn.disabled = false;
        submitExamBtn.textContent = "Submit Exam";

    }
}

function displayExamResults(data) {

    examSection.hidden = true;
    resultSection.hidden = false;

    resultContainer.innerHTML = "";

    const score = document.createElement("h3");
    score.textContent =
        `Your Score: ${data.correctAnswers} / ${data.totalQuestions}`;

    resultContainer.appendChild(score);

    const percentage = document.createElement("p");
    percentage.textContent =
        `Percentage: ${data.scorePercentage}%`;

    resultContainer.appendChild(percentage);

    data.results.forEach(function (result, index) {

        const questionDiv = document.createElement("div");

        const heading = document.createElement("h4");
        heading.textContent =
            `${index + 1}. ${result.question}`;

        const answer = document.createElement("p");
        answer.textContent =
            `Your answer: ${result.selectedAnswer || "Not answered"}`;

        const correct = document.createElement("p");
        correct.textContent =
            `Correct answer: ${result.correctAnswer}`;

        const explanation = document.createElement("p");
        explanation.textContent =
            `Explanation: ${result.explanation}`;

        const status = document.createElement("p");
        status.textContent = result.isCorrect ? "Correct!" : "Incorrect";

        questionDiv.append(
            heading,
            answer,
            correct,
            explanation,
            status
        );

        resultContainer.appendChild(questionDiv);

    });

    activeExam = null;
    examMessage.textContent = "";

}


// =====================================
// BACK BUTTON EVENT LISTENERS
// =====================================

// Back to Dashboard
document.getElementById("dashboardBackButton").addEventListener("click", function () {

    window.location.href = "child-dashboard.html";

});


// Back to Exam Setup from Questions
document.getElementById("backButton").addEventListener("click", function () {
     console.log("Question Back button clicked");
    examSection.hidden = true;
    resultSection.hidden = true;
    examSetup.hidden = false;

    activeExam = null;
    examStartTime = null;

    questionContainer.innerHTML = "";
    examMessage.textContent = "";

});


// Back to Exam Setup from Results
document.getElementById("resultBackButton").addEventListener("click", function () {
    console.log("Result Back button clicked");
    resultSection.hidden = true;
    examSection.hidden = true;
    examSetup.hidden = false;

    activeExam = null;
    examStartTime = null;

    questionContainer.innerHTML = "";
    resultContainer.innerHTML = "";
    examMessage.textContent = "";

});
