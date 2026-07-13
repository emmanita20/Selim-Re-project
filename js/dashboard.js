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

const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (currentUser && currentUser.email) {
  document.getElementById("username").textContent =
    currentUser.email.split("@")[0];
}

let files = JSON.parse(localStorage.getItem("files")) || [];

function toggleMenu(index) {
  document.querySelectorAll(".menu-card").forEach((menu) => {
    if (menu.id !== `menu-${index}`) {
      menu.classList.remove("show");
    }
  });
  const targetedMenu = document.getElementById(`menu-${index}`);
  if (targetedMenu) {
    targetedMenu.classList.toggle("show");
  }
}

function displayFiles(data) {
  const table = document.getElementById("fileTable");
  table.innerHTML = "";

  data.forEach((file) => {
    const globalIndex = files.indexOf(file);

    table.innerHTML += `
                <tr>
                    <td>${file.name}</td>
                    <td>${file.category}</td>
                    <td>${file.size}</td>
                    <td>
                        <div class="action-menu">
                            <button type="button" class="action-btn" onclick="toggleMenu(${globalIndex}); event.stopPropagation();">
                                <i class="fa-solid fa-ellipsis-vertical"></i>
                            </button>
                            <div class="menu-card" id="menu-${globalIndex}">
                                <button type="button" onclick="openFile(${globalIndex})">
                                    <i class="fa-regular fa-eye"></i> View
                                </button>
                                <button type="button" onclick="downloadFile(${globalIndex})">
                                    <i class="fa-solid fa-download"></i> Download
                                </button>
                                <button type="button" onclick="shareFile(${globalIndex})">
                                    <i class="fa-solid fa-share-nodes"></i> Share
                                </button>
                                <button type="button" onclick="trashFile(${globalIndex})">
                                    <i class="fa-regular fa-trash-can"></i> Move to Trash
                                </button>
                            </div>
                        </div>
                    </td>
                </tr>`;
  });

  document.getElementById("totalFiles").textContent = files.length;
  document.getElementById("historyCount").textContent = files.length;
}

displayFiles(files);

/* SEARCH */
document.getElementById("search").addEventListener("keyup", function () {
  const value = this.value.toLowerCase();
  const filtered = files.filter((file) =>
    file.name.toLowerCase().includes(value),
  );
  displayFiles(filtered);
});

/* UPLOAD FILE  */
const fileInput = document.getElementById("fileInput");
document.getElementById("uploadBtn").addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", function (e) {
  const selectedFile = e.target.files[0];
  if (!selectedFile) return;

  const reader = new FileReader();

  reader.onload = function () {
    const newFile = {
      name: selectedFile.name,
      size: (selectedFile.size / 1024 / 1024).toFixed(2) + " MB",
      category: selectedFile.type.includes("pdf")
        ? "PDF"
        : selectedFile.type.includes("image")
          ? "Image"
          : selectedFile.type.includes("video")
            ? "Video"
            : selectedFile.type.includes("audio")
              ? "Audio"
              : "Document",
      date: new Date().toLocaleDateString(),
      type: selectedFile.type,
      data: reader.result,
    };

    files.push(newFile);
    localStorage.setItem("files", JSON.stringify(files));
    displayFiles(files);
    fileInput.value = "";
  };

  reader.readAsDataURL(selectedFile);
});

/* CREATE NEW FOLDER */
document.getElementById("folderBtn").addEventListener("click", () => {
  const folderName = prompt("Folder Name:");
  if (!folderName) return;

  files.push({
    name: folderName,
    size: "Folder",
    category: "Folder",
    date: new Date().toLocaleDateString(),
  });

  localStorage.setItem("files", JSON.stringify(files));
  displayFiles(files);
});

/* FILE ACTIONS */
function trashFile(index) {
  const file = files[index];
  if (!file) return;

  let trash = JSON.parse(localStorage.getItem("trash")) || [];

  // Prevent duplicates
  const exists = trash.some(
    (f) => f.name === file.name && f.date === file.date
  );

  if (!exists) {
    trash.push(file);
  }

  files.splice(index, 1);

  localStorage.setItem("files", JSON.stringify(files));
  localStorage.setItem("trash", JSON.stringify(trash));

  displayFiles(files);
}

function openFile(index) {
  const file = files[index];
  if (!file || !file.data) {
    alert("This file/folder cannot be opened.");
    return;
  }

  try {
    if (file.category === "Folder") {
      alert("This is a folder directory, not a viewable file.");
      return;
    }

    const parts = file.data.split(",");
    const base64Data = parts[1];
    const contentType = file.type || parts[0].split(":")[1].split(";")[0];

    const byteCharacters = atob(base64Data);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    const blob = new Blob(byteArrays, { type: contentType });
    const blobUrl = URL.createObjectURL(blob);

    window.open(blobUrl, "_blank");
  } catch (error) {
    console.error(error);
    alert("Could not process and open this file format.");
  }
}

function downloadFile(index) {
  const file = files[index];
  if (!file || !file.data) return;

  const link = document.createElement("a");
  link.href = file.data;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// function shareFile(index) {
//   const file = files[index];
//   if (!file) return;

//   localStorage.setItem("selectedFile", JSON.stringify(file));
//   window.location.href = "share.html";
// }
function shareFile(index) {
  const file = files[index];
  if (!file) return;

  // Get existing shared files
  let sharedFiles = JSON.parse(localStorage.getItem("sharedFiles")) || [];

  // Prevent duplicate files
  const exists = sharedFiles.some(
    (f) => f.name === file.name && f.date === file.date
  );

  if (!exists) {
    sharedFiles.push(file);
    localStorage.setItem("sharedFiles", JSON.stringify(sharedFiles));
  }

  window.location.href = "share.html";
}
document.addEventListener("click", function (e) {
  if (!e.target.closest(".action-menu")) {
    document.querySelectorAll(".menu-card").forEach((menu) => {
      menu.classList.remove("show");
    });
  }
});

const userProfile = document.getElementById("userProfile");

userProfile.addEventListener("click", () => {
    window.location.href = "profile.html";
});

/* login  */
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
});
