const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    sidebar.classList.toggle("show");
});

document.addEventListener("click", (e) => {
    if (window.innerWidth <= 991) {
        if (!sidebar.contains(e.target) && sidebar.classList.contains("show")) {
            sidebar.classList.remove("show");
        }
    }
});

// USER 
const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (currentUser && currentUser.email) {
    document.getElementById("username").textContent =
        currentUser.email.split("@")[0];
}

//  STORAGE 
let trash = JSON.parse(localStorage.getItem("trash")) || [];
let files = JSON.parse(localStorage.getItem("files")) || [];

// FILE ICON
function getFileIcon(category) {
    switch (category) {
        case "Folder":
            return '<i class="fa-solid fa-folder"></i>';

        case "PDF":
            return '<i class="fa-solid fa-file-pdf"></i>';

        case "Image":
            return '<i class="fa-solid fa-file-image"></i>';

        case "Video":
            return '<i class="fa-solid fa-file-video"></i>';

        case "Audio":
            return '<i class="fa-solid fa-file-audio"></i>';

        default:
            return '<i class="fa-solid fa-file"></i>';
    }

}

//  DISPLAY
function displayTrash(data) {

    const table = document.getElementById("trashTable");

    table.innerHTML = "";

    if (data.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4" style="text-align:center;padding:25px;">
                    Trash is empty.
                </td>
            </tr>
        `;

        document.getElementById("trashCountDisplay").textContent = 0;

        return;
    }

    data.forEach((file) => {

        const index = trash.indexOf(file);

        table.innerHTML += `

            <tr>

                <td>
                    <div class="file-name-cell">
                        ${getFileIcon(file.category)}
                        ${file.name}
                    </div>
                </td>

                <td>${file.category}</td>

                <td>${file.size}</td>

                <td>

                    <div class="action-btns-container">

                        <button class="restore-btn"
                                onclick="restoreFile(${index})">

                            <i class="fa-solid fa-rotate-left"></i>
                            Restore

                        </button>

                        <button class="delete-btn"
                                onclick="deleteForever(${index})">

                            <i class="fa-solid fa-trash"></i>
                            Delete

                        </button>

                    </div>

                </td>

            </tr>

        `;

    });

    document.getElementById("trashCountDisplay").textContent = trash.length;

}

displayTrash(trash);

//  SEARCH 
document.getElementById("searchInput").addEventListener("keyup", function () {

    const value = this.value.toLowerCase();

    const filtered = trash.filter(file =>
        file.name.toLowerCase().includes(value)
    );

    displayTrash(filtered);

});

//  RESTORE 

    const file = trash[index];

    if (!file) return;

    files.push(file);

    trash.splice(index, 1);

    localStorage.setItem("files", JSON.stringify(files));
    localStorage.setItem("trash", JSON.stringify(trash));

    displayTrash(trash);

    alert("File restored successfully.");

//  DELETE FOREVER
function deleteForever(index) {

    if (!confirm("Delete this file permanently?")) return;

    trash.splice(index, 1);

    localStorage.setItem("trash", JSON.stringify(trash));

    displayTrash(trash);

}

// VIEW ALL 
document.getElementById("viewAllBtn").addEventListener("click", function () {

    displayTrash(trash);

});

const userProfile = document.getElementById("userProfile");

userProfile.addEventListener("click", () => {
    window.location.href = "profile.html";
});

// ====================== LOGOUT ======================
document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("currentUser");

    window.location.href = "login.html";

});