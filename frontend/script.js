
console.log("Login JavaScript loaded!");

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const loginMessage = document.getElementById("loginMessage");
    const parentLink = document.getElementById("parentLink");

    // Selected account role
    let selectedRole = "child";

    // Check whether login page elements exist
    if (!loginForm || !loginMessage || !parentLink) {
        console.error("Login form elements not found!");
        return;
    }

    console.log("Login form found!");
    console.log("Parent link found:", parentLink);

    // Parent / Guardian login selection
    parentLink.addEventListener("click", function (event) {

        event.preventDefault();

        selectedRole = "parent";

        console.log("Selected role:", selectedRole);

        loginMessage.style.color = "#176b45";
        loginMessage.innerText =
            "Parent / Guardian login selected.";

    });

    // Login form submission
    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();
        event.stopPropagation();

        console.log("Login form submitted!");

        const email = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (!email || !password) {

            loginMessage.style.color = "red";
            loginMessage.innerText =
                "Please enter your email and password.";

            return;
        }

        loginMessage.style.color = "#7C5CFA";
        loginMessage.innerText = "Checking login details...";

        try {

            console.log("Sending login request...");
            console.log("Role being sent:", selectedRole);

            const response = await fetch(
                "http://127.0.0.1:5000/api/login",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password,
                        role: selectedRole
                    })
                }
            );

            const data = await response.json();

            console.log("Backend response:", data);
            console.log("ROLE RECEIVED:", data.role);

            if (response.ok) {

                // Display successful login message
                loginMessage.style.color = "green";
                loginMessage.innerText =
                    "Welcome, " + data.name + "!";

                console.log("Login successful:", data);

                // Save user information
                sessionStorage.setItem("userName", data.name);
                sessionStorage.setItem("userId", data.userId);

                console.log("User ID saved:", data.userId);

                // Redirect according to account role
                setTimeout(function () {

                    if (data.role === "parent") {

                        console.log("Opening Parent Dashboard...");

                        window.location.href =
                            "parent-dashboard.html";

                    } else if (data.role === "child") {

                        console.log("Opening Child Dashboard...");

                        window.location.href =
                            "child-dashboard.html";

                    } else {

                        console.error("Unknown account role:", data.role);

                        loginMessage.style.color = "red";
                        loginMessage.innerText =
                            "Invalid account role.";

                    }

                }, 1000);

            } else {

                loginMessage.style.color = "red";
                loginMessage.innerText =
                    data.message || "Login failed.";

                console.error("Login failed:", data.message);

            }

        } catch (error) {

            console.error("Login error:", error);

            loginMessage.style.color = "red";
            loginMessage.innerText =
                "Cannot connect to the backend.";

        }

    });

});
