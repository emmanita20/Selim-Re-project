const registerForm = document.getElementById("registerForm");
const fullName = document.getElementById("userName");
const email = document.getElementById("email");
const department = document.getElementById("department");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const formMessage = document.getElementById("formMessage");

function showMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
}

document.querySelectorAll("[data-toggle-password]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.togglePassword);
    const icon = button.querySelector("i");
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    button.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
    icon.classList.toggle("fa-eye", !isHidden);
    icon.classList.toggle("fa-eye-slash", isHidden);
  });
});

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("users")) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nameValue = fullName.value.trim();
  const emailValue = email.value.trim().toLowerCase();
  const departmentValue = department.value.trim();
  const passwordValue = password.value;
  const confirmValue = confirmPassword.value;

  if (!nameValue || !emailValue || !passwordValue || !confirmValue) {
    showMessage("Please fill in all required fields.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
    showMessage("Please enter a valid email address.");
    return;
  }

  if (passwordValue.length < 6) {
    showMessage("Password must be at least 6 characters.");
    return;
  }

  if (passwordValue !== confirmValue) {
    showMessage("Passwords do not match.");
    return;
  }

  const users = getUsers();
  if (users.some((user) => (user.email || "").toLowerCase() === emailValue)) {
    showMessage("An account with this email already exists.");
    return;
  }

  const newUser = {
    id: Date.now(),
    fullName: nameValue,
    username: nameValue,
    email: emailValue,
    password: passwordValue,
    department: departmentValue,
    phone: "",
    profileImage: "",
    role: "User",
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);
  showMessage("Account created. Redirecting to login...", "success");
  registerForm.reset();

  setTimeout(() => {
    window.location.href = "login.html";
  }, 800);
});
