document.addEventListener("DOMContentLoaded", () => {
  EFile.initShell();

  let sharedFiles = EFile.getShared();
  const table = document.getElementById("shareTable");
  const search = document.getElementById("searchInput");

  function updateStats() {
    const folders = sharedFiles.filter((file) => (EFile.resolveSharedItem(file) || file).category === "Folder").length;
    document.getElementById("sharedItemsCount").textContent = sharedFiles.length;
    document.getElementById("sharedDocumentCount").textContent = sharedFiles.length - folders;
    document.getElementById("sharedFolderCount").textContent = folders;
  }

  function filteredFiles() {
    const value = search.value.trim().toLowerCase();
    if (!value) return sharedFiles;
    return sharedFiles.filter((file) => `${file.name} ${file.category} ${file.sharedBy || ""}`.toLowerCase().includes(value));
  }

  function render(data = sharedFiles) {
    table.innerHTML = "";
    if (data.length === 0) {
      EFile.renderEmpty(table, 5, "No shared items yet. Share files from the Files page.");
      updateStats();
      return;
    }

    data.forEach((record) => {
      const file = EFile.resolveSharedItem(record) || record;
      const key = record.shareId || record.fileId || record.id;
      const index = sharedFiles.findIndex((item) => (item.shareId || item.fileId || item.id) === key);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><div class="file-cell"><i class="${EFile.fileIcon(file.category)}"></i><span>${EFile.escapeHtml(file.name)}</span></div></td>
        <td>${EFile.escapeHtml(record.sharedBy || file.sharedBy || "Current user")}</td>
        <td>${EFile.escapeHtml(file.size || "--")}</td>
        <td class="muted">${EFile.escapeHtml(file.date || "--")}</td>
        <td></td>
      `;
      row.lastElementChild.appendChild(actionMenu(index));
      table.appendChild(row);
    });

    updateStats();
  }

  function actionMenu(index) {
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
    menu.appendChild(EFile.makeActionButton("fa-solid fa-eye", "View", () => {
      const file = EFile.resolveSharedItem(sharedFiles[index]);
      if (file) EFile.openStoredFile(file);
      else EFile.toast("The original file is no longer available.", "error");
    }));
    menu.appendChild(EFile.makeActionButton("fa-solid fa-download", "Download", () => {
      const file = EFile.resolveSharedItem(sharedFiles[index]);
      if (file) EFile.downloadStoredFile(file);
      else EFile.toast("The original file is no longer available.", "error");
    }));
    menu.appendChild(EFile.makeActionButton("fa-solid fa-xmark", "Remove share", () => removeShare(index)));
    return root;
  }

  function removeShare(index) {
    const item = sharedFiles[index];
    if (!item) return;
    sharedFiles = sharedFiles.filter((_, itemIndex) => itemIndex !== index);
    EFile.saveShared(sharedFiles);
    EFile.syncNotifications();
    render(filteredFiles());
    EFile.toast("Share removed.");
  }

  search.addEventListener("input", () => render(filteredFiles()));
  render();
});
