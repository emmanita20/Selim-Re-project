const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

// Form elements
const profileForm = document.getElementById("profileForm");
const username = document.getElementById("username");
const email = document.getElementById("email");
const department = document.getElementById("department");
const phone = document.getElementById("phone");
const password = document.getElementById("password");

// Display elements
const cardName = document.getElementById("cardName");
const cardDepartment = document.getElementById("cardDepartment");
const navName = document.getElementById("navName");
const navDepartment = document.getElementById("navDepartment");
const profileImage = document.getElementById("profileImage");
const navProfileImage = document.getElementById("navProfileImage");

// Action elements
const imageInput = document.getElementById("imageInput");
const changePhoto = document.getElementById("changePhoto");
const logoutBtn = document.getElementById("logoutBtn");

// =============================
// Sidebar Toggle (Mobile)
// =============================
if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        sidebar.classList.toggle("show");
    });

    document.addEventListener("click", function(e) {
        if (
            window.innerWidth <= 768 &&
            !sidebar.contains(e.target) &&
            !menuBtn.contains(e.target)
        ) {
            sidebar.classList.remove("show");
        }
    });
}

// =============================
// Default Profile Data
// =============================
const defaultProfile = {
    username: "John Doe",
    email: "john@gmail.com",
    department: "Computer Science",
    phone: "",
    password: "",
    image: ""
};

// =============================
// Load Profile Function
// =============================
function loadProfile() {
    // Fetch from 'currentUser' first, fallback to 'profile', then default
    let profile = JSON.parse(localStorage.getItem("currentUser")) || 
                  JSON.parse(localStorage.getItem("profile"));

    if (!profile) {
        profile = defaultProfile;
        localStorage.setItem("currentUser", JSON.stringify(profile));
    }

    // Populate Input Fields
    if (username) username.value = profile.username || "";
    if (email) email.value = profile.email || "";
    if (department) department.value = profile.department || "";
    if (phone) phone.value = profile.phone || "";
    if (password) password.value = profile.password || "";

    // Populate Text Displays
    if (cardName) cardName.textContent = profile.username || "Unknown User";
    if (cardDepartment) cardDepartment.textContent = profile.department || "No Department";
    
    if (navName) navName.textContent = profile.username || "Unknown User";
    if (navDepartment) navDepartment.textContent = profile.department || "No Department";

    // Populate Images
    let image = profile.image || "media/me.png";
    if (profileImage) profileImage.src = image;
    if (navProfileImage) navProfileImage.src = image;
}

// =============================
// Update Profile Form Submission
// =============================
if (profileForm) {
    profileForm.addEventListener("submit", function(e) {
        e.preventDefault();

        let profile = JSON.parse(localStorage.getItem("currentUser")) || 
                      JSON.parse(localStorage.getItem("profile")) || 
                      defaultProfile;

        // Assign new values
        profile.username = username.value.trim();
        profile.email = email.value.trim();
        profile.department = department.value.trim();
        profile.phone = phone.value.trim();

        if (password.value.trim() !== "") {
            profile.password = password.value.trim();
        }

        // Save back to localStorage
        localStorage.setItem("currentUser", JSON.stringify(profile));
        localStorage.setItem("profile", JSON.stringify(profile));

        // Refresh UI
        loadProfile();
        alert("Profile updated successfully!");
    });
}

// =============================
// Profile Image Upload
// =============================
if (changePhoto && imageInput) {
    changePhoto.addEventListener("click", function() {
        imageInput.click();
    });

    imageInput.addEventListener("change", function() {
        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            imageInput.value = "";
            return;
        }

        // 3MB size limit
        if (file.size > 3000000) {
            alert("Image size must be below 3MB.");
            imageInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function(e) {
            let profile = JSON.parse(localStorage.getItem("currentUser")) || 
                          JSON.parse(localStorage.getItem("profile")) || 
                          defaultProfile;

            profile.image = e.target.result;

            // Save new image to storage
            localStorage.setItem("currentUser", JSON.stringify(profile));
            localStorage.setItem("profile", JSON.stringify(profile));

            // Update UI
            if (profileImage) profileImage.src = profile.image;
            if (navProfileImage) navProfileImage.src = profile.image;

            imageInput.value = "";
            alert("Profile picture updated successfully!");
        };

        reader.onerror = function() {
            alert("Image upload failed.");
        };

        reader.readAsDataURL(file);
    });
}

// =============================
// Logout Functionality
// =============================
if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
        let answer = confirm("Are you sure you want to logout?");
        
        if (answer) {
            localStorage.removeItem("currentUser");
            window.location.href = "login.html";
        }
    });
}

// =============================
// Initialization & Sync
// =============================

// Listen for storage changes across tabs
window.addEventListener("storage", function() {
    loadProfile();
});

// Initial load
loadProfile();