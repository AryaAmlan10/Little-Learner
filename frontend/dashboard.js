
document.addEventListener("DOMContentLoaded", function () {

    const welcomeTitle = document.getElementById("welcomeTitle");
    const logoutButton = document.getElementById("logoutButton");
    const recommendationsContainer = document.getElementById("recommendationsContainer");

    // Get logged-in user information
    const userName = sessionStorage.getItem("userName");
    const userId = sessionStorage.getItem("userId");

    // Check login
    if (!userName || !userId) {
        window.location.href = "index.html";
        return;
    }

    // Display welcome message
    if (welcomeTitle) {
        welcomeTitle.textContent = `Welcome, ${userName}!`;
    }

   
// Logout
if (logoutButton) {
    logoutButton.addEventListener("click", async function (event) {

        event.preventDefault();

        try {
            const response = await fetch("http://127.0.0.1:5000/api/logout", {
                method: "POST",
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                console.error("Logout error:", data.message);
            }

        } catch (error) {
            console.error("Logout request failed:", error);

        } finally {
            sessionStorage.removeItem("userName");
            sessionStorage.removeItem("userId");

            window.location.href = "index.html";
        }
    });
}


    // =====================================
    // STUDENT LEARNING PROGRESS
    // =====================================

    async function loadStudentProgress() {

        const overallProgress = document.getElementById("overallProgress");
        const completedLessons = document.getElementById("completedLessons");
        const totalLessons = document.getElementById("totalLessons");
        const subjectContainer = document.getElementById("subjectProgressContainer");
        const progressMessage = document.getElementById("progressMessage");

        if (!overallProgress || !completedLessons || !totalLessons || !subjectContainer) {
            console.error("Progress dashboard elements not found!");
            return;
        }

        try {

            const response = await fetch(
                `http://127.0.0.1:5000/api/learning/progress/${encodeURIComponent(userId)}`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Unable to load student progress.");
            }

            const data = await response.json();

            // Overall progress
            overallProgress.textContent =
                `${Number(data.overallProgress || 0).toFixed(1)}%`;

            // Lesson summary
            completedLessons.textContent = data.totalCompletedLessons || 0;
            totalLessons.textContent = data.totalLessons || 0;

            // Clear previous subject data
            subjectContainer.innerHTML = "";

            // Check whether subjects are available
            if (!data.subjects || data.subjects.length === 0) {

                subjectContainer.innerHTML = `
                    <p class="no-progress-message">
                        You haven't completed any lessons yet.
                        Start learning to track your progress!
                    </p>
                `;

                if (progressMessage) {
                    progressMessage.textContent =
                        "Your learning journey starts here!";
                }

                return;
            }

            // Display each subject
            data.subjects.forEach(function (subject) {

                const percentage = Math.min(
                    100,
                    Math.max(0, Number(subject.progress_percentage) || 0)
                );

                const subjectItem = document.createElement("div");
                subjectItem.className = "subject-progress-item";

                const info = document.createElement("div");
                info.className = "subject-progress-info";

                const subjectName = document.createElement("h4");
                subjectName.textContent = subject.subject_name;

                const percentageText = document.createElement("span");
                percentageText.textContent = `${percentage.toFixed(1)}%`;

                const bar = document.createElement("div");
                bar.className = "subject-progress-bar";

                const fill = document.createElement("div");
                fill.className = "subject-progress-fill";
                fill.style.width = `${percentage}%`;

                const lessonInfo = document.createElement("p");
                lessonInfo.className = "no-progress-message";
                lessonInfo.textContent =
                    `${subject.completed_lessons} of ${subject.total_lessons} lessons completed`;

                info.appendChild(subjectName);
                info.appendChild(percentageText);

                bar.appendChild(fill);

                subjectItem.appendChild(info);
                subjectItem.appendChild(bar);
                subjectItem.appendChild(lessonInfo);

                subjectContainer.appendChild(subjectItem);
            });

            if (progressMessage) {
                progressMessage.textContent =
                    "Keep learning and make progress every day!";
            }

            console.log("Student progress loaded successfully:", data);

        } catch (error) {

            console.error("Student Progress Error:", error);

            overallProgress.textContent = "Unavailable";
            completedLessons.textContent = "—";
            totalLessons.textContent = "—";

            subjectContainer.innerHTML = `
                <p class="no-progress-message">
                    Unable to load your progress.
                    Please check your connection and try again.
                </p>
            `;
        }
    }

    // =====================================
    // CARTOON RECOMMENDATIONS
    // =====================================

    const cartoonImages = {
        tom: "images/tom.jpg",
        doraemon: "images/doraemon.jpg",
        shinchan: "images/shinchan.jpg",
        kungfu: "images/kungfu-panda.jpg",
        spongebob: "images/spongebob.jpg",
        dragonball: "images/dragonball.jpg"
    };

    async function loadRecommendations() {

        if (!recommendationsContainer) {
            return;
        }

        try {

            const response = await fetch(
                `http://127.0.0.1:5000/api/recommendations/${encodeURIComponent(userId)}`
            );

            if (!response.ok) {
                throw new Error("Unable to load recommendations.");
            }

            const data = await response.json();

            recommendationsContainer.innerHTML = "";

            if (!data.recommendations || data.recommendations.length === 0) {
                recommendationsContainer.textContent =
                    "No recommendations available.";
                return;
            }

            data.recommendations.forEach(function (cartoon) {

                const card = document.createElement("div");
                card.className = "recommendation-card";

                const image = document.createElement("img");
                image.src = cartoonImages[cartoon.cartoonId] || "";
                image.alt = cartoon.name;

                const content = document.createElement("div");
                content.className = "recommendation-content";

                const title = document.createElement("h3");
                title.textContent = cartoon.name;

                const score = document.createElement("p");
                score.className = "recommendation-score";
                score.textContent = `Match: ${cartoon.score}%`;

                const reason = document.createElement("p");
                reason.className = "recommendation-reason";
                reason.textContent = cartoon.reason;

                const genres = document.createElement("p");
                genres.textContent =
                    `Genres: ${(cartoon.genres || []).join(", ")}`;

                const detailsButton = document.createElement("button");
                detailsButton.type = "button";
                detailsButton.className = "view-details-button";
                detailsButton.textContent = "View Details";

                detailsButton.addEventListener("click", function () {
                    window.location.href =
                        `cartoon-details.html?id=${encodeURIComponent(cartoon.cartoonId)}`;
                });

                content.appendChild(title);
                content.appendChild(score);
                content.appendChild(reason);
                content.appendChild(genres);
                content.appendChild(detailsButton);

                card.appendChild(image);
                card.appendChild(content);

                recommendationsContainer.appendChild(card);
            });

        } catch (error) {

            console.error("Recommendation Error:", error);

            recommendationsContainer.textContent =
                "Unable to load recommendations. Please try again later.";
        }
    }

    // =====================================
    // PARENT VERIFICATION CODE GENERATION
    // =====================================

    const generateCodeButton = document.getElementById(
        "generateVerificationCodeButton"
    );

    if (generateCodeButton) {

        generateCodeButton.addEventListener("click", async function () {

            const message = document.getElementById("verificationMessage");
            const codeDisplay = document.getElementById("verificationCodeDisplay");
            const codeElement = document.getElementById("verificationCode");

            if (!message || !codeDisplay || !codeElement) {
                console.error("Verification HTML elements not found!");
                return;
            }

            try {

                generateCodeButton.disabled = true;
                message.textContent = "Generating verification code...";

                const response = await fetch(
                    "http://127.0.0.1:5000/api/student/generate-verification-code",
                    {
                        method: "POST",
                        credentials: "include"
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to generate verification code."
                    );
                }

                codeElement.textContent = data.verificationCode;
                console.log("Generated verification code:", data.verificationCode);
console.log("Verification display:", codeDisplay.style.display);
                codeDisplay.style.display = "block";

                message.textContent = data.message;

            } catch (error) {

                console.error("Verification Code Error:", error);
                message.textContent = error.message;

            } finally {

                generateCodeButton.disabled = false;

            }

        });

    }

    // =====================================
    // LOAD DASHBOARD DATA
    // =====================================

    loadStudentProgress();
    loadRecommendations();

});
