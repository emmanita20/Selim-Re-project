const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const rememberCheck = document.getElementById("remember");
const togglePassword = document.getElementById("togglePassword");
const formMessage = document.getElementById("formMessage");

function showMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
}

togglePassword.addEventListener("click", () => {
  const icon = togglePassword.querySelector("i");
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  icon.classList.toggle("fa-eye", !isHidden);
  icon.classList.toggle("fa-eye-slash", isHidden);
});

window.addEventListener("load", () => {
  const rememberedUsername = localStorage.getItem("rememberUsername");
  if (rememberedUsername) {
    usernameInput.value = rememberedUsername;
    rememberCheck.checked = true;
  }
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const loginValue = usernameInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const users = JSON.parse(localStorage.getItem("users")) || [];

  if (!loginValue || !password) {
    showMessage("Please fill in all fields.");
    return;
  }

  const user = users.find((savedUser) => {
    const email = (savedUser.email || "").toLowerCase();
    const username = (savedUser.username || savedUser.fullName || "").toLowerCase();
    return (email === loginValue || username === loginValue) && savedUser.password === password;
  });

  if (!user) {
    showMessage("Invalid email, username, or password.");
    return;
  }

  const normalizedUser = {
    ...user,
    fullName: user.fullName || user.username || user.name || "",
    profileImage: user.profileImage || user.image || "",
  };

  localStorage.setItem("currentUser", JSON.stringify(normalizedUser));

  if (rememberCheck.checked) {
    localStorage.setItem("rememberUsername", loginValue);
  } else {
    localStorage.removeItem("rememberUsername");
  }

  showMessage("Login successful. Redirecting...", "success");
  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 500);
});

document.getElementById("forgotPassword").addEventListener("click", (event) => {
  event.preventDefault();
  showMessage("Password reset is not available in this local-only prototype.");
});
