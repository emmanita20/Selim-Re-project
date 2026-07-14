document.addEventListener("DOMContentLoaded", () => {
  EFile.initShell();

  let trash = EFile.getTrash();
  const table = document.getElementById("trashTable");
  const search = document.getElementById("searchInput");

  function updateStats() {
    const folders = trash.filter((file) => file.category === "Folder").length;
    document.getElementById("trashCountDisplay").textContent = trash.length;
    document.getElementById("trashDocumentCount").textContent = trash.length - folders;
    document.getElementById("trashFolderCount").textContent = folders;
  }

  function filteredTrash() {
    const value = search.value.trim().toLowerCase();
    if (!value) return trash;
    return trash.filter((file) => `${file.name} ${file.category}`.toLowerCase().includes(value));
  }

  function render(data = trash) {
    table.innerHTML = "";
    if (data.length === 0) {
      EFile.renderEmpty(table, 5, "Trash is empty.");
      updateStats();
      return;
    }

    data.forEach((file) => {
      const index = trash.findIndex((item) => item.id === file.id);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><div class="file-cell"><i class="${EFile.fileIcon(file.category)}"></i><span>${EFile.escapeHtml(file.name)}</span></div></td>
        <td><span class="pill">${EFile.escapeHtml(file.category)}</span></td>
        <td>${EFile.escapeHtml(file.size || "--")}</td>
        <td class="muted">${file.deletedAt ? EFile.escapeHtml(new Date(file.deletedAt).toLocaleString()) : "--"}</td>
        <td>
          <div class="quick-actions">
            <button class="btn secondary small" type="button" data-action="restore"><i class="fa-solid fa-rotate-left"></i>Restore</button>
            <button class="btn danger small" type="button" data-action="delete"><i class="fa-solid fa-trash"></i>Delete</button>
          </div>
        </td>
      `;
      row.querySelector('[data-action="restore"]').addEventListener("click", () => restoreFile(index));
      row.querySelector('[data-action="delete"]').addEventListener("click", () => deleteForever(index));
      table.appendChild(row);
    });

    updateStats();
  }

  function persist(nextTrash) {
    trash = nextTrash;
    EFile.saveTrash(trash);
    EFile.syncNotifications();
    render(filteredTrash());
  }

  function restoreFile(index) {
    const file = trash[index];
    if (!file) return;
    if (EFile.restoreStoredFileFromTrash(file)) {
      trash = EFile.getTrash();
      render(filteredTrash());
    }
  }

  function deleteForever(index) {
    const file = trash[index];
    if (!file) return;
    if (!confirm(`Permanently delete "${file.name}"?`)) return;
    if (EFile.deleteStoredTrashItem(file)) {
      trash = EFile.getTrash();
      render(filteredTrash());
    }
  }

  search.addEventListener("input", () => render(filteredTrash()));
  render();
});
