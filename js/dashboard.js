document.addEventListener("DOMContentLoaded", () => {
  EFile.initShell();

  let files = EFile.getFiles();
  const fileInput = document.getElementById("fileInput");
  const table = document.getElementById("fileTable");
  const search = document.getElementById("search");

  function updateStats() {
    document.getElementById("totalFiles").textContent = files.length;
    document.getElementById("sharedCount").textContent = EFile.getShared().length;
    document.getElementById("trashCount").textContent = EFile.getTrash().length;
  }

  function render(data = files) {
    table.innerHTML = "";
    if (data.length === 0) {
      EFile.renderEmpty(table, 5, "No files yet. Upload a document or create a folder to get started.");
      updateStats();
      return;
    }

    data.slice(0, 8).forEach((file) => {
      const row = document.createElement("tr");
      const index = files.findIndex((item) => item.id === file.id);
      row.innerHTML = `
        <td><div class="file-cell"><i class="${EFile.fileIcon(file.category)}"></i><span>${EFile.escapeHtml(file.name)}</span></div></td>
        <td><span class="pill">${EFile.escapeHtml(file.category)}</span></td>
        <td>${EFile.escapeHtml(file.size || "--")}</td>
        <td class="muted">${EFile.escapeHtml(file.date || "--")}</td>
        <td></td>
      `;
      row.lastElementChild.appendChild(actionsFor(index));
      table.appendChild(row);
    });

    updateStats();
  }

  function actionsFor(index) {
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
    menu.appendChild(EFile.makeActionButton("fa-solid fa-eye", "View", () => EFile.openStoredFile(files[index])));
    menu.appendChild(EFile.makeActionButton("fa-solid fa-download", "Download", () => EFile.downloadStoredFile(files[index])));
    menu.appendChild(EFile.makeActionButton("fa-solid fa-share-nodes", "Share", () => shareFile(index)));
    menu.appendChild(EFile.makeActionButton("fa-solid fa-trash-can", "Move to trash", () => trashFile(index)));
    return root;
  }

  function persist(nextFiles) {
    files = nextFiles;
    EFile.saveFiles(files);
    render(filterFiles());
  }

  function filterFiles() {
    const value = search.value.trim().toLowerCase();
    if (!value) return files;
    return files.filter((file) => `${file.name} ${file.category}`.toLowerCase().includes(value));
  }

  function addFolder() {
    const name = prompt("Folder name");
    if (!name || !name.trim()) return;
    persist([
      {
        id: EFile.uid("folder"),
        name: name.trim(),
        category: "Folder",
        size: "--",
        type: "folder",
        date: EFile.today(),
      },
      ...files,
    ]);
    EFile.toast("Folder created.");
  }

  function handleUpload(file) {
    const reader = new FileReader();
    reader.onload = () => {
      persist([
        {
          id: EFile.uid("file"),
          name: file.name,
          category: EFile.categoryForFile(file),
          size: EFile.formatBytes(file.size),
          type: file.type,
          date: EFile.today(),
          data: reader.result,
        },
        ...files,
      ]);
      EFile.toast("File uploaded.");
      fileInput.value = "";
    };
    reader.readAsDataURL(file);
  }

  function shareFile(index) {
    const file = files[index];
    EFile.shareStoredFile(file);
    updateStats();
  }

  function trashFile(index) {
    const file = files[index];
    if (EFile.moveStoredFileToTrash(file)) {
      files = EFile.getFiles();
      render(filterFiles());
    }
  }

  document.getElementById("uploadBtn").addEventListener("click", () => fileInput.click());
  document.getElementById("folderBtn").addEventListener("click", addFolder);
  fileInput.addEventListener("change", (event) => {
    const selected = event.target.files[0];
    if (selected) handleUpload(selected);
  });
  search.addEventListener("input", () => render(filterFiles()));

  render();
});
