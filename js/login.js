 

/* ELEMENTS */

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const rememberCheck = document.getElementById("remember");
const togglePassword = document.getElementById("togglePassword");
const googleBtn = document.querySelector(".google-btn");

/* SHOW / HIDE PASSWORD*/

togglePassword.addEventListener("click", () => {

    const icon = togglePassword.querySelector("i");

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");

    } else {

        passwordInput.type = "password";

        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");

    }

});

/* LOAD REMEMBERED USERNAME*/

window.addEventListener("load", () => {

    const rememberedUsername = localStorage.getItem("rememberUsername");

    if (rememberedUsername) {

        usernameInput.value = rememberedUsername;
        rememberCheck.checked = true;

    }

});

/* LOGIN */

loginForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value.trim();

    if (username === "" || password === "") {

        alert("Please fill in all fields.");
        return;

    }

    const users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.length === 0) {

        alert("No registered users found. Please register first.");
        return;

    }

    const user = users.find(u => {

        const savedUsername = (u.username || "").toLowerCase();
        const savedEmail = (u.email || "").toLowerCase();

        return (
            (savedUsername === username || savedEmail === username) &&
            u.password === password
        );

    });

    if (!user) {

        alert("Invalid username/email or password.");
        return;

    }

    /* Save logged in user */

    localStorage.setItem("currentUser", JSON.stringify(user));

    /* Remember username */

    if (rememberCheck.checked) {

        localStorage.setItem("rememberUsername", username);

    } else {

        localStorage.removeItem("rememberUsername");

    }

    alert("Login Successful!");

    window.location.href = "dashboard.html";

});

/* GOOGLE BUTTON*/

googleBtn.addEventListener("click", () => {

    alert("Google Sign-In has not been implemented yet.");

});

/* CHECK LOGIN STATUS*/

function isLoggedIn() {

    return localStorage.getItem("currentUser") !== null;

}

/*LOGOUT */

function logout() {

    localStorage.removeItem("currentUser");

    window.location.href = "login.html";

}