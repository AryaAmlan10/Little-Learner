
document.addEventListener("DOMContentLoaded", function () {

    console.log("Parent Dashboard loaded successfully!");

    const verificationForm = document.getElementById(
        "studentVerificationForm"
    );

    const verificationMessage = document.getElementById(
        "verificationMessage"
    );

    const childInfo = document.getElementById("childInfo");
    const learningProgress = document.getElementById("learningProgress");
    const examPerformance = document.getElementById("examPerformance");
    const recentActivity = document.getElementById("recentActivity");

    // Hide child information until a linked child is selected.
    childInfo.style.display = "none";
    learningProgress.style.display = "none";
    examPerformance.style.display = "none";
    recentActivity.style.display = "none";

    // Load previously linked students.
    loadLinkedStudents();

    // Verify a new student.
    verificationForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const studentId = document.getElementById(
            "studentIdInput"
        ).value;

        const verificationCode = document.getElementById(
            "verificationCodeInput"
        ).value.trim();

        try {

            verificationMessage.textContent = "Verifying student...";

            const response = await fetch(
                "http://127.0.0.1:5000/api/parent/verify-student",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        studentId: studentId,
                        verificationCode: verificationCode
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Student verification failed."
                );
            }

            verificationMessage.textContent = data.message;

            document.getElementById("studentIdInput").value = "";
            document.getElementById("verificationCodeInput").value = "";

            await loadLinkedStudents(data.studentId);

        } catch (error) {

            verificationMessage.textContent = error.message;

        }

    });

});


// LOAD PREVIOUSLY LINKED STUDENTS

async function loadLinkedStudents(preferredStudentId = null) {

    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/parent/linked-students",
            {
                method: "GET",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load linked students."
            );
        }

        const students = data.students;

        if (!students || students.length === 0) {

            document.getElementById("childInfo").style.display = "none";
            document.getElementById("learningProgress").style.display = "none";
            document.getElementById("examPerformance").style.display = "none";
            document.getElementById("recentActivity").style.display = "none";

            return;
        }

        const childInfo = document.getElementById("childInfo");
        const childDetails = document.getElementById("childDetails");

        childInfo.style.display = "block";

        childDetails.innerHTML = "";

        const studentLabel = document.createElement("label");
        studentLabel.textContent = "Select Child: ";

        const studentSelect = document.createElement("select");
        studentSelect.id = "linkedStudentSelect";

        students.forEach(student => {

            const option = document.createElement("option");

            option.value = student.studentId;
            option.textContent =
                student.studentName + " (ID: " + student.studentId + ")";

            studentSelect.appendChild(option);

        });

        childDetails.appendChild(studentLabel);
        childDetails.appendChild(studentSelect);

        // Select the newly verified child, or the first linked child.
        const selectedStudent = students.find(
            student => String(student.studentId) === String(preferredStudentId)
        ) || students[0];

        studentSelect.value = selectedStudent.studentId;

        displayChildData(
            selectedStudent.studentId,
            selectedStudent.studentName
        );

        // Change the displayed information when another child is selected.
        studentSelect.addEventListener("change", function () {

            const selected = students.find(
                student => String(student.studentId) === this.value
            );

            if (selected) {

                displayChildData(
                    selected.studentId,
                    selected.studentName
                );

            }

        });

    } catch (error) {

        console.error("Linked Students Error:", error);

        document.getElementById("verificationMessage").textContent =
            error.message;

    }

}


// DISPLAY SELECTED CHILD INFORMATION

function displayChildData(studentId, studentName) {

    const childDetails = document.getElementById("childDetails");

    // Preserve the child selector while updating the child details.
    let studentSelect = document.getElementById("linkedStudentSelect");

    childDetails.innerHTML = "";

    const nameParagraph = document.createElement("p");
    nameParagraph.textContent = "Child Name: " + studentName;

    const idParagraph = document.createElement("p");
    idParagraph.textContent = "Student ID: " + studentId;

    if (studentSelect) {

        childDetails.appendChild(studentSelect);

    }

    childDetails.appendChild(nameParagraph);
    childDetails.appendChild(idParagraph);

    document.getElementById("childInfo").style.display = "block";
    document.getElementById("learningProgress").style.display = "block";
    document.getElementById("examPerformance").style.display = "block";
    document.getElementById("recentActivity").style.display = "block";

    // Load the selected child's information.
    loadLearningProgress(studentId);
    loadExamHistory(studentId);
    loadRecentActivity(studentId);
    loadLoginHistory(studentId);
    loadCartoonActivity(studentId);

}


// LOAD LEARNING PROGRESS

async function loadLearningProgress(userId) {

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/learning/progress/${userId}`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load progress");
        }

        console.log("Learning Progress:", data);

        const progressDetails = document.getElementById("progressDetails");

        progressDetails.innerHTML = `
            <h3>Overall Learning Progress</h3>

            <h2>${data.overallProgress}%</h2>

            <p>
                Completed Lessons:
                ${data.totalCompletedLessons}
                /
                ${data.totalLessons}
            </p>

            <div class="progress-bar">
                <div class="progress-fill"
                     style="width: ${data.overallProgress}%">
                </div>
            </div>

            <hr>

            <h3>Subject-wise Progress</h3>

            ${data.subjects.map(subject => `
                <div class="subject-record">

                    <p>
                        <strong>Subject:</strong>
                        ${subject.subject_name}
                    </p>

                    <p>
                        Lessons:
                        ${subject.completed_lessons}
                        /
                        ${subject.total_lessons}
                    </p>

                    <p>
                        Progress:
                        ${subject.progress_percentage}%
                    </p>

                    <div class="progress-bar">
                        <div class="progress-fill"
                             style="width: ${subject.progress_percentage}%">
                        </div>
                    </div>

                </div>
            `).join("")}
        `;

    } catch (error) {

        console.error("Learning Progress Error:", error);

        document.getElementById("progressDetails").innerHTML =
            `<p>${error.message}</p>`;

    }

}


// LOAD EXAM HISTORY

async function loadExamHistory(userId) {

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/learning/quiz-history/${userId}`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load exam history");
        }

        console.log("Exam History:", data);

        const examDetails = document.getElementById("examDetails");

        if (data.attempts.length === 0) {

            examDetails.innerHTML = "<p>No exams attempted yet.</p>";

            return;
        }

        const totalAttempts = data.totalAttempts;

        const averageScore = data.attempts.reduce(
            (total, exam) => total + Number(exam.score_percentage),
            0
        ) / totalAttempts;

        const highestScore = Math.max(
            ...data.attempts.map(
                exam => Number(exam.score_percentage)
            )
        );

        examDetails.innerHTML = `
            <h3>Total Exam Attempts: ${totalAttempts}</h3>

            <h3>Average Score: ${averageScore.toFixed(2)}%</h3>

            <h3>Highest Score: ${highestScore}%</h3>

            <hr>

            <h3>Previous Exam Results</h3>

            ${data.attempts.map(exam => `
                <div class="exam-record">

                    <p>
                        <strong>Subject:</strong>
                        ${exam.subject_name}
                    </p>

                    <p>
                        <strong>Difficulty:</strong>
                        ${exam.difficulty}
                    </p>

                    <p>
                        <strong>Score:</strong>
                        ${exam.score_percentage}%
                    </p>

                    <p>
                        <strong>Date:</strong>
                        ${exam.attempted_at}
                    </p>

                </div>

                <hr>
            `).join("")}
        `;

    } catch (error) {

        console.error("Exam History Error:", error);

        document.getElementById("examDetails").innerHTML =
            `<p>${error.message}</p>`;

    }

}


// LOAD RECENT ACTIVITY

async function loadRecentActivity(userId) {

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/learning/recent-activity/${userId}`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load recent activity"
            );
        }

        const activitySection = document.getElementById("recentActivity");

        if (data.activities.length === 0) {

            activitySection.innerHTML = `
                <h2>Recent Activity</h2>
                <p>No recent activity found.</p>
            `;

            return;
        }

        activitySection.innerHTML = `
            <h2>Recent Activity</h2>

            ${data.activities.map(activity => `
                <div class="activity-record">

                    <h3>${activity.activity_type}</h3>

                    <p>
                        <strong>Name:</strong>
                        ${activity.activity_name}
                    </p>

                    <p>
                        <strong>Subject:</strong>
                        ${activity.subject_name}
                    </p>

                    ${activity.score_percentage !== undefined ? `
                        <p>
                            <strong>Exam Score:</strong>
                            ${activity.score_percentage}%
                        </p>
                    ` : ""}

                    <p>
                        <strong>Date & Time:</strong>
                        ${activity.activity_date}
                    </p>

                </div>

                <hr>
            `).join("")}
        `;

    } catch (error) {

        console.error("Recent Activity Error:", error);

        document.getElementById("recentActivity").innerHTML = `
            <h2>Recent Activity</h2>
            <p>${error.message}</p>
        `;

    }

}

async function loadLoginHistory(studentId) {

    const loginHistory = document.getElementById("loginHistory");

    if (!loginHistory) return;

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/parent/login-history/${studentId}`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            loginHistory.innerHTML = `
                <h2>Login & Logout History</h2>
                <p>${data.message || "Unable to load history."}</p>
            `;
            return;
        }

        let html = "<h2>Login & Logout History</h2>";

        if (!data.history || data.history.length === 0) {

            html += "<p>No login history available yet.</p>";

        }

        loginHistory.innerHTML = html;

    } catch (error) {

        console.error("Login history error:", error);

    }

}

async function loadCartoonActivity(studentId) {

    const cartoonActivity = document.getElementById("cartoonActivity");

    if (!cartoonActivity) return;

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/parent/cartoon-activity/${studentId}`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            cartoonActivity.innerHTML = `
                <h2>Cartoon Watching History</h2>
                <p>${data.message || "Unable to load cartoon activity."}</p>
            `;
            return;
        }

        let html = "<h2>Cartoon Watching History</h2>";

        if (!data.activities || data.activities.length === 0) {

            html += "<p>No cartoon activity available yet.</p>";

        } else {

            html += `
                <table>
                    <thead>
                        <tr>
                            <th>Cartoon</th>
                            <th>Video Title</th>
                            <th>Start Time</th>
                            <th>End Time</th>
                            <th>Duration</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            data.activities.forEach(record => {

                const startTime = new Date(record.startedAt).toLocaleString();

                const endTime = record.endedAt
                    ? new Date(record.endedAt).toLocaleString()
                    : "In progress";

                const duration = record.durationSeconds
                    ? `${Math.floor(record.durationSeconds / 60)} min ${record.durationSeconds % 60} sec`
                    : "Not recorded yet";

                html += `
                    <tr>
                        <td>${record.cartoonName}</td>
                        <td>${record.videoTitle}</td>
                        <td>${startTime}</td>
                        <td>${endTime}</td>
                        <td>${duration}</td>
                    </tr>
                `;
            });

            html += `
                    </tbody>
                </table>
            `;
        }

        cartoonActivity.innerHTML = html;

    } catch (error) {

        console.error("Cartoon activity error:", error);

        cartoonActivity.innerHTML = `
            <h2>Cartoon Watching History</h2>
            <p>Unable to load cartoon activity.</p>
        `;
    }
}
