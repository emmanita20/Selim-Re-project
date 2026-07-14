document.addEventListener("DOMContentLoaded", () => {
  EFile.initShell();

  let files = EFile.getFiles();
  let currentFolderId = null;
  const table = document.getElementById("fileTable");
  const search = document.getElementById("search");
  const fileInput = document.getElementById("fileInput");
  const newMenu = document.getElementById("newMenu");
  const folderTitle = document.getElementById("folderTitle");
  const breadcrumb = document.getElementById("folderBreadcrumb");
  const uploadStatus = document.getElementById("uploadStatus");

  function folders() {
    return files.filter((file) => file.category === "Folder");
  }

  function currentFolder() {
    return currentFolderId ? files.find((file) => file.id === currentFolderId && file.category === "Folder") : null;
  }

  function childrenOf(folderId) {
    return files.filter((file) => (file.folderId || null) === (folderId || null));
  }

  function folderPath(folderId) {
    const path = [];
    let cursor = files.find((file) => file.id === folderId && file.category === "Folder");
    const seen = new Set();

    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      path.unshift(cursor);
      cursor = files.find((file) => file.id === cursor.folderId && file.category === "Folder");
    }

    return path;
  }

  function updateCounters() {
    const folderCount = folders().length;
    document.getElementById("totalFolder").textContent = folderCount;
    document.getElementById("totalDocument").textContent = files.length - folderCount;
    document.getElementById("totalFiles").textContent = files.length;
  }

  function updateLocationUI() {
    const folder = currentFolder();
    folderTitle.textContent = folder ? folder.name : "All Files";
    breadcrumb.innerHTML = "";

    const root = document.createElement("button");
    root.type = "button";
    root.textContent = "Root";
    root.addEventListener("click", () => openFolder(null));
    breadcrumb.appendChild(root);

    folderPath(currentFolderId).forEach((item) => {
      const separator = document.createElement("span");
      separator.textContent = "/";
      breadcrumb.appendChild(separator);

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = item.name;
      button.addEventListener("click", () => openFolder(item.id));
      breadcrumb.appendChild(button);
    });
  }

  function visibleFiles() {
    const value = search.value.trim().toLowerCase();
    const scoped = childrenOf(currentFolderId);
    if (!value) return scoped;
    return scoped.filter((file) => `${file.name} ${file.category}`.toLowerCase().includes(value));
  }

  function render(data = visibleFiles()) {
    table.innerHTML = "";
    updateLocationUI();

    if (data.length === 0) {
      EFile.renderEmpty(table, 5, currentFolderId ? "This folder is empty. Upload files or create a folder here." : "No files found. Add a document, image, video, or folder.");
      updateCounters();
      return;
    }

    data.forEach((file) => {
      const index = files.findIndex((item) => item.id === file.id);
      const isFolder = file.category === "Folder";
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>
          <button class="file-link" type="button" data-open-item>
            <i class="${EFile.fileIcon(file.category)}"></i>
            <span>${EFile.escapeHtml(file.name)}</span>
          </button>
        </td>
        <td><span class="pill">${EFile.escapeHtml(file.category)}</span></td>
        <td>${EFile.escapeHtml(file.size || "--")}</td>
        <td class="muted">${EFile.escapeHtml(file.date || "--")}</td>
        <td></td>
      `;
      row.querySelector("[data-open-item]").addEventListener("click", () => {
        if (isFolder) openFolder(file.id);
        else EFile.openStoredFile(file);
      });
      row.lastElementChild.appendChild(actionMenu(index));
      table.appendChild(row);
    });

    updateCounters();
  }

  function actionMenu(index) {
    const file = files[index];
    const root = document.createElement("div");
    root.className = "row-actions";
    root.dataset.menuRoot = "";
    root.innerHTML = `
      <button class="icon-btn" type="button" aria-label="Open actions"><i class="fa-solid fa-ellipsis-vertical"></i></button>
      <div class="action-menu"></div>
    `;
    const menu = root.querySelector(".action-menu");
    root.querySelector("button").addEventListener("click", (event) => {
      event.stopPropagation();
      EFile.toggleMenu(menu);
    });

    if (file && file.category === "Folder") {
      menu.appendChild(EFile.makeActionButton("fa-solid fa-folder-open", "Open folder", () => openFolder(file.id)));
    } else {
      menu.appendChild(EFile.makeActionButton("fa-solid fa-eye", "View", () => EFile.openStoredFile(files[index])));
      menu.appendChild(EFile.makeActionButton("fa-solid fa-download", "Download", () => EFile.downloadStoredFile(files[index])));
      menu.appendChild(EFile.makeActionButton("fa-solid fa-share-nodes", "Share", () => shareFile(index)));
    }

    menu.appendChild(EFile.makeActionButton("fa-solid fa-trash-can", "Move to trash", () => moveToTrash(index)));
    return root;
  }

  function persist(nextFiles, options = {}) {
    try {
      files = nextFiles;
      EFile.saveFiles(files);
      render();
      return true;
    } catch (error) {
      files = EFile.getFiles();
      render();
      if (!options.silent) EFile.toast("Could not save changes. Browser storage is full.", "error");
      return false;
    }
  }

  function openFolder(folderId) {
    currentFolderId = folderId || null;
    search.value = "";
    render();
  }

  function setAccept(value) {
    fileInput.accept = value;
    fileInput.multiple = true;
    fileInput.click();
    newMenu.classList.remove("show");
  }

  function addFolder() {
    const name = prompt("Folder name");
    if (!name || !name.trim()) return;

    const folder = {
      id: EFile.uid("folder"),
      name: name.trim(),
      category: "Folder",
      size: "--",
      type: "folder",
      folderId: currentFolderId,
      date: EFile.today(),
    };

    if (persist([folder, ...files])) {
      newMenu.classList.remove("show");
      EFile.toast("Folder created.");
    }
  }

  function uploadItems() {
    return Array.from(uploadStatus.querySelectorAll(".upload-item"));
  }

  function updateUploadItem(id, state) {
    const item = uploadStatus.querySelector(`[data-upload-id="${id}"]`);
    if (!item) return;
    if (state.percent !== undefined) {
      item.querySelector(".upload-progress-bar").style.width = `${state.percent}%`;
      item.querySelector("[data-upload-percent]").textContent = `${state.percent}%`;
    }
    if (state.status) item.querySelector("[data-upload-status]").textContent = state.status;
    if (state.done) item.classList.add("done");
    if (state.error) item.classList.add("error");
  }

  function addUploadItem(file) {
    uploadStatus.hidden = false;
    const id = EFile.uid("upload");
    const item = document.createElement("div");
    item.className = "upload-item";
    item.dataset.uploadId = id;
    item.innerHTML = `
      <div class="upload-row">
        <span>${EFile.escapeHtml(file.name)}</span>
        <strong data-upload-percent>0%</strong>
      </div>
      <div class="upload-meta">
        <span data-upload-status>Preparing upload</span>
        <span>${EFile.formatBytes(file.size)}</span>
      </div>
      <div class="upload-progress"><span class="upload-progress-bar"></span></div>
    `;
    uploadStatus.prepend(item);
    return id;
  }

  function clearFinishedUploads() {
    setTimeout(() => {
      uploadItems().forEach((item) => {
        if (item.classList.contains("done")) item.remove();
      });
      if (uploadItems().length === 0) uploadStatus.hidden = true;
    }, 1800);
  }

  function uploadFile(file) {
    const uploadId = addUploadItem(file);
    const reader = new FileReader();

    reader.onprogress = (event) => {
      if (!event.lengthComputable) {
        updateUploadItem(uploadId, { percent: 45, status: "Reading file" });
        return;
      }
      const percent = Math.min(95, Math.round((event.loaded / event.total) * 95));
      updateUploadItem(uploadId, { percent, status: "Reading file" });
    };

    reader.onload = () => {
      updateUploadItem(uploadId, { percent: 98, status: "Saving to workspace" });
      const newFile = {
        id: EFile.uid("file"),
        name: file.name,
        category: EFile.categoryForFile(file),
        size: EFile.formatBytes(file.size),
        type: file.type || "application/octet-stream",
        folderId: currentFolderId,
        date: EFile.today(),
        data: reader.result,
      };

      const saved = persist([newFile, ...files], { silent: true });
      if (saved) {
        updateUploadItem(uploadId, { percent: 100, status: currentFolderId ? "Uploaded into folder" : "Uploaded to root", done: true });
      } else {
        updateUploadItem(uploadId, { status: "Upload failed: browser storage is full", error: true });
      }
      fileInput.value = "";
      clearFinishedUploads();
    };

    reader.onerror = () => {
      updateUploadItem(uploadId, { status: "Upload failed: could not read file", error: true });
      fileInput.value = "";
    };

    reader.readAsDataURL(file);
  }

  function shareFile(index) {
    const file = files[index];
    EFile.shareStoredFile(file);
  }

  function moveToTrash(index) {
    const file = files[index];
    if (EFile.moveStoredFileToTrash(file)) {
      files = EFile.getFiles();
      if (currentFolderId && !files.some((item) => item.id === currentFolderId)) currentFolderId = null;
      render();
    }
  }

  document.getElementById("newBtn").addEventListener("click", (event) => {
    event.stopPropagation();
    EFile.toggleMenu(newMenu);
  });
  document.getElementById("folderBtn").addEventListener("click", addFolder);
  document.getElementById("uploadBtn").addEventListener("click", () => setAccept(""));
  document.getElementById("imageBtn").addEventListener("click", () => setAccept("image/*"));
  document.getElementById("videoBtn").addEventListener("click", () => setAccept("video/*"));
  fileInput.addEventListener("change", (event) => {
    Array.from(event.target.files || []).forEach(uploadFile);
  });
  search.addEventListener("input", () => render());

  render();
});
