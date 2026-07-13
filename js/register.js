// Get form elements
const registerForm = document.getElementById("registerForm");

const fullName = document.getElementById("userName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const department = document.getElementById("department");
const errorMessage = document.getElementById("errorMessage");
const successMessage = document.getElementById("successMessage");

// Create message elements if they don't exist

function togglePassword(id, icon) {
  const input = document.getElementById(id);

  if (input.type === "password") {
    input.type = "text";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    input.type = "password";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
}

if (!errorMessage) {
  const error = document.createElement("div");
  error.id = "errorMessage";
  error.style.color = "red";
  error.style.marginBottom = "10px";
  registerForm.prepend(error);
}

if (!successMessage) {
  const success = document.createElement("div");
  success.id = "successMessage";
  success.style.color = "green";
  success.style.marginBottom = "10px";
  registerForm.prepend(success);
}

// Display error
function showError(message) {
  const error = document.getElementById("errorMessage");
  const success = document.getElementById("successMessage");

  error.textContent = message;
  success.textContent = "";
}

// Display success
function showSuccess(message) {
  const error = document.getElementById("errorMessage");
  const success = document.getElementById("successMessage");

  success.textContent = message;
  error.textContent = "";
}

// Load existing users
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

// Save users
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Register user
registerForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const nameValue = fullName.value.trim();
  const emailValue = email.value.trim().toLowerCase();
  const passwordValue = password.value;
  const confirmValue = confirmPassword.value;

  // Validation
  if (
    nameValue === "" ||
    emailValue === "" ||
    passwordValue === "" ||
    confirmValue === ""
  ) {
    showError("Please fill in all fields.");
    return;
  }

  // Email validation
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(emailValue)) {
    showError("Please enter a valid email address.");
    return;
  }

  // Password length
  if (passwordValue.length < 6) {
    showError("Password must be at least 6 characters.");
    return;
  }

  // Confirm password
  if (passwordValue !== confirmValue) {
    showError("Passwords do not match.");
    return;
  }

  let users = getUsers();

  // Check duplicate email
  const exists = users.find((user) => user.email === emailValue);

  if (exists) {
    showError("Email already exists.");
    return;
  }

  // New user object
  
  const newUser = {
    id: Date.now(),
    fullName: nameValue,
    email: emailValue,
    password: passwordValue,
    department: department.value.trim(),
    profileImage: "",
    role: "User",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  saveUsers(users);

  showSuccess("Registration successful!");

  registerForm.reset();

  // Redirect after 2 seconds
  setTimeout(() => {
    window.location.href = "login.html";
  }, 2000);
});
