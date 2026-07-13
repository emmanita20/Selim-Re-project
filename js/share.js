// MENU
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");

menuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  sidebar.classList.toggle("show");
});

document.addEventListener("click", function (e) {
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

// SHARED FILES 
let sharedFiles = JSON.parse(localStorage.getItem("sharedFiles")) || [];

//  DISPLAY 
function displaySharedFiles(data) {
  const table = document.getElementById("shareTable");
  table.innerHTML = "";

  if (data.length === 0) {
    table.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;padding:25px;">
                    No shared documents.
                </td>
            </tr>
        `;

    document.getElementById("sharedItemsCount").textContent = 0;
    return;
  }

  data.forEach((file) => {
    const index = sharedFiles.indexOf(file);

    table.innerHTML += `
            <tr>

                <td class="file-name">

                    ${
                      file.category === "Folder"
                        ? '<i class="fa-solid fa-folder"></i>'
                        : file.category === "PDF"
                          ? '<i class="fa-regular fa-file-pdf"></i>'
                          : file.category === "Image"
                            ? '<i class="fa-regular fa-file-image"></i>'
                            : file.category === "Video"
                              ? '<i class="fa-regular fa-file-video"></i>'
                              : file.category === "Audio"
                                ? '<i class="fa-regular fa-file-audio"></i>'
                                : '<i class="fa-regular fa-file"></i>'
                    }

                    ${file.name}

                </td>

                <td>
                    <div class="avatar-group">
                        <img src="https://i.pravatar.cc/35?img=1">
                        <img src="https://i.pravatar.cc/35?img=2">
                        <img src="https://i.pravatar.cc/35?img=3">
                    </div>
                </td>

                <td>${file.size}</td>

                <td>${file.date}</td>

                <td>

                    <div class="action-menu">

                        <button
                            class="action-btn"
                            onclick="toggleMenu(${index}); event.stopPropagation();">

                            <i class="fa-solid fa-ellipsis-vertical"></i>

                        </button>

                        <div class="menu-card" id="menu-${index}">

                            <button onclick="openFile(${index})">
                                <i class="fa-regular fa-eye"></i>
                                View
                            </button>

                            <button onclick="downloadFile(${index})">
                                <i class="fa-solid fa-download"></i>
                                Download
                            </button>

                            <button onclick="removeShare(${index})">
                                <i class="fa-solid fa-xmark"></i>
                                Remove Share
                            </button>

                        </div>

                    </div>

                </td>

            </tr>
        `;
  });

  document.getElementById("sharedItemsCount").textContent = sharedFiles.length;
}

// TOGGLE MENU
function toggleMenu(index) {
  document.querySelectorAll(".menu-card").forEach((menu) => {
    if (menu.id !== `menu-${index}`) {
      menu.classList.remove("show");
    }
  });

  const menu = document.getElementById(`menu-${index}`);

  if (menu) {
    menu.classList.toggle("show");
  }
}

displaySharedFiles(sharedFiles);

// SEARCH 
document.getElementById("searchInput").addEventListener("keyup", function () {
  const value = this.value.toLowerCase();

  const filtered = sharedFiles.filter((file) =>
    file.name.toLowerCase().includes(value),
  );

  displaySharedFiles(filtered);
});

// CLOSE MENU 
document.addEventListener("click", function (e) {
  if (!e.target.closest(".action-menu")) {
    document.querySelectorAll(".menu-card").forEach((menu) => {
      menu.classList.remove("show");
    });
  }
});

//  OPEN FILE 
function openFile(index) {
  const file = sharedFiles[index];

  if (!file || !file.data) {
    alert("Cannot open this file.");
    return;
  }

  const parts = file.data.split(",");

  const byteCharacters = atob(parts[1]);

  const byteNumbers = new Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }

  const byteArray = new Uint8Array(byteNumbers);

  const blob = new Blob([byteArray], {
    type: file.type,
  });

  const url = URL.createObjectURL(blob);

  window.open(url, "_blank");
}

// DOWNLOAD 
function downloadFile(index) {
  const file = sharedFiles[index];

  if (!file || !file.data) return;

  const a = document.createElement("a");

  a.href = file.data;
  a.download = file.name;

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// REMOVE SHARE 
function removeShare(index) {
  if (!confirm("Remove this shared document?")) return;

  sharedFiles.splice(index, 1);

  localStorage.setItem("sharedFiles", JSON.stringify(sharedFiles));

  displaySharedFiles(sharedFiles);
}

//  VIEW ALL 
document.getElementById("viewAllBtn").addEventListener("click", function (e) {
  e.preventDefault();

  displaySharedFiles(sharedFiles);
});

const userProfile = document.getElementById("userProfile");

userProfile.addEventListener("click", () => {
    window.location.href = "profile.html";
});

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("currentUser");

  window.location.href = "login.html";
});
